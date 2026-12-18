# Frontend (React + Vite)

## Carpetas (`src/`)
- `pages/`: pantallas. `components/`: piezas reutilizables. `hooks/`: estado y acciones. `services/`: llamadas a la API. `utils/`: funciones puras.

## Reglas
- Componentes funcionales con hooks, uno por archivo, en PascalCase.
- Todas las llamadas pasan por `src/services/api.js`. Ningún componente usa `fetch`.
- La URL base sale de `import.meta.env.VITE_API_URL`. Nada secreto en variables `VITE_`.
- Usar solo las rutas y campos de `docs/api.md`. Si falta algo, avisar.
- Toda pantalla que pide datos resuelve cargando, vacío y error.
- El token se guarda en `sessionStorage`. Ante un 401, se borra y se vuelve al login.
- Fechas en horario de La Rioja (`America/Argentina/La_Rioja`), con la aclaración "hora de Argentina".
- Formularios con `label`, errores junto al campo y uso completo con teclado y desde el celular.
- CSS plano con variables para la paleta de BIM. Sin librerías de UI.

## Voz de BIM
Cercana, cálida y artesanal; voseo, sin solemnidad ni mayúsculas gritadas. Los errores dicen qué pasó y qué hacer.

## Tests
- Vitest + Testing Library. Buscar por rol y texto, no por clases CSS.
- Simular `services/api.js`; no llamar al backend real.
