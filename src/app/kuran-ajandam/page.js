import KartKabugu from "../KartKabugu";
import { bekleyenOku } from "@/lib/sunucu/kuranAjandam";
import KaFormu from "./KaFormu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kur'an Ajandam ile devam — Seyrüsefer" };

const HATALAR = {
  oturum: "İzin işlemi bu tarayıcıda başlatılmamış ya da süresi dolmuş. Lütfen yeniden dene.",
  kod: "Kur'an Ajandam izni geçersiz ya da süresi dolmuş. Lütfen yeniden dene.",
  baglanti: "Kur'an Ajandam'a şu an ulaşılamadı. Biraz sonra yeniden dene.",
  "baskasina-bagli": "Bu Kur'an Ajandam hesabı başka bir Seyrüsefer hesabına bağlı.",
  "zaten-bagli": "Seyrüsefer hesabın zaten başka bir Kur'an Ajandam hesabına bağlı.",
  sure: "Bu sayfanın süresi doldu. Kur'an Ajandam ile yeniden başla.",
};

export default async function KuranAjandamSayfasi({ searchParams }) {
  const { hata } = await searchParams;
  const bekleyen = hata ? null : await bekleyenOku();

  if (!bekleyen) {
    return (
      <KartKabugu baslik="Kur'an Ajandam">
        <p className="rounded-xl bg-red-950/70 px-3 py-2 text-sm font-semibold text-red-200 ring-1 ring-red-500/40">
          {HATALAR[hata] ?? HATALAR.sure}
        </p>
        <a href="/api/ka/basla?amac=kayit" className="varak-dugme mt-4 block w-full rounded-2xl py-3 text-center text-sm font-black">
          📖 Kur&apos;an Ajandam ile yeniden dene
        </a>
        <a href="/giris" className="mt-4 block text-center text-xs font-semibold text-amber-200/80 underline hover:text-amber-100">
          Girişe dön
        </a>
      </KartKabugu>
    );
  }

  const bilgi = {
    amac: bekleyen.amac,
    ad: bekleyen.ad,
    rol: bekleyen.rol,
    okul: bekleyen.okul,
    sinif: bekleyen.sinif,
    cinsiyet: bekleyen.cinsiyet,
    danisman: bekleyen.danisman?.ad ?? null,
    mevcutKullaniciAdi: bekleyen.mevcutId ? bekleyen.mevcutKullaniciAdi : null,
  };
  return <KaFormu bilgi={bilgi} />;
}
