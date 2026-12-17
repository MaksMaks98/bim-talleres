import Taller from '../models/Taller.js';
import { AppError } from '../utils/AppError.js';
import { esEmailValido, normalizarEmail } from '../utils/email.js';
import { validarId } from '../utils/ids.js';
import { presentarTaller } from './talleres.js';

export async function darDeBaja(id, body) {
  validarId(id);
  const { email } = body ?? {};
  if (!esEmailValido(email)) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'Hay datos inválidos.', { email: 'Ingresá un email válido.' });
  }
  const emailNormalizado = normalizarEmail(email);

  // Operación atómica: solo quita a la persona si sigue inscripta.
  const taller = await Taller.findOneAndUpdate(
    { _id: id, 'inscriptos.email': emailNormalizado },
    { $pull: { inscriptos: { email: emailNormalizado } } },
    { returnDocument: 'after' },
  );
  if (taller) return presentarTaller(taller);

  const existe = await Taller.exists({ _id: id });
  if (!existe) throw new AppError(404, 'TALLER_NO_ENCONTRADO', 'El taller no existe.');
  throw new AppError(404, 'NO_INSCRIPTA', 'No hay una inscripción con ese email en este taller.');
}
