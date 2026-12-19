export const MAX_FOTOS = 3;
export const MAX_BYTES = 1024 * 1024;

const FIRMAS = {
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
};

export function tipoDeImagen(datos) {
  return Object.keys(FIRMAS).find((tipo) => FIRMAS[tipo].every((byte, i) => datos[i] === byte));
}

// Convierte "data:image/...;base64,..." en bytes. Devuelve null si no es un JPG o PNG válido.
export function leerImagen(texto) {
  if (typeof texto !== 'string') return null;
  const partes = /^data:image\/(?:jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(texto);
  if (!partes) return null;
  const datos = Buffer.from(partes[1], 'base64');
  // El tipo sale del contenido del archivo, no de lo que declare quien lo manda.
  const tipo = tipoDeImagen(datos);
  return tipo && datos.length <= MAX_BYTES ? { tipo, datos } : null;
}
