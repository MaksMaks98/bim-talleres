import { useEffect, useState } from 'react';

const FOTOS = [
  { archivo: 'tarot', solapa: 'Tarot', alt: 'Dos agendas rosas, una con la carta del tarot El Loco' },
  { archivo: 'sol-luna', solapa: 'Madera', alt: 'Cuaderno de madera con sol, fases de la luna y estrellas grabadas' },
  { archivo: 'girasol', solapa: 'Girasol', alt: 'Cuaderno con tapa de una mariposa sobre un girasol' },
  { archivo: 'mandala', solapa: 'Mandala', alt: 'Agenda oscura con mandalas de colores' },
  { archivo: 'mariposa', solapa: 'Mariposa', alt: 'Dos tapas azules que juntas forman una mariposa' },
  { archivo: 'mosaico', solapa: 'Mosaico', alt: 'Cuaderno con tapa de mosaico en tonos verdes y azules' },
  { archivo: 'flores', solapa: 'Flores', alt: 'Separador de abril en una agenda con flores de colores' },
  { archivo: 'jardin', solapa: 'Jardín', alt: 'Cuaderno con una torre y gatos en un jardín' },
];

const prefiereQuietud = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export default function Galeria() {
  const [actual, setActual] = useState(0);
  const [andando, setAndando] = useState(() => !prefiereQuietud());
  const mover = (paso) => setActual((i) => (i + paso + FOTOS.length) % FOTOS.length);

  useEffect(() => {
    if (!andando) return undefined;
    const reloj = setInterval(() => mover(1), 5000);
    return () => clearInterval(reloj);
  }, [andando]);

  // Si la persona elige una foto, deja de pasar sola.
  function abrir(indice) {
    setAndando(false);
    setActual(indice);
  }
  function elegir(paso) {
    setAndando(false);
    mover(paso);
  }

  return (
    <section className="galeria" aria-roledescription="carrusel" aria-label="Trabajos de BIM">
      <div className="archivo" aria-live={andando ? 'off' : 'polite'}>
        {FOTOS.map((foto, i) => (
          <div key={foto.archivo} className={i === actual ? 'hoja activa' : 'hoja'} style={{ '--i': i }}>
            <button type="button" className="solapa" aria-pressed={i === actual} onClick={() => abrir(i)}>
              {foto.solapa}
            </button>
            {/* Las hojas cerradas muestran una franja decorativa; solo la abierta se describe. */}
            <img
              src={`/galeria/${foto.archivo}.jpg`}
              alt={i === actual ? foto.alt : ''}
              onClick={() => abrir(i)}
            />
          </div>
        ))}
      </div>
      <div className="controles">
        <button type="button" className="secundario" onClick={() => elegir(-1)}>
          Anterior
        </button>
        <span>
          {actual + 1} de {FOTOS.length}
        </span>
        <button type="button" className="secundario" onClick={() => elegir(1)}>
          Siguiente
        </button>
        <button type="button" className="secundario" onClick={() => setAndando((valor) => !valor)}>
          {andando ? 'Pausar' : 'Reproducir'}
        </button>
      </div>
    </section>
  );
}
