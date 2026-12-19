# BIM · Talleres
App de inscripción a los talleres virtuales sincrónicos de BIM (encuadernación artesanal, diseño e impresión). Entregable final de Pilar Tecno, Opción A.

## Stack
MongoDB + Express + React (Vite) + Node.js. JavaScript con ESM, sin TypeScript. Tests con Vitest.

## Estructura
- `backend/`: API Express + Mongoose. Ver `backend/CLAUDE.md`.
- `frontend/`: app React. Ver `frontend/CLAUDE.md`.
- `docs/`: `historias.md`, `api.md`, `prompts.md`, `reflexion.md`, `capturas/`.

## Reglas
- Antes de escribir código, explicá qué entendiste, proponé un plan y esperá mi aprobación.
- No agregues funcionalidades fuera de la historia pedida.
- No instales dependencias sin preguntar. Decime para qué sirve cada una.
- Si un test falla, no lo modifiques para que pase: corregí el código. Si creés que el test está mal, explicame por qué y esperá.
- Nunca escribas claves, tokens ni contraseñas en el código, en el repo ni en el chat. No muestres el contenido de los `.env`.
- Nunca hagas push a `main` ni force push. Pedime permiso antes de cada commit.

## Reglas de negocio
- Taller: nombre, descripción, cupo, inscriptos (nombre y email), fechaInicio (fecha y hora), fotos (de 1 a 3, JPG o PNG).
- El email se guarda y se compara sin espacios en los extremos y en minúsculas.
- Se puede inscribir solo si el taller está habilitado, no empezó, la persona no está inscripta y queda cupo.
- "Disponible" = habilitado, no empezó y tiene al menos un lugar.
- Los emails de las personas inscriptas nunca aparecen en respuestas públicas.

## Convenciones
- Historias en Trello (tablero "Bim - Talleres de Encuadernación") y en `docs/historias.md`, identificadas como HU-XX.
- Términos del dominio en español, como en la consigna (`taller`, `cupo`, `inscriptos`); el resto del código en inglés. Interfaz y documentación en español rioplatense.
- Configuración solo por variables de entorno. Cada app tiene su `.env.example`.
- Commits: `feat(HU-03): inscripción con control de cupo`.
- Datos de prueba siempre ficticios, con emails `@example.com`.
