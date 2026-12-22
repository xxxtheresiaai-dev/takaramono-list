const CACHE = "takaramono-pages-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./east123.svg",
  "./east456.svg",
  "./manifest.webmanifest",
  "./icon192.png",
  "./icon512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("takaramono-pages-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (
    event.request.method !== "GET" ||
    !event.request.url.startsWith(self.registration.scope)
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        return (
          (await cache.match(event.request)) ||
          (event.request.mode === "navigate"
            ? await cache.match("./index.html")
            : Response.error())
        );
      }),
  );
});
