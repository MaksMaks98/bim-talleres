import { describe, it, expect } from 'vitest';
import { formatearFecha, aIsoArgentina } from './fecha.js';

describe('fechas en horario de La Rioja', () => {
  it('muestra la hora de Argentina y lo aclara', () => {
    const texto = formatearFecha('2030-06-10T18:00:00.000Z');
    expect(texto).toMatch(/10 de junio/);
    expect(texto).toMatch(/15:00/);
    expect(texto).toMatch(/hora de Argentina/);
  });

  it('interpreta lo que se escribe en el formulario como hora de Argentina', () => {
    expect(aIsoArgentina('2030-06-10T15:00')).toBe('2030-06-10T18:00:00.000Z');
    expect(aIsoArgentina('')).toBe('');
  });
});
