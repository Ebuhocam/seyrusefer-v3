import { db } from "@/lib/sunucu/db";
import { govde, hata, oturumZorunlu } from "@/lib/sunucu/api";
import { ASFA, kaDanismanlari, okulCoz, sinifDuzelt } from "@/lib/sunucu/kuranAjandam";

// Okul / sınıf / danışman bilgisini kaydeder (eski hesapların ilk girişte doldurduğu form)
export async function POST(request) {
  const { kullanici, yanit } = await oturumZorunlu();
  if (yanit) return yanit;
  const g = await govde(request);
  const okul = okulCoz(g.okulTur, g.okulAd);
  if (okul.hata) return hata(okul.hata);
  const sinif = sinifDuzelt(g.sinif);
  const d = await db();

  // Kur'an Ajandam'a bağlı hesapta danışman oradan gelir; burada yalnızca okul ve sınıf değişir
  let danismanKaId = kullanici.danisman_ka_id ?? null;
  let danismanAd = kullanici.danisman_ad ?? null;
  if (!kullanici.ka_id) {
    danismanKaId = null;
    danismanAd = null;
    const secilen = String(g.danismanKaId ?? "");
    if (okul.okul === ASFA && secilen) {
      const dn = (await kaDanismanlari()).find((x) => x.kaId === secilen);
      if (!dn) return hata("Seçilen danışman bulunamadı; listeyi yenileyip tekrar dene.");
      danismanKaId = dn.kaId;
      danismanAd = dn.ad;
    }
  }

  await d
    .prepare("UPDATE kullanicilar SET okul = ?, sinif = ?, danisman_ka_id = ?, danisman_ad = ? WHERE id = ?")
    .bind(okul.okul, sinif || null, danismanKaId, danismanAd, kullanici.id)
    .run();
  return Response.json({ tamam: true });
}
