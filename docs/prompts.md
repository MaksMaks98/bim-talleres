# Prompts usados

Prompts principales, en orden.

| # | Prompt | Dónde | Estado |
|---|---|---|---|
| 1 | Planificar y definir la app | claude.ai | Usado |
| 2 | Backend completo, generado con ayuda de Claude | Claude Code | Usado |
| 3 | Revisión con el subagente revisor | Claude Code | Usado, sobre backend y frontend |
| 4 | Documentar la API | Claude Code | No se ejecutó aparte: Claude escribió `docs/api.md` al cerrar el backend |
| 5 | Frontend y deploy | Claude Code | Pedidos cortos sobre un plan aprobado |

## Prompt 1 · Planificar con preguntas previas

**Lo que escribí:**

> Opción A · Inscripción a talleres es la escogida. Contexto: inscripción a talleres de encuadernación artesanal, diseño e impresión de productos de encuadernación en general. Vamos a adaptar todo lo requerido en la consigna a un emprendimiento real personal, Bim. […] Analiza la info proporcionada. Elabora el plan. Pregunta lo que sea necesario.

**Preguntas de Claude y mis respuestas:**

| Pregunta | Mi respuesta |
|---|---|
| ¿Qué plazo hay? | Prórroga hasta el viernes 18 de diciembre |
| ¿Dónde se programa? | En Claude Code, en mi PC, con prompts armados en claude.ai |
| ¿Qué pasa con los talleres que ya empezaron: no aceptan inscripciones o solo importa el cupo? | Ambos. Los talleres van a ser virtuales sincrónicos |
| ¿Sin login o con clave para crear talleres? | Con login mínimo, local, lo más parecido posible al resultado productivo |
| ¿Contenido real o de ejemplo? | 3 o 4 talleres reales, con paleta y logo |

**Resultado:** las historias de `docs/historias.md`, los `CLAUDE.md` y el prompt 2.

## Prompt 2 · Backend completo

```text
# Objetivo
Implementar el backend de BIM · Talleres a partir de las historias HU-01 a HU-07 de
docs/historias.md, con tests de integración desde el inicio.

# Contexto
- Repo nuevo: solo existen los CLAUDE.md, docs/, .gitignore y los .env.example.
- Stack: Node.js + Express + Mongoose, ESM, Vitest + Supertest.
- Respetá el CLAUDE.md raíz y backend/CLAUDE.md.
- Las historias también están en mi tablero de Trello "Bim - Talleres de Encuadernación".
  Si no tenés conexión con Trello, avisame y usá docs/historias.md.

# Diseño de la API
- GET  /api/health                      → 200, con el estado de la base
- POST /api/auth/login                  → 200 { data: { token } } | 400 | 401
- POST /api/talleres                    → 201 | 400 | 401 (requiere sesión)
- GET  /api/talleres                    → 200, por fecha de inicio ascendente
- GET  /api/talleres/disponibles        → 200, no iniciados y con lugares > 0
- POST /api/talleres/:id/inscripciones  → 201 | 400 | 404 | 409. Cuerpo: { nombre, email }
- POST /api/talleres/:id/bajas          → 200 | 400 | 404. Cuerpo: { email }
- GET  /api/talleres/:id/inscriptos     → 200 | 400 | 401 | 404 (requiere sesión)

- Códigos de error: DATOS_INVALIDOS, ID_INVALIDO, CREDENCIALES_INVALIDAS, NO_AUTORIZADO,
  TALLER_NO_ENCONTRADO, NO_INSCRIPTA, TALLER_INICIADO, YA_INSCRIPTA, CUPO_COMPLETO,
  ERROR_INTERNO.
- Los talleres en respuestas públicas llevan lugaresDisponibles y nunca inscriptos.
- Inscripción: una sola actualización condicional en MongoDB que exija a la vez taller no
  iniciado, email no inscripto y cupo libre. Si no modifica nada, buscá el motivo en este
  orden: no existe, ya empezó, ya está inscripta, cupo completo.
- Login: una única cuenta administradora, sin registro. ADMIN_EMAIL y ADMIN_PASSWORD_HASH
  salen del entorno. Hash con scrypt del módulo crypto de Node. JWT firmado con JWT_SECRET
  y vencimiento de 2 horas. Agregá "npm run hash-password", que pida la contraseña por
  consola sin mostrarla ni guardarla.

# Forma de trabajo
1. Mostrame el plan: modelo, endpoints, archivos por capa, dependencias con su motivo, cómo
   vas a aislar la base en los tests y cómo vas a controlar la fecha actual en los tests.
   Antes de proponer una base en memoria, revisá el espacio libre del disco. Esperá mi
   aprobación.
2. Después, en este orden: HU-06, HU-01, HU-02, HU-03, HU-04, HU-05, HU-07. Por cada una:
   a. Escribí los tests de todos sus criterios y los casos borde.
   b. Ejecutá npm test y mostrame que fallan por el motivo esperado.
   c. Implementá lo mínimo necesario respetando las capas.
   d. Ejecutá npm test hasta que pasen todos.
   e. Resumen corto y mensaje de commit propuesto. Detenete y esperá mi OK.

# Restricciones
- Si un test falla, no lo modifiques: corregí el código. Si creés que está mal, explicame.
- No agregues endpoints, campos ni funcionalidades que no estén acá.
- Pedime permiso antes de instalar cualquier librería.
- Los tests nunca usan la base de desarrollo.
- Ningún secreto en el código ni en el chat. No leas ni muestres los .env.
- No toques el frontend.

# Formato de salida
Plan primero. Después, un bloque por historia: tests escritos, resultado en rojo, archivos
implementados, resultado en verde y commit propuesto.

# Terminado cuando
- Todos los tests pasan y cada criterio de backend de las siete historias tiene su test.
- Hay un test con un solo lugar y dos inscripciones simultáneas: entra una sola.
- Un test comprueba que ninguna respuesta pública incluye nombres ni emails de inscriptos.
- Al final, mostrame npm test completo y cerrá los procesos que queden corriendo.
```

**Qué ajusté del plan que propuso Claude:**
- Aprobé usar una base en memoria para los tests.
- El plan no incluía CORS; se agregó después, con sus tests.
- Al ver el cronograma prioricé el deploy antes que los estilos y decidí no recortar la administración.

**Captura del plan:** _completar_

## Prompt 3 · Revisión del backend

```text
Usá el subagente revisor para revisar backend/src contra los CLAUDE.md y los criterios de
docs/historias.md. Listá cada problema con archivo, línea, gravedad y sugerencia.
No apliques cambios.
```

El texto de arriba es el que estaba previsto. La revisión se ejecutó con un pedido equivalente, redactado por Claude, que incluyó también `frontend/src`.

**Qué encontró:** 6 problemas, ninguno grave.
1. La lista no se actualizaba si se rechazaba una inscripción.
2. La confirmación no se anuncia y puede quedar fuera de la vista en el celular.
3. Un año de 6 dígitos mostraría un error técnico.
4. La API acepta fechas sin zona horaria o inexistentes.
5. Un cuerpo demasiado grande responde 500.
6. HU-07 no tiene pantalla.

**Qué decidí corregir:** el 1 (incumplía HU-05). Primero 2 tests que fallaron y después el código: commit `fix(HU-05)`, PR #7. Los demás quedan como pendientes conocidos.

## Prompt 4 · Documentar la API

```text
Generá docs/api.md: para cada endpoint, método, ruta, si requiere sesión, cuerpo esperado,
respuestas posibles con su código y un ejemplo de cada una. Incluí el formato de errores.
Basate en el código y los tests reales, no en el plan. Mostrame el archivo antes de crearlo.
```

## Prompt 5 · Frontend y deploy

No hubo un prompt largo: el trabajo se guio con `frontend/CLAUDE.md`, `docs/api.md` y un plan aprobado. Mis pedidos fueron cortos, por ejemplo:

> vamos a intentar avanzar hoy lo mas posible

> tema credenciales, nada expuesto en git. Especial cuidado con eso

**Qué pasó en el deploy:** las variables habían quedado en `Development` en lugar de `Production`, el backend no apuntaba a la carpeta `backend` y Atlas no permitía conexiones desde Vercel. Se diagnosticó con pruebas sobre las direcciones publicadas y con los logs de Vercel.

## Cambios que pedí al revisar la app

**Botón de baja (18/12/2026).** Lo detecté probando la app publicada:

> correccion, que si el usuario en sesion no se inscribio a ningun curso aun, que no se muestre el boton de dar de baja

**Antes de aprobarlo,** Claude me advirtió que quienes se inscriben no tienen cuenta, así que solo se puede saber lo hecho desde ese navegador: desde otro dispositivo el botón no aparece. Aprobé el plan sabiendo eso, incluido cambiar el punto de partida de tres tests que esperaban ver el botón sin haberse inscripto.

**Resultado:** tests primero; criterio nuevo en HU-04.

**Identidad visual y galería (18/12/2026).** Pasé el logo y las fotos:

> te paso el logo, la tipografia puedes usar una palo seco que se lea bien, alguna script para titulos, fina delicada acorde al logo. te paso tambien imagenes para que sumes una galeria o carrucel. Agrega animaciones leves de movimiento.

**Revisión del plan:** como el repositorio y la página son públicos, pedí dejar afuera las fotos con nombres. También quedaron afuera las de personajes de terceros y las dudosas.

**Resultado:** HU-08, colores del logo, Sacramento y Nunito Sans, 8 fotos livianas sin metadatos y animaciones que respetan "reducir movimiento".

**Rediseño con solapas (18/12/2026).** Después de ver la primera versión pasé cuatro imágenes de referencia:

> me gusta la idea de las solapas o pestañas similares a las que se ven en las agendas para generar la animacion entre las imagenes del carrusel. Adpta todo los tamaños para que sean acorde a la estetica. El logo quedó demasiado grande.

**Revisión del plan:** pregunté qué librerías convenían y pedí repasar el material del curso. No recomienda ninguna y pide CSS plano, así que se hizo sin librerías.

**Resultado:** galería con solapas (arriba en el celular), talleres como fichas con recuadro de fecha, encabezado y logo más chicos.

**Diseño adaptable en escritorio (18/12/2026).** Lo detecté revisando la app publicada:

> me gustaria que la pagina sea mar responsive, es decir que en el escritorio se muestre mas apaisada mientras que en celular ahora checkie y se ve correcto, pero en la version de escritorio es como que se ve todo muy colapsado, con margenes muy grandes a los costados. Me gustaria que el carrucel sea responsive y que los cursos puedan salir en cuadrilla de 3 columnas. Dime que modificarias y porque

**Revisión del plan:** pedí primero qué se iba a modificar y por qué, y recién después aprobé aplicarlo en una rama aparte (`feature/improvements`), sin PR todavía.

**Resultado:** ancho de hasta 1200 px, talleres en grilla, galería proporcional y solapas arriba en pantallas intermedias. El celular no se modificó.

**Controles de la galería más chicos (18/12/2026).**

> achicalos al 50% de lo actual

**Antes de aplicarlo:** había pedido un 30% del tamaño; Claude me advirtió que así el texto no se leía y elegí el 50%.

**Resultado:** los botones Anterior, Siguiente, Pausar y el contador quedaron a la mitad. Después ajusté yo en el celular la letra (12 px) y la separación para que se lean mejor.

**Nombres de las solapas (18/12/2026).**

> en las solapas, pon AGENDAS, CUADERNOS DE MADERA, IMPRESIONES, DISEÑO PERSONALIZADO, MDF CALADO, sacar la solapa que dice "MOSAICO" y tambien su foto, lo mismo con la que dice FLORES, la ultima solapa que dice jardin cambiar por CUADERNOS PERSONALIZADOS

**Revisión del plan:** Claude propuso qué nombre iba con cada foto y avisó que los largos no entraban en las solapas. Lo aprobé con nombres cortos:

> sí, aplicá el cambio pero usa una sola linea: AGENDAS, MADERA, IMPRESIONES, DISEÑO, PINTURA, PERSONALIZACIÓN

**Resultado:** galería de 6 fotos con esos nombres, tests actualizados primero porque cambió el pedido.

**Fotos por taller y edición (18/12/2026).**

> quiero agregar una mini carrusel automatico que pase tres fotos por taller. No deben tener controles, solo que se pasen en bucle una despues de otra. [...] debes agregar la opcion de cargar hasta 3 archivos imagen jpg o png en la parte de carga para el admin. pueden ser 1 minimo y 3 como maximo. haz el plan

**Ajustes que pedí sobre el plan:**

> modifica el tamaño maximo por archivo a 20mb, tiempo de cambio cada 2 segundos, utiliza animacion de fundido encandenado no deslizamoiento.

> para los cursos ya cargados, se pide por un lado cargar las tres imagenes para respetar el esquema y aparte diseñar un plan que incluya dentro de talleres la posibilidad de edicion para el admin, de todos los elementos que componen un taller incluido cambiar las fotos por defecto

**Resultado:** HU-09 y HU-10, con tests. Las fotos se guardan en MongoDB, sin dependencias nuevas.

**Deshabilitar, eliminar y fotos al pasar el mouse (18/12/2026).**

> agrtegar la posibilidad de deshabilitar un curso. Tambien eliminarlo, solo si antes esta desahabilitado y que pida una ultima confirmacion. Las fotos del minicarrusel no deben cambiar gada dos segundos automaticamente, sino solo mientras el mouse esta sobre el minicarrusel, el telefono que se activen unos iconos discretos a cada lado sobre la imagen para pasar las imagenes o que pasen mientras estan en pantalla

**Ajuste sobre el plan:**

> las fotos se pasan mientras el mouse esta encima de la card del taller, no solo sobre las fotos.

**Resultado:** HU-11 y cambio en HU-09, con los tests en rojo antes del código.

**Pie de página (18/12/2026).**

> podemos agregar un footer con redes sociales para facilitar el contacto? agreguemos versionado info de copy y todo lo que suele incluir un footer

Claude propuso el plan y me pidió los datos de la marca; lo aprobé con las redes, el email, la descripción y la versión 1.0.0.

**Resultado:** HU-12, con los tests en rojo antes del componente.
