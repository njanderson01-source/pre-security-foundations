const CACHE_NAME = 'presec-v1';
const ASSETS = [
  './',
  './index.html',
  './css/main.css',
  './js/curriculum.js',
  './js/app.js',
  './js/terminal.js',
  './js/networking.js',
  './js/webtools.js',
  './js/computer-fundamentals.js',
  './js/windows.js',
  './js/attacks.js',
  './manifest.json'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(res => res || fetch(e.request).catch(() => caches.match('./index.html'))));
});
