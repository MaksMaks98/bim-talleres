import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../app.js';
import Taller from '../models/Taller.js';
import { authHeader } from '../../test/auth.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';

const ana = { nombre: 'Ana Prueba', email: 'ana@example.com' };
const beto = { nombre: 'Beto Prueba', email: 'beto@example.com' };

const nuevo = (datos = {}) =>
  Taller.create({
    nombre: 'Taller',
    descripcion: 'Descripción',
    cupo: 5,
    fechaInicio: new Date('2999-01-01T15:00:00.000Z'),
    inscriptos: [],
    ...datos,
  });

const ver = (id, headers = authHeader()) => request(app).get(`/api/talleres/${id}/inscriptos`).set(headers);

describe('GET /api/talleres/:id/inscriptos (HU-07)', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);
  beforeEach(limpiarBaseDeTest);

  describe('con sesión', () => {
    it('responde 200 con nombre y email de cada persona inscripta', async () => {
      const taller = await nuevo({ inscriptos: [ana, beto] });
      const res = await ver(taller.id);
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([ana, beto]);
    });

    it('muestra el email tal como se guardó, ya normalizado', async () => {
      const taller = await nuevo();
      await request(app)
        .post(`/api/talleres/${taller.id}/inscripciones`)
        .send({ nombre: 'Ana Prueba', email: '  ANA@Example.com ' });
      const res = await ver(taller.id);
      expect(res.body.data).toEqual([ana]);
    });

    it('solo trae las personas de ese taller', async () => {
      const a = await nuevo({ inscriptos: [ana] });
      await nuevo({ inscriptos: [beto] });
      const res = await ver(a.id);
      expect(res.body.data).toEqual([ana]);
    });

    it('no expone datos internos de la base, como _id o __v', async () => {
      const taller = await nuevo({ inscriptos: [ana] });
      const res = await ver(taller.id);
      expect(Object.keys(res.body.data[0]).sort()).toEqual(['email', 'nombre']);
    });

    it('sin inscripciones responde 200 con una lista vacía', async () => {
      const taller = await nuevo();
      const res = await ver(taller.id);
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it('si el taller no existe responde 404 TALLER_NO_ENCONTRADO', async () => {
      const res = await ver(new mongoose.Types.ObjectId().toString());
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('TALLER_NO_ENCONTRADO');
    });

    it('con un id sin formato válido responde 400 ID_INVALIDO', async () => {
      const res = await ver('no-es-un-id');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('ID_INVALIDO');
    });
  });

  describe('sin sesión válida: responde 401 y no expone datos', () => {
    const expiradoOAjeno = {
      'sin token': () => ({}),
      'con un token mal formado': () => ({ Authorization: 'Bearer basura' }),
      'con un token firmado con otra clave': () => ({
        Authorization: `Bearer ${jwt.sign({ sub: 'admin' }, 'otra-clave', { expiresIn: '2h' })}`,
      }),
      'con un token vencido': () => ({
        Authorization: `Bearer ${jwt.sign({ sub: 'admin' }, process.env.JWT_SECRET, { expiresIn: -10 })}`,
      }),
      'con un esquema distinto de Bearer': () => ({ Authorization: 'Basic abc' }),
    };

    it.each(Object.keys(expiradoOAjeno))('%s', async (caso) => {
      const taller = await nuevo({ inscriptos: [ana, beto] });
      const res = await ver(taller.id, expiradoOAjeno[caso]());
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('NO_AUTORIZADO');
      const texto = JSON.stringify(res.body);
      expect(res.body).not.toHaveProperty('data');
      expect(texto).not.toContain('Ana Prueba');
      expect(texto).not.toContain('@example.com');
    });

    it('responde 401 antes que 404: sin sesión no se revela si el taller existe', async () => {
      const res = await ver(new mongoose.Types.ObjectId().toString(), {});
      expect(res.status).toBe(401);
    });

    it('responde 401 antes que 400 ID_INVALIDO', async () => {
      const res = await ver('no-es-un-id', {});
      expect(res.status).toBe(401);
    });
  });
});
