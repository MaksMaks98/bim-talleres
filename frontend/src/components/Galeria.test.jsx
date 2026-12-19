import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import Galeria from './Galeria.jsx';

const foto = () => screen.getByRole('img').getAttribute('alt');
const apretar = (nombre) => fireEvent.click(screen.getByRole('button', { name: nombre }));
const pasar = (ms) => act(() => vi.advanceTimersByTime(ms));

describe('galería de trabajos (HU-08)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('avanza, retrocede y da la vuelta', () => {
    render(<Galeria />);
    const primera = foto();
    apretar(/siguiente/i);
    expect(foto()).not.toBe(primera);
    apretar(/anterior/i);
    expect(foto()).toBe(primera);
    apretar(/anterior/i);
    expect(screen.getByText('6 de 6')).toBeInTheDocument();
  });

  it('pasa sola las fotos hasta que la pausás', () => {
    vi.useFakeTimers();
    render(<Galeria />);
    pasar(5000);
    expect(screen.getByText('2 de 6')).toBeInTheDocument();
    apretar(/pausar/i);
    pasar(20000);
    expect(screen.getByText('2 de 6')).toBeInTheDocument();
  });

  it('no se mueve sola si la persona pidió reducir el movimiento', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vi.useFakeTimers();
    render(<Galeria />);
    pasar(20000);
    expect(screen.getByText('1 de 6')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reproducir/i })).toBeInTheDocument();
  });

  it('abre la hoja de la solapa que elegís y deja de pasar sola', () => {
    vi.useFakeTimers();
    render(<Galeria />);
    apretar('Personalización');
    pasar(20000);
    expect(screen.getByText('6 de 6')).toBeInTheDocument();
    expect(foto()).toMatch(/gatos/i);
    expect(screen.getByRole('button', { name: 'Personalización' })).toHaveAttribute('aria-pressed', 'true');
  });
});
