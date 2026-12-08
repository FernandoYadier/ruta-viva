import { Pressable, Text } from 'react-native';
import { color, fuente, radio } from '../theme';

// Opción de una lista corta (tipo de reporte). Seleccionada = tinta sólida.
export default function Chip({ texto, activo, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      style={({ pressed }) => ({
        minHeight: 46,
        paddingHorizontal: 18,
        justifyContent: 'center',
        borderRadius: radio.pildora,
        backgroundColor: activo ? color.tinta : color.superficie,
        borderWidth: 1.5,
        borderColor: activo ? color.tinta : color.lineaFuerte,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Text style={{ fontFamily: fuente.semi, fontSize: 15, color: activo ? color.superficie : color.tinta }}>{texto}</Text>
    </Pressable>
  );
}
