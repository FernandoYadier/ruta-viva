import { color } from './theme';

// Texto oscuro o blanco según la luminancia del fondo (contraste legible al sol).
export function textoSobre(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminancia = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminancia > 0.28 ? color.tinta : color.superficie;
}

export const distanciaTexto = (m) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`);
export const minutosAPie = (m) => Math.max(1, Math.round(m / 80));
export const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const DIAS = { lun_vie: 'Lunes a viernes', sabado: 'Sábados', domingo: 'Domingos' };

export const TIPOS_REPORTE = [
  ['congestion', 'Congestión'],
  ['retraso', 'Retraso'],
  ['unidad_no_paso', 'No pasó la unidad'],
  ['inseguridad', 'Inseguridad'],
  ['otro', 'Otro'],
];
