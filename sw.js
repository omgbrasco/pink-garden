const VER = "dumpling-v52";
const V = VER.replace("dumpling-v", "");
const PRECACHE = [
  "./",
  "./?v=" + V,
  "styles.css?v=" + V,
  "app.js?v=" + V,
  "kit.js?v=" + V,
  "letters.js?v=" + V,
  "assets/fonts/caveat.woff2",
  "assets/stamps.webp?v=" + V,
  "manifest.webmanifest?v=" + V,
  "assets/skin-blue.webp?v=" + V,
  "assets/dusk.webp?v=" + V,
  "assets/dusk-newyear.webp?v=" + V,
  "assets/dumpling-newyear.webp?v=" + V,
  "assets/dusk-xmas.webp?v=" + V,
  "assets/garden.webp?v=" + V,
  "assets/moon.webp?v=" + V,
  "assets/dumpling-avatar.webp?v=" + V,
  "assets/dumpling-icon.png?v=" + V,
  "assets/dumpling-xmas.webp?v=" + V,
  "assets/garden-xmas.webp?v=" + V,
  "assets/night-xmas.webp?v=" + V,
  "assets/snow-xmas.webp?v=" + V
];
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(VER).then(cache =>
      Promise.all(PRECACHE.map(url =>
        fetch(url, { cache: "reload" }).then(res => { if (res && res.ok) return cache.put(url, res); }).catch(() => {})
      ))
    ).then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const isImg = /\.(png|jpg|jpeg|webp|gif)$/i.test(url.pathname);
  if (isImg) {
    e.respondWith(
      caches.open(VER).then(cache =>
        cache.match(e.request).then(hit => {
          if (hit) return hit;
          return fetch(e.request).then(res => {
            if (res && res.ok) cache.put(e.request, res.clone());
            return res;
          });
        })
      )
    );
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: "no-store" })
      .then(res => {
        if (res && res.ok && e.request.method === "GET") {
          caches.open(VER).then(cache => cache.put(e.request, res.clone()));
        }
        return res;
      })
      // Home Screen icons keep the address they were added with (an old ?v=), so any page open falls back to the saved app.
      .catch(() => caches.match(e.request).then(hit => hit || (e.request.mode === "navigate" ? caches.match("./") : undefined)))
  );
});

// Notifications from Braedon's PC (Dumpling brain). Tap opens the app; the note itself is waiting in chat.
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Dumpling", {
    body: d.body || "", icon: "assets/dumpling-icon.png?v=" + V, badge: "assets/dumpling-icon.png?v=" + V, tag: d.tag || "dumpling-note"
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) { if ("focus" in c) return c.focus(); }
    return self.clients.openWindow("./");
  }));
});
