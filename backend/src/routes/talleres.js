import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth.js';

const router = Router();
// HU-01 agrega el controller; por ahora solo se exige sesión.
router.post('/', requireAuth);

export default router;
