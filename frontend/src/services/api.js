// VITE_API_URL puede venir con o sin "/api" al final.
const baseUrl = () => `${(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '').replace(/\/api$/, '')}/api`;

export class ApiError extends Error {
  constructor(message, { status, code, fields } = {}) {
    super(message);
    Object.assign(this, { status, code, fields });
  }
}

async function request(path, { body, token, method = body ? 'POST' : 'GET' } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  let payload;
  try {
    response = await fetch(`${baseUrl()}${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
    });
    payload = await response.json();
  } catch {
    throw new ApiError('No pudimos conectar con BIM. Revisá tu conexión y probá de nuevo.');
  }

  if (!response.ok) {
    const { message, code, fields } = payload.error ?? {};
    throw new ApiError(message ?? 'Algo salió mal. Probá de nuevo.', { status: response.status, code, fields });
  }
  return payload.data;
}

// Con sesión, la lista completa incluye los talleres deshabilitados.
export const getTalleres = (soloDisponibles, token) => {
  if (soloDisponibles) return request('/talleres/disponibles');
  return token ? request('/talleres/todos', { token }) : request('/talleres');
};
export const inscribir = (id, datos) => request(`/talleres/${id}/inscripciones`, { body: datos });
export const darBaja = (id, datos) => request(`/talleres/${id}/bajas`, { body: datos });
export const login = (credenciales) => request('/auth/login', { body: credenciales });
export const crearTaller = (datos, token) => request('/talleres', { body: datos, token });
export const editarTaller = (id, datos, token) => request(`/talleres/${id}`, { method: 'PUT', body: datos, token });
export const cambiarEstado = (id, habilitado, token) =>
  request(`/talleres/${id}/estado`, { method: 'PATCH', body: { habilitado }, token });
export const eliminarTaller = (id, token) => request(`/talleres/${id}`, { method: 'DELETE', token });
