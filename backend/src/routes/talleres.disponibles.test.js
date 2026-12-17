import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import Taller from '../models/Taller.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';

const AHORA = new Date('2030-06-01T12:00:00.000Z');
const enDias = (n) => new Date(AHORA.getTime() + n * 24 * 60 * 60 * 1000);

const persona = (i) => ({ nombre: `Persona ${i}`, email: `p${i}@example.com` });
const inscriptas = (n) => Array.from({ length: n }, (_, i) => persona(i));

const nuevo = (datos = {}) =>
  Taller.create({
    nombre: 'Taller',
    descripcion: 'Descripción',
    cupo: 3,
    fechaInicio: enDias(5),
    inscriptos: [],
    ...datos,
  });

const disponibles = () => request(app).get('/api/talleres/disponibles');
const nombres = (res) => res.body.data.map((t) => t.nombre);

describe('GET /api/talleres/disponibles (HU-05)', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);
  beforeEach(async () => {
    await limpiarBaseDeTest();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AHORA);
  });
  afterEach(() => vi.useRealTimers());

  it('sin talleres responde 200 con una lista vacía', async () => {
    const res = await disponibles();
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('solo aparecen los que no empezaron y tienen al menos un lugar', async () => {
    await nuevo({ nombre: 'Disponible' });
    await nuevo({ nombre: 'Iniciado', fechaInicio: enDias(-1) });
    await nuevo({ nombre: 'Completo', cupo: 2, inscriptos: inscriptas(2) });
    await nuevo({ nombre: 'Iniciado y completo', fechaInicio: enDias(-3), cupo: 1, inscriptos: inscriptas(1) });
    const res = await disponibles();
    expect(res.status).toBe(200);
    expect(nombres(res)).toEqual(['Disponible']);
  });

  it('un taller que empieza justo ahora ya no está disponible', async () => {
    await nuevo({ nombre: 'Justo ahora', fechaInicio: AHORA });
    await nuevo({ nombre: 'Un segundo después', fechaInicio: new Date(AHORA.getTime() + 1000) });
    const res = await disponibles();
    expect(nombres(res)).toEqual(['Un segundo después']);
  });

  it('cada uno indica cuántos lugares quedan', async () => {
    await nuevo({ nombre: 'Vacío', cupo: 4, fechaInicio: enDias(1) });
    await nuevo({ nombre: 'Casi lleno', cupo: 4, inscriptos: inscriptas(3), fechaInicio: enDias(2) });
    const res = await disponibles();
    expect(res.body.data.map((t) => [t.nombre, t.lugaresDisponibles])).toEqual([
      ['Vacío', 4],
      ['Casi lleno', 1],
    ]);
  });

  it('cada taller trae los mismos datos públicos que el listado completo', async () => {
    await nuevo({
      nombre: 'Costura copta',
      descripcion: 'Cuaderno cosido a mano',
      cupo: 4,
      fechaInicio: new Date('2030-06-10T18:00:00.000Z'),
      inscriptos: inscriptas(1),
    });
    const res = await disponibles();
    expect(res.body.data[0]).toEqual({
      id: expect.any(String),
      nombre: 'Costura copta',
      descripcion: 'Cuaderno cosido a mano',
      fechaInicio: '2030-06-10T18:00:00.000Z',
      cupo: 4,
      lugaresDisponibles: 3,
    });
  });

  it('los ordena por fecha de inicio, del más próximo al más lejano', async () => {
    await nuevo({ nombre: 'Lejano', fechaInicio: enDias(30) });
    await nuevo({ nombre: 'Próximo', fechaInicio: enDias(2) });
    await nuevo({ nombre: 'Medio', fechaInicio: enDias(10) });
    const res = await disponibles();
    expect(nombres(res)).toEqual(['Próximo', 'Medio', 'Lejano']);
  });

  it('es público: no pide sesión', async () => {
    const res = await disponibles();
    expect(res.status).toBe(200);
  });

  it('la respuesta pública no incluye nombres ni emails de personas inscriptas', async () => {
    await nuevo({ cupo: 5, inscriptos: [{ nombre: 'Ana Secreta', email: 'ana.secreta@example.com' }] });
    const res = await disponibles();
    const texto = JSON.stringify(res.body);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]).not.toHaveProperty('inscriptos');
    expect(texto).not.toContain('Ana Secreta');
    expect(texto).not.toContain('@example.com');
  });

  describe('un taller completo deja de aparecer y vuelve cuando alguien se da de baja', () => {
    it('al tomarse el último lugar desaparece, y al darse de baja reaparece', async () => {
      const taller = await nuevo({ nombre: 'Último lugar', cupo: 1 });
      expect(nombres(await disponibles())).toEqual(['Último lugar']);

      const inscripcion = await request(app)
        .post(`/api/talleres/${taller.id}/inscripciones`)
        .send({ nombre: 'Ana', email: 'ana@example.com' });
      expect(inscripcion.status).toBe(201);
      expect(nombres(await disponibles())).toEqual([]);

      const baja = await request(app).post(`/api/talleres/${taller.id}/bajas`).send({ email: 'ana@example.com' });
      expect(baja.status).toBe(200);
      const vuelve = await disponibles();
      expect(nombres(vuelve)).toEqual(['Último lugar']);
      expect(vuelve.body.data[0].lugaresDisponibles).toBe(1);
    });
  });
});
