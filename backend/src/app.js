import express from 'express';
import cors from 'cors';
import { getConfig } from './config/env.js';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import talleresRoutes from './routes/talleres.js';
import { ensureDb } from './middlewares/ensureDb.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
// Solo se permite el origen configurado en CORS_ORIGIN; sin configurar, ninguno.
app.use(
  cors({
    origin: (origin, callback) => callback(null, Boolean(origin) && origin === getConfig().corsOrigin),
  }),
);
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/talleres', ensureDb, talleresRoutes);

app.use(errorHandler);

export default app;
