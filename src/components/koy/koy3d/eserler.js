import * as THREE from "three";
import { Toplayici, sivriKemer, tohumluRastgele, yumusakAdim } from "../meydan3d/araclar";
import { agacKur } from "../meydan3d/yapilar";
import { evKur } from "./binalar";
import { ACIK_AHSAP, AHSAP, KOYU_AHSAP, ah, baca, cit, fenerDiregi, kapi, kirmaCati, kursunKubbe, pencere, sancak } from "./parcalar";
import { GENISLEME_YERLERI, araziY, dunyaya } from "./yerlesim";

// =============================================================
// 3B KÖY — genişleme bölgeleri: yeni mahalle evleri ve vakıf eserleri
// Eser kodları lib/oyun/genisleme.js ile aynıdır. Her eser kendi ölçüsünde kurulur: önü +z, tabanı y = 0
// =============================================================

const CIMEN_ACIK = new THREE.Color(0xa9d558).multiplyScalar(1.8);
const TAS = { uv: 1.7, renk: 0xffeed2 };
const duvar = (y0, y1) => (x, y) => (0.78 + 0.22 * yumusakAdim(y0, y0 + 0.8, y)) * (1 - 0.3 * yumusakAdim(y1 - 0.5, y1, y));
const tasGovde = (T, M, w, h, d, x = 0, z = 0, y = 0.2, mal = M.kesmeTas) => T.ekle(mal, new THREE.BoxGeometry(w, h, d, 1, 4, 1), { k: [x, y + h / 2, z], ...TAS, golge: duvar(y, y + h) });

function cesme(T, M) {
  T.ekle(M.kaldirim, new THREE.CylinderGeometry(3.3, 3.4, 0.2, 8), { k: [0, 0.1, 0.4], uv: 2.2, renk: 0xf2e6cf });
  tasGovde(T, M, 3.6, 3.5, 1.5, 0, -0.9);
  T.kutu(M.kesmeTas, 4, 0.28, 1.95, { k: [0, 3.82, -0.88], ...TAS });
  kirmaCati(T, M, { w: 4.7, d: 2.7, h: 0.95, y: 4.06, z: -0.88 });
  // Sivri kemerli niş, çini ayna, akan su
  const k = sivriKemer(new THREE.Shape(), 2.7, 3);
  k.holes.push(sivriKemer(new THREE.Path(), 2.1, 2.65, 0.01));
  T.ekle(M.kesmeTas, new THREE.ExtrudeGeometry(k, { depth: 0.3, bevelEnabled: false, curveSegments: 6 }), { k: [0, 0.25, -0.16], uv: 1.1, renk: 0xfff6e4 });
  T.ekle(M.cini, new THREE.ShapeGeometry(sivriKemer(new THREE.Shape(), 2.1, 2.65), 6), { k: [0, 0.25, -0.13], uv: [1.7, 1.7] });
  T.kutu(M.kesmeTas, 2.3, 0.6, 0.95, { k: [0, 0.5, 0.42], uv: 1.1, renk: 0xfff6e4 });
  T.ekle(M.su, new THREE.PlaneGeometry(2, 0.68).rotateX(-Math.PI / 2), { k: [0, 0.81, 0.44], uv: [1.2, 0.4] });
  for (const x of [-0.5, 0.5]) {
    T.boru(M.pirinc, [x, 1.4, -0.14], [x, 1.4, 0.2], 0.05, { renk: 0xe2b04a });
    T.ekle(M.akis, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 1.38, 0.2), new THREE.Vector3(x, 1.24, 0.4), new THREE.Vector3(x, 0.8, 0.42)), 6, 0.045, 5), {});
  }
  for (const s of [-1, 1]) {
    T.kutu(M.kesmeTas, 0.55, 0.5, 1.5, { k: [s * 2.6, 0.42, 0.6], uv: 1.1, renk: 0xf6e8cd });
    T.ekle(M.duz, new THREE.CylinderGeometry(0.16, 0.12, 0.3, 8), { k: [s * 1.45, 0.38, 0.95], renk: s < 0 ? 0xc88a4a : 0x7d8790 });
  }
}

function kusEvi(T, M) {
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(2.6, 2.75, 0.3, 8), { k: [0, 0.15, 0], ...TAS });
  // Ortada saray biçimli büyük kuş evi, iki yanda küçükleri
  const ev = (x, z, y, b, kubbeli) => {
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.16 * b, 0.24 * b, y, 8), { k: [x, 0.3 + y / 2, z], ...TAS });
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.95 * b, 0.3 * b, 0.4 * b, 8), { k: [x, 0.3 + y, z], ...TAS });
    const ty = 0.3 + y + 0.2 * b;
    T.kutu(M.siva, 1.35 * b, 1 * b, 1.05 * b, { k: [x, ty + 0.5 * b, z], uv: 2, renk: 0xffe9c4 });
    for (const s of [-1, 1]) {
      T.kutu(M.siva, 0.42 * b, 1.35 * b, 0.42 * b, { k: [x + s * 0.68 * b, ty + 0.67 * b, z + 0.42 * b], uv: 2, renk: 0xf6cf98 });
      T.ekle(M.kursun, new THREE.ConeGeometry(0.32 * b, 0.5 * b, 8), { k: [x + s * 0.68 * b, ty + 1.6 * b, z + 0.42 * b], renk: 0x7f929c });
    }
    for (let i = 0; i < 3; i++) for (const yy of [0.3, 0.72]) T.ekle(M.duz, new THREE.CircleGeometry(0.1 * b, 8), { k: [x + (i - 1) * 0.3 * b, ty + yy * b, z + 0.535 * b], renk: 0x3a2418 });
    T.kutu(M.ahsap, 1.7 * b, 0.07 * b, 0.35 * b, { k: [x, ty + 0.04, z + 0.68 * b], ...ah() });
    if (kubbeli) kursunKubbe(T, M, x, ty + b, z, 0.52 * b, 12);
    else kirmaCati(T, M, { w: 1.7 * b, d: 1.35 * b, h: 0.5 * b, y: ty + 1.02 * b, x, z });
  };
  ev(0, -0.3, 2.5, 1.45, true);
  ev(-1.75, 0.7, 1.9, 0.85, false);
  ev(1.75, 0.7, 2.2, 0.85, false);
  const r = tohumluRastgele(4);
  for (let i = 0; i < 12; i++) {
    const a = r() * 6.28;
    const u = 1 + r() * 2;
    const yer = i < 4 ? [(i - 1.5) * 0.55, 4.32, 0.75] : [Math.cos(a) * u, 0.42, Math.sin(a) * u + 0.6];
    T.ekle(M.duz, new THREE.SphereGeometry(0.12, 7, 5), { k: yer, o: [0.9, 0.9, 1.4], d: [0, a, 0], renk: [0xf6f2e8, 0x8d97a6, 0xc98a5a][i % 3] });
    T.ekle(M.duz, new THREE.SphereGeometry(0.07, 6, 5), { k: [yer[0] + Math.sin(a) * 0.12, yer[1] + 0.12, yer[2] + Math.cos(a) * 0.12], renk: [0xf6f2e8, 0x5d6876, 0xa86a3e][i % 3] });
  }
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.7, 0.5, 0.4, 10), { k: [0, 0.5, 1.6], ...TAS });
  T.ekle(M.su, new THREE.CircleGeometry(0.58, 14).rotateX(-Math.PI / 2), { k: [0, 0.71, 1.6] });
}

function kubbeliYapi(T, M, { w, d, h, z = 0, x = 0, kubbeler }) {
  T.kutu(M.tas, w + 0.3, 0.34, d + 0.3, { k: [x, 0.17, z], uv: 1.7 });
  tasGovde(T, M, w, h, d, x, z, 0.3);
  T.kutu(M.kesmeTas, w + 0.4, 0.24, d + 0.4, { k: [x, 0.3 + h + 0.1, z], ...TAS });
  for (const [kx, kz, r] of kubbeler) {
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(r * 1.03, r * 1.08, 0.42, 10), { k: [x + kx, 0.3 + h + 0.4, z + kz], ...TAS });
    kursunKubbe(T, M, x + kx, 0.3 + h + 0.6, z + kz, r, 14);
  }
  return 0.3 + h;
}

function imaret(T, M) {
  const y = kubbeliYapi(T, M, { w: 6, d: 3.8, h: 2.9, z: -1.1, kubbeler: [[-1.5, 0, 1.25], [1.5, 0, 1.25]] });
  kapi(T, M, { x: 0, y: 0.3, z: 0.86, w: 1.2, h: 2.1, renk: 0x7a4a2c, tasCerceve: true });
  for (const x of [-2, 2]) pencere(T, M, { x, y: 1.95, z: 0.83, w: 0.75, h: 1.05, kepenk: 0 });
  for (const s of [-1, 1]) pencere(T, M, { x: s * 3.03, y: 1.95, z: -1.1, don: (s * Math.PI) / 2, w: 0.75, h: 1.05, kepenk: 0 });
  baca(T, M, 0, y + 0.1, -2.2, 1.7);
  // Kazan kaynıyor, önünde sofra
  for (const [a, b] of [[-0.45, 0], [0.45, 0], [0, -0.45], [0, 0.45]]) T.kutu(M.tas, 0.34, 0.36, 0.34, { k: [2.1 + a, 0.2, 2.5 + b], uv: 1 });
  T.ekle(M.fener, new THREE.ConeGeometry(0.28, 0.4, 6), { k: [2.1, 0.22, 2.5], renk: 0xff9a3a });
  T.ekle(M.pirinc, new THREE.LatheGeometry([[0, 0.3], [0.4, 0.34], [0.62, 0.62], [0.6, 0.95], [0.68, 1], [0.6, 1.02]].map(([a, c]) => new THREE.Vector2(a, c)), 14), { k: [2.1, 0.1, 2.5], renk: 0xc87a3e });
  T.ekle(M.duz, new THREE.CircleGeometry(0.58, 14).rotateX(-Math.PI / 2), { k: [2.1, 1.0, 2.5], renk: 0xd9a24a });
  T.kiris(M.ahsap, [2.2, 1, 2.5], [2.75, 1.75, 2.35], 0.07, ah());
  T.kutu(M.ahsap, 2.8, 0.1, 0.85, { k: [-1.2, 0.72, 2.5], ...ah(ACIK_AHSAP) });
  for (const s of [-1, 1]) {
    T.kutu(M.ahsap, 0.12, 0.7, 0.7, { k: [-1.2 + s * 1.2, 0.35, 2.5], ...ah() });
    T.kutu(M.ahsap, 2.6, 0.09, 0.32, { k: [-1.2, 0.42, 2.5 + s * 0.78], ...ah() });
  }
  for (let i = 0; i < 4; i++) {
    T.ekle(M.duz, new THREE.CylinderGeometry(0.17, 0.1, 0.12, 9), { k: [-2.2 + i * 0.66, 0.83, 2.36 + (i % 2) * 0.28], renk: i % 2 ? 0xc88a4a : 0xf2ead8 });
    T.ekle(M.duz, new THREE.SphereGeometry(0.13, 7, 5), { k: [-1.9 + i * 0.62, 0.82, 2.62 - (i % 2) * 0.28], o: [1.3, 0.6, 1], renk: 0xd9a35a });
  }
}

function kutuphane(T, M) {
  T.kutu(M.tas, 6.2, 0.5, 5.4, { k: [0, 0.25, -0.4], uv: 1.7 });
  for (let i = 0; i < 2; i++) T.kutu(M.kesmeTas, 2.4, 0.2, 0.5, { k: [0, 0.1 + i * 0.18, 2.75 - i * 0.36], uv: 1.1 });
  // Sekizgen okuma salonu
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(2.6, 2.65, 3.2, 8, 4).rotateY(Math.PI / 8), { k: [0, 2.05, -0.6], ...TAS, golge: duvar(0.5, 3.6) });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(2.85, 2.7, 0.28, 8).rotateY(Math.PI / 8), { k: [0, 3.75, -0.6], ...TAS });
  T.ekle(M.cini, new THREE.CylinderGeometry(2.64, 2.64, 0.4, 8, 1, true).rotateY(Math.PI / 8), { k: [0, 3.3, -0.6], uv: [20, 1] });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(2.05, 2.15, 0.7, 8).rotateY(Math.PI / 8), { k: [0, 4.2, -0.6], ...TAS });
  kursunKubbe(T, M, 0, 4.5, -0.6, 2.05, 16);
  for (const i of [1, 2, 6, 7]) {
    const a = (i / 8) * Math.PI * 2;
    pencere(T, M, { x: Math.sin(a) * 2.44, y: 1.9, z: -0.6 + Math.cos(a) * 2.44, don: a, w: 0.85, h: 1.5, kepenk: 0 });
  }
  kapi(T, M, { x: 0, y: 0.5, z: 1.84, w: 1.2, h: 2.1, renk: 0x7a4a2c, tasCerceve: true });
  // Önünde rahle ve kitaplar
  for (const s of [-1, 1]) {
    T.kiris(M.ahsap, [s * 2.1 - 0.35, 0.5, 1.75], [s * 2.1 + 0.35, 1.2, 1.75], 0.09, ah(), 0.5);
    T.kiris(M.ahsap, [s * 2.1 + 0.35, 0.5, 1.75], [s * 2.1 - 0.35, 1.2, 1.75], 0.09, ah(), 0.5);
    for (const e of [-1, 1]) T.kutu(M.duz, 0.36, 0.05, 0.42, { k: [s * 2.1 + e * 0.17, 1.24, 1.75], d: [0, 0, e * 0.3], renk: 0xf8efd6 });
    fenerDiregi(T, M, s * 2.9, 2.2, 0.1);
  }
}

function degirmen(T, M, ek) {
  T.ekle(M.tas, new THREE.CylinderGeometry(1.75, 2.35, 5, 12, 4), { k: [0, 2.6, -0.4], uv: 1.8, renk: 0xfff2dc, golge: duvar(0.1, 5) });
  T.ekle(M.ahsap, new THREE.CylinderGeometry(1.95, 1.9, 0.3, 12), { k: [0, 5.2, -0.4], ...ah(KOYU_AHSAP) });
  T.ekle(M.kiremit, new THREE.ConeGeometry(2.2, 1.7, 12), { k: [0, 6.15, -0.4], uv: [6, 1.4] });
  kapi(T, M, { x: 0, y: 0.1, z: 1.82, w: 1.1, h: 2, renk: 0x6b4a33 });
  for (const a of [-1.2, 1.2, 0]) pencere(T, M, { x: Math.sin(a) * 1.95, y: 3.6, z: -0.4 + Math.cos(a) * 1.95, don: a, w: 0.55, h: 0.75, kepenk: 0 });
  T.kiris(M.ahsap, [0, 5, 0.9], [0, 5, 2.4], 0.24, ah(KOYU_AHSAP));
  // Un çuvalları, değirmen taşı
  for (const [x, z, renk] of [[-1.9, 2.2, 0xf0e2c0], [-2.4, 1.6, 0xe2cfa4], [-1.5, 2.6, 0xf6ead0]]) T.ekle(M.duz, new THREE.LatheGeometry([[0, 0], [0.36, 0], [0.42, 0.3], [0.34, 0.66], [0.24, 0.74], [0.32, 0.84], [0, 0.76]].map(([a, b]) => new THREE.Vector2(a, b)), 9), { k: [x, 0, z], renk });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.75, 0.75, 0.26, 14).rotateX(Math.PI / 2 - 0.22), { k: [2.1, 0.74, 1.7], uv: 1.1 });
  T.ekle(M.duz, new THREE.CylinderGeometry(0.14, 0.14, 0.28, 8).rotateX(Math.PI / 2 - 0.22), { k: [2.1, 0.74, 1.7], renk: 0x3a2a20 });
  // Yelkenler ayrı döner
  const Y = new Toplayici();
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    Y.kiris(M.ahsap, [0, 0, 0], [s * 3.5, c * 3.5, 0], 0.12, ah(KOYU_AHSAP));
    for (let k = 0; k < 6; k++) {
      const u = 1 + k * 0.46;
      Y.kiris(M.ahsap, [s * u, c * u, 0], [s * u + c * 0.85, c * u - s * 0.85, 0.05], 0.05, ah(AHSAP));
    }
    const bez = new THREE.Shape([[0.06, 0.95], [0.82, 0.95], [0.82, 3.35], [0.06, 3.35]].map(([a2, b2]) => new THREE.Vector2(a2, b2)));
    for (const arka of [0, 1]) {
      const b = new THREE.ShapeGeometry(bez);
      if (arka) b.rotateY(Math.PI).scale(-1, 1, 1);
      if (arka) {
        const sira = b.index.array;
        for (let q = 0; q < sira.length; q += 3) [sira[q], sira[q + 1]] = [sira[q + 1], sira[q]];
      }
      Y.ekle(M.duz, b.rotateZ(-a), { k: [0, 0, arka ? 0.02 : 0.06], renk: 0xf6ecd2 });
    }
  }
  Y.ekle(M.ahsap, new THREE.CylinderGeometry(0.28, 0.28, 0.3, 8).rotateX(Math.PI / 2), { ...ah(KOYU_AHSAP) });
  Y.bitir(g, { golgeAt: false });
  ek.donen(g, [0, 5, 2.4]);
}

function bahce(T, M, ek) {
  const r = tohumluRastgele(14);
  T.kutu(M.cimen, 7.2, 0.12, 6.6, { k: [0, 0.05, 0], uv: 2.4, renk: CIMEN_ACIK });
  const K = [[-3.6, -3.3], [3.6, -3.3], [3.6, 3.3], [-3.6, 3.3]];
  cit(T, M, K[0], K[1], { h: 0.85 });
  cit(T, M, K[1], K[2], { h: 0.85 });
  cit(T, M, K[3], K[0], { h: 0.85 });
  cit(T, M, K[2], [1, 3.3], { h: 0.85 });
  cit(T, M, [-1, 3.3], K[3], { h: 0.85 });
  const MEYVE = [0xd8301f, 0xf0982a, 0xe9c12f, 0x8a2f62];
  for (let i = 0; i < 7; i++) {
    const x = -2.4 + (i % 3) * 2.4;
    const z = -2.2 + Math.floor(i / 3) * 1.9;
    if (i === 6) continue;
    const h = 2.4 + r() * 0.4;
    T.ekle(M.kabuk, new THREE.CylinderGeometry(0.09, 0.14, 1.3, 6), { k: [x, 0.65, z], uv: 0.8, renk: 0xd9c0a4 });
    for (let k = 0; k < 3; k++) T.ekle(M.duz, new THREE.IcosahedronGeometry(0.72 - k * 0.12, 1), { k: [x + Math.cos(k * 2.2 + i) * 0.32, h * 0.62 + k * 0.34, z + Math.sin(k * 2.2 + i) * 0.32], o: [1, 0.82, 1], renk: [0x5f9a3e, 0x74ae48, 0x8cc255][k] });
    for (let k = 0; k < 12; k++) {
      const a = k * 2.4;
      const u = 0.76;
      T.ekle(M.duz, new THREE.IcosahedronGeometry(0.095, 0), { k: [x + Math.cos(a) * u, h * 0.6 + Math.sin(k * 1.7) * 0.45 + 0.2, z + Math.sin(a) * u], renk: MEYVE[i % 4] });
    }
  }
  // Arı kovanları ve sepet
  for (let i = 0; i < 3; i++) {
    const x = -2.6 + i * 0.95;
    for (let k = 0; k < 4; k++) T.ekle(M.duz, new THREE.TorusGeometry(0.3 - k * 0.07, 0.09, 5, 10).rotateX(Math.PI / 2), { k: [x, 0.62 + k * 0.15, 2.2], renk: k % 2 ? 0xd9ab58 : 0xc9963f });
    T.ekle(M.duz, new THREE.CylinderGeometry(0.28, 0.3, 0.5, 9), { k: [x, 0.7, 2.2], renk: 0xc08c3a });
    T.kutu(M.ahsap, 0.75, 0.08, 0.7, { k: [x, 0.44, 2.2], ...ah() });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.08, 0.4, 0.08, { k: [x + s * 0.28, 0.22, 2.2], ...ah(KOYU_AHSAP) });
  }
  T.ekle(M.duz, new THREE.CylinderGeometry(0.42, 0.3, 0.4, 10), { k: [2.3, 0.3, 2.2], renk: 0xc99a58 });
  for (let i = 0; i < 8; i++) T.ekle(M.duz, new THREE.IcosahedronGeometry(0.12, 0), { k: [2.3 + Math.cos(i * 1.9) * 0.22, 0.54 + (i % 2) * 0.06, 2.2 + Math.sin(i * 1.9) * 0.22], renk: MEYVE[i % 3] });
  void ek;
}

function misafirhane(T, M) {
  const eski = T.ust;
  T.ust = new THREE.Matrix4().makeTranslation(0, 0, -0.9).premultiply(eski);
  evKur(T, M, "ev3", 2);
  T.ust = eski;
  // Yan revak ve at yalağı
  for (const s of [-1, 1]) sancak(T, M, s * 3.2, 0, 2.6, { renk: s < 0 ? 0x14676f : 0xa3241f, boy: 3.4 });
  T.kutu(M.kesmeTas, 1.9, 0.6, 0.8, { k: [-2.3, 0.3, 2.6], uv: 1.1 });
  T.ekle(M.su, new THREE.PlaneGeometry(1.6, 0.52).rotateX(-Math.PI / 2), { k: [-2.3, 0.61, 2.6], uv: [1, 0.4] });
  T.kutu(M.ahsap, 1.9, 0.12, 0.6, { k: [2.1, 0.5, 2.5], ...ah(ACIK_AHSAP) });
  for (const s of [-1, 1]) T.kutu(M.ahsap, 0.12, 0.46, 0.5, { k: [2.1 + s * 0.8, 0.24, 2.5], ...ah() });
}

function sifahane(T, M) {
  kubbeliYapi(T, M, { w: 4.4, d: 3.6, h: 3.1, z: -1.4, kubbeler: [[0, 0, 1.6]] });
  for (const s of [-1, 1]) kubbeliYapi(T, M, { w: 1.9, d: 4.6, h: 2.2, x: s * 2.9, z: -0.6, kubbeler: [[0, 0.9, 0.78], [0, -1.1, 0.78]] });
  const k = sivriKemer(new THREE.Shape(), 2.3, 3.5);
  k.holes.push(sivriKemer(new THREE.Path(), 1.6, 2.7, 0.01));
  T.ekle(M.kesmeTas, new THREE.ExtrudeGeometry(k, { depth: 0.4, bevelEnabled: false, curveSegments: 5 }), { k: [0, 0.3, 0.42], uv: 1.1, renk: 0xfff6e4 });
  T.ekle(M.cini, new THREE.ShapeGeometry(sivriKemer(new THREE.Shape(), 1.6, 2.7), 5), { k: [0, 0.3, 0.44], uv: [1.6, 1.6] });
  kapi(T, M, { x: 0, y: 0.3, z: 0.5, w: 1.05, h: 1.9, renk: 0x2f7f86 });
  for (const s of [-1, 1]) pencere(T, M, { x: s * 2.9, y: 1.6, z: 1.73, w: 0.7, h: 1, kepenk: 0 });
  // Şifalı ot tarhları ve küçük havuz
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.85, 0.9, 0.4, 8), { k: [0, 0.2, 2.6], ...TAS });
  T.ekle(M.su, new THREE.CircleGeometry(0.7, 12).rotateX(-Math.PI / 2), { k: [0, 0.41, 2.6] });
  for (const s of [-1, 1]) {
    T.kutu(M.kesmeTas, 1.7, 0.26, 1.1, { k: [s * 2.2, 0.13, 2.7], uv: 1.1 });
    T.kutu(M.siva, 1.5, 0.06, 0.9, { k: [s * 2.2, 0.27, 2.7], uv: 1.6, renk: 0x7d5030 });
    for (let i = 0; i < 10; i++) T.ekle(M.duz, new THREE.IcosahedronGeometry(0.15, 0), { k: [s * 2.2 - 0.6 + (i % 5) * 0.3, 0.42, 2.48 + Math.floor(i / 5) * 0.42], o: [1, 1.2, 1], renk: [0x6fae4e, 0x9a7fd0, 0x5a9440, 0xf0d05a, 0xe88aa0][(i + (s > 0 ? 2 : 0)) % 5] });
  }
}

const YAPICILAR = { cesme, kus_evi: kusEvi, imaret, kutuphane, degirmen, bahce, misafirhane, sifahane };
/** Yürüme ızgarası için yarı ölçüler ve kaymalar */
const ESER_KUTUSU = {
  cesme: [2.1, 1.2, -0.4], kus_evi: [2.4, 1.6, 0.2], imaret: [3.2, 2.1, -1.1], kutuphane: [3.1, 2.8, -0.4], degirmen: [2.4, 2.4, -0.4],
  bahce: [3.7, 3.4, 0], misafirhane: [3.1, 2.7, -0.9], sifahane: [3.9, 2.4, -0.8],
};

/** Boş vakıf arsası: temel taşları ve tabela */
function bosParsel(T, M) {
  T.kutu(M.siva, 6.4, 0.12, 5.8, { k: [0, 0.04, 0], uv: 2.4, renk: 0xe2bb80 });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    if (!(s > 0 && Math.abs(i - 2.5) < 1)) T.kutu(M.kesmeTas, 1.02, 0.32, 0.34, { k: [-2.67 + i * 1.07, 0.14, s * 2.9], uv: 1.1, renk: i % 2 ? 0xfff2da : 0xe9dabd });
    if (i < 5) T.kutu(M.kesmeTas, 0.34, 0.32, 1.1, { k: [s * 3.2, 0.14, -2.32 + i * 1.16], uv: 1.1, renk: i % 2 ? 0xfff2da : 0xe9dabd });
  }
  T.kiris(M.ahsap, [0, 0, 0], [0, 1.8, 0], 0.14, ah(KOYU_AHSAP));
  T.kutu(M.ahsap, 1.7, 0.95, 0.12, { k: [0, 1.7, 0.08], ...ah(ACIK_AHSAP) });
  // Tabelada kubbeli yapı çizimi
  T.ekle(M.duz, new THREE.CircleGeometry(0.24, 10, 0, Math.PI), { k: [0, 1.76, 0.15], renk: 0x14676f });
  T.kutu(M.duz, 0.62, 0.26, 0.02, { k: [0, 1.62, 0.15], renk: 0x14676f });
  T.kutu(M.duz, 0.14, 0.2, 0.03, { k: [0, 1.6, 0.16], renk: 0xf2d9a0 });
  for (let i = 0; i < 5; i++) T.kutu(M.kesmeTas, 0.6, 0.34, 0.4, { k: [1.9 + (i % 2) * 0.1, 0.24 + Math.floor(i / 2) * 0.34, -1.6 + (i % 2) * 0.5], uv: 0.9 });
}

const evAyari = (ad, i) => ({ id: ["ev1", "ev2", "ev4", "ev5", "ev3"][(ad.length + i * 2) % 5], kat: (i + ad.length) % 2 ? 1 : 2 });

/** Açılan bölgeyi kurar */
export function bolgeKur({ T, M, yapraklar, ad, eserler, miktar, engeller, donen }) {
  const b = GENISLEME_YERLERI[ad];
  b.parseller.forEach((p, i) => {
    T.yerles(p.x, b.y, p.z, p.don);
    const eser = YAPICILAR[eserler[i]];
    if (!eser) bosParsel(T, M);
    else {
      if (eserler[i] !== "bahce") T.kutu(M.cimen, 7.4, 0.1, 6.6, { k: [0, 0.03, 0], uv: 2.4, renk: CIMEN_ACIK });
      const ust = T.ust;
      eser(T, M, {
        donen(g, yer) {
          g.applyMatrix4(new THREE.Matrix4().makeTranslation(...yer).premultiply(ust));
          donen?.(g);
        },
      });
      T.ust = null;
    }
  });
  b.evler.forEach((e, i) => {
    T.yerles(e.x, b.y + 0.02, e.z, e.don, 0.94);
    const { id, kat } = evAyari(ad, i);
    evKur(T, M, id, kat);
  });
  T.ust = null;
  // Mahalle ağaçları ve fenerleri
  const r = tohumluRastgele(ad.length * 7);
  for (let i = 0, k = 0; i < 60 && k < 5; i++) {
    const a = r() * 6.28;
    const u = b.r * (0.72 + r() * 0.4);
    const x = b.x + Math.cos(a) * u;
    const z = b.z + Math.sin(a) * u;
    if ([...b.parseller, ...b.evler].some((p) => Math.hypot(p.x - x, p.z - z) < 5.4)) continue;
    if (b.yol.some(([yx, yz]) => Math.hypot(yx - x, yz - z) < 3.2)) continue;
    agacKur(T, M, yapraklar, x, Math.max(0, araziY(x, z)), z, 3.8 + r() * 1.4, 200 + i, Math.round(26 * miktar.yaprak + 8));
    T.ust = null;
    engeller.push([x, z, 0.45]);
    k++;
  }
  fenerDiregi(T, M, b.x + 1.2, b.z + 0.6, b.y);
  engeller.push([b.x + 1.2, b.z + 0.6, 0.3]);
}

/** Bölgedeki yapıların yürüme engelleri */
export function bolgeKutulari(ad, eserler) {
  const b = GENISLEME_YERLERI[ad];
  const liste = b.evler.map((e) => ({ x: e.x, z: e.z, don: e.don, yari: [2.8, 2.5] }));
  b.parseller.forEach((p, i) => {
    const k = ESER_KUTUSU[eserler[i]];
    if (!k) return void liste.push({ x: p.x, z: p.z, don: p.don, yari: [1, 0.3] });
    const [x, z] = dunyaya(0, k[2], p, p.don);
    liste.push({ x, z, don: p.don, yari: [k[0], k[1]] });
  });
  return liste;
}
