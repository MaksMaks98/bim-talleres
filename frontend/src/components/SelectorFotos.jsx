import { useId, useState } from 'react';
import { achicarImagen, MAX_ARCHIVO, TIPOS } from '../utils/imagen.js';
import { urlFoto } from '../utils/urlFoto.js';

const MAXIMO = 3;

function problema(archivos, yaElegidas) {
  if (yaElegidas + archivos.length > MAXIMO) return 'Podés sumar hasta 3 fotos.';
  if (archivos.some((a) => !TIPOS.includes(a.type))) return 'Las fotos tienen que ser JPG o PNG.';
  if (archivos.some((a) => a.size > MAX_ARCHIVO)) return 'Cada archivo puede pesar hasta 20 MB.';
  return '';
}

export default function SelectorFotos({ fotos, onCambiar, error }) {
  const id = useId();
  const [aviso, setAviso] = useState('');
  const [preparando, setPreparando] = useState(false);
  const mensaje = aviso || error;

  async function elegir(evento) {
    const campo = evento.target;
    const archivos = [...campo.files];
    // Se vacía para poder volver a elegir el mismo archivo.
    campo.value = '';
    const motivo = problema(archivos, fotos.length);
    setAviso(motivo);
    if (motivo) return;
    setPreparando(true);
    try {
      const nuevas = await Promise.all(archivos.map(achicarImagen));
      onCambiar((actuales) => [...actuales, ...nuevas].slice(0, MAXIMO));
    } catch {
      setAviso('No pudimos leer esa imagen. Probá con otro archivo.');
    }
    setPreparando(false);
  }

  return (
    <div className="campo">
      <label htmlFor={id}>Fotos (de 1 a 3, JPG o PNG, hasta 20 MB cada una)</label>
      <input
        id={id}
        type="file"
        accept={TIPOS.join(',')}
        multiple
        disabled={fotos.length >= MAXIMO || preparando}
        aria-describedby={mensaje ? `${id}-error` : undefined}
        onChange={elegir}
      />
      {preparando && <span role="status">Preparando las fotos…</span>}
      {mensaje && (
        <span id={`${id}-error`} className="error">
          {mensaje}
        </span>
      )}
      <ul className="miniaturas">
        {fotos.map((foto, i) => (
          <li key={`${i}-${foto.slice(-24)}`}>
            <img src={urlFoto(foto)} alt={`Foto elegida ${i + 1}`} />
            <button
              type="button"
              className="secundario"
              aria-label={`Quitar foto ${i + 1}`}
              onClick={() => onCambiar((actuales) => actuales.filter((_, otra) => otra !== i))}
            >
              Quitar
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
