import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../api';
import Boton from '../components/Boton';
import DiagramaLinea from '../components/DiagramaLinea';
import Estado from '../components/Estado';
import Flecha from '../components/Flecha';
import MapaOSM from '../components/MapaOSM';
import Placa from '../components/Placa';
import Separador from '../components/Separador';
import { useApi } from '../hooks';
import { color, fuente, tipo } from '../theme';
import { DIAS } from '../util';

export default function RutaDetalle({ navigation, route }) {
  const { id } = route.params;
  const { top, bottom } = useSafeAreaInsets();
  const { datos, cargando, error, recargar } = useApi(
    () => Promise.all([api.get(`/rutas/${id}`), api.get(`/itinerarios?ruta=${id}`)]).then(([ruta, it]) => ({ ruta, horarios: it.datos })),
    [id]
  );

  const ruta = datos ? datos.ruta : null;
  const linea = useMemo(
    () => (ruta ? { puntos: ruta.paradas.map((p) => [p.latitud, p.longitud]), color: ruta.color } : null),
    [ruta]
  );
  const marcadores = useMemo(
    () => (ruta ? ruta.paradas.map((p) => ({ id: p.id_parada, lat: p.latitud, lng: p.longitud, color: ruta.color })) : []),
    [ruta]
  );

  return (
    <View style={{ flex: 1, backgroundColor: color.fondo }}>
      <StatusBar style="dark" />
      <View style={{ paddingTop: top + 10, paddingHorizontal: 20, paddingBottom: 18 }}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Volver a la lista de rutas"
          style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: color.relleno, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}
        >
          <Flecha dir="izq" tinte={color.tinta} />
        </Pressable>
        {ruta ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Placa clave={ruta.clave} color={ruta.color} tam="l" />
            <View style={{ flex: 1 }}>
              <Text style={[tipo.seccion, { fontSize: 24, lineHeight: 30 }]}>{ruta.nombre}</Text>
              {ruta.descripcion ? <Text style={tipo.suave}>{ruta.descripcion}</Text> : null}
            </View>
          </View>
        ) : null}
      </View>

      {error ? (
        <Estado tipo="error" mensaje={error} onReintentar={recargar} />
      ) : cargando || !ruta ? (
        <Estado tipo="cargando" mensaje="Cargando ruta…" />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: bottom + 28 }}>
          <MapaOSM
            style={{ height: 200, marginHorizontal: 20, borderRadius: 22 }}
            centro={{ lat: ruta.paradas[0].latitud, lng: ruta.paradas[0].longitud }}
            zoom={14}
            interactivo={false}
            ajustar
            linea={linea}
            paradas={marcadores}
          />

          <View style={{ paddingHorizontal: 20, paddingTop: 30 }}>
            <Text style={tipo.seccion}>Horarios</Text>
            {datos.horarios.length === 0 ? (
              <Text style={[tipo.suave, { marginTop: 8 }]}>Esta ruta aún no tiene horarios registrados.</Text>
            ) : (
              <View style={{ marginTop: 6 }}>
                {datos.horarios.map((h, i) => (
                  <View key={h.id_itinerario}>
                    {i > 0 ? <Separador /> : null}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}>
                      <View>
                        <Text style={{ fontFamily: fuente.medio, fontSize: 16, color: color.tinta }}>{DIAS[h.tipo_dia]}</Text>
                        <Text style={tipo.suave}>Cada {h.frecuencia_min} min</Text>
                      </View>
                      <Text style={{ fontFamily: fuente.semi, fontSize: 18, color: color.tinta, fontVariant: ['tabular-nums'] }}>
                        {h.hora_inicio} – {h.hora_fin}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 32, marginBottom: 8 }}>
              <Text style={tipo.seccion}>Recorrido</Text>
              <Text style={tipo.suave}>{ruta.paradas.length} paradas</Text>
            </View>
            <DiagramaLinea paradas={ruta.paradas} color={ruta.color} />

            <Boton
              texto="Reportar en esta ruta"
              style={{ marginTop: 28 }}
              onPress={() => navigation.navigate('Tabs', { screen: 'Reportar', params: { idRuta: ruta.id_ruta, t: Date.now() } })}
            />
          </View>
        </ScrollView>
      )}
    </View>
  );
}
