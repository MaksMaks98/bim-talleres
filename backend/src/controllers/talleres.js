import { crearTaller, listarTalleres } from '../services/talleres.js';
import { inscribir } from '../services/inscripciones.js';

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

export async function inscribirController(req, res, next) {
  try {
    const taller = await inscribir(req.params.id, req.body);
    res.status(201).json({ data: taller });
  } catch (err) {
    next(err);
  }
}
