import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { sivriKemer, tohumluRastgele, yumusakAdim } from "../meydan3d/araclar";

// =============================================================
// Kendi Evim — eşyaların 3B yapımı
// Her yer için bir yapıcı listesi: sıra, src/lib/oyun/evEsyalari.js içindeki seçenek sırasıyla AYNI.
// Yapıcı (T, M, ek) alır: T parça toplayıcı, M malzemeler, ek = { grup, golge, engel, isik, canli, ust }
// - ek.golge(x, z, w, d)   eşyanın altına yumuşak temas gölgesi
// - ek.engel(x0, z0, x1, z1) yürürken içinden geçilmeyen alan (oda ölçüsünde)
// - ek.isik(x, y, z, renk, guc) eşyanın verdiği ışık · ek.canli(fn) her karede çalışan hareket
// Oda ölçüleri (m): x -3.2..3.2 (batı..doğu), z -2.8..2.8 (kuzey..güney), tavan 2.85
// =============================================================

export const ODA = { x: 3.2, z: 2.8, h: 2.85 };
export const PENCERELER = [
  { duvar: "kuzey", merkez: -1.95, w: 0.94, alt: 0.92, ust: 2.12 },
  { duvar: "kuzey", merkez: 1.95, w: 0.94, alt: 0.92, ust: 2.12 },
  { duvar: "dogu", merkez: -0.9, w: 1.04, alt: 0.96, ust: 2.12 },
];

export const CEVIZ = 0xa98465;
export const KOYU_CEVIZ = 0x7f604b;
export const MESE = 0xdcbb95;
export const CAM_AGACI = 0xf5dcb4;
export const ALTIN = 0xe0b04a;
export const BAKIR = 0xe39a6a;

const v2 = (liste, b = 1) => liste.map(([a, c]) => new THREE.Vector2(a * b, c * b));
export const torna = (profil, dilim = 18, b = 1) => new THREE.LatheGeometry(v2(profil, b), dilim);
export const yuvarlak = (w, h, d, r = 0.05, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const ahsapAyar = (renk = CEVIZ, uv = 0.9) => ({ uv, damar: true, renk });

/** Kabarık yastık: ortası dolgun, köşeleri sivri */
function yastikGeo(w, h, kalin, bolme = 8) {
  const g = new THREE.BoxGeometry(w, h, kalin, bolme, bolme, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = (p.getX(i) / w) * 2;
    const y = (p.getY(i) / h) * 2;
    const dolgu = Math.sqrt(Math.max(0, (1 - x ** 4) * (1 - y ** 4)));
    const cek = 1 - 0.07 * (1 - Math.abs(x)) * Math.abs(y) ** 3 - 0.07 * (1 - Math.abs(y)) * Math.abs(x) ** 3;
    p.setXYZ(i, p.getX(i) * cek, p.getY(i) * cek, p.getZ(i) * (0.12 + 0.88 * dolgu));
  }
  g.computeVertexNormals();
  return g;
}

/** İşlemeli yastık: zemin rengi, çerçeve şeridi ve ortada yıldız göbek (köşe renkleriyle) */
export function yastik(T, M, x, y, z, { w = 0.46, h = 0.4, kalin = 0.17, renk = 0x8b2430, islem = null, egim = -0.22, don = 0, yan = 0, malzeme } = {}) {
  const c1 = new THREE.Color(renk);
  const c2 = new THREE.Color(islem ?? renk);
  const g = yastikGeo(w, h, kalin, islem ? 14 : 8);
  g.rotateZ(yan);
  T.ekle(malzeme ?? M.kumas, g, {
    k: [x, y, z],
    d: [egim, don, 0],
    boya: islem
      ? (c, px, py, pz) => {
          // Parça yerinden geri hesap: merkeze göre baklava göbek + kenar şeridi
          const u = Math.abs(px - x) / (w / 2);
          const v = Math.abs((py - y) / Math.cos(egim)) / (h / 2);
          const kenar = Math.max(u, v);
          const gobek = u + v;
          c.copy(kenar > 0.72 && kenar < 0.9 ? c2 : gobek < 0.62 && gobek > 0.3 ? c2 : c1);
        }
      : null,
    yuzBoya: Boolean(islem),
    renk,
  });
}

export function minder(T, M, x, y, z, w, d, h, renk, malzeme, r = 0.05) {
  T.ekle(malzeme ?? M.kumas, yuvarlak(w, h, d, r, 3), { k: [x, y + h / 2, z], renk });
}

const testiProfili = [[0, 0], [0.1, 0], [0.17, 0.1], [0.2, 0.24], [0.16, 0.38], [0.08, 0.46], [0.07, 0.53], [0.1, 0.57], [0.08, 0.57], [0, 0.5]];
export const comlekProfili = [[0, 0], [0.12, 0], [0.19, 0.09], [0.2, 0.19], [0.15, 0.27], [0.17, 0.3], [0.14, 0.3], [0, 0.24]];
const ibrikProfili = [[0, 0], [0.09, 0], [0.07, 0.03], [0.14, 0.11], [0.15, 0.2], [0.09, 0.31], [0.045, 0.37], [0.04, 0.45], [0.07, 0.49], [0.05, 0.53], [0.015, 0.58], [0, 0.59]];

export function testi(T, M, x, y, z, b = 1, renk = 0xb8683a, kulp = true) {
  T.ekle(M.duz, torna(testiProfili, 16, b), { k: [x, y, z], renk, golge: (px, py) => 0.72 + 0.28 * yumusakAdim(y, y + 0.2 * b, py) });
  if (kulp) T.ekle(M.duz, new THREE.TorusGeometry(0.075 * b, 0.016 * b, 6, 10, Math.PI * 1.1).rotateZ(-Math.PI * 0.55), { k: [x + 0.13 * b, y + 0.44 * b, z], renk });
  T.ekle(M.duz, new THREE.TorusGeometry(0.197 * b, 0.008 * b, 4, 18).rotateX(Math.PI / 2), { k: [x, y + 0.27 * b, z], renk: 0xf0dcb8 });
}

export function ibrik(T, M, x, y, z, b = 1, malzeme = M.bakir, renk = BAKIR, don = 0) {
  T.ekle(malzeme, torna(ibrikProfili, 16, b), { k: [x, y, z], renk });
  const c = Math.cos(don);
  const s = Math.sin(don);
  const n = (a, h) => new THREE.Vector3(x + c * a * b, y + h * b, z - s * a * b);
  const emzik = new THREE.CatmullRomCurve3([n(0.13, 0.13), n(0.2, 0.2), n(0.21, 0.34), n(0.27, 0.43)]);
  T.ekle(malzeme, new THREE.TubeGeometry(emzik, 8, 0.018 * b, 6), { renk });
  const kulp = new THREE.CatmullRomCurve3([n(-0.05, 0.46), n(-0.16, 0.44), n(-0.2, 0.3), n(-0.13, 0.17)]);
  T.ekle(malzeme, new THREE.TubeGeometry(kulp, 8, 0.013 * b, 6), { renk });
}

export function siniGeo(r) {
  return torna([[0, 0], [r * 0.88, 0], [r, 0.035], [r * 0.97, 0.042], [r * 0.86, 0.014], [0, 0.014]], 28);
}

/** Yatık ya da dik kitap: kapak, sayfa ağzı */
export function kitap(T, M, x, y, z, w, h, d, renk, { don = 0, yatik = false } = {}) {
  const k = [x, y, z];
  const t = 0.012;
  const ek = { k, d: [0, don, 0] };
  if (yatik) {
    T.kutu(M.duz, w, d, h, { ...ek, renk });
    T.kutu(M.duz, w * 0.94, d - t * 1.6, h * 1.012, { ...ek, renk: 0xf1e6c8 });
    T.kutu(M.duz, w * 1.004, d - t * 1.6, h * 0.3, { ...ek, renk });
  } else {
    T.kutu(M.duz, d, h, w, { ...ek, renk });
  }
}

/** Bir raf dolusu dik kitap (x0..x1 boyunca, sırtları +z'ye bakar) */
function kitapDizisi(T, M, r, x0, x1, y, z, enBoy = 0.26) {
  const renkler = [0x7d2320, 0x1d4a63, 0x2f6a4a, 0x8a5a2a, 0x4a2c55, 0xb98a3a, 0x3a3f4a, 0x9a4a30];
  let x = x0;
  while (x < x1 - 0.03) {
    const k = 0.028 + r() * 0.034;
    const h = enBoy * (0.72 + r() * 0.28);
    const w = 0.15 + r() * 0.03;
    if (r() < 0.07) {
      x += 0.05;
      continue;
    }
    const renk = renkler[Math.floor(r() * renkler.length)];
    T.kutu(M.duz, k, h, w, { k: [x + k / 2, y + h / 2, z - 0.09 + w / 2], renk });
    for (const o of [0.2, 0.8]) T.kutu(M.duz, k * 1.02, h * 0.035, 0.004, { k: [x + k / 2, y + h * o, z - 0.09 + w + 0.001], renk: ALTIN });
    x += k + 0.002;
  }
}

/** Kıvrımlı kumaş: pencere perdesi kanadı. Dış kenar x=0, iç kenar x=en; topla: ortadan kenara çekme payı */
function perdeKanadiGeo(en, boy, { kat = 5, genlik = 0.035, topla = 0, bagY = 0.45 } = {}) {
  const nx = kat * 6;
  const ny = 14;
  const g = new THREE.PlaneGeometry(en, boy, nx, ny);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / en + 0.5;
    const v = 0.5 - p.getY(i) / boy; // 0 üst .. 1 alt
    const bag = topla * Math.exp(-(((v - bagY) / 0.2) ** 2)) + topla * 0.55 * yumusakAdim(bagY, 1, v);
    const sik = 1 - bag;
    p.setXYZ(i, u * en * sik, -v * boy, Math.sin(u * kat * Math.PI * 2 + v * 0.8) * genlik * (0.45 + 0.55 * v) * (1 + bag * 0.5));
  }
  g.computeVertexNormals();
  return g;
}

/** Pencerenin önüne yerel eksen kurar: x pencere boyunca, +z odanın içine */
function pencereyeYerles(T, p, oda) {
  if (p.duvar === "kuzey") T.yerles(p.merkez, 0, -oda.z, 0);
  else T.yerles(oda.x, 0, p.merkez, -Math.PI / 2);
}

// ---------- HALI ----------
export function haliSer(T, M, malzeme, en, boy, sacak = 0xeadfc4, [hx, hz] = [0, 0]) {
  T.yerles(hx, 0, hz, 0);
  const g = new THREE.PlaneGeometry(en, boy, 24, 16).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const kenar = Math.min(en / 2 - Math.abs(p.getX(i)), boy / 2 - Math.abs(p.getZ(i)));
    p.setY(i, 0.016 * yumusakAdim(-0.01, 0.05, kenar) + Math.sin(p.getX(i) * 3.1 + p.getZ(i) * 2.3) * 0.0025);
  }
  g.computeVertexNormals();
  T.ekle(malzeme, g, { k: [0, 0.006, 0] });
  if (sacak == null) return;
  const r = tohumluRastgele(5);
  for (const s of [-1, 1]) {
    const n = Math.round(boy / 0.035);
    for (let i = 0; i < n; i++) {
      const z = -boy / 2 + (i + 0.5) * (boy / n);
      T.kutu(M.kumas, 0.09 + r() * 0.03, 0.006, 0.012, { k: [s * (en / 2 + 0.045), 0.008, z], d: [0, (r() - 0.5) * 0.35, 0], renk: sacak });
    }
  }
}

const HALILAR = [
  (T, M) => {
    T.yerles(0, 0, 0, 0);
    T.ekle(M.hasir, new THREE.PlaneGeometry(3.0, 2.1).rotateX(-Math.PI / 2), { k: [0, 0.012, 0], uv: [5, 3.5] });
    for (const s of [-1, 1]) {
      T.kutu(M.kumas, 3.04, 0.016, 0.07, { k: [0, 0.012, s * 1.05], renk: 0x7d5a30 });
      T.kutu(M.kumas, 0.07, 0.016, 2.14, { k: [s * 1.5, 0.012, 0], renk: 0x7d5a30 });
    }
  },
  (T, M) => haliSer(T, M, M.kilim, 3.1, 1.95),
  (T, M) => haliSer(T, M, M.selcuklu, 3.5, 2.4),
  (T, M) => haliSer(T, M, M.usak, 3.6, 2.48, 0xf2e8cf),
];

// ---------- SEDİR (batı duvarı boyunca; yerel x = kuzey, +z = odanın içi) ----------
const sedireYerles = (T) => T.yerles(-ODA.x, 0, -0.45, Math.PI / 2);

function sedirGovdesi(T, M, x0, x1, { h = 0.34, d = 0.82, renk = MESE, tahta = true }) {
  const w = x1 - x0;
  const cx = (x0 + x1) / 2;
  T.kutu(M.ahsap, w, 0.05, d, { k: [cx, h, d / 2], ...ahsapAyar(renk) });
  T.kutu(M.ahsap, w, 0.07, 0.04, { k: [cx, h - 0.03, d + 0.012], ...ahsapAyar(CEVIZ) });
  T.kutu(M.ahsap, w, 0.06, 0.03, { k: [cx, 0.03, d - 0.01], ...ahsapAyar(CEVIZ) });
  if (!tahta) return;
  for (const x of [x0 + 0.015, x1 - 0.015]) T.kutu(M.ahsap, 0.03, h - 0.04, d - 0.02, { k: [x, h / 2, d / 2], ...ahsapAyar(renk) });
  const n = Math.max(2, Math.round(w / 0.17));
  for (let i = 0; i < n; i++) {
    T.kutu(M.ahsap, w / n - 0.008, h - 0.06, 0.03, { k: [x0 + (i + 0.5) * (w / n), h / 2, d - 0.02], ...ahsapAyar(i % 2 ? renk : 0xcbab88) });
  }
}

const SEDIRLER = [
  (T, M, ek) => {
    sedireYerles(T);
    [[-0.98, 0xa8542f, 0xe2b866], [0, 0xc08a34, 0x7d2320], [0.98, 0x5e7a48, 0xead9ae]].forEach(([x, renk, islem], i) => {
      minder(T, M, x, 0.012, 0.42, 0.9, 0.7, 0.13, renk);
      yastik(T, M, x, 0.36, 0.16, { w: 0.68, h: 0.46, kalin: 0.18, renk, islem, egim: -0.2, don: (i - 1) * 0.05 });
    });
    ek.golge(0, 0.42, 3.1, 1.0);
    ek.engel(-3.2, -1.95, -2.48, 1.05);
  },
  (T, M, ek) => {
    sedireYerles(T);
    sedirGovdesi(T, M, -1.5, 1.5, {});
    minder(T, M, 0, 0.365, 0.41, 2.96, 0.8, 0.13, 0x8b2430);
    [-1.12, -0.37, 0.37, 1.12].forEach((x, i) => yastik(T, M, x, 0.72, 0.13, { w: 0.68, h: 0.46, renk: i % 2 ? 0xc99a3e : 0x8b2430, islem: i % 2 ? 0x7d2320 : 0xe2b866 }));
    ek.golge(0, 0.45, 3.4, 1.25);
    ek.engel(-3.2, -2.0, -2.32, 1.08);
  },
  (T, M, ek) => {
    // L biçimi: batı duvarı + kuzey penceresinin altı
    sedireYerles(T);
    sedirGovdesi(T, M, -1.5, 2.35, { renk: 0xcfae8c });
    minder(T, M, 0.02, 0.365, 0.41, 3.0, 0.8, 0.14, 0x176a74);
    [-1.12, -0.38, 0.36, 1.1].forEach((x, i) => yastik(T, M, x, 0.74, 0.13, { w: 0.66, h: 0.46, renk: i % 2 ? 0xe0b75e : 0x176a74, islem: i % 2 ? 0x176a74 : 0xf0d9a0 }));
    yastik(T, M, 0.72, 0.66, 0.36, { w: 0.36, h: 0.34, renk: 0xb8433a, islem: 0xf0d9a0, egim: -0.4, don: 0.25 });
    T.yerles(0, 0, -ODA.z, 0);
    sedirGovdesi(T, M, -2.36, -1.12, { renk: 0xcfae8c });
    minder(T, M, -2.16, 0.365, 0.41, 2.06, 0.8, 0.14, 0x176a74);
    yastik(T, M, -2.62, 0.7, 0.13, { w: 0.6, h: 0.4, renk: 0xb8433a, islem: 0xf0d9a0 });
    yastik(T, M, -1.95, 0.7, 0.13, { w: 0.6, h: 0.4, renk: 0xe0b75e, islem: 0x176a74 });
    yastik(T, M, -1.38, 0.68, 0.14, { w: 0.42, h: 0.36, renk: 0x176a74, islem: 0xf0d9a0, don: -0.15 });
    ek.golge(-2.0, 0.5, 2.6, 1.3);
    sedireYerles(T);
    ek.golge(0.3, 0.45, 4.2, 1.25);
    ek.engel(-3.2, -2.8, -2.32, 1.08);
    ek.engel(-3.2, -2.8, -1.08, -1.92);
  },
  (T, M, ek) => {
    sedireYerles(T);
    sedirGovdesi(T, M, -1.55, 1.55, { renk: CEVIZ, tahta: false, h: 0.36, d: 0.86 });
    // Oyma kemerli ön yüz
    const yuz = new THREE.Shape().moveTo(-1.55, 0).lineTo(1.55, 0).lineTo(1.55, 0.36).lineTo(-1.55, 0.36).closePath();
    for (let i = 0; i < 7; i++) {
      const delik = new THREE.Path();
      sivriKemer(delik, 0.3, 0.28, 0.07);
      const x = -1.29 + i * 0.43;
      const kay = new THREE.Path();
      kay.curves = delik.curves.map((c) => {
        const k = c.clone();
        for (const ad of ["v0", "v1", "v2"]) if (k[ad]) k[ad].x += x;
        return k;
      });
      yuz.holes.push(kay);
    }
    T.ekle(M.ahsap, new THREE.ExtrudeGeometry(yuz, { depth: 0.035, bevelEnabled: false, curveSegments: 6 }), { k: [0, 0, 0.83], uv: 0.8, renk: CEVIZ });
    T.kutu(M.duz, 3.06, 0.3, 0.02, { k: [0, 0.18, 0.8], renk: 0x3a2115 });
    for (let i = 0; i < 7; i++) T.ekle(M.pirinc, new THREE.SphereGeometry(0.022, 8, 6), { k: [-1.29 + i * 0.43, 0.13, 0.84], renk: ALTIN });
    T.kutu(M.pirinc, 3.12, 0.016, 0.02, { k: [0, 0.385, 0.872], renk: ALTIN });
    // Arkalık: dalgalı oyma taç
    const tac = new THREE.Shape().moveTo(-1.55, 0).lineTo(-1.55, 0.52);
    tac.bezierCurveTo(-1.2, 0.5, -1.0, 0.7, -0.72, 0.6);
    tac.bezierCurveTo(-0.45, 0.52, -0.3, 0.82, 0, 0.84);
    tac.bezierCurveTo(0.3, 0.82, 0.45, 0.52, 0.72, 0.6);
    tac.bezierCurveTo(1.0, 0.7, 1.2, 0.5, 1.55, 0.52).lineTo(1.55, 0).closePath();
    T.ekle(M.ahsap, new THREE.ExtrudeGeometry(tac, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 10 }), { k: [0, 0.4, 0.015], uv: 0.9, renk: CEVIZ });
    T.ekle(M.pirinc, new THREE.TorusGeometry(0.075, 0.012, 6, 20), { k: [0, 1.08, 0.085], renk: ALTIN });
    for (const s of [-1, 1]) {
      T.ekle(M.ahsap, torna([[0, 0], [0.055, 0], [0.055, 0.5], [0.035, 0.54], [0.06, 0.6], [0.03, 0.67], [0, 0.69]], 12), { k: [s * 1.52, 0.36, 0.06], uv: 0.6, renk: KOYU_CEVIZ });
    }
    minder(T, M, 0, 0.385, 0.44, 3.02, 0.82, 0.15, 0x1f6a45, M.kadife, 0.06);
    for (let i = 0; i < 38; i++) T.kutu(M.pirinc, 0.012, 0.05, 0.008, { k: [-1.48 + i * 0.08, 0.4, 0.862], renk: ALTIN });
    [-0.9, 0, 0.9].forEach((x, i) => yastik(T, M, x, 0.76, 0.16, { w: 0.74, h: 0.48, kalin: 0.2, renk: i === 1 ? 0xe9d9ae : 0x1f6a45, islem: i === 1 ? 0x1f6a45 : 0xe0b548 }));
    for (const s of [-1, 1]) {
      // Silindir baş yastığı
      const b = new THREE.CapsuleGeometry(0.12, 0.44, 5, 14).rotateX(Math.PI / 2);
      T.ekle(M.kadife, b, { k: [s * 1.33, 0.66, 0.44], renk: 0x8b2430 });
      for (const z of [0.24, 0.64]) T.ekle(M.pirinc, new THREE.TorusGeometry(0.121, 0.01, 5, 18), { k: [s * 1.33, 0.66, z], renk: ALTIN });
    }
    ek.golge(0, 0.48, 3.5, 1.3);
    ek.engel(-3.2, -2.05, -2.28, 1.14);
  },
];

// ---------- OCAK (kuzey duvarının ortası; yerel +z = odanın içi) ----------
/** Ocak ağzı: taban, isli iç yüzey, odunlar, köz ve alev */
export function atesKur(T, M, ek, { en = 0.74, boy = 0.8, on = 0.62, x: ox = 0 }) {
  const is = (x, y, z) => 0.35 + 0.5 * yumusakAdim(0.25, on, z) + 0.15 * (1 - yumusakAdim(0, boy, y));
  T.kutu(M.tas, en, boy + 0.1, 0.03, { k: [0, boy / 2, 0.06], uv: 1.1, renk: 0x54463c, golge: is });
  for (const s of [-1, 1]) T.kutu(M.tas, 0.03, boy + 0.1, on - 0.09, { k: [s * (en / 2 + 0.01), boy / 2, (on - 0.09) / 2], uv: 1.1, renk: 0x6b5a4c, golge: is }, 3);
  T.kutu(M.tas, en, 0.1, on - 0.1, { k: [0, boy + 0.075, (on - 0.1) / 2], uv: 1.1, renk: 0x3d332c });
  T.kutu(M.tas, en, 0.02, on, { k: [0, 0.095, on / 2], uv: 1.1, renk: 0x6b5d50 });
  const odun = { uv: 0.4, damar: true };
  T.boru(M.ahsap, [-0.24, 0.14, 0.2], [0.25, 0.15, 0.36], 0.045, { ...odun, renk: 0x6b452e }, 8);
  T.boru(M.ahsap, [-0.23, 0.15, 0.4], [0.24, 0.14, 0.22], 0.042, { ...odun, renk: 0x5a3a28 }, 8);
  T.boru(M.ahsap, [-0.17, 0.22, 0.34], [0.19, 0.24, 0.26], 0.04, { ...odun, renk: 0x7a5236 }, 8);
  const r = tohumluRastgele(9);
  for (let i = 0; i < 16; i++) T.ekle(M.koz, new THREE.IcosahedronGeometry(0.016 + r() * 0.02, 0), { k: [(r() - 0.5) * 0.42, 0.115 + r() * 0.02, 0.2 + r() * 0.24], renk: r() < 0.5 ? 0xff5a1f : 0xc93a12 });
  // Alev: çapraz üç yaprak
  for (const [a, w, h, z] of [[0, 0.56, 0.6, 0.31], [1.05, 0.44, 0.5, 0.3], [-1.05, 0.44, 0.52, 0.3]]) {
    const g = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0).rotateY(a);
    T.ekle(M.alev, g, { k: [0, 0.13, z] });
  }
  ek.isik(ox, 0.5, -ek.oda.z + 0.62, 0xff8a3c, 5.2);
}

/** Ortası kemerli ya da düz açıklıklı ön yüz levhası */
export function ocakYuzu(w, h, en, boy, kalin, kemerli) {
  const s = new THREE.Shape().moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, h).lineTo(-w / 2, h).closePath();
  const d = new THREE.Path();
  if (kemerli) sivriKemer(d, en, boy, 0.001);
  else d.moveTo(-en / 2, 0.001).lineTo(-en / 2, boy).lineTo(en / 2, boy).lineTo(en / 2, 0.001).closePath();
  s.holes.push(d);
  return new THREE.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: false, curveSegments: 10 });
}

function ocakTabani(T, M, renk = 0xb9ad9a, malzeme = M.tas) {
  T.yerles(0, 0, -ODA.z, 0);
  T.kutu(malzeme, 1.8, 0.09, 1.02, { k: [0, 0.045, 0.51], uv: 0.9, renk });
}

const ocakEngeli = (ek) => {
  ek.golge(0, 0.6, 2.2, 1.4);
  ek.engel(-0.92, -2.8, 0.92, -1.76);
};

const OCAKLAR = [
  (T, M, ek) => {
    ocakTabani(T, M);
    atesKur(T, M, ek, {});
    const tas = { uv: 0.95, renk: 0xc4b8a4 };
    for (const s of [-1, 1]) T.kutu(M.tas, 0.36, 1.06, 0.62, { k: [s * 0.56, 0.62, 0.31], ...tas });
    T.kutu(M.tas, 1.48, 0.4, 0.62, { k: [0, 1.0, 0.31], ...tas });
    T.kutu(M.ahsap, 1.72, 0.12, 0.76, { k: [0, 1.25, 0.37], ...ahsapAyar(CEVIZ) });
    T.kutu(M.tas, 1.14, ODA.h - 1.3, 0.44, { k: [0, (ODA.h + 1.3) / 2, 0.22], uv: 0.95, renk: 0xbcb09c });
    T.ekle(M.duz, torna(comlekProfili, 14, 0.62), { k: [-0.6, 1.31, 0.52], renk: 0xa85f36 });
    ocakEngeli(ek);
  },
  (T, M, ek) => {
    ocakTabani(T, M, 0xd2c7b2);
    atesKur(T, M, ek, {});
    const siva = { uv: 1.4, renk: 0xfff7ea };
    for (const s of [-1, 1]) T.kutu(M.siva, 0.34, 1.02, 0.54, { k: [s * 0.55, 0.6, 0.27], ...siva });
    T.kutu(M.siva, 1.44, 0.2, 0.54, { k: [0, 1.01, 0.27], ...siva });
    T.ekle(M.siva, ocakYuzu(1.44, 1.02, 0.72, 0.8, 0.08, true), { k: [0, 0.09, 0.54], uv: 1.4, renk: 0xfff7ea });
    // Yaşmak: yarım koni davlumbaz, eteği dalgalı
    const yasmak = new THREE.CylinderGeometry(0.2, 0.7, 1.35, 28, 6, true, -Math.PI / 2, Math.PI);
    const p = yasmak.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const alt = 1 - yumusakAdim(-0.675, -0.4, p.getY(i));
      const a = Math.atan2(p.getX(i), p.getZ(i));
      const k = 1 + alt * 0.06 * Math.cos(a * 12);
      p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
    }
    yasmak.computeVertexNormals();
    T.ekle(M.siva, yasmak, { k: [0, 1.8, 0.0], uv: 1.4, renk: 0xfffaf0, golge: (x, y) => 0.8 + 0.2 * yumusakAdim(1.1, 1.5, y) });
    T.kutu(M.siva, 0.42, 0.42, 0.22, { k: [0, 2.66, 0.1], ...siva });
    T.kutu(M.ahsap, 1.56, 0.07, 0.68, { k: [0, 1.13, 0.34], ...ahsapAyar(CEVIZ) });
    // İki yanda gömme lambalık
    for (const s of [-1, 1]) {
      const kemer = sivriKemer(new THREE.Shape(), 0.2, 0.3, 0);
      T.ekle(M.duz, new THREE.ShapeGeometry(kemer, 8), { k: [s * 0.545, 0.5, 0.623], renk: 0xc9b596 });
      T.ekle(M.duz, torna(comlekProfili, 12, 0.3), { k: [s * 0.545, 0.5, 0.64], renk: s > 0 ? 0xb8683a : 0x3f7f86 });
    }
    testi(T, M, -0.6, 1.165, 0.54, 0.5);
    ibrik(T, M, 0.58, 1.165, 0.54, 0.55, M.bakir, BAKIR, 0.4);
    ocakEngeli(ek);
  },
  (T, M, ek) => {
    ocakTabani(T, M, 0xcfc6b6);
    atesKur(T, M, ek, {});
    const siva = { uv: 1.4, renk: 0xfffaf0 };
    for (const s of [-1, 1]) T.kutu(M.siva, 0.4, 1.14, 0.54, { k: [s * 0.58, 0.66, 0.27], ...siva });
    T.kutu(M.siva, 1.56, 0.34, 0.54, { k: [0, 1.06, 0.27], ...siva });
    T.ekle(M.cini, ocakYuzu(1.36, 1.1, 0.72, 0.8, 0.04, true), { k: [0, 0.09, 0.54], uv: [3.1, 3.1] });
    for (const s of [-1, 1]) T.kutu(M.tas, 0.11, 1.14, 0.1, { k: [s * 0.735, 0.66, 0.57], uv: 1, renk: 0xf0e8d8 });
    T.kutu(M.tas, 1.72, 0.09, 0.72, { k: [0, 1.275, 0.36], uv: 1, renk: 0xf0e8d8 });
    // Kademeli davlumbaz ve çini kuşak
    [[1.34, 0.26, 0.58, 1.45], [1.14, 0.3, 0.48, 1.73], [0.92, 0.4, 0.38, 2.08], [0.7, 0.62, 0.3, 2.56]].forEach(([w, h, d, y], i) => {
      T.kutu(i === 1 ? M.cini : M.siva, w, h, d, i === 1 ? { k: [0, y, d / 2], uv: 0.36 } : { k: [0, y, d / 2], ...siva });
      T.kutu(M.tas, w + 0.06, 0.035, d + 0.03, { k: [0, y + h / 2, (d + 0.03) / 2], uv: 1, renk: 0xf0e8d8 });
    });
    ibrik(T, M, -0.62, 1.32, 0.5, 0.6, M.bakir, BAKIR, Math.PI);
    ibrik(T, M, 0.62, 1.32, 0.5, 0.6, M.bakir, BAKIR, 0);
    ocakEngeli(ek);
  },
  (T, M, ek) => {
    ocakTabani(T, M, 0xffffff, M.mermer);
    atesKur(T, M, ek, {});
    const mer = { uv: 1.2, renk: 0xffffff };
    for (const s of [-1, 1]) T.kutu(M.mermer, 0.42, 1.16, 0.54, { k: [s * 0.59, 0.67, 0.27], ...mer });
    T.kutu(M.mermer, 1.6, 0.36, 0.54, { k: [0, 1.07, 0.27], ...mer });
    T.ekle(M.mermer, ocakYuzu(1.24, 1.12, 0.72, 0.8, 0.07, true), { k: [0, 0.09, 0.54], uv: 1.2, renk: 0xfffdf8 });
    const cizgi = ocakYuzu(0.84, 0.94, 0.76, 0.84, 0.014, true);
    T.ekle(M.pirinc, cizgi, { k: [0, 0.09, 0.61], renk: ALTIN });
    T.ekle(M.mermer, ocakYuzu(0.82, 0.92, 0.79, 0.87, 0.02, true), { k: [0, 0.09, 0.61], uv: 1.2 });
    for (const s of [-1, 1]) {
      // Burmalı sütunce
      const g = new THREE.CylinderGeometry(0.06, 0.06, 0.86, 16, 26);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getX(i), p.getZ(i));
        const k = 1 + 0.16 * Math.sin(a * 4 + p.getY(i) * 22);
        p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
      }
      g.computeVertexNormals();
      T.ekle(M.mermer, g, { k: [s * 0.71, 0.63, 0.6], uv: 1.2 });
      for (const [y, h] of [[0.15, 0.1], [1.12, 0.12]]) T.kutu(M.mermer, 0.18, h, 0.18, { k: [s * 0.71, y, 0.6], ...mer });
      for (const y of [0.21, 1.05]) T.ekle(M.pirinc, new THREE.TorusGeometry(0.066, 0.011, 6, 18).rotateX(Math.PI / 2), { k: [s * 0.71, y, 0.6], renk: ALTIN });
      T.ekle(M.pirinc, new THREE.TorusGeometry(0.06, 0.009, 6, 20), { k: [s * 0.45, 0.98, 0.615], renk: ALTIN });
      T.ekle(M.cini, new THREE.CircleGeometry(0.055, 20), { k: [s * 0.45, 0.98, 0.614], uv: [0.5, 0.5] });
    }
    // Mukarnas: aşağı doğru daralan küçük nişler
    for (let k = 0; k < 3; k++) {
      const n = 11 - k;
      const w = 1.62 - k * 0.1;
      for (let i = 0; i < n; i++) {
        const g = new THREE.SphereGeometry(w / n / 2, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1.15);
        T.ekle(M.mermer, g, { k: [-w / 2 + (i + 0.5) * (w / n), 1.27 + (2 - k) * 0.062, 0.6 - k * 0.045], renk: 0xfffaf0 });
      }
    }
    T.kutu(M.mermer, 1.86, 0.07, 0.8, { k: [0, 1.49, 0.4], ...mer });
    T.kutu(M.pirinc, 1.862, 0.014, 0.802, { k: [0, 1.452, 0.4], renk: ALTIN });
    [[1.3, 0.5, 0.42, 1.78], [1.06, 0.4, 0.34, 2.23], [0.84, 0.44, 0.28, 2.64]].forEach(([w, h, d, y]) => {
      T.kutu(M.mermer, w, h, d, { k: [0, y, d / 2], ...mer });
      T.kutu(M.pirinc, w + 0.05, 0.022, d + 0.026, { k: [0, y + h / 2, (d + 0.026) / 2], renk: ALTIN });
    });
    T.ekle(M.cini, new THREE.CircleGeometry(0.17, 28), { k: [0, 1.79, 0.425], uv: [1, 1] });
    T.ekle(M.pirinc, new THREE.TorusGeometry(0.175, 0.016, 8, 30), { k: [0, 1.79, 0.425], renk: ALTIN });
    for (const s of [-1, 1]) {
      T.ekle(M.pirinc, torna([[0, 0], [0.08, 0], [0.07, 0.02], [0.02, 0.05], [0.02, 0.2], [0.045, 0.22], [0.03, 0.26], [0, 0.26]], 14), { k: [s * 0.74, 1.525, 0.56], renk: ALTIN });
      T.ekle(M.duz, new THREE.CylinderGeometry(0.02, 0.022, 0.16, 10), { k: [s * 0.74, 1.86, 0.56], renk: 0xfff3dc });
      T.ekle(M.fener, new THREE.SphereGeometry(0.015, 8, 6).scale(1, 2.1, 1), { k: [s * 0.74, 1.97, 0.56], renk: 0xffd27a });
    }
    ocakEngeli(ek);
  },
];

// ---------- PERDE (üç pencerenin hepsine) ----------
export function perdeTak(T, M, malzeme, { renk = 0xffffff, uv = null, topla = 0.3, bag = null, korniz = CEVIZ, genlik = 0.032, boyEk = 0.34, kapak = false, oda = ODA, pencereler = PENCERELER }) {
  for (const p of pencereler) {
    pencereyeYerles(T, p, oda);
    const yari = p.w / 2 + 0.24;
    const ust = p.ust + 0.17;
    const boy = ust - p.alt + boyEk;
    T.boru(kapak ? M.pirinc : M.ahsap, [-yari - 0.1, ust, 0.12], [yari + 0.1, ust, 0.12], 0.017, kapak ? { renk: ALTIN } : { uv: 0.5, renk: korniz }, 10);
    for (const s of [-1, 1]) {
      T.ekle(kapak ? M.pirinc : M.ahsap, new THREE.SphereGeometry(0.034, 12, 8), { k: [s * (yari + 0.12), ust, 0.12], renk: kapak ? ALTIN : korniz });
      T.kutu(M.ahsap, 0.03, 0.05, 0.13, { k: [s * (yari + 0.03), ust, 0.06], uv: 0.6, renk: korniz });
      for (let i = 0; i < 6; i++) T.ekle(kapak ? M.pirinc : M.ahsap, new THREE.TorusGeometry(0.025, 0.005, 5, 12).rotateY(Math.PI / 2), { k: [s * (yari - i * 0.078), ust, 0.12], renk: kapak ? ALTIN : korniz });
      const g = perdeKanadiGeo(0.46, boy, { topla, genlik });
      if (uv) {
        const a = g.attributes.uv;
        for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * uv[0], a.getY(i) * uv[1]);
      }
      if (s > 0) {
        g.scale(-1, 1, 1);
        const d = g.index.array;
        for (let i = 0; i < d.length; i += 3) [d[i], d[i + 1]] = [d[i + 1], d[i]];
        g.computeVertexNormals();
      }
      T.ekle(malzeme, g, { k: [s * yari, ust - 0.02, 0.12], renk });
      if (bag != null) {
        T.ekle(bag === ALTIN ? M.pirinc : M.kumas, new THREE.TorusGeometry(0.115, 0.017, 6, 18).rotateX(Math.PI / 2).scale(1, 1, 0.55), { k: [s * (yari - 0.12), ust - boy * 0.45, 0.125], renk: bag });
      }
    }
    if (kapak) {
      // Kornişin üstünde dökümlü kadife farbala ve altın saçak
      const w = yari * 2 + 0.16;
      const f = new THREE.PlaneGeometry(w, 0.27, 60, 4);
      const q = f.attributes.position;
      for (let i = 0; i < q.count; i++) {
        const u = q.getX(i) / w + 0.5;
        const alt = 0.5 - q.getY(i) / 0.27;
        q.setY(i, q.getY(i) - alt * Math.abs(Math.sin(u * Math.PI * 3)) * 0.09);
        q.setZ(i, Math.sin(u * 60) * 0.012 * (0.4 + alt));
      }
      f.computeVertexNormals();
      T.ekle(malzeme, f, { k: [0, ust - 0.07, 0.185], renk });
      for (let i = 0; i < 46; i++) {
        const u = (i + 0.5) / 46;
        T.kutu(M.pirinc, 0.012, 0.05, 0.008, { k: [(u - 0.5) * w, ust - 0.225 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.09, 0.19], renk: ALTIN });
      }
      T.kutu(M.pirinc, w + 0.03, 0.03, 0.03, { k: [0, ust + 0.065, 0.185], renk: ALTIN });
    }
  }
}

const PERDELER = [
  () => {},
  (T, M) => perdeTak(T, M, M.bez, { renk: 0xfff6e2, topla: 0.22 }),
  (T, M) => perdeTak(T, M, M.basma, { uv: [1.6, 3.4], topla: 0.42, bag: 0xc2445a }),
  (T, M) => perdeTak(T, M, M.kadife, { renk: 0x8a1f3a, topla: 0.46, bag: ALTIN, genlik: 0.045, boyEk: 0.5, kapak: true }),
];

// ---------- KANDİL (tavandan sarkar) ----------
const KANDIL_Z = 0.1;
export function zincir(T, M, x, y0, y1, z, renk = 0x5a5450, malzeme = M.demir) {
  T.boru(malzeme, [x, y0, z], [x, y1, z], 0.007, { renk }, 5);
  const n = Math.floor(Math.abs(y1 - y0) / 0.06);
  for (let i = 1; i < n; i++) T.ekle(malzeme, new THREE.TorusGeometry(0.014, 0.004, 4, 8).rotateY((i % 2) * 1.57), { k: [x, Math.min(y0, y1) + i * 0.06, z], renk });
}

export function fenerGovdesi(T, M, x, y, z, b, malzeme, renk, kenar) {
  const cam = new THREE.CylinderGeometry(0.105 * b, 0.105 * b, 0.24 * b, kenar, 1, true);
  T.ekle(M.cam, cam, { k: [x, y, z], renk: 0xfff0cc });
  T.ekle(M.fener, new THREE.SphereGeometry(0.026 * b, 10, 8).scale(1, 1.9, 1), { k: [x, y - 0.02 * b, z], renk: 0xffd690 });
  T.ekle(M.duz, new THREE.CylinderGeometry(0.026 * b, 0.03 * b, 0.08 * b, 10), { k: [x, y - 0.09 * b, z], renk: 0xfff1d4 });
  for (let i = 0; i < kenar; i++) {
    const a = ((i + 0.5) / kenar) * Math.PI * 2;
    T.kutu(malzeme, 0.013 * b, 0.26 * b, 0.013 * b, { k: [x + Math.sin(a) * 0.108 * b, y, z + Math.cos(a) * 0.108 * b], renk });
  }
  T.ekle(malzeme, new THREE.CylinderGeometry(0.13 * b, 0.12 * b, 0.03 * b, kenar), { k: [x, y - 0.14 * b, z], renk });
  T.ekle(malzeme, new THREE.CylinderGeometry(0.13 * b, 0.13 * b, 0.022 * b, kenar), { k: [x, y + 0.135 * b, z], renk });
  T.ekle(malzeme, new THREE.ConeGeometry(0.135 * b, 0.13 * b, kenar), { k: [x, y + 0.21 * b, z], renk });
  T.ekle(malzeme, new THREE.TorusGeometry(0.03 * b, 0.007 * b, 5, 12), { k: [x, y + 0.3 * b, z], renk });
}

export function camKandil(T, M, x, y, z, b, malzeme) {
  // Camî kandili biçimi: geniş ağız, dar boyun, yuvarlak karın
  T.ekle(malzeme, torna([[0.02, -0.15], [0.05, -0.145], [0.1, -0.1], [0.125, -0.02], [0.105, 0.05], [0.07, 0.085], [0.075, 0.1], [0.115, 0.17]], 18, b), { k: [x, y, z] });
  T.ekle(M.pirinc, new THREE.TorusGeometry(0.115 * b, 0.007 * b, 5, 20).rotateX(Math.PI / 2), { k: [x, y + 0.17 * b, z], renk: ALTIN });
  T.ekle(M.pirinc, torna([[0, -0.21], [0.012, -0.2], [0.02, -0.17], [0.05, -0.145], [0, -0.14]], 12, b), { k: [x, y, z], renk: ALTIN });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    T.boru(M.pirinc, [x + Math.sin(a) * 0.112 * b, y + 0.17 * b, z + Math.cos(a) * 0.112 * b], [x, y + 0.4 * b, z], 0.004, { renk: ALTIN }, 4);
  }
}

const KANDILLER = [
  (T, M, ek) => {
    T.yerles(0, 0, KANDIL_Z, 0);
    zincir(T, M, 0, 2.5, ODA.h - 0.14, 0);
    fenerGovdesi(T, M, 0, 2.2, 0, 1, M.demir, 0x4a4643, 4);
    ek.isik(0, 2.1, KANDIL_Z, 0xffc47a, 2.6);
  },
  (T, M, ek) => {
    T.yerles(0, 0, KANDIL_Z, 0);
    zincir(T, M, 0, 2.55, ODA.h - 0.14, 0, BAKIR, M.bakir);
    fenerGovdesi(T, M, 0, 2.2, 0, 1.22, M.bakir, BAKIR, 8);
    ek.isik(0, 2.08, KANDIL_Z, 0xffc070, 3.6);
  },
  (T, M, ek) => {
    T.yerles(0, 0, KANDIL_Z, 0);
    T.ekle(M.pirinc, torna([[0, 0], [0.16, 0.02], [0.17, 0.05], [0, 0.07]], 20), { k: [0, ODA.h - 0.2, 0], renk: ALTIN });
    [[0, 2.02, 0.05, 1.15, "mozaikMavi"], [-0.3, 2.24, -0.06, 0.95, "mozaikKirmizi"], [0.3, 2.3, -0.02, 0.95, "mozaikYesil"]].forEach(([x, y, z, b, ad]) => {
      T.boru(M.pirinc, [x, y + 0.4 * b, z], [x * 0.35, ODA.h - 0.18, z * 0.4], 0.005, { renk: ALTIN }, 5);
      camKandil(T, M, x, y, z, b, M[ad]);
    });
    ek.isik(0, 2.0, KANDIL_Z, 0xffc98c, 4.2);
  },
  (T, M, ek) => {
    T.yerles(0, 0, KANDIL_Z, 0);
    const R = 0.46;
    const y = 2.18;
    zincir(T, M, 0, 2.52, ODA.h - 0.14, 0, ALTIN, M.pirinc);
    T.ekle(M.pirinc, torna([[0, 0], [0.05, 0.02], [0.03, 0.06], [0.07, 0.11], [0.02, 0.17], [0, 0.18]], 16), { k: [0, 2.4, 0], renk: ALTIN });
    for (const [r, yy, k] of [[R, y, 0.016], [R * 0.52, y + 0.14, 0.012]]) T.ekle(M.pirinc, new THREE.TorusGeometry(r, k, 8, 44).rotateX(Math.PI / 2), { k: [0, yy, 0], renk: ALTIN });
    T.ekle(M.pirinc, torna([[0, -0.09], [0.02, -0.07], [0.05, -0.02], [0.02, 0.02], [0.02, 0.24]], 14), { k: [0, y, 0], renk: ALTIN });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const x = Math.sin(a) * R;
      const z = Math.cos(a) * R;
      T.boru(M.pirinc, [x, y, z], [0, 2.44, 0], 0.005, { renk: ALTIN }, 4);
      T.boru(M.pirinc, [x, y, z], [0, y, 0], 0.008, { renk: ALTIN }, 5);
      // Kâse kandil ve alevi
      T.ekle(M.cam, torna([[0, -0.05], [0.03, -0.045], [0.05, 0], [0.055, 0.05]], 12), { k: [x, y + 0.055, z], renk: 0xffbe6a });
      T.ekle(M.koz, new THREE.SphereGeometry(0.02, 10, 8).scale(1, 2.1, 1), { k: [x, y + 0.13, z], renk: 0xff9a2c });
      if (i % 2 === 0) {
        const xi = x * 0.52;
        const zi = z * 0.52;
        T.ekle(M.cam, torna([[0, -0.04], [0.03, -0.035], [0.045, 0.04]], 12), { k: [xi, y + 0.19, zi], renk: 0xffbe6a });
        T.ekle(M.koz, new THREE.SphereGeometry(0.018, 10, 8).scale(1, 2.1, 1), { k: [xi, y + 0.255, zi], renk: 0xff9a2c });
      }
      T.ekle(M.pirinc, new THREE.OctahedronGeometry(0.022).scale(1, 1.7, 1), { k: [x, y - 0.05, z], renk: ALTIN });
    }
    ek.isik(0, 2.02, KANDIL_Z, 0xffd595, 5.6);
  },
];

// ---------- SOFRA (halının ortası) ----------
export function cayBardagi(T, M, x, y, z) {
  T.ekle(M.duz, new THREE.CylinderGeometry(0.05, 0.045, 0.01, 14), { k: [x, y + 0.005, z], renk: 0xf6efe0 });
  T.ekle(M.duz, torna([[0, 0], [0.022, 0], [0.026, 0.02], [0.019, 0.04], [0.027, 0.075], [0, 0.07]], 12), { k: [x, y + 0.01, z], renk: 0xa83a12 });
}

function cevreMinderleri(T, M, r, renkler, islemler) {
  renkler.forEach((renk, i) => {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const x = Math.sin(a) * r * 1.12;
    const z = Math.cos(a) * r * 0.92;
    const g = yastikGeo(0.5, 0.5, 0.17, 12).rotateX(-Math.PI / 2).rotateY(a + i * 0.3);
    const c1 = new THREE.Color(renk);
    const c2 = new THREE.Color(islemler[i % islemler.length]);
    T.ekle(M.kumas, g, { k: [x, 0.1, z], yuzBoya: true, boya: (c, px, py, pz) => c.copy(Math.abs(Math.hypot(px - x, pz - z) - 0.13) < 0.025 ? c2 : c1) });
  });
}

const SOFRALAR = [
  (T, M, ek) => {
    T.yerles(0, 0, 0.05, 0);
    // Kareli sofra bezi: kare ızgaranın dışta kalan uçları daireye çekilir
    const bez = new THREE.PlaneGeometry(1.44, 1.44, 16, 16).rotateX(-Math.PI / 2);
    const q = bez.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const u = Math.hypot(q.getX(i), q.getZ(i));
      if (u > 0.7) q.setXYZ(i, (q.getX(i) / u) * 0.7, 0, (q.getZ(i) / u) * 0.7);
    }
    T.ekle(M.kumas, bez, {
      k: [0, 0.03, 0],
      yuzBoya: true,
      boya: (c, x, y, z, i) => {
        const kare = Math.floor(i / 6);
        const [a, b] = [kare % 16, Math.floor(kare / 16)];
        c.set(a % 2 && b % 2 ? 0xb4503f : a % 2 || b % 2 ? 0xdda58e : 0xf4ead2);
      },
    });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.44, 0.44, 0.035, 36), { k: [0, 0.2, 0], uv: 0.7, renk: MESE });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.2, 0.25, 0.15, 14), { k: [0, 0.105, 0], uv: 0.6, renk: CEVIZ });
    T.ekle(M.duz, torna(comlekProfili, 16, 0.5), { k: [-0.17, 0.218, -0.12], renk: 0xb0643a });
    T.ekle(M.ahsap, torna([[0, 0], [0.07, 0], [0.13, 0.05], [0.12, 0.055], [0, 0.02]], 16), { k: [0.19, 0.218, -0.12], uv: 0.4, renk: MESE });
    // Köy ekmeği
    T.ekle(M.duz, new THREE.SphereGeometry(0.11, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.15, 0.6, 1), { k: [0.0, 0.218, 0.2], boya: (c, x, y) => c.set(y > 0.27 ? 0xc98a48 : 0xa8682f) });
    ek.golge(0, 0, 1.5, 1.5);
    ek.engel(-0.5, -0.45, 0.5, 0.55);
    ek.ust(-0.02, 0.222, 0.02);
  },
  (T, M, ek) => {
    T.yerles(0, 0, 0.05, 0);
    T.ekle(M.ahsap, yuvarlak(1.02, 0.045, 0.7, 0.015), { k: [0, 0.37, 0], ...ahsapAyar(CEVIZ) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      T.ekle(M.ahsap, torna([[0, 0], [0.022, 0], [0.034, 0.05], [0.022, 0.12], [0.036, 0.22], [0.03, 0.28], [0.038, 0.35], [0, 0.35]], 10), { k: [sx * 0.43, 0, sz * 0.27], uv: 0.4, renk: KOYU_CEVIZ });
    }
    for (const s of [-1, 1]) {
      T.kutu(M.ahsap, 0.84, 0.07, 0.025, { k: [0, 0.31, s * 0.29], ...ahsapAyar(KOYU_CEVIZ) });
      T.kutu(M.ahsap, 0.025, 0.07, 0.54, { k: [s * 0.45, 0.31, 0], ...ahsapAyar(KOYU_CEVIZ) });
    }
    T.kutu(M.bez, 0.36, 0.006, 0.76, { k: [0, 0.397, 0], renk: 0xf4e8cc });
    for (const s of [-1, 1]) {
      T.kutu(M.bez, 0.36, 0.13, 0.006, { k: [0, 0.335, s * 0.378], renk: 0xf4e8cc });
      // İşlemeli uçlar
      for (const [dz, renk] of [[0.33, 0x8b2430], [0.3, 0xc99a3e], [0.27, 0x2f6f7a]]) T.kutu(M.bez, 0.361, 0.0072, 0.014, { k: [0, 0.397, s * dz], renk });
      for (const [y, renk] of [[0.36, 0x8b2430], [0.335, 0xc99a3e], [0.31, 0x2f6f7a]]) T.kutu(M.bez, 0.361, 0.013, 0.0072, { k: [0, y, s * 0.378], renk });
    }
    testi(T, M, -0.3, 0.395, -0.14, 0.42, 0xb8683a);
    T.ekle(M.duz, torna([[0, 0], [0.06, 0], [0.13, 0.055], [0.12, 0.06], [0, 0.02]], 18), { k: [0.3, 0.395, -0.1], renk: 0x2f7f86 });
    [[0.27, -0.1, 0xc8342a], [0.34, -0.12, 0xd9a02c], [0.31, -0.05, 0xb52a22]].forEach(([x, z, renk]) => T.ekle(M.duz, new THREE.SphereGeometry(0.042, 12, 9), { k: [x, 0.455, z], renk }));
    cevreMinderleri(T, M, 0.92, [0x5e7a48, 0x8b2430, 0xc08a34, 0x2f6f7a], [0xf0dcae]);
    ek.golge(0, 0, 1.7, 1.35);
    ek.engel(-0.62, -0.42, 0.62, 0.52);
    ek.ust(0, 0.402, 0.12);
  },
  (T, M, ek) => {
    T.yerles(0, 0, 0.05, 0);
    // Katlanır sini altlığı
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const b = a + 0.75;
      T.kiris(M.ahsap, [Math.sin(a) * 0.34, 0.01, Math.cos(a) * 0.34], [Math.sin(b) * 0.34, 0.34, Math.cos(b) * 0.34], 0.03, { uv: 0.5, renk: CEVIZ });
    }
    T.ekle(M.bakir, siniGeo(0.55), { k: [0, 0.35, 0], renk: BAKIR });
    for (const r of [0.44, 0.3]) T.ekle(M.bakir, new THREE.TorusGeometry(r, 0.004, 4, 40).rotateX(Math.PI / 2), { k: [0, 0.366, 0], renk: 0xf0a868 });
    // Semaver
    const s = [-0.2, 0.364, -0.18];
    T.ekle(M.pirinc, torna([[0, 0], [0.1, 0], [0.09, 0.025], [0.045, 0.05], [0.05, 0.085], [0.105, 0.14], [0.125, 0.25], [0.105, 0.34], [0.115, 0.355], [0.06, 0.39], [0.05, 0.43], [0.065, 0.44], [0, 0.445]], 22), { k: s, renk: 0xe6b552 });
    for (const y of [1, -1]) T.ekle(M.pirinc, new THREE.TorusGeometry(0.04, 0.009, 6, 12), { k: [s[0] + y * 0.15, s[1] + 0.27, s[2]], renk: ALTIN });
    T.boru(M.pirinc, [s[0], s[1] + 0.16, s[2] + 0.1], [s[0], s[1] + 0.145, s[2] + 0.19], 0.012, { renk: ALTIN }, 8);
    T.kutu(M.pirinc, 0.05, 0.012, 0.012, { k: [s[0], s[1] + 0.185, s[2] + 0.17], renk: ALTIN });
    T.ekle(M.duz, torna([[0, 0], [0.05, 0], [0.075, 0.05], [0.055, 0.09], [0.02, 0.11], [0, 0.125]], 16), { k: [s[0], s[1] + 0.445, s[2]], renk: 0xf6f0e2 });
    T.ekle(M.duz, new THREE.TorusGeometry(0.066, 0.007, 5, 18).rotateX(Math.PI / 2), { k: [s[0], s[1] + 0.49, s[2]], renk: 0x1f5a8a });
    [[0.2, -0.26], [0.34, -0.06], [0.3, 0.2], [-0.36, 0.16]].forEach(([x, z]) => cayBardagi(T, M, x, 0.364, z));
    T.ekle(M.duz, torna([[0, 0], [0.04, 0], [0.075, 0.035], [0.07, 0.04], [0, 0.015]], 14), { k: [0.1, 0.364, -0.08], renk: 0xf2ead8 });
    for (let i = 0; i < 5; i++) T.kutu(M.duz, 0.02, 0.018, 0.02, { k: [0.08 + (i % 3) * 0.022, 0.392 + (i > 2 ? 0.014 : 0), -0.09 + (i % 2) * 0.022], d: [0, i, 0], renk: 0xffffff });
    cevreMinderleri(T, M, 0.98, [0x176a74, 0xb8433a, 0xc08a34, 0x5e7a48], [0xf3dfae]);
    ek.golge(0, 0, 1.5, 1.5);
    ek.engel(-0.58, -0.5, 0.58, 0.6);
    ek.ust(0.02, 0.37, 0.2);
  },
  (T, M, ek) => {
    T.yerles(0, 0, 0.05, 0);
    // Sekizgen sedef kakma sehpa: yüzler kemerli ayak
    const R = 0.46;
    const w = 2 * R * Math.tan(Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const yuz = new THREE.Shape().moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, 0.38).lineTo(-w / 2, 0.38).closePath();
      const d = new THREE.Path();
      sivriKemer(d, w * 0.6, 0.23, 0.001);
      yuz.holes.push(d);
      const g = new THREE.ExtrudeGeometry(yuz, { depth: 0.02, bevelEnabled: false, curveSegments: 6 });
      T.ekle(M.sedef, g.translate(0, 0, R - 0.02), { d: [0, a, 0], uv: [2.7, 2.7] });
    }
    T.ekle(M.sedef, new THREE.CylinderGeometry(0.56, 0.56, 0.035, 8, 1).rotateY(Math.PI / 8), { k: [0, 0.4, 0], uv: 0.42 });
    T.ekle(M.pirinc, new THREE.CylinderGeometry(0.568, 0.568, 0.012, 8, 1, true).rotateY(Math.PI / 8), { k: [0, 0.4, 0], renk: ALTIN });
    ibrik(T, M, -0.22, 0.418, -0.2, 0.62, M.pirinc, ALTIN, 0.6);
    for (const [x, z] of [[0.16, -0.24], [0.32, -0.08], [-0.34, 0.1]]) {
      T.ekle(M.duz, new THREE.CylinderGeometry(0.052, 0.045, 0.01, 16), { k: [x, 0.424, z], renk: 0x1f5a8a });
      T.ekle(M.duz, torna([[0, 0], [0.024, 0], [0.036, 0.03], [0.036, 0.05], [0, 0.044]], 14), { k: [x, 0.43, z], renk: 0xfbf6ea });
    }
    T.ekle(M.pirinc, torna([[0, 0], [0.05, 0], [0.03, 0.02], [0.09, 0.06], [0.085, 0.065], [0, 0.03]], 18), { k: [0.26, 0.418, 0.18], renk: ALTIN });
    const r = tohumluRastgele(3);
    for (let i = 0; i < 9; i++) T.ekle(M.duz, yuvarlak(0.032, 0.024, 0.032, 0.006), { k: [0.26 + (r() - 0.5) * 0.09, 0.468 + (i > 5 ? 0.022 : 0), 0.18 + (r() - 0.5) * 0.09], d: [0, r() * 3, 0], renk: [0xf0a0ae, 0xf6e6c0, 0xc7dca0][i % 3] });
    cevreMinderleri(T, M, 1.0, [0x8a1f3a, 0x1f6a45, 0x8a1f3a, 0x1f6a45], [0xe9c566]);
    ek.golge(0, 0, 1.6, 1.6);
    ek.engel(-0.6, -0.52, 0.6, 0.62);
    ek.ust(0, 0.42, 0.14);
  },
];

// ---------- DERS MASASI (doğu penceresinin önü; yerel x = güneye doğru, +z = odanın içi) ----------
const masayaYerles = (T) => T.yerles(ODA.x, 0, -0.9, -Math.PI / 2);

function acikKitap(T, M, x, y, z, b = 1, don = 0) {
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(0.16 * b, 0.22 * b, 8, 1).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / (0.16 * b) + 0.5;
      p.setXYZ(i, s * u * 0.16 * b, 0.02 * b * Math.sin(u * Math.PI * 0.9) + 0.006, p.getZ(i));
    }
    if (s < 0) {
      const d = g.index.array;
      for (let i = 0; i < d.length; i += 3) [d[i], d[i + 1]] = [d[i + 1], d[i]];
    }
    g.computeVertexNormals();
    g.rotateY(don);
    T.ekle(M.bez, g, { k: [x, y, z], renk: 0xfdf5de });
    for (let i = 0; i < 6; i++) {
      const c = new THREE.BoxGeometry(0.11 * b, 0.001, 0.005 * b).translate(s * 0.08 * b, 0.0275 * b + 0.002, (-0.075 + i * 0.03) * b).rotateY(don);
      T.ekle(M.duz, c, { k: [x, y, z], renk: 0x7a6a55 });
    }
  }
  T.ekle(M.duz, new THREE.BoxGeometry(0.34 * b, 0.008, 0.235 * b).rotateY(don), { k: [x, y + 0.002, z], renk: 0x7a2f22 });
}

function kalemlik(T, M, x, y, z) {
  T.ekle(M.duz, torna([[0, 0], [0.035, 0], [0.04, 0.09], [0.034, 0.09], [0, 0.01]], 14), { k: [x, y, z], renk: 0x2f7f86 });
  [[0.01, 0.12, 0xd8a02c], [-0.012, -0.1, 0xb8322a], [0.004, 0.02, 0x2f6a4a]].forEach(([dx, e, renk], i) => T.ekle(M.duz, new THREE.CylinderGeometry(0.0045, 0.0045, 0.17, 6), { k: [x + dx, y + 0.1, z + (i - 1) * 0.01], d: [e, 0, e], renk }));
}

function hokka(T, M, x, y, z) {
  T.ekle(M.pirinc, torna([[0, 0], [0.036, 0], [0.04, 0.03], [0.02, 0.045], [0.022, 0.055], [0, 0.05]], 14), { k: [x, y, z], renk: ALTIN });
  const tuy = new THREE.Shape().moveTo(0, 0);
  tuy.bezierCurveTo(0.035, 0.08, 0.03, 0.18, 0.004, 0.26);
  tuy.bezierCurveTo(-0.02, 0.18, -0.022, 0.08, 0, 0);
  T.ekle(M.bez, new THREE.ShapeGeometry(tuy, 8), { k: [x, y + 0.03, z], d: [0.2, 0.5, -0.35], renk: 0xfbf6ea });
}

export function masaKandili(T, M, x, y, z) {
  T.ekle(M.pirinc, torna([[0, 0], [0.06, 0], [0.055, 0.015], [0.02, 0.03], [0.02, 0.06], [0.055, 0.085], [0.055, 0.12], [0.02, 0.135], [0, 0.135]], 16), { k: [x, y, z], renk: ALTIN });
  T.ekle(M.cam, torna([[0.025, 0], [0.045, 0.05], [0.025, 0.12], [0.022, 0.17]], 14), { k: [x, y + 0.135, z], renk: 0xfff0d0 });
  T.ekle(M.fener, new THREE.SphereGeometry(0.014, 8, 6).scale(1, 2.1, 1), { k: [x, y + 0.175, z], renk: 0xffd690 });
}

export function sandalye(T, M, x, z, renk, minderRenk, arkalik) {
  const h = 0.44;
  T.ekle(M.ahsap, yuvarlak(0.42, 0.04, 0.4, 0.012), { k: [x, h, z], ...ahsapAyar(renk) });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const arka = sz > 0 && arkalik;
    T.kutu(M.ahsap, 0.035, arka ? 0.95 : h, 0.035, { k: [x + sx * 0.175, (arka ? 0.95 : h) / 2, z + sz * 0.165], ...ahsapAyar(renk, 0.6) });
  }
  for (const s of [-1, 1]) T.kutu(M.ahsap, 0.02, 0.025, 0.3, { k: [x + s * 0.175, 0.17, z], ...ahsapAyar(renk, 0.6) });
  if (minderRenk != null) minder(T, M, x, h + 0.015, z, 0.38, 0.36, 0.055, minderRenk, null, 0.025);
  if (arkalik) {
    for (const y of [0.62, 0.76]) T.kutu(M.ahsap, 0.33, 0.05, 0.018, { k: [x, y, z + 0.165], ...ahsapAyar(renk, 0.6) });
    T.ekle(M.ahsap, yuvarlak(0.42, 0.1, 0.03, 0.014), { k: [x, 0.92, z + 0.165], ...ahsapAyar(renk, 0.6) });
  }
}

const MASALAR = [
  (T, M, ek) => {
    masayaYerles(T);
    // X biçimli rahle, üstünde açık defter; önünde minder
    for (const s of [-1, 1]) {
      const g = new THREE.Shape().moveTo(-0.2, 0).lineTo(-0.13, 0).quadraticCurveTo(0, 0.14, 0.13, 0).lineTo(0.2, 0).lineTo(0.2, 0.62).quadraticCurveTo(0, 0.7, -0.2, 0.62).closePath();
      T.ekle(M.ahsap, new THREE.ExtrudeGeometry(g, { depth: 0.025, bevelEnabled: false, curveSegments: 6 }).rotateY(Math.PI / 2).rotateZ(s * 0.52), { k: [s * 0.17, 0.01, 0.62], uv: 0.6, renk: CEVIZ });
    }
    acikKitap(T, M, 0, 0.585, 0.62, 1.25);
    minder(T, M, 0, 0.012, 1.22, 0.62, 0.6, 0.12, 0xc08a34);
    kitap(T, M, 0.52, 0.03, 0.42, 0.26, 0.2, 0.045, 0x1d4a63, { yatik: true, don: 0.3 });
    kitap(T, M, 0.53, 0.075, 0.42, 0.24, 0.18, 0.04, 0x7d2320, { yatik: true, don: 0.05 });
    ek.golge(0, 0.62, 0.8, 0.8);
    ek.golge(0, 1.22, 0.95, 0.9);
    ek.engel(2.25, -1.3, 3.2, -0.5);
  },
  (T, M, ek) => {
    masayaYerles(T);
    T.ekle(M.ahsap, yuvarlak(1.2, 0.04, 0.6, 0.01), { k: [0, 0.73, 0.36], ...ahsapAyar(CAM_AGACI) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.06, 0.71, 0.06, { k: [sx * 0.53, 0.355, 0.36 + sz * 0.23], ...ahsapAyar(CAM_AGACI) });
    for (const sz of [-1, 1]) T.kutu(M.ahsap, 1.04, 0.09, 0.022, { k: [0, 0.665, 0.36 + sz * 0.24], ...ahsapAyar(0xdcb078) });
    T.kutu(M.ahsap, 1.04, 0.035, 0.04, { k: [0, 0.16, 0.18], ...ahsapAyar(0xdcb078) });
    acikKitap(T, M, 0, 0.75, 0.42, 1.05, 0.05);
    kalemlik(T, M, 0.42, 0.75, 0.24);
    kitap(T, M, -0.42, 0.775, 0.3, 0.25, 0.19, 0.045, 0x2f6a4a, { yatik: true, don: 0.2 });
    kitap(T, M, -0.42, 0.815, 0.3, 0.23, 0.17, 0.035, 0xb98a3a, { yatik: true, don: -0.1 });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.18, 0.18, 0.04, 20), { k: [0, 0.43, 0.98], uv: 0.6, renk: CAM_AGACI });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      T.boru(M.ahsap, [Math.sin(a) * 0.1, 0.42, 0.98 + Math.cos(a) * 0.1], [Math.sin(a) * 0.19, 0, 0.98 + Math.cos(a) * 0.19], 0.02, { uv: 0.5, renk: 0xdcb078 }, 8);
    }
    ek.golge(0, 0.4, 1.6, 1.1);
    ek.golge(0, 0.98, 0.6, 0.6);
    ek.engel(2.5, -1.55, 3.2, -0.25);
    ek.engel(2.0, -1.1, 2.5, -0.7);
  },
  (T, M, ek) => {
    masayaYerles(T);
    const c = ahsapAyar(CEVIZ);
    T.ekle(M.ahsap, yuvarlak(1.36, 0.045, 0.66, 0.014), { k: [0, 0.745, 0.38], ...c });
    // Sağda ve solda çekmece dolapları
    for (const s of [-1, 1]) {
      T.kutu(M.ahsap, 0.36, 0.66, 0.56, { k: [s * 0.46, 0.39, 0.36], ...ahsapAyar(KOYU_CEVIZ) });
      for (let i = 0; i < 3; i++) {
        T.ekle(M.ahsap, yuvarlak(0.31, 0.185, 0.025, 0.01), { k: [s * 0.46, 0.17 + i * 0.21, 0.648], ...c });
        T.ekle(M.pirinc, new THREE.TorusGeometry(0.026, 0.006, 6, 14, Math.PI).rotateZ(Math.PI), { k: [s * 0.46, 0.175 + i * 0.21, 0.672], renk: ALTIN });
        T.ekle(M.pirinc, new THREE.CircleGeometry(0.03, 14), { k: [s * 0.46, 0.18 + i * 0.21, 0.663], renk: ALTIN });
      }
    }
    T.kutu(M.ahsap, 0.6, 0.1, 0.03, { k: [0, 0.67, 0.62], ...ahsapAyar(KOYU_CEVIZ) });
    acikKitap(T, M, 0.02, 0.77, 0.46, 1.1);
    hokka(T, M, 0.3, 0.77, 0.24);
    masaKandili(T, M, -0.5, 0.77, 0.24);
    kitap(T, M, 0.52, 0.795, 0.32, 0.26, 0.2, 0.05, 0x7d2320, { yatik: true, don: 0.1 });
    kitap(T, M, 0.52, 0.84, 0.32, 0.24, 0.18, 0.04, 0x1d4a63, { yatik: true, don: -0.12 });
    kitap(T, M, 0.53, 0.876, 0.32, 0.22, 0.17, 0.032, 0xb98a3a, { yatik: true, don: 0.3 });
    sandalye(T, M, 0, 1.0, CEVIZ, 0x8b2430, true);
    ek.golge(0, 0.42, 1.8, 1.15);
    ek.golge(0, 1.0, 0.7, 0.7);
    ek.engel(2.45, -1.62, 3.2, -0.18);
    ek.engel(1.94, -1.14, 2.45, -0.66);
  },
  (T, M, ek) => {
    masayaYerles(T);
    // Geniş oymalı masa: kemerli yan yüzler, yeşil deri yüzey
    const c = ahsapAyar(KOYU_CEVIZ);
    T.ekle(M.ahsap, yuvarlak(1.56, 0.06, 0.76, 0.02), { k: [0, 0.75, 0.42], ...c });
    T.kutu(M.duz, 1.2, 0.006, 0.5, { k: [0, 0.782, 0.45], renk: 0x24564a });
    for (const [w, d, dx, dz] of [[1.2, 0.012, 0, 0.25], [1.2, 0.012, 0, -0.25], [0.012, 0.5, 0.6, 0], [0.012, 0.5, -0.6, 0]]) T.kutu(M.pirinc, w, 0.008, d, { k: [dx, 0.783, 0.45 + dz], renk: ALTIN });
    for (const s of [-1, 1]) {
      const yan = new THREE.Shape().moveTo(-0.33, 0).lineTo(0.33, 0).lineTo(0.33, 0.72).lineTo(-0.33, 0.72).closePath();
      const d = new THREE.Path();
      sivriKemer(d, 0.4, 0.58, 0.1);
      yan.holes.push(d);
      T.ekle(M.ahsap, new THREE.ExtrudeGeometry(yan, { depth: 0.05, bevelEnabled: false, curveSegments: 8 }).rotateY(Math.PI / 2), { k: [s * 0.68 - 0.025, 0, 0.42], uv: 0.8, renk: KOYU_CEVIZ });
      T.ekle(M.pirinc, new THREE.TorusGeometry(0.05, 0.01, 6, 20), { k: [s * 0.45, 0.66, 0.79], renk: ALTIN });
    }
    T.kutu(M.ahsap, 1.36, 0.12, 0.03, { k: [0, 0.66, 0.77], ...ahsapAyar(CEVIZ) });
    acikKitap(T, M, 0, 0.785, 0.52, 1.25);
    hokka(T, M, 0.34, 0.785, 0.32);
    masaKandili(T, M, -0.62, 0.78, 0.24);
    // Usturlap
    const u = [0.62, 0.785, 0.3];
    T.ekle(M.pirinc, torna([[0, 0], [0.06, 0], [0.05, 0.015], [0.012, 0.03], [0.012, 0.09], [0, 0.09]], 14), { k: u, renk: ALTIN });
    T.ekle(M.pirinc, new THREE.CylinderGeometry(0.1, 0.1, 0.012, 32).rotateX(Math.PI / 2), { k: [u[0], u[1] + 0.18, u[2]], renk: 0xe8c063 });
    for (const [r, k] of [[0.1, 0.009], [0.068, 0.005], [0.035, 0.005]]) T.ekle(M.pirinc, new THREE.TorusGeometry(r, k, 6, 32), { k: [u[0], u[1] + 0.18, u[2] + 0.008], renk: 0xb98330 });
    T.kutu(M.pirinc, 0.18, 0.012, 0.006, { k: [u[0], u[1] + 0.18, u[2] + 0.014], d: [0, 0, 0.6], renk: 0xb98330 });
    T.ekle(M.pirinc, new THREE.TorusGeometry(0.02, 0.005, 5, 12), { k: [u[0], u[1] + 0.3, u[2]], renk: ALTIN });
    // Yer küre
    const g = [-0.4, 0.785, 0.24];
    T.ekle(M.ahsap, torna([[0, 0], [0.06, 0], [0.05, 0.015], [0.012, 0.03], [0.012, 0.06], [0, 0.06]], 14), { k: g, renk: CEVIZ });
    T.ekle(M.duz, new THREE.SphereGeometry(0.095, 28, 20), {
      k: [g[0], g[1] + 0.165, g[2]],
      yuzBoya: true,
      boya: (cc, x, y, z) => {
        const a = Math.atan2(z - g[2], x - g[0]);
        const b = (y - g[1] - 0.165) * 12;
        cc.set(Math.sin(a * 2.3 + b) + Math.cos(b * 2.1 + a) > 0.55 ? 0xc9b070 : 0x2f7a94);
      },
    });
    T.ekle(M.pirinc, new THREE.TorusGeometry(0.104, 0.005, 6, 30).rotateZ(0.4), { k: [g[0], g[1] + 0.165, g[2]], renk: ALTIN });
    kitap(T, M, -0.36, 0.81, 0.62, 0.27, 0.2, 0.05, 0x4a2c55, { yatik: true, don: 0.35 });
    kitap(T, M, -0.36, 0.855, 0.62, 0.25, 0.19, 0.04, 0x2f6a4a, { yatik: true, don: 0.1 });
    // Kolçaklı koltuk
    sandalye(T, M, 0, 1.12, KOYU_CEVIZ, 0x24564a, true);
    yastik(T, M, 0, 0.72, 1.24, { w: 0.34, h: 0.34, kalin: 0.1, renk: 0x24564a, islem: 0xe0b548, egim: 0.06 });
    for (const s of [-1, 1]) T.ekle(M.ahsap, yuvarlak(0.05, 0.035, 0.34, 0.014), { k: [s * 0.2, 0.66, 1.12], ...c });
    ek.golge(0, 0.46, 2.0, 1.25);
    ek.golge(0, 1.12, 0.75, 0.75);
    ek.engel(2.36, -1.72, 3.2, -0.08);
    ek.engel(1.82, -1.16, 2.36, -0.64);
  },
];

// ---------- DUVAR RAFI (doğu duvarının güneyi; yerel +z = odanın içi) ----------
const RAF = { x: 1.34 };
const rafaYerles = (T) => T.yerles(ODA.x, 0, RAF.x, -Math.PI / 2);

function raflariKur(T, M, renk = MESE) {
  rafaYerles(T);
  for (const y of [1.2, 1.72]) {
    T.kutu(M.ahsap, 1.4, 0.035, 0.26, { k: [0, y, 0.13], ...ahsapAyar(renk) });
    for (const s of [-1, 1]) {
      T.kutu(M.ahsap, 0.035, 0.2, 0.035, { k: [s * 0.56, y - 0.11, 0.02], ...ahsapAyar(CEVIZ, 0.5) });
      T.kiris(M.ahsap, [s * 0.56, y - 0.19, 0.03], [s * 0.56, y - 0.025, 0.2], 0.026, { uv: 0.5, renk: CEVIZ });
    }
  }
}

const RAFLAR = [
  (T, M) => {
    raflariKur(T, M);
    testi(T, M, -0.35, 1.218, 0.13, 0.5, 0xa86a42);
  },
  (T, M) => {
    raflariKur(T, M);
    [[-0.55, 0.62, 0xb8683a], [-0.22, 0.48, 0xc98a58], [0.1, 0.62, 0xa85a30], [0.52, 0.5, 0xb8683a]].forEach(([x, b, renk]) => testi(T, M, x, 1.738, 0.13, b, renk));
    [[-0.5, 0.62, 0xc07a48], [-0.12, 0.5, 0x3f7f86], [0.22, 0.66, 0xa85a30], [0.56, 0.5, 0xd0a060]].forEach(([x, b, renk]) => T.ekle(M.duz, torna(comlekProfili, 16, b), { k: [x, 1.218, 0.13], renk }));
  },
  (T, M) => {
    raflariKur(T, M, CEVIZ);
    ibrik(T, M, -0.48, 1.738, 0.13, 0.72, M.bakir, BAKIR, 0);
    ibrik(T, M, 0.5, 1.738, 0.13, 0.66, M.pirinc, ALTIN, Math.PI);
    T.ekle(M.bakir, siniGeo(0.2).rotateX(Math.PI / 2 - 0.12), { k: [0.02, 1.945, 0.035], renk: 0xe08a50 });
    for (const [x, b] of [[-0.5, 0.62], [-0.12, 0.52], [0.24, 0.6]]) {
      T.ekle(M.bakir, torna([[0, 0], [0.16, 0], [0.18, 0.03], [0.18, 0.17], [0.2, 0.185], [0.17, 0.185], [0, 0.16]], 20, b), { k: [x, 1.218, 0.13], renk: BAKIR });
      for (const s of [-1, 1]) T.ekle(M.bakir, new THREE.TorusGeometry(0.03 * b, 0.007 * b, 5, 10), { k: [x + s * 0.2 * b, 1.218 + 0.13 * b, 0.13], renk: 0xf0a868 });
    }
    // Kahve cezveleri rafın altındaki çengellerde
    [-0.36, 0, 0.36].forEach((x) => {
      T.boru(M.demir, [x, 1.18, 0.2], [x, 1.12, 0.2], 0.005, { renk: 0x4a4643 }, 5);
      T.boru(M.bakir, [x, 1.12, 0.2], [x, 0.98, 0.2], 0.008, { renk: 0xe08a50 }, 6);
      T.ekle(M.bakir, torna([[0, -0.08], [0.05, -0.08], [0.055, -0.04], [0.04, 0], [0.048, 0.01]], 14), { k: [x, 0.96, 0.2], renk: BAKIR });
    });
    T.ekle(M.bakir, torna(comlekProfili, 16, 0.5), { k: [0.56, 1.218, 0.13], renk: 0xb8622f });
  },
  (T, M, ek) => {
    rafaYerles(T);
    const c = ahsapAyar(KOYU_CEVIZ);
    const W = 1.46;
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.05, 2.08, 0.32, { k: [s * (W / 2), 1.04, 0.16], ...c });
    T.kutu(M.ahsap, W, 2.08, 0.02, { k: [0, 1.04, 0.012], ...ahsapAyar(CEVIZ) });
    const katlar = [0.06, 0.5, 0.86, 1.22, 1.58, 1.94];
    for (const y of katlar) T.kutu(M.ahsap, W, 0.032, 0.31, { k: [0, y, 0.158], ...c });
    T.kutu(M.ahsap, W + 0.06, 0.03, 0.33, { k: [0, 2.075, 0.165], ...c });
    const tac = new THREE.Shape().moveTo(-0.78, 0).lineTo(0.78, 0).lineTo(0.78, 0.07).quadraticCurveTo(0.4, 0.07, 0.24, 0.15).quadraticCurveTo(0, 0.3, -0.24, 0.15).quadraticCurveTo(-0.4, 0.07, -0.78, 0.07).closePath();
    T.ekle(M.ahsap, new THREE.ExtrudeGeometry(tac, { depth: 0.04, bevelEnabled: false, curveSegments: 10 }), { k: [0, 2.06, 0.29], uv: 0.8, renk: KOYU_CEVIZ });
    T.ekle(M.pirinc, new THREE.TorusGeometry(0.04, 0.009, 6, 18), { k: [0, 2.17, 0.335], renk: ALTIN });
    // Alt dolap kapakları
    for (const s of [-1, 1]) {
      T.ekle(M.ahsap, yuvarlak(0.68, 0.38, 0.025, 0.01), { k: [s * 0.35, 0.28, 0.31], ...ahsapAyar(CEVIZ) });
      T.ekle(M.pirinc, new THREE.SphereGeometry(0.016, 8, 6), { k: [s * 0.05, 0.3, 0.335], renk: ALTIN });
    }
    const r = tohumluRastgele(17);
    kitapDizisi(T, M, r, -0.68, 0.3, 0.516, 0.13, 0.3);
    T.ekle(M.duz, torna(comlekProfili, 16, 0.52), { k: [0.5, 0.516, 0.17], renk: 0x2f7f86 });
    kitapDizisi(T, M, r, -0.3, 0.68, 0.876, 0.13, 0.29);
    kitap(T, M, -0.5, 0.905, 0.17, 0.26, 0.2, 0.05, 0x7d2320, { yatik: true, don: 0.1 });
    kitap(T, M, -0.5, 0.95, 0.17, 0.24, 0.19, 0.04, 0xb98a3a, { yatik: true, don: -0.05 });
    kitapDizisi(T, M, r, -0.68, 0.68, 1.236, 0.13, 0.29);
    kitapDizisi(T, M, r, -0.68, 0.05, 1.596, 0.13, 0.29);
    ibrik(T, M, 0.42, 1.596, 0.16, 0.5, M.pirinc, ALTIN, 0);
    ek.golge(0, 0.22, 1.8, 0.7);
    ek.engel(2.84, 0.58, 3.2, 2.1);
  },
];

// ---------- DUVAR SÜSÜ (sedirin üstü) ----------
const suseYerles = (T) => T.yerles(-ODA.x, 0, -0.45, Math.PI / 2);

const DUVAR_SUSLERI = [
  () => {},
  (T, M) => {
    suseYerles(T);
    T.boru(M.ahsap, [-0.95, 2.2, 0.05], [0.95, 2.2, 0.05], 0.018, { uv: 0.5, renk: CEVIZ }, 8);
    for (const s of [-1, 1]) T.ekle(M.ahsap, new THREE.SphereGeometry(0.032, 10, 8), { k: [s * 0.97, 2.2, 0.05], renk: CEVIZ });
    const g = new THREE.PlaneGeometry(1.76, 0.96, 24, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5) * 0.01 * (0.5 - p.getY(i)));
    g.computeVertexNormals();
    T.ekle(M.duvarKilimi, g, { k: [0, 1.71, 0.045] });
    for (let i = 0; i < 40; i++) T.kutu(M.kumas, 0.012, 0.1, 0.006, { k: [-0.86 + i * 0.0441, 1.185, 0.045], renk: i % 5 === 0 ? 0xb8433a : 0xeadfc4 });
  },
  (T, M) => {
    suseYerles(T);
    T.ekle(M.ciniPano, new THREE.PlaneGeometry(1.44, 0.96), { k: [0, 1.76, 0.04] });
    for (const [w, h, x, y] of [[1.6, 0.08, 0, 2.28], [1.6, 0.08, 0, 1.24], [0.08, 1.12, -0.76, 1.76], [0.08, 1.12, 0.76, 1.76]]) T.ekle(M.ahsap, yuvarlak(w, h, 0.06, 0.012), { k: [x, y, 0.035], ...ahsapAyar(CEVIZ) });
  },
  (T, M) => {
    suseYerles(T);
    // Oran 1024×420
    T.ekle(M.levha, new THREE.PlaneGeometry(1.66, 0.681), { k: [0, 1.86, 0.045] });
    for (const [w, h, x, y] of [[1.86, 0.09, 0, 2.243], [1.86, 0.09, 0, 1.477], [0.09, 0.86, -0.872, 1.86], [0.09, 0.86, 0.872, 1.86]]) T.ekle(M.pirinc, yuvarlak(w, h, 0.07, 0.022, 3), { k: [x, y, 0.035], renk: ALTIN });
    for (const [w, h, x, y] of [[1.7, 0.014, 0, 2.196], [1.7, 0.014, 0, 1.524], [0.014, 0.68, -0.825, 1.86], [0.014, 0.68, 0.825, 1.86]]) T.kutu(M.duz, w, h, 0.066, { k: [x, y, 0.036], renk: 0x2a160c });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) T.ekle(M.pirinc, new THREE.SphereGeometry(0.05, 14, 10).scale(1, 1, 0.5), { k: [sx * 0.872, 1.86 + sy * 0.383, 0.075], renk: 0xf0c860 });
  },
];

// ---------- PENCERE KÖŞESİ (kuzeydoğu) ----------
const KOSE = [2.3, -2.3];

export function sardunya(T, M, x, z, b, tohum, cicekRenk) {
  const r = tohumluRastgele(tohum);
  T.ekle(M.duz, torna([[0, 0], [0.12, 0], [0.165, 0.24], [0.18, 0.24], [0.18, 0.29], [0.155, 0.29], [0.15, 0.25], [0, 0.25]], 18, b), { k: [x, 0, z], renk: 0xc06a40 });
  T.ekle(M.duz, new THREE.CircleGeometry(0.15 * b, 14).rotateX(-Math.PI / 2), { k: [x, 0.255 * b, z], renk: 0x4a3222 });
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2;
    const u = Math.sqrt(r()) * 0.24 * b;
    const y = (0.32 + (1 - u / (0.26 * b)) * 0.26 + r() * 0.06) * b;
    const px = x + Math.sin(a) * u;
    const pz = z + Math.cos(a) * u;
    const g = new THREE.CircleGeometry((0.055 + r() * 0.03) * b, 9);
    const p = g.attributes.position;
    for (let k = 1; k < p.count; k++) p.setZ(k, 0.014 * b);
    g.computeVertexNormals();
    T.ekle(M.bez, g, { k: [px, y, pz], d: [-1.1 + (r() - 0.5) * 0.7, a, 0], renk: [0x5d8a3c, 0x6f9c48, 0x4c7a34][i % 3] });
    if (i % 4 === 0) T.boru(M.duz, [x + Math.sin(a) * 0.04, 0.25 * b, z + Math.cos(a) * 0.04], [px, y, pz], 0.006, { renk: 0x6d8a45 }, 5);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r();
    const u = (0.05 + r() * 0.13) * b;
    const y = (0.66 + r() * 0.12) * b;
    const cx = x + Math.sin(a) * u;
    const cz = z + Math.cos(a) * u;
    T.boru(M.duz, [cx * 0.7 + x * 0.3, 0.45 * b, cz * 0.7 + z * 0.3], [cx, y, cz], 0.005, { renk: 0x7a9a50 }, 5);
    for (let k = 0; k < 11; k++) {
      const t = r() * Math.PI * 2;
      const f = r() * 0.05 * b;
      T.ekle(M.duz, new THREE.IcosahedronGeometry(0.02 * b, 0), { k: [cx + Math.sin(t) * f, y + (r() - 0.2) * 0.045 * b, cz + Math.cos(t) * f], renk: k % 3 ? cicekRenk : 0xff7a6a });
    }
  }
}

/** Minderinde kıvrılmış uyuyan tekir */
function tekirKur(T, M, ek) {
  const G = new THREE.Group();
  G.position.set(KOSE[0], 0.15, KOSE[1] + 0.05);
  G.rotation.y = -0.5;
  const K = new ek.Toplayici();
  const sari = new THREE.Color(0xc99a62);
  const koyu = new THREE.Color(0x6e4a2c);
  const krem = new THREE.Color(0xf3e4c8);
  const cizgili = (siklik, faz, alt) => (c, x, y, z) => {
    const a = Math.atan2(z, x);
    c.copy(Math.sin(a * siklik + faz + Math.sin(y * 14) * 0.7) > 0.45 ? koyu : sari);
    if (y < alt) c.copy(krem);
  };
  // Kıvrık gövde: yarım halka biçiminde dolgun beden
  const egri = new THREE.CatmullRomCurve3([[0.12, 0.085, 0.12], [0.18, 0.09, -0.01], [0.1, 0.095, -0.12], [-0.06, 0.095, -0.13], [-0.16, 0.09, -0.03], [-0.13, 0.08, 0.07]].map((n) => new THREE.Vector3(...n)));
  const govde = new THREE.TubeGeometry(egri, 22, 0.115, 14, false);
  const p = govde.attributes.position;
  const cizgi = egri.getPoints(22);
  for (let i = 0; i < p.count; i++) {
    const s = Math.floor(i / 15);
    const t = s / 22;
    const k = 0.72 + 0.42 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.86));
    const m = cizgi[s];
    p.setXYZ(i, m.x + (p.getX(i) - m.x) * k * 1.12, Math.max(0.004, m.y + (p.getY(i) - m.y) * k * 0.74), m.z + (p.getZ(i) - m.z) * k * 1.12);
  }
  govde.computeVertexNormals();
  K.ekle(M.kumas, govde, { boya: cizgili(15, 0, 0.035), yuzBoya: true });
  K.ekle(M.kumas, new THREE.SphereGeometry(0.12, 16, 12).scale(1, 0.66, 1), { k: [-0.13, 0.08, 0.06], boya: cizgili(9, 1, 0.03), yuzBoya: true });
  K.ekle(M.kumas, new THREE.SphereGeometry(0.12, 14, 10).scale(1.1, 0.6, 1), { k: [0.01, 0.075, -0.01], boya: cizgili(12, 0.4, 0.03), yuzBoya: true });
  // Baş, kulaklar, burun, kapalı gözler
  const bas = [0.045, 0.105, 0.165];
  K.ekle(M.kumas, new THREE.SphereGeometry(0.088, 18, 14).scale(1.08, 0.92, 0.95), {
    k: bas,
    yuzBoya: true,
    boya: (c, x, y, z) => {
      c.copy(sari);
      if (y > 0.135 && Math.abs(Math.sin((x - bas[0]) * 75)) > 0.72) c.copy(koyu);
      if (z > 0.225 && y < 0.105) c.copy(krem);
    },
  });
  for (const s of [-1, 1]) {
    K.ekle(M.kumas, new THREE.ConeGeometry(0.036, 0.065, 4).rotateY(0.78).scale(1, 1, 0.6), { k: [bas[0] + s * 0.055, 0.195, 0.155], d: [0, 0, -s * 0.22], renk: 0xb98a55 });
    K.ekle(M.kumas, new THREE.ConeGeometry(0.02, 0.042, 4).rotateY(0.78).scale(1, 1, 0.5), { k: [bas[0] + s * 0.054, 0.19, 0.168], d: [0, 0, -s * 0.22], renk: 0xeaa89a });
    K.ekle(M.duz, new THREE.TorusGeometry(0.017, 0.0035, 5, 10, Math.PI).rotateZ(Math.PI), { k: [bas[0] + s * 0.036, 0.118, 0.242], d: [0.05, s * 0.3, 0], renk: 0x3a2417 });
    K.ekle(M.kumas, new THREE.SphereGeometry(0.03, 10, 8).scale(1, 0.75, 1), { k: [bas[0] + s * 0.018, 0.083, 0.24], renk: 0xf6ead2 });
    K.ekle(M.kumas, new THREE.CapsuleGeometry(0.026, 0.06, 4, 8).rotateX(1.45), { k: [bas[0] + s * 0.05 + 0.03, 0.03, 0.2], renk: 0xf3e4c8 });
  }
  K.ekle(M.duz, new THREE.SphereGeometry(0.011, 8, 6).scale(1.3, 0.8, 0.8), { k: [bas[0], 0.1, 0.262], renk: 0xd9705f });
  // Kuyruk öne dolanır
  const kuyruk = new THREE.CatmullRomCurve3([[-0.2, 0.05, 0.03], [-0.2, 0.04, 0.14], [-0.1, 0.035, 0.22], [0.0, 0.035, 0.27]].map((n) => new THREE.Vector3(...n)));
  K.ekle(M.kumas, new THREE.TubeGeometry(kuyruk, 16, 0.027, 8), { boya: (c, x, y, z) => c.copy(Math.sin((x - z) * 70) > 0.2 ? koyu : sari), yuzBoya: true });
  K.ekle(M.kumas, new THREE.SphereGeometry(0.028, 8, 6), { k: [0.0, 0.035, 0.27], renk: 0x6e4a2c });
  K.bitir(G);
  G.traverse((o) => (o.matrixAutoUpdate = true));
  ek.grup.add(G);
  // Nefes alış verişi
  ek.canli((t) => {
    const n = Math.sin(t * 1.7);
    G.scale.set(1.3 * (1 + n * 0.008), 1.3 * (1 + n * 0.028), 1.3 * (1 + n * 0.008));
  });
}

const KOSELER = [
  (T, M, ek) => {
    T.yerles(KOSE[0], 0, KOSE[1], 0.3);
    // Örgü sepet, içinde odunlar
    for (let i = 0; i < 7; i++) T.ekle(M.hasir, new THREE.TorusGeometry(0.21 + i * 0.012, 0.026, 6, 24).rotateX(Math.PI / 2), { k: [0, 0.03 + i * 0.045, 0], renk: i % 2 ? 0xd9b57a : 0xb98f55 });
    T.ekle(M.duz, new THREE.CircleGeometry(0.25, 20).rotateX(-Math.PI / 2), { k: [0, 0.2, 0], renk: 0x3a281a });
    const r = tohumluRastgele(4);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const u = i === 0 ? 0 : 0.13;
      const e = [(r() - 0.5) * 0.12, (r() - 0.5) * 0.12];
      const x = Math.sin(a) * u;
      const z = Math.cos(a) * u;
      T.boru(M.ahsap, [x, 0.12, z], [x + e[0], 0.52 + r() * 0.12, z + e[1]], 0.045, { uv: 0.4, renk: [0x8a5f40, 0x75503a, 0x9a6d4a][i % 3] }, 8);
    }
    ek.golge(0, 0, 0.9, 0.9);
    ek.engel(KOSE[0] - 0.3, KOSE[1] - 0.5, KOSE[0] + 0.32, KOSE[1] + 0.32);
  },
  (T, M, ek) => {
    T.yerles(0, 0, 0, 0);
    // Basamaklı saksılık
    T.kutu(M.ahsap, 1.0, 0.04, 0.3, { k: [KOSE[0] + 0.05, 0.42, KOSE[1] - 0.28], ...ahsapAyar(MESE) });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.04, 0.42, 0.28, { k: [KOSE[0] + 0.05 + s * 0.46, 0.21, KOSE[1] - 0.28], ...ahsapAyar(CEVIZ) });
    sardunya(T, M, KOSE[0] - 0.18, KOSE[1] + 0.2, 0.92, 3, 0xe03a34);
    sardunya(T, M, KOSE[0] + 0.36, KOSE[1] + 0.16, 0.78, 8, 0xf07a9a);
    T.yerles(0, 0.44, 0, 0);
    sardunya(T, M, KOSE[0] - 0.16, KOSE[1] - 0.28, 0.62, 13, 0xf07a9a);
    sardunya(T, M, KOSE[0] + 0.27, KOSE[1] - 0.28, 0.66, 21, 0xe03a34);
    T.yerles(KOSE[0], 0, KOSE[1], 0);
    ek.golge(0.05, 0.02, 1.4, 1.2);
    ek.engel(KOSE[0] - 0.42, -2.8, KOSE[0] + 0.62, KOSE[1] + 0.42);
  },
  (T, M, ek) => {
    T.yerles(KOSE[0] + 0.02, 0, KOSE[1] + 0.02, 0);
    const c = ahsapAyar(CEVIZ);
    const W = 1.06;
    const D = 0.52;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.ekle(M.ahsap, new THREE.SphereGeometry(0.05, 10, 8), { k: [sx * 0.44, 0.045, sz * 0.18], renk: KOYU_CEVIZ });
    T.kutu(M.ahsap, W, 0.42, D, { k: [0, 0.3, 0], ...c });
    // Boyalı ön yüz: iki göbek, lale ve çerçeve
    for (const s of [-1, 1]) {
      T.ekle(M.duz, yuvarlak(0.44, 0.3, 0.014, 0.006), { k: [s * 0.245, 0.3, D / 2 + 0.005], renk: 0x1d5a63 });
      for (const [r0, renk] of [[0.115, 0xe9dcb8], [0.095, 0xa5432b], [0.052, 0xe0b04a], [0.025, 0x1d5a63]]) T.ekle(M.duz, new THREE.CircleGeometry(r0, 8).rotateZ(Math.PI / 8), { k: [s * 0.245, 0.3, D / 2 + 0.0135 + (0.12 - r0) * 0.02], renk });
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) T.ekle(M.duz, new THREE.CircleGeometry(0.022, 4), { k: [s * 0.245 + sx * 0.18, 0.3 + sy * 0.11, D / 2 + 0.014], renk: 0xe0b04a });
    }
    // Bombeli kapak
    T.ekle(M.ahsap, new THREE.CylinderGeometry(D / 2, D / 2, W + 0.03, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).scale(1, 0.62, 1), { k: [0, 0.52, 0], uv: 0.9, renk: CEVIZ });
    T.kutu(M.ahsap, W + 0.05, 0.035, D + 0.04, { k: [0, 0.515, 0], ...ahsapAyar(KOYU_CEVIZ) });
    for (const x of [-0.4, 0, 0.4]) {
      T.ekle(M.pirinc, new THREE.TorusGeometry(D / 2 + 0.004, 0.012, 5, 18, Math.PI).rotateY(Math.PI / 2).scale(2.6, 0.62, 1), { k: [x, 0.525, 0], renk: ALTIN });
      T.kutu(M.pirinc, 0.055, 0.42, 0.008, { k: [x === 0 ? 0 : x * 1.24, 0.3, D / 2 + 0.004], renk: ALTIN });
    }
    T.ekle(M.pirinc, yuvarlak(0.1, 0.12, 0.024, 0.01), { k: [0, 0.46, D / 2 + 0.014], renk: ALTIN });
    T.ekle(M.demir, new THREE.CircleGeometry(0.014, 10), { k: [0, 0.455, D / 2 + 0.028], renk: 0x2a2420 });
    // Üstünde katlı dantel örtü
    T.ekle(M.bez, new THREE.CylinderGeometry(D / 2 + 0.008, D / 2 + 0.008, 0.36, 18, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).scale(1, 0.62, 1), { k: [0.2, 0.527, 0], renk: 0xfaf3e2 });
    ek.golge(0, 0, 1.5, 0.95);
    ek.engel(KOSE[0] - 0.56, -2.8, KOSE[0] + 0.6, KOSE[1] + 0.34);
  },
  (T, M, ek) => {
    T.yerles(KOSE[0], 0, KOSE[1] + 0.05, 0);
    T.ekle(M.hasir, torna([[0.3, 0], [0.43, 0.02], [0.46, 0.1], [0.44, 0.17], [0.4, 0.17], [0.38, 0.09]], 30), { renk: 0xe2c089, uv: [8, 1] });
    T.ekle(M.kumas, new THREE.SphereGeometry(0.4, 26, 10).scale(1, 0.24, 1), { k: [0, 0.075, 0], yuzBoya: true, boya: (c, x, y, z) => c.set(Math.abs(Math.hypot(x, z) - 0.33) < 0.018 ? 0xf0d9a0 : 0xa8322a) });
    // Su kabı ve yün yumağı
    T.ekle(M.duz, torna([[0, 0], [0.07, 0], [0.095, 0.05], [0.085, 0.052], [0.065, 0.02], [0, 0.02]], 18), { k: [-0.58, 0, 0.18], renk: 0x2f7f86 });
    T.ekle(M.cam, new THREE.CircleGeometry(0.078, 18).rotateX(-Math.PI / 2), { k: [-0.58, 0.038, 0.18], renk: 0xbfe6f2 });
    T.ekle(M.kumas, new THREE.SphereGeometry(0.065, 14, 10), { k: [0.5, 0.065, 0.36], yuzBoya: true, boya: (c, x, y, z) => c.set(Math.sin((x + y * 1.4 - z) * 120) > 0 ? 0x2f6f9f : 0x24567f) });
    tekirKur(T, M, ek);
    ek.golge(0, 0, 1.25, 1.25);
    ek.engel(KOSE[0] - 0.42, -2.8, KOSE[0] + 0.55, KOSE[1] + 0.5);
  },
];

export const ESYA_YAPICILARI = {
  hali: HALILAR,
  sedir: SEDIRLER,
  ocak: OCAKLAR,
  perde: PERDELER,
  kandil: KANDILLER,
  sofra: SOFRALAR,
  masa: MASALAR,
  raf: RAFLAR,
  duvar: DUVAR_SUSLERI,
  kose: KOSELER,
};

/** Duvar boyası eşya değildir: duvar rengi ve üst kuşak değişir */
export const BOYALAR = [
  { duvar: 0xfff8ea, kusak: null, cizgi: 0xd9c39a },
  { duvar: 0xf3cf90, kusak: null, cizgi: 0xa5532b },
  { duvar: 0x9dbfd8, kusak: null, cizgi: 0xf6efdc },
  { duvar: 0xe4ecd6, kusak: "kalemIsi", cizgi: 0xc8932f },
];

/**
 * Yerlerin 3B bilgisi: bak = eşya seçerken kameranın duracağı yer ve baktığı nokta,
 * dokun = dokunma kutusu [merkez, boyut], etiket = üstünde yüzen yazının yeri, yanina = yürünecek nokta
 */
export const YER_3B = {
  hali: { bak: [1.5, 1.95, 2.35, -0.15, 0, -0.15] },
  sedir: { bak: [0.35, 1.45, 0.75, -2.7, 0.62, -0.75], dokun: [[-2.8, 0.55, -0.45], [0.8, 1.0, 3.1]], yanina: [-1.55, 0.35], etiket: [-2.8, 1.32, -0.45] },
  ocak: { bak: [0, 1.4, 0.85, 0, 1.2, -2.5], dokun: [[0, 1.2, -2.4], [1.6, 2.4, 0.8]], yanina: [0, -1.25] },
  perde: { bak: [0.0, 1.5, 0.35, 1.95, 1.5, -2.7] },
  kandil: { asili: true, bak: [0.35, 1.3, 1.9, 0, 2.12, 0.1], dokun: [[0, 2.2, 0.1], [1.0, 0.7, 1.0]] },
  sofra: { bak: [0.75, 1.42, 1.75, 0, 0.32, 0.0], dokun: [[0, 0.32, 0.05], [1.1, 0.7, 1.1]], yanina: [0.15, 1.2], etiket: [0, 0.98, 0.05] },
  masa: { bak: [0.95, 1.5, 0.25, 2.85, 0.72, -0.95], dokun: [[2.75, 0.6, -0.9], [0.95, 1.1, 1.5]], yanina: [1.6, -0.35], etiket: [2.75, 1.42, -0.9] },
  raf: { asili: true, bak: [0.8, 1.45, 1.2, 3.1, 1.3, 1.34], dokun: [[3.05, 1.3, 1.34], [0.35, 1.9, 1.5]], yanina: [2.1, 1.34] },
  duvar: { asili: true, bak: [-0.5, 1.5, -0.35, -3.2, 1.72, -0.45], dokun: [[-3.15, 1.8, -0.45], [0.12, 1.1, 1.9]] },
  kose: { bak: [1.2, 1.3, -0.95, 2.35, 0.36, -2.35], dokun: [[2.35, 0.4, -2.3], [1.1, 0.9, 0.95]], yanina: [1.6, -1.5] },
  boya: { bak: [1.7, 1.5, 1.75, -2.6, 1.75, -1.7] },
};
