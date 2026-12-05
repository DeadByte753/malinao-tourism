// Service worker: keeps the site working offline.
// Bump CACHE_NAME whenever you change a cached file so visitors get the new version.
// When style.css or script.js change, also bump their ?v= here and in index.html,
// so an older service worker cannot answer with its stale copy.
const CACHE_NAME = "malinao-tourism-v3";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=3",
  "./script.js?v=3",
  "./manifest.json",
  "./fonts/atkinson-hyperlegible-next-latin.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// Cached if present; a missing file here does not stop installation.
const OPTIONAL_ASSETS = ["./icons/malinao-logo.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      await Promise.all(OPTIONAL_ASSETS.map((url) => cache.add(url).catch(() => undefined)));
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function saveToCache(request, response) {
  if (response && response.ok) {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  // Pages: try the network first so updates show, fall back to the cache offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => saveToCache(request, response))
        .catch(async () => (await caches.match(request)) || caches.match("./index.html"))
    );
    return;
  }

  // Everything else: answer from the cache, refresh it in the background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => saveToCache(request, response))
        .catch(() => cached);
      return cached || network;
    })
  );
});
