import * as THREE from "three";
import { sivriKemer, tohumluRastgele, yumusakAdim } from "../meydan3d/araclar";
import {
  ahsapAyar, ALTIN, atesKur, BAKIR, CAM_AGACI, CEVIZ, comlekProfili, ibrik, KOYU_CEVIZ, MESE, minder, ocakYuzu, sandalye, sardunya, siniGeo, testi, torna, yuvarlak,
} from "./esyalar";
import {
  badanali, batiya, cuval, doguya, dolapGovdesi, eskiDuvar, eskiTahta, idareLambasi, kaplama, KODA, kova, kuzeye, levhaZemin, perdeAs, tabak, tasZemin, TAVAN_ISIKLARI, tencere, toprakZemin, yirtikPerde,
} from "./komsuOrtak";

// =============================================================
// Komşu evi — Mutfak (0 tek ocaklı köşe · 1 raflar, bakır tencereler · 2 taş ocak, geniş tezgâh · 3 çini kaplı)
// =============================================================

const PENCERELER = [
  { duvar: "kuzey", merkez: 1.15, w: 1.0, alt: 1.06, ust: 2.1 },
  { duvar: "dogu", merkez: -0.7, w: 1.1, alt: 1.06, ust: 2.1 },
];
const YIPRANMA = [["kuzey", 0.25, 5, 1.8], ["bati", 1.6, 9, 1.0], ["dogu", 1.3, 3, 1.7], ["bati", -0.4, 12, null]];

const OCAK_X = -1.1;
const comlek = (T, M, x, y, z, b, renk) => T.ekle(M.duz, torna(comlekProfili, 16, b), { k: [x, y, z], renk });

/** Köy ekmeği */
const ekmek = (T, M, x, y, z, b = 1) => T.ekle(M.duz, new THREE.SphereGeometry(0.12 * b, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.15, 0.6, 1), { k: [x, y, z], boya: (c, px, py) => c.set(py > y + 0.05 * b ? 0xc98a48 : 0xa8682f) });

/** İpe dizili biber ya da soğan */
function dizi(T, M, x, y0, z, n, tur) {
  T.boru(M.duz, [x, y0 - n * 0.055, z], [x, y0 + 0.12, z], 0.004, { renk: 0xb9a070 }, 4);
  const r = tohumluRastgele(n + (tur === "biber" ? 3 : 9));
  for (let i = 0; i < n; i++) {
    const a = i * 2.4;
    const y = y0 - i * 0.055;
    if (tur === "biber") {
      T.ekle(M.duz, new THREE.ConeGeometry(0.022, 0.13 + r() * 0.03, 7).rotateX(Math.PI), { k: [x + Math.sin(a) * 0.035, y - 0.04, z + Math.cos(a) * 0.035], d: [Math.cos(a) * -0.5, 0, Math.sin(a) * 0.5], renk: r() < 0.75 ? 0xb5241c : 0xd0582a });
    } else T.ekle(M.duz, new THREE.SphereGeometry(0.038 + r() * 0.012, 10, 8).scale(1, 0.92, 1), { k: [x + Math.sin(a) * 0.04, y, z + Math.cos(a) * 0.04], renk: r() < 0.5 ? 0xc98a4a : 0xb06a48 });
  }
}

const ocakEngeli = (ek, z1 = -1.42) => {
  ek.golge(0, 0.55, 2.0, 1.4);
  ek.engel(OCAK_X - 0.86, -KODA.z, OCAK_X + 0.86, z1);
};
const ocakGovdesi = (T, M, malzeme, ayar, taban) => {
  kuzeye(T, OCAK_X);
  T.kutu(taban ?? M.tas, 1.66, 0.09, 0.96, { k: [0, 0.045, 0.48], uv: 0.9, renk: 0xc4b8a4 });
  for (const s of [-1, 1]) T.kutu(malzeme, 0.34, 1.06, 0.56, { k: [s * 0.55, 0.62, 0.28], ...ayar });
  T.kutu(malzeme, 1.44, 0.28, 0.56, { k: [0, 1.04, 0.28], ...ayar });
};
/** Ocağın içinde zincire asılı kazan */
const asiliKazan = (T, M, renk = 0x4b4541, malzeme = M.demir) => {
  T.boru(M.demir, [0, 0.62, 0.32], [0, 0.88, 0.32], 0.008, { renk: 0x35302c }, 6);
  tencere(T, M, 0, 0.4, 0.34, 0.82, { renk, malzeme });
};

const OCAKLAR = [
  // Üç taş, sacayak ve isli tencere
  (T, M, ek) => {
    kuzeye(T, OCAK_X);
    // İs duvara tırmanır
    for (const [w, h, y] of [[1.5, 3.6, 0.9], [2.0, 1.9, 0.1]]) T.ekle(M.golge, new THREE.PlaneGeometry(w, h), { k: [0, y, 0.012 + y * 0.004] });
    const r = tohumluRastgele(14);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.05 + (i / 7) * Math.PI * 2;
      const g = new THREE.IcosahedronGeometry(0.115 + r() * 0.035, 1).scale(1.15, 0.8, 1);
      T.ekle(M.tas, g, { k: [Math.sin(a) * 0.37, 0.07, 0.62 + Math.cos(a) * 0.3], uv: 0.6, renk: [0x8f8475, 0x7a7064, 0xa0937f][i % 3] });
    }
    const odun = { uv: 0.4, damar: true };
    T.boru(M.ahsap, [-0.24, 0.06, 0.66], [0.2, 0.09, 0.52], 0.036, { ...odun, renk: 0x5a3a28 }, 8);
    T.boru(M.ahsap, [-0.12, 0.07, 0.46], [0.22, 0.1, 0.76], 0.034, { ...odun, renk: 0x6b452e }, 8);
    for (let i = 0; i < 12; i++) T.ekle(M.koz, new THREE.IcosahedronGeometry(0.014 + r() * 0.016, 0), { k: [(r() - 0.5) * 0.3, 0.05, 0.62 + (r() - 0.5) * 0.24], renk: r() < 0.5 ? 0xff5a1f : 0xc93a12 });
    for (const a of [0, 1.05, -1.05]) T.ekle(M.alev, new THREE.PlaneGeometry(0.4, 0.36).translate(0, 0.18, 0).rotateY(a), { k: [0, 0.07, 0.62] });
    // Sacayak ve tencere
    T.ekle(M.demir, new THREE.TorusGeometry(0.2, 0.012, 6, 24).rotateX(Math.PI / 2), { k: [0, 0.36, 0.62], renk: 0x38332f });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      T.boru(M.demir, [Math.sin(a) * 0.2, 0.36, 0.62 + Math.cos(a) * 0.2], [Math.sin(a) * 0.27, 0, 0.62 + Math.cos(a) * 0.27], 0.011, { renk: 0x38332f }, 6);
    }
    tencere(T, M, 0, 0.37, 0.62, 1.05, { renk: 0x3c3733, malzeme: M.demir, kapak: true });
    // Yanda birkaç odun
    for (const [x, y, z, renk] of [[0.72, 0.05, 0.5, 0x75503a], [0.74, 0.05, 0.62, 0x8a5f40], [0.73, 0.13, 0.56, 0x6a4632]]) T.boru(M.ahsap, [x - 0.18, y, z], [x + 0.2, y, z + 0.04], 0.045, { ...odun, renk }, 8);
    ek.isik(OCAK_X, 0.42, -KODA.z + 0.78, 0xff8a3c, 3.6);
    ek.golge(0, 0.62, 1.2, 1.0);
    ek.engel(OCAK_X - 0.6, -KODA.z, OCAK_X + 0.95, -1.36);
  },
  // Sıvalı küçük ocak
  (T, M, ek) => {
    const siva = { uv: 1.4, renk: 0xf3e8d4 };
    ocakGovdesi(T, M, M.siva, siva);
    atesKur(T, M, ek, { x: OCAK_X });
    asiliKazan(T, M);
    T.kutu(M.ahsap, 1.6, 0.09, 0.7, { k: [0, 1.22, 0.35], ...ahsapAyar(CEVIZ) });
    T.kutu(M.siva, 1.0, KODA.h - 1.26, 0.42, { k: [0, (KODA.h + 1.26) / 2, 0.21], ...siva });
    comlek(T, M, -0.55, 1.265, 0.46, 0.55, 0xa85f36);
    testi(T, M, 0.56, 1.265, 0.46, 0.42);
    ocakEngeli(ek);
  },
  // Taş ocak: kemerli ağız, taş davlumbaz
  (T, M, ek) => {
    const tas = { uv: 0.95, renk: 0xd0c3ad };
    ocakGovdesi(T, M, M.tas, tas);
    atesKur(T, M, ek, { x: OCAK_X });
    asiliKazan(T, M, BAKIR, M.bakir);
    T.ekle(M.tas, ocakYuzu(1.46, 1.1, 0.74, 0.86, 0.07, true), { k: [0, 0.09, 0.55], uv: 0.95, renk: 0xe0d3bd });
    T.kutu(M.ahsap, 1.7, 0.11, 0.78, { k: [0, 1.24, 0.39], ...ahsapAyar(CEVIZ) });
    [[1.24, 0.5, 0.5, 1.55], [1.02, 0.46, 0.42, 2.03], [0.84, 0.44, 0.34, 2.48]].forEach(([w, h, d, y]) => T.kutu(M.tas, w, h, d, { k: [0, y, d / 2], uv: 0.95, renk: 0xc8bba5 }));
    ibrik(T, M, -0.6, 1.295, 0.54, 0.55, M.bakir, BAKIR, Math.PI);
    tencere(T, M, 0.1, 1.295, 0.52, 0.6, {});
    testi(T, M, 0.62, 1.295, 0.54, 0.45);
    ocakEngeli(ek);
  },
  // Çini kaplı ocak
  (T, M, ek, ev) => {
    const siva = { uv: 1.4, renk: 0xfffaf0 };
    ocakGovdesi(T, M, M.siva, siva, M.mermer);
    atesKur(T, M, ek, { x: OCAK_X });
    asiliKazan(T, M, BAKIR, M.bakir);
    T.ekle(M.cini, ocakYuzu(1.36, 1.08, 0.74, 0.84, 0.045, true), { k: [0, 0.09, 0.56], uv: [3.1, 3.1] });
    for (const s of [-1, 1]) T.kutu(M.mermer, 0.11, 1.12, 0.1, { k: [s * 0.735, 0.65, 0.59], uv: 1 });
    T.kutu(M.mermer, 1.74, 0.07, 0.8, { k: [0, 1.235, 0.4], uv: 1.1 });
    [[1.3, 0.34, 0.54, 1.44, 0], [1.1, 0.3, 0.46, 1.76, 1], [0.9, 0.36, 0.38, 2.09, 0], [0.72, 0.46, 0.3, 2.49, 0]].forEach(([w, h, d, y, c]) => {
      T.kutu(c ? M.cini : M.siva, w, h, d, c ? { k: [0, y, d / 2], uv: 0.32 } : { k: [0, y, d / 2], ...siva });
      T.kutu(M.mermer, w + 0.05, 0.03, d + 0.03, { k: [0, y + h / 2, (d + 0.03) / 2], uv: 1 });
    });
    ibrik(T, M, -0.64, 1.27, 0.56, 0.6, M.bakir, BAKIR, Math.PI);
    ibrik(T, M, 0.64, 1.27, 0.56, 0.6, M.bakir, BAKIR, 0);
    tabak(T, M, 0, 1.45, 0.6, 0.15, { renk: ev.renk });
    ocakEngeli(ek);
  },
];

const TEZGAH = { z: -0.95, h: 0.86 };
const raflar2 = (T, M, w, renk, katlar = [1.28, 1.76]) => {
  for (const y of katlar) {
    T.kutu(M.ahsap, w, 0.035, 0.27, { k: [0, y, 0.135], ...ahsapAyar(renk) });
    for (const s of [-1, 1]) {
      T.kutu(M.ahsap, 0.035, 0.2, 0.035, { k: [s * (w / 2 - 0.14), y - 0.11, 0.02], ...ahsapAyar(CEVIZ, 0.5) });
      T.kiris(M.ahsap, [s * (w / 2 - 0.14), y - 0.19, 0.03], [s * (w / 2 - 0.14), y - 0.025, 0.21], 0.026, { uv: 0.5, renk: CEVIZ });
    }
  }
};

const TEZGAHLAR = [
  // İki kütüğe atılmış tahta
  (T, M, ek) => {
    doguya(T, -1.2);
    for (const s of [-1, 1]) T.ekle(M.ahsap, new THREE.CylinderGeometry(0.15, 0.17, 0.5, 14), { k: [s * 0.4, 0.25, 0.34], uv: 0.6, renk: s > 0 ? 0x7a5a42 : 0x8a6a50 });
    T.kutu(M.ahsap, 1.24, 0.05, 0.36, { k: [0, 0.525, 0.34], d: [0, 0.03, 0.012], uv: 0.9, damar: true, renk: 0x9c8064 });
    comlek(T, M, -0.3, 0.55, 0.34, 0.6, 0x9a6a4a);
    T.ekle(M.ahsap, torna([[0, 0], [0.07, 0], [0.13, 0.05], [0.12, 0.055], [0, 0.02]], 16), { k: [0.14, 0.555, 0.36], uv: 0.4, renk: 0xb09070 });
    idareLambasi(T, M, 0.44, 0.56, 0.3);
    ek.golge(0, 0.34, 1.6, 0.9);
    ek.engel(2.14, -1.9, KODA.x, -0.5);
  },
  // Sade tezgâh, üstünde leğen
  (T, M, ek) => {
    doguya(T, -1.1);
    T.ekle(M.ahsap, yuvarlak(1.56, 0.05, 0.56, 0.012), { k: [0, 0.8, 0.29], ...ahsapAyar(CAM_AGACI) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.06, 0.78, 0.06, { k: [sx * 0.7, 0.39, 0.29 + sz * 0.21], ...ahsapAyar(0xdcb078) });
    T.kutu(M.ahsap, 1.42, 0.03, 0.46, { k: [0, 0.24, 0.29], ...ahsapAyar(0xdcb078) });
    kova(T, M, -0.42, 0.255, 0.3, 0.9, { su: true });
    comlek(T, M, 0.1, 0.255, 0.3, 0.95, 0xb0643a);
    T.ekle(M.bakir, torna([[0, 0], [0.13, 0], [0.22, 0.09], [0.21, 0.095], [0, 0.03]], 22), { k: [-0.34, 0.825, 0.3], renk: BAKIR });
    ekmek(T, M, 0.22, 0.825, 0.3);
    testi(T, M, 0.56, 0.825, 0.24, 0.55);
    ek.golge(0, 0.3, 1.9, 1.0);
    ek.engel(2.1, -1.92, KODA.x, -0.28);
  },
  // Geniş tezgâh: dolaplı, taş yüzeyli
  (T, M, ek, ev) => {
    doguya(T, TEZGAH.z);
    dolapGovdesi(T, M, 2.84, 0.74, 0.54, 5, { renk: KOYU_CEVIZ, kapak: MESE, y0: 0.08 });
    T.kutu(M.ahsap, 2.84, 0.08, 0.5, { k: [0, 0.04, 0.25], ...ahsapAyar(KOYU_CEVIZ) });
    T.kutu(M.tas, 2.88, 0.055, 0.62, { k: [0, TEZGAH.h - 0.02, 0.31], uv: 1.3, renk: 0xd8ccb6 });
    const y = TEZGAH.h + 0.008;
    T.ekle(M.ahsap, yuvarlak(0.5, 0.025, 0.32, 0.008), { k: [0.86, y + 0.012, 0.33], ...ahsapAyar(MESE) });
    ekmek(T, M, 0.92, y + 0.025, 0.33, 1.1);
    T.kutu(M.demir, 0.17, 0.004, 0.028, { k: [0.7, y + 0.028, 0.42], d: [0, 0.4, 0], renk: 0xc8cdd0 });
    T.ekle(M.bakir, torna([[0, 0], [0.14, 0], [0.24, 0.1], [0.23, 0.105], [0, 0.03]], 24), { k: [0.05, y, 0.32], renk: BAKIR });
    ibrik(T, M, -0.36, y, 0.28, 0.62, M.bakir, BAKIR, 0.4);
    comlek(T, M, -0.76, y, 0.26, 0.72, 0x3f7f86);
    comlek(T, M, -1.12, y, 0.28, 0.86, 0xb0643a);
    // Sepette sebze
    T.ekle(M.hasir, torna([[0, 0], [0.13, 0], [0.18, 0.11], [0.165, 0.11], [0, 0.03]], 22), { k: [1.24, y, 0.3], uv: [4, 1], renk: 0xe0be88 });
    [[1.18, 0.27, 0xc8342a], [1.3, 0.25, 0xd9a02c], [1.24, 0.36, 0x5d8a3c], [1.31, 0.35, 0xb52a22], [1.16, 0.36, 0xd9a02c]].forEach(([x, z, renk]) => T.ekle(M.duz, new THREE.SphereGeometry(0.052, 12, 9), { k: [x, y + 0.11, z], renk }));
    T.kutu(M.bez, 0.26, 0.3, 0.008, { k: [-0.02, 0.62, 0.585], renk: ev.ikinci });
    ek.golge(0, 0.32, 3.2, 1.1);
    ek.engel(2.04, -KODA.z, KODA.x, 0.52);
  },
  // Mermer tezgâh: iki duvarı döner, yalaklı musluklu
  (T, M, ek, ev) => {
    const kapak = ev.renk;
    const ust = TEZGAH.h - 0.02;
    kuzeye(T, 1.2);
    dolapGovdesi(T, M, 1.86, 0.74, 0.54, 3, { renk: 0xe9dcc0, kapak, y0: 0.08, x: -0.1, boyali: true });
    T.kutu(M.mermer, 1.86, 0.08, 0.5, { k: [-0.1, 0.04, 0.25], uv: 1.1, renk: 0xd8d0c2 });
    T.kutu(M.mermer, 2.12, 0.055, 0.62, { k: [0.44 - 0.0, ust, 0.31], uv: 1.1 });
    const y = TEZGAH.h + 0.008;
    [[-0.44, 0.5, 0xf4ead2], [-0.2, 0.42, ev.renk], [0.0, 0.36, 0xf4ead2]].forEach(([x, b, renk]) => {
      T.ekle(M.duz, torna([[0, 0], [0.13, 0], [0.15, 0.05], [0.15, 0.3], [0.12, 0.34], [0, 0.34]], 18, b * 1.15), { k: [x, y, 0.2], renk });
      T.ekle(M.ahsap, torna([[0, 0.34], [0.13, 0.34], [0.13, 0.38], [0.03, 0.39], [0.035, 0.43], [0, 0.44]], 16, b * 1.15), { k: [x, y, 0.2], renk: MESE });
    });
    sardunya(T.yerles(1.15, y + 0.055, -KODA.z + 0.2, 0), M, 0.12, 0, 0.4, 5, 0xe03a34);
    doguya(T, TEZGAH.z);
    dolapGovdesi(T, M, 2.84, 0.74, 0.54, 5, { renk: 0xe9dcc0, kapak, y0: 0.08, boyali: true });
    T.kutu(M.mermer, 2.84, 0.08, 0.5, { k: [0, 0.04, 0.25], uv: 1.1, renk: 0xd8d0c2 });
    // Yalak boşluğu bırakılmış tezgâh üstü
    const Y = { x: 0.25, w: 0.56, z0: 0.12, z1: 0.5 };
    for (const [a, b, c, d] of [[-1.44, Y.x - Y.w / 2, 0, 0.62], [Y.x + Y.w / 2, 1.44, 0, 0.62], [Y.x - Y.w / 2, Y.x + Y.w / 2, 0, Y.z0], [Y.x - Y.w / 2, Y.x + Y.w / 2, Y.z1, 0.62]]) T.kutu(M.mermer, b - a, 0.055, d - c, { k: [(a + b) / 2, ust, (c + d) / 2], uv: 1.1 });
    T.kutu(M.mermer, Y.w, 0.02, Y.z1 - Y.z0, { k: [Y.x, ust - 0.055, (Y.z0 + Y.z1) / 2], uv: 1.1, renk: 0xe0dace });
    T.ekle(M.su, new THREE.PlaneGeometry(Y.w, Y.z1 - Y.z0).rotateX(-Math.PI / 2), { k: [Y.x, ust - 0.012, (Y.z0 + Y.z1) / 2], renk: 0xa6dbe6 });
    // Pirinç musluk
    const e = new THREE.CatmullRomCurve3([[0, 0, 0.06], [0, 0.2, 0.06], [0, 0.27, 0.13], [0, 0.22, 0.21]].map(([a, b, c]) => new THREE.Vector3(Y.x + a, y + b, c)));
    T.ekle(M.pirinc, new THREE.TubeGeometry(e, 14, 0.014, 8), { renk: ALTIN });
    for (const s of [-1, 1]) {
      T.ekle(M.pirinc, torna([[0, 0], [0.026, 0], [0.018, 0.05], [0, 0.055]], 12), { k: [Y.x + s * 0.12, y, 0.07], renk: ALTIN });
      T.kutu(M.pirinc, 0.07, 0.012, 0.014, { k: [Y.x + s * 0.12, y + 0.058, 0.07], renk: ALTIN });
    }
    T.ekle(M.ahsap, yuvarlak(0.46, 0.025, 0.3, 0.008), { k: [0.98, y + 0.012, 0.32], ...ahsapAyar(MESE) });
    ekmek(T, M, 1.0, y + 0.025, 0.32, 1.1);
    ibrik(T, M, -0.42, y, 0.26, 0.62, M.pirinc, ALTIN, 0.5);
    T.ekle(M.bakir, siniGeo(0.2).rotateX(Math.PI / 2 - 0.16), { k: [-0.86, y + 0.2, 0.09], renk: 0xe08a50 });
    tencere(T, M, -0.84, y, 0.34, 0.62, { kapak: true });
    ek.golge(0, 0.32, 3.2, 1.1);
    kuzeye(T, 1.2);
    ek.golge(-0.1, 0.32, 2.2, 1.1);
    ek.engel(2.04, -KODA.z, KODA.x, 0.52);
    ek.engel(0.14, -KODA.z, KODA.x, -1.74);
  },
];

const RAF_Z = -0.25;
const RAFLAR = [
  (T, M) => {
    batiya(T, RAF_Z);
    T.kutu(M.ahsap, 1.0, 0.035, 0.22, { k: [0, 1.4, 0.11], d: [0, 0, 0.05], uv: 0.9, damar: true, renk: 0x8f775e });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.035, 0.16, 0.16, { k: [s * 0.36, 1.31 + s * 0.018, 0.08], uv: 0.5, damar: true, renk: 0x7a6450 });
    comlek(T, M, -0.24, 1.404, 0.11, 0.5, 0x8f5f42);
    T.ekle(M.demir, torna([[0, 0], [0.05, 0], [0.055, 0.07], [0.05, 0.07], [0, 0.01]], 14), { k: [0.2, 1.43, 0.11], renk: 0x5a534c });
  },
  // İki raf bakır tencere
  (T, M) => {
    batiya(T, RAF_Z);
    raflar2(T, M, 1.5, MESE);
    [[-0.52, 0.72], [-0.08, 0.62], [0.32, 0.56]].forEach(([x, b], i) => tencere(T, M, x, 1.298, 0.135, b, { kapak: i === 0 }));
    comlek(T, M, 0.62, 1.298, 0.13, 0.55, 0xb0643a);
    ibrik(T, M, -0.5, 1.778, 0.13, 0.6, M.bakir, BAKIR, 0);
    T.ekle(M.bakir, siniGeo(0.19).rotateX(Math.PI / 2 - 0.14), { k: [-0.02, 1.97, 0.045], renk: 0xe08a50 });
    tencere(T, M, 0.46, 1.778, 0.135, 0.62, {});
  },
  (T, M, ek, ev) => {
    batiya(T, RAF_Z);
    raflar2(T, M, 1.7, CEVIZ);
    [[-0.66, 0.66], [-0.24, 0.58]].forEach(([x, b], i) => tencere(T, M, x, 1.298, 0.135, b, { kapak: i === 1 }));
    [0.12, 0.4, 0.68].forEach((x, i) => tabak(T, M, x, 1.43, 0.08, 0.13, { renk: i === 1 ? 0x2f7f86 : ev.renk }));
    [-0.66, -0.36, -0.08].forEach((x, i) => comlek(T, M, x, 1.778, 0.13, [0.6, 0.5, 0.56][i], [0xb0643a, 0x3f7f86, 0xd0a060][i]));
    ibrik(T, M, 0.36, 1.778, 0.13, 0.62, M.bakir, BAKIR, Math.PI);
    testi(T, M, 0.68, 1.778, 0.13, 0.45);
    // Cezveler
    [-0.4, -0.1, 0.2].forEach((x) => {
      T.boru(M.bakir, [x, 1.25, 0.2], [x, 1.08, 0.2], 0.008, { renk: 0xe08a50 }, 6);
      T.ekle(M.bakir, torna([[0, -0.08], [0.05, -0.08], [0.055, -0.04], [0.04, 0], [0.048, 0.01]], 14), { k: [x, 1.06, 0.2], renk: BAKIR });
    });
  },
  // Oymalı terek: çini tabaklar, bakırlar
  (T, M, ek, ev) => {
    batiya(T, RAF_Z);
    const W = 1.76;
    const c = ahsapAyar(CEVIZ);
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.045, 1.14, 0.28, { k: [s * (W / 2), 1.74, 0.14], ...c });
    T.kutu(M.ahsap, W, 1.12, 0.018, { k: [0, 1.74, 0.012], ...ahsapAyar(0xc7a27c) });
    for (const y of [1.2, 1.6, 2.0]) {
      T.kutu(M.ahsap, W, 0.034, 0.28, { k: [0, y, 0.14], ...c });
      T.kutu(M.ahsap, W - 0.05, 0.016, 0.014, { k: [0, y + 0.075, 0.262], ...ahsapAyar(KOYU_CEVIZ) });
    }
    const tac = new THREE.Shape().moveTo(-0.94, 0).lineTo(0.94, 0).lineTo(0.94, 0.06).quadraticCurveTo(0.5, 0.05, 0.3, 0.12).quadraticCurveTo(0, 0.24, -0.3, 0.12).quadraticCurveTo(-0.5, 0.05, -0.94, 0.06).closePath();
    T.ekle(M.ahsap, new THREE.ExtrudeGeometry(tac, { depth: 0.045, bevelEnabled: false, curveSegments: 10 }), { k: [0, 2.3, 0.25], uv: 0.8, renk: KOYU_CEVIZ });
    T.kutu(M.ahsap, W + 0.1, 0.04, 0.31, { k: [0, 2.3, 0.15], ...ahsapAyar(KOYU_CEVIZ) });
    [-0.68, -0.34, 0, 0.34, 0.68].forEach((x, i) => tabak(T, M, x, 2.16, 0.09, 0.135, { renk: i % 2 ? 0x2f7f86 : ev.renk }));
    [[-0.64, 0.6], [-0.2, 0.54]].forEach(([x, b], i) => tencere(T, M, x, 1.617, 0.14, b, { kapak: i === 0 }));
    ibrik(T, M, 0.26, 1.617, 0.13, 0.55, M.pirinc, ALTIN, 0);
    comlek(T, M, 0.64, 1.617, 0.13, 0.62, 0x2f7f86);
    [-0.68, -0.44, -0.2].forEach((x, i) => T.ekle(M.duz, torna([[0, 0], [0.075, 0], [0.085, 0.03], [0.085, 0.19], [0.06, 0.22], [0.065, 0.24], [0, 0.24]], 16), { k: [x, 1.217, 0.14], renk: [ev.renk, 0xf4ead2, ev.kumas][i] }));
    [0.16, 0.42, 0.68].forEach((x) => tabak(T, M, x, 1.35, 0.08, 0.12, { renk: ev.renk }));
    [-0.4, 0, 0.4].forEach((x) => {
      T.boru(M.bakir, [x, 1.18, 0.2], [x, 1.02, 0.2], 0.008, { renk: 0xe08a50 }, 6);
      T.ekle(M.bakir, torna([[0, -0.08], [0.05, -0.08], [0.055, -0.04], [0.04, 0], [0.048, 0.01]], 14), { k: [x, 1.0, 0.2], renk: BAKIR });
    });
  },
];

const MASA = [0.42, 0.42];
const MASALAR = [
  (T, M, ek) => {
    T.yerles(MASA[0], 0, MASA[1], 0);
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.27, 0.3, 0.34, 18), { k: [0, 0.17, 0], uv: 0.7, renk: 0x8a6a50 });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.262, 0.262, 0.004, 18), { k: [0, 0.342, 0], uv: 0.5, renk: 0xcaa67e });
    T.ekle(M.ahsap, torna([[0, 0], [0.07, 0], [0.13, 0.05], [0.12, 0.055], [0, 0.02]], 16), { k: [0.02, 0.344, 0.02], uv: 0.4, renk: 0xb09070 });
    T.ekle(M.duz, new THREE.CylinderGeometry(0.1, 0.12, 0.12, 9), { k: [-0.62, 0.06, 0.16], renk: 0x8f8475 });
    ek.golge(0, 0, 0.95, 0.95);
    ek.engel(MASA[0] - 0.32, MASA[1] - 0.32, MASA[0] + 0.32, MASA[1] + 0.32);
  },
  // Yer sofrası
  (T, M, ek, ev) => {
    T.yerles(MASA[0], 0, MASA[1], 0);
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.5, 0.5, 0.04, 34), { k: [0, 0.27, 0], uv: 0.7, renk: MESE });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.22, 0.28, 0.24, 14), { k: [0, 0.13, 0], uv: 0.6, renk: CEVIZ });
    T.ekle(M.bakir, siniGeo(0.36), { k: [0, 0.29, 0], renk: BAKIR });
    ekmek(T, M, -0.08, 0.305, 0.08);
    T.ekle(M.duz, torna([[0, 0], [0.06, 0], [0.11, 0.05], [0.1, 0.055], [0, 0.02]], 16), { k: [0.15, 0.305, -0.08], renk: 0xf4ead2 });
    [[-0.78, 0.1, ev.kumas], [0.78, -0.05, ev.ikinci], [0.05, 0.74, ev.kumas]].forEach(([x, z, renk]) => minder(T, M, x, 0.01, z, 0.46, 0.46, 0.1, renk));
    ek.golge(0, 0, 1.5, 1.4);
    ek.engel(MASA[0] - 0.5, MASA[1] - 0.5, MASA[0] + 0.5, MASA[1] + 0.5);
  },
  // Tahta masa ve iki iskemle
  (T, M, ek, ev) => {
    T.yerles(MASA[0], 0, MASA[1], 0);
    T.ekle(M.ahsap, yuvarlak(1.16, 0.045, 0.72, 0.012), { k: [0, 0.73, 0], ...ahsapAyar(CAM_AGACI) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.065, 0.71, 0.065, { k: [sx * 0.5, 0.355, sz * 0.28], ...ahsapAyar(0xdcb078) });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.94, 0.09, 0.022, { k: [0, 0.66, s * 0.29], ...ahsapAyar(0xdcb078) });
    T.kutu(M.bez, 0.34, 0.005, 0.74, { k: [0, 0.756, 0], renk: 0xf4e8cc });
    for (const s of [-1, 1]) T.kutu(M.bez, 0.34, 0.16, 0.005, { k: [0, 0.678, s * 0.37], renk: 0xf4e8cc });
    testi(T, M, 0.0, 0.76, -0.12, 0.46);
    for (const x of [-0.36, 0.36]) T.ekle(M.duz, torna([[0, 0], [0.06, 0], [0.11, 0.05], [0.1, 0.055], [0, 0.02]], 16), { k: [x, 0.755, 0.06], renk: 0x3f7f86 });
    for (const s of [-1, 1]) {
      T.ekle(M.ahsap, new THREE.CylinderGeometry(0.17, 0.17, 0.04, 20), { k: [s * 0.36, 0.43, 0.6], uv: 0.6, renk: MESE });
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        T.boru(M.ahsap, [s * 0.36 + Math.sin(a) * 0.09, 0.42, 0.6 + Math.cos(a) * 0.09], [s * 0.36 + Math.sin(a) * 0.17, 0, 0.6 + Math.cos(a) * 0.17], 0.019, { uv: 0.5, renk: CEVIZ }, 8);
      }
      minder(T, M, s * 0.36, 0.45, 0.6, 0.29, 0.29, 0.045, ev.kumas, null, 0.02);
    }
    ek.golge(0, 0.1, 1.7, 1.5);
    ek.engel(MASA[0] - 0.6, MASA[1] - 0.38, MASA[0] + 0.6, MASA[1] + 0.78);
  },
  // Örtülü masa, minderli iskemleler, meyve
  (T, M, ek, ev) => {
    T.yerles(MASA[0], 0, MASA[1], 0);
    const c = ahsapAyar(CEVIZ);
    T.ekle(M.ahsap, yuvarlak(1.26, 0.05, 0.78, 0.018), { k: [0, 0.73, 0], ...c });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.ekle(M.ahsap, torna([[0, 0], [0.03, 0], [0.045, 0.06], [0.028, 0.14], [0.046, 0.34], [0.034, 0.5], [0.05, 0.58], [0.04, 0.71], [0, 0.71]], 12), { k: [sx * 0.53, 0, sz * 0.29], uv: 0.5, renk: KOYU_CEVIZ });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 1.02, 0.09, 0.025, { k: [0, 0.66, s * 0.31], ...ahsapAyar(KOYU_CEVIZ) });
    T.kutu(M.bez, 0.9, 0.005, 0.82, { k: [0, 0.76, 0], renk: 0xfbf4e4 });
    for (const s of [-1, 1]) {
      T.kutu(M.bez, 0.9, 0.17, 0.005, { k: [0, 0.675, s * 0.41], renk: 0xfbf4e4 });
      for (const [y, renk] of [[0.64, ev.kumas], [0.617, ALTIN], [0.6, ev.ikinci]]) T.kutu(M.bez, 0.902, 0.013, 0.007, { k: [0, y, s * 0.41], renk });
    }
    // Çini kâsede meyve
    T.ekle(M.duz, torna([[0, 0], [0.07, 0], [0.06, 0.02], [0.17, 0.09], [0.16, 0.095], [0, 0.035]], 22), { k: [0, 0.763, -0.06], renk: ev.renk });
    [[-0.05, -0.1, 0xc8342a], [0.05, -0.1, 0xd9a02c], [0, 0.0, 0xb52a22], [-0.07, -0.01, 0x7fa03c], [0.07, -0.0, 0xc8342a], [0, -0.05, 0xe08a2c]].forEach(([x, z, renk], i) => T.ekle(M.duz, new THREE.SphereGeometry(0.047, 12, 9), { k: [x, 0.868 + (i === 5 ? 0.045 : 0), z], renk }));
    for (const x of [-0.4, 0.4]) tabak(T, M, x, 0.772, 0.12, 0.12, { yatik: true, renk: ev.renk });
    for (const s of [-1, 1]) sandalye(T, M, s * 0.34, 0.68, CEVIZ, ev.kumas, true);
    ek.golge(0, 0.15, 1.9, 1.7);
    ek.engel(MASA[0] - 0.65, MASA[1] - 0.42, MASA[0] + 0.65, MASA[1] + 0.9);
  },
];

const KILER = [2.12, 1.75];
const kup = (T, M, x, z, b, renk) => {
  T.ekle(M.duz, torna([[0, 0], [0.13, 0], [0.24, 0.16], [0.28, 0.36], [0.25, 0.54], [0.16, 0.66], [0.15, 0.72], [0.19, 0.76], [0.16, 0.77], [0, 0.7]], 22, b), { k: [x, 0, z], renk, golge: (px, py) => 0.62 + 0.38 * yumusakAdim(0, 0.4 * b, py) });
  T.ekle(M.ahsap, new THREE.CylinderGeometry(0.2 * b, 0.2 * b, 0.025, 20), { k: [x, 0.785 * b, z], uv: 0.5, renk: 0xd2b292 });
};
const kilerEngeli = (ek, x0 = 1.7, z0 = 1.3) => ek.engel(x0, z0, KODA.x, KODA.z);

const KILERLER = [
  (T, M, ek) => {
    T.yerles(KILER[0], 0, KILER[1], 0);
    cuval(T, M, 0.1, 0.12, 0.86, { renk: 0x9f8a66, tohum: 3 });
    T.kutu(M.kumas, 0.13, 0.12, 0.01, { k: [-0.02, 0.2, -0.085], d: [0.15, 0.4, 0.2], renk: 0x7a5a4a });
    // Kırık küp
    T.ekle(M.duz, new THREE.LatheGeometry([[0.02, 0], [0.12, 0.01], [0.2, 0.12], [0.22, 0.24]].map(([a, b]) => new THREE.Vector2(a, b)), 14, 0, Math.PI * 1.6), { k: [-0.3, 0, 0.32], renk: 0x9a5f42 });
    ek.golge(0, 0.15, 1.0, 1.0);
    kilerEngeli(ek, 1.72, 1.5);
  },
  (T, M, ek) => {
    T.yerles(KILER[0], 0, KILER[1], 0);
    cuval(T, M, 0.22, -0.12, 1, { ic: 0xf3ead6, tohum: 2 });
    kup(T, M, 0.14, 0.38, 0.85, 0xb87f5c);
    ek.golge(0.15, 0.1, 1.2, 1.3);
    kilerEngeli(ek, 1.86, 1.36);
  },
  (T, M, ek) => {
    T.yerles(KILER[0], 0, KILER[1], 0);
    cuval(T, M, 0.24, -0.32, 0.95, { ic: 0xf3ead6, tohum: 2 });
    cuval(T, M, -0.2, 0.34, 0.86, { ic: 0xc98a3a, tohum: 5, renk: 0xb89a6c });
    kup(T, M, 0.28, 0.32, 0.95, 0xb87f5c);
    for (const [x, tur] of [[0.44, "biber"], [0.28, "sogan"], [0.12, "biber"]]) dizi(T, M, x, 2.35, 0.56, 9, tur);
    ek.golge(0.1, 0.1, 1.4, 1.5);
    kilerEngeli(ek, 1.66, 1.18);
  },
  // Tel dolap (kiler), çuvallar ve kurutmalıklar
  (T, M, ek, ev) => {
    doguya(T, 1.6);
    const W = 1.0;
    const H = 1.7;
    const kapak = ev.renk;
    T.kutu(M.ahsap, W, H, 0.02, { k: [0, H / 2 + 0.08, 0.012], ...ahsapAyar(MESE) });
    for (const s of [-1, 1]) T.kutu(M.duz, 0.05, H, 0.42, { k: [s * (W / 2 - 0.025), H / 2 + 0.08, 0.21], renk: kapak });
    for (const y of [0.1, 0.62, 1.0, 1.38, H + 0.08]) T.kutu(M.ahsap, W, 0.04, 0.42, { k: [0, y, 0.21], ...ahsapAyar(MESE) });
    T.ekle(M.duz, yuvarlak(W + 0.08, 0.05, 0.48, 0.014), { k: [0, H + 0.12, 0.23], renk: kapak });
    for (const s of [-1, 1]) {
      T.ekle(M.duz, yuvarlak(W / 2 - 0.05, 0.46, 0.022, 0.008), { k: [s * (W / 4 - 0.012), 0.36, 0.425], renk: kapak });
      T.ekle(M.pirinc, new THREE.SphereGeometry(0.016, 8, 6), { k: [s * 0.05, 0.4, 0.445], renk: ALTIN });
    }
    // Kavanozlar: turşu, reçel, bal
    [[0.64, [0x8aa03c, 0xb5241c, 0x8aa03c, 0xd9822c]], [1.02, [0x7a1f3a, 0xd9a02c, 0x7a1f3a, 0xe0b84a]]].forEach(([y, renkler]) =>
      renkler.forEach((renk, i) => {
        const x = -0.33 + i * 0.22;
        T.ekle(M.duz, torna([[0, 0], [0.066, 0], [0.072, 0.02], [0.072, 0.15], [0.05, 0.18], [0, 0.18]], 16), { k: [x, y, 0.22], renk });
        T.ekle(M.bez, torna([[0.075, 0.172], [0.056, 0.2], [0, 0.206]], 16), { k: [x, y, 0.22], renk: i % 2 ? 0xf4ead2 : ev.kumas });
      })
    );
    ekmek(T, M, -0.22, 1.4, 0.22);
    comlek(T, M, 0.22, 1.4, 0.22, 0.7, 0x2f7f86);
    T.yerles(KILER[0], 0, KILER[1], 0);
    for (const [x, tur] of [[-0.3, "biber"], [-0.5, "sogan"], [-0.7, "biber"]]) dizi(T, M, x, 2.35, 0.56, 9, tur);
    cuval(T, M, -0.34, 0.36, 0.84, { ic: 0xf3ead6, tohum: 2 });
    ek.golge(0.1, 0, 1.4, 1.5);
    kilerEngeli(ek, 1.52, 1.06);
  },
];

const PERDELER = [
  (T, M) => yirtikPerde(T, M, PENCERELER[0]),
  (T, M) => perdeAs(T, M, M.bez, PENCERELER, { renk: 0xfff3dc, topla: 0.2, boyEk: -0.04 }),
  (T, M) => perdeAs(T, M, M.basma, PENCERELER, { uv: [1.6, 2.6], topla: 0.42, bag: 0xc2445a, boyEk: -0.04 }),
  (T, M, ek, ev) => perdeAs(T, M, M.bez, PENCERELER, { renk: 0xfffaf0, topla: 0.44, bag: ev.kumas, boyEk: -0.04 }),
];

export const MUTFAK = {
  pencereler: PENCERELER,
  sira: ["duvar", "zemin", "ocak", "tezgah", "raf", "masa", "kiler", "perde", "kandil"],
  isikYerleri: { ates: "ocak", lamba: "kandil" },
  baslangic: { x: 0.15, z: 1.95, yaw: 0.16, pitch: -0.12 },
  yerler: {
    oda: { bak: [-0.75, 1.75, 2.1, 0.2, 0.85, -1.5] },
    ocak: { ad: "ocak", bak: [-0.7, 1.4, 0.4, OCAK_X, 1.0, -2.2], dokun: [[OCAK_X, 1.0, -2.05], [1.6, 2.0, 0.8]], yanina: [-0.95, -1.0] },
    tezgah: { bak: [0.9, 1.4, -0.4, 2.5, 0.95, -0.8], dokun: [[2.4, 0.6, -1.0], [0.65, 1.2, 2.7]], yanina: [1.6, -0.7] },
  },
  yapicilar: (ev) => ({
    duvar: [
      (T, M, ek) => eskiDuvar(T, M, ek, YIPRANMA),
      badanali,
      (T, M, ek) => ek.boya({ duvar: ev.duvar, cizgi: ev.cizgi }),
      (T, M, ek) => {
        ek.boya({ duvar: 0xfffaf0, cizgi: ev.cizgi });
        kaplama(T, M, M.karo, 1.62, PENCERELER, { metre: 0.42, bordur: ev.renk });
      },
    ],
    zemin: [
      (T, M) => toprakZemin(T, M),
      eskiTahta,
      tasZemin,
      (T, M) => levhaZemin(T, M, M.mermer, 0.42, (i, j) => ((i + j) % 2 ? 0xd0815a : 0xfff8ec)),
    ],
    ocak: OCAKLAR,
    tezgah: TEZGAHLAR,
    raf: RAFLAR,
    masa: MASALAR,
    kiler: KILERLER,
    perde: PERDELER,
    kandil: TAVAN_ISIKLARI,
  }),
};
