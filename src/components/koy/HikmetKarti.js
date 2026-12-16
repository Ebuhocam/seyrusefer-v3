"use client";

// =============================================================
// HİKMET KARTI — Tarlada ekim/hasat sonrası ve ormanda odun toplayınca çıkan
// ayet/hadis kartı. Kazanılan ödül kartın üstünde gösterilir.
// Sahnenin içinde (absolute) açılır; sahne kutusu "relative" olmalıdır.
// =============================================================

/** odul: { erzak?, kereste?, puan? } — sıfır olanlar gösterilmez */
function OdulSatiri({ odul }) {
  if (!odul) return null;
  const parcalar = [];
  if (odul.erzak > 0) parcalar.push(`+${odul.erzak} 🌾`);
  if (odul.kereste > 0) parcalar.push(`+${odul.kereste} 🌲`);
  if (odul.puan > 0) parcalar.push(`+${odul.puan} ⭐`);
  if (!parcalar.length) return null;
  return (
    <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5">
      {parcalar.map((p) => (
        <span key={p} className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-black text-emerald-200 ring-1 ring-emerald-400/50">
          {p}
        </span>
      ))}
    </div>
  );
}

export default function HikmetKarti({ baslik, hikmet, odul, onKapat }) {
  if (!hikmet) return null;
  const ayet = hikmet.tur === "ayet";
  return (
    <div
      className="absolute inset-0 z-40 flex items-end justify-center bg-stone-950/45 p-2 sm:items-center sm:p-4"
      onClick={onKapat}
      role="presentation"
    >
      <div
        role="dialog"
        aria-label={ayet ? "Ayet-i Kerime" : "Hadis-i Şerif"}
        onClick={(e) => e.stopPropagation()}
        className="levha-ac tezhip w-full max-w-md rounded-3xl px-4 py-3.5 text-center text-amber-50 shadow-2xl sm:px-5 sm:py-4"
      >
        {baslik && <p className="mb-1.5 text-sm font-black text-amber-100">{baslik}</p>}
        <OdulSatiri odul={odul} />
        <p className="text-[11px] font-black tracking-wide text-amber-300">
          {ayet ? "📖 AYET-İ KERİME" : "🌿 HADİS-İ ŞERİF"}
        </p>
        <p className="mt-1.5 font-display text-[15px] leading-snug text-amber-50 sm:text-base">
          “{hikmet.metin}”
        </p>
        <p className="mt-1 text-[11px] font-bold text-amber-300/90">({hikmet.kaynak})</p>
        {hikmet.not && (
          <p className="mt-2 rounded-xl bg-stone-950/50 px-3 py-1.5 text-xs leading-relaxed text-amber-100/90">
            💡 {hikmet.not}
          </p>
        )}
        <button type="button" onClick={onKapat} className="varak-dugme mt-3 rounded-2xl px-6 py-2 text-sm">
          Devam Et
        </button>
      </div>
    </div>
  );
}

/** Sahnenin ortasından yukarı süzülen kısa ödül yazısı ("+24 🌾 +9 ⭐"). Her yeni ödülde farklı key verilmeli. */
export function OdulSuzulmesi({ odul }) {
  if (!odul) return null;
  const parcalar = [];
  if (odul.erzak > 0) parcalar.push(`+${odul.erzak} 🌾`);
  if (odul.kereste > 0) parcalar.push(`+${odul.kereste} 🌲`);
  if (odul.puan > 0) parcalar.push(`+${odul.puan} ⭐`);
  if (!parcalar.length) return null;
  return (
    <div
      aria-hidden="true"
      className="yukari-suzul pointer-events-none absolute top-[16%] left-1/2 z-50 whitespace-nowrap rounded-2xl bg-stone-950/85 px-4 py-2 text-lg font-black text-amber-100 shadow-2xl ring-2 ring-amber-400"
    >
      {parcalar.join("  ")}
    </div>
  );
}
