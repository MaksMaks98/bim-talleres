import { Router } from 'express';
import { loginController } from '../controllers/auth.js';

const router = Router();
router.post('/login', loginController);

export default router;
