import { connectDb } from '../config/db.js';

export async function ensureDb(_req, _res, next) {
  try {
    await connectDb();
    next();
  } catch (err) {
    next(err);
  }
}
