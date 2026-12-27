"use client";
import { useEffect, useRef } from "react";
import { KAYNAKLAR, KOMSU_ODALARI, KOMSU_ODA_BEDEL, KOMSU_ODA_MAKS } from "@/lib/oyun/sabitler";

// =============================================================
// Komşu evi — "Odayı Güzelleştir" paneli
// "Güzelleşince" bedava önizlemedir; kaynak yalnız "Güzelleştir" ile harcanır.
// =============================================================

export const ODA_SIRASI = ["yatak", "mutfak", "banyo"];

export function SeviyeNoktalari({ seviye }) {
  return (
    <span className="tracking-widest" aria-label={`Seviye ${seviye} / ${KOMSU_ODA_MAKS}`}>
      {Array.from({ length: KOMSU_ODA_MAKS }, (_, i) => (i < seviye ? "●" : "○")).join("")}
    </span>
  );
}

export default function KomsuOdaPaneli({ seviyeler, oda, onOda, envanter, onizle, onOnizle, onGuzellestir, onKapat, bekliyor, onBoy }) {
  const kokRef = useRef(null);
  const bilgi = KOMSU_ODALARI[oda];
  const sv = seviyeler[oda];
  const maks = sv >= KOMSU_ODA_MAKS;
  const bedel = maks ? null : KOMSU_ODA_BEDEL[sv + 1];
  const eksik = Object.entries(bedel ?? {}).filter(([k, m]) => (envanter[k] ?? 0) < m);

  // Kamera, odayı panelin üstünde kalan boşluğa ortalasın
  useEffect(() => {
    const el = kokRef.current;
    const gozcu = new ResizeObserver(() => {
      // Yatay telefonda panel sağda durur, diğerlerinde altta
      const yanda = el.offsetHeight > el.parentElement.clientHeight * 0.85;
      onBoy(yanda ? { alt: 0, sag: el.offsetWidth } : { alt: el.offsetHeight, sag: 0 });
    });
    gozcu.observe(el);
    return () => gozcu.disconnect();
  }, [onBoy]);

  const secenek = (ileri, baslik, yazi) => (
    <button
      type="button"
      aria-pressed={onizle === ileri}
      onClick={() => onOnizle(ileri)}
      className={`flex min-w-0 flex-col gap-0.5 rounded-xl p-2 text-left transition ${
        onizle === ileri ? "bg-amber-400/15 ring-2 ring-amber-400" : "bg-stone-900 ring-1 ring-stone-700 hover:bg-stone-800"
      }`}
    >
      <span className={`text-[10px] font-black sm:text-[11px] ${ileri ? "text-emerald-300" : "text-amber-200"}`}>{baslik}</span>
      <span className="text-[11px] leading-tight font-bold sm:text-xs">{yazi}</span>
    </button>
  );

  return (
    <div ref={kokRef} className="ust-levha absolute inset-x-0 bottom-0 z-30 space-y-2 rounded-t-3xl p-2.5 text-amber-50 sm:p-3 kisa:inset-y-0 kisa:left-auto kisa:w-[54%] kisa:overflow-y-auto kisa:rounded-none">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h4 className="truncate text-xs font-black text-amber-200 sm:text-sm">✨ Komşunun Odasını Güzelleştir</h4>
          <p className="text-[11px] font-bold text-amber-100/85">
            {["kereste", "tas", "erzak"].map((k) => (
              <span key={k} className="mr-2.5 whitespace-nowrap">
                {KAYNAKLAR[k].ikon} {Math.floor(envanter[k] ?? 0)}
              </span>
            ))}
          </p>
        </div>
        <button type="button" onClick={onKapat} className="varak-dugme shrink-0 rounded-xl px-3.5 py-2 text-xs">
          ✓ Bitti
        </button>
      </div>

      {/* Odalar */}
      <div className="grid grid-cols-3 gap-1.5">
        {ODA_SIRASI.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === oda}
            onClick={() => onOda(k)}
            className={`min-w-0 rounded-xl px-1.5 py-1.5 text-[11px] leading-tight font-black transition ${
              k === oda ? "varak-dugme" : "bg-stone-900 text-amber-100 ring-1 ring-stone-700 hover:bg-stone-800"
            }`}
          >
            <span className="block truncate">
              {KOMSU_ODALARI[k].ikon} {KOMSU_ODALARI[k].ad}
            </span>
            <SeviyeNoktalari seviye={seviyeler[k]} />
          </button>
        ))}
      </div>

      {maks ? (
        <p className="rounded-xl bg-amber-300/15 px-3 py-2.5 text-center text-xs font-bold text-amber-100 ring-1 ring-amber-300/60">
          🌟 Tamamlandı: {bilgi.seviyeler[sv]}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-1.5">
            {secenek(false, "Şimdi", bilgi.seviyeler[sv])}
            {secenek(true, "👀 Güzelleşince", bilgi.seviyeler[sv + 1])}
          </div>
          <button
            type="button"
            disabled={bekliyor || eksik.length > 0}
            onClick={onGuzellestir}
            className="varak-dugme min-h-11 w-full rounded-xl px-3 py-2.5 text-xs sm:text-sm"
          >
            {eksik.length ? (
              `${eksik.map(([k, m]) => `${m - Math.floor(envanter[k] ?? 0)} ${KAYNAKLAR[k].ad}`).join(", ")} daha lazım`
            ) : (
              <>
                ✨ Güzelleştir (+1 😊) ·{" "}
                {["kereste", "tas", "erzak"].filter((k) => bedel[k]).map((k) => (
                  <span key={k} className="ml-1 whitespace-nowrap">
                    {bedel[k]} {KAYNAKLAR[k].ikon}
                  </span>
                ))}
              </>
            )}
          </button>
        </>
      )}
    </div>
  );
}
