// Service worker: keeps the site working offline.
// Bump CACHE_NAME whenever you change a cached file so visitors get the new version.
// When style.css or script.js change, also bump their ?v= here and in index.html,
// so an older service worker cannot answer with its stale copy.
const CACHE_NAME = "malinao-tourism-v7";

// Spot photos live in their own cache so version bumps don't throw them
// away. The page sends the current photo list; anything not on it is removed.
const PHOTO_CACHE = "malinao-photos";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=7",
  "./script.js?v=7",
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
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME && key !== PHOTO_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function saveToCache(request, response, cacheName = CACHE_NAME) {
  if (response && response.ok) {
    const copy = response.clone();
    caches.open(cacheName).then((cache) => cache.put(request, copy));
  }
  return response;
}

function isPhoto(url) {
  return url.pathname.includes("/images/");
}

// The page lists every spot photo after it loads: save the new ones,
// drop the ones no longer listed.
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type !== "cache-photos" || !Array.isArray(data.urls)) return;

  const urls = data.urls
    .map((url) => new URL(url, self.location.href))
    .filter((url) => url.origin === self.location.origin && isPhoto(url))
    .map((url) => url.href);
  const wanted = new Set(urls);

  event.waitUntil(
    caches.open(PHOTO_CACHE).then(async (cache) => {
      const saved = await cache.keys();
      await Promise.all(saved.filter((request) => !wanted.has(request.url)).map((request) => cache.delete(request)));
      const savedUrls = new Set(saved.map((request) => request.url));
      await Promise.all(
        urls.filter((url) => !savedUrls.has(url)).map((url) => cache.add(url).catch(() => undefined))
      );
    })
  );
});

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

  // Everything else, photos included: answer from the cache, refresh it in
  // the background.
  const cacheName = isPhoto(new URL(request.url)) ? PHOTO_CACHE : CACHE_NAME;
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => saveToCache(request, response, cacheName))
        .catch(() => cached);
      return cached || network;
    })
  );
});
