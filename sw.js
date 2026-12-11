// =============================================================================
// Educação SP • CSI Torneio — Service Worker (Suporte Offline / PWA)
// Salve este arquivo na raiz pública (mesma pasta de index.html e app.js).
// =============================================================================

const CACHE_VERSION = "csi-torneio-offline-v181";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const CORE_ASSETS = [
  "/",
  "/index.html",
  "/conta.html",
  "/privacidade.html",
  "/qrcode.min.js",
  "/jsQR.min.js",
  "/app.js?v=181",
  "/app.js",
  "/style.css?v=181",
  "/style.css",
  "/manifest.json",
  "/icons/favicon-64.png?v=181",
  "/icons/icon-192.png?v=181",
  "/icons/icon-512.png?v=181",
  "/icons/icon-1024.png?v=181"
];

const OPTIONAL_CDN_ASSETS = [
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"
];

const OFFLINE_FALLBACK_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Educação SP • CSI Torneio (Modo Offline)</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #020817;
      color: #f8fafc;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 20px;
      text-align: center;
    }
    .offline-card {
      max-width: 480px;
      width: 100%;
      background: rgba(11, 27, 59, 0.94);
      border: 1.5px solid rgba(56, 189, 248, 0.45);
      border-radius: 20px;
      padding: 28px 22px;
      box-shadow: 0 20px 50px rgba(2, 6, 23, 0.85);
    }
    h1 {
      font-size: 1.35rem;
      margin: 0 0 10px 0;
      color: #facc15;
    }
    p {
      font-size: 0.92rem;
      line-height: 1.5;
      color: #cbd5e1;
      margin: 0 0 18px 0;
    }
    .btn-row {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    button {
      border: none;
      border-radius: 10px;
      padding: 12px 16px;
      font-weight: 900;
      font-size: 0.92rem;
      cursor: pointer;
    }
    .btn-offline {
      background: linear-gradient(135deg, #10b981, #059669);
      color: #020817;
    }
    .btn-retry {
      background: linear-gradient(135deg, #0ea5e9, #2563eb);
      color: #ffffff;
    }
  </style>
</head>
<body>
  <div class="offline-card">
    <h1>🤖 CSI Torneio — Modo Offline</h1>
    <p>Você está sem conexão com a internet no momento. O cache completo ainda está sendo sincronizado ou foi limpo pelo navegador.</p>
    <div class="btn-row">
      <button type="button" class="btn-offline" onclick="window.location.href='/salas/salas-offiline'">🎯 Abrir Salas Offline</button>
      <button type="button" class="btn-retry" onclick="window.location.reload()">🔄 Tentar novamente</button>
    </div>
  </div>
</body>
</html>`;

async function cacheAssetSafely(cache, url, useReload = false) {
  try {
    const req = useReload ? new Request(url, { cache: "reload" }) : new Request(url);
    const res = await fetch(req);
    if (res && (res.ok || res.type === "opaque")) {
      await cache.put(url, res.clone());
    }
  } catch (e) {}
}

async function precacheShellAssets() {
  const cache = await caches.open(SHELL_CACHE);
  const coreJobs = CORE_ASSETS.map(url => {
    const useReload = url === "/index.html" || url === "/" || url.startsWith("/app.js") || url.indexOf("/icons/") !== -1;
    return cacheAssetSafely(cache, url, useReload);
  });
  const cdnJobs = OPTIONAL_CDN_ASSETS.map(url => cacheAssetSafely(cache, url, false));
  await Promise.allSettled([...coreJobs, ...cdnJobs]);
}

function fetchWithTimeout(request, timeoutMs = 4500) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  let timerId = null;

  const fetchPromise = controller
    ? fetch(request, { signal: controller.signal })
    : fetch(request);

  if (!controller) return fetchPromise;

  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      try { controller.abort(); } catch (e) {}
      reject(new Error("network_timeout"));
    }, timeoutMs);
  });

  return Promise.race([fetchPromise, timeoutPromise]).finally(() => {
    if (timerId) clearTimeout(timerId);
  });
}

function isSupabaseApiRequest(url) {
  if (url.hostname.endsWith(".supabase.co")) return true;
  if (url.pathname.startsWith("/rest/v1/")) return true;
  if (url.pathname.startsWith("/auth/v1/")) return true;
  if (url.pathname.startsWith("/realtime/v1/")) return true;
  return false;
}

function offlineJsonResponse(reason = "offline") {
  return new Response(
    JSON.stringify({ ok: false, offline: true, error: reason }),
    {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "Content-Type": "application/json; charset=utf-8" }
    }
  );
}

async function matchCachedAsset(request) {
  const exact = await caches.match(request);
  if (exact) return exact;
  return caches.match(request, { ignoreSearch: true });
}

async function handleNavigationRequest(request) {
  let pathname = "/";
  try {
    pathname = new URL(request.url).pathname || "/";
  } catch (e) {}

  const isStandaloneContaPage = pathname === "/conta.html" || pathname === "/conta";
  const isStandalonePrivacyPage = pathname === "/privacidade.html" || pathname === "/privacidade";
  const standaloneCacheKey = isStandaloneContaPage
    ? "/conta.html"
    : (isStandalonePrivacyPage ? "/privacidade.html" : "");

  try {
    const navReq = new Request(request.url, { cache: "no-cache", credentials: "same-origin" });
    const networkRes = await fetchWithTimeout(navReq, 4500);
    if (networkRes && networkRes.ok) {
      if (standaloneCacheKey) {
        const runtimeCache = await caches.open(RUNTIME_CACHE);
        runtimeCache.put(standaloneCacheKey, networkRes.clone()).catch(() => {});
      } else {
        const shellCache = await caches.open(SHELL_CACHE);
        shellCache.put("/index.html", networkRes.clone()).catch(() => {});
      }
      return networkRes;
    }
    const cachedOnBadStatus = standaloneCacheKey
      ? await caches.match(standaloneCacheKey)
      : ((await caches.match("/index.html")) || (await caches.match("/")));
    return cachedOnBadStatus || networkRes;
  } catch (e) {
    const cachedHtml = standaloneCacheKey
      ? await caches.match(standaloneCacheKey)
      : ((await caches.match("/index.html")) || (await caches.match("/")));
    if (cachedHtml) return cachedHtml;
    return new Response(OFFLINE_FALLBACK_HTML, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
}

async function handleSameOriginCodeAsset(request, url) {
  const targetCacheName = CORE_ASSETS.includes(url.pathname) || CORE_ASSETS.includes(`${url.pathname}${url.search}`)
    ? SHELL_CACHE
    : RUNTIME_CACHE;

  try {
    const navReq = new Request(request.url, { cache: "no-cache", credentials: "same-origin" });
    const networkRes = await fetchWithTimeout(navReq, 4500);
    if (networkRes && networkRes.ok) {
      const cache = await caches.open(targetCacheName);
      cache.put(request, networkRes.clone()).catch(() => {});
      if (url.pathname === "/app.js") {
        cache.put("/app.js", networkRes.clone()).catch(() => {});
      }
      return networkRes;
    }
    const cached = await matchCachedAsset(request);
    if (cached) return cached;
    if (url.pathname === "/style.css") {
      return new Response("/* CSI Torneio style fallback */", {
        status: 200,
        headers: { "Content-Type": "text/css; charset=utf-8" }
      });
    }
    return networkRes;
  } catch (e) {
    const cached = await matchCachedAsset(request);
    if (cached) return cached;
    if (url.pathname === "/style.css") {
      return new Response("/* CSI Torneio style offline fallback */", {
        status: 200,
        headers: { "Content-Type": "text/css; charset=utf-8" }
      });
    }
    if (url.pathname === "/manifest.json") {
      return new Response(
        JSON.stringify({
          name: "Tocaia Morfológico & Matemático",
          short_name: "Tocaia",
          start_url: "/",
          display: "standalone",
          background_color: "#020817",
          theme_color: "#020817",
          icons: [
            { src: "/icons/favicon-64.png?v=181", sizes: "64x64", type: "image/png", purpose: "any" },
            { src: "/icons/icon-192.png?v=181", sizes: "192x192", type: "image/png", purpose: "any maskable" },
            { src: "/icons/icon-512.png?v=181", sizes: "512x512", type: "image/png", purpose: "any maskable" },
            { src: "/icons/icon-1024.png?v=181", sizes: "1024x1024", type: "image/png", purpose: "any" }
          ]
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

async function handleMediaAsset(request) {
  const runtime = await caches.open(RUNTIME_CACHE);
  const cached = await matchCachedAsset(request);

  const networkUpdate = fetch(request)
    .then(res => {
      if (res && (res.ok || res.type === "opaque")) {
        runtime.put(request, res.clone()).catch(() => {});
      }
      return res;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }

  const fresh = await networkUpdate;
  if (fresh) return fresh;
  return new Response(null, { status: 204 });
}

async function handleExternalCdnScript(request) {
  const cached = await matchCachedAsset(request);
  if (cached) return cached;

  try {
    const navReq = new Request(request.url, { cache: "no-cache", credentials: "same-origin" });
    const networkRes = await fetchWithTimeout(navReq, 4500);
    if (networkRes && (networkRes.ok || networkRes.type === "opaque")) {
      const runtime = await caches.open(RUNTIME_CACHE);
      runtime.put(request, networkRes.clone()).catch(() => {});
      return networkRes;
    }
    return networkRes;
  } catch (e) {
    return new Response(
      "/* CSI Torneio offline SDK stub */\nwindow.__csiSupabaseSdkOffline = true;",
      {
        status: 200,
        headers: { "Content-Type": "application/javascript; charset=utf-8" }
      }
    );
  }
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(precacheShellAssets());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  const msgType = event?.data?.type;
  if (msgType === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  if (msgType === "CACHE_APP_SHELL") {
    event.waitUntil(precacheShellAssets());
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return;
  }

  // Nunca interceptar requisições externas, proxy /api-sb/ nem métodos POST/PUT/PATCH/DELETE
  if (url.origin !== self.location.origin || request.method !== "GET" || url.pathname.startsWith("/api-sb/")) {
    return;
  }

  const acceptHeader = request.headers.get("accept") || "";
  if (request.mode === "navigate" || acceptHeader.includes("text/html")) {
    event.respondWith(handleNavigationRequest(request));
    return;
  }

  if (url.origin === self.location.origin) {
    const isCodeOrManifest =
      url.pathname.endsWith(".js") ||
      url.pathname.endsWith(".css") ||
      url.pathname.endsWith(".json");

    if (isCodeOrManifest) {
      event.respondWith(handleSameOriginCodeAsset(request, url));
      return;
    }

    event.respondWith(handleMediaAsset(request));
    return;
  }

  if (
    url.hostname === "cdn.jsdelivr.net" ||
    url.href.includes("@supabase/supabase-js")
  ) {
    event.respondWith(handleExternalCdnScript(request));
    return;
  }

  event.respondWith(
    fetchWithTimeout(request, 4500).catch(async () => {
      const cached = await matchCachedAsset(request);
      return cached || new Response(null, { status: 204 });
    })
  );
});

