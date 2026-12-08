import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, tipo } from '../theme';

export default function Encabezado({ titulo, detalle, derecha }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: top + 18, paddingHorizontal: 20, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={tipo.titulo}>{titulo}</Text>
        {detalle ? <Text style={[tipo.suave, { fontSize: 15, marginTop: 2 }]}>{detalle}</Text> : null}
      </View>
      {derecha}
    </View>
  );
}
