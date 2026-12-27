import { oturumZorunlu } from "@/lib/sunucu/api";
import { duyuruKaydiniOku } from "@/lib/sunucu/duyuruDeposu";
import { duyurulariBirlestir } from "@/lib/duyurular";

/** Duyuru Panosu: öğrencinin göreceği duyurular (en yeni en üstte) */
export async function GET() {
  const { yanit } = await oturumZorunlu();
  if (yanit) return yanit;
  return Response.json({ duyurular: duyurulariBirlestir(await duyuruKaydiniOku()) });
}
