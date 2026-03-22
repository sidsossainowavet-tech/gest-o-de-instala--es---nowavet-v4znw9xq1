const CACHE_NAME = 'nowavet-cache-v1'
const INITIAL_CACHED_RESOURCES = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.svg',
  '/icon-512.svg',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(INITIAL_CACHED_RESOURCES)
    }),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name)
          }
        }),
      )
    }),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return

  const url = new URL(event.request.url)
  // Only intercept requests for http/https to avoid issues with browser extensions
  if (!url.protocol.startsWith('http')) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clonedResponse = response.clone()
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, clonedResponse)
        })
        return response
      })
      .catch(async () => {
        const response = await caches.match(event.request)
        if (response) {
          return response
        }
        if (event.request.mode === 'navigate') {
          const indexResponse = await caches.match('/')
          if (indexResponse) return indexResponse
        }
        return new Response('Offline and not in cache', {
          status: 503,
          statusText: 'Service Unavailable',
        })
      }),
  )
})
