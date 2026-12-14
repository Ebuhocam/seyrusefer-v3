"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import KartKabugu, { GIRDI_SINIFI } from "../KartKabugu";
import OkulSecimi from "../OkulSecimi";

export default function BilgilerimFormu({ ilkKez, kaBagli, danismanMi, ad, baslangic, danismanlar }) {
  const router = useRouter();
  const [okulTur, setOkulTur] = useState(baslangic.okulTur);
  const [okulAd, setOkulAd] = useState(baslangic.okulAd);
  const [sinif, setSinif] = useState(baslangic.sinif);
  const [danisman, setDanisman] = useState(baslangic.danismanKaId);
  const [hata, setHata] = useState(null);
  const [bekliyor, setBekliyor] = useState(false);

  const gonder = async (e) => {
    e.preventDefault();
    setHata(null);
    setBekliyor(true);
    try {
      const r = await fetch("/api/profil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ okulTur, okulAd, sinif, danismanKaId: okulTur === "asfa" ? danisman : "" }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return setHata(j.hata ?? "Kaydedilemedi.");
      router.replace("/");
      router.refresh();
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    } finally {
      setBekliyor(false);
    }
  };

  return (
    <KartKabugu baslik={ilkKez ? "Bilgilerini tamamla" : "Bilgilerim"}>
      <form onSubmit={gonder} className="space-y-3">
        <p className="text-sm text-amber-100/90">
          {ilkKez ? (
            <>
              Hoş geldin <b>{ad}</b>! Köyüne girmeden önce okul bilgilerini tamamla.
            </>
          ) : (
            <>
              <b>{ad}</b>, okul bilgilerini buradan güncelleyebilirsin.
            </>
          )}
        </p>

        {!kaBagli && (
          <div className="rounded-2xl bg-emerald-950/50 p-3 text-xs text-emerald-100 ring-1 ring-emerald-500/30">
            <p className="mb-2">Kur&apos;an Ajandam hesabın varsa bağla: okulun, sınıfın ve danışmanın otomatik gelir, şifreni de oradan yenileyebilirsin.</p>
            <a href="/api/ka/basla?amac=bagla" className="block rounded-xl bg-emerald-800 py-2.5 text-center text-sm font-black text-emerald-50 hover:bg-emerald-700">
              📖 Kur&apos;an Ajandam hesabımı bağla
            </a>
          </div>
        )}

        <OkulSecimi tur={okulTur} ad={okulAd} onTur={setOkulTur} onAd={setOkulAd} />

        {!danismanMi && (
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-amber-200/80">Sınıfın</span>
            <input value={sinif} onChange={(e) => setSinif(e.target.value)} placeholder="Örn: 6-A" maxLength={20} className={GIRDI_SINIFI} />
          </label>
        )}

        {!danismanMi && okulTur === "asfa" && (
          kaBagli ? (
            <p className="rounded-xl bg-stone-950/70 px-3 py-2 text-xs text-amber-100 ring-1 ring-amber-500/20">
              Danışmanın: <b>{baslangic.danismanAd || "Kur'an Ajandam'da tanımlı değil"}</b> (Kur&apos;an Ajandam&apos;dan gelir)
            </p>
          ) : (
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-amber-200/80">Danışman öğretmenin</span>
              <select value={danisman} onChange={(e) => setDanisman(e.target.value)} className={GIRDI_SINIFI}>
                <option value="">— Seç (bilmiyorsan boş bırak) —</option>
                {danismanlar.map((d) => (
                  <option key={d.kaId} value={d.kaId}>
                    {d.ad}
                  </option>
                ))}
              </select>
            </label>
          )
        )}

        {hata && <p className="rounded-xl bg-red-950/70 px-3 py-2 text-xs font-semibold text-red-200 ring-1 ring-red-500/40">{hata}</p>}
        <button type="submit" disabled={bekliyor} className="varak-dugme w-full rounded-2xl py-3 text-sm font-black">
          {bekliyor ? "Bekleyin…" : ilkKez ? "🏕️ Kaydet ve köyüme gir" : "💾 Kaydet"}
        </button>
        {!ilkKez && (
          <Link href="/" className="block pt-1 text-center text-xs font-semibold text-amber-200/80 underline hover:text-amber-100">
            Köyüme dön
          </Link>
        )}
      </form>
    </KartKabugu>
  );
}
