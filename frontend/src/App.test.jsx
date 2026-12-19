import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from './App.jsx';
import { getTalleres, login, crearTaller } from './services/api.js';

vi.mock('./services/api.js');

const abrir = (ruta) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
const errorApi = (message, extra) => Object.assign(new Error(message), extra);

async function completarTaller() {
  await userEvent.type(screen.getByLabelText('Nombre'), 'Costura japonesa');
  await userEvent.type(screen.getByLabelText('Descripción'), 'Decorativa.');
  await userEvent.type(screen.getByLabelText('Cupo'), '10');
  await userEvent.type(screen.getByLabelText(/fecha y hora/i), '2099-01-23T17:00');
  await userEvent.click(screen.getByRole('button', { name: /crear taller/i }));
}

describe('administración', () => {
  beforeEach(() => {
    getTalleres.mockResolvedValue([]);
  });

  it('sin sesión, la pantalla de crear taller lleva al ingreso (HU-06)', () => {
    abrir('/nuevo');
    expect(screen.getByRole('heading', { name: /ingresar/i })).toBeInTheDocument();
  });

  it('ingresa, guarda el token y puede cerrar sesión', async () => {
    login.mockResolvedValue({ token: 'tok' });
    abrir('/ingresar');
    await userEvent.type(screen.getByLabelText('Email'), 'admin@example.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'clave-ficticia');
    await userEvent.click(screen.getByRole('button', { name: /entrar/i }));
    expect(await screen.findByRole('heading', { name: /nuevo taller/i })).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith({ email: 'admin@example.com', password: 'clave-ficticia' });
    expect(sessionStorage.getItem('token')).toBe('tok');

    await userEvent.click(screen.getByRole('button', { name: /cerrar sesión/i }));
    expect(sessionStorage.getItem('token')).toBeNull();
    expect(screen.queryByRole('link', { name: /nuevo taller/i })).not.toBeInTheDocument();
  });

  it('muestra el error de credenciales', async () => {
    login.mockRejectedValue(errorApi('Email o contraseña incorrectos.', { status: 401 }));
    abrir('/ingresar');
    await userEvent.click(screen.getByRole('button', { name: /entrar/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('incorrectos');
  });

  it('crea el taller con la hora de Argentina y vuelve a la lista (HU-01)', async () => {
    sessionStorage.setItem('token', 'tok');
    crearTaller.mockResolvedValue({});
    abrir('/nuevo');
    await completarTaller();
    expect(crearTaller).toHaveBeenCalledWith(
      { nombre: 'Costura japonesa', descripcion: 'Decorativa.', cupo: 10, fechaInicio: '2099-01-23T20:00:00.000Z', fotos: [] },
      'tok',
    );
    expect(await screen.findByRole('heading', { name: /talleres/i, level: 2 })).toBeInTheDocument();
  });

  it('muestra el error de cada campo y no sale del formulario', async () => {
    sessionStorage.setItem('token', 'tok');
    crearTaller.mockRejectedValue(errorApi('Revisá los datos.', { status: 400, fields: { cupo: 'El cupo es inválido.' } }));
    abrir('/nuevo');
    await userEvent.click(screen.getByRole('button', { name: /crear taller/i }));
    expect(await screen.findByText('El cupo es inválido.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /nuevo taller/i })).toBeInTheDocument();
  });

  it('si la sesión venció (401), borra el token y vuelve al ingreso', async () => {
    sessionStorage.setItem('token', 'viejo');
    crearTaller.mockRejectedValue(errorApi('Iniciá sesión.', { status: 401 }));
    abrir('/nuevo');
    await completarTaller();
    expect(await screen.findByRole('heading', { name: /ingresar/i })).toBeInTheDocument();
    expect(sessionStorage.getItem('token')).toBeNull();
  });
});
