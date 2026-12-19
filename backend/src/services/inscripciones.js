import Taller from '../models/Taller.js';
import { AppError } from '../utils/AppError.js';
import { esEmailValido, normalizarEmail } from '../utils/email.js';
import { validarId } from '../utils/ids.js';
import { presentarTaller } from './talleres.js';

function validarInscripcion(body) {
  const { nombre, email } = body ?? {};
  const fields = {};
  if (typeof nombre !== 'string' || !nombre.trim()) fields.nombre = 'El nombre es obligatorio.';
  if (!esEmailValido(email)) fields.email = 'Ingresá un email válido.';
  if (Object.keys(fields).length > 0) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'Hay datos inválidos.', fields);
  }
  return { nombre: nombre.trim(), email: normalizarEmail(email) };
}

export async function listarInscriptos(id) {
  validarId(id);
  const taller = await Taller.findById(id).select('inscriptos').lean();
  if (!taller) throw new AppError(404, 'TALLER_NO_ENCONTRADO', 'El taller no existe.');
  return taller.inscriptos.map(({ nombre, email }) => ({ nombre, email }));
}

export async function inscribir(id, body) {
  validarId(id);
  const { nombre, email } = validarInscripcion(body);
  const ahora = new Date();

  // Una sola operación atómica: exige a la vez taller no iniciado, email no inscripto y cupo libre.
  const taller = await Taller.findOneAndUpdate(
    {
      _id: id,
      habilitado: { $ne: false },
      fechaInicio: { $gt: ahora },
      'inscriptos.email': { $ne: email },
      $expr: { $lt: [{ $size: '$inscriptos' }, '$cupo'] },
    },
    { $push: { inscriptos: { nombre, email } } },
    { returnDocument: 'after' },
  );
  if (taller) return presentarTaller(taller);

  // No se modificó nada: se busca el motivo, en orden.
  const existente = await Taller.findById(id).lean();
  if (!existente) throw new AppError(404, 'TALLER_NO_ENCONTRADO', 'El taller no existe.');
  if (existente.habilitado === false) {
    throw new AppError(409, 'TALLER_DESHABILITADO', 'Este taller no está disponible por ahora.');
  }
  if (existente.fechaInicio <= ahora) throw new AppError(409, 'TALLER_INICIADO', 'El taller ya empezó.');
  if (existente.inscriptos.some((i) => i.email === email)) {
    throw new AppError(409, 'YA_INSCRIPTA', 'Ya estás inscripta en este taller.');
  }
  throw new AppError(409, 'CUPO_COMPLETO', 'El taller no tiene lugares disponibles.');
}
