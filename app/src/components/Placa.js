import { Pressable, Text, View } from 'react-native';
import { color, fuente } from '../theme';
import { textoSobre } from '../util';

const TAM = { s: [24, 13, 7, 8], m: [30, 15, 10, 9], l: [44, 20, 13, 13] };

// Chip de ruta: la clave sobre el color propio de la ruta.
export default function Placa({ clave, color: fondo, tam = 'm', seleccionada = false, onPress }) {
  const [alto, letra, relleno, esquina] = TAM[tam];
  const chip = (
    <View
      style={{
        minWidth: alto * (tam === 'l' ? 1.55 : 1.3), // en 'l' todas las claves (R1…R99) miden lo mismo y la cuadrícula queda pareja
        height: alto,
        paddingHorizontal: relleno,
        backgroundColor: fondo,
        borderRadius: esquina,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontFamily: fuente.negrita, fontSize: letra, color: textoSobre(fondo), includeFontPadding: false }}>{clave}</Text>
    </View>
  );
  const envuelto = tam === 'l' ? (
    <View style={{ padding: 3, borderRadius: esquina + 4, borderWidth: 2, borderColor: seleccionada ? color.tinta : 'transparent' }}>{chip}</View>
  ) : chip;
  if (!onPress) return envuelto;
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Ruta ${clave}`}>
      {envuelto}
    </Pressable>
  );
}
