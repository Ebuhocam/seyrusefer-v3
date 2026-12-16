import "server-only";
import { durumOku, durumYaz } from "./oyunDeposu";
import { ekTablolariHazirla } from "./ekTablolar";
import { baslangicDurumu } from "@/lib/oyun/eylemler";
import { KARAKTER_KODLARI, KARAKTERLER } from "@/lib/oyun/sabitler";

/** Öğrenciyi birliğinden çıkarır (lider ise liderlik en eski üyeye geçer, son üyeyse birlik dağılır) */
function birliktenAyrilIfadeleri(d, kullaniciId, birlikId) {
  return [
    d.prepare("DELETE FROM birlik_uyeleri WHERE kullanici_id = ?").bind(kullaniciId),
    d
      .prepare(
        `UPDATE birlikler
            SET lider_id = COALESCE(
                  (SELECT kullanici_id FROM birlik_uyeleri WHERE birlik_id = ?1 ORDER BY katilma ASC, kullanici_id ASC LIMIT 1),
                  lider_id)
          WHERE id = ?1 AND lider_id = ?2`
      )
      .bind(birlikId, kullaniciId),
    d.prepare("DELETE FROM birlikler WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM birlik_uyeleri WHERE birlik_id = ?1)").bind(birlikId),
  ];
}

/**
 * Bir öğrencinin oyun ilerlemesini TAMAMEN sıfırlar: level, binalar, kaynaklar, işçiler, tarla,
 * görevler, namaz çetelesi, ders çalışma kayıtları, Gayret Puanı ve birlik üyeliği.
 * Hesap (kullanıcı adı, şifre, okul, sınıf) ve seçtiği karakter korunur; Çınar Altı paylaşımları silinmez.
 */
export async function ogrenciIlerlemesiniSifirla(d, kullaniciId) {
  await ekTablolariHazirla(d);
  const eski = await durumOku(kullaniciId);
  const uyelik = await d.prepare("SELECT birlik_id FROM birlik_uyeleri WHERE kullanici_id = ?").bind(kullaniciId).first();
  await d.batch([
    ...(uyelik ? birliktenAyrilIfadeleri(d, kullaniciId, uyelik.birlik_id) : []),
    d.prepare("DELETE FROM gorev_ilerlemesi WHERE kullanici_id = ?").bind(kullaniciId),
    d.prepare("DELETE FROM namaz_cetelesi WHERE kullanici_id = ?").bind(kullaniciId),
    d.prepare("DELETE FROM kaynaklar WHERE kullanici_id = ?").bind(kullaniciId),
    d.prepare("DELETE FROM binalar WHERE kullanici_id = ?").bind(kullaniciId),
    d.prepare("DELETE FROM oyuncu_durumu WHERE kullanici_id = ?").bind(kullaniciId),
    d.prepare("DELETE FROM ders_calisma WHERE kullanici_id = ?").bind(kullaniciId),
    d.prepare("DELETE FROM talim_kullanim WHERE kullanici_id = ?").bind(kullaniciId),
    d.prepare("DELETE FROM talim_duello WHERE kullanici_id = ?").bind(kullaniciId),
    d.prepare("DELETE FROM takas_teklifleri WHERE veren_id = ? AND durum = 'acik'").bind(kullaniciId),
  ]);
  await durumYaz(kullaniciId, baslangicDurumu(Date.now(), eski?.cinsiyet ?? "erkek", eski?.karakter ?? null));
}

/**
 * Öğrencinin cinsiyetini düzeltir (kayıtta yanlış seçildiyse). Karakteri o cinsiyetin ilk karakterine geçer;
 * öteki cinsiyetin birliğindeyse birlikten çıkarılır.
 */
export async function ogrenciCinsiyetiniDegistir(d, kullaniciId, cinsiyet) {
  const yeni = cinsiyet === "kiz" ? "kiz" : "erkek";
  const karakter = yeni === "kiz" ? "elif" : "ahmet";
  const indeks = Math.max(0, KARAKTER_KODLARI.indexOf(karakter));
  if (KARAKTERLER[karakter]?.cinsiyet !== yeni) throw new Error("Karakter tablosu bozuk");
  await d
    .prepare(
      `INSERT INTO kaynaklar (kullanici_id, kaynak, envanter, son_toplama) VALUES (?1, 'oyuncu_karakter', ?2, 0)
       ON CONFLICT(kullanici_id, kaynak) DO UPDATE SET envanter = ?2`
    )
    .bind(kullaniciId, indeks)
    .run();
  // Birlikte başka üyeler varsa (onlar eski cinsiyetten) öğrenci birlikten çıkar; birliğin tek üyesiyse
  // birlik onunla birlikte kalır (birliğin cinsiyeti liderinden geldiği için kendiliğinden düzelir).
  const uyelik = await d
    .prepare(
      `SELECT u.birlik_id, (SELECT COUNT(*) FROM birlik_uyeleri x WHERE x.birlik_id = u.birlik_id) AS uye_sayisi
         FROM birlik_uyeleri u WHERE u.kullanici_id = ?`
    )
    .bind(kullaniciId)
    .first();
  if (uyelik && Number(uyelik.uye_sayisi) > 1) {
    await d.batch(birliktenAyrilIfadeleri(d, kullaniciId, uyelik.birlik_id));
  }
}
