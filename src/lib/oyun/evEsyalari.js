// =============================================================
// KENDİ EVİM — EŞYA LİSTESİ VE KURALLARI
// - Odada 11 sabit yer var; her yerin bir başlangıç eşyası ve satın alınabilen seçenekleri bulunur.
// - Eşya odun / taş / mahsulle bir kez alınır, levelle açılır. Alınan eşyalar arasında geçiş bedavadır.
// - Eşya yalnız evi güzelleştirir: Gayret Puanı ve Huzur VERMEZ (sıralama alışverişle değişmesin).
// - Bedel değişirse `npm run denge` çalıştırılmalı.
//
// Kayıt: `kaynaklar` tablosunda tek satır (`ev_esyalari`); her yer sayının bir basamağıdır (16'lık).
// (Simgeler Windows 10'da da görünen eski emojilerden seçilir; yenileri boş kutu çıkar.)
// Bu yüzden: yerlerin ve seçeneklerin SIRASI DEĞİŞTİRİLMEZ, yenisi yalnız sona eklenir
// (en çok 13 yer; yer başına başlangıç eşyası + 4 seçenek).
// =============================================================
import { bedelKontrol } from "./kurallar";

export const EV_YERLERI = [
  {
    id: "hali",
    ad: "Halı",
    ikon: "🧶",
    secenekler: [
      { ad: "Hasır Örtü", renk: ["#d8bd85", "#a98a50"] },
      { ad: "Yörük Kilimi", renk: ["#8e1f22", "#d39a3a"], level: 1, bedel: { erzak: 10, kereste: 6 } },
      { ad: "Selçuklu Halısı", renk: ["#1d3f73", "#e6d6ad"], level: 4, bedel: { erzak: 20, kereste: 10 } },
      { ad: "Uşak Madalyon Halısı", renk: ["#7c1d22", "#1f5a50"], level: 7, bedel: { erzak: 34, kereste: 14, tas: 8 } },
    ],
  },
  {
    id: "sedir",
    ad: "Sedir",
    ikon: "🛋️",
    secenekler: [
      { ad: "Yer Minderleri", renk: ["#a8542f", "#c99a3e"] },
      { ad: "Ahşap Sedir", renk: ["#8b2430", "#a9764a"], level: 2, bedel: { kereste: 14, erzak: 6 } },
      { ad: "Köşe Sedir", renk: ["#176a74", "#e0b75e"], level: 5, bedel: { kereste: 24, erzak: 12 } },
      { ad: "Oymalı Divan", renk: ["#1f6a45", "#d9ac46"], level: 8, bedel: { kereste: 36, erzak: 18, tas: 6 } },
    ],
  },
  {
    id: "ocak",
    ad: "Ocak",
    ikon: "🔥",
    secenekler: [
      { ad: "Sade Taş Ocak", renk: ["#a59c8c", "#6d6457"] },
      { ad: "Yaşmaklı Ocak", renk: ["#f3ead9", "#b98a62"], level: 3, bedel: { tas: 14, kereste: 6 } },
      { ad: "Çinili Ocak", renk: ["#0f8f96", "#15356f"], level: 6, bedel: { tas: 26, kereste: 8 } },
      { ad: "Oyma Mermer Ocak", renk: ["#eee9df", "#d2a641"], level: 10, bedel: { tas: 46, kereste: 14 } },
    ],
  },
  {
    id: "perde",
    ad: "Perde",
    ikon: "🧵",
    secenekler: [
      { ad: "Perdesiz Pencere", renk: ["#bfe0ef", "#a9764a"] },
      { ad: "Keten Perde", renk: ["#f4ead2", "#d9c49a"], level: 1, bedel: { erzak: 8, kereste: 4 } },
      { ad: "Çiçekli Basma Perde", renk: ["#f7e6e1", "#c2445a"], level: 4, bedel: { erzak: 18, kereste: 6 } },
      { ad: "Kadife Perde", renk: ["#7a1b33", "#d9ac46"], level: 7, bedel: { erzak: 34, kereste: 10 } },
    ],
  },
  {
    id: "kandil",
    ad: "Kandil",
    ikon: "🏮",
    secenekler: [
      { ad: "Demir Fener", renk: ["#4a4643", "#ffce73"] },
      { ad: "Bakır Fener", renk: ["#c0713e", "#ffd98a"], level: 2, bedel: { tas: 6, kereste: 8 } },
      { ad: "Renkli Cam Kandiller", renk: ["#1f7fb8", "#d9483b"], level: 5, bedel: { tas: 16, erzak: 14 } },
      { ad: "Kandil Avizesi", renk: ["#d9ac46", "#fff0c2"], level: 8, bedel: { tas: 28, erzak: 24 } },
    ],
  },
  {
    id: "sofra",
    ad: "Sofra",
    ikon: "🍵",
    secenekler: [
      { ad: "Yer Sofrası", renk: ["#c9a06a", "#b5473a"] },
      { ad: "Ceviz Sehpa", renk: ["#7a4b2a", "#c0703a"], level: 2, bedel: { kereste: 12, erzak: 4 } },
      { ad: "Bakır Sini ve Semaver", renk: ["#c97b45", "#e9b65a"], level: 4, bedel: { kereste: 10, tas: 12, erzak: 8 } },
      { ad: "Sedef Kakmalı Sehpa", renk: ["#4a2c1c", "#e9eef0"], level: 7, bedel: { kereste: 32, tas: 16, erzak: 8 } },
    ],
  },
  {
    id: "masa",
    ad: "Ders Masası",
    ikon: "📚",
    secenekler: [
      { ad: "Rahle ve Minder", renk: ["#a9764a", "#c99a3e"] },
      { ad: "Çam Masa", renk: ["#d3a566", "#8a6238"], level: 2, bedel: { kereste: 14, erzak: 4 } },
      { ad: "Çekmeceli Ceviz Masa", renk: ["#7a4b2a", "#d2a641"], level: 5, bedel: { kereste: 28, tas: 6 } },
      { ad: "Âlim Masası", renk: ["#5a3420", "#2f6f6a"], level: 8, bedel: { kereste: 40, tas: 14, erzak: 6 } },
    ],
  },
  {
    id: "raf",
    ad: "Duvar Rafı",
    ikon: "🏺",
    secenekler: [
      { ad: "Boş Raf", renk: ["#a9764a", "#e8dcc4"] },
      { ad: "Toprak Testiler", renk: ["#b8683a", "#d79a63"], level: 2, bedel: { kereste: 6, erzak: 8 } },
      { ad: "Bakır Takım", renk: ["#c97b45", "#8d4c24"], level: 5, bedel: { tas: 20, kereste: 10 } },
      { ad: "Ceviz Kitaplık", renk: ["#5a3420", "#a5432b"], level: 7, bedel: { kereste: 40, erzak: 14 } },
    ],
  },
  {
    id: "duvar",
    ad: "Duvar Süsü",
    ikon: "🖼️",
    secenekler: [
      { ad: "Sade Duvar", renk: ["#f3ead9", "#e0d3ba"] },
      { ad: "Duvar Kilimi", renk: ["#1d5a63", "#c98a2e"], level: 3, bedel: { erzak: 12, kereste: 4 } },
      { ad: "Çini Pano", renk: ["#15356f", "#0f8f96"], level: 6, bedel: { tas: 24, kereste: 8 } },
      { ad: "Besmele Levhası", renk: ["#123a2c", "#e0b548"], level: 8, bedel: { kereste: 26, tas: 14, erzak: 14 } },
    ],
  },
  {
    id: "kose",
    ad: "Pencere Köşesi",
    ikon: "🌿",
    secenekler: [
      { ad: "Odun Sepeti", renk: ["#b08a52", "#7a5534"] },
      { ad: "Sardunya Saksıları", renk: ["#d8362b", "#4f8a3c"], level: 1, bedel: { erzak: 6, kereste: 6 } },
      { ad: "Çeyiz Sandığı", renk: ["#1d5a63", "#d2a641"], level: 4, bedel: { kereste: 24, erzak: 8 } },
      { ad: "Tekir'in Minderi", renk: ["#b98b5a", "#a8322a"], level: 6, bedel: { erzak: 32, kereste: 8 } },
    ],
  },
  {
    id: "boya",
    ad: "Duvar Boyası",
    ikon: "🎨",
    secenekler: [
      { ad: "Kireç Badana", renk: ["#f6efdf", "#e6dcc6"] },
      { ad: "Buğday Sarısı", renk: ["#edc987", "#c98a3a"], level: 2, bedel: { erzak: 10, kereste: 4 } },
      { ad: "Çivit Mavisi", renk: ["#8fb4cf", "#2f5f94"], level: 4, bedel: { erzak: 16, tas: 10 } },
      { ad: "Kalem İşi Süsleme", renk: ["#dfe7d2", "#a5432b"], level: 9, bedel: { erzak: 30, tas: 24, kereste: 10 } },
    ],
  },
];

const YER_HARITASI = Object.fromEntries(EV_YERLERI.map((y) => [y.id, y]));

/** Bir yerin şu anki eşyası ve sahip olunanlar (başlangıç eşyası hep sahip sayılır) */
export function yerDurumu(evEsyalari, yerId) {
  const k = evEsyalari?.[yerId];
  const sahip = new Set([0, ...(k?.sahip ?? [])]);
  const secili = sahip.has(k?.secili) ? k.secili : 0;
  return { secili, sahip };
}

/** Odada görünecek eşyalar: { hali: 1, sedir: 0, … } */
export const secilenEsyalar = (evEsyalari) =>
  Object.fromEntries(EV_YERLERI.map((y) => [y.id, yerDurumu(evEsyalari, y.id).secili]));

/** Seçeneğin durumu: benim mi, kullanılıyor mu, level ve kaynak yeterli mi */
export function esyaBilgisi(durum, yerId, indeks) {
  const secenek = YER_HARITASI[yerId]?.secenekler[indeks];
  if (!secenek) return null;
  const { secili, sahip } = yerDurumu(durum.evEsyalari, yerId);
  const kaynak = bedelKontrol(secenek.bedel ?? {}, durum.envanter ?? {});
  const benim = sahip.has(indeks);
  const levelYeterli = (durum.level ?? 1) >= (secenek.level ?? 1);
  return {
    ...secenek,
    benim,
    kullaniliyor: secili === indeks,
    levelYeterli,
    eksik: kaynak.eksik,
    alinabilir: !benim && levelYeterli && kaynak.yeterli,
  };
}

/** Öğrencinin satın aldığı eşya sayısı / alınabilecek toplam */
export function evEsyaSayisi(evEsyalari) {
  let alinan = 0;
  let toplam = 0;
  for (const y of EV_YERLERI) {
    alinan += yerDurumu(evEsyalari, y.id).sahip.size - 1;
    toplam += y.secenekler.length - 1;
  }
  return { alinan, toplam };
}

/**
 * Eşyayı yerine koyar; sahip değilse ve `satinAl` istendiyse önce bedelini öder.
 * (satinAl ayrı istenir: yanlış dokunuş kaynak harcatmasın.)
 */
export function evEsyasiSec(d, yerId, indeks, satinAl = false) {
  const yer = Object.hasOwn(YER_HARITASI, String(yerId)) ? YER_HARITASI[yerId] : null;
  const i = Number(indeks);
  if (!yer || !Number.isInteger(i) || !yer.secenekler[i]) return { hata: "Böyle bir eşya yok." };
  const b = esyaBilgisi(d, yer.id, i);
  const { sahip } = yerDurumu(d.evEsyalari, yer.id);
  let envanter = d.envanter;
  if (!b.benim) {
    if (!satinAl) return { hata: "Bu eşya henüz senin değil." };
    if (!b.levelYeterli) return { hata: `“${b.ad}” Level ${b.level}'de açılır.` };
    if (!b.alinabilir) {
      const ad = { erzak: "Mahsul", kereste: "Odun", tas: "Taş" };
      return { hata: `Yetersiz kaynak: ${Object.entries(b.eksik).map(([k, m]) => `${m} ${ad[k]}`).join(", ")} daha gerekiyor.` };
    }
    envanter = { ...d.envanter };
    for (const [k, m] of Object.entries(b.bedel)) envanter[k] = (envanter[k] ?? 0) - m;
    sahip.add(i);
  }
  return {
    durum: {
      ...d,
      envanter,
      evEsyalari: {
        ...(d.evEsyalari ?? {}),
        [yer.id]: { secili: i, sahip: [...sahip].filter((x) => x > 0).sort((a, c) => a - c) },
      },
    },
    sonuc: {
      yer: yer.id,
      indeks: i,
      yeni: !b.benim,
      mesaj: b.benim ? `${yer.ikon} ${b.ad} odana yerleşti.` : `✨ Hayırlı olsun! ${b.ad} artık senin.`,
    },
  };
}

// ---------- Kayıt biçimi (tek satır, iki sayı) ----------
/** { hali: {secili, sahip} … } → { secili: sayı, sahip: sayı } */
export function esyaPaketle(evEsyalari) {
  let secili = 0;
  let sahip = 0;
  let basamak = 1;
  for (const y of EV_YERLERI) {
    const d = yerDurumu(evEsyalari, y.id);
    secili += d.secili * basamak;
    for (const i of d.sahip) if (i > 0) sahip += 2 ** (i - 1) * basamak;
    basamak *= 16;
  }
  return { secili, sahip };
}

export function esyaPaketAc(seciliSayi, sahipSayi) {
  let s = Math.max(0, Number(seciliSayi) || 0);
  let h = Math.max(0, Number(sahipSayi) || 0);
  const sonuc = {};
  for (const y of EV_YERLERI) {
    const maske = h % 16;
    const secili = s % 16;
    s = Math.floor(s / 16);
    h = Math.floor(h / 16);
    const sahip = [];
    for (let i = 1; i < y.secenekler.length; i++) if (Math.floor(maske / 2 ** (i - 1)) % 2 === 1) sahip.push(i);
    if (sahip.length) sonuc[y.id] = { secili: sahip.includes(secili) ? secili : 0, sahip };
  }
  return sonuc;
}
