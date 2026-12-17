import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../services/auth.js';

export function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'NO_AUTORIZADO', 'Necesitás iniciar sesión.'));
  }
  try {
    req.admin = verifyToken(token);
    return next();
  } catch (err) {
    return next(err);
  }
}
