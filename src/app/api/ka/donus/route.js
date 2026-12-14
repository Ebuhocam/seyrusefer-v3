import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { db } from "@/lib/sunucu/db";
import { aktifKullanici } from "@/lib/sunucu/oturum";
import { onizlemeIzniVar } from "@/lib/sunucu/onizleme";
import {
  ASFA,
  KA_AMACLAR,
  KA_DURUM_CEREZ,
  bekleyenOlustur,
  kaCerezYaz,
  kaKodunuDogrula,
  sinifDuzelt,
} from "@/lib/sunucu/kuranAjandam";

const hataya = (kod) => redirect(`/kuran-ajandam?hata=${kod}`);

// Kur'an Ajandam izin verdikten sonra buraya tek kullanımlık kodla döner
export async function GET(request) {
  if (!(await onizlemeIzniVar())) redirect("/");
  const p = new URL(request.url).searchParams;
  const kod = p.get("kod") ?? "";
  const durum = p.get("state") ?? "";
  const amac = p.get("amac") ?? "";

  const jar = await cookies();
  const beklenen = jar.get(KA_DURUM_CEREZ)?.value ?? "";
  await kaCerezYaz(KA_DURUM_CEREZ, "", 0);
  if (!KA_AMACLAR.includes(amac) || !kod || !durum || beklenen !== `${amac}.${durum}`) hataya("oturum");

  let bilgi = null;
  try {
    bilgi = await kaKodunuDogrula(kod);
  } catch (e) {
    console.error("Kur'an Ajandam doğrulaması başarısız:", e);
    hataya("baglanti");
  }
  if (!bilgi) hataya("kod");

  const d = await db();
  const mevcut = await d.prepare("SELECT id, kullanici_adi FROM kullanicilar WHERE ka_id = ?").bind(bilgi.kaId).first();

  if (amac === "bagla") {
    const ben = await aktifKullanici();
    if (!ben) redirect("/giris");
    if (mevcut && mevcut.id !== ben.id) hataya("baskasina-bagli");
    if (ben.ka_id && ben.ka_id !== bilgi.kaId) hataya("zaten-bagli");
    const yeniRol = bilgi.rol === "danisman" && ben.rol === "ogrenci" ? "danisman" : ben.rol;
    await d
      .prepare(
        `UPDATE kullanicilar SET ka_id = ?, rol = ?, okul = ?, sinif = COALESCE(NULLIF(?, ''), sinif),
                danisman_ka_id = ?, danisman_ad = ? WHERE id = ?`
      )
      .bind(bilgi.kaId, yeniRol, ASFA, sinifDuzelt(bilgi.sinif), bilgi.danisman?.kaId ?? null, bilgi.danisman?.ad ?? null, ben.id)
      .run();
    redirect("/?baglandi=1");
  }

  // Kayıt ya da şifre yenileme: form doldurulana kadar bilgiyi sakla
  await bekleyenOlustur({ amac, ...bilgi, mevcutId: mevcut?.id ?? null, mevcutKullaniciAdi: mevcut?.kullanici_adi ?? null });
  redirect("/kuran-ajandam");
}
