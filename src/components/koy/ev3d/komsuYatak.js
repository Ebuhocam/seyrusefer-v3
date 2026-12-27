import * as THREE from "three";
import { tohumluRastgele } from "../meydan3d/araclar";
import { ahsapAyar, ALTIN, CAM_AGACI, CEVIZ, kitap, KOYU_CEVIZ, masaKandili, MESE, minder, sardunya, testi, torna, yastik, yuvarlak } from "./esyalar";
import {
  badanali, batiya, cilaliTahta, dolapGovdesi, eskiDuvar, eskiTahta, idareLambasi, kilimSer, KODA, kuzeye, ovalAyna, perdeAs, tabak, TAVAN_ISIKLARI, temizTahta, toprakZemin, yirtikPerde, yorgan,
} from "./komsuOrtak";

// =============================================================
// Komşu evi — Yatak Odası (0 hasır döşek · 1 yün yatak · 2 ahşap karyola · 3 oymalı karyola)
// =============================================================

const PENCERELER = [
  { duvar: "kuzey", merkez: 0.55, w: 1.0, alt: 0.92, ust: 2.04 },
  { duvar: "dogu", merkez: -0.35, w: 1.0, alt: 0.96, ust: 2.04 },
];
const YIPRANMA = [["kuzey", -0.35, 3, 1.75], ["bati", 0.55, 7, 1.5], ["dogu", 1.5, 4, null], ["kuzey", 2.2, 11, 1.9]];

const YATAK_X = -1.78;

const yatakEngeli = (ek, z1, w = 1.4) => {
  ek.golge(0, 1.05, w + 0.5, 2.5);
  ek.engel(-KODA.x, -KODA.z, YATAK_X + w / 2, z1);
};

function carsafliYatak(T, M, y, w, d, kalin, z0) {
  T.ekle(M.kumas, yuvarlak(w, kalin, d, 0.06, 3), { k: [0, y + kalin / 2, z0 + d / 2], renk: 0xf5eedd });
}

const yataklar = (ev) => [
  // Hasır döşek, yamalı battaniye
  (T, M, ek) => {
    kuzeye(T, YATAK_X);
    for (let i = 0; i < 3; i++) T.ekle(M.hasir, yuvarlak(1.12 - i * 0.04, 0.035, 1.86 - i * 0.05, 0.014), { k: [0.01 * i, 0.03 + i * 0.034, 1.02], d: [0, (i - 1) * 0.02, 0], uv: 0.7, renk: [0xc9ab72, 0xd8bb80, 0xceb078][i] });
    const r = tohumluRastgele(6);
    for (let i = 0; i < 46; i++) {
      const s = r() < 0.5 ? -1 : 1;
      T.kutu(M.duz, 0.1 + r() * 0.12, 0.005, 0.006, { k: [s * (0.54 + r() * 0.06), 0.03 + r() * 0.06, 0.14 + r() * 1.76], d: [0, (r() - 0.5) * 1.1, (r() - 0.5) * 0.3], renk: r() < 0.5 ? 0xd9bd78 : 0xb8954f });
    }
    minder(T, M, 0, 0.115, 0.28, 0.56, 0.3, 0.07, 0xb5a78c);
    // Katlanmış yamalı battaniye
    minder(T, M, 0.02, 0.112, 1.5, 0.98, 0.62, 0.06, 0x857866);
    for (const [x, z, renk, don] of [[-0.25, 1.4, 0x8a5a4a, 0.2], [0.22, 1.62, 0x5f6e66, -0.15], [0.3, 1.32, 0xa08a56, 0.05]]) T.kutu(M.kumas, 0.17, 0.006, 0.15, { k: [x, 0.174, z], d: [0, don, 0], renk });
    yatakEngeli(ek, -0.35, 1.2);
  },
  // Yere serili yün yatak ve yorgan
  (T, M, ek) => {
    kuzeye(T, YATAK_X);
    T.ekle(M.hasir, new THREE.PlaneGeometry(1.5, 2.16).rotateX(-Math.PI / 2), { k: [0, 0.01, 1.1], uv: [2.4, 3.6] });
    carsafliYatak(T, M, 0.015, 1.24, 1.94, 0.19, 0.08);
    yorgan(T, M, 0, 0.215, 1.38, 1.26, 1.28, ev.kumas, ev.islem, { sarkma: 0.13 });
    yastik(T, M, -0.02, 0.33, 0.27, { w: 0.86, h: 0.42, kalin: 0.17, renk: 0xf7f0e0, egim: -0.95 });
    yatakEngeli(ek, -0.3);
  },
  // Ahşap karyola
  (T, M, ek) => {
    kuzeye(T, YATAK_X);
    const c = ahsapAyar(CEVIZ);
    for (const s of [-1, 1]) {
      for (const [z, h] of [[0.07, 1.12], [2.08, 0.66]]) {
        T.kutu(M.ahsap, 0.075, h, 0.075, { k: [s * 0.68, h / 2, z], ...c });
        T.ekle(M.ahsap, new THREE.SphereGeometry(0.047, 12, 9), { k: [s * 0.68, h + 0.02, z], renk: KOYU_CEVIZ });
      }
      T.kutu(M.ahsap, 0.045, 0.17, 1.95, { k: [s * 0.68, 0.34, 1.07], ...c });
    }
    for (const [z, y0, y1] of [[0.07, 0.62, 1.04], [2.08, 0.34, 0.58]]) {
      T.kutu(M.ahsap, 1.3, 0.06, 0.04, { k: [0, y1, z], ...c });
      T.kutu(M.ahsap, 1.3, 0.06, 0.04, { k: [0, y0 - 0.1, z], ...c });
      for (let i = 0; i < 7; i++) T.kutu(M.ahsap, 0.11, y1 - y0 + 0.1, 0.022, { k: [-0.54 + i * 0.18, (y0 + y1) / 2 - 0.05, z], ...ahsapAyar(i % 2 ? CEVIZ : MESE) });
    }
    carsafliYatak(T, M, 0.36, 1.28, 1.92, 0.2, 0.12);
    yorgan(T, M, 0, 0.572, 1.42, 1.28, 1.24, ev.kumas, ev.islem, { sarkma: 0.2 });
    for (const s of [-1, 1]) yastik(T, M, s * 0.31, 0.69, 0.3, { w: 0.58, h: 0.42, kalin: 0.17, renk: s > 0 ? 0xf7f0e0 : ev.ikinci, islem: s > 0 ? null : ev.islem, egim: -0.75, don: s * 0.04 });
    yatakEngeli(ek, -0.24);
  },
  // Oymalı karyola, el işi örtüler, ayakucunda çeyiz sandığı
  (T, M, ek) => {
    kuzeye(T, YATAK_X);
    const c = ahsapAyar(CEVIZ);
    const oyma = { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 10 };
    const tac = (h0, h1) => {
      const s = new THREE.Shape().moveTo(-0.66, 0).lineTo(-0.66, h0);
      s.bezierCurveTo(-0.5, h0 - 0.02, -0.42, h0 + (h1 - h0) * 0.5, -0.26, h0 + (h1 - h0) * 0.45);
      s.bezierCurveTo(-0.14, h0 + (h1 - h0) * 0.42, -0.1, h1, 0, h1);
      s.bezierCurveTo(0.1, h1, 0.14, h0 + (h1 - h0) * 0.42, 0.26, h0 + (h1 - h0) * 0.45);
      s.bezierCurveTo(0.42, h0 + (h1 - h0) * 0.5, 0.5, h0 - 0.02, 0.66, h0).lineTo(0.66, 0).closePath();
      return new THREE.ExtrudeGeometry(s, oyma);
    };
    T.ekle(M.ahsap, tac(1.05, 1.42), { k: [0, 0.2, 0.03], uv: 0.9, renk: CEVIZ });
    T.ekle(M.ahsap, tac(0.5, 0.66), { k: [0, 0.14, 2.06], uv: 0.9, renk: CEVIZ });
    // Oyma göbekler
    for (const [y, z, b] of [[1.14, 0.098, 1], [0.5, 2.128, 0.72]]) {
      T.ekle(M.ahsap, new THREE.TorusGeometry(0.16 * b, 0.02 * b, 7, 28), { k: [0, y, z], renk: KOYU_CEVIZ });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        T.ekle(M.ahsap, new THREE.SphereGeometry(0.036 * b, 8, 6).scale(1, 1.8, 0.5), { k: [Math.sin(a) * 0.09 * b, y + Math.cos(a) * 0.09 * b, z], d: [0, 0, -a], renk: MESE });
      }
      T.ekle(M.pirinc, new THREE.SphereGeometry(0.03 * b, 12, 8).scale(1, 1, 0.6), { k: [0, y, z + 0.008], renk: ALTIN });
      for (const s of [-1, 1]) T.ekle(M.ahsap, new THREE.TorusGeometry(0.1 * b, 0.016 * b, 6, 18, Math.PI * 1.35), { k: [s * 0.4, y - 0.08 * b, z], d: [0, 0, s > 0 ? 2.2 : -0.6], renk: KOYU_CEVIZ });
    }
    const ayak = [[0, 0], [0.036, 0], [0.05, 0.06], [0.034, 0.12], [0.05, 0.2], [0.05, 0.42], [0.034, 0.47], [0.052, 0.55], [0.036, 0.64], [0.044, 0.7], [0.02, 0.74], [0.046, 0.8], [0.02, 0.86], [0, 0.88]];
    for (const s of [-1, 1]) {
      T.ekle(M.ahsap, torna(ayak.map(([a, b]) => [a, b * 1.72]), 14), { k: [s * 0.7, 0, 0.06], uv: 0.6, renk: KOYU_CEVIZ });
      T.ekle(M.ahsap, torna(ayak.map(([a, b]) => [a, b * 0.9]), 14), { k: [s * 0.7, 0, 2.09], uv: 0.6, renk: KOYU_CEVIZ });
      T.kutu(M.ahsap, 0.05, 0.2, 1.96, { k: [s * 0.69, 0.35, 1.07], ...c });
      T.kutu(M.pirinc, 0.006, 0.014, 1.9, { k: [s * 0.719, 0.43, 1.07], renk: ALTIN });
    }
    carsafliYatak(T, M, 0.38, 1.3, 1.92, 0.22, 0.12);
    yorgan(T, M, 0, 0.612, 1.42, 1.3, 1.26, ev.kumas, ev.islem, { sarkma: 0.24, kabar: 0.026, malzeme: M.kadife });
    // Dantel örtü: yorganın ortasından iki yana sarkar
    const d = new THREE.PlaneGeometry(1.86, 0.52, 24, 4).rotateX(-Math.PI / 2);
    const p = d.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const t = Math.max(0, Math.abs(x) - 0.66);
      if (t) p.setXYZ(i, Math.sign(x) * (0.695 + t * 0.18), 0.655 - t, p.getZ(i));
      else p.setY(i, 0.658 - 0.02 * Math.max(0, Math.abs(x) - 0.55) * 8);
    }
    d.computeVertexNormals();
    T.ekle(M.dantel, d, { k: [0, 0, 1.52], uv: [7, 2] });
    for (const s of [-1, 1]) yastik(T, M, s * 0.32, 0.78, 0.26, { w: 0.6, h: 0.46, kalin: 0.18, renk: 0xfbf5e8, islem: ev.kumas, egim: -0.5, don: s * 0.04 });
    yastik(T, M, 0, 0.78, 0.5, { w: 0.42, h: 0.34, kalin: 0.15, renk: ev.ikinci, islem: 0xf3dc9a, egim: -0.62 });
    // Çeyiz sandığı
    const z = 2.42;
    T.kutu(M.ahsap, 1.02, 0.34, 0.42, { k: [0, 0.23, z], ...c });
    T.ekle(M.ahsap, yuvarlak(1.08, 0.05, 0.47, 0.016), { k: [0, 0.42, z], ...ahsapAyar(KOYU_CEVIZ) });
    for (const s of [-1, 1]) {
      T.ekle(M.duz, yuvarlak(0.42, 0.24, 0.014, 0.006), { k: [s * 0.24, 0.23, z + 0.212], renk: ev.renk });
      for (const [r0, renk] of [[0.09, 0xe9dcb8], [0.072, ev.kumas], [0.034, 0xe0b04a]]) T.ekle(M.duz, new THREE.CircleGeometry(r0, 8).rotateZ(Math.PI / 8), { k: [s * 0.24, 0.23, z + 0.2205 + (0.1 - r0) * 0.02], renk });
      for (const q of [-1, 1]) T.ekle(M.ahsap, new THREE.SphereGeometry(0.045, 10, 8), { k: [s * 0.45, 0.04, z + q * 0.15], renk: KOYU_CEVIZ });
    }
    T.ekle(M.pirinc, yuvarlak(0.08, 0.1, 0.022, 0.008), { k: [0, 0.35, z + 0.222], renk: ALTIN });
    T.ekle(M.dantel, new THREE.PlaneGeometry(0.5, 0.47).rotateX(-Math.PI / 2), { k: [0, 0.447, z], uv: [2, 2] });
    yatakEngeli(ek, 0.28, 1.5);
  },
];

const HALILAR = [
  () => {},
  (T, M) => {
    T.yerles(0.35, 0, 0.45, 0);
    T.ekle(M.hasir, new THREE.PlaneGeometry(1.9, 1.3).rotateX(-Math.PI / 2), { k: [0, 0.011, 0], uv: [3.2, 2.2] });
    for (const s of [-1, 1]) T.kutu(M.kumas, 1.92, 0.014, 0.05, { k: [0, 0.011, s * 0.65], renk: 0x7d5a30 });
  },
  (T, M, ek, ev) => kilimSer(T, M, M[ev.kilim], 2.3, 1.45, [0.4, 0.45]),
  (T, M, ek, ev) => kilimSer(T, M, M[ev.hali], 2.7, 1.86, [0.45, 0.5], 0xf2e8cf),
];

const DOLAP_X = 1.95;
const dolapEngeli = (ek, w, z1) => {
  ek.golge(0, 0.3, w + 0.4, 1.0);
  ek.engel(DOLAP_X - w / 2, -KODA.z, KODA.x, z1);
};

const dolaplar = (ev) => [
  // Duvarda çivi, asılı bohça ve yerde heybe
  (T, M, ek) => {
    kuzeye(T, DOLAP_X);
    T.kutu(M.ahsap, 1.0, 0.09, 0.03, { k: [0, 1.62, 0.015], d: [0, 0, -0.045], uv: 0.8, damar: true, renk: 0x86705c });
    for (const x of [-0.36, 0, 0.34]) T.boru(M.demir, [x, 1.62 - x * 0.045, 0.02], [x, 1.64 - x * 0.045, 0.1], 0.007, { renk: 0x4a4540 }, 6);
    const g = new THREE.PlaneGeometry(0.46, 0.92, 12, 8);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = 0.5 - p.getY(i) / 0.92;
      p.setX(i, p.getX(i) * (0.3 + 0.7 * Math.min(1, a * 2.4)));
      p.setZ(i, Math.sin(p.getX(i) * 40) * 0.02 * a + 0.05);
    }
    g.computeVertexNormals();
    T.ekle(M.bez, g, { k: [-0.36, 1.18, 0.03], renk: 0x6f6758 });
    // Bohça
    T.ekle(M.kumas, new THREE.SphereGeometry(0.23, 18, 12).scale(1.15, 0.78, 1), { k: [0.24, 0.17, 0.34], yuzBoya: true, boya: (c, x, y, z) => c.set((Math.floor(x * 18) + Math.floor(z * 18)) % 2 ? 0x8a6a52 : 0xa38a68) });
    for (const s of [-1, 1]) T.ekle(M.kumas, new THREE.ConeGeometry(0.05, 0.16, 7), { k: [0.24 + s * 0.06, 0.39, 0.34], d: [0, 0, -s * 0.7], renk: 0x8a6a52 });
    ek.golge(0.24, 0.34, 0.9, 0.8);
    ek.engel(DOLAP_X - 0.1, -KODA.z, KODA.x, -1.78);
  },
  // Sade sandık
  (T, M, ek) => {
    kuzeye(T, DOLAP_X);
    T.kutu(M.ahsap, 1.12, 0.42, 0.5, { k: [0, 0.27, 0.32], ...ahsapAyar(CAM_AGACI) });
    T.ekle(M.ahsap, yuvarlak(1.18, 0.05, 0.56, 0.012), { k: [0, 0.5, 0.32], ...ahsapAyar(0xdcb078) });
    for (const x of [-0.42, 0.42]) T.kutu(M.demir, 0.05, 0.43, 0.012, { k: [x, 0.27, 0.575], renk: 0x57504a });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.1, 0.07, 0.46, { k: [s * 0.45, 0.035, 0.32], ...ahsapAyar(CEVIZ) });
    minder(T, M, -0.16, 0.525, 0.32, 0.6, 0.4, 0.09, ev.kumas);
    minder(T, M, -0.16, 0.61, 0.32, 0.56, 0.38, 0.08, 0xf1e6cc);
    dolapEngeli(ek, 1.2, -1.74);
  },
  // İki kapaklı dolap
  (T, M, ek) => {
    kuzeye(T, DOLAP_X);
    dolapGovdesi(T, M, 1.16, 1.78, 0.5, 2, { renk: KOYU_CEVIZ, kapak: MESE, y0: 0.08 });
    T.ekle(M.ahsap, yuvarlak(1.26, 0.07, 0.58, 0.016), { k: [0, 1.89, 0.27], ...ahsapAyar(KOYU_CEVIZ) });
    T.kutu(M.ahsap, 1.2, 0.08, 0.52, { k: [0, 0.04, 0.26], ...ahsapAyar(KOYU_CEVIZ) });
    minder(T, M, 0, 1.925, 0.28, 0.8, 0.4, 0.13, ev.ikinci);
    dolapEngeli(ek, 1.26, -1.78);
  },
  // Oymalı, aynalı dolap
  (T, M, ek) => {
    kuzeye(T, DOLAP_X);
    dolapGovdesi(T, M, 1.22, 1.62, 0.5, 2, { renk: KOYU_CEVIZ, kapak: CEVIZ, y0: 0.3 });
    T.kutu(M.ahsap, 1.26, 0.26, 0.53, { k: [0, 0.17, 0.265], ...ahsapAyar(KOYU_CEVIZ) });
    for (const s of [-1, 1]) {
      T.ekle(M.ahsap, yuvarlak(0.56, 0.18, 0.02, 0.008), { k: [s * 0.3, 0.17, 0.535], ...ahsapAyar(CEVIZ) });
      T.ekle(M.pirinc, new THREE.TorusGeometry(0.03, 0.007, 6, 14, Math.PI).rotateZ(Math.PI), { k: [s * 0.3, 0.185, 0.555], renk: ALTIN });
      T.ekle(M.ahsap, new THREE.SphereGeometry(0.05, 10, 8), { k: [s * 0.55, 0.03, 0.46], renk: KOYU_CEVIZ });
      T.ekle(M.ahsap, torna([[0, 0], [0.03, 0], [0.04, 0.1], [0.024, 0.2], [0.034, 0.8], [0.024, 1.4], [0.04, 1.5], [0.03, 1.6], [0, 1.6]], 12), { k: [s * 0.6, 0.31, 0.51], uv: 0.6, renk: CEVIZ });
      ovalAyna(T, M, s * 0.3, 1.2, 0.525, 0.32);
    }
    const tac = new THREE.Shape().moveTo(-0.68, 0).lineTo(0.68, 0).lineTo(0.68, 0.06).quadraticCurveTo(0.36, 0.07, 0.22, 0.15).quadraticCurveTo(0, 0.3, -0.22, 0.15).quadraticCurveTo(-0.36, 0.07, -0.68, 0.06).closePath();
    T.kutu(M.ahsap, 1.36, 0.06, 0.58, { k: [0, 1.95, 0.28], ...ahsapAyar(KOYU_CEVIZ) });
    T.ekle(M.ahsap, new THREE.ExtrudeGeometry(tac, { depth: 0.05, bevelEnabled: false, curveSegments: 10 }), { k: [0, 1.97, 0.5], uv: 0.8, renk: CEVIZ });
    T.ekle(M.pirinc, new THREE.TorusGeometry(0.045, 0.01, 6, 20), { k: [0, 2.09, 0.556], renk: ALTIN });
    dolapEngeli(ek, 1.36, -1.8);
  },
];

const BASUCU = [-0.72, -2.12];
const basucular = (ev) => [
  (T, M, ek) => {
    T.yerles(BASUCU[0], 0, BASUCU[1], 0.12);
    for (const [y, r] of [[0.05, 0xa58a6c], [0.2, 0x92785c], [0.35, 0xa58a6c]]) for (const s of [-1, 1]) {
      T.kutu(M.ahsap, 0.4, 0.09, 0.02, { k: [0, y, s * 0.16], uv: 0.7, damar: true, renk: r });
      T.kutu(M.ahsap, 0.02, 0.09, 0.32, { k: [s * 0.19, y, 0], uv: 0.7, damar: true, renk: r });
    }
    T.kutu(M.ahsap, 0.4, 0.02, 0.34, { k: [0, 0.405, 0], uv: 0.7, damar: true, renk: 0x9a8064 });
    idareLambasi(T, M, 0.02, 0.415, 0);
    ek.isik(BASUCU[0], 0.75, BASUCU[1] + 0.15, 0xffa040, 1.5);
    ek.golge(0, 0, 0.7, 0.65);
    ek.engel(-0.95, -KODA.z, -0.48, -1.9);
  },
  (T, M, ek) => {
    T.yerles(BASUCU[0], 0, BASUCU[1], 0);
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), { k: [0, 0.44, 0], uv: 0.6, renk: CAM_AGACI });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      T.boru(M.ahsap, [Math.sin(a) * 0.1, 0.43, Math.cos(a) * 0.1], [Math.sin(a) * 0.18, 0, Math.cos(a) * 0.18], 0.02, { uv: 0.5, renk: 0xdcb078 }, 8);
    }
    testi(T, M, -0.06, 0.46, -0.04, 0.4);
    idareLambasi(T, M, 0.1, 0.46, 0.07);
    ek.isik(BASUCU[0], 0.8, BASUCU[1] + 0.15, 0xffa84c, 1.4);
    ek.golge(0, 0, 0.6, 0.6);
    ek.engel(-0.95, -KODA.z, -0.48, -1.9);
  },
  (T, M, ek) => {
    kuzeye(T, BASUCU[0]);
    dolapGovdesi(T, M, 0.44, 0.5, 0.36, 1, { renk: CEVIZ, kapak: 0xb48f6c, y0: 0.04 });
    T.ekle(M.ahsap, yuvarlak(0.5, 0.035, 0.42, 0.01), { k: [0, 0.555, 0.19], ...ahsapAyar(KOYU_CEVIZ) });
    masaKandili(T, M, -0.08, 0.572, 0.18);
    T.ekle(M.cam, torna([[0.03, 0], [0.034, 0.09]], 12), { k: [0.13, 0.573, 0.24], renk: 0xdff1f5 });
    ek.isik(BASUCU[0], 0.95, -KODA.z + 0.35, 0xffb460, 1.4);
    ek.golge(0, 0.2, 0.8, 0.7);
    ek.engel(-0.98, -KODA.z, -0.46, -1.94);
  },
  (T, M, ek) => {
    kuzeye(T, BASUCU[0]);
    dolapGovdesi(T, M, 0.46, 0.46, 0.38, 1, { renk: KOYU_CEVIZ, kapak: CEVIZ, y0: 0.1 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.ekle(M.ahsap, new THREE.SphereGeometry(0.035, 10, 8), { k: [sx * 0.19, 0.05, 0.19 + sz * 0.14], renk: KOYU_CEVIZ });
    T.ekle(M.ahsap, yuvarlak(0.54, 0.04, 0.45, 0.012), { k: [0, 0.58, 0.2], ...ahsapAyar(KOYU_CEVIZ) });
    T.ekle(M.dantel, new THREE.CircleGeometry(0.2, 24).rotateX(-Math.PI / 2), { k: [0, 0.602, 0.21], uv: [2, 2] });
    masaKandili(T, M, -0.1, 0.602, 0.16);
    kitap(T, M, 0.12, 0.62, 0.24, 0.19, 0.14, 0.035, ev.renk, { yatik: true, don: 0.3 });
    ek.isik(BASUCU[0], 0.98, -KODA.z + 0.35, 0xffb460, 1.5);
    ek.golge(0, 0.2, 0.85, 0.75);
    ek.engel(-1.0, -KODA.z, -0.44, -1.92);
  },
];

const DUVAR_SUSU = [
  () => {},
  (T, M) => {
    batiya(T, 0.35);
    T.kutu(M.ahsap, 0.8, 0.09, 0.03, { k: [0, 1.66, 0.015], ...ahsapAyar(MESE) });
    for (const x of [-0.27, 0, 0.27]) T.boru(M.ahsap, [x, 1.66, 0.02], [x, 1.69, 0.11], 0.012, { uv: 0.4, renk: CEVIZ }, 8);
    T.ekle(M.kilim, new THREE.PlaneGeometry(0.26, 0.4), { k: [0.27, 1.37, 0.06], uv: [0.5, 0.9] });
    for (const s of [-1, 1]) T.boru(M.kumas, [0.27 + s * 0.11, 1.56, 0.06], [0.27, 1.69, 0.08], 0.008, { renk: 0x7d2320 }, 6);
  },
  (T, M) => {
    batiya(T, 0.35);
    T.boru(M.ahsap, [-0.62, 2.12, 0.05], [0.62, 2.12, 0.05], 0.016, { uv: 0.5, renk: CEVIZ }, 8);
    T.ekle(M.duvarKilimi, new THREE.PlaneGeometry(1.12, 0.72), { k: [0, 1.75, 0.045] });
    for (let i = 0; i < 26; i++) T.kutu(M.kumas, 0.012, 0.09, 0.006, { k: [-0.545 + i * 0.0436, 1.35, 0.045], renk: i % 5 === 0 ? 0xb8433a : 0xeadfc4 });
  },
  (T, M, ek, ev) => {
    batiya(T, 0.35);
    // Kasnakta el işi: lâle ve dallar
    const o = [0, 1.72, 0.03];
    T.ekle(M.bez, new THREE.CircleGeometry(0.4, 36), { k: o, renk: 0xfaf3e2 });
    T.ekle(M.ahsap, new THREE.TorusGeometry(0.4, 0.028, 8, 40), { k: o, renk: CEVIZ });
    const lale = (x, y, b, renk) => {
      const s = new THREE.Shape().moveTo(0, -0.1);
      s.bezierCurveTo(-0.09, -0.08, -0.08, 0.04, -0.07, 0.11).lineTo(-0.03, 0.04).lineTo(0, 0.13).lineTo(0.03, 0.04).lineTo(0.07, 0.11);
      s.bezierCurveTo(0.08, 0.04, 0.09, -0.08, 0, -0.1);
      T.ekle(M.duz, new THREE.ShapeGeometry(s, 8).scale(b, b, 1), { k: [x, y, 0.036], renk });
    };
    const dal = (a, b, c) => T.ekle(M.duz, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a, 0.036), new THREE.Vector3(...b, 0.036), new THREE.Vector3(...c, 0.036)), 10, 0.006, 5), { renk: 0x3f7a4a });
    dal([0, 1.42], [0, 1.6], [0, 1.76]);
    dal([0, 1.46], [-0.17, 1.5], [-0.2, 1.66]);
    dal([0, 1.46], [0.17, 1.5], [0.2, 1.66]);
    lale(0, 1.86, 1.05, ev.kumas);
    lale(-0.2, 1.75, 0.75, ev.ikinci);
    lale(0.2, 1.75, 0.75, ev.ikinci);
    for (const s of [-1, 1]) tabak(T, M, s * 0.62, 1.72 - 0.1, 0.03, 0.13, { renk: ev.renk });
  },
];

const PERDELER = [
  (T, M) => yirtikPerde(T, M, PENCERELER[0]),
  (T, M) => perdeAs(T, M, M.bez, PENCERELER, { renk: 0xfff3dc, topla: 0.22 }),
  (T, M) => perdeAs(T, M, M.basma, PENCERELER, { uv: [1.6, 3.2], topla: 0.42, bag: 0xc2445a }),
  (T, M, ek, ev) => {
    perdeAs(T, M, M.kadife, PENCERELER, { renk: ev.kumas, topla: 0.46, bag: ALTIN, genlik: 0.045, boyEk: 0.5, kapak: true });
    // Denizlikte sardunya
    T.yerles(0.55, 0.93, -KODA.z - 0.07, 0);
    sardunya(T, M, -0.2, 0, 0.42, 5, 0xe03a34);
    sardunya(T, M, 0.2, 0, 0.4, 9, 0xf07a9a);
  },
];

export const YATAK_ODASI = {
  pencereler: PENCERELER,
  sira: ["duvar", "zemin", "yatak", "hali", "dolap", "basucu", "perde", "sus", "kandil", "imza"],
  isikYerleri: { ates: "basucu", lamba: "kandil" },
  // Kapıdan yeni girmiş gibi
  baslangic: { x: 0.15, z: 1.95, yaw: 0.2, pitch: -0.12 },
  yerler: {
    oda: { bak: [1.15, 1.72, 2.05, -0.45, 0.82, -1.7] },
    yatak: { ad: "yatak", bak: [0, 1.4, 0.4, YATAK_X, 0.5, -1.3], dokun: [[YATAK_X, 0.5, -1.3], [1.5, 1.1, 2.1]], yanina: [-0.55, -0.7] },
    dolap: { bak: [1.4, 1.4, 0, DOLAP_X, 1.0, -2.2], dokun: [[DOLAP_X, 0.95, -2.1], [1.3, 1.9, 0.6]], yanina: [1.8, -1.3] },
  },
  yapicilar: (ev) => ({
    duvar: [
      (T, M, ek) => eskiDuvar(T, M, ek, YIPRANMA),
      badanali,
      (T, M, ek) => ek.boya({ duvar: ev.duvar, cizgi: ev.cizgi }),
      (T, M, ek) => ek.boya({ duvar: ev.duvar, kusak: "kalemIsi", cizgi: 0xc8932f }),
    ],
    zemin: [(T, M) => toprakZemin(T, M), eskiTahta, temizTahta, cilaliTahta],
    yatak: yataklar(ev),
    hali: HALILAR,
    dolap: dolaplar(ev),
    basucu: basucular(ev),
    perde: PERDELER,
    sus: DUVAR_SUSU,
    kandil: TAVAN_ISIKLARI,
  }),
};
