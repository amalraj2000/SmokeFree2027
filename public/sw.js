/* SmokeFree 2027 service worker: serves the app instantly and offline. */
const CACHE = "smokefree-v1";
const PRECACHE = [
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
];

// Cache the page's JS/CSS first and the HTML last, so the cached shell is never half-updated.
async function cacheShell(response) {
  if (!response.ok) return;
  const cache = await caches.open(CACHE);
  const html = await response.clone().text();
  const assets = new Set(html.match(/\/_next\/static\/[^"'\\\s)<>]+\.(?:js|css|woff2)/g) || []);
  await Promise.all(
    [...assets].map(async (url) => {
      if (!(await cache.match(url))) await cache.add(url);
    })
  );
  await cache.put("/", response);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(PRECACHE);
      await cacheShell(await fetch("/", { cache: "reload" }));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // The app is a single page: answer from cache, then refresh it for next launch.
  if (request.mode === "navigate" && url.pathname === "/") {
    const network = fetch(request);
    const refresh = network.then((res) => cacheShell(res.clone())).catch(() => {});
    event.waitUntil(refresh);
    event.respondWith(caches.match("/").then((cached) => cached || network));
    return;
  }

  // Hashed build files never change, and icons rarely do: cache first.
  if (url.pathname.startsWith("/_next/static/") || PRECACHE.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
            }
            return res;
          })
      )
    );
  }
});
