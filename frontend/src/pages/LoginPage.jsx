import Formulario from '../components/Formulario.jsx';
import { login } from '../services/api.js';

const campos = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
  { name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'current-password' },
];

export default function LoginPage({ onIngresar }) {
  return (
    <>
      <h2>Ingresar</h2>
      <Formulario campos={campos} boton="Entrar" onEnviar={async (datos) => onIngresar((await login(datos)).token)} />
    </>
  );
}
