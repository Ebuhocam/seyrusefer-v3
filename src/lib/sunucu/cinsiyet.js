import "server-only";
import { KARAKTER_KODLARI, KARAKTERLER } from "@/lib/oyun/sabitler";

// =============================================================
// KIZ / ERKEK AYRIMI
// Öğrencinin cinsiyeti, seçtiği karakterden gelir (kayıtta Kur'an Ajandam bilgisinden seçilir ve
// oyunda yalnızca kendi cinsiyetindeki karakterler arasında değişebilir). Kız ve erkek öğrenciler:
//  * birbirlerinin birliklerini görmez, katılamaz,
//  * Çınar Altı'nda yalnızca kendi cinsiyetlerinin paylaşımlarını görür,
//  * Genel Harita, Sancak Talimi ve sıralama tablolarında ayrı yarışır.
// Birliğin cinsiyeti, liderinin cinsiyetidir (liderlik yalnızca birlik içinde devredilir).
// =============================================================

/** Kız karakterlerin veritabanındaki indeksleri ("oyuncu_karakter" satırının envanter değeri) */
const KIZ_INDEKSLERI = KARAKTER_KODLARI.map((k, i) => (KARAKTERLER[k]?.cinsiyet === "kiz" ? i : -1)).filter((i) => i >= 0);

/** SQL ifadesi: verilen kullanıcı kimliği ifadesinin cinsiyeti ('kiz' | 'erkek') */
export const cinsiyetSql = (kullaniciIdIfadesi) =>
  `(CASE WHEN COALESCE((SELECT kc.envanter FROM kaynaklar kc WHERE kc.kullanici_id = ${kullaniciIdIfadesi} AND kc.kaynak = 'oyuncu_karakter'), 0) IN (${KIZ_INDEKSLERI.join(",")}) THEN 'kiz' ELSE 'erkek' END)`;

/** SQL ifadesi: birliğin (lider) cinsiyeti; birlikAlias örn. "b" */
export const birlikCinsiyetSql = (birlikAlias) => cinsiyetSql(`${birlikAlias}.lider_id`);

/** Oyun durumundan güvenli cinsiyet */
export const cinsiyetOf = (durum) => (durum?.cinsiyet === "kiz" ? "kiz" : "erkek");
