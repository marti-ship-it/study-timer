/* ---------- Offline helper for the Pomodoro Study Timer ----------
   The service worker saves the app's files on your device. If you change
   index.html later, change CACHE_NAME below (v1 -> v2) so it refreshes. */
const CACHE_NAME = "pomodoro-study-timer-v1";

const FILES_TO_KEEP = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon.svg"
];

/* Install: save the files while there is a connection. */
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(FILES_TO_KEEP);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

/* Activate: remove old versions of the saved files. */
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name !== CACHE_NAME) return caches.delete(name);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

/* Fetch: use the saved copy first, so the app opens without internet. */
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; // Leave other sites alone.

  event.respondWith(
    caches.match(event.request).then(function (saved) {
      if (saved) return saved;

      // Not saved yet: fetch it, keep a copy, and return it.
      return fetch(event.request).then(function (response) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
        return response;
      }).catch(function () {
        // Offline and not cached: fall back to the app page.
        return caches.match("./index.html");
      });
    })
  );
});
