import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Taller from '../models/Taller.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';

const AHORA = new Date('2030-06-01T12:00:00.000Z');
const enDias = (n) => new Date(AHORA.getTime() + n * 24 * 60 * 60 * 1000);

const ana = { nombre: 'Ana Prueba', email: 'ana@example.com' };
const beto = { nombre: 'Beto Prueba', email: 'beto@example.com' };

const nuevo = (datos = {}) =>
  Taller.create({
    nombre: 'Taller',
    descripcion: 'Descripción',
    cupo: 3,
    fechaInicio: enDias(5),
    inscriptos: [ana, beto],
    ...datos,
  });

const baja = (id, cuerpo) => request(app).post(`/api/talleres/${id}/bajas`).send(cuerpo);
const inscribir = (id, cuerpo) => request(app).post(`/api/talleres/${id}/inscripciones`).send(cuerpo);

describe('POST /api/talleres/:id/bajas (HU-04)', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);
  beforeEach(async () => {
    await limpiarBaseDeTest();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AHORA);
  });
  afterEach(() => vi.useRealTimers());

  describe('baja correcta', () => {
    it('responde 200 y suma un lugar disponible', async () => {
      const taller = await nuevo({ cupo: 3 }); // 2 inscriptas, 1 lugar
      const res = await baja(taller.id, { email: 'ana@example.com' });
      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({ id: taller.id, cupo: 3, lugaresDisponibles: 2 });
    });

    it('quita solo a esa persona y deja a las demás', async () => {
      const taller = await nuevo();
      await baja(taller.id, { email: 'ana@example.com' });
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toEqual([beto]);
    });

    it('reconoce el email aunque cambien las mayúsculas', async () => {
      const taller = await nuevo();
      const res = await baja(taller.id, { email: 'ANA@Example.COM' });
      expect(res.status).toBe(200);
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos.map((i) => i.email)).toEqual(['beto@example.com']);
    });

    it('reconoce el email con espacios en los extremos', async () => {
      const taller = await nuevo();
      const res = await baja(taller.id, { email: '   ana@example.com  ' });
      expect(res.status).toBe(200);
    });

    it('no pide sesión', async () => {
      const taller = await nuevo();
      const res = await baja(taller.id, { email: 'ana@example.com' });
      expect(res.status).toBe(200);
    });

    it('se permite aunque el taller ya haya empezado', async () => {
      const taller = await nuevo({ fechaInicio: enDias(-1) });
      const res = await baja(taller.id, { email: 'ana@example.com' });
      expect(res.status).toBe(200);
      expect(res.body.data.lugaresDisponibles).toBe(2);
    });

    it('la respuesta no incluye inscriptos, nombres ni emails', async () => {
      const taller = await nuevo();
      const res = await baja(taller.id, { email: 'ana@example.com' });
      const texto = JSON.stringify(res.body);
      expect(res.body.data).not.toHaveProperty('inscriptos');
      expect(texto).not.toContain('Ana Prueba');
      expect(texto).not.toContain('Beto Prueba');
      expect(texto).not.toContain('@example.com');
    });

    it('libera el lugar: un taller completo vuelve a aceptar una inscripción', async () => {
      const taller = await nuevo({ cupo: 2 }); // completo
      const completo = await inscribir(taller.id, { nombre: 'Carla', email: 'carla@example.com' });
      expect(completo.body.error.code).toBe('CUPO_COMPLETO');

      await baja(taller.id, { email: 'ana@example.com' });
      const res = await inscribir(taller.id, { nombre: 'Carla', email: 'carla@example.com' });
      expect(res.status).toBe(201);
    });

    it('la persona que se dio de baja puede volver a inscribirse', async () => {
      const taller = await nuevo();
      await baja(taller.id, { email: 'ana@example.com' });
      const res = await inscribir(taller.id, ana);
      expect(res.status).toBe(201);
    });
  });

  describe('persona no inscripta', () => {
    it('responde 404 NO_INSCRIPTA y el cupo no cambia', async () => {
      const taller = await nuevo({ cupo: 3 });
      const res = await baja(taller.id, { email: 'nadie@example.com' });
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NO_INSCRIPTA');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(2);
    });

    it('darse de baja dos veces: la segunda responde 404 NO_INSCRIPTA', async () => {
      const taller = await nuevo();
      expect((await baja(taller.id, { email: 'ana@example.com' })).status).toBe(200);
      const segunda = await baja(taller.id, { email: 'ana@example.com' });
      expect(segunda.status).toBe(404);
      expect(segunda.body.error.code).toBe('NO_INSCRIPTA');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(1);
    });

    it('estar inscripta en otro taller no cuenta', async () => {
      const a = await nuevo();
      const b = await nuevo({ inscriptos: [] });
      const res = await baja(b.id, { email: 'ana@example.com' });
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NO_INSCRIPTA');
      const intacto = await Taller.findById(a.id).lean();
      expect(intacto.inscriptos).toHaveLength(2);
    });
  });

  describe('taller inexistente o id inválido', () => {
    it('si el taller no existe responde 404 TALLER_NO_ENCONTRADO', async () => {
      const res = await baja(new mongoose.Types.ObjectId().toString(), { email: 'ana@example.com' });
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('TALLER_NO_ENCONTRADO');
    });

    it('con un id sin formato válido responde 400 ID_INVALIDO', async () => {
      const res = await baja('no-es-un-id', { email: 'ana@example.com' });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('ID_INVALIDO');
    });
  });

  describe('datos inválidos: responde 400 DATOS_INVALIDOS y no modifica nada', () => {
    it.each([
      ['email ausente', {}],
      ['email vacío', { email: '' }],
      ['email solo espacios', { email: '   ' }],
      ['email sin arroba', { email: 'ana.example.com' }],
      ['email que no es texto', { email: { $ne: '' } }],
      ['email como lista', { email: ['ana@example.com'] }],
      ['email nulo', { email: null }],
    ])('%s', async (_caso, cuerpo) => {
      const taller = await nuevo();
      const res = await baja(taller.id, cuerpo);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('DATOS_INVALIDOS');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(2);
    });
  });

  describe('concurrencia', () => {
    it('la misma baja enviada dos veces a la vez se aplica una sola vez', async () => {
      const taller = await nuevo({ cupo: 3 });
      const [r1, r2] = await Promise.all([
        baja(taller.id, { email: 'ana@example.com' }),
        baja(taller.id, { email: 'ANA@example.com' }),
      ]);
      expect([r1.status, r2.status].sort()).toEqual([200, 404]);
      const rechazada = r1.status === 404 ? r1 : r2;
      expect(rechazada.body.error.code).toBe('NO_INSCRIPTA');
      const guardado = await Taller.findById(taller.id).lean();
      expect(guardado.inscriptos).toHaveLength(1);
    });
  });
});
