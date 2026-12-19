// Carga tres fotos de la galería en los talleres que no tienen ninguna.
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { connectDb } from '../src/config/db.js';
import { cargarFotosPorDefecto } from '../src/services/fotos.js';

const galeria = new URL('../../frontend/public/galeria/', import.meta.url);
const archivos = await Promise.all(['tarot.jpg', 'sol-luna.jpg', 'girasol.jpg'].map((n) => readFile(new URL(n, galeria))));

try {
  await connectDb();
  console.log(`Base: ${mongoose.connection.name}`);
  console.log(`Talleres completados: ${await cargarFotosPorDefecto(archivos)}`);
} finally {
  await mongoose.disconnect();
}
