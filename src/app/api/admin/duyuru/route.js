import { govde, hata, oturumZorunlu } from "@/lib/sunucu/api";
import { duyuruGizle, duyuruKaydet, duyuruKaydiniOku, duyuruSil } from "@/lib/sunucu/duyuruDeposu";
import { GUNCELLEME_DUYURULARI } from "@/lib/duyurular";

const liste = (kayit) =>
  Response.json({
    yazilanlar: kayit.yazilanlar,
    guncellemeler: GUNCELLEME_DUYURULARI.map((d) => ({ ...d, gizli: kayit.gizlenenler.includes(d.id) })),
  });

async function yonetici() {
  const { kullanici, yanit } = await oturumZorunlu();
  if (yanit) return yanit;
  return kullanici.rol === "admin" ? null : hata("Bu işlem yalnızca öğretmen içindir.", 403);
}

export async function GET() {
  return (await yonetici()) ?? liste(await duyuruKaydiniOku());
}

export async function POST(request) {
  const engel = await yonetici();
  if (engel) return engel;
  const g = await govde(request);
  const sonuc =
    g.islem === "kaydet"
      ? await duyuruKaydet(g)
      : g.islem === "sil"
      ? await duyuruSil(String(g.id ?? ""))
      : g.islem === "gizle"
      ? await duyuruGizle(String(g.id ?? ""), g.gizli === true)
      : { hata: "Geçersiz işlem." };
  return sonuc.hata ? hata(sonuc.hata) : liste(sonuc.kayit);
}
