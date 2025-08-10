// Service Worker para PWA com estratégias de cache específicas
const CACHE_VERSION = 'v1.0.0';
const APP_CODE_CACHE = 'app-code-v1';
const IMAGES_CACHE = 'images-30d-v1';
const GFONTS_STYLES_CACHE = 'gfonts-styles-v1';
const GFONTS_FILES_CACHE = 'gfonts-files-v1';
const LOCAL_FONTS_CACHE = 'local-fonts-v1';

// URLs que sempre devem ir para o cache
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest'
];

// Instalar Service Worker
self.addEventListener('install', (event) => {
  console.log('[SW] Install');
  event.waitUntil(
    caches.open(APP_CODE_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// Ativar Service Worker
self.addEventListener('activate', (event) => {
  console.log('[SW] Activate');
  event.waitUntil(
    Promise.all([
      // Limpar caches antigos
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName.includes('v1') && 
                ![APP_CODE_CACHE, IMAGES_CACHE, GFONTS_STYLES_CACHE, GFONTS_FILES_CACHE, LOCAL_FONTS_CACHE].includes(cacheName)) {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      // Assumir controle de todas as páginas
      self.clients.claim()
    ])
  );
});

// Estratégias de cache
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignorar requisições não HTTP
  if (!request.url.startsWith('http')) return;

  // 1) HTML, CSS, JS, JSON -> NetworkFirst
  if (
    request.destination === 'document' ||
    request.destination === 'script' ||
    request.destination === 'style' ||
    request.url.endsWith('.json')
  ) {
    event.respondWith(networkFirst(request, APP_CODE_CACHE));
    return;
  }

  // 2) Imagens -> CacheFirst (30 dias)
  if (request.destination === 'image') {
    event.respondWith(cacheFirst(request, IMAGES_CACHE, 30 * 24 * 60 * 60 * 1000)); // 30 dias
    return;
  }

  // 3) Google Fonts stylesheets -> StaleWhileRevalidate
  if (url.hostname === 'fonts.googleapis.com') {
    event.respondWith(staleWhileRevalidate(request, GFONTS_STYLES_CACHE));
    return;
  }

  // 4) Google Fonts files -> CacheFirst (1 ano)
  if (url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(request, GFONTS_FILES_CACHE, 365 * 24 * 60 * 60 * 1000)); // 1 ano
    return;
  }

  // 5) Fontes locais -> CacheFirst (1 ano)
  if (/\.(woff2?|ttf|otf)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request, LOCAL_FONTS_CACHE, 365 * 24 * 60 * 60 * 1000)); // 1 ano
    return;
  }

  // SPA fallback para navegação
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => {
        return caches.match('/index.html');
      })
    );
    return;
  }
});

// NetworkFirst: Tenta rede primeiro, fallback para cache
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  
  try {
    // Tentar rede com timeout
    const networkResponse = await Promise.race([
      fetch(request),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Network timeout')), 5000)
      )
    ]);
    
    if (networkResponse.ok) {
      // Salvar no cache se a resposta for válida
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
  } catch (error) {
    console.log('[SW] Network failed, trying cache:', error);
  }
  
  // Fallback para cache
  const cachedResponse = await cache.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  // Se não há cache, tentar rede sem timeout
  return fetch(request);
}

// CacheFirst: Cache primeiro, rede se não houver
async function cacheFirst(request, cacheName, maxAge) {
  const cache = await caches.open(cacheName);
  const cachedResponse = await cache.match(request);
  
  if (cachedResponse) {
    // Verificar se não expirou
    const cachedDate = new Date(cachedResponse.headers.get('sw-cache-date') || cachedResponse.headers.get('date'));
    const now = new Date();
    
    if (now - cachedDate < maxAge) {
      return cachedResponse;
    }
  }
  
  // Buscar da rede
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      // Adicionar timestamp no header antes de cachear
      const responseToCache = new Response(networkResponse.body, {
        status: networkResponse.status,
        statusText: networkResponse.statusText,
        headers: {
          ...networkResponse.headers,
          'sw-cache-date': new Date().toISOString()
        }
      });
      
      cache.put(request, responseToCache.clone());
      return responseToCache;
    }
  } catch (error) {
    console.log('[SW] Network failed for cache-first:', error);
  }
  
  // Fallback para cache expirado se disponível
  return cachedResponse || fetch(request);
}

// StaleWhileRevalidate: Retorna cache e atualiza em background
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cachedResponse = await cache.match(request);
  
  // Atualizar em background
  const fetchPromise = fetch(request)
    .then((networkResponse) => {
      if (networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    })
    .catch(() => {});
  
  // Retornar cache se disponível, senão aguardar rede
  return cachedResponse || fetchPromise;
}

// Escutar mensagens para skip waiting
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});