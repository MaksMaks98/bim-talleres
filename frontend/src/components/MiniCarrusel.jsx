import { useEffect, useState } from 'react';
import { urlFoto } from '../utils/urlFoto.js';

const prefiereQuietud = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export default function MiniCarrusel({ fotos, nombre }) {
  const [paso, setPaso] = useState(0);
  const actual = paso % fotos.length;

  useEffect(() => {
    if (fotos.length < 2 || prefiereQuietud()) return undefined;
    const reloj = setInterval(() => setPaso((p) => p + 1), 2000);
    return () => clearInterval(reloj);
  }, [fotos.length]);

  return (
    <div className="mini-carrusel">
      {fotos.map((foto, i) => (
        <img
          key={foto}
          src={urlFoto(foto)}
          alt={i === actual ? `Foto ${i + 1} de ${nombre}` : ''}
          className={i === actual ? 'visible' : undefined}
          loading="lazy"
        />
      ))}
    </div>
  );
}
