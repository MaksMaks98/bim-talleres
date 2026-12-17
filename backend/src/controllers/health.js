import mongoose from 'mongoose';

export function healthController(_req, res) {
  const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({ data: { status: 'ok', db } });
}
