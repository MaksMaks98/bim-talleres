# Backend (Express + Mongoose)

## Capas (`src/`)
- `routes/`: define rutas y las conecta con middlewares y controllers. Sin lógica.
- `controllers/`: lee la request, llama al service y arma la respuesta HTTP.
- `services/`: reglas de negocio y acceso a datos. No conoce `req` ni `res`.
- `models/`: esquemas de Mongoose.
- `middlewares/`: autenticación y errores centralizados.
- `config/`: variables de entorno y conexión a la base.
- `app.js` exporta la app sin levantar el servidor; `server.js` la levanta.

## Respuestas
- Éxito: `{ "data": ... }`. Error: `{ "error": { "code", "message" } }`.
- Códigos: 200, 201, 400 datos inválidos, 401 sin sesión válida, 404 inexistente, 409 conflicto con una regla de negocio, 500 inesperado.
- Los 500 no exponen stack traces ni mensajes internos.

## Reglas técnicas
- Validar y normalizar toda entrada; nunca confiar en el frontend.
- La inscripción es una única operación atómica en MongoDB. No leer el cupo y guardar después: dos personas podrían tomar el último lugar.
- Las fechas se guardan en UTC.
- Login: JWT en `Authorization: Bearer`, con vencimiento. La contraseña se compara contra un hash; nunca en texto plano.
- No registrar emails, contraseñas ni tokens en los logs.

## Tests
- Vitest + Supertest sobre `app.js`, en español y junto al código (`.test.js`).
- Nunca usan la base de desarrollo ni la de producción.
