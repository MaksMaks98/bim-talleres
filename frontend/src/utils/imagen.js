export const MAX_ARCHIVO = 20 * 1024 * 1024;
export const TIPOS = ['image/jpeg', 'image/png'];
const LADO = 1200;
const MAX_REDUCIDA = 1024 * 1024;

// Achica la foto en el navegador y la devuelve como JPG, para que el envío sea liviano.
export async function achicarImagen(archivo) {
  const original = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO / Math.max(original.width, original.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(original.width * escala);
  lienzo.height = Math.round(original.height * escala);
  const dibujo = lienzo.getContext('2d');
  // Un PNG transparente queda sobre blanco: JPG no tiene transparencia.
  dibujo.fillStyle = '#fff';
  dibujo.fillRect(0, 0, lienzo.width, lienzo.height);
  dibujo.drawImage(original, 0, 0, lienzo.width, lienzo.height);
  original.close();

  let calidad = 0.85;
  let datos = lienzo.toDataURL('image/jpeg', calidad);
  while (datos.length * 0.75 > MAX_REDUCIDA && calidad > 0.3) {
    calidad -= 0.15;
    datos = lienzo.toDataURL('image/jpeg', calidad);
  }
  return datos;
}
