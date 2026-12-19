import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import Taller from '../models/Taller.js';
import { authHeader } from '../../test/auth.js';
import { JPG } from '../../test/fotos.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';

const AHORA = new Date('2030-06-01T12:00:00.000Z');
const FUTURA = '2030-06-10T18:00:00.000Z';

const valido = () => ({
  nombre: 'Encuadernación copta',
  descripcion: 'Aprendé a coser un cuaderno a mano.',
  cupo: 8,
  fechaInicio: FUTURA,
  fotos: [JPG],
});

const crear = (cuerpo, headers = authHeader()) =>
  request(app).post('/api/talleres').set(headers).send(cuerpo);

describe('POST /api/talleres (HU-01)', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);
  beforeEach(async () => {
    await limpiarBaseDeTest();
    // Solo se congela Date: los timers reales siguen funcionando para Mongo.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AHORA);
  });
  afterEach(() => vi.useRealTimers());

  it('con datos válidos y sesión responde 201 con el taller y sus lugares disponibles', async () => {
    const res = await crear(valido());
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      nombre: 'Encuadernación copta',
      descripcion: 'Aprendé a coser un cuaderno a mano.',
      cupo: 8,
      lugaresDisponibles: 8,
      fechaInicio: FUTURA,
    });
    expect(res.body.data.id).toBeTruthy();
  });

  it('la respuesta nunca incluye inscriptos', async () => {
    const res = await crear(valido());
    expect(res.body.data).not.toHaveProperty('inscriptos');
  });

  it('el taller queda guardado en la base, sin inscriptos y con la fecha en UTC', async () => {
    const res = await crear(valido());
    const guardado = await Taller.findById(res.body.data.id).lean();
    expect(guardado.nombre).toBe('Encuadernación copta');
    expect(guardado.inscriptos).toEqual([]);
    expect(guardado.fechaInicio.toISOString()).toBe(FUTURA);
  });

  it('recorta los espacios de nombre y descripción', async () => {
    const res = await crear({ ...valido(), nombre: '  Taller  ', descripcion: '  Desc  ' });
    expect(res.status).toBe(201);
    expect(res.body.data.nombre).toBe('Taller');
    expect(res.body.data.descripcion).toBe('Desc');
  });

  it('acepta un cupo de 1', async () => {
    const res = await crear({ ...valido(), cupo: 1 });
    expect(res.status).toBe(201);
    expect(res.body.data.lugaresDisponibles).toBe(1);
  });

  it('ignora campos que no corresponden, como inscriptos o lugaresDisponibles', async () => {
    const res = await crear({
      ...valido(),
      inscriptos: [{ nombre: 'Ana', email: 'ana@example.com' }],
      lugaresDisponibles: 0,
    });
    expect(res.status).toBe(201);
    expect(res.body.data.lugaresDisponibles).toBe(8);
    const guardado = await Taller.findById(res.body.data.id).lean();
    expect(guardado.inscriptos).toEqual([]);
  });

  describe('datos inválidos: responde 400 DATOS_INVALIDOS y no crea el taller', () => {
    it.each([
      ['nombre ausente', { nombre: undefined }],
      ['nombre vacío', { nombre: '' }],
      ['nombre solo espacios', { nombre: '    ' }],
      ['nombre que no es texto', { nombre: 123 }],
      ['descripción ausente', { descripcion: undefined }],
      ['descripción solo espacios', { descripcion: '   ' }],
      ['descripción que no es texto', { descripcion: { $ne: '' } }],
      ['cupo ausente', { cupo: undefined }],
      ['cupo 0', { cupo: 0 }],
      ['cupo negativo', { cupo: -3 }],
      ['cupo decimal', { cupo: 2.5 }],
      ['cupo como texto', { cupo: '5' }],
      ['cupo nulo', { cupo: null }],
      ['fecha ausente', { fechaInicio: undefined }],
      ['fecha con formato inválido', { fechaInicio: 'mañana' }],
      ['fecha que no es texto', { fechaInicio: 1900000000000 }],
      ['fecha pasada', { fechaInicio: '2030-06-01T11:59:59.000Z' }],
      ['fecha igual a ahora', { fechaInicio: AHORA.toISOString() }],
    ])('%s', async (_caso, cambio) => {
      const res = await crear({ ...valido(), ...cambio });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('DATOS_INVALIDOS');
      expect(await Taller.countDocuments()).toBe(0);
    });

    it('cuerpo vacío', async () => {
      const res = await crear({});
      expect(res.status).toBe(400);
      expect(await Taller.countDocuments()).toBe(0);
    });

    it('indica qué campo falló para mostrar el error junto al campo', async () => {
      const res = await crear({ ...valido(), cupo: 0, nombre: ' ' });
      expect(res.status).toBe(400);
      expect(Object.keys(res.body.error.fields).sort()).toEqual(['cupo', 'nombre']);
    });
  });

  describe('sin sesión válida: responde 401 y no crea el taller', () => {
    it('sin token', async () => {
      const res = await crear(valido(), {});
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('NO_AUTORIZADO');
      expect(await Taller.countDocuments()).toBe(0);
    });

    it('con token vencido', async () => {
      const token = jwt.sign({ sub: 'admin' }, process.env.JWT_SECRET, { expiresIn: -10 });
      const res = await crear(valido(), { Authorization: `Bearer ${token}` });
      expect(res.status).toBe(401);
      expect(await Taller.countDocuments()).toBe(0);
    });
  });
});
