import { Pressable, ScrollView, Text, View } from 'react-native';
import { ZONAS } from '../config';
import { color, fuente, tipo } from '../theme';
import { useUbicacion } from '../ubicacion';
import Boton from './Boton';
import Encabezado from './Encabezado';
import Flecha from './Flecha';
import Separador from './Separador';

// Explica por qué se pide la ubicación y ofrece elegir una zona a mano si se niega.
export default function ElegirOrigen({ titulo }) {
  const { estado, pedir, elegirZona } = useUbicacion();
  const mensaje =
    estado === 'denegado'
      ? 'Sin el permiso de ubicación no sabemos qué parada tienes cerca. Puedes activarlo en los ajustes del teléfono o elegir una zona.'
      : estado === 'error'
      ? 'No pudimos obtener tu ubicación. Revisa que el GPS esté encendido o elige una zona.'
      : 'Usamos tu ubicación solo para buscar las paradas más cercanas mientras la app está abierta. No la guardamos.';

  return (
    <View style={{ flex: 1 }}>
      <Encabezado titulo={titulo} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <Text style={[tipo.cuerpo, { color: color.tintaSuave, marginBottom: 22 }]}>{mensaje}</Text>
        <Boton texto="Permitir ubicación" onPress={pedir} cargando={estado === 'buscando'} />
        <Text style={[tipo.seccion, { marginTop: 40, marginBottom: 6 }]}>O elige una zona</Text>
        {ZONAS.map((z, i) => (
          <View key={z.nombre}>
            {i > 0 ? <Separador /> : null}
            <Pressable
              onPress={() => elegirZona(z)}
              accessibilityRole="button"
              style={({ pressed }) => ({ minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: pressed ? 0.5 : 1 })}
            >
              <Text style={{ fontFamily: fuente.medio, fontSize: 18, color: color.tinta }}>{z.nombre}</Text>
              <Flecha />
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
