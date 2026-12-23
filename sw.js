// Guarda la app en el móvil para que abra sin conexión. El modelo de IA tiene su propia caché.
// Al publicar cambios, sube el número de VERSION.
const VERSION = 'percha-app-3';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'css/estilos.css', 'fuentes/cormorant.woff2', 'fuentes/inter.woff2', 'data/etiquetas.json', 'data/entrenado.json', 'data/textos.json', 'data/fitcheck.json', 'data/fitcheck.bin', 'data/gustos.json', 'icons/icono.svg', 'icons/icono-180.png',
  ...['app', 'catalogo', 'clasificar', 'color', 'db', 'dibujos', 'fotos', 'guia', 'ia', 'idioma', 'ia-worker', 'outfits', 'red', 'vectores'].map((n) => `js/${n}.js`)];
self.addEventListener('install', (e) => e.waitUntil(
  caches.open(VERSION).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('percha-app-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.url.includes('/modelo/')) return; // la IA guarda su copia y no se repite en cada versión
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const hay = await c.match(e.request, { ignoreSearch: true });
    if (hay) return hay;
    const r = await fetch(e.request);
    if (r.ok && r.status === 200) c.put(e.request, r.clone()).catch(() => {});
    return r;
  }));
});
