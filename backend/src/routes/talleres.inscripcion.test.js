import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Taller from '../models/Taller.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';

const AHORA = new Date('2030-06-01T12:00:00.000Z');
const enDias = (n) => new Date(AHORA.getTime() + n * 24 * 60 * 60 * 1000);

const nuevo = (datos = {}) =>
  Taller.create({
    nombre: 'Taller',
    descripcion: 'Descripción',
    cupo: 3,
    fechaInicio: enDias(5),
    inscriptos: [],
    ...datos,
  });

const inscribir = (id, cuerpo) => request(app).post(`/api/talleres/${id}/inscripciones`).send(cuerpo);
const ana = { nombre: 'Ana Prueba', email: 'ana@example.com' };
const beto = { nombre: 'Beto Prueba', email: 'beto@example.com' };

describe('POST /api/talleres/:id/inscripciones (HU-03)', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);
  beforeEach(async () => {
    await limpiarBaseDeTest();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AHORA);
  });
  afterEach(() => vi.useRealTimers());

  describe('inscripción correcta', () => {
    it('con nombre y email válidos responde 201 y resta un lugar', async () => {
      const taller = await nuevo({ cupo: 3 });
      const res = await inscribir(taller.id, ana);
      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({ id: taller.id, cupo: 3, lugaresDisponibles: 2 });
    });

    it('guarda el email sin espacios en los extremos y en minúsculas, y el nombre recortado', async () => {
      const taller = await nuevo();
      await inscribir(taller.id, { nombre: '  Ana Prueba  ', email: '  ANA@Example.COM ' });
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toEqual([{ nombre: 'Ana Prueba', email: 'ana@example.com' }]);
    });

    it('la respuesta no incluye inscriptos, nombres ni emails', async () => {
      const taller = await nuevo();
      const res = await inscribir(taller.id, ana);
      const texto = JSON.stringify(res.body);
      expect(res.body.data).not.toHaveProperty('inscriptos');
      expect(texto).not.toContain('Ana Prueba');
      expect(texto).not.toContain('@example.com');
    });

    it('no pide sesión', async () => {
      const taller = await nuevo();
      const res = await inscribir(taller.id, ana);
      expect(res.status).toBe(201);
    });

    it('personas distintas pueden inscribirse en el mismo taller', async () => {
      const taller = await nuevo({ cupo: 3 });
      await inscribir(taller.id, ana);
      const res = await inscribir(taller.id, beto);
      expect(res.status).toBe(201);
      expect(res.body.data.lugaresDisponibles).toBe(1);
    });

    it('la misma persona puede inscribirse en talleres distintos', async () => {
      const a = await nuevo();
      const b = await nuevo();
      expect((await inscribir(a.id, ana)).status).toBe(201);
      expect((await inscribir(b.id, ana)).status).toBe(201);
    });
  });

  describe('cupo', () => {
    it('se puede tomar el último lugar y la inscripción siguiente responde 409 CUPO_COMPLETO', async () => {
      const taller = await nuevo({ cupo: 1 });
      const ultimo = await inscribir(taller.id, ana);
      expect(ultimo.status).toBe(201);
      expect(ultimo.body.data.lugaresDisponibles).toBe(0);

      const siguiente = await inscribir(taller.id, beto);
      expect(siguiente.status).toBe(409);
      expect(siguiente.body.error.code).toBe('CUPO_COMPLETO');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(1);
    });
  });

  describe('email repetido', () => {
    it('si ana@example.com está inscripta, ANA@example.com responde 409 YA_INSCRIPTA', async () => {
      const taller = await nuevo();
      await inscribir(taller.id, ana);
      const res = await inscribir(taller.id, { nombre: 'Otra Ana', email: 'ANA@example.com' });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('YA_INSCRIPTA');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(1);
    });

    it('también reconoce el email con espacios en los extremos', async () => {
      const taller = await nuevo();
      await inscribir(taller.id, ana);
      const res = await inscribir(taller.id, { nombre: 'Ana', email: '  ana@example.com  ' });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('YA_INSCRIPTA');
    });
  });

  describe('taller iniciado o inexistente', () => {
    it('si el taller ya empezó responde 409 TALLER_INICIADO', async () => {
      const taller = await nuevo({ fechaInicio: enDias(-1) });
      const res = await inscribir(taller.id, ana);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('TALLER_INICIADO');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(0);
    });

    it('si empieza justo ahora, ya se considera iniciado', async () => {
      const taller = await nuevo({ fechaInicio: AHORA });
      const res = await inscribir(taller.id, ana);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('TALLER_INICIADO');
    });

    it('si no existe responde 404 TALLER_NO_ENCONTRADO', async () => {
      const res = await inscribir(new mongoose.Types.ObjectId().toString(), ana);
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('TALLER_NO_ENCONTRADO');
    });

    it('con un id que no tiene formato válido responde 400 ID_INVALIDO', async () => {
      const res = await inscribir('no-es-un-id', ana);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('ID_INVALIDO');
    });
  });

  describe('orden de los motivos de rechazo: iniciado, ya inscripta, cupo completo', () => {
    it('iniciado gana sobre ya inscripta', async () => {
      const taller = await nuevo({ fechaInicio: enDias(-1), inscriptos: [ana] });
      const res = await inscribir(taller.id, ana);
      expect(res.body.error.code).toBe('TALLER_INICIADO');
    });

    it('iniciado gana sobre cupo completo', async () => {
      const taller = await nuevo({ fechaInicio: enDias(-1), cupo: 1, inscriptos: [ana] });
      const res = await inscribir(taller.id, beto);
      expect(res.body.error.code).toBe('TALLER_INICIADO');
    });

    it('ya inscripta gana sobre cupo completo', async () => {
      const taller = await nuevo({ cupo: 1, inscriptos: [ana] });
      const res = await inscribir(taller.id, ana);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('YA_INSCRIPTA');
    });
  });

  describe('datos inválidos: responde 400 DATOS_INVALIDOS y no inscribe', () => {
    it.each([
      ['nombre ausente', { nombre: undefined }],
      ['nombre vacío', { nombre: '' }],
      ['nombre solo espacios', { nombre: '   ' }],
      ['nombre que no es texto', { nombre: 42 }],
      ['email ausente', { email: undefined }],
      ['email vacío', { email: '   ' }],
      ['email sin arroba', { email: 'ana.example.com' }],
      ['email sin dominio', { email: 'ana@' }],
      ['email con espacios en el medio', { email: 'a na@example.com' }],
      ['email que no es texto', { email: { $ne: '' } }],
      ['email como lista', { email: ['ana@example.com'] }],
    ])('%s', async (_caso, cambio) => {
      const taller = await nuevo();
      const res = await inscribir(taller.id, { ...ana, ...cambio });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('DATOS_INVALIDOS');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(0);
    });

    it('cuerpo vacío', async () => {
      const taller = await nuevo();
      const res = await inscribir(taller.id, {});
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('DATOS_INVALIDOS');
    });
  });

  describe('concurrencia', () => {
    it('con un solo lugar y dos inscripciones simultáneas, entra una sola', async () => {
      const taller = await nuevo({ cupo: 1 });
      const [r1, r2] = await Promise.all([inscribir(taller.id, ana), inscribir(taller.id, beto)]);

      expect([r1.status, r2.status].sort()).toEqual([201, 409]);
      const rechazada = r1.status === 409 ? r1 : r2;
      expect(rechazada.body.error.code).toBe('CUPO_COMPLETO');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(1);
    });

    it('con un lugar y muchas inscripciones simultáneas, entra una sola', async () => {
      const taller = await nuevo({ cupo: 1 });
      const respuestas = await Promise.all(
        Array.from({ length: 10 }, (_, i) => inscribir(taller.id, { nombre: `Persona ${i}`, email: `p${i}@example.com` })),
      );
      expect(respuestas.filter((r) => r.status === 201)).toHaveLength(1);
      expect(respuestas.filter((r) => r.status === 409)).toHaveLength(9);
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(1);
    });

    it('con cupo 3 y 8 inscripciones simultáneas, entran exactamente 3', async () => {
      const taller = await nuevo({ cupo: 3 });
      const respuestas = await Promise.all(
        Array.from({ length: 8 }, (_, i) => inscribir(taller.id, { nombre: `Persona ${i}`, email: `p${i}@example.com` })),
      );
      expect(respuestas.filter((r) => r.status === 201)).toHaveLength(3);
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(3);
    });

    it('el mismo email enviado dos veces a la vez se inscribe una sola vez', async () => {
      const taller = await nuevo({ cupo: 5 });
      const [r1, r2] = await Promise.all([inscribir(taller.id, ana), inscribir(taller.id, { ...ana, email: 'ANA@example.com' })]);
      expect([r1.status, r2.status].sort()).toEqual([201, 409]);
      const rechazada = r1.status === 409 ? r1 : r2;
      expect(rechazada.body.error.code).toBe('YA_INSCRIPTA');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(1);
    });
  });
});
