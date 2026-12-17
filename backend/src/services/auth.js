import jwt from 'jsonwebtoken';
import { getConfig } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { verifyPassword } from './password.js';

export async function login({ email, password }) {
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'Ingresá tu email y tu contraseña.');
  }
  const { adminEmail, adminPasswordHash, jwtSecret } = getConfig();
  // Siempre se verifica la contraseña, para no distinguir email incorrecto de clave incorrecta.
  const passwordOk = await verifyPassword(password, adminPasswordHash);
  const emailOk = email.trim().toLowerCase() === String(adminEmail ?? '').trim().toLowerCase();
  if (!emailOk || !passwordOk) {
    throw new AppError(401, 'CREDENCIALES_INVALIDAS', 'Email o contraseña incorrectos.');
  }
  return jwt.sign({ sub: 'admin' }, jwtSecret, { expiresIn: '2h' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, getConfig().jwtSecret);
  } catch {
    throw new AppError(401, 'NO_AUTORIZADO', 'Necesitás iniciar sesión.');
  }
}
