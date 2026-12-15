"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import KartKabugu, { GIRDI_SINIFI } from "../KartKabugu";
import KarakterSecici from "../KarakterSecici";
import OkulSecimi from "../OkulSecimi";

const HATA_KUTUSU = "rounded-xl bg-red-950/70 px-3 py-2 text-xs font-semibold text-red-200 ring-1 ring-red-500/40";
const ETIKET = "mb-1 block text-xs font-bold text-amber-200/80";

async function gonder(govde) {
  const r = await fetch("/api/auth/davet-kayit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(govde),
  });
  const j = await r.json().catch(() => ({}));
  return r.ok ? j : { hata: j.hata ?? "İşlem başarısız." };
}

export default function KodKayitFormu({ ilkKod }) {
  const router = useRouter();
  const [kod, setKod] = useState(ilkKod);
  const [onayli, setOnayli] = useState(null); // { kod, danisman }
  const [ad, setAd] = useState("");
  const [kullaniciAdi, setKullaniciAdi] = useState("");
  const [sifre, setSifre] = useState("");
  const [sifre2, setSifre2] = useState("");
  const [cinsiyet, setCinsiyet] = useState("erkek");
  const [karakter, setKarakter] = useState("ahmet");
  const [okulTur, setOkulTur] = useState("asfa");
  const [okulAd, setOkulAd] = useState("");
  const [sinif, setSinif] = useState("");
  const [kosulKabul, setKosulKabul] = useState(false);
  const [hata, setHata] = useState(null);
  const [bekliyor, setBekliyor] = useState(false);

  const yap = async (fn) => {
    setHata(null);
    setBekliyor(true);
    try {
      await fn();
    } catch {
      setHata("Sunucuya ulaşılamadı.");
    } finally {
      setBekliyor(false);
    }
  };

  const kodDenetle = (e) => {
    e.preventDefault();
    yap(async () => {
      const j = await gonder({ islem: "denetle", kod });
      if (j.hata) return setHata(j.hata);
      setOnayli({ kod: j.kod, danisman: j.danisman });
    });
  };

  const kayitOl = (e) => {
    e.preventDefault();
    if (sifre !== sifre2) return setHata("Şifreler birbirini tutmuyor.");
    yap(async () => {
      const j = await gonder({ kod: onayli.kod, ad, kullaniciAdi, sifre, cinsiyet, karakter, okulTur, okulAd, sinif, kosulKabul });
      if (j.hata) return setHata(j.hata);
      router.replace("/");
      router.refresh();
    });
  };

  if (!onayli) {
    return (
      <KartKabugu baslik="Kod ile kayıt">
        <form onSubmit={kodDenetle} className="space-y-3">
          <p className="text-sm text-amber-100/90">Öğretmeninin verdiği katılım kodunu yaz.</p>
          <input
            required
            value={kod}
            onChange={(e) => setKod(e.target.value)}
            placeholder="SFR-XXXX-XXXX"
            autoCapitalize="characters"
            autoComplete="off"
            className={`${GIRDI_SINIFI} text-center font-mono text-lg tracking-widest uppercase`}
          />
          {hata && <p className={HATA_KUTUSU}>{hata}</p>}
          <button type="submit" disabled={bekliyor} className="varak-dugme w-full rounded-2xl py-3 text-sm font-black">
            {bekliyor ? "Bekleyin…" : "Devam et"}
          </button>
          <p className="text-center text-[11px] text-amber-300/75">
            Kur&apos;an Ajandam hesabın varsa koda gerek yok:{" "}
            <a href="/api/ka/basla?amac=kayit" className="font-bold underline">Kur&apos;an Ajandam ile kayıt ol</a>
          </p>
          <Link href="/giris" className="block pt-1 text-center text-xs font-semibold text-amber-200/80 underline hover:text-amber-100">
            Girişe dön
          </Link>
        </form>
      </KartKabugu>
    );
  }

  return (
    <KartKabugu baslik="Köyünü kur" genis>
      <form onSubmit={kayitOl} className="space-y-3">
        <div className="rounded-2xl bg-stone-950/70 p-3 text-sm ring-1 ring-amber-500/20">
          <p className="text-amber-100">
            🎟️ Katılım kodu: <b className="font-mono text-amber-300">{onayli.kod}</b>
          </p>
          {onayli.danisman && <p className="mt-1 text-xs text-amber-200/80">Danışmanın: <b>{onayli.danisman}</b></p>}
        </div>

        <label className="block">
          <span className={ETIKET}>Adın ve soyadın</span>
          <input required value={ad} onChange={(e) => setAd(e.target.value)} placeholder="Ahmet Yılmaz" maxLength={40} autoComplete="name" className={GIRDI_SINIFI} />
        </label>

        <KarakterSecici cinsiyet={cinsiyet} karakter={karakter} onCinsiyet={setCinsiyet} onKarakter={setKarakter} />
        <OkulSecimi tur={okulTur} ad={okulAd} onTur={setOkulTur} onAd={setOkulAd} />

        <label className="block">
          <span className={ETIKET}>Sınıfın</span>
          <input value={sinif} onChange={(e) => setSinif(e.target.value)} placeholder="Örn: 6-A" maxLength={20} className={GIRDI_SINIFI} />
        </label>

        <label className="block">
          <span className={ETIKET}>Seyrüsefer kullanıcı adın</span>
          <input required value={kullaniciAdi} onChange={(e) => setKullaniciAdi(e.target.value)} placeholder="ahmet_12" autoComplete="username" autoCapitalize="none" className={GIRDI_SINIFI} />
          <span className="mt-1 block text-[11px] text-amber-300/75">Sadece İngilizce harf, rakam, _ ve . (3-20 karakter). Her gün bununla gireceksin.</span>
        </label>
        <div className="space-y-2">
          <span className="block text-xs font-bold text-amber-200/80">Seyrüsefer şifren</span>
          <input required type="password" value={sifre} onChange={(e) => setSifre(e.target.value)} placeholder="Şifre (en az 6 karakter)" autoComplete="new-password" className={GIRDI_SINIFI} />
          <input required type="password" value={sifre2} onChange={(e) => setSifre2(e.target.value)} placeholder="Şifreyi tekrar yaz" autoComplete="new-password" className={GIRDI_SINIFI} />
          <span className="block text-[11px] text-amber-300/75">Şifreni unutursan kodu veren öğretmenin yenileyebilir.</span>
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
        <button type="button" onClick={() => setOnayli(null)} className="block w-full pt-1 text-center text-xs font-semibold text-amber-200/80 underline hover:text-amber-100">
          Başka bir kod gir
        </button>
      </form>
    </KartKabugu>
  );
}
