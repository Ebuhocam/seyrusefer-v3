"use client";
import { useEffect } from "react";

// Eski Seyrüsefer sürümünden kalan Service Worker'ları (sw.js, OneSignalSDKWorker.js vb.),
// eski önbellekleri ve eski localStorage kaydını sessizce temizler.
// Yeni bildirim işçisine (firebase-messaging-sw.js) ve oturum çerezlerine dokunmaz.
export default function EskiSurumTemizle() {
  useEffect(() => {
    try {
      localStorage.removeItem("seyrusefer_uid");
    } catch {
      // Depolama kapalıysa sessizce geç
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((liste) => {
          for (const reg of liste) {
            const url = reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || "";
            if (!url.endsWith("/firebase-messaging-sw.js")) {
              reg.unregister().catch(() => {});
            }
          }
        })
        .catch(() => {});
    }

    if ("caches" in window) {
      caches
        .keys()
        .then((anahtarlar) =>
          Promise.all(
            anahtarlar
              .filter((k) => /^(seyrusefer|onesignal|workbox)/i.test(k))
              .map((k) => caches.delete(k))
          )
        )
        .catch(() => {});
    }
  }, []);

  return null;
}
