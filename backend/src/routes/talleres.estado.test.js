import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import Taller from '../models/Taller.js';
import Foto from '../models/Foto.js';
import { authHeader } from '../../test/auth.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';
import { JPG } from '../../test/fotos.js';

const crear = async () =>
  (
    await request(app)
      .post('/api/talleres')
      .set(authHeader())
      .send({ nombre: 'Copta', descripcion: 'D', cupo: 4, fechaInicio: '2999-01-01T15:00:00.000Z', fotos: [JPG] })
  ).body.data;
const estado = (id, habilitado, headers = authHeader()) =>
  request(app).patch(`/api/talleres/${id}/estado`).set(headers).send({ habilitado });
const eliminar = (id, headers = authHeader()) => request(app).delete(`/api/talleres/${id}`).set(headers);
const inscribir = (id) =>
  request(app).post(`/api/talleres/${id}/inscripciones`).send({ nombre: 'Ana', email: 'ana@example.com' });

beforeAll(conectarBaseDeTest);
afterAll(desconectarBaseDeTest);
beforeEach(limpiarBaseDeTest);

describe('deshabilitar un taller (HU-11)', () => {
  it('deja de verse en las listas públicas y la administración lo sigue viendo', async () => {
    const { id } = await crear();
    const res = await estado(id, false);
    expect(res.status).toBe(200);
    expect(res.body.data.habilitado).toBe(false);
    expect((await request(app).get('/api/talleres')).body.data).toEqual([]);
    expect((await request(app).get('/api/talleres/disponibles')).body.data).toEqual([]);
    const todos = await request(app).get('/api/talleres/todos').set(authHeader());
    expect(todos.body.data.map((t) => t.id)).toEqual([id]);
    expect(todos.body.data[0]).not.toHaveProperty('inscriptos');
  });

  it('no admite inscripciones, pero sí bajas', async () => {
    const { id } = await crear();
    await inscribir(id);
    await estado(id, false);
    const res = await request(app).post(`/api/talleres/${id}/inscripciones`).send({ nombre: 'B', email: 'b@example.com' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('TALLER_DESHABILITADO');
    const baja = await request(app).post(`/api/talleres/${id}/bajas`).send({ email: 'ana@example.com' });
    expect(baja.status).toBe(200);
  });

  it('se puede volver a habilitar', async () => {
    const { id } = await crear();
    await estado(id, false);
    await estado(id, true);
    expect((await request(app).get('/api/talleres')).body.data).toHaveLength(1);
    expect((await inscribir(id)).status).toBe(201);
  });

  it('valida el dato, la sesión y que el taller exista', async () => {
    const { id } = await crear();
    expect((await estado(id, 'no')).status).toBe(400);
    expect((await estado(id, false, {})).status).toBe(401);
    expect((await estado('0123456789abcdef01234567', false)).status).toBe(404);
    expect((await request(app).get('/api/talleres/todos')).status).toBe(401);
  });
});

describe('eliminar un taller (HU-11)', () => {
  it('rechaza eliminar uno habilitado', async () => {
    const { id } = await crear();
    const res = await eliminar(id);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('TALLER_HABILITADO');
    expect(await Taller.countDocuments()).toBe(1);
  });

  it('elimina uno deshabilitado junto con sus fotos', async () => {
    const { id } = await crear();
    await estado(id, false);
    expect((await eliminar(id)).status).toBe(200);
    expect(await Taller.countDocuments()).toBe(0);
    expect(await Foto.countDocuments()).toBe(0);
  });

  it('pide sesión y responde 404 si no existe', async () => {
    const { id } = await crear();
    await estado(id, false);
    expect((await eliminar(id, {})).status).toBe(401);
    expect((await eliminar('0123456789abcdef01234567')).status).toBe(404);
    expect(await Taller.countDocuments()).toBe(1);
  });
});
