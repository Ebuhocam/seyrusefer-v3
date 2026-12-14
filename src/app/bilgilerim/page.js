import { redirect } from "next/navigation";
import { aktifKullanici } from "@/lib/sunucu/oturum";
import { ASFA, kaDanismanlari } from "@/lib/sunucu/kuranAjandam";
import BilgilerimFormu from "./BilgilerimFormu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bilgilerim — Seyrüsefer" };

export default async function BilgilerimSayfasi() {
  const k = await aktifKullanici();
  if (!k) redirect("/giris");
  const danismanlar = k.ka_id ? [] : await kaDanismanlari();
  return (
    <BilgilerimFormu
      ilkKez={!k.okul}
      kaBagli={Boolean(k.ka_id)}
      danismanMi={k.rol === "danisman"}
      ad={k.ad}
      baslangic={{
        okulTur: !k.okul || k.okul === ASFA ? "asfa" : "diger",
        okulAd: k.okul && k.okul !== ASFA ? k.okul : "",
        sinif: k.sinif ?? "",
        danismanKaId: k.danisman_ka_id ?? "",
        danismanAd: k.danisman_ad ?? "",
      }}
      danismanlar={danismanlar}
    />
  );
}
