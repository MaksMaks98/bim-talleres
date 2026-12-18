import { useState } from 'react';

const CLAVE = 'talleresInscriptos';

function leer() {
  try {
    const ids = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

// Recuerda en este navegador en qué talleres hubo una inscripción. Guarda solo identificadores.
export function useMisInscripciones() {
  const [ids, setIds] = useState(leer);

  function guardar(nuevos) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(nuevos));
    } catch {
      // Sin almacenamiento disponible, se recuerda solo mientras la página esté abierta.
    }
    return nuevos;
  }

  return {
    estaInscripto: (id) => ids.includes(id),
    recordar: (id) => setIds((actuales) => (actuales.includes(id) ? actuales : guardar([...actuales, id]))),
    olvidar: (id) => setIds((actuales) => guardar(actuales.filter((otro) => otro !== id))),
  };
}
