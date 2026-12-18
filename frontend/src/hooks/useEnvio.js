import { useState } from 'react';

// Estado común de los formularios: enviando, error general y errores por campo.
export function useEnvio(accion) {
  const [estado, setEstado] = useState({ enviando: false, error: '', fields: {} });

  async function enviar(evento) {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(evento.currentTarget));
    setEstado({ enviando: true, error: '', fields: {} });
    try {
      await accion(datos);
      setEstado({ enviando: false, error: '', fields: {} });
    } catch (err) {
      setEstado({ enviando: false, error: err.message, fields: err.fields ?? {} });
    }
  }

  return { ...estado, enviar };
}
