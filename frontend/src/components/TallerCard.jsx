import { useState } from 'react';
import { Link } from 'react-router';
import Formulario from './Formulario.jsx';
import MiniCarrusel from './MiniCarrusel.jsx';
import { diaYMes, formatearFecha } from '../utils/fecha.js';

const email = { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' };
const nombre = { name: 'nombre', label: 'Nombre', autoComplete: 'name' };

function lugares(cantidad) {
  if (cantidad === 0) return 'Completo';
  return cantidad === 1 ? 'Queda 1 lugar' : `Quedan ${cantidad} lugares`;
}

export default function TallerCard({ taller, inscripto, editable, onInscribir, onBaja }) {
  const [abierto, setAbierto] = useState(null);
  const empezo = new Date(taller.fechaInicio) <= new Date();
  const puedeInscribirse = !empezo && taller.lugaresDisponibles > 0;
  const { dia, mes } = diaYMes(taller.fechaInicio);
  const alternar = (cual) => setAbierto((actual) => (actual === cual ? null : cual));

  return (
    <li className="taller">
      <div className="ficha-titulo">
        {/* Repite la fecha completa de abajo, por eso se oculta a lectores de pantalla. */}
        <div className="recuadro-fecha" aria-hidden="true">
          <span>{mes}</span>
          <strong>{dia}</strong>
        </div>
        <h3>{taller.nombre}</h3>
      </div>
      {taller.fotos?.length > 0 && <MiniCarrusel fotos={taller.fotos} nombre={taller.nombre} />}
      <p>{taller.descripcion}</p>
      <p className="fecha">{formatearFecha(taller.fechaInicio)}</p>
      <p>
        Cupo: {taller.cupo} · {empezo ? 'Ya empezó' : lugares(taller.lugaresDisponibles)}
      </p>
      <div className="acciones">
        {editable && <Link to={`/talleres/${taller.id}/editar`}>Editar</Link>}
        {puedeInscribirse && (
          <button type="button" aria-expanded={abierto === 'alta'} onClick={() => alternar('alta')}>
            Inscribirme
          </button>
        )}
        {inscripto && (
          <button type="button" className="secundario" aria-expanded={abierto === 'baja'} onClick={() => alternar('baja')}>
            Darme de baja
          </button>
        )}
      </div>
      {abierto === 'alta' && puedeInscribirse && (
        <Formulario
          campos={[nombre, email]}
          boton="Confirmar inscripción"
          onEnviar={async (datos) => {
            await onInscribir(taller, datos);
            setAbierto(null);
          }}
        />
      )}
      {abierto === 'baja' && inscripto && (
        <Formulario
          campos={[email]}
          boton="Confirmar baja"
          onEnviar={async (datos) => {
            await onBaja(taller, datos);
            setAbierto(null);
          }}
        />
      )}
    </li>
  );
}
