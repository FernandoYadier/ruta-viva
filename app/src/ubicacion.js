import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as Location from "expo-location";

const Contexto = createContext(null);
export const useUbicacion = () => useContext(Contexto);

const conLimite = (promesa, ms) =>
  Promise.race([
    promesa,
    new Promise((_, rechazo) =>
      setTimeout(() => rechazo(new Error("tiempo")), ms),
    ),
  ]);

export function UbicacionProvider({ children }) {
  const [estado, setEstado] = useState("inicial");
  const [origen, setOrigen] = useState(null);

  const pedir = useCallback(async () => {
    setEstado("buscando");
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return setEstado("denegado");
      let pos;
      try {
        pos = await conLimite(
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }),
          15000,
        );
      } catch {
        pos = await Location.getLastKnownPositionAsync();
      }
      if (!pos) return setEstado("error");
      setOrigen({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        fuente: "gps",
        etiqueta: "Tu ubicación",
      });
      setEstado("ok");
    } catch {
      setEstado("error");
    }
  }, []);

  const elegirZona = useCallback((z) => {
    setOrigen({ lat: z.lat, lng: z.lng, fuente: "zona", etiqueta: z.nombre });
    setEstado("ok");
  }, []);

  const reiniciar = useCallback(() => {
    setOrigen(null);
    setEstado("inicial");
  }, []);

  // Si el permiso ya se concedió antes, no se vuelve a preguntar: se usa directo.
  useEffect(() => {
    Location.getForegroundPermissionsAsync()
      .then(({ status }) => {
        if (status === "granted") pedir();
      })
      .catch(() => {});
  }, [pedir]);

  const valor = useMemo(
    () => ({ estado, origen, pedir, elegirZona, reiniciar }),
    [estado, origen, pedir, elegirZona, reiniciar],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
