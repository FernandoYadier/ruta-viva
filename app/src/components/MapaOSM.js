import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { color, fuente, radio } from '../theme';

// Mapa con Leaflet dentro de un WebView: no requiere API key ni cuenta de facturación.
// Los mosaicos son de OpenStreetMap (hay que conservar la atribución). Se atenúan para que resalten las rutas.
function construirHtml({ interactivo, centro, zoom, holgura }) {
  const opciones = interactivo
    ? ''
    : ',dragging:false,touchZoom:false,doubleClickZoom:false,scrollWheelZoom:false,boxZoom:false,keyboard:false,tap:false';
  return `<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css">
<style>
  html,body,#m{height:100%;margin:0;background:#EDEAE4}
  .leaflet-tile-pane{filter:grayscale(.7) contrast(.9) brightness(1.08) saturate(.8)}
  .leaflet-bottom{margin-bottom:${holgura}px}
  .leaflet-control-attribution{background:rgba(255,255,255,.85)!important;color:#16202B!important;font-size:10px;border-radius:8px 0 0 0;padding:1px 6px}
  .leaflet-control-attribution a{color:#16202B!important}
  .pa{box-sizing:border-box;width:16px;height:16px;border-radius:50%;background:#fff;border:4px solid var(--c);box-shadow:0 1px 4px rgba(22,32,43,.4)}
  .pa.sel{width:28px;height:28px;border-width:7px;box-shadow:0 0 0 3px #fff,0 3px 10px rgba(22,32,43,.5)}
  .yo{box-sizing:border-box;width:20px;height:20px;border-radius:50%;background:#6B5BF2;border:3px solid #fff;box-shadow:0 0 0 9px rgba(211,204,255,.6),0 1px 5px rgba(22,32,43,.4)}
</style></head>
<body><div id="m"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js"></script>
<script>
(function () {
  function post(o) { if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(o)); }
  var map = L.map('m', { zoomControl: false${opciones} }).setView([${centro.lat}, ${centro.lng}], ${zoom});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© OpenStreetMap'
  }).addTo(map);
  map.attributionControl.setPrefix(false);
  var capa = L.layerGroup().addTo(map), lineas = L.layerGroup().addTo(map), yo = null;
  function icono(sel) {
    var t = sel ? 28 : 16;
    return function (c) { return L.divIcon({ className: '', html: '<div class="pa' + (sel ? ' sel' : '') + '" style="--c:' + c + '"></div>', iconSize: [t, t], iconAnchor: [t / 2, t / 2] }); };
  }
  window.RV = {
    set: function (d) {
      capa.clearLayers(); lineas.clearLayers();
      if (d.linea && d.linea.puntos.length > 1) {
        L.polyline(d.linea.puntos, { color: '#FFFFFF', weight: 10, opacity: 0.95, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(lineas);
        L.polyline(d.linea.puntos, { color: d.linea.color, weight: 5, opacity: 1, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(lineas);
      }
      (d.paradas || []).forEach(function (p) {
        var sel = p.id === d.seleccion;
        var m = L.marker([p.lat, p.lng], { icon: icono(sel)(p.color), zIndexOffset: sel ? 1000 : 0, keyboard: false }).addTo(capa);
        m.on('click', function (e) { L.DomEvent.stopPropagation(e); post({ t: 'parada', id: p.id }); });
      });
      if (yo) { map.removeLayer(yo); yo = null; }
      if (d.yo) {
        yo = L.marker([d.yo.lat, d.yo.lng], { icon: L.divIcon({ className: '', html: '<div class="yo"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }), interactive: false, zIndexOffset: 2000 }).addTo(map);
      }
    },
    foco: function (lat, lng, z) { map.setView([lat, lng], z, { animate: true }); },
    ajustar: function (puntos) { map.fitBounds(puntos, { padding: [28, 28], animate: false }); }
  };
  map.on('click', function () { post({ t: 'vacio' }); });
  post({ t: 'listo' });
})();
</script></body></html>`;
}

export default function MapaOSM({ holgura = 0, centro, zoom = 15, yo, paradas = [], seleccion = null, linea = null, interactivo = true, ajustar = false, foco = null, onSeleccionar, onVacio, style }) {
  const ref = useRef(null);
  const [listo, setListo] = useState(false);
  const [falla, setFalla] = useState(false);
  const [intento, setIntento] = useState(0);

  // El HTML solo se arma una vez (centro inicial); luego todo viaja por mensajes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const html = useMemo(() => construirHtml({ interactivo, centro, zoom, holgura }), [interactivo, intento]);
  const datos = useMemo(() => JSON.stringify({ yo, paradas, seleccion, linea }), [yo, paradas, seleccion, linea]);
  const ejecutar = (js) => ref.current && ref.current.injectJavaScript(`try{${js}}catch(e){};true;`);

  useEffect(() => { if (listo) ejecutar(`window.RV.set(${datos});`); }, [listo, datos]);
  useEffect(() => {
    if (listo && ajustar && linea && linea.puntos.length > 1) ejecutar(`window.RV.ajustar(${JSON.stringify(linea.puntos)});`);
  }, [listo, ajustar, linea]);
  useEffect(() => { if (listo && foco) ejecutar(`window.RV.foco(${foco.lat},${foco.lng},${foco.zoom || 16});`); }, [listo, foco]);

  const alMensaje = (e) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m.t === 'listo') setListo(true);
      else if (m.t === 'parada' && onSeleccionar) onSeleccionar(m.id);
      else if (m.t === 'vacio' && onVacio) onVacio();
    } catch {}
  };

  const reintentar = () => { setFalla(false); setListo(false); setIntento((n) => n + 1); };

  return (
    <View style={[{ backgroundColor: '#EDEAE4', overflow: 'hidden' }, style]}>
      <WebView
        key={intento}
        ref={ref}
        source={{ html, baseUrl: 'https://rutaviva.local/' }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        onMessage={alMensaje}
        onError={() => setFalla(true)}
        onHttpError={() => setFalla(true)}
        style={{ flex: 1, backgroundColor: '#EDEAE4' }}
      />
      {falla ? (
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#EDEAE4', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}>
          <Text style={{ fontFamily: fuente.medio, fontSize: 15, lineHeight: 21, color: color.error, textAlign: 'center' }}>
            No se pudo cargar el mapa. Revisa tu conexión a internet.
          </Text>
          <Pressable onPress={reintentar} accessibilityRole="button" style={{ minHeight: 44, paddingHorizontal: 20, justifyContent: 'center', borderRadius: radio.pildora, backgroundColor: color.superficie }}>
            <Text style={{ fontFamily: fuente.semi, fontSize: 15, color: color.tinta }}>Reintentar</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
