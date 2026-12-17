import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth.js';
import { crearTallerController, listarTalleresController } from '../controllers/talleres.js';

const router = Router();
router.get('/', listarTalleresController);
router.post('/', requireAuth, crearTallerController);

export default router;
