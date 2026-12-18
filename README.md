# BIM · Talleres

App de inscripción a los talleres virtuales sincrónicos de BIM (encuadernación artesanal, diseño e impresión). Entregable final de Pilar Tecno, Opción A.

- **App:** https://bim-talleres.vercel.app
- **API:** https://bim-talleres-9be6.vercel.app/api/health
- **Tablero:** https://trello.com/b/0wTNyq0S

**Estado:** HU-01 a HU-06 completas. HU-07 (opcional) está en la API, sin pantalla.

## Stack
MongoDB + Express + React (Vite) + Node.js. JavaScript con ESM. Tests con Vitest y Supertest.

## Requisitos
- Node.js 20.6 o superior (probado con 22).
- MongoDB, local o en la nube.

## Backend

```bash
cd backend
npm install
cp .env.example .env     # completá los valores (ver abajo)
npm run hash-password    # pide la contraseña sin mostrarla e imprime el hash
node --env-file=.env src/server.js
```

### Variables de entorno
- `PORT`: puerto de la API.
- `MONGODB_URI`: conexión a MongoDB.
- `CORS_ORIGIN`: origen del frontend autorizado a llamar a la API (por ejemplo `http://localhost:5173`). Sin configurar, no se permite ningún origen.
- `JWT_SECRET`: clave para firmar los tokens. Usá un valor largo y aleatorio.
- `ADMIN_EMAIL`: email de la responsable de BIM (única cuenta, sin registro).
- `ADMIN_PASSWORD_HASH`: hash generado con `npm run hash-password`.

`.env` está ignorado por Git. No subas claves ni hashes reales.

### Tests
```bash
npm test
```
Usan una base MongoDB en memoria: nunca tocan la base de desarrollo ni la de producción. La primera vez descargan el binario de MongoDB 7.0.14.

### API
- `GET /api/health`: estado de la API y de la base.
- `POST /api/auth/login`: devuelve `{ data: { token } }`. El token vence a las 2 horas.
- `POST /api/talleres` *(con sesión)*: crea un taller.
- `GET /api/talleres`: todos los talleres, por fecha de inicio ascendente.
- `GET /api/talleres/disponibles`: talleres que no empezaron y tienen lugar.
- `POST /api/talleres/:id/inscripciones`: cuerpo `{ nombre, email }`.
- `POST /api/talleres/:id/bajas`: cuerpo `{ email }`.
- `GET /api/talleres/:id/inscriptos` *(con sesión)*: nombre y email de las personas inscriptas.

Las rutas con sesión piden `Authorization: Bearer <token>`.

**Respuestas:** éxito `{ "data": ... }`. Error `{ "error": { "code", "message" } }`; los 400 de validación suman `fields` con el detalle por campo.

**Códigos de error:** `DATOS_INVALIDOS`, `ID_INVALIDO`, `CREDENCIALES_INVALIDAS`, `NO_AUTORIZADO`, `TALLER_NO_ENCONTRADO`, `NO_INSCRIPTA`, `TALLER_INICIADO`, `YA_INSCRIPTA`, `CUPO_COMPLETO`, `ERROR_INTERNO`.

### Reglas de negocio
- El email se guarda y se compara sin espacios en los extremos y en minúsculas.
- Se puede inscribir solo si el taller no empezó, la persona no está inscripta y queda cupo. La inscripción es una única operación atómica: con un solo lugar y dos inscripciones simultáneas, entra una sola.
- La baja se permite en cualquier momento.
- Las respuestas públicas incluyen `lugaresDisponibles` y nunca los datos de las personas inscriptas.

### Estructura (`backend/src`)
`routes/` → `controllers/` → `services/` → `models/`, más `middlewares/` (sesión y errores), `config/` y `utils/`. `app.js` exporta la app y `server.js` la levanta.

## Frontend

Con el backend corriendo, en otra terminal:

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL: dirección de la API
npm run dev              # http://localhost:5173
```

`VITE_API_URL` es pública: no pongas nada secreto en variables `VITE_`. El backend tiene que tener `CORS_ORIGIN=http://localhost:5173`.

Tests de componentes: `npm test`.

## Deploy

Dos proyectos de Vercel sobre este repositorio, con la base en MongoDB Atlas.

| Proyecto | Root Directory | Variables (en Production) |
|---|---|---|
| Backend | `backend` | `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `CORS_ORIGIN` |
| Frontend | `frontend` | `VITE_API_URL` |

En Atlas, Network Access tiene que permitir las conexiones de Vercel (`0.0.0.0/0`).

## Cómo usamos la IA
Historias en Trello, reglas en los `CLAUDE.md`, plan antes de código, tests primero y revisión con un subagente. Ver [`docs/prompts.md`](docs/prompts.md).

## Documentación
API en [`docs/api.md`](docs/api.md). Historias de usuario y decisiones en [`docs/historias.md`](docs/historias.md). Las reglas del proyecto están en `CLAUDE.md`.
