import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api, fijarAlExpirar, fijarToken } from './api';

const CLAVE = 'rutaviva_sesion';
const Contexto = createContext(null);
export const useSesion = () => useContext(Contexto);

export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(null);
  const [listo, setListo] = useState(false);

  const guardar = useCallback(async (s) => {
    fijarToken(s ? s.token : null);
    setSesion(s);
    try {
      if (s) await SecureStore.setItemAsync(CLAVE, JSON.stringify(s));
      else await SecureStore.deleteItemAsync(CLAVE);
    } catch {}
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const crudo = await SecureStore.getItemAsync(CLAVE);
        if (crudo) {
          const s = JSON.parse(crudo);
          fijarToken(s.token);
          setSesion(s);
        }
      } catch {}
      setListo(true);
    })();
  }, []);

  const salir = useCallback(() => guardar(null), [guardar]);
  useEffect(() => { fijarAlExpirar(salir); }, [salir]);

  const valor = useMemo(
    () => ({
      listo,
      usuario: sesion ? sesion.usuario : null,
      entrar: async (correo, contrasena) => guardar(await api.post('/auth/login', { correo, contrasena })),
      registrar: async (nombre, correo, contrasena) =>
        guardar(await api.post('/auth/registro', { nombre, correo, contrasena })),
      salir,
    }),
    [listo, sesion, guardar, salir]
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
