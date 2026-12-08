import { View } from 'react-native';
import { color } from '../theme';

export default function Separador({ inicio = 0 }) {
  return <View style={{ height: 1, marginLeft: inicio, backgroundColor: color.linea }} />;
}
