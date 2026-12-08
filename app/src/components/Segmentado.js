import { Pressable, Text, View } from 'react-native';
import { color, fuente, radio, sombra } from '../theme';

// Selector de una opción entre pocas: la activa "flota" sobre un fondo suave.
export default function Segmentado({ opciones, valor, onCambiar, style }) {
  return (
    <View style={[{ flexDirection: 'row', backgroundColor: color.relleno, borderRadius: radio.control, padding: 4 }, style]}>
      {opciones.map(([v, texto]) => {
        const activo = v === valor;
        return (
          <Pressable
            key={String(v)}
            onPress={() => onCambiar(v)}
            accessibilityRole="tab"
            accessibilityState={{ selected: activo }}
            style={[{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radio.control - 4 }, activo && { backgroundColor: color.superficie, ...sombra.suave }]}
          >
            <Text style={{ fontFamily: activo ? fuente.semi : fuente.medio, fontSize: 15, color: activo ? color.tinta : color.tintaSuave }}>{texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
