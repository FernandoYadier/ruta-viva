import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, TextInput, View } from 'react-native';
import { api } from '../api';
import Encabezado from '../components/Encabezado';
import Estado from '../components/Estado';
import Flecha from '../components/Flecha';
import Placa from '../components/Placa';
import Separador from '../components/Separador';
import { ZONA_PILOTO } from '../config';
import { useApi } from '../hooks';
import { color, fuente, radio, tipo } from '../theme';
import { sinAcentos } from '../util';

export default function PantallaRutas({ navigation }) {
  const [busqueda, setBusqueda] = useState('');
  const { datos, cargando, error, recargar } = useApi(() => api.get('/rutas?limit=100').then((r) => r.datos), []);

  const filtradas = useMemo(() => {
    const q = sinAcentos(busqueda.trim());
    if (!datos) return [];
    if (!q) return datos;
    return datos.filter((r) => sinAcentos(`${r.clave} ${r.nombre} ${r.descripcion || ''}`).includes(q));
  }, [datos, busqueda]);

  return (
    <View style={{ flex: 1 }}>
      <Encabezado titulo="Rutas" detalle={ZONA_PILOTO} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <TextInput
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por clave, nombre o lugar"
          placeholderTextColor={color.tintaTenue}
          selectionColor={color.acentoFuerte}
          autoCorrect={false}
          style={{ fontFamily: fuente.medio, fontSize: 16, minHeight: 52, color: color.tinta, backgroundColor: color.relleno, borderRadius: radio.control, paddingHorizontal: 16 }}
        />
      </View>
      {error && !datos ? (
        <Estado tipo="error" mensaje={error} onReintentar={recargar} />
      ) : cargando && !datos ? (
        <Estado tipo="cargando" mensaje="Cargando rutas…" />
      ) : (
        <FlatList
          data={filtradas}
          keyExtractor={(r) => String(r.id_ruta)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          refreshControl={<RefreshControl refreshing={cargando} onRefresh={recargar} colors={[color.tinta]} />}
          ListEmptyComponent={<Estado tipo="vacio" mensaje="Ninguna ruta coincide con tu búsqueda." />}
          ItemSeparatorComponent={() => <Separador inicio={72} />}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate('RutaDetalle', { id: item.id_ruta })}
              accessibilityRole="button"
              accessibilityLabel={`Ruta ${item.clave}, ${item.nombre}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 78, paddingVertical: 12, opacity: pressed ? 0.55 : 1 })}
            >
              <View style={{ width: 56, alignItems: 'flex-start' }}>
                <Placa clave={item.clave} color={item.color} tam="l" />
              </View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ fontFamily: fuente.semi, fontSize: 18, lineHeight: 24, color: color.tinta }}>{item.nombre}</Text>
                <Text numberOfLines={1} style={tipo.suave}>
                  {item.num_paradas} paradas{item.descripcion ? `, ${item.descripcion.charAt(0).toLowerCase()}${item.descripcion.slice(1)}` : ''}
                </Text>
              </View>
              <Flecha />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
