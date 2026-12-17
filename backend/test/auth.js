import jwt from 'jsonwebtoken';

// Token válido de la responsable, firmado con el secreto de test.
export function tokenAdmin() {
  return jwt.sign({ sub: 'admin' }, process.env.JWT_SECRET, { expiresIn: '2h' });
}

export const authHeader = () => ({ Authorization: `Bearer ${tokenAdmin()}` });
