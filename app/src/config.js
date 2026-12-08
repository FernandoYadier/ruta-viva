// Emulador Android: http://10.0.2.2:3000/api · Teléfono real: http://IP-DE-TU-PC:3000/api
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000/api';

export const ZONA_PILOTO = 'Villahermosa, Tabasco';

// Alternativa cuando el usuario no da permiso de ubicación (selección manual de zona).
export const ZONAS = [
  { nombre: 'Centro', lat: 17.9893, lng: -92.9265 },
  { nombre: 'Tabasco 2000', lat: 17.9985, lng: -92.9395 },
  { nombre: 'Atasta', lat: 17.981, lng: -92.938 },
  { nombre: 'Tamulté', lat: 18.012, lng: -92.908 },
  { nombre: 'Parque Tabasco', lat: 17.976, lng: -92.903 },
];
