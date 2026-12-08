import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../api';
import Boton from '../components/Boton';
import ElegirOrigen from '../components/ElegirOrigen';
import Enlace from '../components/Enlace';
import Estado from '../components/Estado';
import MapaOSM from '../components/MapaOSM';
import Placa from '../components/Placa';
import { useApi } from '../hooks';
import { color, fuente, radio, sombra, tipo } from '../theme';
import { useUbicacion } from '../ubicacion';
import { distanciaTexto, minutosAPie } from '../util';

export default function PantallaMapa(props) {
  const { origen } = useUbicacion();
  if (!origen) return <ElegirOrigen titulo="Mapa" />;
  return <MapaConOrigen {...props} origen={origen} />;
}

const HOJA_SOLAPE = 28;

function MapaConOrigen({ navigation, origen }) {
  const { top } = useSafeAreaInsets();
  const { reiniciar } = useUbicacion();
  const [seleccion, setSeleccion] = useState(null);
  const [foco, setFoco] = useState(null);

  const { datos, cargando, error, recargar } = useApi(
    () => api.get(`/paradas/cercanas?lat=${origen.lat}&lng=${origen.lng}&radio=1000`).then((r) => r.datos),
    [origen]
  );
  useEffect(() => { setSeleccion(null); }, [origen]);

  const lista = datos || [];
  const activa = lista.find((p) => p.id_parada === seleccion) || lista[0];
  const yo = useMemo(() => ({ lat: origen.lat, lng: origen.lng }), [origen]);
  const paradas = useMemo(
    () => lista.map((p) => ({ id: p.id_parada, lat: p.latitud, lng: p.longitud, color: p.rutas[0] ? p.rutas[0].color : color.tinta })),
    [datos]
  );

  return (
    <View style={{ flex: 1, backgroundColor: color.fondo }}>
      <View style={{ flex: 1 }}>
        <MapaOSM
          style={{ flex: 1 }}
          holgura={HOJA_SOLAPE}
          centro={origen}
          zoom={15}
          yo={yo}
          paradas={paradas}
          seleccion={activa ? activa.id_parada : null}
          foco={foco}
          onSeleccionar={setSeleccion}
          onVacio={() => setSeleccion(null)}
        />
        <View style={{ position: 'absolute', top: top + 12, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: color.superficie, borderRadius: radio.pildora, paddingLeft: 20, paddingRight: 6, minHeight: 56, ...sombra.flotante }}>
          <Text numberOfLines={1} style={{ flex: 1, fontFamily: fuente.semi, fontSize: 16, color: color.tinta }}>
            {origen.fuente === 'gps' ? 'Tu ubicación' : `Zona ${origen.etiqueta}`}
          </Text>
          <Enlace texto="Cambiar" onPress={reiniciar} />
        </View>
        <Pressable
          onPress={() => setFoco({ lat: origen.lat, lng: origen.lng, zoom: 15, t: Date.now() })}
          accessibilityRole="button"
          accessibilityLabel="Centrar el mapa en mi ubicación"
          style={{ position: 'absolute', right: 16, top: top + 12 + 56 + 12, width: 52, height: 52, borderRadius: 26, backgroundColor: color.superficie, alignItems: 'center', justifyContent: 'center', ...sombra.flotante }}
        >
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2.5, borderColor: color.tinta, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.acentoFuerte }} />
          </View>
        </Pressable>
      </View>

      <View style={{ marginTop: -HOJA_SOLAPE, backgroundColor: color.superficie, borderTopLeftRadius: radio.hoja, borderTopRightRadius: radio.hoja, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 20, minHeight: 150, justifyContent: 'center', ...sombra.flotante }}>
        {cargando ? (
          <Text style={[tipo.cuerpo, { color: color.tintaSuave }]}>Buscando paradas…</Text>
        ) : error ? (
          <Estado tipo="error" mensaje={error} onReintentar={recargar} />
        ) : !activa ? (
          <View style={{ gap: 14 }}>
            <Text style={tipo.cuerpo}>No hay paradas a menos de 1 km de aquí.</Text>
            <Boton texto="Elegir otra zona" variante="secundario" onPress={reiniciar} />
          </View>
        ) : (
          <View>
            <Text style={tipo.suave}>{seleccion ? 'Parada seleccionada' : 'Parada más cercana'}</Text>
            <Text style={[tipo.seccion, { fontSize: 24, lineHeight: 30, marginTop: 2 }]}>{activa.nombre}</Text>
            <Text style={[tipo.suave, { fontSize: 15, marginTop: 2 }]}>
              {distanciaTexto(activa.distancia_m)} · {minutosAPie(activa.distancia_m)} min a pie
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
              {activa.rutas.map((r) => (
                <Placa key={r.id_ruta} clave={r.clave} color={r.color} onPress={() => navigation.navigate('RutaDetalle', { id: r.id_ruta })} />
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
