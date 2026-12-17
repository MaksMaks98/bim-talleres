import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth.js';
import { crearTallerController } from '../controllers/talleres.js';

const router = Router();
router.post('/', requireAuth, crearTallerController);

export default router;
