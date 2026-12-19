import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import MiniCarrusel from './MiniCarrusel.jsx';

const fotos = ['/api/talleres/a1/fotos/1', '/api/talleres/a1/fotos/2', '/api/talleres/a1/fotos/3'];
const visible = () => screen.getByRole('img').getAttribute('alt');
const pasar = (ms) => act(() => vi.advanceTimersByTime(ms));
const tactil = () => vi.stubGlobal('matchMedia', (consulta) => ({ matches: consulta.includes('hover: none') }));

describe('fotos de cada taller (HU-09)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('quieta hasta que el mouse está sobre la tarjeta; ahí pasa cada 2 segundos y en bucle', () => {
    vi.useFakeTimers();
    const { rerender } = render(<MiniCarrusel fotos={fotos} nombre="Copta" />);
    pasar(10000);
    expect(visible()).toBe('Foto 1 de Copta');
    rerender(<MiniCarrusel fotos={fotos} nombre="Copta" activo />);
    pasar(2000);
    expect(visible()).toBe('Foto 2 de Copta');
    pasar(4000);
    expect(visible()).toBe('Foto 1 de Copta');
    rerender(<MiniCarrusel fotos={fotos} nombre="Copta" />);
    pasar(10000);
    expect(visible()).toBe('Foto 1 de Copta');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('en el celular se pasa con las flechas y no se mueve sola', () => {
    tactil();
    vi.useFakeTimers();
    render(<MiniCarrusel fotos={fotos} nombre="Copta" activo />);
    pasar(10000);
    expect(visible()).toBe('Foto 1 de Copta');
    fireEvent.click(screen.getByRole('button', { name: /foto anterior/i }));
    expect(visible()).toBe('Foto 3 de Copta');
    fireEvent.click(screen.getByRole('button', { name: /foto siguiente/i }));
    expect(visible()).toBe('Foto 1 de Copta');
  });

  it('con una sola foto no muestra flechas', () => {
    tactil();
    render(<MiniCarrusel fotos={fotos.slice(0, 1)} nombre="Copta" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('pide las imágenes a la API', () => {
    vi.stubEnv('VITE_API_URL', 'http://api.test/api');
    render(<MiniCarrusel fotos={fotos.slice(0, 1)} nombre="Copta" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', 'http://api.test/api/talleres/a1/fotos/1');
  });

  it('no se mueve si la persona pidió reducir el movimiento', () => {
    vi.stubGlobal('matchMedia', (consulta) => ({ matches: consulta.includes('reduced-motion') }));
    vi.useFakeTimers();
    render(<MiniCarrusel fotos={fotos} nombre="Copta" activo />);
    pasar(10000);
    expect(visible()).toBe('Foto 1 de Copta');
  });
});
