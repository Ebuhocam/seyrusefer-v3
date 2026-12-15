import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { aktifKullanici, gelistiriciIzni } from "@/lib/sunucu/oturum";
import { durumGetir, oyunSaati } from "@/lib/sunucu/oyunDeposu";
import { oyunAyarlariniGetir } from "@/lib/sunucu/ayarlarDeposu";
import KoyHaritasi from "@/components/koy/KoyHaritasi";
import BildirimDavet from "./BildirimDavet";

export const dynamic = "force-dynamic";

export default async function Home() {
  const kullanici = await aktifKullanici();
  if (!kullanici) redirect("/giris");

  // Okul / sınıf / danışman bilgisi olmayan eski hesaplar önce bilgilerini tamamlar
  if (!kullanici.okul && kullanici.rol !== "admin") redirect("/bilgilerim");

  // E-posta doğrulanmadan oyuna girilmez (Kur'an Ajandam ya da katılım koduyla kayıt olanlar hariç). E-postası hiç olmayan
  // ESKİ hesaplar "şimdilik geç" diyebilir (7 gün).
  if (!kullanici.ka_id && !kullanici.davet_kodu && !kullanici.eposta_dogrulandi) {
    const gecti = kullanici.eposta ? false : (await cookies()).get("seyrusefer_eposta_gec")?.value === String(kullanici.id);
    if (!gecti) redirect("/dogrula");
  }

  const [durum, ayarlar] = await Promise.all([durumGetir(kullanici.id), oyunAyarlariniGetir()]);
  const baslangic = {
    kullanici: { id: kullanici.id, ad: kullanici.ad, kullaniciAdi: kullanici.kullanici_adi, rol: kullanici.rol },
    durum,
    ayarlar,
    sunucuSaati: oyunSaati(durum),
    gelistirici: gelistiriciIzni(kullanici),
  };

  return (
    <>
      <KoyHaritasi baslangic={baslangic} />
      <BildirimDavet />
    </>
  );
}
