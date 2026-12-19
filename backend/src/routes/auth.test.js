import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { JPG } from '../../test/fotos.js';
import { conectarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';

const EMAIL = 'admin@example.com';
const CLAVE = 'clave-de-prueba-123';

describe('POST /api/auth/login (HU-06)', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);

  it('con credenciales correctas responde 200 y un token que vence en 2 horas', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: EMAIL, password: CLAVE });
    expect(res.status).toBe(200);
    const { token } = res.body.data;
    expect(typeof token).toBe('string');
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    expect(payload.exp - payload.iat).toBe(2 * 60 * 60);
  });

  it('reconoce el email sin importar mayúsculas ni espacios en los extremos', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: '  ADMIN@Example.com ', password: CLAVE });
    expect(res.status).toBe(200);
  });

  it('con email incorrecto responde 401 CREDENCIALES_INVALIDAS', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'otra@example.com', password: CLAVE });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('CREDENCIALES_INVALIDAS');
  });

  it('con contraseña incorrecta responde 401 con el mismo mensaje que con email incorrecto', async () => {
    const mal = await request(app).post('/api/auth/login').send({ email: EMAIL, password: 'incorrecta' });
    const otro = await request(app).post('/api/auth/login').send({ email: 'otra@example.com', password: CLAVE });
    expect(mal.status).toBe(401);
    expect(mal.body.error.code).toBe('CREDENCIALES_INVALIDAS');
    expect(mal.body.error.message).toBe(otro.body.error.message);
  });

  it.each([
    ['sin cuerpo', {}],
    ['sin email', { password: CLAVE }],
    ['sin contraseña', { email: EMAIL }],
    ['con email vacío', { email: '   ', password: CLAVE }],
    ['con tipos que no son texto', { email: { $ne: '' }, password: 12345 }],
  ])('%s responde 400 DATOS_INVALIDOS', async (_caso, cuerpo) => {
    const res = await request(app).post('/api/auth/login').send(cuerpo);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('DATOS_INVALIDOS');
  });

  it('nunca devuelve el hash ni la contraseña en la respuesta', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: EMAIL, password: 'incorrecta' });
    const texto = JSON.stringify(res.body);
    expect(texto).not.toContain(process.env.ADMIN_PASSWORD_HASH);
    expect(texto).not.toContain('incorrecta');
  });
});

describe('Sesión requerida para crear talleres (HU-06)', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);

  const cuerpo = { nombre: 'Taller', descripcion: 'Desc', cupo: 5, fechaInicio: '2999-01-01T15:00:00.000Z', fotos: [JPG] };

  it('sin token responde 401 NO_AUTORIZADO', async () => {
    const res = await request(app).post('/api/talleres').send(cuerpo);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('NO_AUTORIZADO');
  });

  it('con un token mal formado responde 401', async () => {
    const res = await request(app).post('/api/talleres').set('Authorization', 'Bearer basura').send(cuerpo);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('NO_AUTORIZADO');
  });

  it('con un token firmado con otra clave responde 401', async () => {
    const token = jwt.sign({ sub: 'admin' }, 'otra-clave', { expiresIn: '2h' });
    const res = await request(app).post('/api/talleres').set('Authorization', `Bearer ${token}`).send(cuerpo);
    expect(res.status).toBe(401);
  });

  it('con un token vencido responde 401', async () => {
    const token = jwt.sign({ sub: 'admin' }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await request(app).post('/api/talleres').set('Authorization', `Bearer ${token}`).send(cuerpo);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('NO_AUTORIZADO');
  });

  it('con un token válido el middleware deja pasar la request (no responde 401)', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: EMAIL, password: CLAVE });
    const res = await request(app)
      .post('/api/talleres')
      .set('Authorization', `Bearer ${login.body.data.token}`)
      .send(cuerpo);
    expect(res.status).not.toBe(401);
  });
});
