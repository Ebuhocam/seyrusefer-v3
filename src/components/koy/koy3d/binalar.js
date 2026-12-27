import * as THREE from "three";
import { sivriKemer, yumusakAdim } from "../meydan3d/araclar";
import { kupKur, sadirvanKur, siniKur, tezgahKur } from "../meydan3d/yapilar";
import {
  ACIK_AHSAP, AHSAP, KOYU_AHSAP, ah, baca, besikCati, fener, fenerDiregi, kapi, kirmaCati, kumas, kursunKubbe, odunIstifi, pencere, sancak,
} from "./parcalar";
import { BINA_YERLERI } from "./yerlesim";

// =============================================================
// 3B KÖY — binalar ve seviyeleri (eski resimlerdeki yapıların üç boyutlu hâli)
// Her yapı kendi ölçüsünde kurulur: ön yüzü +z, tabanı y = 0
// =============================================================

const duvarGolge = (y0, y1) => (x, y) => (0.78 + 0.22 * yumusakAdim(y0, y0 + 0.7, y)) * (1 - 0.34 * yumusakAdim(y1 - 0.6, y1, y));

// ---------- KÖY EVLERİ ----------
const EV_RENKLERI = {
  kendi_evim: { siva: 0xfff3dc, yan: 0xf6c98e, kepenk: 0x2f7f86, kapi: 0x1f6d78, cicek: 0xe03a34 },
  ev1: { siva: 0xfbe6c4, yan: 0xeec08a, kepenk: 0x8a5a3a, kapi: 0x8a5a3a, cicek: 0xf5b03a },
  ev2: { siva: 0xf3f0e4, yan: 0xe3d2b0, kepenk: 0x5f7f52, kapi: 0x6b4a33, cicek: 0xf07a9a },
  ev3: { siva: 0xf6dcc6, yan: 0xe6b48e, kepenk: 0x9a4a38, kapi: 0x7a3f2c, cicek: 0xe03a34 },
  ev4: { siva: 0xe6ecea, yan: 0xc9d6d2, kepenk: 0x4f6f8a, kapi: 0x4a5f78, cicek: 0xf5b03a },
  ev5: { siva: 0xfff0c8, yan: 0xf0cf86, kepenk: 0x7a5a3a, kapi: 0x8a5a3a, cicek: 0xf07a9a },
};

export function evKur(T, M, id, kat) {
  const R = EV_RENKLERI[id] ?? EV_RENKLERI.ev1;
  const w = 5.4;
  const d = 4.7;
  const kh = 2.35;
  const tb = 0.55;
  T.kutu(M.tas, w + 0.12, tb + 0.1, d + 0.12, { k: [0, tb / 2, 0], uv: 1.7, golge: (x, y) => 0.7 + 0.3 * yumusakAdim(0, 0.5, y) });
  for (let i = 0; i < kat; i++) {
    const tas = i * 0.16; // üst katlar dışa taşar
    const y0 = tb + i * kh;
    const kw = w + tas * 2;
    const kd = d + tas * 2;
    const g = duvarGolge(y0, y0 + kh);
    const altTas = kat === 3 && i === 0;
    // Ön/arka sıva ile yan duvar farklı tonda: köşeler yukarıdan okunur
    T.ekle(altTas ? M.tas : M.siva, new THREE.BoxGeometry(kw, kh, kd, 1, 4, 1), {
      k: [0, y0 + kh / 2, 0], uv: altTas ? 1.8 : 2.4, golge: g,
      boya: (c, x) => c.set(Math.abs(x) > kw / 2 - 0.01 ? R.yan : altTas ? 0xfff0dc : R.siva),
    });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.2, kh, 0.2, { k: [(sx * kw) / 2, y0 + kh / 2, (sz * kd) / 2], ...ah(KOYU_AHSAP) });
    T.kutu(M.ahsap, kw + 0.26, 0.17, kd + 0.26, { k: [0, y0 + kh, 0], ...ah(KOYU_AHSAP), golge: () => 0.85 });
    if (i > 0) {
      for (const sx of [-1, 1]) {
        T.kiris(M.ahsap, [(sx * kw) / 2, y0 + 0.05, kd / 2 + 0.02], [sx * (kw / 2 - 0.62), y0 + 0.75, kd / 2 + 0.02], 0.1, ah(KOYU_AHSAP));
        T.kiris(M.ahsap, [(sx * kw) / 2, y0 - 0.55, kd / 2 - 0.1], [(sx * kw) / 2, y0, kd / 2 + 0.15], 0.12, ah(KOYU_AHSAP));
      }
    }
    // Pencereler
    const py = y0 + 1.25;
    const on = kd / 2 + 0.03;
    if (i === 0) {
      pencere(T, M, { x: -1.55, y: py, z: on, kepenk: R.kepenk, saksi: kat === 1 ? R.cicek : 0 });
      if (kat > 1) pencere(T, M, { x: 1.7, y: py, z: on, kepenk: R.kepenk, w: 0.62 });
    } else {
      for (const sx of [-1, 1]) pencere(T, M, { x: sx * 1.95, y: py, z: on, kepenk: R.kepenk, w: 0.62, saksi: sx < 0 ? R.cicek : 0 });
    }
    for (const sx of [-1, 1]) for (const z of [-1, 1]) pencere(T, M, { x: sx * (kw / 2 + 0.03), y: py, z: z * 1.15, don: (sx * Math.PI) / 2, kepenk: R.kepenk, w: 0.62 });
  }
  const kapX = kat === 1 ? 0.95 : 0;
  kapi(T, M, { x: kapX, y: 0.32, z: d / 2 + 0.05, renk: R.kapi, tasCerceve: kat > 1 });
  T.kutu(M.kesmeTas, 1.9, 0.18, 0.9, { k: [kapX, 0.09, d / 2 + 0.5], uv: 1.1 });
  T.kutu(M.kesmeTas, 1.6, 0.18, 0.5, { k: [kapX, 0.24, d / 2 + 0.3], uv: 1.1 });

  const y = tb + kat * kh + 0.12;
  const sac = (kat - 1) * 0.32;
  kirmaCati(T, M, { w: w + 1.5 + sac, d: d + 1.5 + sac, h: 1.75, y });
  if (kat === 1) {
    // Kapının üstünde beşik çatılı sundurma
    besikCati(T, M, { w: 2.7, d: 2.6, h: 0.9, y: y + 0.12, x: kapX, z: d / 2 + 0.1, alin: 0xffffff, alinMalzeme: M.siva });
    for (const s of [-1, 1]) T.kiris(M.ahsap, [kapX + s * 1.2, 0.2, d / 2 + 1.2], [kapX + s * 1.2, y + 0.1, d / 2 + 1.2], 0.15, ah());
  } else {
    // Cumba: kapının üstünde öne çıkan oda
    for (let i = 1; i < kat; i++) {
      const cy = tb + i * kh + 0.1;
      const kd = d / 2 + i * 0.16;
      T.ekle(M.siva, new THREE.BoxGeometry(1.95, kh - 0.2, 0.95, 1, 4, 1), { k: [0, cy + kh / 2 - 0.1, kd + 0.44], uv: 2.4, renk: R.siva, golge: duvarGolge(cy, cy + kh) });
      for (const s of [-1, 1]) T.kutu(M.ahsap, 0.14, kh - 0.2, 0.14, { k: [s * 0.97, cy + kh / 2 - 0.1, kd + 0.9], ...ah(KOYU_AHSAP) });
      T.kutu(M.ahsap, 2.15, 0.15, 1.1, { k: [0, cy, kd + 0.44], ...ah(KOYU_AHSAP) });
      for (const s of [-1, 1]) pencere(T, M, { x: s * 0.44, y: cy + 1.12, z: kd + 0.95, w: 0.5, h: 1, kepenk: 0 });
      if (i === 1) for (const s of [-1, 1]) T.kiris(M.ahsap, [s * 0.85, cy - 0.75, d / 2], [s * 0.85, cy - 0.05, kd + 0.85], 0.13, ah());
    }
    besikCati(T, M, { w: 2.7, d: 2.4, h: 0.85, y: y - 0.05, x: 0, z: d / 2 + 0.55 + sac / 2, alinMalzeme: M.siva });
  }
  if (kat === 3) {
    // Yan balkon ve kapı önü sekisi
    const by = tb + kh * 2 + 0.1;
    T.kutu(M.ahsap, 1.1, 0.12, 3.4, { k: [w / 2 + 0.8, by, -0.2], ...ah() });
    for (let i = 0; i <= 6; i++) T.kutu(M.ahsap, 0.07, 0.75, 0.07, { k: [w / 2 + 1.3, by + 0.4, -1.85 + i * 0.55], ...ah() });
    T.kutu(M.ahsap, 0.1, 0.09, 3.4, { k: [w / 2 + 1.3, by + 0.8, -0.2], ...ah(KOYU_AHSAP) });
    for (const z of [-1.4, 1]) T.kiris(M.ahsap, [w / 2 + 0.1, by - 0.8, z], [w / 2 + 1.15, by - 0.05, z], 0.12, ah(KOYU_AHSAP));
    for (const s of [-1, 1]) T.kutu(M.kesmeTas, 1.1, 0.42, 0.5, { k: [s * 1.75, 0.22, d / 2 + 0.4], uv: 1.1 });
    for (const s of [-1, 1]) fener(T, M, s * 0.95, 2.1, d / 2 + 0.3);
  }
  baca(T, M, w * 0.27, y + 0.75, -0.7, 1.25);
  if (kat > 1) baca(T, M, -w * 0.29, y + 0.7, -0.5, 1.15);
  if (kat > 2) baca(T, M, 0.1, y + 1.2, -1.1, 0.95);
  return { baca: [w * 0.27, y + 2.3, -0.7] };
}

// ---------- MEKTEP VE KIRAATHANE: ortak gövde ----------
/** Taş subasmanlı, geniş saçaklı, önü ahşap direkli sundurma */
function sundurmaliBina(T, M, { siva, yan, kepenk, kapiRenk, w = 8, d = 6.6, derin = 2.5 }) {
  const govdeD = d - derin;
  const gz = -d / 2 + govdeD / 2;
  const on = gz + govdeD / 2;
  const h = 3.1;
  const tb = 0.5;
  T.kutu(M.tas, w + 0.1, tb + 0.12, govdeD + 0.1, { k: [0, tb / 2, gz], uv: 1.7, golge: (x, y) => 0.7 + 0.3 * yumusakAdim(0, 0.5, y) });
  T.ekle(M.siva, new THREE.BoxGeometry(w, h, govdeD, 1, 4, 1), { k: [0, tb + h / 2, gz], uv: 2.4, golge: duvarGolge(tb, tb + h), boya: (c, x) => c.set(Math.abs(x) > w / 2 - 0.01 ? yan : siva) });
  for (const sx of [-1, 1]) {
    for (const z of [gz - govdeD / 2, on]) T.kutu(M.ahsap, 0.24, h, 0.24, { k: [(sx * w) / 2, tb + h / 2, z], ...ah(KOYU_AHSAP) });
    T.kutu(M.ahsap, 0.12, 0.14, govdeD, { k: [sx * (w / 2 + 0.02), tb + 1.05, gz], ...ah(KOYU_AHSAP) });
    for (const z of [-0.85, 0.85]) pencere(T, M, { x: sx * (w / 2 + 0.03), y: tb + 1.75, z: gz + z, don: (sx * Math.PI) / 2, kepenk, w: 0.7, h: 1.05 });
  }
  // Döşeme ve basamak
  const dz = on + derin / 2;
  T.kutu(M.ahsap, w, 0.24, derin, { k: [0, tb - 0.08, dz], uv: 1.1, damar: true, renk: ACIK_AHSAP });
  T.kutu(M.tas, w, tb - 0.2, derin - 0.1, { k: [0, (tb - 0.2) / 2, dz], uv: 1.7, golge: () => 0.75 });
  for (let i = 0; i < 2; i++) T.kutu(M.ahsap, 2.2, 0.14, 0.42, { k: [0, 0.1 + i * 0.16, on + derin + 0.5 - i * 0.3], ...ah(ACIK_AHSAP) });
  // Direkler, eli böğründeler, korkuluk
  const dr = [-w / 2 + 0.15, -w / 6 - 0.1, w / 6 + 0.1, w / 2 - 0.15];
  for (const x of dr) {
    T.kutu(M.ahsap, 0.24, h, 0.24, { k: [x, tb + h / 2, on + derin - 0.15], ...ah() });
    for (const s of [-1, 1]) if (Math.abs(x + s * 0.55) < w / 2) T.kiris(M.ahsap, [x, tb + h - 0.75, on + derin - 0.15], [x + s * 0.55, tb + h - 0.1, on + derin - 0.15], 0.12, ah());
  }
  for (const s of [-1, 1]) {
    for (const u of [0.35, 0.8]) T.kutu(M.ahsap, w / 3 - 0.2, 0.08, 0.08, { k: [(s * w) / 3, tb + u, on + derin - 0.15], ...ah(KOYU_AHSAP) });
    for (const u of [0.35, 0.8]) T.kutu(M.ahsap, 0.08, 0.08, derin - 0.2, { k: [s * (w / 2 - 0.15), tb + u, dz], ...ah(KOYU_AHSAP) });
  }
  T.kutu(M.ahsap, w + 0.3, 0.2, d + 0.3, { k: [0, tb + h + 0.06, 0], ...ah(KOYU_AHSAP) });
  pencere(T, M, { x: -w * 0.28, y: tb + 1.7, z: on + 0.03, kepenk, w: 0.85, h: 1.1 });
  pencere(T, M, { x: w * 0.3, y: tb + 1.7, z: on + 0.03, kepenk, w: 0.85, h: 1.1 });
  kapi(T, M, { x: 0.1, y: tb, z: on + 0.05, w: 1.25, h: 2.2, renk: kapiRenk });
  const y = tb + h + 0.16;
  kirmaCati(T, M, { w: w + 1.4, d: d + 1.4, h: 2.35, y });
  return { y, on, h, tb, w, d, derin };
}

function mektepKur(T, M, seviye) {
  const b = sundurmaliBina(T, M, { siva: 0xfbe2b4, yan: 0xf2b877, kepenk: 0x9a6238, kapiRenk: 0xa5673c });
  besikCati(T, M, { w: 4.4, d: 3.2, h: 1.45, y: b.y + 0.1, z: b.d / 2 - 0.65 });
  // Çan kulesi
  const cy = b.y + 2.1;
  T.kutu(M.ahsap, 1.5, 0.16, 1.5, { k: [0, cy, 0], ...ah(KOYU_AHSAP) });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.16, 1.35, 0.16, { k: [sx * 0.6, cy + 0.7, sz * 0.6], ...ah() });
  T.kutu(M.ahsap, 1.2, 0.55, 1.2, { k: [0, cy - 0.2, 0], ...ah() });
  T.ekle(M.pirinc, new THREE.LatheGeometry([[0, 0.42], [0.12, 0.4], [0.17, 0.2], [0.28, 0.02], [0.28, 0]].map(([a, c]) => new THREE.Vector2(a, c)), 10), { k: [0, cy + 0.62, 0], renk: 0xe2ae48 });
  kirmaCati(T, M, { w: 1.95, d: 1.9, h: 0.75, y: cy + 1.42 });
  // Sundurmada karatahta, sıra, rahle ve kitaplar
  const sy = b.tb + 0.06;
  const oz = b.on + 1.2;
  T.kutu(M.ahsap, 0.1, 1.1, 1.5, { k: [-b.w / 2 + 0.35, sy + 1.5, oz], ...ah() });
  T.kutu(M.duz, 0.06, 0.9, 1.3, { k: [-b.w / 2 + 0.43, sy + 1.5, oz], renk: 0x2f4a3c });
  for (let i = 0; i < 3; i++) T.kutu(M.duz, 0.02, 0.07, 0.8 - i * 0.18, { k: [-b.w / 2 + 0.47, sy + 1.75 - i * 0.22, oz - 0.1], renk: 0xf4f0e2 });
  for (const x of [-2.6, 2.5]) {
    T.kutu(M.ahsap, 1.5, 0.1, 0.5, { k: [x, sy + 0.68, oz], ...ah(ACIK_AHSAP) });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.1, 0.66, 0.44, { k: [x + s * 0.62, sy + 0.33, oz], ...ah() });
    T.kutu(M.ahsap, 1.5, 0.1, 0.32, { k: [x, sy + 0.4, oz + 0.62], ...ah() });
    [0xb0402c, 0x2f6a8a, 0x5f8a3a].slice(0, 2 + (x > 0 ? 1 : 0)).forEach((renk, i) => T.kutu(M.duz, 0.34, 0.09, 0.26, { k: [x - 0.42 + i * 0.4, sy + 0.78, oz], d: [0, i * 0.4, 0], renk }));
  }
  fener(T, M, -1.3, b.tb + 2.45, b.on + 1.3);
  if (seviye >= 2) {
    fener(T, M, 1.5, b.tb + 2.45, b.on + 1.3);
    for (const s of [-1, 1]) {
      kupKurYerel(T, M, s * 1.6, b.d / 2 + 0.75, 0.75, 0xb8673c);
      for (let i = 0; i < 5; i++) T.ekle(M.duz, new THREE.IcosahedronGeometry(0.17, 0), { k: [s * 1.6 + Math.cos(i * 1.3) * 0.17, 0.78 + (i % 2) * 0.12, b.d / 2 + 0.75 + Math.sin(i * 1.3) * 0.17], renk: i % 2 ? 0xe0483a : 0x5f9440 });
    }
  }
  if (seviye >= 3) {
    // Yan kanat: kitaplık odası
    const kx = b.w / 2 + 1.35;
    T.kutu(M.tas, 2.8, 0.6, 4, { k: [kx, 0.3, -1], uv: 1.7 });
    T.ekle(M.siva, new THREE.BoxGeometry(2.7, 2.4, 3.9, 1, 4, 1), { k: [kx, 1.7, -1], uv: 2.4, golge: duvarGolge(0.5, 2.9), boya: (c, x) => c.set(x > kx + 1.34 ? 0xf2b877 : 0xfbe2b4) });
    pencere(T, M, { x: kx, y: 1.75, z: 0.98, kepenk: 0x9a6238, w: 0.9, h: 1.1 });
    pencere(T, M, { x: kx + 1.38, y: 1.75, z: -1, don: Math.PI / 2, kepenk: 0x9a6238, w: 0.9, h: 1.1 });
    kirmaCati(T, M, { w: 3.6, d: 5, h: 1.15, y: 2.98, x: kx, z: -1 });
  }
  if (seviye >= 4) {
    // Çinili alınlık ve sancaklar
    T.ekle(M.cini, new THREE.PlaneGeometry(2.3, 0.5), { k: [0.1, b.tb + 2.82, b.on + 0.05], uv: [5, 1.1] });
    for (const s of [-1, 1]) sancak(T, M, s * (b.w / 2 + 0.2), 0, b.d / 2 + 1, { renk: s < 0 ? 0x14676f : 0xa3241f, boy: 4 });
  }
}

const kupKurYerel = (T, M, x, z, b, renk) => {
  // kupKur dünya yerleşimi ister: yapının yerini bozmadan ekle
  const eski = T.ust;
  kupKur(T, M, 0, 0, b, renk);
  T.ust = eski;
  // Son eklenen küp (0,0)'da: yapının içine taşı
  const kova = T.kovalar.get(M.duz);
  const g = kova[kova.length - 1];
  g.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0, z));
  if (eski) g.applyMatrix4(eski);
};

function kiraathaneKur(T, M, seviye) {
  const b = sundurmaliBina(T, M, { siva: 0xf7cf98, yan: 0xefb070, kepenk: 0x6f4a30, kapiRenk: 0x6f4a30 });
  besikCati(T, M, { w: 4.2, d: 3, h: 1.3, y: b.y + 0.1, z: b.d / 2 - 0.6 });
  baca(T, M, 2.1, b.y + 0.85, -1.2, 1.5);
  const sy = b.tb + 0.06;
  const oz = b.on + 1.1;
  // Tabela: bakır semaver kabartması
  T.kutu(M.ahsap, 2.1, 0.62, 0.1, { k: [0.1, b.tb + 2.85, b.on + 0.12], ...ah(0x8a5a38) });
  T.ekle(M.pirinc, new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.09, 0.05], [0.17, 0.12], [0.17, 0.28], [0.08, 0.38], [0, 0.42]].map(([a, c]) => new THREE.Vector2(a, c)), 9), { k: [0.1, b.tb + 2.62, b.on + 0.2], renk: 0xe0a850 });
  for (const s of [-1, 1]) T.kutu(M.duz, 0.5, 0.06, 0.02, { k: [0.1 + s * 0.6, b.tb + 2.85, b.on + 0.18], renk: 0xf2d9a0 });
  // Kilimli sedirler
  for (const s of [-1, 1]) {
    const x = s * (b.w / 2 - 0.75);
    T.kutu(M.ahsap, 0.85, 0.36, 1.9, { k: [x, sy + 0.18, oz], ...ah() });
    T.kutu(M.duz, 0.8, 0.16, 1.8, { k: [x, sy + 0.44, oz], renk: 0x9a2f28 });
    T.ekle(M.kilim, new THREE.PlaneGeometry(1.5, 0.8).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), { k: [x, sy + 0.53, oz] });
    for (const z of [-0.6, 0, 0.6]) T.kutu(M.duz, 0.18, 0.4, 0.5, { k: [x + s * 0.32, sy + 0.72, oz + z], renk: z ? 0x1d5a63 : 0xc08a2e });
  }
  const eski = T.ust;
  // Sini ve semaver sundurmanın ortasında
  const g0 = new Map([...T.kovalar].map(([m, l]) => [m, l.length]));
  siniKur(T, M, 0, 0);
  T.ust = eski;
  const tasi = new THREE.Matrix4().makeTranslation(-1.7, sy, oz + 0.2);
  if (eski) tasi.premultiply(eski);
  for (const [m, l] of T.kovalar) for (let i = g0.get(m) ?? 0; i < l.length; i++) l[i].applyMatrix4(tasi);
  fener(T, M, -1.2, b.tb + 2.4, b.on + 1.3);
  fener(T, M, 1.4, b.tb + 2.4, b.on + 1.3);
  if (seviye >= 2) {
    // Çardak: dışarıda gölgelik altında masa
    const cx = -b.w / 2 - 1.5;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.14, 2.3, 0.14, { k: [cx + sx * 1, 1.15, 0.4 + sz * 1.3], ...ah() });
    for (let i = 0; i < 6; i++) T.kutu(M.ahsap, 2.5, 0.09, 0.12, { k: [cx, 2.34, -1.1 + i * 0.6], ...ah(KOYU_AHSAP) });
    for (let i = 0; i < 14; i++) T.ekle(M.duz, new THREE.IcosahedronGeometry(0.34, 0), { k: [cx + Math.sin(i * 2.4) * 1.05, 2.46 + (i % 3) * 0.08, 0.4 + Math.cos(i * 1.7) * 1.45], o: [1.2, 0.55, 1.2], renk: [0x5f9440, 0x74a94c, 0x4f7f38][i % 3] });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.55, 0.55, 0.08, 10), { k: [cx, 0.62, 0.4], ...ah(ACIK_AHSAP) });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.1, 0.22, 0.6, 6), { k: [cx, 0.3, 0.4], ...ah() });
    for (let i = 0; i < 4; i++) T.ekle(M.ahsap, new THREE.CylinderGeometry(0.24, 0.2, 0.36, 7), { k: [cx + Math.cos(i * 1.57 + 0.8) * 0.95, 0.18, 0.4 + Math.sin(i * 1.57 + 0.8) * 0.95], ...ah() });
  }
  if (seviye >= 3) {
    // Üst kat: ozanın odası
    const y = b.y + 0.35;
    T.ekle(M.siva, new THREE.BoxGeometry(3, 2.3, 2.6, 1, 4, 1), { k: [-1.7, y + 1.15, -0.6], uv: 2.4, golge: duvarGolge(y, y + 2.3), boya: (c, x) => c.set(x < -3.19 || x > -0.21 ? 0xefb070 : 0xf7cf98) });
    for (const x of [-2.4, -1]) pencere(T, M, { x, y: y + 1.35, z: 0.73, kepenk: 0x6f4a30, w: 0.6, h: 0.95 });
    pencere(T, M, { x: -3.23, y: y + 1.35, z: -0.6, don: -Math.PI / 2, kepenk: 0x6f4a30, w: 0.7 });
    kirmaCati(T, M, { w: 4, d: 3.6, h: 1.05, y: y + 2.38, x: -1.7, z: -0.6 });
  }
  if (seviye >= 4) {
    T.ekle(M.cini, new THREE.PlaneGeometry(7.6, 0.34), { k: [0, b.tb + 0.62, b.on + 0.06], uv: [15, 0.7] });
    for (const s of [-1, 1]) sancak(T, M, s * (b.w / 2 + 0.2), 0, b.d / 2 + 1, { renk: s < 0 ? 0xa3241f : 0x1d3a63, boy: 4 });
  }
  return { baca: [2.1, b.y + 2.9, -1.2] };
}

// ---------- OBA: çadırdan saraya ----------
/** Yayla çadırı: ortada sırt direği, yanlara gerilen bez */
function cadir(T, M, { x = 0, z = 0, en = 4.4, boy = 5, h = 3.4, renk = 0xb39672 }) {
  const kesit = [[-en / 2, 0], [-en / 2 + 0.25, 1.15], [-0.08, h], [0.08, h], [en / 2 - 0.25, 1.15], [en / 2, 0]];
  const N = 8;
  const konum = [];
  const sira = [];
  for (let i = 0; i <= N; i++) {
    const v = i / N;
    const sark = Math.sin(v * Math.PI) * 0.28; // sırt ortada hafif sarkar
    for (const [a, b] of kesit) konum.push(a * (1 + 0.03 * Math.sin(i * 2.1)), b - (b > 1 ? sark * (b / h) : 0), (v - 0.5) * boy);
  }
  const K = kesit.length;
  for (let i = 0; i < N; i++) for (let j = 0; j < K - 1; j++) sira.push(i * K + j, i * K + j + K, i * K + j + 1, i * K + j + 1, i * K + j + K, i * K + j + K + 1);
  for (const u of [0, N]) {
    const t = u * K;
    for (let j = 1; j < K - 1; j++) sira.push(...(u ? [t, t + j + 1, t + j] : [t, t + j, t + j + 1]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
  g.setIndex(sira);
  g.computeVertexNormals();
  // Sarım yönü dışa baksın
  if (new THREE.Vector3().fromBufferAttribute(g.attributes.normal, 1).x > 0) {
    const s = g.index.array;
    for (let i = 0; i < s.length; i += 3) [s[i], s[i + 1]] = [s[i + 1], s[i]];
    g.computeVertexNormals();
  }
  const c0 = new THREE.Color(renk);
  T.ekle(M.siva, g, {
    k: [x, 0, z], uv: 2.2,
    boya: (c, px, py, pz) => c.copy(c0).multiplyScalar(0.72 + 0.3 * yumusakAdim(0, 2.2, py) + 0.1 * Math.sin(pz * 3.2)),
  });
  // Kapı ağzı: koyu içerisi, iki yana toplanmış bez, üstte gölgelik
  const o = z + boy / 2;
  const agiz = new THREE.Shape();
  agiz.moveTo(-0.75, 0);
  agiz.lineTo(0.75, 0);
  agiz.lineTo(0.3, 2);
  agiz.lineTo(-0.3, 2);
  T.ekle(M.duz, new THREE.ShapeGeometry(agiz), { k: [x, 0.02, o + 0.04], renk: 0x33241a });
  for (const s of [-1, 1]) T.kiris(M.siva, [x + s * 0.85, 0, o + 0.12], [x + s * 0.3, 2.05, o + 0.08], 0.2, { renk: 0xc9ad86 });
  kumas(T, M, { en: 2, boy: 1.3, k: [x, 2.1, o + 0.6], d: [-Math.PI / 2 + 0.35, 0, 0], renk: 0xc2a57e, dalga: 0.04 });
  for (const s of [-1, 1]) T.kiris(M.ahsap, [x + s * 0.95, 0, o + 1.2], [x + s * 0.95, 1.95, o + 1.2], 0.09, ah(KOYU_AHSAP));
  // Gergi ipleri ve kazıklar
  for (const s of [-1, 1]) {
    for (const u of [-0.42, 0.42]) {
      T.boru(M.duz, [x + s * (en / 2 - 0.25), 1.15, z + u * boy], [x + s * (en / 2 + 0.95), 0.08, z + u * boy * 1.15], 0.022, { renk: 0xd9c8a4 }, 4);
      T.kutu(M.ahsap, 0.1, 0.36, 0.1, { k: [x + s * (en / 2 + 0.95), 0.12, z + u * boy * 1.15], d: [0, 0, s * 0.3], ...ah(KOYU_AHSAP) });
    }
  }
  T.kiris(M.ahsap, [x, h - 0.1, z - boy / 2], [x, h + 0.9, z - boy / 2], 0.1, ah(KOYU_AHSAP));
}

function atesYeri(T, M, x, z) {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    T.ekle(M.siva, new THREE.IcosahedronGeometry(0.2, 0), { k: [x + Math.cos(a) * 0.62, 0.1, z + Math.sin(a) * 0.62], renk: 0x9a9186 });
  }
  for (let i = 0; i < 4; i++) T.ekle(M.kabuk, new THREE.CylinderGeometry(0.07, 0.08, 0.9, 5).rotateZ(Math.PI / 2 - 0.25), { k: [x, 0.2, z], d: [0, i * 0.8, 0], uv: 0.8, renk: 0x8a6a50 });
  T.ekle(M.duz, new THREE.CylinderGeometry(0.46, 0.5, 0.08, 9), { k: [x, 0.03, z], renk: 0x3a2a20 });
  for (const [a, b, d] of [[-1.5, 0.3, 0.5], [1.4, 0.7, -0.6]]) T.ekle(M.kabuk, new THREE.CylinderGeometry(0.2, 0.2, 1.4, 7).rotateZ(Math.PI / 2), { k: [x + a, 0.2, z + b], d: [0, d + Math.PI / 2, 0], uv: 0.9, renk: 0xc9a27c });
}

/** Ahşap platform: üçüncü ve dördüncü seviyenin tabanı */
function platform(T, M) {
  T.kutu(M.ahsap, 10.6, 0.5, 10.6, { k: [0, 0.25, 0], uv: 1.4, damar: true, renk: AHSAP });
  T.kutu(M.ahsap, 10.9, 0.12, 10.9, { k: [0, 0.52, 0], uv: 1.2, damar: true, renk: 0xb98a5e });
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) T.kutu(M.ahsap, 0.16, 0.46, 0.08, { k: [i * 1.7, 0.24, s * 5.35], ...ah(KOYU_AHSAP) });
  for (let i = 0; i < 3; i++) T.kutu(M.ahsap, 2.6, 0.15, 0.4, { k: [0, 0.1 + i * 0.15, 6.3 - i * 0.36], ...ah(ACIK_AHSAP) });
}

function buyukOtag(T, M) {
  platform(T, M);
  const y = 0.58;
  const r = 3.7;
  const h = 2.5;
  const mavi = 0x1f7f8c;
  const kizil = 0xb5342a;
  const altin = 0xe8bf60;
  // Kumaş duvar: üstünde kızıl, altında altın şerit
  const duvar = new THREE.CylinderGeometry(r, r, h, 16, 8, true, Math.PI / 8 + 0.02, Math.PI * 2 - Math.PI / 4);
  const pd = duvar.attributes.position;
  for (let i = 0; i < pd.count; i++) {
    const k = i % 2 ? 0.955 : 1; // pileler
    pd.setX(i, pd.getX(i) * k);
    pd.setZ(i, pd.getZ(i) * k);
  }
  duvar.computeVertexNormals();
  T.ekle(M.duz, duvar, { k: [0, y + h / 2, 0], yuzBoya: true, boya: (c, x, py) => c.set(py > y + h - 0.4 ? kizil : py < y + 0.32 ? altin : mavi).multiplyScalar(0.78 + 0.26 * yumusakAdim(y, y + h, py)) });
  T.ekle(M.duz, new THREE.CylinderGeometry(r * 0.93, r * 0.93, h, 12, 1, true).scale(-1, 1, 1), { k: [0, y + h / 2, 0], renk: 0x3a2420 });
  // Sekiz dilimli kubbe örtüsü
  const cat = new THREE.LatheGeometry([[4.35, 0], [4.2, 0.12], [2.7, 1.15], [1.3, 1.85], [0.35, 2.35], [0.05, 2.4]].map(([a, b]) => new THREE.Vector2(a, b)), 32);
  T.ekle(M.duz, cat, {
    k: [0, y + h - 0.05, 0], yuzBoya: true,
    boya: (c, px, py, pz) => {
      const a = (Math.atan2(px, pz) / (Math.PI * 2) + 1) * 8 + 0.5;
      const dil = Math.floor(a) % 2;
      const kenar = Math.min(a % 1, 1 - (a % 1)) < 0.1;
      const yy = py - y - h;
      c.set(kenar || yy < 0.1 || (yy > 1.05 && yy < 1.3) ? altin : dil ? kizil : mavi).multiplyScalar(0.86 + yy * 0.08);
    },
  });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    T.kutu(M.duz, 0.62, 0.42, 0.05, { k: [Math.sin(a) * 4.3, y + h - 0.2, Math.cos(a) * 4.3], d: [0, a, 0], renk: i % 2 ? kizil : altin });
  }
  T.ekle(M.pirinc, new THREE.ConeGeometry(0.26, 0.6, 8), { k: [0, y + h + 2.55, 0], renk: altin });
  T.ekle(M.ahsap, new THREE.CylinderGeometry(0.05, 0.05, 1.6, 5), { k: [0, y + h + 3.3, 0], ...ah(KOYU_AHSAP) });
  kumas(T, M, { en: 1.2, boy: 0.5, k: [0.62, y + h + 3.8, 0], renk: 0x2f8fd0, dalga: 0.09 });
  // Giriş: toplanmış perdeler, gölgelik, kilim
  for (const s of [-1, 1]) {
    T.ekle(M.duz, new THREE.CylinderGeometry(0.16, 0.3, h - 0.3, 8), { k: [s * 1.25, y + h / 2 - 0.1, r - 0.12], renk: mavi });
    T.ekle(M.pirinc, new THREE.TorusGeometry(0.2, 0.05, 5, 9).rotateX(Math.PI / 2), { k: [s * 1.25, y + 1.2, r - 0.12], renk: altin });
    T.kiris(M.ahsap, [s * 1.6, y, r + 1.4], [s * 1.6, y + 2.2, r + 1.4], 0.12, ah(KOYU_AHSAP));
  }
  kumas(T, M, { en: 3.6, boy: 1.9, k: [0, y + 2.35, r + 0.6], d: [-Math.PI / 2 + 0.16, 0, 0], renk: kizil, dalga: 0.05 });
  T.ekle(M.kilim, new THREE.PlaneGeometry(2.4, 1.7).rotateX(-Math.PI / 2), { k: [0, y + 0.03, r + 1] });
  T.ekle(M.kilim, new THREE.PlaneGeometry(2.2, 1.5).rotateX(-Math.PI / 2).rotateY(0.6), { k: [-3.6, y + 0.03, 3.8] });
  for (const [a, b, c] of [[4.4, 3.2, 0.9], [4.1, 2.5, 0.7], [-4.5, -3.4, 0.9]]) T.kutu(M.ahsap, c, 0.7, 0.7, { k: [a, y + 0.35, b], d: [0, a, 0], uv: 0.9, renk: ACIK_AHSAP });
  sancak(T, M, -4.7, y - 0.05, 4.7, { renk: 0x14676f });
  sancak(T, M, 4.7, y - 0.05, 4.7, { renk: 0xa3241f });
}

function saray(T, M) {
  platform(T, M);
  const y = 0.58;
  const tas = { uv: 1.7, renk: 0xffeed2 };
  const g = duvarGolge(y, y + 4);
  T.ekle(M.kesmeTas, new THREE.BoxGeometry(7.4, 4, 6.6, 1, 4, 1), { k: [0, y + 2, -0.7], ...tas, golge: g });
  T.kutu(M.kesmeTas, 7.8, 0.3, 7, { k: [0, y + 4.05, -0.7], ...tas });
  // Köşe odaları
  for (const sx of [-1, 1]) {
    for (const z of [-3.2, 1.9]) {
      T.ekle(M.kesmeTas, new THREE.BoxGeometry(2.2, 4.3, 2.2, 1, 4, 1), { k: [sx * 3.3, y + 2.15, z], ...tas, golge: duvarGolge(y, y + 4.3) });
      T.kutu(M.kesmeTas, 2.5, 0.22, 2.5, { k: [sx * 3.3, y + 4.4, z], ...tas });
      T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.95, 1, 0.5, 8), { k: [sx * 3.3, y + 4.7, z], ...tas });
      kursunKubbe(T, M, sx * 3.3, y + 4.95, z, 0.95, 12);
      for (const yy of [1.35, 3.1]) pencere(T, M, { x: sx * 4.43, y: y + yy, z, don: (sx * Math.PI) / 2, w: 0.7, h: 1, kepenk: 0 });
      if (z > 0) for (const yy of [1.35, 3.1]) pencere(T, M, { x: sx * 3.3, y: y + yy, z: 3.03, w: 0.8, h: 1, kepenk: 0 });
    }
    T.ekle(M.cini, new THREE.PlaneGeometry(2.1, 0.34), { k: [sx * 3.3, y + 4.0, 3.02], uv: [4.4, 0.7] });
  }
  // Orta kubbe ve kasnağı
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(2.55, 2.7, 1.15, 12), { k: [0, y + 4.7, -0.7], ...tas });
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    T.kutu(M.cam, 0.4, 0.66, 0.1, { k: [Math.sin(a) * 2.6, y + 4.8, -0.7 + Math.cos(a) * 2.6], d: [0, a, 0], renk: 0xf2b75c });
  }
  T.ekle(M.cini, new THREE.CylinderGeometry(2.62, 2.62, 0.22, 12, 1, true), { k: [0, y + 5.36, -0.7], uv: [18, 0.5] });
  kursunKubbe(T, M, 0, y + 5.3, -0.7, 2.55, 20);
  // Taç kapı: çini alınlık
  const kemer = new THREE.Shape();
  kemer.moveTo(-1.7, 0);
  kemer.lineTo(1.7, 0);
  kemer.lineTo(1.7, 4.5);
  kemer.lineTo(-1.7, 4.5);
  kemer.closePath();
  kemer.holes.push(sivriKemer(new THREE.Path(), 2.1, 3.3, 0.01));
  T.ekle(M.kesmeTas, new THREE.ExtrudeGeometry(kemer, { depth: 0.5, bevelEnabled: false, curveSegments: 5 }), { k: [0, y, 2.6], ...tas, renk: 0xfff6e4 });
  T.ekle(M.cini, new THREE.PlaneGeometry(3.1, 0.75), { k: [0, y + 4, 3.12], uv: [6, 1.5] });
  T.ekle(M.cini, new THREE.ShapeGeometry(sivriKemer(new THREE.Shape(), 2.1, 3.3), 5), { k: [0, y, 2.63], uv: [1.6, 1.6] });
  kapi(T, M, { x: 0, y, z: 2.7, w: 1.3, h: 2.3, renk: 0x7a4a2c, tasCerceve: true });
  for (const s of [-1, 1]) fener(T, M, s * 1.35, y + 2.6, 3.3, 1.4);
  // Yan revak
  for (const z of [-1.4, 0, 1.4]) T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.13, 0.16, 2.1, 8), { k: [4.7, y + 1.05, z - 0.7], ...tas });
  T.kutu(M.kursun, 1.5, 0.16, 3.6, { k: [4.35, y + 2.2, -0.7], renk: 0x8b9aa0 });
  T.ekle(M.kilim, new THREE.PlaneGeometry(2.6, 1.6).rotateX(-Math.PI / 2), { k: [0, y + 0.03, 4.1] });
  sancak(T, M, -4.7, y - 0.05, 4.7, { renk: 0x14676f, boy: 4 });
  sancak(T, M, 4.7, y - 0.05, 4.7, { renk: 0xa3241f, boy: 4 });
}

function obaKur(T, M, seviye) {
  if (seviye === 3) return void buyukOtag(T, M);
  if (seviye >= 4) return void saray(T, M);
  cadir(T, M, { z: -0.6 });
  // Yırtık obanın direği
  T.kiris(M.ahsap, [-4.3, 0, 2.6], [-4.3, 4, 2.6], 0.12, ah(KOYU_AHSAP));
  T.kiris(M.ahsap, [-4.8, 3.7, 2.6], [-3.2, 3.7, 2.6], 0.09, ah(KOYU_AHSAP));
  kumas(T, M, { en: 0.95, boy: 1.7, k: [-3.8, 2.8, 2.6], renk: seviye > 1 ? 0x9a3a2c : 0xa08a68, dalga: 0.07 });
  T.ekle(M.kilim, new THREE.PlaneGeometry(1.9, 1.4).rotateX(-Math.PI / 2).rotateY(0.3), { k: [-2.4, 0.04, 3.6], renk: seviye > 1 ? 0xffffff : 0xd9b892 });
  atesYeri(T, M, 1.6, 4.4);
  if (seviye >= 2) {
    cadir(T, M, { x: 4.4, z: -1.7, en: 3.2, boy: 3.6, h: 2.7, renk: 0xa88a66 });
    // Kazık çit, küpler, kalkan askısı
    for (let i = 0; i < 26; i++) {
      const a = -0.5 + (i / 25) * 2.5;
      const x = Math.sin(a + 1) * 6.6;
      const z = -Math.cos(a + 1) * 6.2 - 0.3;
      T.ekle(M.ahsap, new THREE.CylinderGeometry(0.13, 0.15, 1.5, 5), { k: [x, 0.75, z], ...ah(i % 2 ? AHSAP : 0x9a7350) });
      T.ekle(M.ahsap, new THREE.ConeGeometry(0.13, 0.26, 5), { k: [x, 1.62, z], ...ah(KOYU_AHSAP) });
    }
    for (const [a, b, c] of [[-3.7, -1, 0.95], [-4.2, -0.3, 0.75], [-3.8, 0.4, 0.62]]) kupKurYerel(T, M, a, b, c, 0xb8673c);
    odunIstifi(T, M, 4.3, 0, 2.8, 0.5);
  }
}

// ---------- KÖY MEYDANI (ortadaki yuvarlak alan) ----------
function meydanKur(T, M, seviye) {
  const eski = T.ust;
  const g0 = new Map([...T.kovalar].map(([m, l]) => [m, l.length]));
  sadirvanKur(T, M, 0, 0);
  T.ust = eski;
  const kucult = new THREE.Matrix4().makeScale(0.92, 0.92, 0.92);
  if (eski) kucult.premultiply(eski);
  for (const [m, l] of T.kovalar) for (let i = g0.get(m) ?? 0; i < l.length; i++) l[i].applyMatrix4(kucult);
  if (seviye >= 2) {
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      T.kutu(M.ahsap, 1.7, 0.1, 0.5, { k: [s * 4.9, 0.46, c * 4.9], d: [0, a, 0], ...ah(ACIK_AHSAP) });
      for (const e of [-0.65, 0.65]) T.kutu(M.kesmeTas, 0.24, 0.42, 0.44, { k: [s * 4.9 + e * c, 0.21, c * 4.9 - e * s], d: [0, a, 0], uv: 1.1 });
    }
    for (const [x, z] of [[-6.6, 0], [6.6, 0], [0, -6.6]]) fenerDiregi(T, M, x, z);
  }
  if (seviye >= 3) {
    const elma = { boy: 0.075, renk: [0xc22f24, 0xd8492f, 0xb8a03a] };
    const portakal = { boy: 0.085, renk: [0xe8892a, 0xf09a35] };
    const biber = { boy: 0.07, renk: [0x4f8f34, 0x6fa83f, 0xc22f24], uzun: 1.7 };
    const eskiU = T.ust;
    tezgahKur(T, M, -4.6, -4.9, [elma, portakal, biber], 1);
    tezgahKur(T, M, 4.6, -4.9, [biber, elma, portakal], 2);
    T.ust = eskiU;
  }
  if (seviye >= 4) for (const [x, z, r] of [[-3, -6.2, 0xa3241f], [3, -6.2, 0x14676f], [-6.2, 3, 0x1d3a63], [6.2, 3, 0xa3241f]]) sancak(T, M, x, 0, z, { renk: r, boy: 4.2 });
}

// ---------- BOŞ ARSA ----------
/** Yapı kurulmamış parsel: kum zemin, köşede kereste ve taş, ortada çekiçli tabela */
function bosArsaKur(T, M, id) {
  if (id === "sosyalmeydan") {
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(1.5, 1.6, 0.3, 8), { k: [0, 0.15, 0], uv: 1.1 });
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(1.05, 1.15, 0.3, 8), { k: [0, 0.42, 0], uv: 1.1 });
    return;
  }
  const b = id === "mektep" || id === "kiraathane" ? 1.35 : 1;
  odunIstifi(T, M, -1.7 * b, 0, -1.4 * b, 0.4);
  for (let i = 0; i < 6; i++) T.kutu(M.kesmeTas, 0.62, 0.36, 0.42, { k: [(1.2 + (i % 3) * 0.68) * b, 0.18 + Math.floor(i / 3) * 0.36, -1.5 * b + (i % 2) * 0.06], d: [0, (i % 3) * 0.09, 0], uv: 0.9 });
  T.kiris(M.ahsap, [0, 0, 0.2], [0, 1.7, 0.2], 0.14, ah(KOYU_AHSAP));
  T.kutu(M.ahsap, 1.5, 0.85, 0.12, { k: [0, 1.6, 0.28], ...ah(ACIK_AHSAP) });
  T.kutu(M.ahsap, 0.09, 0.6, 0.06, { k: [0.02, 1.55, 0.37], d: [0, 0, 0.6], ...ah(KOYU_AHSAP) });
  T.kutu(M.duz, 0.36, 0.17, 0.09, { k: [-0.15, 1.78, 0.38], d: [0, 0, 0.6], renk: 0x6b7178 });
}

/**
 * Bir binayı verilen seviyede kurar (0: boş arsa).
 * @returns {{ baca?: THREE.Vector3 }} dumanın çıkacağı yer
 */
export function binaKur(T, M, id, seviye) {
  const b = BINA_YERLERI[id];
  T.yerles(b.x, b.y, b.z, b.don);
  let sonuc = null;
  if (!seviye) bosArsaKur(T, M, id);
  else if (id === "otag") sonuc = obaKur(T, M, seviye);
  else if (id === "mektep") sonuc = mektepKur(T, M, seviye);
  else if (id === "kiraathane") sonuc = kiraathaneKur(T, M, seviye);
  else if (id === "sosyalmeydan") sonuc = meydanKur(T, M, seviye);
  else sonuc = evKur(T, M, id, Math.min(3, seviye));
  const ust = new THREE.Matrix4().compose(new THREE.Vector3(b.x, b.y, b.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.don), new THREE.Vector3(1, 1, 1));
  T.ust = null;
  return { baca: sonuc?.baca ? new THREE.Vector3(...sonuc.baca).applyMatrix4(ust) : null };
}

/** Obanın ateşi hangi seviyelerde yanar, nerede */
export function atesYeriBul(seviye) {
  if (seviye > 2) return null;
  const b = BINA_YERLERI.otag;
  return new THREE.Vector3(1.6, 0.15, 4.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), b.don).add(new THREE.Vector3(b.x, b.y, b.z));
}
