import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from './app.js';

// En un entorno serverless no hay server.js que conecte: la app conecta al llegar la request.
describe('Conexión a MongoDB bajo demanda', () => {
  let server;
  let uriOriginal;

  beforeAll(async () => {
    server = await MongoMemoryServer.create();
  });
  afterAll(async () => {
    await server.stop();
  });
  beforeEach(async () => {
    uriOriginal = process.env.MONGODB_URI;
    process.env.MONGODB_URI = server.getUri();
    await mongoose.disconnect();
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    await mongoose.disconnect();
    if (uriOriginal === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = uriOriginal;
  });

  it('conecta sola en la primera request a talleres', async () => {
    const res = await request(app).get('/api/talleres');
    expect(res.status).toBe(200);
    expect(mongoose.connection.readyState).toBe(1);
  });

  it('health también conecta y responde connected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.data).toEqual({ status: 'ok', db: 'connected' });
  });

  it('reutiliza la conexión entre requests, incluso simultáneas', async () => {
    const conectar = vi.spyOn(mongoose, 'connect');
    await Promise.all([request(app).get('/api/talleres'), request(app).get('/api/talleres')]);
    await request(app).get('/api/talleres');
    expect(conectar).toHaveBeenCalledTimes(1);
  });

  it('si la conexión falla responde 500 sin detalles y reintenta en la request siguiente', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(mongoose, 'connect').mockRejectedValueOnce(new Error('detalle-interno-secreto'));
    const falla = await request(app).get('/api/talleres');
    expect(falla.status).toBe(500);
    expect(falla.body.error.code).toBe('ERROR_INTERNO');
    expect(JSON.stringify(falla.body)).not.toContain('detalle-interno-secreto');

    const reintento = await request(app).get('/api/talleres');
    expect(reintento.status).toBe(200);
  });

  it('health informa disconnected si no se puede conectar', async () => {
    delete process.env.MONGODB_URI;
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ status: 'ok', db: 'disconnected' });
  });
});
