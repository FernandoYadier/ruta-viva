import { useEffect, useState } from 'react';

// Ejecuta `cargador` (una función que devuelve una promesa) y expone cargando / error / recargar.
// Si `cargador` es null no hace nada (útil cuando aún falta un dato, como la ubicación).
export function useApi(cargador, deps) {
  const [estado, setEstado] = useState({ datos: null, cargando: !!cargador, error: null });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!cargador) {
      setEstado({ datos: null, cargando: false, error: null });
      return undefined;
    }
    let vigente = true;
    setEstado((e) => ({ ...e, cargando: true, error: null }));
    cargador()
      .then((datos) => vigente && setEstado({ datos, cargando: false, error: null }))
      .catch((err) => vigente && setEstado({ datos: null, cargando: false, error: err.message }));
    return () => { vigente = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, intento]);

  return { ...estado, recargar: () => setIntento((n) => n + 1) };
}
