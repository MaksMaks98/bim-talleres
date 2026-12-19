import { useState } from 'react';
import Formulario from './Formulario.jsx';
import SelectorFotos from './SelectorFotos.jsx';
import { aIsoArgentina, aLocalArgentina } from '../utils/fecha.js';

const campos = (taller) => [
  { name: 'nombre', label: 'Nombre', defaultValue: taller?.nombre },
  { name: 'descripcion', label: 'Descripción', as: 'textarea', rows: 3, defaultValue: taller?.descripcion },
  { name: 'cupo', label: 'Cupo', type: 'number', min: 1, step: 1, defaultValue: taller?.cupo },
  {
    name: 'fechaInicio',
    label: 'Fecha y hora de inicio (hora de Argentina)',
    type: 'datetime-local',
    defaultValue: taller && aLocalArgentina(taller.fechaInicio),
  },
];

// Sirve para crear (sin taller) y para editar (con los datos actuales).
export default function TallerForm({ taller, boton, onGuardar }) {
  const [fotos, setFotos] = useState(taller?.fotos ?? []);

  return (
    <Formulario
      campos={campos(taller)}
      boton={boton}
      onEnviar={({ nombre, descripcion, cupo, fechaInicio }) =>
        onGuardar({ nombre, descripcion, cupo: Number(cupo), fechaInicio: aIsoArgentina(fechaInicio), fotos })
      }
    >
      {(errores) => <SelectorFotos fotos={fotos} onCambiar={setFotos} error={errores.fotos} />}
    </Formulario>
  );
}
