# BIM · Talleres — Decisiones e historias de usuario

Los talleres son virtuales y sincrónicos: empiezan en una fecha y hora determinadas.

## Decisiones

| Tema | Decisión |
|---|---|
| Inscripción | Requiere las dos condiciones: que el taller no haya empezado y que quede cupo |
| Login | Solo para la responsable de BIM. Quienes se inscriben no crean cuenta |
| Login local y publicado | Mismo código; solo cambian las variables de entorno |
| Baja | Con el email. Se permite en cualquier momento, porque la consigna no la limita |
| Enlace de la videollamada | Fuera de la app: BIM lo envía a las personas inscriptas |
| Fuera de alcance | Pagos, precios, emails automáticos, registro de usuarios, recuperar contraseña, editar o borrar talleres |

## HU-01 Crear un taller
**Como** responsable de BIM **quiero** crear un taller **para** abrir su inscripción.

- [ ] Nombre y descripción son obligatorios y no pueden ser solo espacios.
- [ ] El cupo es un entero mayor o igual a 1; con 0, negativo o decimal responde 400.
- [ ] La fecha y hora de inicio son obligatorias y futuras; si no, responde 400.
- [ ] Si un dato es inválido, se ve el error junto al campo y el taller no se crea.
- [ ] El taller creado aparece en la lista y sigue ahí al recargar.

## HU-02 Ver todos los talleres
**Como** visitante **quiero** ver todos los talleres **para** conocer la propuesta de BIM.

- [ ] Cada taller muestra nombre, descripción, fecha y hora de Argentina, cupo y lugares restantes.
- [ ] Se ordenan por fecha de inicio, del más próximo al más lejano.
- [ ] Hay un indicador de carga, un mensaje si no hay talleres y un error legible si la API falla.
- [ ] La respuesta pública no incluye nombres ni emails de personas inscriptas.
- [ ] La página aprovecha el ancho: en escritorio los talleres se ven en hasta 3 columnas, en tablet en 2 y en celular en 1, y la galería se adapta. **Cambio que solicité el 18/12/2026 al revisar la app.**
- [ ] Los controles de la galería son compactos. **Cambio que solicité el 18/12/2026.**

## HU-03 Inscribirme en un taller
**Como** persona interesada **quiero** inscribirme **para** reservar mi lugar.

- [ ] Con nombre y email válidos responde 201 y resta un lugar; si un dato es inválido, 400.
- [ ] Se puede tomar el último lugar; la inscripción siguiente responde 409 `CUPO_COMPLETO`.
- [ ] Si `ana@example.com` está inscripta, `ANA@example.com` responde 409 `YA_INSCRIPTA`.
- [ ] Si el taller ya empezó, responde 409 `TALLER_INICIADO`; si no existe, 404.
- [ ] Con un solo lugar y dos inscripciones simultáneas, entra una sola.

## HU-04 Darme de baja
**Como** persona inscripta **quiero** darme de baja **para** liberar mi lugar.

- [ ] La baja responde 200 y suma un lugar disponible.
- [ ] El email se reconoce aunque cambien las mayúsculas.
- [ ] Si la persona no estaba inscripta, responde 404 `NO_INSCRIPTA` y el cupo no cambia.
- [ ] Si el taller no existe, responde 404 `TALLER_NO_ENCONTRADO`.
- [ ] La app muestra "Darme de baja" solo en los talleres donde este navegador registró la inscripción. **Cambio que solicité el 18/12/2026 al revisar la app.**

## HU-05 Ver talleres con lugares disponibles
**Como** visitante **quiero** ver los talleres con lugar **para** elegir dónde inscribirme.

- [ ] Solo aparecen los que no empezaron y tienen al menos un lugar.
- [ ] Cada uno indica cuántos lugares quedan.
- [ ] Un taller completo deja de aparecer y vuelve cuando alguien se da de baja.
- [ ] Si no hay ninguno, se muestra un mensaje.

## HU-06 Iniciar sesión como responsable
**Como** responsable de BIM **quiero** iniciar sesión **para** que solo yo pueda crear talleres.

- [ ] Con credenciales correctas se accede a la administración.
- [ ] Con email o contraseña incorrectos responde 401 con el mismo mensaje en ambos casos.
- [ ] Crear un taller sin sesión, o con una inválida o vencida, responde 401 y no lo crea.
- [ ] Al cerrar sesión, la administración deja de estar accesible.

## HU-07 Ver las personas inscriptas (opcional, última)
**Como** responsable de BIM **quiero** ver quiénes se inscribieron **para** enviarles el enlace del encuentro.

- [ ] Con sesión, se ven nombre y email de cada persona inscripta.
- [ ] Sin sesión válida, responde 401 y no expone datos.
- [ ] Si no hay inscripciones, se muestra un mensaje; si el taller no existe, responde 404.

## HU-08 Ver trabajos de BIM
**Como** visitante **quiero** ver fotos de trabajos de BIM **para** conocer su estilo antes de inscribirme.

Historia que sumé el 18/12/2026, junto con la identidad visual (logo, colores y tipografías).

- [ ] La pantalla de talleres muestra una galería con fotos, cada una con su descripción para lectores de pantalla.
- [ ] Se puede avanzar, retroceder y pausar, también con teclado y desde el celular.
- [ ] Cada foto tiene una solapa con nombre, como los separadores de una agenda, que la abre. **Cambio que solicité el 18/12/2026 con imágenes de referencia.**
- [ ] No se mueve sola si la persona pidió reducir el movimiento.
- [ ] Ninguna foto muestra nombres de clientes.
- [ ] La galería tiene seis fotos con las solapas Agendas, Madera, Impresiones, Diseño, Pintura y Personalización, cada una en una sola línea. **Cambio que solicité el 18/12/2026.**

## HU-09 Ver fotos de cada taller
**Como** visitante **quiero** ver fotos en cada taller **para** saber qué voy a hacer.

Historia que sumé el 18/12/2026.

- [ ] La administración carga de 1 a 3 fotos JPG o PNG, de hasta 20 MB cada una.
- [ ] Con mouse, pasan cada 2 segundos solo mientras está sobre la tarjeta, con fundido encadenado. **Cambio que solicité el 18/12/2026.**
- [ ] En pantallas táctiles, se pasan con dos flechas discretas sobre la imagen. **Cambio que solicité el 18/12/2026.**
- [ ] No se mueven si la persona pidió reducir el movimiento.

## HU-10 Editar un taller
**Como** responsable de BIM **quiero** editar un taller **para** corregir o actualizar sus datos.

Historia que sumé el 18/12/2026.

- [ ] Con sesión, se editan nombre, descripción, cupo, fecha y hora, y fotos; sin sesión responde 401.
- [ ] El cupo no puede quedar por debajo de las personas inscriptas.
- [ ] Si la fecha cambia, la nueva es futura.
- [ ] Editar no modifica las inscripciones.
- [ ] Los talleres que ya estaban cargados reciben 3 fotos por defecto que se pueden cambiar.

## HU-11 Deshabilitar y eliminar un taller
**Como** responsable de BIM **quiero** deshabilitar y eliminar talleres **para** mostrar solo lo que está vigente.

Historia que sumé el 18/12/2026.

- [ ] Un taller deshabilitado no lo ven las visitas ni admite inscripciones; la administración lo sigue viendo y puede habilitarlo.
- [ ] Solo se puede eliminar un taller deshabilitado.
- [ ] Antes de eliminar se pide una última confirmación, con la cantidad de personas inscriptas.
- [ ] Al eliminarlo se borran sus fotos. Todo requiere sesión.

## HU-12 Pie de página con contacto
**Como** visitante **quiero** ver las redes y los datos de BIM **para** contactar a la marca.

Historia que sumé el 18/12/2026.

- [ ] En todas las pantallas hay un pie con la descripción de la marca, Instagram, Facebook y el email.
- [ ] Muestra el año, la versión de la app y para qué se piden el nombre y el email.
- [ ] Sin sesión ofrece el acceso de administración.
- [ ] Se lee bien en el celular y en escritorio, sin dependencias nuevas.
