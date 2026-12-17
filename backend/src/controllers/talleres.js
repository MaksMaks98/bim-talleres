import { crearTaller, listarDisponibles, listarTalleres } from '../services/talleres.js';
import { inscribir, listarInscriptos } from '../services/inscripciones.js';
import { darDeBaja } from '../services/bajas.js';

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

export async function bajaController(req, res, next) {
  try {
    const taller = await darDeBaja(req.params.id, req.body);
    res.status(200).json({ data: taller });
  } catch (err) {
    next(err);
  }
}

export async function listarDisponiblesController(_req, res, next) {
  try {
    res.status(200).json({ data: await listarDisponibles() });
  } catch (err) {
    next(err);
  }
}

export async function listarInscriptosController(req, res, next) {
  try {
    res.status(200).json({ data: await listarInscriptos(req.params.id) });
  } catch (err) {
    next(err);
  }
}
