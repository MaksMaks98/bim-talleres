import { crearTaller, listarTalleres } from '../services/talleres.js';

export async function crearTallerController(req, res, next) {
  try {
    const taller = await crearTaller(req.body);
    res.status(201).json({ data: taller });
  } catch (err) {
    next(err);
  }
}

export async function listarTalleresController(_req, res, next) {
  try {
    res.status(200).json({ data: await listarTalleres() });
  } catch (err) {
    next(err);
  }
}
