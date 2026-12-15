const CACHE_NAME = 'djws-flashback-v3';
const APP_FILES = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/Sem-titulo.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  // Nunca interceptar Supabase, CDN do supabase-js, YouTube ou qualquer origem externa.
  if (url.origin !== self.location.origin) return;

  // Nunca cachear áudio (mp3) para evitar reprodução presa em cache.
  if (url.pathname.toLowerCase().endsWith('.mp3')) return;

  // Navegação: network-first com fallback para o index em cache.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
        }
        return response;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // App shell (html/css/js/manifest): network-first para sempre pegar a versão nova.
  const appShellPaths = ['/index.html', '/style.css', '/script.js', '/manifest.json', '/'];
  const isAppShell = appShellPaths.some(path => url.pathname === path || url.pathname.endsWith(path));

  if (isAppShell) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

  // Demais assets same-origin (imagens): cache-first com atualização em background.
  event.respondWith(
    caches.match(request).then(cached => {
      const networkFetch = fetch(request).then(response => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);

      return cached || networkFetch;
    })
  );
});
