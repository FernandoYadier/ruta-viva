import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Boton from '../components/Boton';
import Campo from '../components/Campo';
import Enlace from '../components/Enlace';
import Estado from '../components/Estado';
import Segmentado from '../components/Segmentado';
import { useSesion } from '../sesion';
import { color, tipo } from '../theme';

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Acceso({ navigation }) {
  const { top, bottom } = useSafeAreaInsets();
  const { entrar, registrar } = useSesion();
  const [modo, setModo] = useState('entrar');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [cargando, setCargando] = useState(false);
  const registro = modo === 'registro';

  const validar = () => {
    const e = {};
    if (registro && nombre.trim().length < 2) e.nombre = 'Escribe tu nombre (mínimo 2 letras)';
    if (!REGEX_CORREO.test(correo.trim())) e.correo = 'Escribe un correo válido, por ejemplo nombre@correo.com';
    if (contrasena.length < (registro ? 8 : 1)) e.contrasena = registro ? 'Usa al menos 8 caracteres' : 'Escribe tu contraseña';
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const enviar = async () => {
    setErrorApi(null);
    if (!validar()) return;
    setCargando(true);
    try {
      if (registro) await registrar(nombre.trim(), correo.trim(), contrasena);
      else await entrar(correo.trim(), contrasena);
      navigation.goBack();
    } catch (e) {
      setErrorApi(e.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: color.fondo }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: top + 14, paddingHorizontal: 20, paddingBottom: bottom + 24 }}>
        <View style={{ alignItems: 'flex-end', marginBottom: 18 }}>
          <Enlace texto="Cerrar" onPress={() => navigation.goBack()} />
        </View>

        <Text style={[tipo.titulo, { fontSize: 34, lineHeight: 38 }]}>{registro ? 'Crear cuenta' : 'Entrar'}</Text>
        <Text style={[tipo.suave, { fontSize: 15, marginTop: 4, marginBottom: 24 }]}>
          {registro ? 'Solo necesitas un correo para enviar reportes.' : 'Entra para enviar reportes del servicio.'}
        </Text>

        <Segmentado
          opciones={[['entrar', 'Ya tengo cuenta'], ['registro', 'Soy nuevo']]}
          valor={modo}
          onCambiar={(v) => { setModo(v); setErrores({}); setErrorApi(null); }}
          style={{ marginBottom: 26 }}
        />

        {registro ? <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" autoComplete="name" /> : null}
        <Campo etiqueta="Correo" value={correo} onChangeText={setCorreo} error={errores.correo} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
        <Campo etiqueta="Contraseña" value={contrasena} onChangeText={setContrasena} error={errores.contrasena} secureTextEntry autoCapitalize="none" autoComplete={registro ? 'new-password' : 'current-password'} />

        {errorApi ? <Estado tipo="error" mensaje={errorApi} /> : null}
        <Boton texto={registro ? 'Crear cuenta' : 'Entrar'} onPress={enviar} cargando={cargando} style={{ marginTop: 6 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
