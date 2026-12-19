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

export default function TallerCard({ taller, inscripto, admin, onInscribir, onBaja }) {
  const [abierto, setAbierto] = useState(null);
  const [encima, setEncima] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const deshabilitado = taller.habilitado === false;
  const inscriptas = taller.cupo - taller.lugaresDisponibles;
  const empezo = new Date(taller.fechaInicio) <= new Date();
  // La inscripción es para las visitas: la administración no se anota.
  const puedeInscribirse = !admin && !deshabilitado && !empezo && taller.lugaresDisponibles > 0;
  const { dia, mes } = diaYMes(taller.fechaInicio);
  const alternar = (cual) => setAbierto((actual) => (actual === cual ? null : cual));

  return (
    <li
      className={deshabilitado ? 'taller deshabilitado' : 'taller'}
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
    >
      <div className="ficha-titulo">
        {/* Repite la fecha completa de abajo, por eso se oculta a lectores de pantalla. */}
        <div className="recuadro-fecha" aria-hidden="true">
          <span>{mes}</span>
          <strong>{dia}</strong>
        </div>
        <h3>{taller.nombre}</h3>
      </div>
      {taller.fotos?.length > 0 && <MiniCarrusel fotos={taller.fotos} nombre={taller.nombre} activo={encima} />}
      {deshabilitado && <p className="estado">Deshabilitado</p>}
      <p>{taller.descripcion}</p>
      <p className="fecha">{formatearFecha(taller.fechaInicio)}</p>
      <p>
        Cupo: {taller.cupo} · {empezo ? 'Ya empezó' : lugares(taller.lugaresDisponibles)}
      </p>
      <div className="acciones">
        {puedeInscribirse && (
          <button type="button" aria-expanded={abierto === 'alta'} onClick={() => alternar('alta')}>
            Inscribirme
          </button>
        )}
        {!admin && inscripto && (
          <button type="button" className="secundario" aria-expanded={abierto === 'baja'} onClick={() => alternar('baja')}>
            Darme de baja
          </button>
        )}
      </div>
      {admin && (
        <div className="acciones administracion">
          <Link to={`/talleres/${taller.id}/editar`}>Editar</Link>
          <button type="button" className="secundario" onClick={() => { setConfirmando(false); admin.onEstado(taller, deshabilitado); }}>
            {deshabilitado ? 'Habilitar' : 'Deshabilitar'}
          </button>
          {deshabilitado && !confirmando && (
            <button type="button" className="secundario peligro" onClick={() => setConfirmando(true)}>
              Eliminar
            </button>
          )}
        </div>
      )}
      {admin && deshabilitado && confirmando && (
        <div className="confirmacion">
          <p>
            Vas a eliminar {taller.nombre} y sus fotos
            {inscriptas > 0 && `, junto con ${inscriptas === 1 ? '1 persona inscripta' : `${inscriptas} personas inscriptas`}`}. No se puede
            deshacer.
          </p>
          <div className="acciones">
            <button type="button" className="secundario peligro" onClick={() => admin.onEliminar(taller)}>
              Sí, eliminar definitivamente
            </button>
            <button type="button" className="secundario" onClick={() => setConfirmando(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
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
      {abierto === 'baja' && !admin && inscripto && (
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
