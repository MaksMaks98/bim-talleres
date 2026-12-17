import { crearTaller } from '../services/talleres.js';

export async function crearTallerController(req, res, next) {
  try {
    const taller = await crearTaller(req.body);
    res.status(201).json({ data: taller });
  } catch (err) {
    next(err);
  }
}
