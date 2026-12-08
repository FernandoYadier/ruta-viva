import { useState } from 'react';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { api } from '../api';
import ElegirOrigen from '../components/ElegirOrigen';
import Encabezado from '../components/Encabezado';
import Enlace from '../components/Enlace';
import Estado from '../components/Estado';
import Placa from '../components/Placa';
import Segmentado from '../components/Segmentado';
import Separador from '../components/Separador';
import { useApi } from '../hooks';
import { color, fuente, tipo } from '../theme';
import { useUbicacion } from '../ubicacion';

const RADIOS = [[300, '300 m'], [600, '600 m'], [1000, '1 km']];

export default function PantallaCerca(props) {
  const { origen } = useUbicacion();
  if (!origen) return <ElegirOrigen titulo="Cerca" />;
  return <CercaConOrigen {...props} origen={origen} />;
}

function CercaConOrigen({ navigation, origen }) {
  const { reiniciar } = useUbicacion();
  const [radio, setRadio] = useState(600);
  const { datos, cargando, error, recargar } = useApi(
    () => api.get(`/paradas/cercanas?lat=${origen.lat}&lng=${origen.lng}&radio=${radio}`).then((r) => r.datos),
    [origen, radio]
  );

  return (
    <View style={{ flex: 1 }}>
      <Encabezado
        titulo="Cerca de ti"
        detalle={origen.fuente === 'gps' ? 'Según tu ubicación' : `Zona ${origen.etiqueta}`}
        derecha={<Enlace texto="Cambiar" onPress={reiniciar} />}
      />
      <Segmentado opciones={RADIOS} valor={radio} onCambiar={setRadio} style={{ marginHorizontal: 20, marginBottom: 8 }} />

      {error && !datos ? (
        <Estado tipo="error" mensaje={error} onReintentar={recargar} />
      ) : cargando && !datos ? (
        <Estado tipo="cargando" mensaje="Buscando paradas…" />
      ) : (
        <FlatList
          data={datos || []}
          keyExtractor={(p) => String(p.id_parada)}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          refreshControl={<RefreshControl refreshing={cargando} onRefresh={recargar} colors={[color.tinta]} />}
          ListEmptyComponent={
            <Estado tipo="vacio" mensaje={`No hay paradas a menos de ${radio >= 1000 ? '1 km' : `${radio} m`}. Prueba con un radio mayor o cambia de zona.`} />
          }
          ItemSeparatorComponent={() => <Separador inicio={84} />}
          renderItem={({ item }) => (
            <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 16 }}>
              <View style={{ width: 72 }}>
                <Text style={{ fontFamily: fuente.negrita, fontSize: 30, lineHeight: 34, letterSpacing: -0.8, color: color.tinta, fontVariant: ['tabular-nums'] }}>
                  {item.distancia_m >= 1000 ? (item.distancia_m / 1000).toFixed(1) : item.distancia_m}
                </Text>
                <Text style={tipo.suave}>{item.distancia_m >= 1000 ? 'km' : 'metros'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fuente.semi, fontSize: 18, lineHeight: 24, color: color.tinta }}>{item.nombre}</Text>
                {item.referencia ? <Text style={tipo.suave}>{item.referencia}</Text> : null}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {item.rutas.map((r) => (
                    <Placa key={r.id_ruta} clave={r.clave} color={r.color} onPress={() => navigation.navigate('RutaDetalle', { id: r.id_ruta })} />
                  ))}
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}
