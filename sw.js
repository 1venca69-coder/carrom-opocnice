const cachePrefix = `carrom-opocnice:${self.registration.scope}:`;
const cacheName = `${cachePrefix}v35`;
const assets = ["./carrom-avatar-2026-12-11.jpg", "./christmas-2026.css?v=puvodni-zelena", "./christmas-2026.js?v=nazev-klubu", "./fotogalerie/turnajove-poradi.jpg", "./fotogalerie/hra-u-dvou-desek.jpg", "./fotogalerie/skupinova-fotografie.jpg", "./fotogalerie/letohrad-2026-10-03-26.jpg", "./manifest.webmanifest", "./ikona-192.png", "./ikona-512.png",
  "./fotogalerie/letohrad-2026-10-03-04.jpg",
  "./fotogalerie/letohrad-2026-10-03-05.jpg",
  "./fotogalerie/letohrad-2026-10-03-07.jpg",
  "./fotogalerie/letohrad-2026-10-03-15.jpg",
  "./fotogalerie/letohrad-2026-10-03-18.jpg",
  "./fotogalerie/letohrad-2026-10-03-20.jpg",
  "./fotogalerie/letohrad-2026-10-03-21.jpg",
  "./fotogalerie/letohrad-2026-10-03-22.jpg",
  "./fotogalerie/letohrad-2026-10-03-24.jpg",
  "./fotogalerie/letohrad-2026-10-03-28.jpg",
  "./fotogalerie/letohrad-2026-10-03-31.jpg",
  "./fotogalerie/opoliga-2026-11-04-1.jpg",
  "./fotogalerie/opoliga-2026-11-04-2.jpg",
  "./fotogalerie/opoliga-2026-11-25-1.webp",
  "./fotogalerie/opoliga-2026-11-25-2.webp"];
const appFiles = ["./", "./index.html", "./CMV_Carrom_kartoteka.html", "./kronika.html", ...assets];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(appFiles.map(file => new Request(new URL(file, self.registration.scope), { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;

  if (request.mode === "navigate" || url.href === new URL("./index.html", self.registration.scope).href) {
    event.respondWith(fetch(request, { cache: "no-cache" }).catch(async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(request, { ignoreSearch: true })) || Response.error();
    }));
    return;
  }

  if (assets.some(file => url.href === new URL(file, self.registration.scope).href)) {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(request)) || Response.error();
    }));
  }
});
