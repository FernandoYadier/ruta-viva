// Pruebas unitarias de las funciones de validación (no necesitan base de datos).
const { texto, correo, entero, decimal, opcion, paginacion } = require('../src/utils/validar');

const falla = (fn) => { try { fn(); } catch (e) { return e; } return null; };

describe('texto', () => {
  test('recorta espacios y acepta el rango válido', () => {
    expect(texto('  Ana  ', 'nombre', { min: 2, max: 10 })).toBe('Ana');
  });
  test('rechaza vacío, no-texto y longitud fuera de rango con 400', () => {
    expect(falla(() => texto('', 'nombre')).status).toBe(400);
    expect(falla(() => texto(5, 'nombre')).status).toBe(400);
    expect(falla(() => texto('a', 'nombre', { min: 2 })).status).toBe(400);
    expect(falla(() => texto('a'.repeat(300), 'nombre')).status).toBe(400);
  });
  test('devuelve null si es opcional y no viene', () => {
    expect(texto(undefined, 'descripcion', { opcional: true })).toBeNull();
  });
});

describe('correo', () => {
  test('normaliza a minúsculas', () => expect(correo('  Ana@Correo.COM ')).toBe('ana@correo.com'));
  test('rechaza formatos inválidos', () => {
    for (const malo of ['ana', 'ana@', '@correo.com', 'ana@correo', 'a na@correo.com']) {
      expect(falla(() => correo(malo)).status).toBe(400);
    }
  });
});

describe('entero y decimal', () => {
  test('entero acepta números y cadenas numéricas', () => {
    expect(entero('7', 'id')).toBe(7);
    expect(entero(undefined, 'id', { opcional: true })).toBeNull();
  });
  test('entero rechaza decimales, texto y valores fuera de rango', () => {
    expect(falla(() => entero('1.5', 'id')).status).toBe(400);
    expect(falla(() => entero('abc', 'id')).status).toBe(400);
    expect(falla(() => entero(0, 'id')).status).toBe(400);
  });
  test('decimal valida el rango de latitud', () => {
    expect(decimal('17.98', 'lat', -90, 90)).toBeCloseTo(17.98);
    expect(falla(() => decimal('91', 'lat', -90, 90)).status).toBe(400);
    expect(falla(() => decimal(undefined, 'lat', -90, 90)).status).toBe(400);
  });
});

describe('opcion y paginacion', () => {
  test('opcion solo acepta valores permitidos', () => {
    expect(opcion('retraso', 'tipo', ['retraso', 'otro'])).toBe('retraso');
    expect(falla(() => opcion('x', 'tipo', ['retraso', 'otro'])).status).toBe(400);
  });
  test('paginacion aplica valores por defecto y topa el límite en 100', () => {
    expect(paginacion({})).toEqual({ limit: 50, offset: 0 });
    expect(falla(() => paginacion({ limit: '101' })).status).toBe(400);
  });
});
