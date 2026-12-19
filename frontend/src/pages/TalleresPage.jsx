import { useEffect, useRef, useState } from 'react';
import Galeria from '../components/Galeria.jsx';
import TallerCard from '../components/TallerCard.jsx';
import { useTalleres } from '../hooks/useTalleres.js';
import { useMisInscripciones } from '../hooks/useMisInscripciones.js';
import { cambiarEstado, darBaja, eliminarTaller, inscribir } from '../services/api.js';

// Rechazos que indican que la lista que se está viendo quedó vieja.
const LISTA_VIEJA = ['CUPO_COMPLETO', 'TALLER_INICIADO', 'TALLER_NO_ENCONTRADO'];

export default function TalleresPage({ token, onSesionVencida }) {
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [aviso, setAviso] = useState('');
  const [rechazo, setRechazo] = useState('');
  const rechazoRef = useRef(null);
  const { estaInscripto, recordar, olvidar } = useMisInscripciones();
  const { cargando, talleres, error, actualizar, reintentar } = useTalleres(soloDisponibles, token, onSesionVencida);

  async function ejecutar(accion, mensaje) {
    setAviso('');
    setRechazo('');
    try {
      await accion();
      setAviso(mensaje);
    } catch (err) {
      if (!LISTA_VIEJA.includes(err.code)) throw err;
      // El motivo se muestra en la página porque la tarjeta puede desaparecer.
      setRechazo(err.message);
    }
    actualizar();
  }

  // Lleva el foco al motivo para que se vea y se anuncie.
  useEffect(() => {
    if (rechazo) rechazoRef.current.focus();
  }, [rechazo]);
  const onInscribir = (taller, datos) =>
    ejecutar(async () => {
      try {
        await inscribir(taller.id, datos);
      } catch (err) {
        if (err.code === 'YA_INSCRIPTA') recordar(taller.id);
        throw err;
      }
      recordar(taller.id);
    }, `¡Listo! Te anotamos en ${taller.nombre}.`);
  const onBaja = (taller, datos) =>
    ejecutar(async () => {
      await darBaja(taller.id, datos);
      olvidar(taller.id);
    }, `Te diste de baja de ${taller.nombre}. ¡Te esperamos otra vez!`);

  async function administrar(accion, mensaje) {
    setAviso('');
    setRechazo('');
    try {
      await accion();
      setAviso(mensaje);
    } catch (err) {
      if (err.status === 401) return onSesionVencida();
      setRechazo(err.message);
    }
    actualizar();
  }
  const admin = token && {
    onEstado: (taller, habilitado) =>
      administrar(
        () => cambiarEstado(taller.id, habilitado, token),
        habilitado ? `${taller.nombre} está habilitado.` : `${taller.nombre} quedó deshabilitado.`,
      ),
    onEliminar: (taller) => administrar(() => eliminarTaller(taller.id, token), `Eliminaste ${taller.nombre}.`),
  };

  return (
    <>
      <Galeria />
      <h2>Talleres</h2>
      <label className="filtro">
        <input type="checkbox" checked={soloDisponibles} onChange={(e) => setSoloDisponibles(e.target.checked)} />
        Ver solo los talleres con lugar
      </label>
      {aviso && <p className="aviso">{aviso}</p>}
      {rechazo && (
        <p role="alert" className="error" tabIndex={-1} ref={rechazoRef}>
          {rechazo}
        </p>
      )}
      {cargando && <p role="status">Cargando talleres…</p>}
      {error && (
        <div role="alert" className="error">
          <p>{error}</p>
          <button type="button" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      )}
      {!cargando && !error && talleres.length === 0 && (
        <p>
          {soloDisponibles
            ? 'Por ahora no hay talleres con lugar. Pasá pronto a mirar.'
            : 'Todavía no hay talleres. Pasá pronto a mirar.'}
        </p>
      )}
      <ul className="talleres">
        {talleres.map((taller) => (
          <TallerCard
            key={taller.id}
            taller={taller}
            inscripto={estaInscripto(taller.id)}
            admin={admin}
            onInscribir={onInscribir}
            onBaja={onBaja}
          />
        ))}
      </ul>
    </>
  );
}
