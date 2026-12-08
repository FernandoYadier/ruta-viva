# RutaViva App

App Android (React Native + Expo) y API REST (Node.js/Express + PostgreSQL) para consultar rutas,
paradas cercanas y enviar reportes del transporte público urbano.

```
api/   Express + PostgreSQL (JWT, bcrypt, consultas parametrizadas)
app/   React Native (Expo): Mapa · Rutas · Cerca · Reportar
```

## 1. Base de datos y API

```bash
docker compose up -d          # PostgreSQL en el puerto 5432
cd api
copy .env.example .env        # (en Linux/Mac: cp)  y cambia JWT_SECRET y ADMIN_PASSWORD
npm install
npm run db:init               # crea tablas, datos de ejemplo y el usuario administrador
npm start                     # http://localhost:3000/api/salud
```

`npm run db:init` borra y recrea las tablas. Los datos de `db/seed.sql` son **de ejemplo**
(lugares reales de Villahermosa con coordenadas aproximadas): reemplázalos con el levantamiento en campo.

## 2. App en tu teléfono Android

1. Instala **Expo Go** desde Google Play. El teléfono y la PC deben estar en la misma red Wi-Fi.
2. Averigua la IP de tu PC con `ipconfig` (IPv4) y permite a Node.js en el Firewall de Windows (red privada).
3. ```bash
   cd app
   npm install
   copy .env.example .env     # pon tu IP: EXPO_PUBLIC_API_URL=http://TU-IP:3000/api
   npx expo start
   ```
4. Escanea el QR con Expo Go.

Con el emulador de Android Studio usa `http://10.0.2.2:3000/api`.

## 3. APK instalable (build de pruebas)

Edita `EXPO_PUBLIC_API_URL` en `app/eas.json` y ejecuta:

```bash
cd app
npx eas-cli login
npx eas-cli build -p android --profile preview
```

Cuando termine te da un enlace de descarga del `.apk`.

## 4. Pruebas (sección 3.4 del documento)

Con PostgreSQL encendido (`docker compose up -d`) y el `.env` de la API creado:

```bash
cd api
npm test        # Jest + Supertest: validaciones, auth, roles, integridad, distancia y reportes
npm run carga   # Artillery: ~40 usuarios nuevos/seg durante 30 s; exige p95 < 200 ms y 0 errores
```

- `npm test` crea solo la base `rutaviva_test` (no toca tus datos reales). Su usuario de PostgreSQL necesita permiso `CREATEDB`
  (el de `docker-compose.yml` ya lo tiene).
- `npm run carga` requiere la API encendida en el puerto 3000 (`npm start` en otra terminal). Ejecútalo en tu propia
  computadora: el tiempo de respuesta depende del equipo.
- Pruebas de usabilidad: recorrer en el teléfono Consultar ruta → Paradas cercanas → Reportar, con y sin permiso de ubicación.

## Endpoints

| Método | Endpoint | Acceso |
| --- | --- | --- |
| POST | /api/auth/registro · /api/auth/login | Público |
| GET | /api/rutas · /api/rutas/:id | Público |
| GET | /api/paradas/cercanas?lat=&lng=&radio= | Público |
| GET | /api/itinerarios?ruta= | Público |
| POST | /api/reportes | Usuario autenticado |
| GET | /api/reportes · PATCH /api/reportes/:id | Administrador |
