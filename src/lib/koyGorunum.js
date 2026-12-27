// =============================================================
// KÖY GÖRÜNÜMÜ — 3B köy mü, resimli harita mı
// localStorage "seyrusefer_koy_gorunum":
//   "2b" / "3b"        öğrenci seçti
//   "oto2b:<zaman>"    cihaz 3B köyde yavaş kaldı (7 gün sonra yeniden denenir)
// =============================================================
const ANAHTAR = "seyrusefer_koy_gorunum";
const OLAY = "seyrusefer-koy-gorunum";
const BEKLEME_MS = 7 * 24 * 3600 * 1000;

let oturum = null; // depolama kapalıysa ya da cihaz 3B açamıyorsa yalnız bu oturum için

export function koyGorunumu() {
  if (oturum) return oturum;
  try {
    const v = localStorage.getItem(ANAHTAR);
    if (v === "2b") return "2b";
    if (v?.startsWith("oto2b:") && Date.now() - Number(v.slice(6)) < BEKLEME_MS) return "2b";
  } catch {
    // depolama kapalı
  }
  return "3b";
}

/** kaynak: "kullanici" düğme · "yavas" ölçüm · "yok" 3B açılamadı (saklanmaz) */
export function koyGorunumuAyarla(gorunum, kaynak = "kullanici") {
  oturum = kaynak === "yok" ? gorunum : null;
  try {
    if (kaynak === "kullanici") localStorage.setItem(ANAHTAR, gorunum);
    else if (kaynak === "yavas") localStorage.setItem(ANAHTAR, `oto2b:${Date.now()}`);
  } catch {
    oturum = gorunum;
  }
  window.dispatchEvent(new Event(OLAY));
}

export function koyGorunumuAbone(cb) {
  window.addEventListener(OLAY, cb);
  return () => window.removeEventListener(OLAY, cb);
}
