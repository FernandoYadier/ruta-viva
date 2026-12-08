import { View } from 'react-native';
import { color } from '../theme';

// Chevron dibujado con bordes (sin librería de íconos). dir: 'der' | 'izq'.
export default function Flecha({ dir = 'der', tam = 9, grosor = 2.2, tinte = color.tintaTenue }) {
  return (
    <View
      style={{
        width: tam,
        height: tam,
        borderTopWidth: grosor,
        borderRightWidth: grosor,
        borderColor: tinte,
        borderRadius: 1,
        transform: [{ rotate: dir === 'der' ? '45deg' : '-135deg' }],
        marginLeft: dir === 'izq' ? tam / 3 : 0,
        marginRight: dir === 'der' ? tam / 3 : 0,
      }}
    />
  );
}
