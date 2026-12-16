import "server-only";
import { BINALAR, GAYRET_PUANLARI } from "@/lib/oyun/sabitler";

// =============================================================
// GEÇMİŞ GAYRET PUANI — Gayret Puanı gelmeden önce oynayanlara bir kerelik puan
// Kayıtlardan geriye dönük bulunabilenler sayılır:
//   • geçilen her level            → levelAtla (100)
//   • her bina yükseltmesi          → binaSeviye × yeni seviye (oyundaki gibi)
//   • görevlerdeki her ilerleme     → gorev (10), bütün levellar
// Hasat, ağaç, mektup gibi günlük işlerin geçmişi tutulmadığı için sayılamaz.
// Yapıldığı, kaynaklar tablosundaki "gayret_gecmis" satırıyla işaretlenir; ikinci kez eklenmez.
// Haftalık puana eklenmez (haftalık sıralama bu haftanın emeğidir).
// =============================================================

// Oyun başında bedava gelen bina seviyeleri puan sayılmaz
const BASLANGIC_BINA_PUANI = Object.values(BINALAR).reduce((t, b) => {
  const s = Number(b.baslangicSeviye) || 0;
  return t + (s * (s + 1)) / 2;
}, 0);

/**
 * Henüz geçmiş puanı eklenmemiş oyunculara ekler. kullaniciId verilirse yalnızca ona.
 * Var olan puanın üstüne eklenir (bugün kazanılan puan kaybolmaz).
 */
export async function gecmisPuanEkle(d, kullaniciId = null) {
  const kosul = `NOT EXISTS (SELECT 1 FROM kaynaklar x WHERE x.kullanici_id = k.id AND x.kaynak = 'gayret_gecmis')
                 ${kullaniciId != null ? "AND k.id = ?5" : ""}`;
  const puanSql = `MAX(0,
      (COALESCE(o.level, 1) - 1) * ?1
      + ?2 * (COALESCE((SELECT SUM(b.seviye * (b.seviye + 1) / 2) FROM binalar b WHERE b.kullanici_id = k.id), 0) - ?3)
      + ?4 * COALESCE((SELECT SUM(g.ilerleme) FROM gorev_ilerlemesi g WHERE g.kullanici_id = k.id), 0))`;
  const bagla = (st) => {
    const args = [GAYRET_PUANLARI.levelAtla, GAYRET_PUANLARI.binaSeviye, BASLANGIC_BINA_PUANI, GAYRET_PUANLARI.gorev];
    if (kullaniciId != null) args.push(kullaniciId);
    return st.bind(...args);
  };
  await d.batch([
    bagla(
      d.prepare(
        `INSERT INTO kaynaklar (kullanici_id, kaynak, envanter, son_toplama)
         SELECT k.id, 'gayret_puani', ${puanSql}, 0
           FROM kullanicilar k JOIN oyuncu_durumu o ON o.kullanici_id = k.id
          WHERE ${kosul}
         ON CONFLICT(kullanici_id, kaynak) DO UPDATE SET envanter = kaynaklar.envanter + excluded.envanter`
      )
    ),
    // İşaret: puanı eklenen herkese (oyuna hiç başlamamışlar oyuna başlayınca durumOku'da işaretlenir)
    bagla(
      d.prepare(
        `INSERT OR IGNORE INTO kaynaklar (kullanici_id, kaynak, envanter, son_toplama)
         SELECT k.id, 'gayret_gecmis', ${puanSql}, 0
           FROM kullanicilar k JOIN oyuncu_durumu o ON o.kullanici_id = k.id
          WHERE ${kosul}`
      )
    ),
  ]);
}
