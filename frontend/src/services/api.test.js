import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getTalleres, inscribir, crearTaller, editarTaller } from './api.js';

const responder = (status, body) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

describe('servicio de la API', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.test/api');
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('pide la lista completa o la de disponibles y devuelve data', async () => {
    fetch.mockImplementation(() => responder(200, { data: [] }));
    expect(await getTalleres()).toEqual([]);
    await getTalleres(true);
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      'http://api.test/api/talleres',
      'http://api.test/api/talleres/disponibles',
    ]);
  });

  it('manda la inscripción como JSON', async () => {
    fetch.mockImplementation(() => responder(201, { data: {} }));
    await inscribir('a1', { nombre: 'Ana', email: 'ana@example.com' });
    const [url, opciones] = fetch.mock.calls[0];
    expect(url).toBe('http://api.test/api/talleres/a1/inscripciones');
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body)).toEqual({ nombre: 'Ana', email: 'ana@example.com' });
  });

  it('manda el token al crear un taller', async () => {
    fetch.mockImplementation(() => responder(201, { data: {} }));
    await crearTaller({ nombre: 'x' }, 'tok');
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer tok');
  });

  it('edita un taller con PUT y el token', async () => {
    fetch.mockImplementation(() => responder(200, { data: {} }));
    await editarTaller('a1', { nombre: 'x' }, 'tok');
    const [url, opciones] = fetch.mock.calls[0];
    expect(url).toBe('http://api.test/api/talleres/a1');
    expect(opciones.method).toBe('PUT');
    expect(opciones.headers.Authorization).toBe('Bearer tok');
  });

  it('convierte los errores de la API conservando código, mensaje y campos', async () => {
    fetch.mockImplementation(() =>
      responder(400, { error: { code: 'DATOS_INVALIDOS', message: 'Revisá', fields: { email: 'mal' } } }),
    );
    await expect(getTalleres()).rejects.toMatchObject({
      status: 400,
      code: 'DATOS_INVALIDOS',
      message: 'Revisá',
      fields: { email: 'mal' },
    });
  });

  it('da un mensaje legible si no hay conexión', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(getTalleres()).rejects.toMatchObject({ message: expect.stringMatching(/conectar/i) });
  });
});
