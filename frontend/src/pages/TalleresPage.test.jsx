import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TalleresPage from './TalleresPage.jsx';
import { getTalleres, inscribir, darBaja } from '../services/api.js';

vi.mock('../services/api.js');

const taller = {
  id: 'a1',
  nombre: 'Encuadernación copta',
  descripcion: 'Lomo a la vista.',
  cupo: 8,
  fechaInicio: '2099-01-16T13:00:00.000Z',
  lugaresDisponibles: 5,
};
const errorApi = (message, extra) => Object.assign(new Error(message), extra);

// Cambio pedido en la revisión: la baja solo se ofrece si este navegador tiene la inscripción.
const yaInscripto = () => localStorage.setItem('talleresInscriptos', JSON.stringify(['a1']));
const botonBaja = () => screen.queryByRole('button', { name: /darme de baja/i });

describe('pantalla de talleres', () => {
  it('muestra el indicador de carga y después los datos del taller (HU-02)', async () => {
    getTalleres.mockResolvedValue([taller]);
    render(<TalleresPage />);
    expect(screen.getByRole('status')).toHaveTextContent(/cargando/i);
    expect(await screen.findByRole('heading', { name: taller.nombre })).toBeInTheDocument();
    expect(screen.getByText(taller.descripcion)).toBeInTheDocument();
    expect(screen.getByText(/hora de Argentina/)).toBeInTheDocument();
    expect(screen.getByText(/cupo: 8/i)).toHaveTextContent('Quedan 5 lugares');
  });

  it('avisa cuando no hay talleres', async () => {
    getTalleres.mockResolvedValue([]);
    render(<TalleresPage />);
    expect(await screen.findByText(/todavía no hay talleres/i)).toBeInTheDocument();
  });

  it('muestra el error de la API y permite reintentar', async () => {
    getTalleres.mockRejectedValueOnce(errorApi('Algo salió mal.')).mockResolvedValue([taller]);
    render(<TalleresPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Algo salió mal.');
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(await screen.findByRole('heading', { name: taller.nombre })).toBeInTheDocument();
  });

  it('filtra los que tienen lugar y avisa si no hay ninguno (HU-05)', async () => {
    getTalleres.mockImplementation(async (soloDisponibles) => (soloDisponibles ? [] : [taller]));
    render(<TalleresPage />);
    await screen.findByRole('heading', { name: taller.nombre });
    await userEvent.click(screen.getByRole('checkbox', { name: /con lugar/i }));
    expect(await screen.findByText(/no hay talleres con lugar/i)).toBeInTheDocument();
    expect(getTalleres).toHaveBeenLastCalledWith(true);
  });

  it('no ofrece inscripción en un taller completo, pero sí la baja', async () => {
    yaInscripto();
    getTalleres.mockResolvedValue([{ ...taller, lugaresDisponibles: 0 }]);
    render(<TalleresPage />);
    await screen.findByText(/completo/i);
    expect(screen.queryByRole('button', { name: /inscribirme/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /darme de baja/i })).toBeInTheDocument();
  });

  it('inscribe, confirma y actualiza la lista (HU-03)', async () => {
    getTalleres.mockResolvedValue([taller]);
    inscribir.mockResolvedValue({});
    render(<TalleresPage />);
    await userEvent.click(await screen.findByRole('button', { name: /inscribirme/i }));
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana');
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
    await userEvent.click(screen.getByRole('button', { name: /confirmar inscripción/i }));
    expect(inscribir).toHaveBeenCalledWith('a1', { nombre: 'Ana', email: 'ana@example.com' });
    expect(await screen.findByText(/te anotamos/i)).toBeInTheDocument();
    expect(getTalleres).toHaveBeenCalledTimes(2);
  });

  it('muestra los errores junto a cada campo y el motivo del rechazo', async () => {
    getTalleres.mockResolvedValue([taller]);
    inscribir
      .mockRejectedValueOnce(errorApi('Revisá los datos.', { fields: { email: 'Ese email no es válido.' } }))
      .mockRejectedValueOnce(errorApi('Ya tenés tu lugar en este taller.'));
    render(<TalleresPage />);
    await userEvent.click(await screen.findByRole('button', { name: /inscribirme/i }));
    const confirmar = screen.getByRole('button', { name: /confirmar inscripción/i });
    await userEvent.click(confirmar);
    expect(await screen.findByText('Ese email no es válido.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Ese email no es válido.');
    await userEvent.click(confirmar);
    expect(await screen.findByText('Ya tenés tu lugar en este taller.')).toBeInTheDocument();
  });

  it('da de baja con el email y confirma (HU-04)', async () => {
    yaInscripto();
    getTalleres.mockResolvedValue([taller]);
    darBaja.mockResolvedValue({});
    render(<TalleresPage />);
    await userEvent.click(await screen.findByRole('button', { name: /darme de baja/i }));
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
    await userEvent.click(screen.getByRole('button', { name: /confirmar baja/i }));
    expect(darBaja).toHaveBeenCalledWith('a1', { email: 'ana@example.com' });
    expect(await screen.findByText(/diste de baja/i)).toBeInTheDocument();
  });

  it('muestra por qué no se pudo dar de baja', async () => {
    yaInscripto();
    getTalleres.mockResolvedValue([taller]);
    darBaja.mockRejectedValue(errorApi('Ese email no está inscripto en este taller.'));
    render(<TalleresPage />);
    await userEvent.click(await screen.findByRole('button', { name: /darme de baja/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirmar baja/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('no está inscripto');
  });

  it('si otra persona tomó el último lugar, actualiza la lista y explica el motivo (HU-05)', async () => {
    getTalleres
      .mockResolvedValueOnce([{ ...taller, lugaresDisponibles: 1 }])
      .mockResolvedValue([{ ...taller, lugaresDisponibles: 0 }]);
    inscribir.mockRejectedValue(errorApi('El cupo ya se completó.', { status: 409, code: 'CUPO_COMPLETO' }));
    render(<TalleresPage />);
    await userEvent.click(await screen.findByRole('button', { name: /inscribirme/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirmar inscripción/i }));
    expect(await screen.findByText(/completo$/i, { selector: '.taller p' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /inscribirme/i })).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('El cupo ya se completó.');
    expect(screen.getByRole('alert')).toHaveFocus();
  });

  it('en "con lugar", el taller que se llenó desaparece y el motivo sigue a la vista', async () => {
    getTalleres.mockResolvedValueOnce([taller]).mockResolvedValueOnce([taller]).mockResolvedValue([]);
    inscribir.mockRejectedValue(errorApi('El cupo ya se completó.', { status: 409, code: 'CUPO_COMPLETO' }));
    render(<TalleresPage />);
    await screen.findByRole('heading', { name: taller.nombre });
    await userEvent.click(screen.getByRole('checkbox', { name: /con lugar/i }));
    await userEvent.click(await screen.findByRole('button', { name: /inscribirme/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirmar inscripción/i }));
    expect(await screen.findByText(/no hay talleres con lugar/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('El cupo ya se completó.');
  });

  it('no ofrece la baja si no te inscribiste (HU-04)', async () => {
    getTalleres.mockResolvedValue([taller]);
    render(<TalleresPage />);
    await screen.findByRole('button', { name: /inscribirme/i });
    expect(botonBaja()).not.toBeInTheDocument();
  });

  it('ofrece la baja después de inscribirte, sin guardar tus datos, y la quita al darte de baja', async () => {
    getTalleres.mockResolvedValue([taller]);
    inscribir.mockResolvedValue({});
    darBaja.mockResolvedValue({});
    render(<TalleresPage />);
    await userEvent.click(await screen.findByRole('button', { name: /inscribirme/i }));
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana');
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
    await userEvent.click(screen.getByRole('button', { name: /confirmar inscripción/i }));
    await userEvent.click(await screen.findByRole('button', { name: /darme de baja/i }));
    expect(JSON.stringify(localStorage)).not.toContain('ana@example.com');
    await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
    await userEvent.click(screen.getByRole('button', { name: /confirmar baja/i }));
    expect(await screen.findByText(/diste de baja/i)).toBeInTheDocument();
    expect(botonBaja()).not.toBeInTheDocument();
  });

  it('si ya estabas inscripto desde antes, al intentarlo aparece la baja', async () => {
    getTalleres.mockResolvedValue([taller]);
    inscribir.mockRejectedValue(errorApi('Ya tenés tu lugar.', { status: 409, code: 'YA_INSCRIPTA' }));
    render(<TalleresPage />);
    await userEvent.click(await screen.findByRole('button', { name: /inscribirme/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirmar inscripción/i }));
    expect(await screen.findByText('Ya tenés tu lugar.')).toBeInTheDocument();
    expect(botonBaja()).toBeInTheDocument();
  });
});
