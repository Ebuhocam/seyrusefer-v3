import { redirect } from "next/navigation";
import { aktifKullanici } from "@/lib/sunucu/oturum";
import { kodUretebilirMi } from "@/lib/sunucu/davet";
import DavetKodlari from "./DavetKodlari";

export const dynamic = "force-dynamic";
export const metadata = { title: "Katılım kodları — Seyrüsefer" };

export default async function DavetKodlariSayfasi() {
  const k = await aktifKullanici();
  if (!k) redirect("/giris");
  if (!kodUretebilirMi(k)) redirect("/");
  return <DavetKodlari yonetici={k.rol === "admin"} danismanBagli={k.rol === "danisman" && Boolean(k.ka_id)} />;
}
