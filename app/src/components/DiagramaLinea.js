import { Text, View } from 'react-native';
import { color, fuente, tipo } from '../theme';

// Recorrido en orden sobre un riel del color de la ruta.
export default function DiagramaLinea({ paradas, color: colorRuta }) {
  return (
    <View>
      {paradas.map((p, i) => {
        const primera = i === 0;
        const ultima = i === paradas.length - 1;
        const extremo = primera || ultima;
        return (
          <View key={p.id_parada} style={{ flexDirection: 'row', minHeight: 64 }}>
            <View style={{ width: 32, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ position: 'absolute', left: 14, width: 4, top: primera ? '50%' : 0, bottom: ultima ? '50%' : 0, backgroundColor: colorRuta, borderRadius: 2 }} />
              {extremo ? (
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colorRuta, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.superficie }} />
                </View>
              ) : (
                <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: color.superficie, borderWidth: 4, borderColor: colorRuta }} />
              )}
            </View>
            <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 12, paddingLeft: 10 }}>
              {extremo ? <Text style={[tipo.suave, { fontSize: 13, lineHeight: 16 }]}>{primera ? 'Salida' : 'Terminal'}</Text> : null}
              <Text style={{ fontFamily: fuente.semi, fontSize: 17, lineHeight: 23, color: color.tinta }}>{p.nombre}</Text>
              {p.referencia ? <Text style={tipo.suave}>{p.referencia}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
