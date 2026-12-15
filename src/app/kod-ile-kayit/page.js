import { redirect } from "next/navigation";
import { aktifKullanici } from "@/lib/sunucu/oturum";
import KodKayitFormu from "./KodKayitFormu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kod ile kayıt — Seyrüsefer" };

export default async function KodIleKayitSayfasi({ searchParams }) {
  if (await aktifKullanici()) redirect("/");
  const { kod } = await searchParams;
  return <KodKayitFormu ilkKod={typeof kod === "string" ? kod.slice(0, 20) : ""} />;
}
