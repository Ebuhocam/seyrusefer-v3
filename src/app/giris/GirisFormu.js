"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GIRDI_SINIFI } from "../KartKabugu";

export default function GirisFormu() {
  const router = useRouter();
  const [kullaniciAdi, setKullaniciAdi] = useState("");
  const [sifre, setSifre] = useState("");
  const [hata, setHata] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [film, setFilm] = useState(false);

  const gonder = async (e) => {
    e.preventDefault();
    setHata(null);
    setYukleniyor(true);
    try {
      const r = await fetch("/api/auth/giris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kullaniciAdi, sifre }),
      });
      const j = await r.json();
      if (!r.ok) {
        setHata(j.hata ?? "İşlem başarısız.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <main className="fixed inset-0 grid place-items-center overflow-auto bg-stone-950 p-4 text-amber-50">
      {/* Arka planda köy haritası yavaşça süzülür */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/harita/koy.webp"
        alt=""
        className="giris-harita pointer-events-none fixed inset-0 h-full w-full object-cover opacity-60"
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(13,22,40,0.35), rgba(13,22,40,0.92) 75%), linear-gradient(180deg, rgba(13,22,40,0.6), transparent 30%, transparent 70%, rgba(13,22,40,0.85))",
        }}
      />

      <div className="tezhip levha-ac relative my-6 w-full max-w-sm rounded-[1.75rem] p-6 sm:p-8">
        <div className="mb-5 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/binalar/otag1.webp" alt="" className="mx-auto -mt-2 mb-1 h-24 object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,0.6)]" />
          <h1 className="giris-baslik text-5xl leading-none font-black sm:text-6xl">Seyrüsefer</h1>
          <div className="cetvel mx-auto my-3 w-3/4" />
          <p className="font-display text-base text-amber-100/85 italic">Köyünü kur, gündemini yaşa, birliğinle yüksel</p>
          <button
            type="button"
            onClick={() => setFilm(true)}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-stone-950/70 px-4 py-2 text-xs font-black text-amber-200 ring-1 ring-amber-500/40 transition hover:bg-stone-900 hover:text-amber-100"
          >
            <span aria-hidden="true">▶</span> Tanıtım filmini izle
          </button>
        </div>

        <form onSubmit={gonder} className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-amber-200/80">Kullanıcı Adı</span>
            <input
              required
              value={kullaniciAdi}
              onChange={(e) => setKullaniciAdi(e.target.value)}
              placeholder="ahmet_12"
              autoComplete="username"
              autoCapitalize="none"
              className={GIRDI_SINIFI}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-amber-200/80">Şifre</span>
            <input
              required
              type="password"
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              placeholder="Şifren"
              autoComplete="current-password"
              className={GIRDI_SINIFI}
            />
          </label>

          {hata && <p className="rounded-xl bg-red-950/70 px-3 py-2 text-xs font-semibold text-red-200 ring-1 ring-red-500/40">{hata}</p>}

          <button type="submit" disabled={yukleniyor} className="varak-dugme varak-isilti w-full rounded-2xl py-3.5 text-base">
            {yukleniyor ? "Bekleyin…" : "🚪 Köyüme Gir"}
          </button>
          <a href="/sifremi-unuttum" className="block pt-1 text-center text-xs font-semibold text-amber-200/80 underline hover:text-amber-100">
            Şifremi unuttum
          </a>
        </form>

        <div className="mt-5 border-t border-amber-500/20 pt-4 text-center">
          <p className="mb-2 text-xs text-amber-200/80">Henüz köyün yok mu?</p>
          <a
            href="/api/ka/basla?amac=kayit"
            className="block w-full rounded-2xl bg-emerald-800/90 py-3 text-sm font-black text-emerald-50 ring-1 ring-emerald-400/40 transition hover:bg-emerald-700"
          >
            📖 Kur&apos;an Ajandam ile Köyünü Kur
          </a>
          <p className="mt-2 text-[11px] text-amber-300/70">Kayıt yalnızca Kur&apos;an Ajandam hesabıyla yapılır.</p>
        </div>
      </div>

      {/* Tanıtım filmi: yalnızca istenince yüklenir (giriş ekranı telefonda hafif kalsın) */}
      {film && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Seyrüsefer tanıtım filmi"
          onClick={() => setFilm(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-3"
        >
          <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <video
              src="/tanitim/seyrusefer-tanitim.mp4"
              poster="/assets/harita/koy.webp"
              controls
              autoPlay
              playsInline
              className="aspect-video w-full rounded-2xl bg-black shadow-2xl ring-1 ring-amber-500/40"
            />
            <button
              type="button"
              onClick={() => setFilm(false)}
              className="absolute -top-3 -right-3 grid h-9 w-9 place-items-center rounded-full bg-stone-900 text-lg font-black text-amber-100 ring-1 ring-amber-500/50 hover:bg-stone-800"
              aria-label="Kapat"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
