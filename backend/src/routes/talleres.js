import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth.js';
import { crearTallerController, listarTalleresController, inscribirController, bajaController, listarDisponiblesController, listarInscriptosController } from '../controllers/talleres.js';

const router = Router();
router.get('/', listarTalleresController);
router.get('/disponibles', listarDisponiblesController);
router.post('/', requireAuth, crearTallerController);
router.post('/:id/inscripciones', inscribirController);
router.post('/:id/bajas', bajaController);
router.get('/:id/inscriptos', requireAuth, listarInscriptosController);

export default router;
