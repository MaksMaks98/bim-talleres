import { useEffect, useState } from 'react';
import { urlFoto } from '../utils/urlFoto.js';

const coincide = (consulta) => window.matchMedia?.(consulta).matches ?? false;

// Con mouse pasan solas mientras está sobre la tarjeta (activo); en pantallas táctiles, con flechas.
export default function MiniCarrusel({ fotos, nombre, activo = false }) {
  const [actual, setActual] = useState(0);
  const tactil = coincide('(hover: none)');
  const mover = (paso) => setActual((i) => (i + paso + fotos.length) % fotos.length);
  const posicion = actual % fotos.length;
  const andando = activo && !tactil && fotos.length > 1 && !coincide('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    if (!andando) return undefined;
    const reloj = setInterval(() => mover(1), 2000);
    return () => clearInterval(reloj);
  }, [andando, fotos.length]);

  return (
    <div className="mini-carrusel">
      {fotos.map((foto, i) => (
        <img
          key={foto}
          src={urlFoto(foto)}
          alt={i === posicion ? `Foto ${i + 1} de ${nombre}` : ''}
          className={i === posicion ? 'visible' : undefined}
          loading="lazy"
        />
      ))}
      {tactil && fotos.length > 1 && (
        <>
          <button type="button" className="flecha anterior" aria-label="Foto anterior" onClick={() => mover(-1)}>
            ‹
          </button>
          <button type="button" className="flecha siguiente" aria-label="Foto siguiente" onClick={() => mover(1)}>
            ›
          </button>
        </>
      )}
    </div>
  );
}
