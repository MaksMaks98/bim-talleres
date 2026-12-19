import { useNavigate, useParams } from 'react-router';
import TallerForm from '../components/TallerForm.jsx';
import { useTalleres } from '../hooks/useTalleres.js';
import { editarTaller } from '../services/api.js';

export default function EditarTallerPage({ token, onSesionVencida }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cargando, talleres, error, reintentar } = useTalleres(false, token, onSesionVencida);
  const taller = talleres.find((t) => t.id === id);

  async function guardar(datos) {
    try {
      await editarTaller(id, datos, token);
      navigate('/');
    } catch (err) {
      if (err.status !== 401) throw err;
      onSesionVencida();
    }
  }

  return (
    <>
      <h2>Editar taller</h2>
      {cargando && <p role="status">Cargando el taller…</p>}
      {error && (
        <div role="alert" className="error">
          <p>{error}</p>
          <button type="button" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      )}
      {!cargando && !error && !taller && <p>Ese taller no existe. Volvé a la lista y elegí otro.</p>}
      {taller && <TallerForm key={taller.id} taller={taller} boton="Guardar cambios" onGuardar={guardar} />}
    </>
  );
}
