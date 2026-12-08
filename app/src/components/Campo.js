import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { color, fuente, radio, tipo } from '../theme';

// Campo con la etiqueta arriba y fondo suave; el borde se oscurece al enfocarlo.
export default function Campo({ etiqueta: titulo, error, caja = false, style, ...props }) {
  const [enfocado, setEnfocado] = useState(false);
  return (
    <View style={[{ marginBottom: 18 }, style]}>
      {titulo ? <Text style={[tipo.etiqueta, { marginBottom: 8 }]}>{titulo}</Text> : null}
      <TextInput
        placeholderTextColor={color.tintaTenue}
        selectionColor={color.acentoFuerte}
        onFocus={() => setEnfocado(true)}
        onBlur={() => setEnfocado(false)}
        style={[
          {
            fontFamily: fuente.medio,
            fontSize: 17,
            color: color.tinta,
            minHeight: 54,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderRadius: radio.control,
            backgroundColor: color.relleno,
            borderWidth: 1.5,
            borderColor: error ? color.error : enfocado ? color.tinta : 'transparent',
          },
          caja && { minHeight: 110, textAlignVertical: 'top' },
        ]}
        {...props}
      />
      {error ? <Text style={{ fontFamily: fuente.medio, fontSize: 14, color: color.error, marginTop: 6 }}>{error}</Text> : null}
    </View>
  );
}
