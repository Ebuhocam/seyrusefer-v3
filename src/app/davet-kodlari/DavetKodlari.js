"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

const DURUM = {
  gecerli: ["Geçerli", "bg-emerald-900/70 text-emerald-200"],
  doldu: ["Hakkı doldu", "bg-stone-800 text-stone-300"],
  "suresi-doldu": ["Süresi doldu", "bg-stone-800 text-stone-300"],
  iptal: ["İptal", "bg-red-950/70 text-red-200"],
};
const GIRDI = "w-full rounded-xl bg-stone-950/80 px-3 py-2 text-sm text-amber-50 ring-1 ring-amber-500/25 focus:ring-2 focus:ring-amber-400 focus:outline-none";
const tarih = (t) => new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

async function istek(govde) {
  const r = await fetch("/api/davet", {
    method: govde ? "POST" : "GET",
    headers: govde ? { "Content-Type": "application/json" } : undefined,
    body: govde ? JSON.stringify(govde) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  return r.ok ? j : { hata: j.hata ?? "İşlem başarısız." };
}

export default function DavetKodlari({ yonetici, danismanBagli }) {
  const [veri, setVeri] = useState(null);
  const [hak, setHak] = useState(40);
  const [gun, setGun] = useState(30);
  const [aciklama, setAciklama] = useState("");
  const [mesaj, setMesaj] = useState(null);
  const [bekliyor, setBekliyor] = useState(false);
  const [yeniSifre, setYeniSifre] = useState(null); // { ad, kullaniciAdi, sifre }

  const yukle = useCallback(async () => {
    const j = await istek();
    if (j.hata) setMesaj({ hata: true, metin: j.hata });
    else setVeri(j);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    yukle();
  }, [yukle]);

  const yap = async (govde, basari) => {
    setMesaj(null);
    setBekliyor(true);
    try {
      const j = await istek(govde);
      if (j.hata) return setMesaj({ hata: true, metin: j.hata });
      basari?.(j);
      await yukle();
    } catch {
      setMesaj({ hata: true, metin: "Sunucuya ulaşılamadı." });
    } finally {
      setBekliyor(false);
    }
  };

  const baglanti = (kod) => `${window.location.origin}/kod-ile-kayit?kod=${kod}`;
  const kopyala = async (metin, ne) => {
    try {
      await navigator.clipboard.writeText(metin);
      setMesaj({ metin: `${ne} kopyalandı.` });
    } catch {
      setMesaj({ hata: true, metin: "Kopyalanamadı; elle seçip kopyala." });
    }
  };

  return (
    <main className="min-h-dvh bg-stone-950 p-4 text-amber-50 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black text-amber-300">🎟️ Katılım Kodları</h1>
            <p className="text-xs text-amber-200/70">Kur&apos;an Ajandam hesabı olmayanlar bu kodla Seyrüsefer&apos;e kayıt olur.</p>
          </div>
          <Link href="/" className="varak-dugme rounded-2xl px-4 py-2 text-sm font-black">🏕️ Köyüme dön</Link>
        </header>

        <section className="space-y-3 rounded-3xl bg-stone-900/90 p-5 ring-1 ring-stone-800">
          <h2 className="font-black text-amber-200">Yeni kod üret</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-bold text-amber-200/80">
              Kaç kişi kullanabilir?
              <input type="number" min={1} max={200} value={hak} onChange={(e) => setHak(e.target.value)} className={`${GIRDI} mt-1`} />
            </label>
            <label className="block text-xs font-bold text-amber-200/80">
              Kaç gün geçerli?
              <input type="number" min={1} max={90} value={gun} onChange={(e) => setGun(e.target.value)} className={`${GIRDI} mt-1`} />
            </label>
            <label className="block text-xs font-bold text-amber-200/80">
              Not (isteğe bağlı)
              <input value={aciklama} onChange={(e) => setAciklama(e.target.value)} maxLength={60} placeholder="Örn: 6-A sınıfı" className={`${GIRDI} mt-1`} />
            </label>
          </div>
          {danismanBagli && <p className="text-[11px] text-emerald-300/90">Bu kodla kayıt olanlar senin danışman öğrencin olur ve &quot;Öğrencilerim&quot;de görünür.</p>}
          <button
            disabled={bekliyor}
            onClick={() => yap({ islem: "olustur", hak: Number(hak), gun: Number(gun), aciklama }, (j) => { setAciklama(""); setMesaj({ metin: `Yeni kod: ${j.kod}` }); })}
            className="varak-dugme rounded-2xl px-5 py-2.5 text-sm font-black disabled:opacity-60"
          >
            ➕ Kod üret
          </button>
          {mesaj && (
            <p className={`rounded-xl px-3 py-2 text-xs font-semibold ring-1 ${mesaj.hata ? "bg-red-950/70 text-red-200 ring-red-500/40" : "bg-emerald-950/60 text-emerald-100 ring-emerald-500/40"}`}>
              {mesaj.metin}
            </p>
          )}
        </section>

        <section className="space-y-2 rounded-3xl bg-stone-900/90 p-5 ring-1 ring-stone-800">
          <h2 className="font-black text-amber-200">{yonetici ? "Bütün kodlar" : "Kodlarım"}</h2>
          {!veri ? (
            <p className="text-sm text-amber-200/70">Yükleniyor…</p>
          ) : veri.kodlar.length === 0 ? (
            <p className="text-sm text-amber-200/70">Henüz kod üretmedin.</p>
          ) : (
            veri.kodlar.map((k) => {
              const [etiket, renk] = DURUM[k.durum] ?? DURUM.iptal;
              return (
                <div key={k.kod} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-stone-950/60 p-3 ring-1 ring-stone-800">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-lg font-black tracking-wider text-amber-300">{k.kod}</p>
                    <p className="text-[11px] text-amber-200/70">
                      {k.kullanilan}/{k.hak} kişi · son gün {tarih(k.bitis)}
                      {k.aciklama && ` · ${k.aciklama}`}
                      {yonetici && k.olusturan_ad && ` · ${k.olusturan_ad}`}
                      {k.danisman_ad && ` · danışman: ${k.danisman_ad}`}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-black ${renk}`}>{etiket}</span>
                  {k.durum === "gecerli" && (
                    <>
                      <button onClick={() => kopyala(k.kod, "Kod")} className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-bold hover:bg-stone-700">📋 Kod</button>
                      <button onClick={() => kopyala(baglanti(k.kod), "Kayıt bağlantısı")} className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-bold hover:bg-stone-700">🔗 Bağlantı</button>
                      <button
                        disabled={bekliyor}
                        onClick={() => window.confirm(`${k.kod} iptal edilsin mi? Bu kodla artık kimse kayıt olamaz.`) && yap({ islem: "iptal", kod: k.kod })}
                        className="rounded-xl bg-red-950/70 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-900/70"
                      >
                        İptal
                      </button>
                    </>
                  )}
                </div>
              );
            })
          )}
        </section>

        <section className="space-y-2 rounded-3xl bg-stone-900/90 p-5 ring-1 ring-stone-800">
          <h2 className="font-black text-amber-200">Kodla kayıt olanlar</h2>
          <p className="text-[11px] text-amber-200/60">Bu öğrencilerin Kur&apos;an Ajandam&apos;ı olmadığı için şifrelerini unuturlarsa buradan yenileyebilirsin.</p>
          {yeniSifre && (
            <p className="rounded-xl bg-amber-950/70 px-3 py-2 text-sm text-amber-100 ring-1 ring-amber-500/40">
              <b>{yeniSifre.ad}</b> (<b>{yeniSifre.kullaniciAdi}</b>) için yeni şifre: <b className="font-mono text-lg text-amber-300">{yeniSifre.sifre}</b> — öğrenciye ilet, bu şifre bir daha gösterilmez.
            </p>
          )}
          {!veri ? null : veri.kayitlar.length === 0 ? (
            <p className="text-sm text-amber-200/70">Henüz kimse kodla kayıt olmadı.</p>
          ) : (
            <div className="divide-y divide-stone-800">
              {veri.kayitlar.map((u) => (
                <div key={u.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                  <div className="min-w-0 flex-1">
                    <b>{u.ad}</b> <span className="text-amber-200/70">@{u.kullanici_adi}</span>
                    <p className="text-[11px] text-amber-200/60">
                      {[u.sinif, u.okul].filter(Boolean).join(" · ")} · {tarih(u.olusturma)} · <span className="font-mono">{u.davet_kodu}</span>
                    </p>
                  </div>
                  <button
                    disabled={bekliyor}
                    onClick={() =>
                      window.confirm(`${u.ad} için yeni şifre üretilsin mi? Eski şifresi çalışmaz olur.`) &&
                      yap({ islem: "sifreSifirla", kullaniciId: u.id }, (j) => setYeniSifre({ ad: u.ad, kullaniciAdi: u.kullanici_adi, sifre: j.sifre }))
                    }
                    className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-bold hover:bg-stone-700"
                  >
                    🔑 Şifre yenile
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
