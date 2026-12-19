import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from './app.js';
import Taller from './models/Taller.js';
import { JPG } from '../test/fotos.js';
import { authHeader } from '../test/auth.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../test/db.js';

const SECRETOS = ['Ana Secreta', 'ana.secreta@example.com', 'Beto Reservado', 'beto.reservado@example.com'];

describe('Privacidad: ninguna respuesta pública incluye nombres ni emails de inscriptos', () => {
  let taller;

  beforeAll(conectarBaseDeTest);
  afterAll(desconectarBaseDeTest);
  beforeEach(async () => {
    await limpiarBaseDeTest();
    taller = await Taller.create({
      nombre: 'Taller de prueba',
      descripcion: 'Descripción',
      cupo: 2,
      fechaInicio: new Date('2999-01-01T15:00:00.000Z'),
      inscriptos: [
        { nombre: 'Ana Secreta', email: 'ana.secreta@example.com' },
        { nombre: 'Beto Reservado', email: 'beto.reservado@example.com' },
      ],
    });
  });

  const sinSecretos = (res) => {
    const texto = JSON.stringify(res.body) + JSON.stringify(res.headers);
    for (const secreto of SECRETOS) expect(texto).not.toContain(secreto);
    expect(texto).not.toContain('inscriptos');
  };

  const rutasPublicas = () => [
    ['GET /api/health', () => request(app).get('/api/health')],
    ['GET /api/talleres', () => request(app).get('/api/talleres')],
    ['GET /api/talleres/disponibles', () => request(app).get('/api/talleres/disponibles')],
    [
      'POST inscripción repetida (YA_INSCRIPTA)',
      () => request(app).post(`/api/talleres/${taller.id}/inscripciones`).send({ nombre: 'X', email: 'ANA.secreta@example.com' }),
    ],
    [
      'POST inscripción con cupo completo (CUPO_COMPLETO)',
      () => request(app).post(`/api/talleres/${taller.id}/inscripciones`).send({ nombre: 'Carla', email: 'carla@example.com' }),
    ],
    [
      'POST baja de una persona no inscripta (NO_INSCRIPTA)',
      () => request(app).post(`/api/talleres/${taller.id}/bajas`).send({ email: 'nadie@example.com' }),
    ],
    ['GET inscriptos sin sesión', () => request(app).get(`/api/talleres/${taller.id}/inscriptos`)],
    [
      'POST baja exitosa (devuelve el taller)',
      () => request(app).post(`/api/talleres/${taller.id}/bajas`).send({ email: 'ana.secreta@example.com' }),
    ],
    [
      'POST inscripción exitosa (devuelve el taller)',
      () => request(app).post(`/api/talleres/${taller.id}/inscripciones`).send({ nombre: 'Carla', email: 'carla@example.com' }),
    ],
  ];

  it.each(rutasPublicas().map(([nombre]) => nombre))('%s', async (nombre) => {
    const [, llamar] = rutasPublicas().find(([n]) => n === nombre);
    const res = await llamar();
    sinSecretos(res);
  });

  it('crear un taller (con sesión) tampoco devuelve inscriptos', async () => {
    const res = await request(app)
      .post('/api/talleres')
      .set(authHeader())
      .send({ nombre: 'Nuevo', descripcion: 'Desc', cupo: 3, fechaInicio: '2999-02-01T15:00:00.000Z', fotos: [JPG] });
    expect(res.status).toBe(201);
    sinSecretos(res);
  });

  it('el único lugar donde aparecen es GET inscriptos, y solo con sesión', async () => {
    const res = await request(app).get(`/api/talleres/${taller.id}/inscriptos`).set(authHeader());
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).toContain('ana.secreta@example.com');
  });
});
