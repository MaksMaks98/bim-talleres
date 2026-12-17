import { login } from '../services/auth.js';

export async function loginController(req, res, next) {
  try {
    const token = await login(req.body ?? {});
    res.status(200).json({ data: { token } });
  } catch (err) {
    next(err);
  }
}
