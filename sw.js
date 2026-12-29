// Keeps the app opening with no internet. It asks the network first, so a new version arrives by itself.
const CACHE = "praygang-1", FILES = ["./", "index.html", "style.css", "app.js", "times.js", "score.js", "art.js", "sync.js", "demo.js", "config.js", "baloo2.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("praygang-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request.url.split("?")[0], copy))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r ?? caches.match("./"))));
});
self.addEventListener("push", e => {
  let m = {}; try { m = e.data.json(); } catch { /* empty */ }
  e.waitUntil(self.registration.showNotification(m.title ?? "Salam from your gang", { body: m.body ?? "Time to pray.", icon: "icon-192.png", badge: "icon-192.png", tag: "salam", renotify: true, vibrate: [200, 100, 200], actions: [{ action: "yes", title: "Yes, I'm going" }, { action: "dismiss", title: "Dismiss" }] }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close(); if (e.action === "dismiss") return;
  const act = e.action === "yes" ? "going" : "open";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(all => { if (all[0]) { all[0].postMessage(act); return all[0].focus(); } return self.clients.openWindow("./?do=" + act); }));
});
