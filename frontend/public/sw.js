/* ==========================================================================
   روبان — سرویس‌ورکر PWA
   کش کردن پوسته‌ی اپ و صفحه‌های خودروها/رانندگان برای اجرای آفلاین دمو
   ========================================================================== */
const BASE = self.location.pathname.replace(/\/sw\.js$/, "");
const VERSION = "v3";
const CACHE = `roban-pwa-${VERSION}`;

const CORE = [
  `${BASE}/manager/`,
  `${BASE}/manager/vehicles/`,
  `${BASE}/manager/drivers/`,
  `${BASE}/manifest.webmanifest`,
  `${BASE}/icons/icon-192.png`,
  `${BASE}/icons/icon-512.png`,
  `${BASE}/icons/maskable-512.png`,
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(
      CORE.map(async (url) => {
        try {
          const res = await fetch(new Request(url, { cache: "reload" }));
          if (res && res.ok) await cache.put(url, res.clone());
        } catch {
          /* بعضی منابع ممکن است در زمان نصب در دسترس نباشند */
        }
      })
    );
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("roban-pwa-") && key !== CACHE)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(`${BASE}/`)) return;
  if (url.pathname.includes("/api/")) return;

  const isNavigation =
    req.mode === "navigate" ||
    (req.headers.get("accept") || "").includes("text/html");

  // ناوبری صفحه‌ها: اول شبکه (برای دریافت آخرین نسخه)، در نبود شبکه از کش
  if (isNavigation) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) await cache.put(req, fresh.clone());
        return fresh;
      } catch {
        const cached =
          (await cache.match(req, { ignoreSearch: true })) ||
          (await cache.match(`${BASE}/manager/`)) ||
          (await cache.match(`${BASE}/manager/vehicles/`)) ||
          (await cache.match(`${BASE}/manager/drivers/`));
        if (cached) return cached;
        return new Response(
          "<!doctype html><html lang='fa' dir='rtl'><meta charset='utf-8'><title>روبان</title><body style='background:#0b0b0d;color:#f6f1e8;font-family:sans-serif;padding:2rem;text-align:center'><h1>آفلاین هستید</h1><p>برای استفاده‌ی آفلاین، ابتدا صفحه‌های خودروها و رانندگان را باز کنید.</p></body></html>",
          { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
        );
      }
    })());
    return;
  }

  // فایل‌های استاتیک، فونت‌ها، آیکن‌ها و پاسخ‌های RSC: اول کش، سپس شبکه
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req);
    if (cached) return cached;
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) {
        const cacheable =
          url.pathname.includes("/_next/static/") ||
          url.pathname.startsWith(`${BASE}/icons/`) ||
          url.searchParams.has("_rsc") ||
          /\.(?:css|js|woff2?|png|jpg|jpeg|svg|webp|ico|txt)$/.test(url.pathname);
        if (cacheable) await cache.put(req, fresh.clone());
      }
      return fresh;
    } catch {
      return cached || Response.error();
    }
  })());
});
