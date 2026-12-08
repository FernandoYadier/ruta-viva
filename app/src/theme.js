import { DefaultTheme } from '@react-navigation/native';

// Blanco cálido, tinta azul-negra y un único acento lila que se usa poco:
// tu ubicación, la pestaña activa y las confirmaciones. Los colores de cada ruta
// aparecen solo en sus chips y líneas.
export const color = {
  fondo: '#FAF9F7',
  superficie: '#FFFFFF',
  relleno: '#F1EFEA',
  linea: '#E8E5DF',
  lineaFuerte: '#D5D1C8',
  tinta: '#16202B',
  tintaSuave: '#5F6B78',
  tintaTenue: '#9AA3AD',
  acento: '#D3CCFF',
  acentoFuerte: '#6B5BF2',
  error: '#C0382B',
  errorFondo: '#FCEBE8',
};

export const fuente = {
  regular: 'FamiljenGrotesk_400Regular',
  medio: 'FamiljenGrotesk_500Medium',
  semi: 'FamiljenGrotesk_600SemiBold',
  negrita: 'FamiljenGrotesk_700Bold',
};

// Tres radios con función distinta: controles, píldoras y hojas flotantes.
export const radio = { control: 14, pildora: 999, hoja: 28 };

export const sombra = {
  suave: { shadowColor: '#16202B', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  flotante: { shadowColor: '#16202B', shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 9 },
};

export const tipo = {
  titulo: { fontFamily: fuente.negrita, fontSize: 32, lineHeight: 36, letterSpacing: -0.7, color: color.tinta },
  seccion: { fontFamily: fuente.negrita, fontSize: 20, lineHeight: 26, letterSpacing: -0.3, color: color.tinta },
  cuerpo: { fontFamily: fuente.regular, fontSize: 16, lineHeight: 24, color: color.tinta },
  suave: { fontFamily: fuente.regular, fontSize: 14, lineHeight: 20, color: color.tintaSuave },
  etiqueta: { fontFamily: fuente.medio, fontSize: 14, lineHeight: 20, color: color.tintaSuave },
};

export const temaNav = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: color.tinta,
    background: color.fondo,
    card: color.superficie,
    text: color.tinta,
    border: color.linea,
  },
};
