import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';

export async function healthController(_req, res) {
  // El estado se informa en el cuerpo: que no haya conexión no es un error de la ruta.
  await connectDb().catch(() => {});
  const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({ data: { status: 'ok', db } });
}
