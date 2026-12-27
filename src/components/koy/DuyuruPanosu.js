"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

// =============================================================
// DUYURU PANOSU — köyün ahşap ilan tahtası. Oyunun güncelleme haberleri ile
// Hoca'nın yönetim panelinden yazdığı duyurular burada kâğıt kâğıt asılı durur.
// Öğrencinin gördüğü duyurular cihazda hesap başına hatırlanır; yeni duyuru gelince
// pano bir kez kendiliğinden açılır.
// =============================================================
const anahtar = (kullaniciId) => `seyrusefer_duyuru_${kullaniciId ?? "x"}`;

function gorulenleriOku(kullaniciId) {
  try {
    const v = JSON.parse(window.localStorage.getItem(anahtar(kullaniciId)));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function gorulenleriYaz(kullaniciId, idler) {
  try {
    window.localStorage.setItem(anahtar(kullaniciId), JSON.stringify(idler.slice(0, 80)));
  } catch {
    // saklanamazsa duyuru sonraki açılışta yeniden "yeni" görünür
  }
}

/** Duyuruları getirir; hangilerinin yeni olduğunu ve panonun açık/kapalı durumunu yönetir */
export function useDuyurular({ kullaniciId, uygun }) {
  const [duyurular, setDuyurular] = useState([]);
  const [gorulenler, setGorulenler] = useState(null);
  const [acik, setAcik] = useState(false);
  const [kendiAcildi, setKendiAcildi] = useState(false);
  // Pano açıkken "Yeni" etiketleri kaybolmasın diye açılıştaki yeniler ayrı tutulur
  const [vurgulu, setVurgulu] = useState([]);

  useEffect(() => {
    if (!kullaniciId) return undefined;
    let iptal = false;
    const getir = () =>
      fetch("/api/duyuru")
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (iptal || !Array.isArray(j?.duyurular)) return;
          setGorulenler(gorulenleriOku(kullaniciId));
          setDuyurular(j.duyurular);
        })
        .catch(() => {});
    getir();
    // Oyunu açık bırakan öğrenci sekmeye dönünce yeni duyuruyu da görsün (en çok 10 dakikada bir)
    let son = Date.now();
    const donus = () => {
      if (document.visibilityState !== "visible" || Date.now() - son < 10 * 60 * 1000) return;
      son = Date.now();
      getir();
    };
    document.addEventListener("visibilitychange", donus);
    return () => {
      iptal = true;
      document.removeEventListener("visibilitychange", donus);
    };
  }, [kullaniciId]);

  const yeniler = useMemo(
    () => (gorulenler ? duyurular.filter((d) => !gorulenler.includes(d.id)).map((d) => d.id) : []),
    [duyurular, gorulenler]
  );

  const ac = useCallback(() => {
    setVurgulu(yeniler);
    setAcik(true);
    const hepsi = duyurular.map((d) => d.id);
    gorulenleriYaz(kullaniciId, hepsi);
    setGorulenler(hepsi);
  }, [yeniler, duyurular, kullaniciId]);

  // Yeni duyuru varsa pano oturum başına bir kez kendiliğinden açılır
  useEffect(() => {
    if (!uygun || kendiAcildi || acik || yeniler.length === 0) return undefined;
    const t = window.setTimeout(() => {
      setKendiAcildi(true);
      ac();
    }, 900);
    return () => window.clearTimeout(t);
  }, [uygun, kendiAcildi, acik, yeniler, ac]);

  return { duyurular, yeniSayisi: yeniler.length, vurgulu, acik, ac, kapat: () => setAcik(false) };
}

const gunYaz = (tarih) => {
  const t = new Date(tarih);
  return Number.isNaN(t.getTime()) ? "" : t.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
};

function Kagit({ d, yeni, sira }) {
  return (
    <li
      className="relative rounded-md px-4 pt-6 pb-4 text-[#3a2a12] shadow-[0_10px_18px_rgba(0,0,0,0.45)] sm:px-5"
      style={{
        background: "linear-gradient(178deg, #fbf5e2 0%, #f3e7c6 70%, #e9d8ad 100%)",
        transform: `rotate(${[-0.5, 0.45, -0.25][sira % 3]}deg)`,
      }}
    >
      {/* Pirinç raptiye */}
      <span
        aria-hidden="true"
        className="absolute top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full shadow-[0_3px_4px_rgba(0,0,0,0.45)]"
        style={{ background: "radial-gradient(circle at 35% 30%, #fff3c4, #e0a92b 50%, #7a5210)" }}
      />
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="text-3xl leading-none sm:text-4xl">
          {d.ikon}
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="font-display text-lg leading-tight font-black text-[#5a2d0c] sm:text-xl">
            {d.baslik}
            {yeni && (
              <span className="ml-2 inline-block rounded-full bg-red-700 px-2 py-0.5 align-middle font-sans text-[11px] leading-none font-bold text-white">
                Yeni
              </span>
            )}
          </h4>
          <p className="text-xs font-semibold text-[#5f4720]">{gunYaz(d.tarih)}</p>
        </div>
      </div>
      <p className="mt-2.5 text-[15px] leading-relaxed whitespace-pre-line">{d.metin}</p>
      {d.maddeler?.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {d.maddeler.map((m) => (
            <li key={m.metin} className="flex items-start gap-2 text-[15px] leading-snug">
              <span aria-hidden="true" className="w-6 shrink-0 text-center">
                {m.ikon}
              </span>
              <span>{m.metin}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function DuyuruPanosu({ duyurular, vurgulu = [], kapat }) {
  useEffect(() => {
    const tus = (e) => e.key === "Escape" && kapat();
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [kapat]);

  return createPortal(
    <div
      className="fixed inset-0 z-[500] flex items-center justify-center bg-stone-950/80 p-3 sm:p-5"
      onClick={(e) => e.target === e.currentTarget && kapat()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Duyuru Panosu"
        className="levha-ac flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
        style={{
          background: "linear-gradient(rgba(74,42,16,.35), rgba(48,26,9,.55)), url(/assets/dokular/ahsap.webp) center / 420px",
          border: "10px solid #5b3515",
          boxShadow: "inset 0 0 0 2px #2c1807, inset 0 0 40px rgba(0,0,0,.55), 0 24px 60px rgba(0,0,0,.7)",
        }}
      >
        <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
          <h3 className="font-display text-2xl font-black text-amber-100" style={{ textShadow: "0 2px 3px rgba(0,0,0,.8)" }}>
            📢 Duyuru Panosu
          </h3>
          <button
            type="button"
            onClick={kapat}
            className="shrink-0 rounded-xl bg-stone-950/85 px-3.5 py-2 text-sm font-bold text-amber-100 ring-1 ring-amber-500/40 hover:bg-stone-900"
          >
            ✕ Kapat
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-1 pb-4 sm:px-5">
          {duyurular.length === 0 ? (
            <p className="rounded-md bg-[#f6eed8] p-5 text-center font-semibold text-[#3a2a12]">Panoda şimdilik duyuru yok.</p>
          ) : (
            <ul className="space-y-4">
              {duyurular.map((d, i) => (
                <Kagit key={d.id} d={d} sira={i} yeni={vurgulu.includes(d.id)} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
