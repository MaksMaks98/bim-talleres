import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { getTalleres, crearTaller, editarTaller } from '../services/api.js';
import { achicarImagen } from '../utils/imagen.js';

vi.mock('../services/api.js');
vi.mock('../utils/imagen.js', async (original) => ({ ...(await original()), achicarImagen: vi.fn() }));

const taller = {
  id: 'a1',
  nombre: 'Encuadernación copta',
  descripcion: 'Lomo a la vista.',
  cupo: 8,
  fechaInicio: '2099-01-16T13:00:00.000Z',
  lugaresDisponibles: 5,
  fotos: ['/api/talleres/a1/fotos/f1', '/api/talleres/a1/fotos/f2'],
};
const abrir = (ruta) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
const archivo = (nombre = 'foto.png', type = 'image/png') => new File(['x'], nombre, { type });
const elegir = (archivos) => userEvent.upload(screen.getByLabelText(/fotos/i), archivos, { applyAccept: false });
const miniaturas = () => screen.queryAllByRole('img', { name: /^foto elegida/i });

describe('fotos y edición de talleres', () => {
  beforeEach(() => {
    getTalleres.mockResolvedValue([taller]);
    achicarImagen.mockResolvedValue('data:image/jpeg;base64,AAAA');
    sessionStorage.setItem('token', 'tok');
  });

  it('al crear, manda las fotos ya reducidas (HU-09)', async () => {
    crearTaller.mockResolvedValue({});
    abrir('/nuevo');
    await elegir([archivo('uno.png'), archivo('dos.jpg', 'image/jpeg')]);
    expect(miniaturas()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: /crear taller/i }));
    expect(crearTaller.mock.calls[0][0].fotos).toEqual(['data:image/jpeg;base64,AAAA', 'data:image/jpeg;base64,AAAA']);
  });

  it('rechaza archivos de más de 20 MB, otros formatos y una cuarta foto', async () => {
    abrir('/nuevo');
    const pesado = archivo('enorme.png');
    Object.defineProperty(pesado, 'size', { value: 20 * 1024 * 1024 + 1 });
    await elegir([pesado]);
    expect(await screen.findByText(/20 MB/, { selector: '.error' })).toBeInTheDocument();
    await elegir([archivo('animada.gif', 'image/gif')]);
    expect(await screen.findByText(/JPG o PNG/, { selector: '.error' })).toBeInTheDocument();
    await elegir([archivo(), archivo(), archivo(), archivo()]);
    expect(await screen.findByText(/hasta 3 fotos/i, { selector: '.error' })).toBeInTheDocument();
    expect(miniaturas()).toHaveLength(0);
  });

  it('sin sesión no aparece "Editar" (HU-10)', async () => {
    sessionStorage.clear();
    abrir('/');
    await screen.findByRole('heading', { name: taller.nombre });
    expect(screen.queryByRole('link', { name: /editar/i })).not.toBeInTheDocument();
  });

  it('edita todos los datos y cambia una foto (HU-10)', async () => {
    editarTaller.mockResolvedValue({});
    abrir('/');
    await userEvent.click(await screen.findByRole('link', { name: /editar/i }));
    const nombre = await screen.findByLabelText('Nombre');
    expect(nombre).toHaveValue(taller.nombre);
    expect(screen.getByLabelText('Cupo')).toHaveValue(8);
    expect(screen.getByLabelText(/fecha y hora/i)).toHaveValue('2099-01-16T10:00');
    expect(miniaturas()).toHaveLength(2);

    await userEvent.clear(nombre);
    await userEvent.type(nombre, 'Costura');
    await userEvent.click(screen.getByRole('button', { name: /quitar foto 1/i }));
    await elegir([archivo()]);
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));
    expect(editarTaller).toHaveBeenCalledWith(
      'a1',
      {
        nombre: 'Costura',
        descripcion: taller.descripcion,
        cupo: 8,
        fechaInicio: taller.fechaInicio,
        fotos: ['/api/talleres/a1/fotos/f2', 'data:image/jpeg;base64,AAAA'],
      },
      'tok',
    );
    expect(await screen.findByRole('heading', { name: /talleres/i, level: 2 })).toBeInTheDocument();
  });

  it('muestra el error de cupo junto al campo', async () => {
    editarTaller.mockRejectedValue(
      Object.assign(new Error('Ya hay más personas inscriptas.'), { status: 409, fields: { cupo: 'Cupo muy bajo.' } }),
    );
    abrir('/talleres/a1/editar');
    await userEvent.click(await screen.findByRole('button', { name: /guardar cambios/i }));
    expect(await screen.findByText('Cupo muy bajo.')).toBeInTheDocument();
  });
});
