const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function esEmailValido(email) {
  return typeof email === 'string' && EMAIL_VALIDO.test(email.trim());
}

// El email se guarda y se compara sin espacios en los extremos y en minúsculas.
export function normalizarEmail(email) {
  return email.trim().toLowerCase();
}
