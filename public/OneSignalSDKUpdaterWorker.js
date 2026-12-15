// Eski Seyrüsefer sürümünün OneSignal güncelleyici worker'ını temizler.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const anahtarlar = await caches.keys();
        await Promise.all(anahtarlar.map((k) => caches.delete(k)));
      } catch {}
      try {
        await self.registration.unregister();
      } catch {}
    })()
  );
});
