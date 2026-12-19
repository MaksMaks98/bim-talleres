import Campo from './Campo.jsx';
import { useEnvio } from '../hooks/useEnvio.js';

export default function Formulario({ campos, boton, onEnviar, children }) {
  const { enviando, error, fields, enviar } = useEnvio(onEnviar);
  return (
    <form onSubmit={enviar} noValidate>
      {campos.map((campo) => (
        <Campo key={campo.name} error={fields[campo.name]} {...campo} />
      ))}
      {children?.(fields)}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={enviando}>
        {enviando ? 'Enviando…' : boton}
      </button>
    </form>
  );
}
