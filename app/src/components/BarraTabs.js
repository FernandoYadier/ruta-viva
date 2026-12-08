import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, fuente, radio } from '../theme';

// Pestañas inferiores solo con texto; la activa se marca con una píldora lila.
export default function BarraTabs({ state, navigation }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: color.superficie, borderTopWidth: 1, borderTopColor: color.linea, paddingTop: 8, paddingBottom: bottom + 8, paddingHorizontal: 8 }}>
      {state.routes.map((ruta, i) => {
        const activa = state.index === i;
        const alPulsar = () => {
          const evento = navigation.emit({ type: 'tabPress', target: ruta.key, canPreventDefault: true });
          if (!activa && !evento.defaultPrevented) navigation.navigate(ruta.name);
        };
        return (
          <Pressable key={ruta.key} onPress={alPulsar} accessibilityRole="tab" accessibilityState={{ selected: activa }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48 }}>
            <View style={{ paddingHorizontal: 16, height: 38, justifyContent: 'center', borderRadius: radio.pildora, backgroundColor: activa ? color.acento : 'transparent' }}>
              <Text style={{ fontFamily: activa ? fuente.semi : fuente.medio, fontSize: 15, color: activa ? color.tinta : color.tintaSuave }}>{ruta.name}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
