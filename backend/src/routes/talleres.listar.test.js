import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import Taller from '../models/Taller.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';

const AHORA = new Date('2030-06-01T12:00:00.000Z');
const enDias = (n) => new Date(AHORA.getTime() + n * 24 * 60 * 60 * 1000);

const nuevo = (datos = {}) =>
  Taller.create({
    nombre: 'Taller',
    descripcion: 'Descripción',
    cupo: 5,
    fechaInicio: enDias(5),
    inscriptos: [],
    ...datos,
  });

describe('GET /api/talleres (HU-02)', () => {
  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);
  beforeEach(async () => {
    await limpiarBaseDeTest();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AHORA);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('sin talleres responde 200 con una lista vacía', async () => {
    const res = await request(app).get('/api/talleres');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('cada taller trae nombre, descripción, fecha de inicio, cupo y lugares restantes', async () => {
    await nuevo({
      nombre: 'Costura copta',
      descripcion: 'Cuaderno cosido a mano',
      cupo: 4,
      fechaInicio: new Date('2030-06-10T18:00:00.000Z'),
      inscriptos: [{ nombre: 'Ana Prueba', email: 'ana@example.com' }],
    });
    const res = await request(app).get('/api/talleres');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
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
    const res = await request(app).get('/api/talleres');
    expect(res.body.data.map((t) => t.nombre)).toEqual(['Próximo', 'Medio', 'Lejano']);
  });

  it('incluye todos los talleres: completos y ya iniciados también', async () => {
    await nuevo({ nombre: 'Completo', cupo: 1, inscriptos: [{ nombre: 'Ana', email: 'ana@example.com' }] });
    await nuevo({ nombre: 'Iniciado', fechaInicio: enDias(-1) });
    await nuevo({ nombre: 'Abierto' });
    const res = await request(app).get('/api/talleres');
    expect(res.body.data.map((t) => t.nombre).sort()).toEqual(['Abierto', 'Completo', 'Iniciado']);
    const completo = res.body.data.find((t) => t.nombre === 'Completo');
    expect(completo.lugaresDisponibles).toBe(0);
  });

  it('es público: no pide sesión', async () => {
    const res = await request(app).get('/api/talleres');
    expect(res.status).toBe(200);
  });

  it('la respuesta pública no incluye nombres ni emails de personas inscriptas', async () => {
    await nuevo({
      inscriptos: [
        { nombre: 'Ana Secreta', email: 'ana.secreta@example.com' },
        { nombre: 'Beto Reservado', email: 'beto.reservado@example.com' },
      ],
    });
    const res = await request(app).get('/api/talleres');
    const texto = JSON.stringify(res.body);
    expect(res.body.data[0]).not.toHaveProperty('inscriptos');
    expect(texto).not.toContain('Ana Secreta');
    expect(texto).not.toContain('Beto Reservado');
    expect(texto).not.toContain('@example.com');
  });

  it('si falla la base responde 500 ERROR_INTERNO sin exponer detalles internos', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Taller, 'find').mockImplementation(() => {
      throw new Error('detalle-interno-secreto');
    });
    const res = await request(app).get('/api/talleres');
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('ERROR_INTERNO');
    const texto = JSON.stringify(res.body);
    expect(texto).not.toContain('detalle-interno-secreto');
    expect(texto).not.toContain('stack');
  });
});
