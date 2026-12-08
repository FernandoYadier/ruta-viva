import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { api } from '../api';
import Boton from '../components/Boton';
import Campo from '../components/Campo';
import Chip from '../components/Chip';
import Encabezado from '../components/Encabezado';
import Enlace from '../components/Enlace';
import Estado from '../components/Estado';
import Placa from '../components/Placa';
import Separador from '../components/Separador';
import { useApi } from '../hooks';
import { useSesion } from '../sesion';
import { color, fuente, radio, tipo } from '../theme';
import { TIPOS_REPORTE } from '../util';

export default function PantallaReportar({ navigation, route }) {
  const { usuario, salir } = useSesion();

  return (
    <View style={{ flex: 1 }}>
      <Encabezado
        titulo="Reportar"
        detalle={usuario ? `Hola, ${usuario.nombre.split(' ')[0]}` : 'Cuéntanos qué pasa con el servicio'}
        derecha={usuario ? <Enlace texto="Salir" onPress={salir} /> : null}
      />
      {usuario ? (
        <Formulario route={route} />
      ) : (
        <View style={{ paddingHorizontal: 20, gap: 22 }}>
          <Text style={[tipo.cuerpo, { color: color.tintaSuave }]}>
            Para enviar un reporte necesitas una cuenta. Así evitamos reportes falsos y podemos darle seguimiento a cada uno.
          </Text>
          <Boton texto="Entrar o crear cuenta" onPress={() => navigation.navigate('Acceso')} />
        </View>
      )}
    </View>
  );
}

function Formulario({ route }) {
  const [tipoReporte, setTipoReporte] = useState(null);
  const [idRuta, setIdRuta] = useState(null);
  const [idParada, setIdParada] = useState(null);
  const [descripcion, setDescripcion] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [folio, setFolio] = useState(null);

  const rutas = useApi(() => api.get('/rutas?limit=100').then((r) => r.datos), []);
  const detalle = useApi(idRuta ? () => api.get(`/rutas/${idRuta}`) : null, [idRuta]);

  // Llega desde "Reportar en esta ruta" en el detalle de una ruta.
  // `t` cambia en cada pulsación: así también funciona si se reporta dos veces seguidas en la misma ruta.
  const idRutaParam = route.params ? route.params.idRuta : undefined;
  const marca = route.params ? route.params.t : undefined;
  useEffect(() => {
    if (idRutaParam) { setIdRuta(idRutaParam); setIdParada(null); setFolio(null); }
  }, [idRutaParam, marca]);

  const elegirRuta = (id) => { setIdRuta(id); setIdParada(null); };

  const enviar = async () => {
    setEnviando(true);
    setErrorEnvio(null);
    try {
      const r = await api.post('/reportes', {
        id_ruta: idRuta,
        id_parada: idParada,
        tipo: tipoReporte,
        descripcion: descripcion.trim() || undefined,
      });
      setFolio(r.id_reporte);
    } catch (e) {
      setErrorEnvio(e.message);
    } finally {
      setEnviando(false);
    }
  };

  const reiniciar = () => { setTipoReporte(null); setIdRuta(null); setIdParada(null); setDescripcion(''); setFolio(null); setErrorEnvio(null); };

  if (folio) {
    return (
      <View style={{ paddingHorizontal: 20, paddingTop: 24, alignItems: 'flex-start', gap: 14 }}>
        <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: color.acento, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
          <View style={{ width: 17, height: 32, borderRightWidth: 5, borderBottomWidth: 5, borderColor: color.tinta, borderRadius: 2, transform: [{ rotate: '45deg' }, { translateY: -3 }] }} />
        </View>
        <Text style={tipo.titulo}>Reporte enviado</Text>
        <View style={{ backgroundColor: color.relleno, borderRadius: radio.pildora, paddingHorizontal: 14, paddingVertical: 6 }}>
          <Text style={{ fontFamily: fuente.semi, fontSize: 15, color: color.tinta, fontVariant: ['tabular-nums'] }}>Folio {String(folio).padStart(4, '0')}</Text>
        </View>
        <Text style={[tipo.cuerpo, { color: color.tintaSuave }]}>Gracias. Tu reporte ayuda a que todos sepan cómo va el servicio.</Text>
        <Boton texto="Hacer otro reporte" variante="secundario" onPress={reiniciar} style={{ alignSelf: 'stretch', marginTop: 10 }} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}>
        <Text style={tipo.seccion}>¿Qué pasó?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12, marginBottom: 30 }}>
          {TIPOS_REPORTE.map(([valor, texto]) => (
            <Chip key={valor} texto={texto} activo={tipoReporte === valor} onPress={() => setTipoReporte(valor)} />
          ))}
        </View>

        <Text style={tipo.seccion}>¿En qué ruta?</Text>
        {rutas.error ? (
          <Estado tipo="error" mensaje={rutas.error} onReintentar={rutas.recargar} />
        ) : !rutas.datos ? (
          <Estado tipo="cargando" mensaje="Cargando rutas…" />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10, marginBottom: 24 }}>
            {rutas.datos.map((r) => (
              <Placa key={r.id_ruta} clave={r.clave} color={r.color} tam="l" seleccionada={idRuta === r.id_ruta} onPress={() => elegirRuta(r.id_ruta)} />
            ))}
          </View>
        )}

        {idRuta ? (
          <View style={{ marginBottom: 30 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
              <Text style={tipo.seccion}>¿En qué parada?</Text>
              <Text style={tipo.suave}>Opcional</Text>
            </View>
            {detalle.cargando ? (
              <Estado tipo="cargando" mensaje="Cargando paradas…" />
            ) : detalle.error ? (
              <Estado tipo="error" mensaje={detalle.error} onReintentar={detalle.recargar} />
            ) : (
              [{ id_parada: null, nombre: 'Sin parada específica' }, ...(detalle.datos ? detalle.datos.paradas : [])].map((p, i) => {
                const activa = idParada === p.id_parada;
                return (
                  <View key={String(p.id_parada)}>
                    {i > 0 ? <Separador /> : null}
                    <Pressable
                      onPress={() => setIdParada(p.id_parada)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: activa }}
                      style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 14 }}
                    >
                      <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: activa ? color.tinta : color.lineaFuerte, alignItems: 'center', justifyContent: 'center' }}>
                        {activa ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color.tinta }} /> : null}
                      </View>
                      <Text style={{ flex: 1, fontFamily: activa ? fuente.semi : fuente.regular, fontSize: 16, color: color.tinta }}>{p.nombre}</Text>
                    </Pressable>
                  </View>
                );
              })
            )}
          </View>
        ) : null}

        <Campo etiqueta="Cuéntanos más (opcional)" caja multiline maxLength={280} value={descripcion} onChangeText={setDescripcion} placeholder="Por ejemplo: llevo 25 minutos esperando" />
        <Text style={[tipo.suave, { fontSize: 13, textAlign: 'right', marginTop: -10, marginBottom: 18 }]}>{descripcion.length}/280</Text>

        {errorEnvio ? <Estado tipo="error" mensaje={errorEnvio} /> : null}
        <Boton texto="Enviar reporte" onPress={enviar} cargando={enviando} deshabilitado={!tipoReporte || !idRuta} />
        {!tipoReporte || !idRuta ? <Text style={[tipo.suave, { marginTop: 12 }]}>Elige qué pasó y en qué ruta para poder enviarlo.</Text> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
