// Generador PF semanal: archivos de la app sin internet + recibir el Excel compartido (Android)
const C = 'pf-app-v2', ARCH = ['./', 'index.html', 'plantilla.html', 'acceso.html', 'xlsx.full.min.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'inter.woff2', 'jbm.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(ARCH)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pf-app-') && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.pathname.endsWith('/recibir')) {
    e.respondWith((async () => {
      const fd = await e.request.formData(), f = fd.get('excel');
      if (f) { const c = await caches.open('pf-compartido'); await c.put('archivo', new Response(f, {headers: {'X-Nombre': encodeURIComponent(f.name || 'IP.xlsm')}})); }
      return Response.redirect('./?compartido=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // primero internet (para tener siempre la última versión), si no hay, la copia guardada
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
