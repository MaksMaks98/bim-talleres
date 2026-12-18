import { useEffect, useState } from 'react';

const FOTOS = [
  { archivo: 'tarot', alt: 'Dos agendas rosas, una con la carta del tarot El Loco' },
  { archivo: 'sol-luna', alt: 'Cuaderno de madera con sol, fases de la luna y estrellas grabadas' },
  { archivo: 'girasol', alt: 'Cuaderno con tapa de una mariposa sobre un girasol' },
  { archivo: 'mandala', alt: 'Agenda oscura con mandalas de colores' },
  { archivo: 'mariposa', alt: 'Dos tapas azules que juntas forman una mariposa' },
  { archivo: 'mosaico', alt: 'Cuaderno con tapa de mosaico en tonos verdes y azules' },
  { archivo: 'flores', alt: 'Separador de abril en una agenda con flores de colores' },
  { archivo: 'jardin', alt: 'Cuaderno con una torre y gatos en un jardín' },
];

const prefiereQuietud = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export default function Galeria() {
  const [actual, setActual] = useState(0);
  const [andando, setAndando] = useState(() => !prefiereQuietud());
  const foto = FOTOS[actual];
  const mover = (paso) => setActual((i) => (i + paso + FOTOS.length) % FOTOS.length);

  useEffect(() => {
    if (!andando) return undefined;
    const reloj = setInterval(() => mover(1), 5000);
    return () => clearInterval(reloj);
  }, [andando]);

  // Si la persona elige una foto, deja de pasar sola.
  function elegir(paso) {
    setAndando(false);
    mover(paso);
  }

  return (
    <section className="galeria" aria-roledescription="carrusel" aria-label="Trabajos de BIM">
      <figure aria-live={andando ? 'off' : 'polite'}>
        <img key={foto.archivo} src={`/galeria/${foto.archivo}.jpg`} alt={foto.alt} />
        <figcaption>
          {actual + 1} de {FOTOS.length}
        </figcaption>
      </figure>
      <div className="controles">
        <button type="button" className="secundario" onClick={() => elegir(-1)}>
          Anterior
        </button>
        <button type="button" className="secundario" onClick={() => setAndando((valor) => !valor)}>
          {andando ? 'Pausar' : 'Reproducir'}
        </button>
        <button type="button" className="secundario" onClick={() => elegir(1)}>
          Siguiente
        </button>
      </div>
    </section>
  );
}
