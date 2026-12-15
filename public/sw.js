// Eski Seyrüsefer sürümünün (ve OneSignal'ın) service worker'ını temizler.
// Tarayıcı bu dosyanın değiştiğini görünce hemen kurar; tüm eski önbellekleri siler,
// açık sekmeleri/PWA pencerelerini yakalar, kendini kaldırır ve pencereleri tazeler.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const anahtarlar = await caches.keys();
        await Promise.all(anahtarlar.map((k) => caches.delete(k)));
      } catch {
        // Önbellek silinemezse de devam et
      }

      // Kaldırmadan ÖNCE açık tüm pencereleri yakala (includeUncontrolled şart)
      let sekmeler = [];
      try {
        await self.clients.claim();
        sekmeler = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      } catch {
        sekmeler = [];
      }

      try {
        await self.registration.unregister();
      } catch {
        // Zaten kaldırılmış olabilir
      }

      const yeniYollar = [
        "/",
        "/giris",
        "/bilgilerim",
        "/dogrula",
        "/danisman",
        "/admin",
        "/kuran-ajandam",
        "/sifremi-unuttum",
        "/gizlilik",
        "/kullanim-kosullari",
      ];

      await Promise.all(
        sekmeler.map((s) => {
          try {
            const u = new URL(s.url);
            const hedef = yeniYollar.includes(u.pathname) ? s.url : `${u.origin}/`;
            return s.navigate(hedef).catch(() => {});
          } catch {
            return Promise.resolve();
          }
        })
      );
    })()
  );
});
