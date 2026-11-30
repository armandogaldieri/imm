const CACHE = 'imm-1fc37245c019';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const XLSX = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(async c => { await c.addAll(SHELL); await c.add(XLSX).catch(() => {}); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('imm-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.href === XLSX) { e.respondWith(caches.match(XLSX).then(r => r || fetch(e.request))); return; }
  if (u.origin !== location.origin) return;           // Google e altri: sempre dalla rete, mai in cache
  e.respondWith(fetch(e.request, { cache: 'no-cache' })   // prima la rete (aggiornamenti), poi la cache se sei offline
    .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});