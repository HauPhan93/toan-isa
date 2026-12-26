/* Toán ISA service worker: offline cache. Bump VERSION whenever app files change. */
const VERSION = 'toanisa-v127';
const CORE = [
  './', './index.html', './css/app.css', './manifest.webmanifest',
  './js/util.js', './js/things.js', './js/visuals.js', './js/scratch.js', './js/hand-cnn.js', './js/hand.js', './js/isa-voice.js', './js/core.js',
  './js/content/lop1.js', './js/content/lop2.js', './js/content/lop3.js', './js/content/lop4.js', './js/content/lop5.js', './js/content/dethi.js', './js/content/dethi-lop1.js',
  './js/story.js', './js/dangtoan.js', './js/battlefx.js', './js/roi3d.js', './js/islands.js', './js/adventure.js', './js/notebook.js', './js/duel.js', './js/isa3d.js', './js/content/lichsu.js', './js/content/dangtoan.js', './js/content/dangtoan-lop1.js', './js/content/dangtoan-lop2.js', './js/content/dangtoan-lop3.js', './js/content/dangtoan-lop4.js', './js/content/dangtoan-lop5.js',
  './js/content/nangcao.js', './js/content/nangcao-lop1.js', './js/content/nangcao-lop2.js', './js/content/nangcao-lop3.js', './js/content/nangcao-lop4.js', './js/content/nangcao-lop5.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];
// The whole app or nothing: if one file cannot be fetched, the old version stays and this one is tried again later.
const ICON = /icons\//;
self.addEventListener('install', e => {
  const get = (c, u) => c.add(new Request(u, { cache: 'no-cache' }));
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => (ICON.test(u) ? get(c, u).catch(() => null) : get(c, u))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// The app's own files come from the cache of this version, so it opens at once, on any network, and never mixes two versions
// (user, 2026-12-25: white screen on the iPad). A new version arrives with a new sw.js. While developing: network first.
const DEV = /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname) && !/prod/.test(self.location.search);   // sw.js?prod: try the real way on this computer
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === self.location.origin;
  const keep = res => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, copy)).catch(() => null)); } return res; };
  const net = () => fetch(same ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : e.request).then(keep);
  const mine = () => caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: same }));
  if (same && DEV) { e.respondWith(net().catch(() => mine().then(r => r || Response.error()))); return; }
  e.respondWith(mine().then(r => r || net().catch(() => (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
