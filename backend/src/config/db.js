import mongoose from 'mongoose';
import { getConfig } from './env.js';

let conexion;

// Reutiliza la conexión entre requests (necesario en entornos serverless como Vercel).
export async function connectDb() {
  if (mongoose.connection.readyState === 1) return;
  if (!conexion) {
    const { mongoUri } = getConfig();
    if (!mongoUri) throw new Error('Falta la variable de entorno MONGODB_URI');
    // Si falla, se descarta para reintentar en la request siguiente.
    conexion = mongoose.connect(mongoUri).finally(() => {
      conexion = undefined;
    });
  }
  await conexion;
}
