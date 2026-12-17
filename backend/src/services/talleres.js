import Taller from '../models/Taller.js';
import { AppError } from '../utils/AppError.js';

// Vista pública de un taller: nunca incluye inscriptos.
export function presentarTaller(taller) {
  return {
    id: String(taller._id),
    nombre: taller.nombre,
    descripcion: taller.descripcion,
    cupo: taller.cupo,
    fechaInicio: taller.fechaInicio.toISOString(),
    lugaresDisponibles: taller.cupo - taller.inscriptos.length,
  };
}

function validarNuevoTaller(body) {
  const { nombre, descripcion, cupo, fechaInicio } = body ?? {};
  const fields = {};

  if (typeof nombre !== 'string' || !nombre.trim()) fields.nombre = 'El nombre es obligatorio.';
  if (typeof descripcion !== 'string' || !descripcion.trim()) fields.descripcion = 'La descripción es obligatoria.';
  if (!Number.isInteger(cupo) || cupo < 1) fields.cupo = 'El cupo debe ser un número entero mayor o igual a 1.';

  let fecha;
  if (typeof fechaInicio !== 'string' || Number.isNaN((fecha = new Date(fechaInicio)).getTime())) {
    fields.fechaInicio = 'La fecha y hora de inicio son obligatorias.';
  } else if (fecha.getTime() <= Date.now()) {
    fields.fechaInicio = 'La fecha y hora de inicio deben ser futuras.';
  }

  if (Object.keys(fields).length > 0) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'Hay datos inválidos.', fields);
  }
  return { nombre: nombre.trim(), descripcion: descripcion.trim(), cupo, fechaInicio: fecha };
}

export async function listarTalleres() {
  const talleres = await Taller.find().sort({ fechaInicio: 1, _id: 1 });
  return talleres.map(presentarTaller);
}

export async function listarDisponibles() {
  const talleres = await Taller.find({
    fechaInicio: { $gt: new Date() },
    $expr: { $lt: [{ $size: '$inscriptos' }, '$cupo'] },
  }).sort({ fechaInicio: 1, _id: 1 });
  return talleres.map(presentarTaller);
}

export async function crearTaller(body) {
  const datos = validarNuevoTaller(body);
  const taller = await Taller.create({ ...datos, inscriptos: [] });
  return presentarTaller(taller);
}
