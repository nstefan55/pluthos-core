// SPDX-License-Identifier: AGPL-3.0-only
// Service worker for the installed web app (the iPhone home-screen app among them). It is not
// served as-is: `scripts/build-sw.mjs` writes it to `dist/sw.js` after `expo export`, with VERSION
// and PRECACHE set from the exported files, so the dev server never registers one.
/* global VERSION, PRECACHE */

const PREFIX = "pluthos-shell-";
const CACHE = PREFIX + VERSION;

// The whole app shell of this version, fetched past the HTTP cache so an old index.html can't pair
// with new scripts.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" })))),
  );
});

// No skipWaiting: a new version takes over on the next launch, never under a running page.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  // The API has its own origin and is never cached here: sync owns offline data.
  if (new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    // Online, the page comes from the server, so a new deploy shows up; offline, this version's shell.
    event.respondWith(fetch(request).catch(() => caches.match("/", { cacheName: CACHE })));
    return;
  }
  // Exported files have content hashes in their names, so a cached copy is always the right one.
  event.respondWith(caches.match(request, { cacheName: CACHE, ignoreSearch: true }).then((hit) => hit ?? fetch(request)));
});
