import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from './password.js';

describe('password (scrypt)', () => {
  it('verifica una contraseña contra su hash', async () => {
    const hash = await hashPassword('mi-clave');
    expect(await verifyPassword('mi-clave', hash)).toBe(true);
  });

  it('rechaza una contraseña incorrecta', async () => {
    const hash = await hashPassword('mi-clave');
    expect(await verifyPassword('otra', hash)).toBe(false);
  });

  it('no guarda la contraseña en texto plano y usa sal distinta cada vez', async () => {
    const a = await hashPassword('mi-clave');
    const b = await hashPassword('mi-clave');
    expect(a).not.toContain('mi-clave');
    expect(a).not.toBe(b);
  });

  it('un hash mal formado o ausente no verifica nunca', async () => {
    expect(await verifyPassword('x', undefined)).toBe(false);
    expect(await verifyPassword('x', 'sin-formato')).toBe(false);
  });
});
