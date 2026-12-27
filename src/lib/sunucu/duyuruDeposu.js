import "server-only";
import { db } from "./db";
import { DUYURU_IKONLARI, DUYURU_SINIRLARI, GUNCELLEME_DUYURULARI } from "@/lib/duyurular";

// Duyurular `oyun_ayarlari` tablosunda tek satırda durur (yeni tablo ve veritabanı geçişi gerekmez).
const ANAHTAR = "duyurular";

/** { yazilanlar: [{id, ikon, baslik, metin, tarih}], gizlenenler: [id] } */
export async function duyuruKaydiniOku() {
  const d = await db();
  const s = await d.prepare("SELECT deger_json FROM oyun_ayarlari WHERE anahtar = ?").bind(ANAHTAR).first();
  let v = null;
  try {
    v = s ? JSON.parse(s.deger_json) : null;
  } catch {
    v = null;
  }
  return {
    yazilanlar: Array.isArray(v?.yazilanlar) ? v.yazilanlar : [],
    gizlenenler: Array.isArray(v?.gizlenenler) ? v.gizlenenler : [],
  };
}

async function yaz(kayit) {
  const d = await db();
  await d
    .prepare(
      `INSERT INTO oyun_ayarlari (anahtar, deger_json, guncelleme) VALUES (?1, ?2, ?3)
       ON CONFLICT(anahtar) DO UPDATE SET deger_json = ?2, guncelleme = ?3`
    )
    .bind(ANAHTAR, JSON.stringify(kayit), Date.now())
    .run();
  return kayit;
}

const kirp = (v, n) => String(v ?? "").trim().slice(0, n);

/** Yeni duyuru ekler ya da var olanı düzeltir (düzeltilen duyuru öğrencilere yeniden "yeni" görünmez) */
export async function duyuruKaydet({ id, ikon, baslik, metin }) {
  const b = kirp(baslik, DUYURU_SINIRLARI.baslik);
  const m = kirp(metin, DUYURU_SINIRLARI.metin);
  if (!b) return { hata: "Duyurunun başlığını yazın." };
  if (!m) return { hata: "Duyurunun metnini yazın." };
  const kayit = await duyuruKaydiniOku();
  const i = DUYURU_IKONLARI.includes(ikon) ? ikon : DUYURU_IKONLARI[0];
  if (id) {
    const eski = kayit.yazilanlar.find((d) => d.id === id);
    if (!eski) return { hata: "Bu duyuru bulunamadı." };
    Object.assign(eski, { ikon: i, baslik: b, metin: m });
  } else {
    kayit.yazilanlar.unshift({ id: `h-${crypto.randomUUID()}`, ikon: i, baslik: b, metin: m, tarih: new Date().toISOString() });
    kayit.yazilanlar = kayit.yazilanlar.slice(0, DUYURU_SINIRLARI.enCok);
  }
  return { kayit: await yaz(kayit) };
}

/** Hoca'nın yazdığı duyuruyu siler */
export async function duyuruSil(id) {
  const kayit = await duyuruKaydiniOku();
  kayit.yazilanlar = kayit.yazilanlar.filter((d) => d.id !== id);
  return { kayit: await yaz(kayit) };
}

/** Oyunla gelen güncelleme duyurusunu panodan gizler ya da geri gösterir */
export async function duyuruGizle(id, gizli) {
  if (!GUNCELLEME_DUYURULARI.some((d) => d.id === id)) return { hata: "Bu duyuru bulunamadı." };
  const kayit = await duyuruKaydiniOku();
  kayit.gizlenenler = kayit.gizlenenler.filter((x) => x !== id);
  if (gizli) kayit.gizlenenler.push(id);
  return { kayit: await yaz(kayit) };
}
