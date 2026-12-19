import { useNavigate } from 'react-router';
import TallerForm from '../components/TallerForm.jsx';
import { crearTaller } from '../services/api.js';

export default function NuevoTallerPage({ token, onSesionVencida }) {
  const navigate = useNavigate();

  async function crear(datos) {
    try {
      await crearTaller(datos, token);
      navigate('/');
    } catch (err) {
      if (err.status !== 401) throw err;
      onSesionVencida();
    }
  }

  return (
    <>
      <h2>Nuevo taller</h2>
      <TallerForm boton="Crear taller" onGuardar={crear} />
    </>
  );
}
