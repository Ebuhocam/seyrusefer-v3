import { db } from "@/lib/sunucu/db";
import { durumGetir, oyunSaati } from "@/lib/sunucu/oyunDeposu";
import { oturumZorunlu } from "@/lib/sunucu/api";
import { cinsiyetOf, cinsiyetSql } from "@/lib/sunucu/cinsiyet";
import { gecmisPuanEkle } from "@/lib/sunucu/gayretPuani";
import { trHaftaNo } from "@/lib/oyun/kurallar";
import { KARAKTER_KODLARI } from "@/lib/oyun/sabitler";

const GOSTERILEN = 50;
const EN_COK_SATIR = 600;

/** Çocukların tam adı yerine "Ahmet Y." biçimi */
function kisaAd(ad) {
  const parcalar = String(ad ?? "").trim().split(/\s+/).filter(Boolean);
  if (parcalar.length <= 1) return parcalar[0] ?? "Öğrenci";
  const soyad = parcalar.pop();
  return `${parcalar.join(" ")} ${soyad.charAt(0).toLocaleUpperCase("tr")}.`;
}

/**
 * ⭐ Gayret Puanı sıralama tablosu.
 * ?kapsam=hafta|genel  ·  ?grup=sinif|okul|hepsi
 * Kız ve erkek öğrenciler ayrı listelenir; öğrenci yalnızca kendi cinsiyetinin tablosunu görür.
 */
export async function GET(request) {
  const { kullanici, yanit } = await oturumZorunlu();
  if (yanit) return yanit;

  const url = new URL(request.url);
  const kapsam = url.searchParams.get("kapsam") === "genel" ? "genel" : "hafta";
  const istenenGrup = url.searchParams.get("grup");
  const durum = await durumGetir(kullanici.id);
  const hafta = trHaftaNo(oyunSaati(durum));
  const cinsiyet = cinsiyetOf(durum);
  const d = await db();
  // Bir süredir girmeyenler de geçmiş puanlarıyla listede görünsün (her oyuncuya yalnız bir kez)
  try {
    await gecmisPuanEkle(d);
  } catch (e) {
    console.error("Geçmiş gayret puanları eklenemedi", e);
  }
  const ben = await d.prepare("SELECT okul, sinif FROM kullanicilar WHERE id = ?").bind(kullanici.id).first();
  const okulVar = Boolean(ben?.okul);
  const sinifVar = okulVar && Boolean(ben?.sinif);
  let grup = ["sinif", "okul", "hepsi"].includes(istenenGrup) ? istenenGrup : sinifVar ? "sinif" : okulVar ? "okul" : "hepsi";
  if (grup === "sinif" && !sinifVar) grup = okulVar ? "okul" : "hepsi";
  if (grup === "okul" && !okulVar) grup = "hepsi";

  const kosullar = [`(k.rol = 'ogrenci' OR k.id = ?)`, `${cinsiyetSql("k.id")} = ?`];
  const degerler = [kullanici.id, cinsiyet];
  if (grup !== "hepsi") {
    kosullar.push("k.okul = ?");
    degerler.push(ben.okul);
  }
  if (grup === "sinif") {
    kosullar.push("k.sinif = ?");
    degerler.push(ben.sinif);
  }
  const puanIfadesi =
    kapsam === "hafta" ? "(CASE WHEN ph.son_toplama = ? THEN COALESCE(ph.envanter, 0) ELSE 0 END)" : "COALESCE(pt.envanter, 0)";
  const puanDegeri = kapsam === "hafta" ? [hafta] : [];

  const sonuc = await d
    .prepare(
      `SELECT * FROM (
         SELECT k.id, k.ad, k.sinif, COALESCE(od.level, 1) AS level, COALESCE(kr.envanter, 0) AS karakter_idx,
                ${puanIfadesi} AS puan
           FROM kullanicilar k
           LEFT JOIN oyuncu_durumu od ON od.kullanici_id = k.id
           LEFT JOIN kaynaklar kr ON kr.kullanici_id = k.id AND kr.kaynak = 'oyuncu_karakter'
           LEFT JOIN kaynaklar pt ON pt.kullanici_id = k.id AND pt.kaynak = 'gayret_puani'
           LEFT JOIN kaynaklar ph ON ph.kullanici_id = k.id AND ph.kaynak = 'gayret_hafta'
          WHERE ${kosullar.join(" AND ")}
       )
       WHERE puan > 0 OR id = ?
       ORDER BY puan DESC, level DESC, id ASC
       LIMIT ${EN_COK_SATIR}`
    )
    .bind(...puanDegeri, ...degerler, kullanici.id)
    .all();

  // Eşit puanlılar aynı sırayı paylaşır (1, 2, 2, 4 …)
  let oncekiPuan = null;
  let oncekiSira = 0;
  const tum = (sonuc.results ?? []).map((r, i) => {
    const sira = r.puan === oncekiPuan ? oncekiSira : i + 1;
    oncekiPuan = r.puan;
    oncekiSira = sira;
    return {
      sira,
      ad: r.id === kullanici.id ? r.ad : kisaAd(r.ad),
      sinif: r.sinif ?? null,
      level: r.level,
      karakter: KARAKTER_KODLARI[r.karakter_idx] ?? "alp",
      puan: Number(r.puan) || 0,
      ben: r.id === kullanici.id,
    };
  });
  const benimSatir = tum.find((r) => r.ben) ?? null;

  return Response.json({
    kapsam,
    grup,
    okulVar,
    sinifVar,
    okul: ben?.okul ?? null,
    sinif: ben?.sinif ?? null,
    cinsiyet,
    hafta,
    toplamKisi: tum.length,
    liste: tum.slice(0, GOSTERILEN),
    ben: benimSatir,
  });
}
