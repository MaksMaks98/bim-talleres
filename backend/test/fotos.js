// Imágenes mínimas de prueba: alcanzan los primeros bytes para reconocer el formato.
const dataUrl = (tipo, bytes) => `data:image/${tipo};base64,${Buffer.from(bytes).toString('base64')}`;

export const JPG = dataUrl('jpeg', [0xff, 0xd8, 0xff, 0xe0, 1]);
export const PNG = dataUrl('png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 2]);
export const TEXTO_DISFRAZADO = dataUrl('jpeg', Buffer.from('esto no es una foto'));
export const jpgDe = (bytes) => dataUrl('jpeg', Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(bytes)]));
