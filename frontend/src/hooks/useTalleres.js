import { useCallback, useEffect, useState } from 'react';
import { getTalleres } from '../services/api.js';

export function useTalleres(soloDisponibles, token, onSesionVencida) {
  const [estado, setEstado] = useState({ cargando: true, talleres: [], error: '' });
  const [version, setVersion] = useState(0);
  const [filtro, setFiltro] = useState(soloDisponibles);

  // Al cambiar el filtro se vuelve a "cargando"; al actualizar, la lista queda a la vista.
  if (filtro !== soloDisponibles) {
    setFiltro(soloDisponibles);
    setEstado({ cargando: true, talleres: [], error: '' });
  }

  useEffect(() => {
    let vigente = true;
    const pedido = token ? getTalleres(soloDisponibles, token) : getTalleres(soloDisponibles);
    pedido.then(
      (talleres) => vigente && setEstado({ cargando: false, talleres, error: '' }),
      (err) => {
        if (!vigente) return;
        if (err.status === 401 && onSesionVencida) onSesionVencida();
        else setEstado({ cargando: false, talleres: [], error: err.message });
      },
    );
    return () => {
      vigente = false;
    };
    // onSesionVencida cambia en cada render y no debe volver a pedir la lista.
  }, [soloDisponibles, token, version]);

  const actualizar = useCallback(() => setVersion((v) => v + 1), []);
  const reintentar = useCallback(() => {
    setEstado({ cargando: true, talleres: [], error: '' });
    actualizar();
  }, [actualizar]);

  return { ...estado, actualizar, reintentar };
}
