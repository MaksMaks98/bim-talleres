import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth.js';
import { crearTallerController, listarTalleresController, inscribirController } from '../controllers/talleres.js';

const router = Router();
router.get('/', listarTalleresController);
router.post('/', requireAuth, crearTallerController);
router.post('/:id/inscripciones', inscribirController);

export default router;
