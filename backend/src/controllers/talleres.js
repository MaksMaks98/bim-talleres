import { cambiarEstado, crearTaller, editarTaller, eliminarTaller, listarDisponibles, listarTalleres } from '../services/talleres.js';
import { inscribir, listarInscriptos } from '../services/inscripciones.js';
import { darDeBaja } from '../services/bajas.js';
import { obtenerFoto } from '../services/fotos.js';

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

export async function editarTallerController(req, res, next) {
  try {
    res.status(200).json({ data: await editarTaller(req.params.id, req.body) });
  } catch (err) {
    next(err);
  }
}

export async function fotoController(req, res, next) {
  try {
    const { tipo, datos } = await obtenerFoto(req.params.id, req.params.fotoId);
    // Cada foto nueva tiene otra dirección, así que se puede guardar en caché sin vencimiento.
    res.set({ 'Content-Type': tipo, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
    res.send(datos);
  } catch (err) {
    next(err);
  }
}

export async function listarTodosController(_req, res, next) {
  try {
    res.status(200).json({ data: await listarTalleres({ todos: true }) });
  } catch (err) {
    next(err);
  }
}

export async function estadoController(req, res, next) {
  try {
    res.status(200).json({ data: await cambiarEstado(req.params.id, req.body) });
  } catch (err) {
    next(err);
  }
}

export async function eliminarController(req, res, next) {
  try {
    res.status(200).json({ data: await eliminarTaller(req.params.id) });
  } catch (err) {
    next(err);
  }
}
