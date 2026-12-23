/*
 * ASCEND service worker
 * HTML: network-first. Stable PWA metadata: network-first.
 * Static assets: stale-while-revalidate. API/auth: network only.
 */
const CACHE_VERSION = "ascend-v9";
const SHELL_CACHE = CACHE_VERSION + "-shell";
const ASSET_CACHE = CACHE_VERSION + "-assets";

function isDynamic(url) {
  return (
    url.origin !== self.location.origin ||
    url.pathname === "/api" ||
    url.pathname.startsWith("/api/")
  );
}

async function cacheResponse(cacheName, request, response) {
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  } catch {
    // Storage failure must not turn a successful fetch into an error.
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      cache.addAll(["/", "/index.html"])
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) =>
            /^ascend-v\d+-(shell|assets)$/.test(key) &&
            key !== SHELL_CACHE &&
            key !== ASSET_CACHE
          )
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (!["http:", "https:"].includes(url.protocol)) return;
  if (isDynamic(url)) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then(async (res) => {
          const type = res.headers.get("content-type") || "";
          if (res.ok && type.includes("text/html")) {
            await cacheResponse(SHELL_CACHE, "/", res);
          }
          return res;
        })
        .catch(async () =>
          (await caches.match("/")) ||
          (await caches.match("/index.html")) ||
          Response.error()
        )
    );
    return;
  }

  const isManifest = url.pathname === "/manifest.json";
  const isIcon =
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/ascend-icon.png";

  if (isManifest || isIcon) {
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then(async (res) => {
          const type = res.headers.get("content-type") || "";
          const valid = res.ok && (
            isManifest
              ? type.toLowerCase().includes("json")
              : type.toLowerCase().startsWith("image/")
          );
          if (valid) {
            await cacheResponse(ASSET_CACHE, req, res);
            return res;
          }
          return (await caches.match(req)) || res;
        })
        .catch(async () => (await caches.match(req)) || Response.error())
    );
    return;
  }

  const staticAsset = url.pathname.startsWith("/static/") ||
    (url.pathname.startsWith("/anatomy/") && /\.(meshpack|png|jpe?g|json|txt)$/i.test(url.pathname)) ||
    ["script", "style", "image", "font", "audio", "video", "worker"]
      .includes(req.destination);

  if (!staticAsset) return;

  const cached = caches.match(req);
  const network = fetch(req)
    .then(async (res) => {
      const type = res.headers.get("content-type") || "";
      if (
        res.status === 200 &&
        res.type === "basic" &&
        !type.toLowerCase().includes("text/html")
      ) {
        await cacheResponse(ASSET_CACHE, req, res);
      }
      return res;
    })
    .catch(async () => (await cached) || Response.error());

  event.waitUntil(network.then(() => undefined).catch(() => {}));
  event.respondWith(cached.then((hit) => hit || network));
});
