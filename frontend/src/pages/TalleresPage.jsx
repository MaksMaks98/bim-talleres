import { useState } from 'react';
import TallerCard from '../components/TallerCard.jsx';
import { useTalleres } from '../hooks/useTalleres.js';
import { darBaja, inscribir } from '../services/api.js';

export default function TalleresPage() {
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [aviso, setAviso] = useState('');
  const { cargando, talleres, error, actualizar, reintentar } = useTalleres(soloDisponibles);

  async function ejecutar(accion, mensaje) {
    setAviso('');
    await accion();
    setAviso(mensaje);
    actualizar();
  }
  const onInscribir = (taller, datos) =>
    ejecutar(() => inscribir(taller.id, datos), `¡Listo! Te anotamos en ${taller.nombre}.`);
  const onBaja = (taller, datos) =>
    ejecutar(() => darBaja(taller.id, datos), `Te diste de baja de ${taller.nombre}. ¡Te esperamos otra vez!`);

  return (
    <>
      <h2>Talleres</h2>
      <label className="filtro">
        <input type="checkbox" checked={soloDisponibles} onChange={(e) => setSoloDisponibles(e.target.checked)} />
        Ver solo los talleres con lugar
      </label>
      {aviso && <p className="aviso">{aviso}</p>}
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
          <TallerCard key={taller.id} taller={taller} onInscribir={onInscribir} onBaja={onBaja} />
        ))}
      </ul>
    </>
  );
}
