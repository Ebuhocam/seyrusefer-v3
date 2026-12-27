"use client";
import { KARAKTERLER, kizKarakterOzeti } from "@/lib/oyun/sabitler";

// Cinsiyet + oyun karakteri seçimi (kayıt formlarında ortak)
export default function KarakterSecici({ cinsiyet, karakter, onCinsiyet, onKarakter }) {
  const cinsiyetKarakterleri = Object.values(KARAKTERLER).filter((k) => k.cinsiyet === cinsiyet);
  const cinsiyetDugmesi = (deger, ikon, etiket, varsayilan) => (
    <button
      type="button"
      onClick={() => {
        onCinsiyet(deger);
        onKarakter(varsayilan);
      }}
      className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-black ring-1 transition ${
        cinsiyet === deger ? "varak-dugme ring-0" : "bg-stone-950/70 text-amber-100 ring-stone-700 hover:bg-stone-900"
      }`}
    >
      <span>{ikon}</span>
      <span>{etiket}</span>
    </button>
  );

  return (
    <>
      <div>
        <span className="mb-1 block text-xs font-bold text-amber-200/80">Cinsiyetin</span>
        <div className="grid grid-cols-2 gap-2">
          {cinsiyetDugmesi("erkek", "👦", "Erkek", "ahmet")}
          {cinsiyetDugmesi("kiz", "👧", "Kız", "elif")}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-amber-200/90">Karakterini seç (sonra da değiştirebilirsin)</span>
          <span className="text-[10px] font-semibold text-amber-300/75">
            {cinsiyet === "kiz" ? kizKarakterOzeti() : "5 Özgün Ortaokul Karakteri"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {cinsiyetKarakterleri.map((k) => {
            const secili = karakter === k.id;
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => onKarakter(k.id)}
                className={`group flex flex-col items-center rounded-2xl p-2 text-center ring-2 transition ${
                  secili
                    ? "bg-gradient-to-b from-amber-500/30 to-amber-600/15 text-amber-100 ring-amber-400 shadow-lg"
                    : "bg-stone-950/75 text-stone-300 ring-stone-800 hover:bg-stone-900 hover:ring-amber-500/40"
                }`}
              >
                <div className="relative flex h-20 w-full items-end justify-center rounded-xl bg-gradient-to-b from-stone-800/80 to-stone-950/90 p-1 ring-1 ring-amber-400/25">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={k.gorsel}
                    alt={k.ad}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <span className="mt-1.5 text-xs font-black text-amber-100">{k.ad}</span>
                <span className="line-clamp-2 min-h-[1.6rem] text-[10px] leading-tight text-amber-300/85">{k.unvan}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
