"use client";
import { GIRDI_SINIFI } from "./KartKabugu";

export const ASFA_AD = "Asfa Eğitim Kurumları";

// Okul: Asfa Eğitim Kurumları ya da "Diğer" (okul adı yazmak zorunlu)
export default function OkulSecimi({ tur, ad, onTur, onAd }) {
  const dugme = (deger, etiket) => (
    <button
      type="button"
      onClick={() => onTur(deger)}
      className={`rounded-xl px-2 py-2.5 text-xs font-black ring-1 transition ${
        tur === deger ? "varak-dugme ring-0" : "bg-stone-950/70 text-amber-100 ring-stone-700 hover:bg-stone-900"
      }`}
    >
      {etiket}
    </button>
  );
  return (
    <div>
      <span className="mb-1 block text-xs font-bold text-amber-200/80">Okulun</span>
      <div className="grid grid-cols-2 gap-2">
        {dugme("asfa", `🏫 ${ASFA_AD}`)}
        {dugme("diger", "Diğer")}
      </div>
      {tur === "diger" && (
        <input
          required
          value={ad}
          onChange={(e) => onAd(e.target.value)}
          placeholder="Okulunun adını yaz"
          maxLength={80}
          className={`${GIRDI_SINIFI} mt-2`}
        />
      )}
    </div>
  );
}
