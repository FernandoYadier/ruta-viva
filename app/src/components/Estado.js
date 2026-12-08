import { ActivityIndicator, Text, View } from 'react-native';
import { color, fuente, radio, tipo } from '../theme';
import Boton from './Boton';

export default function Estado({ tipo: modo, mensaje, onReintentar }) {
  return (
    <View style={{ padding: 28, alignItems: 'center', gap: 16 }}>
      {modo === 'cargando' ? <ActivityIndicator size="large" color={color.tinta} /> : null}
      {modo === 'error' ? (
        <View style={{ backgroundColor: color.errorFondo, borderRadius: radio.control, paddingVertical: 12, paddingHorizontal: 16 }}>
          <Text style={{ fontFamily: fuente.medio, fontSize: 15, lineHeight: 21, textAlign: 'center', color: color.error }}>{mensaje}</Text>
        </View>
      ) : (
        <Text style={[tipo.cuerpo, { textAlign: 'center', color: color.tintaSuave }]}>{mensaje || (modo === 'cargando' ? 'Cargando…' : '')}</Text>
      )}
      {modo === 'error' && onReintentar ? <Boton texto="Reintentar" variante="secundario" onPress={onReintentar} /> : null}
    </View>
  );
}
