import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { getTalleres, cambiarEstado, eliminarTaller } from '../services/api.js';

vi.mock('../services/api.js');

const taller = {
  id: 'a1',
  nombre: 'Encuadernación copta',
  descripcion: 'Lomo a la vista.',
  cupo: 8,
  fechaInicio: '2099-01-16T13:00:00.000Z',
  lugaresDisponibles: 5,
};
const oculto = { ...taller, habilitado: false };
const abrir = () =>
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
const boton = (nombre) => screen.queryByRole('button', { name: nombre });

describe('deshabilitar y eliminar (HU-11)', () => {
  beforeEach(() => {
    sessionStorage.setItem('token', 'tok');
    cambiarEstado.mockResolvedValue({});
    eliminarTaller.mockResolvedValue({});
  });

  it('pide la lista de administración y deshabilita; no ofrece eliminar uno habilitado', async () => {
    getTalleres.mockResolvedValueOnce([taller]).mockResolvedValue([oculto]);
    abrir();
    await screen.findByRole('heading', { name: taller.nombre });
    expect(getTalleres).toHaveBeenCalledWith(false, 'tok');
    expect(boton('Eliminar')).not.toBeInTheDocument();
    await userEvent.click(boton('Deshabilitar'));
    expect(cambiarEstado).toHaveBeenCalledWith('a1', false, 'tok');
    expect(await screen.findByText('Deshabilitado')).toBeInTheDocument();
    expect(boton('Habilitar')).toBeInTheDocument();
    expect(boton('Inscribirme')).not.toBeInTheDocument();
  });

  it('elimina solo después de la última confirmación', async () => {
    getTalleres.mockResolvedValueOnce([oculto]).mockResolvedValue([]);
    abrir();
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar' }));
    expect(screen.getByText(/3 personas inscriptas/)).toBeInTheDocument();
    await userEvent.click(boton('Cancelar'));
    expect(eliminarTaller).not.toHaveBeenCalled();
    await userEvent.click(boton('Eliminar'));
    await userEvent.click(boton('Sí, eliminar definitivamente'));
    expect(eliminarTaller).toHaveBeenCalledWith('a1', 'tok');
    expect(await screen.findByText(/todavía no hay talleres/i)).toBeInTheDocument();
  });

  it('con sesión de administración no se ofrece inscripción ni baja', async () => {
    localStorage.setItem('talleresInscriptos', JSON.stringify(['a1']));
    getTalleres.mockResolvedValue([taller]);
    abrir();
    await screen.findByRole('heading', { name: taller.nombre });
    expect(boton('Inscribirme')).not.toBeInTheDocument();
    expect(boton('Darme de baja')).not.toBeInTheDocument();
  });

  it('sin sesión no hay botones de administración', async () => {
    sessionStorage.clear();
    getTalleres.mockResolvedValue([taller]);
    abrir();
    await screen.findByRole('heading', { name: taller.nombre });
    expect(boton('Deshabilitar')).not.toBeInTheDocument();
  });
});
