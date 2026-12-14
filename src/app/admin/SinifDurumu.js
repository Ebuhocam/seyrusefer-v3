"use client";
import { useState } from "react";

const GUN_MS = 24 * 60 * 60 * 1000;

/** "3 gün önce" gibi kısa Türkçe zaman ifadesi */
function gecenSure(ms, simdi) {
  if (!ms) return "Hiç";
  const fark = Math.max(0, simdi - ms);
  if (fark < 60 * 60 * 1000) return "Az önce";
  if (fark < GUN_MS) return `${Math.floor(fark / (60 * 60 * 1000))} saat önce`;
  const gun = Math.floor(fark / GUN_MS);
  return gun === 1 ? "Dün" : `${gun} gün önce`;
}

export default function SinifDurumu({ veri, baslik = "🧑‍🎓 Sınıf Durumu" }) {
  const [sadeceGeride, setSadeceGeride] = useState(false);
  const simdi = veri.simdi;
  const satirlar = veri.sinif.map((o) => {
    const sonIs = o.sonEtkinlik ?? 0;
    const hareketsizGun = sonIs ? Math.floor((simdi - sonIs) / GUN_MS) : null;
    let durum = "iyi";
    let neden = "Düzenli ilerliyor";
    if (!sonIs) {
      durum = "geride";
      neden = "Henüz hiç görev yapmadı";
    } else if (hareketsizGun >= 3) {
      durum = "geride";
      neden = `${hareketsizGun} gündür görev yapmadı`;
    } else if (o.haftaGorev === 0) {
      durum = "dikkat";
      neden = "Bu hafta görev tamamlamadı";
    }
    return { ...o, durum, neden, sonIs };
  });
  const sira = { geride: 0, dikkat: 1, iyi: 2 };
  const gorunen = satirlar
    .filter((o) => !sadeceGeride || o.durum !== "iyi")
    .sort((a, b) => sira[a.durum] - sira[b.durum] || a.sonIs - b.sonIs);
  const geridekiler = satirlar.filter((o) => o.durum === "geride").length;
  const dikkatler = satirlar.filter((o) => o.durum === "dikkat").length;

  return (
    <section className="space-y-3 rounded-3xl bg-stone-900/90 p-5 ring-1 ring-stone-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-black text-amber-300">{baslik}</h2>
          <p className="text-xs text-amber-200/70">
            {geridekiler} öğrenci geride, {dikkatler} öğrenci dikkat istiyor, toplam {satirlar.length} öğrenci. Geride kalanlar en üstte görünür.
          </p>
        </div>
        <label className="flex items-center gap-1.5 text-xs text-amber-100">
          <input type="checkbox" checked={sadeceGeride} onChange={(e) => setSadeceGeride(e.target.checked)} className="accent-amber-400" />
          Yalnızca ilgi gerekenleri göster
        </label>
      </div>
      {gorunen.length === 0 ? (
        <p className="rounded-xl bg-stone-950 p-4 text-center text-xs text-amber-200/70">
          {satirlar.length === 0 ? "Henüz kayıtlı öğrenci yok." : "Herkes düzenli ilerliyor. 🎉"}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-800 text-amber-300/80">
                <th className="py-2 pr-3">Öğrenci</th>
                <th className="py-2 pr-3">Level</th>
                <th className="py-2 pr-3">Son görev etkinliği</th>
                <th className="py-2 pr-3">Bu hafta tamamlanan görev</th>
                <th className="py-2 pr-3">Bu levelın görevleri</th>
                <th className="py-2 pr-3">Birlik</th>
                <th className="py-2">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/70">
              {gorunen.map((o) => (
                <tr key={o.id}>
                  <td className="py-2.5 pr-3">
                    <b className="text-amber-100">{o.ad}</b>
                    <span className="block text-[11px] text-amber-200/60">@{o.kullaniciAdi}</span>
                    {(o.sinif || o.okul) && (
                      <span className="block text-[11px] text-amber-200/60">{[o.sinif, o.okul].filter(Boolean).join(" · ")}</span>
                    )}
                    {o.danisman && <span className="block text-[11px] text-emerald-300/70">Danışman: {o.danisman}</span>}
                  </td>
                  <td className="py-2.5 pr-3 font-bold text-amber-100">Lv.{o.level}</td>
                  <td className="py-2.5 pr-3 text-amber-100">
                    {gecenSure(o.sonIs, simdi)}
                    {o.sonGiris && <span className="block text-[11px] text-amber-200/60">Son giriş: {gecenSure(o.sonGiris, simdi)}</span>}
                  </td>
                  <td className="py-2.5 pr-3 font-bold text-amber-100">{o.haftaGorev}</td>
                  <td className="py-2.5 pr-3 text-amber-100">
                    {o.levelGorevTamam}/{o.levelGorevToplam}
                  </td>
                  <td className="py-2.5 pr-3 text-amber-200/80">{o.birlik ?? "—"}</td>
                  <td className="py-2.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        o.durum === "geride"
                          ? "bg-red-900/80 text-red-100"
                          : o.durum === "dikkat"
                            ? "bg-amber-800/70 text-amber-100"
                            : "bg-emerald-900/70 text-emerald-100"
                      }`}
                    >
                      {o.durum === "geride" ? "Geride" : o.durum === "dikkat" ? "Dikkat" : "İyi"}: {o.neden}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-[11px] text-amber-200/60">
        &quot;Bu hafta&quot; son 7 günü (bugün dahil) anlatır. Etkinlik, öğrencinin görev ve namaz çetelesi kayıtlarından alınır.
      </p>
    </section>
  );
}

