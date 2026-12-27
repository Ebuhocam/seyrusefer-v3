// =============================================================
// DUYURU PANOSU — oyunla birlikte gelen güncelleme duyuruları.
// Hoca'nın yönetim panelinden yazdığı duyurular veritabanında durur (bkz. sunucu/duyuruDeposu.js);
// ikisi panoda tarihe göre birlikte görünür.
// Yeni güncelleme duyurusu en ÜSTE eklenir; "id" bir daha değişmez (öğrencinin gördüğü kayıt budur).
// =============================================================
export const DUYURU_SINIRLARI = { baslik: 70, metin: 900, enCok: 40 };

export const DUYURU_IKONLARI = ["📢", "🎉", "✨", "🏡", "🕌", "📚", "🏆", "⚠️", "🌙", "🎁"];

export const GUNCELLEME_DUYURULARI = [
  {
    id: "g-2026-12-28-evler",
    ikon: "🏡",
    baslik: "Evler artık 3 boyutlu!",
    tarih: "2026-12-28T00:30:00+03:00",
    metin: "Köyümüz güzelleşiyor. Son güncellemeyle gelenler:",
    maddeler: [
      { ikon: "🚪", metin: "Komşu evlerine gir, odalarında kendi gözünden gez. Her evde yatak odası, mutfak ve banyo var." },
      { ikon: "👀", metin: "Komşunun odasını güzelleştirmeden önce yeni hâline bedava bak." },
      { ikon: "🛋️", metin: "Kendi Evim'i döşe: halı, sedir, ocak, kandil… Beğendiğini seç." },
      { ikon: "🌳", metin: "Köy Meydanı baştan yapıldı: ulu çınar, şadırvan ve cumbalı evler." },
      { ikon: "✏️", metin: "Yeni kız karakterler geldi. Karakterini üstteki resmine dokunup değiştirebilirsin." },
      { ikon: "⚡", metin: "Evde eşya değiştirirken yaşanan takılma giderildi." },
    ],
  },
];

/** Panoda görünecek duyurular: oyunun kendi duyuruları + Hoca'nın yazdıkları, en yeni en üstte */
export function duyurulariBirlestir({ yazilanlar = [], gizlenenler = [] } = {}) {
  const gizli = new Set(gizlenenler);
  return [...GUNCELLEME_DUYURULARI.map((d) => ({ ...d, tur: "guncelleme" })), ...yazilanlar.map((d) => ({ ...d, tur: "hoca" }))]
    .filter((d) => !gizli.has(d.id))
    .sort((a, b) => Date.parse(b.tarih) - Date.parse(a.tarih));
}
