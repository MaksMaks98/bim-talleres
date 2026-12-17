import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from './app.js';
import { conectarBaseDeTest, desconectarBaseDeTest } from '../test/db.js';

describe('GET /api/health', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);

  it('responde 200 e informa que la base está conectada', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ status: 'ok', db: 'connected' });
  });
});
