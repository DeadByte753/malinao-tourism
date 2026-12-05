// Service worker: keeps the site working offline.
// Bump CACHE_NAME whenever you change a cached file so visitors get the new version.
// When style.css or script.js change, also bump their ?v= here and in index.html,
// so an older service worker cannot answer with its stale copy.
const CACHE_NAME = "malinao-tourism-v13";

// Spot photos live in their own cache so version bumps don't throw them
// away. The page sends the current photo list; anything not on it is removed.
const PHOTO_CACHE = "malinao-photos";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=13",
  "./script.js?v=13",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// Cached if present; a missing file here does not stop installation.
const OPTIONAL_ASSETS = [
  "./icons/malinao-logo.webp",
  "./data/spots.json",
  "./data/events.json",
  "./data/history.json"
];

// The content files the Tourism Office edits. They live in their own cache
// so a version bump never throws away the last good copy.
const DATA_CACHE = "malinao-data";
const isDataFile = (url) => /\/data\/(spots|events|history)\.json$/.test(url.pathname);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      const dataCache = await caches.open(DATA_CACHE);
      await Promise.all(
        OPTIONAL_ASSETS.map(async (url) => {
          if (!isDataFile(new URL(url, self.location.href))) return cache.add(url).catch(() => undefined);
          const response = await fetch(url, { cache: "no-cache" }).catch(() => null);
          if (await isUsableData(response)) await dataCache.put(url, response);
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(
        keys.filter((key) => ![CACHE_NAME, PHOTO_CACHE, DATA_CACHE].includes(key)).map((key) => caches.delete(key))
      ))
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

// A data file is worth keeping only if it reads as a JSON list: a file
// saved with a typo must not replace the copy that worked.
async function isUsableData(response) {
  if (!response || !response.ok) return false;
  try {
    return Array.isArray(await response.clone().json());
  } catch {
    return false;
  }
}

// Data files: the network first, so an update shows on the next visit;
// the saved copy when offline, or when the new file is missing or broken.
async function answerDataFile(request) {
  const cache = await caches.open(DATA_CACHE);
  const saved = await cache.match(request, { ignoreSearch: true });
  try {
    const response = await fetch(request, { cache: "no-cache" });
    if (await isUsableData(response)) {
      await cache.put(request, response.clone());
      return response;
    }
    return saved || response;
  } catch {
    return saved || Response.error();
  }
}

function isPhoto(url) {
  return url.pathname.includes("/images/");
}

// The page lists every spot photo after it loads: save the new ones,
// drop the ones no longer listed. Photos are also saved as they are
// viewed, by the fetch handler below.
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type !== "cache-photos" || !Array.isArray(data.urls)) return;

  const ownPhotos = (list) => list
    .map((url) => new URL(url, self.location.href))
    .filter((url) => url.origin === self.location.origin && isPhoto(url))
    .map((url) => url.href);
  // "urls" are fetched now; "keep" (every size still listed) is spared
  // from the clean-up.
  const urls = ownPhotos(data.urls);
  const wanted = new Set([...urls, ...ownPhotos(Array.isArray(data.keep) ? data.keep : [])]);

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

  const url = new URL(request.url);
  if (isDataFile(url)) {
    event.respondWith(answerDataFile(request));
    return;
  }

  // Everything else, photos included: answer from the cache, refresh it in
  // the background.
  const cacheName = isPhoto(url) ? PHOTO_CACHE : CACHE_NAME;
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => saveToCache(request, response, cacheName))
        .catch(() => cached);
      return cached || network;
    })
  );
});
