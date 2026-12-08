// Pruebas de la API (Supertest) contra la base de pruebas, con roles, integridad y distancia.
const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const db = require('../src/db');

const PASAJERO = { nombre: 'Ana Pérez', correo: 'ana@correo.com', contrasena: 'clave-segura-1' };
const ADMIN = { correo: 'admin@prueba.mx', contrasena: 'admin-segura-1' };
let tokenPasajero;
let tokenAdmin;
let r1;
let r2;

// Distancia de referencia (Haversine) para comprobar el cálculo que hace PostgreSQL.
const haversine = (lat1, lng1, lat2, lng2) => {
  const rad = (g) => (g * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(a));
};

beforeAll(async () => {
  const hash = await bcrypt.hash(ADMIN.contrasena, 4);
  await db.query(`INSERT INTO usuarios (nombre, correo, contrasena_hash, rol) VALUES ('Admin', $1, $2, 'admin')`, [ADMIN.correo, hash]);
  r1 = (await request(app).get('/api/rutas/1')).body;
  r2 = (await request(app).get('/api/rutas/2')).body;
});
afterAll(() => db.end());

describe('autenticación', () => {
  test('registro crea la cuenta, devuelve JWT y nunca expone el hash', async () => {
    const res = await request(app).post('/api/auth/registro').send(PASAJERO);
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.usuario).toMatchObject({ nombre: 'Ana Pérez', correo: 'ana@correo.com', rol: 'pasajero' });
    expect(JSON.stringify(res.body)).not.toMatch(/hash|\$2[aby]\$/);
    tokenPasajero = res.body.token;
  });

  test('la contraseña se guarda con bcrypt, no en texto plano', async () => {
    const { rows } = await db.query('SELECT contrasena_hash FROM usuarios WHERE correo = $1', [PASAJERO.correo]);
    expect(rows[0].contrasena_hash).not.toBe(PASAJERO.contrasena);
    expect(rows[0].contrasena_hash).toMatch(/^\$2[aby]\$/);
    expect(await bcrypt.compare(PASAJERO.contrasena, rows[0].contrasena_hash)).toBe(true);
  });

  test('correo repetido → 409; contraseña corta, correo inválido y cuerpo vacío → 400', async () => {
    expect((await request(app).post('/api/auth/registro').send(PASAJERO)).status).toBe(409);
    expect((await request(app).post('/api/auth/registro').send({ ...PASAJERO, correo: 'otro@correo.com', contrasena: '123' })).status).toBe(400);
    expect((await request(app).post('/api/auth/registro').send({ ...PASAJERO, correo: 'no-es-correo' })).status).toBe(400);
    expect((await request(app).post('/api/auth/registro')).status).toBe(400);
  });

  test('login correcto devuelve token; credenciales malas → 401 con el mismo mensaje', async () => {
    const ok = await request(app).post('/api/auth/login').send({ correo: PASAJERO.correo, contrasena: PASAJERO.contrasena });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toEqual(expect.any(String));
    const malaClave = await request(app).post('/api/auth/login').send({ correo: PASAJERO.correo, contrasena: 'incorrecta' });
    const noExiste = await request(app).post('/api/auth/login').send({ correo: 'nadie@correo.com', contrasena: 'incorrecta' });
    expect(malaClave.status).toBe(401);
    expect(noExiste.status).toBe(401);
    expect(malaClave.body.error).toBe(noExiste.body.error);
  });

  test('el token del administrador lleva el rol admin', async () => {
    const res = await request(app).post('/api/auth/login').send(ADMIN);
    expect(res.status).toBe(200);
    expect(res.body.usuario.rol).toBe('admin');
    tokenAdmin = res.body.token;
  });
});

describe('rutas e itinerarios (públicos)', () => {
  test('lista las 5 rutas con su número de paradas y soporta paginación', async () => {
    const res = await request(app).get('/api/rutas');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(5);
    expect(res.body.datos[0]).toMatchObject({ clave: 'R1', num_paradas: 5 });
    const pagina = await request(app).get('/api/rutas?limit=2&offset=4');
    expect(pagina.body.datos).toHaveLength(1);
    expect(pagina.body.total).toBe(5);
  });

  test('el detalle trae las paradas en el orden del recorrido', async () => {
    expect(r1.paradas.map((p) => p.orden)).toEqual([1, 2, 3, 4, 5]);
    expect(r1.paradas[0].nombre).toBe('Plaza de Armas');
  });

  test('ruta inexistente → 404; id inválido → 400', async () => {
    expect((await request(app).get('/api/rutas/9999')).status).toBe(404);
    expect((await request(app).get('/api/rutas/abc')).status).toBe(400);
  });

  test('itinerarios: lun_vie, sábado y domingo en ese orden', async () => {
    const res = await request(app).get('/api/itinerarios?ruta=1');
    expect(res.status).toBe(200);
    expect(res.body.datos.map((h) => h.tipo_dia)).toEqual(['lun_vie', 'sabado', 'domingo']);
    expect(res.body.datos[0]).toMatchObject({ hora_inicio: '05:30', hora_fin: '21:30', frecuencia_min: 10 });
    expect((await request(app).get('/api/itinerarios')).status).toBe(400);
  });
});

describe('paradas cercanas (geolocalización)', () => {
  test('ordena por distancia y la distancia coincide con Haversine (±2 m)', async () => {
    const origen = { lat: 17.9893, lng: -92.9265 };
    const res = await request(app).get(`/api/paradas/cercanas?lat=${origen.lat}&lng=${origen.lng}&radio=1000`);
    expect(res.status).toBe(200);
    const { datos } = res.body;
    expect(datos.length).toBeGreaterThan(2);
    expect(datos[0].distancia_m).toBe(0);
    const distancias = datos.map((p) => p.distancia_m);
    expect(distancias).toEqual([...distancias].sort((a, b) => a - b));
    for (const p of datos) {
      expect(Math.abs(p.distancia_m - haversine(origen.lat, origen.lng, p.latitud, p.longitud))).toBeLessThanOrEqual(2);
      expect(p.distancia_m).toBeLessThanOrEqual(1000);
    }
  });

  test('cada parada informa las rutas que pasan por ella', async () => {
    const res = await request(app).get('/api/paradas/cercanas?lat=17.9893&lng=-92.9265&radio=100');
    expect(res.body.datos[0].nombre).toBe('Plaza de Armas');
    expect(res.body.datos[0].rutas.map((r) => r.clave)).toEqual(['R1', 'R2', 'R3']);
  });

  test('un radio menor devuelve menos paradas; lejos de la zona no devuelve ninguna', async () => {
    const amplio = await request(app).get('/api/paradas/cercanas?lat=17.9893&lng=-92.9265&radio=2000');
    const corto = await request(app).get('/api/paradas/cercanas?lat=17.9893&lng=-92.9265&radio=300');
    expect(corto.body.datos.length).toBeLessThan(amplio.body.datos.length);
    const lejos = await request(app).get('/api/paradas/cercanas?lat=19.43&lng=-99.13');
    expect(lejos.body.datos).toEqual([]);
  });

  test('parámetros inválidos → 400', async () => {
    for (const q of ['lat=abc&lng=1', 'lat=91&lng=1', 'lat=17&lng=-92&radio=10', 'lat=17', '']) {
      expect((await request(app).get(`/api/paradas/cercanas?${q}`)).status).toBe(400);
    }
  });
});

describe('reportes y control de roles', () => {
  let idReporte;
  const paradaDeR1 = () => r1.paradas[1].id_parada; // pertenece a R1
  const paradaAjenaAR1 = () => r2.paradas.find((p) => !r1.paradas.some((q) => q.id_parada === p.id_parada)).id_parada;
  const crear = (cuerpo, token = tokenPasajero) => request(app).post('/api/reportes').set('Authorization', `Bearer ${token}`).send(cuerpo);

  test('sin token o con token falso → 401', async () => {
    expect((await request(app).post('/api/reportes').send({})).status).toBe(401);
    expect((await crear({}, 'token.falso.aqui')).status).toBe(401);
  });

  test('un pasajero crea un reporte (con y sin parada) y queda en estado pendiente', async () => {
    const conParada = await crear({ id_ruta: r1.id_ruta, id_parada: paradaDeR1(), tipo: 'retraso', descripcion: '  25 min  ' });
    expect(conParada.status).toBe(201);
    expect(conParada.body).toMatchObject({ estado: 'pendiente', tipo: 'retraso', descripcion: '25 min' });
    idReporte = conParada.body.id_reporte;
    const sinParada = await crear({ id_ruta: r2.id_ruta, tipo: 'congestion' });
    expect(sinParada.status).toBe(201);
    expect(sinParada.body.id_parada).toBeNull();
  });

  test('valida tipo, ruta, descripción larga e integridad ruta–parada', async () => {
    expect((await crear({ id_ruta: r1.id_ruta, tipo: 'inventado' })).status).toBe(400);
    expect((await crear({ tipo: 'retraso' })).status).toBe(400);
    expect((await crear({ id_ruta: r1.id_ruta, tipo: 'otro', descripcion: 'x'.repeat(281) })).status).toBe(400);
    expect((await crear({ id_ruta: 9999, tipo: 'otro' })).status).toBe(400);
    const ajena = await crear({ id_ruta: r1.id_ruta, id_parada: paradaAjenaAR1(), tipo: 'otro' });
    expect(ajena.status).toBe(400);
    expect(ajena.body.error).toMatch(/no pertenece a esa ruta/);
  });

  test('un pasajero no puede consultar ni modificar reportes → 403', async () => {
    const auth = { Authorization: `Bearer ${tokenPasajero}` };
    expect((await request(app).get('/api/reportes').set(auth)).status).toBe(403);
    expect((await request(app).patch(`/api/reportes/${idReporte}`).set(auth).send({ estado: 'atendido' })).status).toBe(403);
  });

  test('el administrador consulta, filtra y pagina los reportes', async () => {
    const auth = { Authorization: `Bearer ${tokenAdmin}` };
    const todos = await request(app).get('/api/reportes').set(auth);
    expect(todos.status).toBe(200);
    expect(todos.body.total).toBe(2);
    expect(todos.body.datos[0]).toMatchObject({ usuario: 'Ana Pérez', estado: 'pendiente' });
    expect(todos.body.datos[0]).not.toHaveProperty('contrasena_hash');
    expect((await request(app).get('/api/reportes?tipo=retraso').set(auth)).body.total).toBe(1);
    expect((await request(app).get('/api/reportes?limit=1').set(auth)).body.datos).toHaveLength(1);
    expect((await request(app).get('/api/reportes?estado=raro').set(auth)).status).toBe(400);
  });

  test('el administrador cambia el estado; estado inválido → 400; id inexistente → 404', async () => {
    const auth = { Authorization: `Bearer ${tokenAdmin}` };
    const ok = await request(app).patch(`/api/reportes/${idReporte}`).set(auth).send({ estado: 'atendido' });
    expect(ok.status).toBe(200);
    expect(ok.body.estado).toBe('atendido');
    expect((await request(app).get('/api/reportes?estado=atendido').set(auth)).body.total).toBe(1);
    expect((await request(app).patch(`/api/reportes/${idReporte}`).set(auth).send({ estado: 'nada' })).status).toBe(400);
    expect((await request(app).patch('/api/reportes/99999').set(auth).send({ estado: 'atendido' })).status).toBe(404);
  });
});

describe('errores generales', () => {
  test('JSON mal formado → 400; ruta desconocida → 404 en JSON; salud → 200', async () => {
    const roto = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{oops');
    expect(roto.status).toBe(400);
    const nada = await request(app).get('/api/no-existe');
    expect(nada.status).toBe(404);
    expect(nada.body).toEqual({ error: 'Recurso no encontrado' });
    expect((await request(app).get('/api/salud')).body).toEqual({ ok: true });
  });

  test('las consultas parametrizadas resisten inyección SQL', async () => {
    const res = await request(app).post('/api/auth/login').send({ correo: "x@y.com' OR '1'='1", contrasena: "' OR '1'='1" });
    expect([400, 401]).toContain(res.status);
    const { rows } = await db.query('SELECT COUNT(*)::int AS n FROM usuarios');
    expect(rows[0].n).toBe(2);
  });
});
