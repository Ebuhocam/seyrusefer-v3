import { bedelKontrol } from "./kurallar";

// =============================================================
// KÖY GENİŞLETME — köyün çevresindeki sisli dört bölge açılır, her bölgeye iki vakıf eseri kurulur
// Eserler üretimi değiştirmez (denge bozulmaz): köye Huzur, öğrenciye Gayret Puanı getirir.
// Yerleri 3B köyde: components/koy/koy3d/yerlesim.js (GENISLEME_YERLERI), görünüşleri: eserler.js
// =============================================================

export const GENISLEME_HUZUR = 3;
export const ESER_HUZUR = 2;
export const PARSEL_SAYISI = 2;

/** Sıra değiştirilmez: kayıtta bölgenin sırası tutulur */
export const GENISLEME_BOLGELERI = [
  {
    id: "guney",
    ad: "Çınaraltı Mahallesi",
    yon: "Güney",
    level: 2,
    aciklama: "Köy kapısının hemen dışındaki geniş düzlük. Yeni gelen aileler ilk olarak buraya yerleşir.",
    bedel: { erzak: 30, kereste: 30 },
  },
  {
    id: "dogu",
    ad: "Gün Doğusu Mahallesi",
    yon: "Doğu",
    level: 4,
    aciklama: "Sabah güneşini ilk gören yamaç. Kıraathane'nin arkasından yürünür.",
    bedel: { erzak: 45, kereste: 40, tas: 25 },
  },
  {
    id: "bati",
    ad: "Dere Boyu Mahallesi",
    yon: "Batı",
    level: 6,
    aciklama: "Tarlanın güneyinde, dere kıyısındaki bereketli ova.",
    bedel: { erzak: 60, kereste: 55, tas: 40 },
  },
  {
    id: "kuzey",
    ad: "Yayla Mahallesi",
    yon: "Kuzey",
    level: 8,
    aciklama: "Otağ'ın yanından çıkılan serin yayla. Köyün tamamı buradan görünür.",
    bedel: { erzak: 80, kereste: 75, tas: 60 },
  },
];

/** Sıra değiştirilmez: kayıtta eserin sırası (1–8) tutulur */
export const VAKIF_ESERLERI = {
  cesme: {
    ad: "Hayrat Çeşmesi",
    ikon: "💧",
    aciklama: "Yoldan geçen herkese, kurda kuşa bedava su.",
    deger: "Sadaka-i câriye",
    not: "“İnsan ölünce üç şey dışında ameli kesilir: Sadaka-i câriye, faydalanılan ilim ve kendisine dua eden hayırlı evlat.”",
    kaynak: "Müslim, Vasiyyet, 14",
    bedel: { tas: 18, kereste: 8 },
  },
  kus_evi: {
    ad: "Kuş Evi",
    ikon: "🐦",
    aciklama: "Ecdadımız duvarlara minik köşkler yapar, kuşların yuvasını düşünürdü.",
    deger: "Merhamet",
    not: "“Merhamet edenlere Rahmân da merhamet eder. Siz yerdekilere merhamet edin ki göktekiler de size merhamet etsin.”",
    kaynak: "Tirmizî, Birr, 16",
    bedel: { kereste: 18, erzak: 8 },
  },
  imaret: {
    ad: "İmaret (Aşevi)",
    ikon: "🍲",
    aciklama: "Yolcuya, yoksula, öğrenciye her gün sıcak çorba.",
    deger: "Paylaşma",
    not: "“Onlar, kendi canları çektiği hâlde yemeği yoksula, yetime ve esire yedirirler.”",
    kaynak: "İnsân sûresi, 76/8",
    bedel: { erzak: 28, kereste: 16, tas: 10 },
  },
  kutuphane: {
    ad: "Kütüphane",
    ikon: "📚",
    aciklama: "Kitap okumak isteyen herkese açık, sessiz ve aydınlık bir çatı.",
    deger: "İlim",
    not: "“Kim ilim öğrenmek için bir yola girerse Allah ona cennetin yolunu kolaylaştırır.”",
    kaynak: "Müslim, Zikir, 38",
    bedel: { kereste: 28, tas: 16 },
  },
  degirmen: {
    ad: "Yel Değirmeni",
    ikon: "🌾",
    aciklama: "Köylünün buğdayını un eder; rüzgâr bizden, emek senden.",
    deger: "Emek",
    not: "“Hiç kimse kendi elinin emeğinden daha hayırlı bir yemek yememiştir.”",
    kaynak: "Buhârî, Büyû', 15",
    bedel: { kereste: 30, tas: 20, erzak: 8 },
  },
  bahce: {
    ad: "Meyve Bahçesi",
    ikon: "🌳",
    aciklama: "İnsanın da kuşun da yediği her meyve, dikene sevap yazılır.",
    deger: "Ağaç dikmek",
    not: "“Bir Müslüman ağaç diker de ondan insan, hayvan veya kuş yerse bu onun için sadaka olur.”",
    kaynak: "Buhârî, Hars, 1",
    bedel: { erzak: 24, kereste: 10 },
  },
  misafirhane: {
    ad: "Misafirhane",
    ikon: "🛏️",
    aciklama: "Yolda kalana üç gün üç gece bedava yatak ve yemek.",
    deger: "Misafirperverlik",
    not: "“Allah'a ve ahiret gününe iman eden kimse misafirine ikram etsin.”",
    kaynak: "Buhârî, Edeb, 31",
    bedel: { erzak: 20, kereste: 28, tas: 16 },
  },
  sifahane: {
    ad: "Şifahane",
    ikon: "🌿",
    aciklama: "Hastalara su sesi, güzel koku ve ilaçla şifa aranan yer.",
    deger: "Şifa aramak",
    not: "“Allah, şifasını vermediği hiçbir hastalık indirmemiştir.”",
    kaynak: "Buhârî, Tıb, 1",
    bedel: { tas: 30, kereste: 20, erzak: 14 },
  },
};
export const ESER_KODLARI = Object.keys(VAKIF_ESERLERI);
export const genislemeBolgesi = (id) => GENISLEME_BOLGELERI.find((b) => b.id === id) ?? null;

export const BOS_GENISLEME = { acik: [], eserler: {} };

// ---------- KAYIT BİÇİMİ ----------
// "koy_genislik" satırı: envanter = açık bölgeler (1-2-4-8 toplamı)
// "koy_eserler" satırı:  envanter = 8 basamak, her parsele bir basamak (0 boş, 1–8 eser sırası)

/** Oyun durumundaki genişleme → { genislik, eserler } sayıları */
export function genislemePaketle(g) {
  let genislik = 0;
  let eserler = 0;
  GENISLEME_BOLGELERI.forEach((b, i) => {
    if (!g?.acik?.includes(b.id)) return;
    genislik += 2 ** i;
    for (let p = 0; p < PARSEL_SAYISI; p++) {
      const sira = ESER_KODLARI.indexOf(g.eserler?.[b.id]?.[p]) + 1;
      eserler += sira * 10 ** (i * PARSEL_SAYISI + p);
    }
  });
  return { genislik, eserler };
}

export function genislemePaketAc(genislik, eserler) {
  const m = Math.max(0, Math.trunc(Number(genislik) || 0));
  const e = Math.max(0, Math.trunc(Number(eserler) || 0));
  const sonuc = { acik: [], eserler: {} };
  const kullanilan = new Set();
  GENISLEME_BOLGELERI.forEach((b, i) => {
    if (Math.floor(m / 2 ** i) % 2 !== 1) return;
    sonuc.acik.push(b.id);
    sonuc.eserler[b.id] = Array.from({ length: PARSEL_SAYISI }, (_, p) => {
      const kod = ESER_KODLARI[(Math.floor(e / 10 ** (i * PARSEL_SAYISI + p)) % 10) - 1] ?? null;
      if (!kod || kullanilan.has(kod)) return null;
      kullanilan.add(kod);
      return kod;
    });
  });
  return sonuc;
}

// ---------- KURALLAR ----------
/** Bölgenin hâli: açık mı, level yetiyor mu, bedeli karşılanıyor mu */
export function bolgeBilgisi(durum, id) {
  const b = genislemeBolgesi(id);
  if (!b) return null;
  const acik = Boolean(durum.genisleme?.acik?.includes(id));
  const levelYeterli = (durum.level ?? 1) >= b.level;
  const { yeterli, eksik } = bedelKontrol(b.bedel, durum.envanter ?? {});
  const eserler = Array.from({ length: PARSEL_SAYISI }, (_, p) => durum.genisleme?.eserler?.[id]?.[p] ?? null);
  return { ...b, acik, levelYeterli, eksik, acilabilir: !acik && levelYeterli && yeterli, eserler };
}

/** Eserin hâli: nerede kurulu, bedeli karşılanıyor mu */
export function eserBilgisi(durum, kod) {
  const e = Object.hasOwn(VAKIF_ESERLERI, String(kod)) ? VAKIF_ESERLERI[kod] : null;
  if (!e) return null;
  const yer = Object.entries(durum.genisleme?.eserler ?? {}).find(([, liste]) => liste?.includes(kod))?.[0] ?? null;
  const { yeterli, eksik } = bedelKontrol(e.bedel, durum.envanter ?? {});
  return { kod, ...e, yer, eksik, kurulabilir: !yer && yeterli };
}

export const kurulanEserSayisi = (durum) => Object.values(durum.genisleme?.eserler ?? {}).flat().filter(Boolean).length;
