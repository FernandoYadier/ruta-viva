import { ActivityIndicator, Pressable, Text } from 'react-native';
import { color, fuente, radio } from '../theme';

export default function Boton({ texto, onPress, variante = 'primario', cargando = false, deshabilitado = false, style }) {
  const primario = variante === 'primario';
  const tinta = primario ? color.superficie : color.tinta;
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado || cargando}
      accessibilityRole="button"
      accessibilityState={{ disabled: deshabilitado || cargando }}
      style={({ pressed }) => [
        {
          minHeight: 54,
          paddingHorizontal: 22,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: radio.control,
          backgroundColor: primario ? color.tinta : color.superficie,
          borderWidth: primario ? 0 : 1.5,
          borderColor: color.lineaFuerte,
          opacity: deshabilitado ? 0.4 : pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      {cargando ? <ActivityIndicator color={tinta} /> : <Text style={{ fontFamily: fuente.semi, fontSize: 16, color: tinta }}>{texto}</Text>}
    </Pressable>
  );
}
