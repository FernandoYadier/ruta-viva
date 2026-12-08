import { Pressable, Text } from 'react-native';
import { color, fuente, radio } from '../theme';

// Acción pequeña y discreta (Cambiar, Salir, Cerrar).
export default function Enlace({ texto, onPress, fondo = color.relleno }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={6}
      style={({ pressed }) => ({ minHeight: 40, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radio.pildora, backgroundColor: fondo, opacity: pressed ? 0.7 : 1 })}
    >
      <Text style={{ fontFamily: fuente.semi, fontSize: 14, color: color.tinta }}>{texto}</Text>
    </Pressable>
  );
}
