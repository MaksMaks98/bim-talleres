import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import app from './app.js';

const ORIGEN_PERMITIDO = 'http://localhost:5173';

describe('CORS', () => {
  let original;
  beforeEach(() => {
    original = process.env.CORS_ORIGIN;
    process.env.CORS_ORIGIN = ORIGEN_PERMITIDO;
  });
  afterEach(() => {
    if (original === undefined) delete process.env.CORS_ORIGIN;
    else process.env.CORS_ORIGIN = original;
  });

  it('permite el origen configurado en CORS_ORIGIN', async () => {
    const res = await request(app).get('/api/health').set('Origin', ORIGEN_PERMITIDO);
    expect(res.headers['access-control-allow-origin']).toBe(ORIGEN_PERMITIDO);
  });

  it('no permite otros orígenes', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://sitio-ajeno.example.com');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('si CORS_ORIGIN no está configurado, no permite ningún origen', async () => {
    delete process.env.CORS_ORIGIN;
    const res = await request(app).get('/api/health').set('Origin', ORIGEN_PERMITIDO);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('responde el preflight con los métodos y encabezados que usa el frontend', async () => {
    const res = await request(app)
      .options('/api/talleres')
      .set('Origin', ORIGEN_PERMITIDO)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'authorization,content-type');
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe(ORIGEN_PERMITIDO);
    expect(res.headers['access-control-allow-methods']).toContain('POST');
    expect(res.headers['access-control-allow-headers'].toLowerCase()).toContain('authorization');
  });

  it('el preflight de un origen no permitido no habilita nada', async () => {
    const res = await request(app)
      .options('/api/talleres')
      .set('Origin', 'http://sitio-ajeno.example.com')
      .set('Access-Control-Request-Method', 'POST');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
