import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import Taller from '../models/Taller.js';
import Foto from '../models/Foto.js';
import { cargarFotosPorDefecto } from '../services/fotos.js';
import { authHeader } from '../../test/auth.js';
import { conectarBaseDeTest, limpiarBaseDeTest, desconectarBaseDeTest } from '../../test/db.js';
import { JPG, PNG, TEXTO_DISFRAZADO, jpgDe } from '../../test/fotos.js';

const datos = (cambios) => ({
  nombre: 'Encuadernación copta',
  descripcion: 'Aprendé a coser un cuaderno a mano.',
  cupo: 8,
  fechaInicio: '2999-01-01T15:00:00.000Z',
  fotos: [JPG],
  ...cambios,
});
const crear = (cambios) => request(app).post('/api/talleres').set(authHeader()).send(datos(cambios));
const editar = (id, cambios, headers = authHeader()) =>
  request(app).put(`/api/talleres/${id}`).set(headers).send(datos(cambios));

beforeAll(conectarBaseDeTest);
afterAll(desconectarBaseDeTest);
beforeEach(limpiarBaseDeTest);

describe('fotos al crear un taller (HU-09)', () => {
  it('guarda hasta 3 fotos JPG o PNG y devuelve sus direcciones', async () => {
    const res = await crear({ fotos: [JPG, PNG, JPG] });
    expect(res.status).toBe(201);
    expect(res.body.data.fotos).toHaveLength(3);
    expect(res.body.data.fotos[0]).toMatch(new RegExp(`^/api/talleres/${res.body.data.id}/fotos/[0-9a-f]{24}$`));
    expect(await Foto.countDocuments()).toBe(3);
  });

  it.each([
    ['sin fotos', undefined],
    ['lista vacía', []],
    ['cuatro fotos', [JPG, JPG, JPG, JPG]],
    ['no es una lista', JPG],
    ['algo que no es una imagen', [TEXTO_DISFRAZADO]],
    ['un formato no admitido', ['data:image/gif;base64,R0lGODlh']],
    ['más de 1 MB ya reducida', [jpgDe(1_100_000)]],
  ])('rechaza: %s', async (_caso, fotos) => {
    const res = await crear({ fotos });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.fotos).toBeTruthy();
    expect(await Taller.countDocuments()).toBe(0);
    expect(await Foto.countDocuments()).toBe(0);
  });

  it('acepta tres fotos grandes, aunque superen el límite común de las demás rutas', async () => {
    const res = await crear({ fotos: [jpgDe(900_000), jpgDe(900_000), jpgDe(900_000)] });
    expect(res.status).toBe(201);
  });

  it('sin sesión responde 401 sin guardar nada', async () => {
    const res = await request(app).post('/api/talleres').send(datos());
    expect(res.status).toBe(401);
    expect(await Foto.countDocuments()).toBe(0);
  });

  it('las demás rutas siguen rechazando cuerpos grandes', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a'.repeat(200_000) });
    expect(res.status).toBe(413);
  });
});

describe('GET de una foto', () => {
  it('es pública y devuelve la imagen con su tipo', async () => {
    const { body } = await crear({ fotos: [PNG] });
    const res = await request(app).get(body.data.fotos[0]);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('image/png');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body.length).toBe(9);
  });

  it('responde 404 si la foto no es de ese taller', async () => {
    const uno = (await crear()).body.data;
    const otro = (await crear()).body.data;
    const ajena = uno.fotos[0].split('/').pop();
    const res = await request(app).get(`/api/talleres/${otro.id}/fotos/${ajena}`);
    expect(res.status).toBe(404);
  });

  it('la lista pública incluye las direcciones', async () => {
    const { body } = await crear();
    const res = await request(app).get('/api/talleres');
    expect(res.body.data[0].fotos).toEqual(body.data.fotos);
  });
});

describe('PUT /api/talleres/:id (HU-10)', () => {
  const nuevo = async (cambios) => (await crear(cambios)).body.data;

  it('cambia todos los datos y conserva las fotos que se mantienen', async () => {
    const taller = await nuevo({ fotos: [JPG, PNG] });
    const res = await editar(taller.id, {
      nombre: ' Costura ',
      descripcion: 'Otra',
      cupo: 3,
      fechaInicio: '2999-05-05T15:00:00.000Z',
      fotos: [taller.fotos[1], JPG],
    });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ nombre: 'Costura', descripcion: 'Otra', cupo: 3, fechaInicio: '2999-05-05T15:00:00.000Z' });
    expect(res.body.data.fotos[0]).toBe(taller.fotos[1]);
    expect(res.body.data.fotos[1]).not.toBe(taller.fotos[0]);
    expect(await Foto.countDocuments()).toBe(2);
    expect((await request(app).get(taller.fotos[0])).status).toBe(404);
  });

  it('no toca a las personas inscriptas', async () => {
    const taller = await nuevo();
    await request(app).post(`/api/talleres/${taller.id}/inscripciones`).send({ nombre: 'Ana', email: 'ana@example.com' });
    const res = await editar(taller.id, { fotos: taller.fotos, inscriptos: [] });
    expect(res.body.data.lugaresDisponibles).toBe(7);
    expect(res.body.data).not.toHaveProperty('inscriptos');
    expect((await Taller.findById(taller.id)).inscriptos).toHaveLength(1);
  });

  it('no deja el cupo por debajo de las personas inscriptas', async () => {
    const taller = await nuevo();
    for (const email of ['a@example.com', 'b@example.com']) {
      await request(app).post(`/api/talleres/${taller.id}/inscripciones`).send({ nombre: 'P', email });
    }
    const res = await editar(taller.id, { cupo: 1, fotos: [PNG] });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CUPO_INSUFICIENTE');
    expect(res.body.error.fields.cupo).toBeTruthy();
    expect((await Taller.findById(taller.id)).cupo).toBe(8);
    expect(await Foto.countDocuments()).toBe(1);
  });

  it('permite editar un taller que ya empezó si la fecha no cambia', async () => {
    const taller = await Taller.create({ nombre: 'Viejo', descripcion: 'D', cupo: 5, fechaInicio: new Date('2000-01-01T15:00:30.000Z') });
    const res = await editar(taller.id, { fechaInicio: '2000-01-01T15:00:00.000Z' });
    expect(res.status).toBe(200);
    expect((await Taller.findById(taller.id)).fechaInicio.toISOString()).toBe('2000-01-01T15:00:30.000Z');
  });

  it('si la fecha cambia, la nueva tiene que ser futura', async () => {
    const taller = await nuevo();
    const res = await editar(taller.id, { fechaInicio: '2001-01-01T15:00:00.000Z', fotos: taller.fotos });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.fechaInicio).toBeTruthy();
  });

  it('rechaza conservar la foto de otro taller', async () => {
    const uno = await nuevo();
    const otro = await nuevo();
    const res = await editar(uno.id, { fotos: otro.fotos });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.fotos).toBeTruthy();
  });

  it('sin sesión responde 401 y no cambia nada', async () => {
    const taller = await nuevo();
    const res = await editar(taller.id, { nombre: 'Cambiado' }, {});
    expect(res.status).toBe(401);
    expect((await Taller.findById(taller.id)).nombre).toBe('Encuadernación copta');
  });

  it('responde 404 si el taller no existe', async () => {
    const res = await editar('0123456789abcdef01234567');
    expect(res.status).toBe(404);
    expect(await Foto.countDocuments()).toBe(0);
  });
});

describe('fotos por defecto para talleres ya cargados', () => {
  it('completa solo los talleres sin fotos, sin tocar otros datos, y se puede repetir', async () => {
    const viejo = await Taller.create({
      nombre: 'Viejo', descripcion: 'D', cupo: 5, fechaInicio: new Date('2999-01-01'),
      inscriptos: [{ nombre: 'Ana', email: 'ana@example.com' }],
    });
    const conFotos = (await crear()).body.data;
    const imagenes = [1, 2, 3].map(() => Buffer.from(JPG.split(',')[1], 'base64'));

    expect(await cargarFotosPorDefecto(imagenes)).toBe(1);
    expect(await cargarFotosPorDefecto(imagenes)).toBe(0);

    const despues = await Taller.findById(viejo.id);
    expect(despues.fotos).toHaveLength(3);
    expect(despues.inscriptos).toHaveLength(1);
    expect((await Taller.findById(conFotos.id)).fotos).toHaveLength(1);
    expect(await Foto.countDocuments()).toBe(4);
  });
});
