import "server-only";
import { db } from "./db";
import { turkiyeGunBasi } from "./ayarlarDeposu";
import { levelGorevTanimlari } from "@/lib/oyun/gorevler";

const GUN_MS = 24 * 60 * 60 * 1000;

/**
 * Öğrencilerin ilerleme özeti (öğretmen paneli ve danışman sayfası).
 * danismanKaId verilirse yalnızca o danışmanın (Kur'an Ajandam'daki) öğrencileri gelir.
 */
export async function sinifDurumu(kayitli, { danismanKaId = null } = {}) {
  const d = await db();
  const haftaBasi = turkiyeGunBasi() - 6 * GUN_MS;
  const filtre = danismanKaId ? "k.danisman_ka_id = ?2" : "k.rol NOT IN ('admin', 'danisman')";
  const ifade = d.prepare(
    `SELECT k.id, k.ad, k.kullanici_adi, k.rol, k.okul, k.sinif, k.danisman_ad, COALESCE(o.level, 1) AS level,
            (SELECT MAX(guncelleme) FROM gorev_ilerlemesi WHERE kullanici_id = k.id) AS gorev_son,
            (SELECT MAX(guncelleme) FROM namaz_cetelesi WHERE kullanici_id = k.id) AS namaz_son,
            (SELECT MAX(olusturma) FROM oturumlar WHERE kullanici_id = k.id) AS son_giris,
            (SELECT COUNT(*) FROM gorev_ilerlemesi WHERE kullanici_id = k.id AND tamamlandi >= ?1) AS hafta_tamam,
            (SELECT COUNT(*) FROM gorev_ilerlemesi WHERE kullanici_id = k.id AND level = COALESCE(o.level, 1) AND tamamlandi IS NOT NULL) AS level_tamam,
            (SELECT b.ad FROM birlik_uyeleri u JOIN birlikler b ON b.id = u.birlik_id WHERE u.kullanici_id = k.id) AS birlik_ad
       FROM kullanicilar k
       LEFT JOIN oyuncu_durumu o ON o.kullanici_id = k.id
      WHERE ${filtre}
      ORDER BY k.ad COLLATE NOCASE ASC
      LIMIT 300`
  );
  const satirlar = await (danismanKaId ? ifade.bind(haftaBasi, danismanKaId) : ifade.bind(haftaBasi)).all();

  return (satirlar.results ?? []).map((s) => {
    const sonEtkinlik = Math.max(Number(s.gorev_son) || 0, Number(s.namaz_son) || 0) || null;
    const toplam = levelGorevTanimlari(s.level, kayitli).length;
    return {
      id: s.id,
      ad: s.ad,
      kullaniciAdi: s.kullanici_adi,
      okul: s.okul ?? null,
      sinif: s.sinif ?? null,
      danisman: s.danisman_ad ?? null,
      level: s.level,
      sonEtkinlik,
      sonGiris: s.son_giris ?? null,
      haftaGorev: s.hafta_tamam ?? 0,
      levelGorevTamam: Math.min(s.level_tamam ?? 0, toplam),
      levelGorevToplam: toplam,
      birlik: s.birlik_ad ?? null,
    };
  });
}
