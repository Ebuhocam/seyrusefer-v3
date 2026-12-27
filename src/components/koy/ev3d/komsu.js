import * as THREE from "three";
import { tohumluRastgele } from "../meydan3d/araclar";
import { ahsapAyar, CEVIZ, KOYU_CEVIZ, MESE, minder, torna, yuvarlak } from "./esyalar";
import { BANYO } from "./komsuBanyo";
import { cuval, DIS_KAPI, doguya, IC_KAPI, KODA } from "./komsuOrtak";
import { MUTFAK } from "./komsuMutfak";
import { YATAK_ODASI } from "./komsuYatak";

// =============================================================
// Komşu evleri — oda tanımları (oda.js ve EvOdasi3D.js bu tanımdan kurar)
// Her evin kendi renkleri ve ev sahibinin işini anlatan bir köşesi (imza) vardır.
// Odadaki bütün parçalar aynı seviyededir: sabitler.js → KOMSU_ODALARI ile aynı sıra.
// =============================================================

const IMZA_Z = 1.2;
const imzayaYerles = (T) => doguya(T, IMZA_Z);
const imzaEngeli = (ek, w = 1.2, d = 0.8) => {
  ek.golge(0, d / 2, w + 0.4, d + 0.5);
  ek.engel(KODA.x - d, IMZA_Z - w / 2, KODA.x, IMZA_Z + w / 2);
};

/** Hasan Amca: harman köşesi — buğday çuvalları, demet, orak */
function harman(T, M, ek) {
  imzayaYerles(T);
  cuval(T, M, -0.32, 0.3, 1.02, { ic: 0xd9a848, tohum: 2 });
  cuval(T, M, 0.2, 0.26, 0.9, { ic: 0xe0b65a, tohum: 6, renk: 0xb89a6c });
  // Başak demeti
  const r = tohumluRastgele(12);
  for (let i = 0; i < 44; i++) {
    const a = r() * Math.PI * 2;
    const u = Math.sqrt(r());
    const alt = [0.5 + Math.cos(a) * u * 0.11, 0, 0.42 + Math.sin(a) * u * 0.11];
    const bel = [0.5 + Math.cos(a) * u * 0.06, 0.42, 0.4 + Math.sin(a) * u * 0.06];
    const h = 0.84 + r() * 0.12;
    const ust = [0.5 + Math.cos(a) * u * 0.21, h, 0.38 + Math.sin(a) * u * 0.18];
    T.boru(M.duz, alt, bel, 0.0045, { renk: 0xd0a850 }, 4);
    T.boru(M.duz, bel, ust, 0.004, { renk: 0xd9b45c }, 4);
    T.ekle(M.duz, new THREE.SphereGeometry(0.013, 6, 5).scale(1, 3.4, 1), { k: [ust[0], h + 0.03, ust[2]], d: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3], renk: 0xe3b750 });
  }
  T.ekle(M.kumas, new THREE.TorusGeometry(0.07, 0.014, 6, 18).rotateX(Math.PI / 2), { k: [0.5, 0.42, 0.4], renk: 0x8b2430 });
  // Duvarda orak ve yaba
  T.ekle(M.demir, new THREE.TorusGeometry(0.19, 0.012, 5, 26, Math.PI * 1.15).scale(1, 1, 0.5), { k: [-0.28, 1.58, 0.04], d: [0, 0, 0.5], renk: 0xc2c6c8 });
  T.boru(M.ahsap, [-0.115, 1.675, 0.04], [-0.03, 1.52, 0.04], 0.018, { uv: 0.4, renk: MESE }, 8);
  T.boru(M.ahsap, [0.32, 1.08, 0.05], [0.32, 2.0, 0.05], 0.016, { uv: 0.6, renk: MESE }, 8);
  for (const s of [-0.1, -0.033, 0.033, 0.1]) T.boru(M.ahsap, [0.32 + s * 0.3, 1.98, 0.05], [0.32 + s, 2.24, 0.07], 0.009, { uv: 0.4, renk: MESE }, 6);
  imzaEngeli(ek, 1.3, 0.66);
}

/** Ayşe Teyze: dokuma tezgâhı — yarısı dokunmuş kilim, yün yumakları */
function dokuma(T, M, ek) {
  imzayaYerles(T);
  const c = ahsapAyar(CEVIZ);
  for (const s of [-1, 1]) {
    T.kutu(M.ahsap, 0.08, 1.78, 0.09, { k: [s * 0.58, 0.89, 0.22], ...c });
    T.kutu(M.ahsap, 0.09, 0.08, 0.56, { k: [s * 0.58, 0.04, 0.28], ...ahsapAyar(KOYU_CEVIZ) });
  }
  for (const [y, k] of [[1.68, 0.1], [0.34, 0.1], [1.06, 0.045]]) T.kutu(M.ahsap, 1.24, k, 0.08, { k: [0, y, y === 1.06 ? 0.3 : 0.22], ...c });
  for (let i = 0; i < 46; i++) T.kutu(M.duz, 0.005, 1.26, 0.005, { k: [-0.45 + i * 0.02, 1.0, 0.27], renk: 0xf3e9d0 });
  T.ekle(M.kilim, new THREE.PlaneGeometry(0.94, 0.5), { k: [0, 0.63, 0.278], uv: [1, 0.62] });
  T.kutu(M.kumas, 0.94, 0.02, 0.012, { k: [0, 0.89, 0.28], renk: 0xd39a3a });
  T.boru(M.ahsap, [-0.12, 0.93, 0.31], [0.16, 0.95, 0.31], 0.014, { uv: 0.3, renk: MESE }, 8);
  // Yumak sepeti ve oturma minderi
  T.ekle(M.hasir, torna([[0, 0], [0.16, 0], [0.2, 0.15], [0.185, 0.15], [0, 0.03]], 22), { k: [0.36, 0, 0.66], uv: [4, 1], renk: 0xe0be88 });
  [[0.3, 0.62, 0x8b2430], [0.42, 0.62, 0x1d3a63], [0.36, 0.73, 0xd39a3a], [0.36, 0.64, 0xecdcb8]].forEach(([x, z, renk], i) => T.ekle(M.kumas, new THREE.SphereGeometry(0.068, 14, 10), { k: [x, 0.16 + (i === 3 ? 0.07 : 0), z], renk }));
  minder(T, M, -0.24, 0.01, 0.76, 0.46, 0.42, 0.11, 0x8b2430);
  imzaEngeli(ek, 1.3, 0.98);
}

/** Demirci Ali: örs, çekiç, nal ve maşa takımı */
function demirci(T, M, ek) {
  imzayaYerles(T);
  T.ekle(M.ahsap, new THREE.CylinderGeometry(0.23, 0.26, 0.46, 20), { k: [0, 0.23, 0.42], uv: 0.7, renk: 0x8a6a50 });
  for (const y of [0.1, 0.38]) T.ekle(M.demir, new THREE.TorusGeometry(0.25 - y * 0.05, 0.012, 5, 28).rotateX(Math.PI / 2), { k: [0, y, 0.42], renk: 0x4a4643 });
  // Örs
  const celik = 0x767b80;
  T.ekle(M.demir, yuvarlak(0.3, 0.06, 0.22, 0.014), { k: [0, 0.49, 0.42], renk: celik });
  T.ekle(M.demir, yuvarlak(0.14, 0.12, 0.13, 0.02), { k: [0, 0.57, 0.42], renk: celik });
  T.ekle(M.demir, yuvarlak(0.36, 0.1, 0.16, 0.012), { k: [0.02, 0.67, 0.42], renk: 0x8d9296 });
  T.ekle(M.demir, new THREE.ConeGeometry(0.066, 0.26, 16).rotateZ(Math.PI / 2), { k: [-0.28, 0.685, 0.42], renk: 0x8d9296 });
  // Çekiç ve kızgın demir
  T.boru(M.ahsap, [0.0, 0.745, 0.5], [0.3, 0.745, 0.34], 0.013, { uv: 0.3, renk: MESE }, 8);
  T.ekle(M.demir, yuvarlak(0.06, 0.055, 0.13, 0.01), { k: [0.01, 0.75, 0.495], d: [0, -0.48, 0], renk: 0x55595d });
  T.boru(M.koz, [-0.12, 0.73, 0.36], [0.1, 0.73, 0.38], 0.011, { renk: 0xff6a20 }, 8);
  // Duvarda takım tahtası: nallar, maşa, çekiçler
  T.kutu(M.ahsap, 1.1, 0.66, 0.03, { k: [0, 1.62, 0.015], ...ahsapAyar(CEVIZ) });
  for (const x of [-0.38, -0.12]) T.ekle(M.demir, new THREE.TorusGeometry(0.075, 0.016, 6, 20, Math.PI * 1.4).rotateZ(-Math.PI * 0.2 + Math.PI), { k: [x, 1.76, 0.045], renk: 0x8a8f94 });
  for (const s of [-1, 1]) T.boru(M.demir, [0.18 + s * 0.05, 1.36, 0.045], [0.18 - s * 0.03, 1.84, 0.045], 0.009, { renk: 0x6b6f73 }, 6);
  T.boru(M.ahsap, [0.42, 1.38, 0.045], [0.42, 1.76, 0.045], 0.013, { uv: 0.3, renk: MESE }, 8);
  T.ekle(M.demir, yuvarlak(0.13, 0.06, 0.05, 0.01), { k: [0.42, 1.78, 0.05], renk: 0x55595d });
  T.ekle(M.demir, new THREE.TorusGeometry(0.06, 0.012, 6, 18, Math.PI * 1.4).rotateZ(-Math.PI * 0.2 + Math.PI), { k: [-0.25, 1.48, 0.045], renk: 0x7a7f84 });
  imzaEngeli(ek, 0.8, 0.76);
}

/** Fatma Nine: çıkrık — tekerleği ağır ağır döner */
function cikrik(T, M, ek) {
  imzayaYerles(T);
  const c = ahsapAyar(CEVIZ);
  T.ekle(M.ahsap, yuvarlak(1.0, 0.05, 0.22, 0.012), { k: [0, 0.3, 0.42], ...c });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.boru(M.ahsap, [sx * 0.4, 0.28, 0.42 + sz * 0.07], [sx * 0.46, 0, 0.42 + sz * 0.14], 0.02, { uv: 0.4, renk: KOYU_CEVIZ }, 8);
  for (const s of [-1, 1]) T.kutu(M.ahsap, 0.05, 0.54, 0.035, { k: [0.18, 0.58, 0.42 + s * 0.075], ...ahsapAyar(KOYU_CEVIZ) });
  // İğ ve iplik
  T.kutu(M.ahsap, 0.04, 0.22, 0.05, { k: [-0.38, 0.43, 0.42], ...ahsapAyar(KOYU_CEVIZ) });
  T.boru(M.demir, [-0.38, 0.52, 0.32], [-0.38, 0.52, 0.56], 0.006, { renk: 0x6b6f73 }, 6);
  T.ekle(M.kumas, new THREE.SphereGeometry(0.045, 12, 9).scale(1, 1, 1.6), { k: [-0.38, 0.52, 0.47], renk: 0xf6efe0 });
  T.boru(M.duz, [-0.38, 0.55, 0.45], [0.1, 1.14, 0.42], 0.0025, { renk: 0xf3e9d0 }, 4);
  // Tekerlek (ayrı durur, döner)
  const G = new THREE.Group();
  const K = new ek.Toplayici();
  K.ekle(M.ahsap, new THREE.TorusGeometry(0.36, 0.022, 8, 40), { uv: 0.5, renk: MESE });
  K.ekle(M.ahsap, new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16).rotateX(Math.PI / 2), { renk: KOYU_CEVIZ });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    K.boru(M.ahsap, [Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0], [Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0], 0.011, { uv: 0.4, renk: CEVIZ }, 7);
  }
  K.boru(M.ahsap, [0.09, 0, 0.05], [0.09, 0, 0.12], 0.01, { uv: 0.3, renk: KOYU_CEVIZ }, 7);
  K.bitir(G);
  // Yerel (0.18, 0.76, 0.42) noktası: doğu duvarına dönük ekseni dünyaya çevrilir
  G.position.set(KODA.x - 0.42, 0.78, IMZA_Z + 0.18);
  G.rotation.y = -Math.PI / 2;
  ek.grup.add(G);
  G.traverse((o) => (o.matrixAutoUpdate = true));
  ek.canli((t) => (G.rotation.z = -t * 0.55));
  // Yün sepeti, yumaklar, minder
  T.ekle(M.hasir, torna([[0, 0], [0.17, 0], [0.22, 0.17], [0.2, 0.17], [0, 0.03]], 22), { k: [-0.4, 0, 0.84], uv: [4, 1], renk: 0xe0be88 });
  const r = tohumluRastgele(3);
  for (let i = 0; i < 12; i++) T.ekle(M.kumas, new THREE.SphereGeometry(0.06 + r() * 0.025, 10, 8), { k: [-0.4 + (r() - 0.5) * 0.2, 0.17 + r() * 0.07, 0.84 + (r() - 0.5) * 0.2], renk: 0xf8f2e4 });
  T.ekle(M.kumas, new THREE.SphereGeometry(0.06, 14, 10), { k: [-0.08, 0.06, 0.78], renk: 0xf07a9a });
  T.ekle(M.kumas, new THREE.SphereGeometry(0.052, 14, 10), { k: [0.03, 0.052, 0.86], renk: 0x1f6a45 });
  minder(T, M, 0.36, 0.01, 0.82, 0.44, 0.4, 0.12, 0x1f6a45);
  imzaEngeli(ek, 1.2, 1.02);
}

/** Çoban Yusuf: kepenek, asa, çan ve samanda uyuyan kuzu */
function coban(T, M, ek) {
  imzayaYerles(T);
  // Kepenek askıda
  T.boru(M.ahsap, [-0.36, 0, 0.24], [-0.36, 1.34, 0.24], 0.024, { uv: 0.5, renk: CEVIZ }, 8);
  for (const d of [0, Math.PI / 2]) T.ekle(M.ahsap, new THREE.BoxGeometry(0.42, 0.045, 0.05).rotateY(d), { k: [-0.36, 0.024, 0.24], uv: 0.5, renk: CEVIZ });
  const etek = [[0.36, 0.2], [0.35, 0.3], [0.32, 0.6], [0.285, 0.9], [0.262, 1.1], [0.25, 1.2], [0.2, 1.3], [0.1, 1.37], [0.07, 1.4]];
  const yaricap = (y) => {
    const i = Math.max(1, etek.findIndex((n) => n[1] >= y));
    const [[r0, y0], [r1, y1]] = [etek[i - 1], etek[i]];
    return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  };
  const kece = (profil, renk) => {
    const g = torna(profil, 36);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const kat = 0.045 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 9) * (1 - p.getY(i) / 1.5);
      p.setX(i, p.getX(i) * (1 + kat));
      p.setZ(i, p.getZ(i) * (0.66 + kat));
    }
    g.computeVertexNormals();
    T.ekle(M.bez, g, { k: [-0.36, 0, 0.24], renk });
  };
  kece(etek, 0xeee4cd);
  for (const [y0, y1, renk] of [[0.24, 0.29, 0xa5432b], [0.31, 0.33, 0x2f6f7a], [1.06, 1.1, 0xa5432b], [1.12, 1.135, 0x2f6f7a]]) kece([[yaricap(y0) + 0.004, y0], [yaricap(y1) + 0.004, y1]], renk);
  // Önü, omuz nakışları ve başlık
  T.boru(M.duz, [-0.36, 0.22, 0.485], [-0.36, 1.2, 0.41], 0.005, { renk: 0x6a5442 }, 5);
  for (const s of [-1, 1]) for (const [y, b] of [[0.98, 1], [0.86, 0.7]]) T.ekle(M.duz, new THREE.CircleGeometry(0.035 * b, 4), { k: [-0.36 + s * 0.11, y, 0.424 + (0.98 - y) * 0.09], d: [-0.09, s * 0.3, 0], renk: b === 1 ? 0xa5432b : 0x2f6f7a });
  T.ekle(M.bez, new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(1, 1.25, 0.9), { k: [-0.36, 1.4, 0.2], renk: 0xe4d8be });
  // Asa ve heybe, çan
  const asa = new THREE.CatmullRomCurve3([[0.06, 0, 0.12], [0.05, 0.9, 0.08], [0.05, 1.42, 0.06], [0.1, 1.56, 0.06], [0.19, 1.52, 0.06], [0.18, 1.42, 0.06]].map((n) => new THREE.Vector3(...n)));
  T.ekle(M.ahsap, new THREE.TubeGeometry(asa, 26, 0.016, 8), { renk: 0x9a6d4a });
  T.kutu(M.ahsap, 0.5, 0.08, 0.03, { k: [0.42, 1.66, 0.015], ...ahsapAyar(CEVIZ) });
  T.boru(M.ahsap, [0.32, 1.66, 0.02], [0.32, 1.69, 0.1], 0.011, { uv: 0.4, renk: CEVIZ }, 8);
  T.boru(M.ahsap, [0.56, 1.66, 0.02], [0.56, 1.69, 0.1], 0.011, { uv: 0.4, renk: CEVIZ }, 8);
  T.ekle(M.duvarKilimi, new THREE.PlaneGeometry(0.28, 0.32), { k: [0.32, 1.4, 0.06], uv: [0.5, 0.9] });
  T.boru(M.kumas, [0.56, 1.68, 0.09], [0.56, 1.56, 0.09], 0.006, { renk: 0x7d2320 }, 5);
  T.ekle(M.pirinc, torna([[0.05, 0], [0.045, 0.06], [0.025, 0.09], [0, 0.095]], 14), { k: [0.56, 1.46, 0.09], renk: 0xe0b04a });
  // Saman yatak
  const r = tohumluRastgele(9);
  T.ekle(M.hasir, new THREE.CylinderGeometry(0.38, 0.42, 0.06, 26), { k: [0.3, 0.03, 0.58], uv: [6, 1], renk: 0xe0c078 });
  for (let i = 0; i < 60; i++) {
    const a = r() * Math.PI * 2;
    const u = 0.1 + r() * 0.36;
    T.kutu(M.duz, 0.12 + r() * 0.1, 0.006, 0.007, { k: [0.3 + Math.cos(a) * u, 0.066 + r() * 0.014, 0.58 + Math.sin(a) * u], d: [0, r() * 3, (r() - 0.5) * 0.3], renk: r() < 0.5 ? 0xe3c070 : 0xc9a24e });
  }
  // Kuzu
  const G = new THREE.Group();
  const K = new ek.Toplayici();
  const yun = [0xfbf6ea, 0xf3ecdc, 0xfffaf0];
  for (let i = 0; i < 74; i++) {
    const y = 1 - ((i + 0.5) / 74) * 1.7;
    const a = i * 2.39996;
    const q = Math.sqrt(1 - Math.min(1, y * y));
    K.ekle(M.kumas, new THREE.IcosahedronGeometry(0.044 + r() * 0.012, 1), { k: [Math.cos(a) * q * 0.2, 0.13 + y * 0.095, Math.sin(a) * q * 0.125], renk: yun[i % 3] });
  }
  K.ekle(M.kumas, new THREE.SphereGeometry(0.19, 14, 10).scale(1, 0.55, 0.62), { k: [0, 0.12, 0], renk: 0xf3ecdc });
  const yuz = 0xead3b8;
  K.ekle(M.kumas, new THREE.SphereGeometry(0.062, 16, 12).scale(1.25, 0.92, 0.9), { k: [-0.26, 0.15, 0.07], d: [0, 0.5, 0.35], renk: yuz });
  for (let i = 0; i < 7; i++) K.ekle(M.kumas, new THREE.IcosahedronGeometry(0.028, 1), { k: [-0.215 + (r() - 0.5) * 0.05, 0.205 + r() * 0.012, 0.055 + (r() - 0.5) * 0.06], renk: 0xfffaf0 });
  for (const s of [-1, 1]) {
    K.ekle(M.kumas, new THREE.SphereGeometry(0.03, 10, 8).scale(1.5, 0.45, 0.8), { k: [-0.225 + s * 0.01, 0.17, 0.06 + s * 0.075], d: [s * 0.5, s * 0.9, 0], renk: 0xe0b9a0 });
    K.ekle(M.duz, new THREE.TorusGeometry(0.012, 0.003, 5, 10, Math.PI).rotateZ(Math.PI), { k: [-0.292, 0.158, 0.085 + s * 0.042], d: [0, -1.0 + s * 0.55, 0], renk: 0x3a2417 });
    K.ekle(M.kumas, new THREE.CapsuleGeometry(0.02, 0.1, 4, 8).rotateZ(Math.PI / 2), { k: [-0.16, 0.022, 0.03 + s * 0.08], renk: yuz });
  }
  K.ekle(M.duz, new THREE.SphereGeometry(0.011, 8, 6).scale(1, 0.7, 1.2), { k: [-0.333, 0.128, 0.108], renk: 0xc77f72 });
  K.bitir(G);
  G.position.set(KODA.x - 0.58, 0.05, IMZA_Z + 0.3);
  G.rotation.y = 0.35;
  G.traverse((o) => (o.matrixAutoUpdate = true));
  ek.grup.add(G);
  ek.canli((t) => {
    const n = Math.sin(t * 1.5);
    G.scale.set(1.1 * (1 + n * 0.006), 1.1 * (1 + n * 0.022), 1.1 * (1 + n * 0.006));
  });
  imzaEngeli(ek, 1.34, 1.02);
}

/**
 * Evlerin görünüşü. duvar/cizgi: 2. ve 3. seviyede duvar · renk: kapak, çini kenarı ·
 * kumas/islem/ikinci: yorgan, minder, perde · kilim (2. seviye), hali (3. seviye)
 */
const EVLER = {
  ev1: { duvar: 0xfbe9bd, cizgi: 0xb8782c, renk: 0x5e7a48, kumas: 0xb06a24, islem: 0xf3dc9a, ikinci: 0x5e7a48, kilim: "kilim", hali: "usak", imza: harman, soz: "🌾 Hasan Amca'nın harman köşesi: bu yılın buğdayı çuvallarda, tohumluğu ayrılmış." },
  ev2: { duvar: 0xf6d9c4, cizgi: 0x9a3a34, renk: 0x8b3a3a, kumas: 0x8b2430, islem: 0xe2b866, ikinci: 0x1d3a63, kilim: "duvarKilimi", hali: "selcuklu", imza: dokuma, soz: "🧶 Ayşe Teyze'nin dokuma tezgâhı: kilimin yarısı bitmiş, ilmek ilmek ilerliyor." },
  ev3: { duvar: 0xd3e0ea, cizgi: 0x2b557f, renk: 0x24567f, kumas: 0x24507c, islem: 0xe2b866, ikinci: 0xa5432b, kilim: "kilim", hali: "selcuklu", imza: demirci, soz: "⚒️ Demirci Ali'nin örsü: köyün orağı, nalı, kapı menteşesi burada dövülür." },
  ev4: { duvar: 0xe0ecd0, cizgi: 0x3f7a4a, renk: 0x2f6f52, kumas: 0x1f6a45, islem: 0xf3dc9a, ikinci: 0xc2566e, kilim: "duvarKilimi", hali: "usak", imza: cikrik, soz: "🧶 Fatma Nine'nin çıkrığı: yünü eğirir, kışa torunlarına çorap örer." },
  ev5: { duvar: 0xcfe6e4, cizgi: 0x1f6f76, renk: 0x176a74, kumas: 0x176a74, islem: 0xf0d9a0, ikinci: 0xb8433a, kilim: "kilim", hali: "selcuklu", imza: coban, soz: "🐑 Çoban Yusuf'un köşesi: kepeneği, asası ve üşümesin diye içeri aldığı minik kuzu." },
};

const ODALAR = { yatak: YATAK_ODASI, mutfak: MUTFAK, banyo: BANYO };

export const komsuSozu = (evId) => EVLER[evId]?.soz;

/** Bir komşu odasının 3B tanımı; giris: açılırken görünen yazı */
export function komsuOdasi(evId, odaKod, giris) {
  const ev = EVLER[evId] ?? EVLER.ev1;
  const o = ODALAR[odaKod];
  const yapicilar = Object.fromEntries(Object.entries(o.yapicilar(ev)).map(([yer, liste]) => [yer, liste.map((fn) => (T, M, ek) => fn(T, M, ek, ev))]));
  const imzali = o.sira.includes("imza");
  if (imzali) yapicilar.imza = [ev.imza];
  return {
    kod: `${evId}_${odaKod}`,
    giris,
    oda: KODA,
    pencereler: o.pencereler,
    kapilar: [DIS_KAPI, IC_KAPI],
    sira: o.sira,
    duragan: ["duvar", "zemin", "imza"],
    isikYerleri: o.isikYerleri,
    ortamNoktasi: [0.1, 1.35, 0.6],
    baslangic: o.baslangic,
    yerler: {
      ...o.yerler,
      kandil: { asili: true, dokun: [[0, 2.15, 0.15], [0.01, 0.01, 0.01]] },
      ...(o.yerler.raf ? {} : { raf: { asili: true, dokun: [[-2.6, 1.6, -0.25], [0.01, 0.01, 0.01]] } }),
      kapi: { bak: [-1.2, 1.45, 1.2, -KODA.x, 1.2, IC_KAPI.m], dokun: [[-KODA.x + 0.05, 1.0, IC_KAPI.m], [0.2, 2.0, 0.95]], yanina: [-2.05, IC_KAPI.m], etiket: [-KODA.x + 0.1, 1.42, IC_KAPI.m] },
      ...(imzali ? { imza: { bak: [1.0, 1.4, 1.0, 2.5, 0.8, IMZA_Z], dokun: [[2.25, 0.8, IMZA_Z], [0.9, 1.6, 1.3]], yanina: [1.35, IMZA_Z] } } : {}),
    },
    yapicilar,
  };
}
