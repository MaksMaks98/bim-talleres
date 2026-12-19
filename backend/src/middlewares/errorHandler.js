import { AppError } from '../utils/AppError.js';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    const error = { code: err.code, message: err.message };
    if (err.fields) error.fields = err.fields;
    return res.status(err.status).json({ error });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'DATOS_INVALIDOS', message: 'El cuerpo de la request no es un JSON válido.' } });
  }
  if (err.type === 'entity.too.large') {
    const message = 'Las fotos o los datos pesan demasiado.';
    return res.status(413).json({ error: { code: 'DATOS_INVALIDOS', message } });
  }
  // Sin stack ni mensajes internos hacia afuera, y sin datos personales en el log.
  console.error('Error interno:', err.name);
  return res.status(500).json({ error: { code: 'ERROR_INTERNO', message: 'Ocurrió un error inesperado.' } });
}
