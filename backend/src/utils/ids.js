import { AppError } from './AppError.js';

export function validarId(id) {
  if (typeof id !== 'string' || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw new AppError(400, 'ID_INVALIDO', 'El identificador del taller no es válido.');
  }
  return id;
}
