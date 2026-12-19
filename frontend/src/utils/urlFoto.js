// La API devuelve rutas ("/api/..."); las fotos recién elegidas ya vienen como datos.
export function urlFoto(foto) {
  if (foto.startsWith('data:')) return foto;
  return `${(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '').replace(/\/api$/, '')}${foto}`;
}
