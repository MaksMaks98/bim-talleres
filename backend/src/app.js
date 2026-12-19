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
// Crear y editar un taller reciben fotos: esas dos rutas leen su cuerpo en su propio router.
const json = express.json();
const llevaFotos = ({ method, path }) =>
  (method === 'POST' && /^\/api\/talleres\/?$/.test(path)) || (method === 'PUT' && /^\/api\/talleres\/[^/]+\/?$/.test(path));
app.use((req, res, next) => (llevaFotos(req) ? next() : json(req, res, next)));

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/talleres', ensureDb, talleresRoutes);

app.use(errorHandler);

export default app;
