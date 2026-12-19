import Foto from '../models/Foto.js';
import Taller from '../models/Taller.js';
import { AppError } from '../utils/AppError.js';
import { validarId } from '../utils/ids.js';
import { tipoDeImagen } from '../utils/imagenes.js';

export const rutaDeFoto = (tallerId, fotoId) => `/api/talleres/${tallerId}/fotos/${fotoId}`;

export async function obtenerFoto(tallerId, fotoId) {
  validarId(tallerId);
  validarId(fotoId);
  const foto = await Foto.findOne({ _id: fotoId, taller: tallerId });
  if (!foto) throw new AppError(404, 'FOTO_NO_ENCONTRADA', 'La foto no existe.');
  return { tipo: foto.tipo, datos: foto.datos };
}

export async function guardarFotos(tallerId, imagenes) {
  const fotos = await Foto.insertMany(imagenes.map((imagen) => ({ ...imagen, taller: tallerId })));
  return fotos.map((foto) => foto._id);
}

export const borrarFotos = (ids) => Foto.deleteMany({ _id: { $in: ids } });

// Carga las mismas fotos en cada taller que todavía no tiene ninguna. Devuelve cuántos completó.
export async function cargarFotosPorDefecto(archivos) {
  const imagenes = archivos.map((datos) => ({ tipo: tipoDeImagen(datos), datos }));
  const sinFotos = { 'fotos.0': { $exists: false } };
  let completados = 0;
  for (const { _id } of await Taller.find(sinFotos).select('_id')) {
    const ids = await guardarFotos(_id, imagenes);
    const { modifiedCount } = await Taller.updateOne({ _id, ...sinFotos }, { $set: { fotos: ids } });
    if (modifiedCount) completados += 1;
    else await borrarFotos(ids);
  }
  return completados;
}
