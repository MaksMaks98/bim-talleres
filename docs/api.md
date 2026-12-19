# API de BIM · Talleres

Base: `/api`. Cuerpos y respuestas en JSON. Las fechas van en ISO 8601, en UTC.

## Formato
- Éxito: `{ "data": ... }`.
- Error: `{ "error": { "code", "message" } }`. Los 400 de validación suman `fields`, con un mensaje por campo: `{ "error": { "code": "DATOS_INVALIDOS", "message": "...", "fields": { "cupo": "..." } } }`.
- Las rutas con sesión piden `Authorization: Bearer <token>`. Sin sesión válida responden 401, antes que cualquier 400 o 404.
- El navegador solo puede llamar a la API desde el origen configurado en `CORS_ORIGIN`.

## Taller (vista pública)
```json
{
  "id": "…",
  "nombre": "…",
  "descripcion": "…",
  "cupo": 8,
  "fechaInicio": "2030-06-10T18:00:00.000Z",
  "lugaresDisponibles": 5,
  "fotos": ["/api/talleres/…/fotos/…"]
}
```
Nunca incluye `inscriptos`. `fotos` se omite si el taller no tiene. `habilitado: false` aparece solo en los deshabilitados. `lugaresDisponibles` es el cupo menos las personas inscriptas.

## Endpoints

### `GET /api/health`
- 200: `{ "data": { "status": "ok", "db": "connected" } }`. Si la base no responde, `db` vale `disconnected`.

### `POST /api/auth/login`
- Cuerpo: `{ email, password }`.
- 200: `{ "data": { "token": "…" } }`. El token vence a las 2 horas.
- 400 `DATOS_INVALIDOS`: falta un dato o no es texto.
- 401 `CREDENCIALES_INVALIDAS`: email o contraseña incorrectos, con el mismo mensaje en ambos casos.

### `POST /api/talleres` · con sesión
- Cuerpo: `{ nombre, descripcion, cupo, fechaInicio, fotos }`. El cupo es un entero mayor o igual a 1 y la fecha es futura.
- `fotos`: de 1 a 3 imágenes como `data:image/jpeg;base64,…` o `data:image/png;base64,…`, de hasta 1 MB cada una. La app las achica antes de enviarlas.
- 201: el taller creado.
- 400 `DATOS_INVALIDOS`: `fields` puede traer `nombre`, `descripcion`, `cupo`, `fechaInicio` y `fotos`.
- 401 `NO_AUTORIZADO`.
- 413 `DATOS_INVALIDOS`: el envío pesa más de 4,5 MB.

### `PUT /api/talleres/:id` · con sesión
- Cuerpo: igual que al crear. En `fotos`, para conservar una se manda su dirección actual.
- La fecha tiene que ser futura solo si cambia. No modifica las inscripciones.
- 200: el taller actualizado.
- 400 `ID_INVALIDO` o `DATOS_INVALIDOS`.
- 401 `NO_AUTORIZADO`.
- 404 `TALLER_NO_ENCONTRADO`.
- 409 `CUPO_INSUFICIENTE`: hay más personas inscriptas que el cupo nuevo.

### `GET /api/talleres/:id/fotos/:fotoId`
- 200: la imagen (`image/jpeg` o `image/png`).
- 404 `FOTO_NO_ENCONTRADA`.

### `GET /api/talleres`
- 200: lista de talleres habilitados, del que empieza antes al que empieza después. Incluye los completos y los que ya empezaron.

### `GET /api/talleres/todos` · con sesión
- 200: la misma lista, sumando los deshabilitados.

### `PATCH /api/talleres/:id/estado` · con sesión
- Cuerpo: `{ habilitado }` (verdadero o falso).
- 200: el taller. 400, 401 o 404 `TALLER_NO_ENCONTRADO`.

### `DELETE /api/talleres/:id` · con sesión
- 200: `{ "data": { "id": "…" } }`. Borra el taller y sus fotos.
- 401 `NO_AUTORIZADO`. 404 `TALLER_NO_ENCONTRADO`.
- 409 `TALLER_HABILITADO`: primero hay que deshabilitarlo.

### `GET /api/talleres/disponibles`
- 200: lista de talleres habilitados que no empezaron y tienen al menos un lugar, con el mismo orden.

### `POST /api/talleres/:id/inscripciones`
- Cuerpo: `{ nombre, email }`.
- 201: el taller, con un lugar menos.
- 400 `ID_INVALIDO` o `DATOS_INVALIDOS`: `fields` puede traer `nombre` y `email`.
- 404 `TALLER_NO_ENCONTRADO`.
- 409, en este orden de prioridad: `TALLER_DESHABILITADO`, `TALLER_INICIADO`, `YA_INSCRIPTA`, `CUPO_COMPLETO`.

### `POST /api/talleres/:id/bajas`
- Cuerpo: `{ email }`. Se permite en cualquier momento, también si el taller ya empezó.
- 200: el taller, con un lugar más.
- 400 `ID_INVALIDO` o `DATOS_INVALIDOS`.
- 404 `TALLER_NO_ENCONTRADO` o `NO_INSCRIPTA`.

### `GET /api/talleres/:id/inscriptos` · con sesión
- 200: `{ "data": [ { "nombre": "…", "email": "…" } ] }`. Si no hay inscripciones, `[]`.
- 400 `ID_INVALIDO`.
- 401 `NO_AUTORIZADO`.
- 404 `TALLER_NO_ENCONTRADO`.

## Otros
- 500 `ERROR_INTERNO`: error inesperado, sin detalles internos.
- El email se guarda y se compara sin espacios en los extremos y en minúsculas.
- Este es el único endpoint que devuelve nombres y emails de personas inscriptas.
