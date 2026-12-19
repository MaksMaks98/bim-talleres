import express, { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth.js';
import { crearTallerController, listarTalleresController, inscribirController, bajaController, listarDisponiblesController, listarInscriptosController, editarTallerController, fotoController, listarTodosController, estadoController, eliminarController } from '../controllers/talleres.js';

const router = Router();
// Tres fotos ya reducidas. El límite es mayor solo acá, y recién después de validar la sesión.
const jsonConFotos = express.json({ limit: '4.5mb' });
router.get('/', listarTalleresController);
router.get('/disponibles', listarDisponiblesController);
router.get('/todos', requireAuth, listarTodosController);
router.patch('/:id/estado', requireAuth, estadoController);
router.delete('/:id', requireAuth, eliminarController);
router.post('/', requireAuth, jsonConFotos, crearTallerController);
router.put('/:id', requireAuth, jsonConFotos, editarTallerController);
router.get('/:id/fotos/:fotoId', fotoController);
router.post('/:id/inscripciones', inscribirController);
router.post('/:id/bajas', bajaController);
router.get('/:id/inscriptos', requireAuth, listarInscriptosController);

export default router;
