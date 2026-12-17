import mongoose from 'mongoose';
import { getConfig } from './env.js';

export async function connectDb() {
  const { mongoUri } = getConfig();
  if (!mongoUri) throw new Error('Falta la variable de entorno MONGODB_URI');
  await mongoose.connect(mongoUri);
}
