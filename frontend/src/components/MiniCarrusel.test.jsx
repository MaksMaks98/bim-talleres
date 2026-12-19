import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import MiniCarrusel from './MiniCarrusel.jsx';

const fotos = ['/api/talleres/a1/fotos/1', '/api/talleres/a1/fotos/2', '/api/talleres/a1/fotos/3'];
const visible = () => screen.getByRole('img').getAttribute('alt');
const pasar = (ms) => act(() => vi.advanceTimersByTime(ms));

describe('fotos de cada taller (HU-09)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('pasa de foto cada 2 segundos, en bucle y sin controles', () => {
    vi.useFakeTimers();
    render(<MiniCarrusel fotos={fotos} nombre="Copta" />);
    expect(visible()).toBe('Foto 1 de Copta');
    pasar(1999);
    expect(visible()).toBe('Foto 1 de Copta');
    pasar(1);
    expect(visible()).toBe('Foto 2 de Copta');
    pasar(4000);
    expect(visible()).toBe('Foto 1 de Copta');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('pide las imágenes a la API', () => {
    vi.stubEnv('VITE_API_URL', 'http://api.test/api');
    render(<MiniCarrusel fotos={fotos.slice(0, 1)} nombre="Copta" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', 'http://api.test/api/talleres/a1/fotos/1');
  });

  it('no se mueve si la persona pidió reducir el movimiento', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vi.useFakeTimers();
    render(<MiniCarrusel fotos={fotos} nombre="Copta" />);
    pasar(10000);
    expect(visible()).toBe('Foto 1 de Copta');
  });
});
