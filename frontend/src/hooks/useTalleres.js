import { useCallback, useEffect, useState } from 'react';
import { getTalleres } from '../services/api.js';

export function useTalleres(soloDisponibles) {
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
    getTalleres(soloDisponibles).then(
      (talleres) => vigente && setEstado({ cargando: false, talleres, error: '' }),
      (err) => vigente && setEstado({ cargando: false, talleres: [], error: err.message }),
    );
    return () => {
      vigente = false;
    };
  }, [soloDisponibles, version]);

  const actualizar = useCallback(() => setVersion((v) => v + 1), []);
  const reintentar = useCallback(() => {
    setEstado({ cargando: true, talleres: [], error: '' });
    actualizar();
  }, [actualizar]);

  return { ...estado, actualizar, reintentar };
}
