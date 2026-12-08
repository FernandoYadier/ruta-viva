import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
// Se importa cada peso por separado para no empacar las variantes que no se usan.
import { FamiljenGrotesk_400Regular } from '@expo-google-fonts/familjen-grotesk/400Regular';
import { FamiljenGrotesk_500Medium } from '@expo-google-fonts/familjen-grotesk/500Medium';
import { FamiljenGrotesk_600SemiBold } from '@expo-google-fonts/familjen-grotesk/600SemiBold';
import { FamiljenGrotesk_700Bold } from '@expo-google-fonts/familjen-grotesk/700Bold';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BarraTabs from './src/components/BarraTabs';
import Acceso from './src/screens/Acceso';
import PantallaCerca from './src/screens/Cerca';
import PantallaMapa from './src/screens/Mapa';
import PantallaReportar from './src/screens/Reportar';
import RutaDetalle from './src/screens/RutaDetalle';
import PantallaRutas from './src/screens/Rutas';
import { SesionProvider, useSesion } from './src/sesion';
import { color, temaNav } from './src/theme';
import { UbicacionProvider } from './src/ubicacion';

SplashScreen.preventAutoHideAsync();

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator tabBar={(props) => <BarraTabs {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Mapa" component={PantallaMapa} />
      <Tab.Screen name="Rutas" component={PantallaRutas} />
      <Tab.Screen name="Cerca" component={PantallaCerca} />
      <Tab.Screen name="Reportar" component={PantallaReportar} />
    </Tab.Navigator>
  );
}

function Raiz() {
  const { listo } = useSesion();
  const [fuentesListas] = useFonts({
    FamiljenGrotesk_400Regular,
    FamiljenGrotesk_500Medium,
    FamiljenGrotesk_600SemiBold,
    FamiljenGrotesk_700Bold,
  });
  const lista = listo && fuentesListas;
  useEffect(() => { if (lista) SplashScreen.hideAsync(); }, [lista]);
  if (!lista) return null;

  return (
    <NavigationContainer theme={temaNav}>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.fondo } }}>
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="RutaDetalle" component={RutaDetalle} />
        <Stack.Screen name="Acceso" component={Acceso} options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SesionProvider>
        <UbicacionProvider>
          <Raiz />
        </UbicacionProvider>
      </SesionProvider>
    </SafeAreaProvider>
  );
}
