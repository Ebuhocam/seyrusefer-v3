import { redirect } from "next/navigation";
import { aktifKullanici } from "@/lib/sunucu/oturum";
import { onizlemeIzniVar } from "@/lib/sunucu/onizleme";
import { KA_AMACLAR, KA_DURUM_CEREZ, kaAdresi, kaCerezYaz, rastgeleDeger } from "@/lib/sunucu/kuranAjandam";

// Kur'an Ajandam izin sayfasına gönderir. amac: kayit | sifre | bagla (giriş yapmış eski hesabı bağlar)
export async function GET(request) {
  if (!(await onizlemeIzniVar())) redirect("/");
  const amac = new URL(request.url).searchParams.get("amac");
  if (!KA_AMACLAR.includes(amac)) redirect("/giris");
  if (amac === "bagla" && !(await aktifKullanici())) redirect("/giris");

  // Geri dönüşte aynı tarayıcıdan gelindiğini doğrulamak için rastgele durum değeri
  const durum = rastgeleDeger(24);
  await kaCerezYaz(KA_DURUM_CEREZ, `${amac}.${durum}`, 15 * 60);
  const hedef = new URL(`${await kaAdresi()}/seyrusefer/izin`);
  hedef.searchParams.set("amac", amac);
  hedef.searchParams.set("state", durum);
  redirect(hedef.toString());
}
