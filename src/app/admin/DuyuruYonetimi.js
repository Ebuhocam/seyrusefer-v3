"use client";
import { useEffect, useState } from "react";
import { DUYURU_IKONLARI, DUYURU_SINIRLARI } from "@/lib/duyurular";

const BOS = { id: null, ikon: "📢", baslik: "", metin: "" };
const gunYaz = (t) => new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

// Yönetim paneli: öğrencilerin oyunda gördüğü Duyuru Panosu'nu yönet.
export default function DuyuruYonetimi() {
  const [veri, setVeri] = useState(null);
  const [form, setForm] = useState(BOS);
  const [silinecek, setSilinecek] = useState(null);
  const [bekliyor, setBekliyor] = useState(false);
  const [mesaj, setMesaj] = useState(null);

  useEffect(() => {
    fetch("/api/admin/duyuru")
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.hata ?? "Duyurular alınamadı.");
        setVeri(j);
      })
      .catch((e) => setMesaj({ hata: true, metin: e.message }));
  }, []);

  const gonder = async (govde, basari) => {
    setBekliyor(true);
    setMesaj(null);
    try {
      const r = await fetch("/api/admin/duyuru", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(govde),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setMesaj({ hata: true, metin: j.hata ?? "Kaydedilemedi." });
        return false;
      }
      setVeri(j);
      setMesaj({ metin: basari });
      return true;
    } catch {
      setMesaj({ hata: true, metin: "Sunucuya ulaşılamadı." });
      return false;
    } finally {
      setBekliyor(false);
    }
  };

  const kaydet = async (e) => {
    e.preventDefault();
    const tamam = await gonder({ islem: "kaydet", ...form }, form.id ? "Duyuru düzeltildi." : "Duyuru panoya asıldı.");
    if (tamam) setForm(BOS);
  };

  const girdi =
    "w-full rounded-xl bg-stone-950/80 px-3.5 py-2.5 text-sm text-amber-50 ring-1 ring-amber-500/25 placeholder:text-stone-400 focus:ring-2 focus:ring-amber-400 focus:outline-none";
  const kucuk = "rounded-lg bg-stone-800 px-3 py-1.5 text-xs font-bold text-amber-100 hover:bg-stone-700 disabled:opacity-50";

  return (
    <section className="space-y-5 rounded-3xl bg-stone-900/90 p-5 ring-1 ring-stone-800">
      <div>
        <h2 className="text-base font-black text-amber-300">📢 Duyuru Panosu</h2>
        <p className="mt-1 text-sm text-amber-100/80">
          Buraya yazdığın duyuru bütün öğrencilerin köyündeki panoda görünür. Öğrenci oyuna ilk girdiğinde pano bir kez kendiliğinden açılır.
        </p>
      </div>

      <form onSubmit={kaydet} className="space-y-3 rounded-2xl bg-stone-950/50 p-4 ring-1 ring-stone-800">
        <h3 className="text-sm font-black text-amber-200">{form.id ? "Duyuruyu düzelt" : "Yeni duyuru"}</h3>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Duyuru simgesi">
          {DUYURU_IKONLARI.map((i) => (
            <button
              key={i}
              type="button"
              aria-pressed={form.ikon === i}
              onClick={() => setForm((f) => ({ ...f, ikon: i }))}
              className={`grid h-10 w-10 place-items-center rounded-xl text-xl ring-1 ${
                form.ikon === i ? "bg-amber-500/30 ring-amber-400" : "bg-stone-900 ring-stone-700 hover:bg-stone-800"
              }`}
            >
              {i}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-amber-200/80">Başlık</span>
          <input
            value={form.baslik}
            onChange={(e) => setForm((f) => ({ ...f, baslik: e.target.value }))}
            maxLength={DUYURU_SINIRLARI.baslik}
            placeholder="Örn: Cuma günü sınavımız var"
            className={girdi}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-amber-200/80">
            Metin ({form.metin.length}/{DUYURU_SINIRLARI.metin})
          </span>
          <textarea
            value={form.metin}
            onChange={(e) => setForm((f) => ({ ...f, metin: e.target.value }))}
            maxLength={DUYURU_SINIRLARI.metin}
            rows={4}
            className={girdi}
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={bekliyor} className="varak-dugme rounded-xl px-5 py-2.5 text-sm font-black disabled:opacity-50">
            {form.id ? "Düzeltmeyi kaydet" : "Panoya as"}
          </button>
          {form.id && (
            <button type="button" onClick={() => setForm(BOS)} className={kucuk}>
              Vazgeç
            </button>
          )}
          {mesaj && (
            <p role="status" className={`text-sm font-bold ${mesaj.hata ? "text-red-300" : "text-emerald-300"}`}>
              {mesaj.metin}
            </p>
          )}
        </div>
      </form>

      {veri && (
        <div className="space-y-2">
          <h3 className="text-sm font-black text-amber-200">Senin duyuruların ({veri.yazilanlar.length})</h3>
          {veri.yazilanlar.length === 0 && <p className="text-sm text-amber-100/70">Henüz duyuru yazmadın.</p>}
          {veri.yazilanlar.map((d) => (
            <article key={d.id} className="rounded-2xl bg-stone-950/60 p-3.5 ring-1 ring-stone-800">
              <p className="font-bold text-amber-50">
                {d.ikon} {d.baslik} <span className="text-xs font-medium text-amber-100/60">· {gunYaz(d.tarih)}</span>
              </p>
              <p className="mt-1 text-sm whitespace-pre-line text-amber-100/80">{d.metin}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setForm({ id: d.id, ikon: d.ikon, baslik: d.baslik, metin: d.metin })} className={kucuk}>
                  Düzelt
                </button>
                {silinecek === d.id ? (
                  <>
                    <button
                      type="button"
                      disabled={bekliyor}
                      onClick={async () => {
                        setSilinecek(null);
                        if (form.id === d.id) setForm(BOS);
                        await gonder({ islem: "sil", id: d.id }, "Duyuru silindi.");
                      }}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-black text-white hover:bg-red-500"
                    >
                      Evet, sil
                    </button>
                    <button type="button" onClick={() => setSilinecek(null)} className={kucuk}>
                      Vazgeç
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setSilinecek(d.id)} className={kucuk}>
                    Sil
                  </button>
                )}
              </div>
            </article>
          ))}

          <h3 className="pt-3 text-sm font-black text-amber-200">Oyunla gelen güncelleme duyuruları</h3>
          {veri.guncellemeler.map((d) => (
            <article key={d.id} className={`rounded-2xl bg-stone-950/60 p-3.5 ring-1 ring-stone-800 ${d.gizli ? "opacity-60" : ""}`}>
              <p className="font-bold text-amber-50">
                {d.ikon} {d.baslik} <span className="text-xs font-medium text-amber-100/60">· {gunYaz(d.tarih)}</span>
              </p>
              <button
                type="button"
                disabled={bekliyor}
                onClick={() =>
                  gonder({ islem: "gizle", id: d.id, gizli: !d.gizli }, d.gizli ? "Duyuru yeniden panoda." : "Duyuru panodan gizlendi.")
                }
                className={`mt-2 ${kucuk}`}
              >
                {d.gizli ? "Panoda göster" : "Panodan gizle"}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
