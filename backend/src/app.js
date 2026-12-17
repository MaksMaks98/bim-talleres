import express from 'express';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import talleresRoutes from './routes/talleres.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/talleres', talleresRoutes);

app.use(errorHandler);

export default app;
