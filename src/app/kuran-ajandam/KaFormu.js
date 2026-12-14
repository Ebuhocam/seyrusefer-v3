"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import KartKabugu, { GIRDI_SINIFI } from "../KartKabugu";
import KarakterSecici from "../KarakterSecici";
import OkulSecimi from "../OkulSecimi";

const HATA_KUTUSU = "rounded-xl bg-red-950/70 px-3 py-2 text-xs font-semibold text-red-200 ring-1 ring-red-500/40";
const BILGI_KUTUSU = "rounded-xl bg-emerald-950/60 px-3 py-2 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-500/40";

export default function KaFormu({ bilgi }) {
  const router = useRouter();
  const sifreKipi = Boolean(bilgi.mevcutKullaniciAdi);
  const danismanMi = bilgi.rol === "danisman";
  const [kullaniciAdi, setKullaniciAdi] = useState("");
  const [sifre, setSifre] = useState("");
  const [sifre2, setSifre2] = useState("");
  const [cinsiyet, setCinsiyet] = useState(bilgi.cinsiyet || "erkek");
  const [karakter, setKarakter] = useState(bilgi.cinsiyet === "kiz" ? "elif" : "ahmet");
  const [okulTur, setOkulTur] = useState("asfa");
  const [okulAd, setOkulAd] = useState("");
  const [sinif, setSinif] = useState(bilgi.sinif || "");
  const [kosulKabul, setKosulKabul] = useState(false);
  const [hata, setHata] = useState(null);
  const [bekliyor, setBekliyor] = useState(false);

  const gonder = async (e) => {
    e.preventDefault();
    setHata(null);
    if (sifre !== sifre2) return setHata("Şifreler birbirini tutmuyor.");
    setBekliyor(true);
    try {
      const r = await fetch("/api/ka/tamamla", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          sifreKipi
            ? { islem: "sifre", sifre }
            : { islem: "kayit", kullaniciAdi, sifre, cinsiyet, karakter, okulTur, okulAd, sinif, kosulKabul }
        ),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return setHata(j.hata ?? "İşlem başarısız.");
      router.replace("/");
      router.refresh();
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    } finally {
      setBekliyor(false);
    }
  };

  const sifreAlanlari = (
    <>
      <input required type="password" value={sifre} onChange={(e) => setSifre(e.target.value)} placeholder={sifreKipi ? "Yeni şifre (en az 6 karakter)" : "Şifre (en az 6 karakter)"} autoComplete="new-password" className={GIRDI_SINIFI} />
      <input required type="password" value={sifre2} onChange={(e) => setSifre2(e.target.value)} placeholder="Şifreyi tekrar yaz" autoComplete="new-password" className={GIRDI_SINIFI} />
    </>
  );

  if (sifreKipi) {
    return (
      <KartKabugu baslik="Şifreni yenile">
        <form onSubmit={gonder} className="space-y-3">
          {bilgi.amac === "kayit" && <p className={BILGI_KUTUSU}>Bu Kur&apos;an Ajandam hesabıyla zaten bir köyün var. İstersen şifreni burada yenileyebilirsin.</p>}
          <p className="text-sm text-amber-100/90">
            <b>{bilgi.ad}</b>, Seyrüsefer kullanıcı adın: <b className="text-amber-300">{bilgi.mevcutKullaniciAdi}</b>
          </p>
          {sifreAlanlari}
          {hata && <p className={HATA_KUTUSU}>{hata}</p>}
          <button type="submit" disabled={bekliyor} className="varak-dugme w-full rounded-2xl py-3 text-sm font-black">
            {bekliyor ? "Bekleyin…" : "🔑 Şifremi kaydet ve köyüme gir"}
          </button>
          <a href="/giris" className="block pt-1 text-center text-xs font-semibold text-amber-200/80 underline hover:text-amber-100">
            Şifremi hatırladım, girişe dön
          </a>
        </form>
      </KartKabugu>
    );
  }

  return (
    <KartKabugu baslik="Köyünü kur" genis>
      <form onSubmit={gonder} className="space-y-3">
        {bilgi.amac === "sifre" && (
          <p className={BILGI_KUTUSU}>Bu Kur&apos;an Ajandam hesabına bağlı bir köy bulamadık. Aşağıdan yeni köyünü kurabilirsin.</p>
        )}
        <div className="rounded-2xl bg-stone-950/70 p-3 text-sm ring-1 ring-amber-500/20">
          <p className="text-amber-100">
            📖 Kur&apos;an Ajandam: <b>{bilgi.ad}</b>
            {danismanMi && <span className="ml-1 text-xs text-emerald-300">(danışman öğretmen)</span>}
          </p>
          {bilgi.danisman && <p className="mt-1 text-xs text-amber-200/80">Danışmanın: <b>{bilgi.danisman}</b></p>}
        </div>

        <KarakterSecici cinsiyet={cinsiyet} karakter={karakter} onCinsiyet={setCinsiyet} onKarakter={setKarakter} />
        <OkulSecimi tur={okulTur} ad={okulAd} onTur={setOkulTur} onAd={setOkulAd} />

        {!danismanMi && (
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-amber-200/80">Sınıfın</span>
            <input value={sinif} onChange={(e) => setSinif(e.target.value)} placeholder="Örn: 6-A" maxLength={20} className={GIRDI_SINIFI} />
          </label>
        )}

        <label className="block">
          <span className="mb-1 block text-xs font-bold text-amber-200/80">Seyrüsefer kullanıcı adın</span>
          <input required value={kullaniciAdi} onChange={(e) => setKullaniciAdi(e.target.value)} placeholder="ahmet_12" autoComplete="username" autoCapitalize="none" className={GIRDI_SINIFI} />
          <span className="mt-1 block text-[11px] text-amber-300/75">Sadece İngilizce harf, rakam, _ ve . (3-20 karakter). Her gün bununla gireceksin.</span>
        </label>
        <div className="space-y-2">
          <span className="block text-xs font-bold text-amber-200/80">Seyrüsefer şifren</span>
          {sifreAlanlari}
          <span className="block text-[11px] text-amber-300/75">Şifreni unutursan Kur&apos;an Ajandam ile yenileyebilirsin.</span>
        </div>

        <label className="flex items-start gap-2 text-xs text-amber-100/90">
          <input type="checkbox" checked={kosulKabul} onChange={(e) => setKosulKabul(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-amber-400" />
          <span>
            <a href="/kullanim-kosullari" target="_blank" className="font-bold underline">Kullanım Koşulları</a> ve{" "}
            <a href="/gizlilik" target="_blank" className="font-bold underline">Gizlilik Bildirimi</a>&apos;ni okudum, kabul ediyorum.
            18 yaşından küçüksem velimin bilgisi dahilindedir.
          </span>
        </label>

        {hata && <p className={HATA_KUTUSU}>{hata}</p>}
        <button type="submit" disabled={bekliyor || !kosulKabul} className="varak-dugme varak-isilti w-full rounded-2xl py-3.5 text-base disabled:opacity-60">
          {bekliyor ? "Bekleyin…" : "🏕️ Köyümü Kur"}
        </button>
      </form>
    </KartKabugu>
  );
}
