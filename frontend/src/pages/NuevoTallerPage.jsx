import { useNavigate } from 'react-router';
import Formulario from '../components/Formulario.jsx';
import { crearTaller } from '../services/api.js';
import { aIsoArgentina } from '../utils/fecha.js';

const campos = [
  { name: 'nombre', label: 'Nombre' },
  { name: 'descripcion', label: 'Descripción', as: 'textarea', rows: 3 },
  { name: 'cupo', label: 'Cupo', type: 'number', min: 1, step: 1 },
  { name: 'fechaInicio', label: 'Fecha y hora de inicio (hora de Argentina)', type: 'datetime-local' },
];

export default function NuevoTallerPage({ token, onSesionVencida }) {
  const navigate = useNavigate();

  async function crear({ nombre, descripcion, cupo, fechaInicio }) {
    try {
      await crearTaller({ nombre, descripcion, cupo: Number(cupo), fechaInicio: aIsoArgentina(fechaInicio) }, token);
      navigate('/');
    } catch (err) {
      if (err.status !== 401) throw err;
      onSesionVencida();
    }
  }

  return (
    <>
      <h2>Nuevo taller</h2>
      <Formulario campos={campos} boton="Crear taller" onEnviar={crear} />
    </>
  );
}
