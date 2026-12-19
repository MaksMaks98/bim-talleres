import mongoose from 'mongoose';
import Taller from '../models/Taller.js';
import { AppError } from '../utils/AppError.js';
import { validarId } from '../utils/ids.js';
import { leerImagen, MAX_FOTOS } from '../utils/imagenes.js';
import { borrarFotos, guardarFotos, rutaDeFoto } from './fotos.js';

// Vista pública de un taller: nunca incluye inscriptos.
export function presentarTaller(taller) {
  return {
    id: String(taller._id),
    nombre: taller.nombre,
    descripcion: taller.descripcion,
    cupo: taller.cupo,
    fechaInicio: taller.fechaInicio.toISOString(),
    lugaresDisponibles: taller.cupo - taller.inscriptos.length,
    ...(taller.habilitado === false && { habilitado: false }),
    ...(taller.fotos?.length && { fotos: taller.fotos.map((foto) => rutaDeFoto(taller._id, foto)) }),
  };
}

// Cada elemento es una imagen nueva o la dirección de una foto que el taller ya tiene.
function validarFotos(fotos, actual) {
  if (!Array.isArray(fotos) || fotos.length < 1 || fotos.length > MAX_FOTOS) return null;
  const propias = new Map((actual?.fotos ?? []).map((id) => [rutaDeFoto(actual._id, id), id]));
  const leidas = fotos.map((foto) => (propias.has(foto) ? { id: propias.get(foto) } : leerImagen(foto)));
  return leidas.includes(null) ? null : leidas;
}

// La fecha se compara al minuto porque el formulario no muestra los segundos.
const minuto = (fecha) => Math.floor(fecha.getTime() / 60000);

function validarTaller(body, actual) {
  const { nombre, descripcion, cupo, fechaInicio, fotos } = body ?? {};
  const fields = {};

  if (typeof nombre !== 'string' || !nombre.trim()) fields.nombre = 'El nombre es obligatorio.';
  if (typeof descripcion !== 'string' || !descripcion.trim()) fields.descripcion = 'La descripción es obligatoria.';
  if (!Number.isInteger(cupo) || cupo < 1) fields.cupo = 'El cupo debe ser un número entero mayor o igual a 1.';

  let fecha;
  if (typeof fechaInicio !== 'string' || Number.isNaN((fecha = new Date(fechaInicio)).getTime())) {
    fields.fechaInicio = 'La fecha y hora de inicio son obligatorias.';
  } else if (actual && minuto(fecha) === minuto(actual.fechaInicio)) {
    fecha = actual.fechaInicio;
  } else if (fecha.getTime() <= Date.now()) {
    fields.fechaInicio = 'La fecha y hora de inicio deben ser futuras.';
  }

  const imagenes = validarFotos(fotos, actual);
  if (!imagenes) fields.fotos = 'Sumá de 1 a 3 fotos en formato JPG o PNG.';

  if (Object.keys(fields).length > 0) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'Hay datos inválidos.', fields);
  }
  return { datos: { nombre: nombre.trim(), descripcion: descripcion.trim(), cupo, fechaInicio: fecha }, imagenes };
}

// Los deshabilitados solo los ve la administración.
const VISIBLES = { habilitado: { $ne: false } };

export async function listarTalleres({ todos = false } = {}) {
  const talleres = await Taller.find(todos ? {} : VISIBLES).sort({ fechaInicio: 1, _id: 1 });
  return talleres.map(presentarTaller);
}

export async function listarDisponibles() {
  const talleres = await Taller.find({
    ...VISIBLES,
    fechaInicio: { $gt: new Date() },
    $expr: { $lt: [{ $size: '$inscriptos' }, '$cupo'] },
  }).sort({ fechaInicio: 1, _id: 1 });
  return talleres.map(presentarTaller);
}

export async function crearTaller(body) {
  const { datos, imagenes } = validarTaller(body);
  const _id = new mongoose.Types.ObjectId();
  const fotos = await guardarFotos(_id, imagenes);
  try {
    return presentarTaller(await Taller.create({ _id, ...datos, fotos, inscriptos: [] }));
  } catch (err) {
    await borrarFotos(fotos);
    throw err;
  }
}

export async function editarTaller(id, body) {
  validarId(id);
  const actual = await Taller.findById(id);
  if (!actual) throw new AppError(404, 'TALLER_NO_ENCONTRADO', 'El taller no existe.');
  const { datos, imagenes } = validarTaller(body, actual);

  const nuevas = await guardarFotos(actual._id, imagenes.filter((imagen) => !imagen.id));
  const pendientes = [...nuevas];
  const fotos = imagenes.map((imagen) => imagen.id ?? pendientes.shift());

  let taller;
  try {
    // En una sola operación: el cupo nuevo tiene que alcanzar para quienes ya están inscriptas.
    taller = await Taller.findOneAndUpdate(
      { _id: id, $expr: { $lte: [{ $size: '$inscriptos' }, datos.cupo] } },
      { $set: { ...datos, fotos } },
      { returnDocument: 'after' },
    );
    if (!taller) {
      const mensaje = 'Ya hay más personas inscriptas que ese cupo.';
      throw new AppError(409, 'CUPO_INSUFICIENTE', mensaje, { cupo: mensaje });
    }
  } catch (err) {
    await borrarFotos(nuevas);
    throw err;
  }
  await borrarFotos(actual.fotos.filter((foto) => !fotos.some((f) => f.equals(foto))));
  return presentarTaller(taller);
}

export async function cambiarEstado(id, body) {
  validarId(id);
  const { habilitado } = body ?? {};
  if (typeof habilitado !== 'boolean') {
    throw new AppError(400, 'DATOS_INVALIDOS', 'Hay datos inválidos.', { habilitado: 'Indicá si el taller queda habilitado.' });
  }
  const taller = await Taller.findByIdAndUpdate(id, { $set: { habilitado } }, { returnDocument: 'after' });
  if (!taller) throw new AppError(404, 'TALLER_NO_ENCONTRADO', 'El taller no existe.');
  return presentarTaller(taller);
}

export async function eliminarTaller(id) {
  validarId(id);
  // La condición va en el mismo borrado: nunca se elimina uno habilitado.
  const taller = await Taller.findOneAndDelete({ _id: id, habilitado: false });
  if (!taller) {
    if (await Taller.exists({ _id: id })) {
      throw new AppError(409, 'TALLER_HABILITADO', 'Primero deshabilitá el taller para poder eliminarlo.');
    }
    throw new AppError(404, 'TALLER_NO_ENCONTRADO', 'El taller no existe.');
  }
  await borrarFotos(taller.fotos);
  return { id };
}
