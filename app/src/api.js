import { API_URL } from './config';

export class ErrorApi extends Error {
  constructor(mensaje, status) {
    super(mensaje);
    this.status = status;
  }
}

let token = null;
let alExpirar = null;
export const fijarToken = (t) => { token = t; };
export const fijarAlExpirar = (fn) => { alExpirar = fn; };

async function pedir(metodo, ruta, cuerpo) {
  const control = new AbortController();
  const limite = setTimeout(() => control.abort(), 10000);
  try {
    const res = await fetch(API_URL + ruta, {
      method: metodo,
      signal: control.signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
    const datos = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && token && alExpirar) alExpirar();
      throw new ErrorApi(datos.error || 'Algo salió mal. Intenta de nuevo', res.status);
    }
    return datos;
  } catch (e) {
    if (e instanceof ErrorApi) throw e;
    throw new ErrorApi(
      e.name === 'AbortError'
        ? 'El servidor tardó demasiado en responder'
        : 'No hay conexión con el servidor. Revisa tu internet',
      0
    );
  } finally {
    clearTimeout(limite);
  }
}

export const api = {
  get: (ruta) => pedir('GET', ruta),
  post: (ruta, cuerpo) => pedir('POST', ruta, cuerpo),
};
