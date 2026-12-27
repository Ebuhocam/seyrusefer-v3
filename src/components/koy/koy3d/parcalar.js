import * as THREE from "three";
import { kirmaCatiGeo, sivriKemer, yumusakAdim } from "../meydan3d/araclar";

// =============================================================
// 3B KÖY — ortak yapı parçaları (pencere, çatı, çit, kaya, sancak…)
// Köy yukarıdan görülür: parça sayısı az, biçim ve renk belirgin tutulur.
// =============================================================

export const AHSAP = 0xa9805c;
export const KOYU_AHSAP = 0x7a5538;
export const ACIK_AHSAP = 0xc9a276;
const TAS_ACIK = 0xfff0d6;

export const ah = (renk = AHSAP) => ({ uv: 1.2, damar: true, renk });

/** Işığı yanan, kepenkli pencere. don: duvarın yönü */
export function pencere(T, M, { x, y, z, don = 0, w = 0.72, h = 0.95, kepenk = 0x8a5a3a, isik = 0xf2b75c, saksi = 0 }) {
  const c = Math.cos(don);
  const s = Math.sin(don);
  const yer = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c];
  const d = [0, don, 0];
  T.kutu(M.cam, w, h, 0.06, { k: yer(0, 0, 0), d, renk: isik });
  T.kutu(M.ahsap, w + 0.26, 0.11, 0.16, { k: yer(0, h / 2 + 0.05, 0.03), d, ...ah(KOYU_AHSAP) });
  T.kutu(M.ahsap, w + 0.3, 0.1, 0.22, { k: yer(0, -h / 2 - 0.04, 0.05), d, ...ah(KOYU_AHSAP) });
  for (const k of [-1, 1]) T.kutu(M.ahsap, 0.1, h, 0.14, { k: yer(k * (w / 2 + 0.02), 0, 0.03), d, ...ah(KOYU_AHSAP) });
  T.kutu(M.ahsap, 0.06, h, 0.09, { k: yer(0, 0, 0.02), d, ...ah(KOYU_AHSAP) });
  T.kutu(M.ahsap, w, 0.06, 0.09, { k: yer(0, h * 0.12, 0.02), d, ...ah(KOYU_AHSAP) });
  if (kepenk) for (const k of [-1, 1]) T.kutu(M.ahsap, w * 0.46, h + 0.04, 0.06, { k: yer(k * (w * 0.74 + 0.06), 0, 0.06), d, ...ah(kepenk) });
  if (saksi) {
    T.kutu(M.duz, w * 0.95, 0.17, 0.2, { k: yer(0, -h / 2 + 0.06, 0.2), d, renk: 0xa8522e });
    for (let i = 0; i < 4; i++) T.ekle(M.duz, new THREE.IcosahedronGeometry(0.11, 0), { k: yer((i - 1.5) * w * 0.24, -h / 2 + 0.22, 0.2), renk: i % 2 ? saksi : 0x5a8c3a });
  }
}

/** Kırma (dört yüzlü) kiremit çatı */
export function kirmaCati(T, M, { w, d, h, y, x = 0, z = 0, renk = 0xffffff }) {
  const { geo, kose: n } = kirmaCatiGeo(w, d, h, 1.6);
  T.ekle(M.kiremit, geo, { k: [x, y, z], renk, golge: (px, py) => 0.86 + 0.16 * yumusakAdim(y, y + h, py) });
  const k = (p) => [p[0] + x, p[1] + y + 0.03, p[2] + z];
  T.boru(M.duz, k(n.M1), k(n.M2), 0.12, { renk: 0xb2603a }, 5);
  for (const [a, b] of [[n.A, n.M1], [n.D, n.M1], [n.B, n.M2], [n.C, n.M2]]) T.boru(M.duz, k(a), k(b), 0.1, { renk: 0xa85733 }, 5);
  T.kutu(M.ahsap, w - 0.05, 0.14, d - 0.05, { k: [x, y - 0.06, z], ...ah(KOYU_AHSAP), golge: () => 0.8 });
}

/** Beşik çatı: sırt z yönünde uzanır, üçgen alnı öne (+z) bakar */
export function besikCati(T, M, { w, d, h, y, x = 0, z = 0, renk = 0xffffff, alin = 0xffffff, alinMalzeme = M.ahsap }) {
  const boy = Math.hypot(w / 2, h);
  const a = Math.atan2(h, w / 2);
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(d, 0.1, boy + 0.06);
    T.ekle(M.kiremit, g, { uv: 1.6, k: [x + (s * w) / 4, y + h / 2, z], d: [a, (s * Math.PI) / 2, 0], renk });
  }
  T.boru(M.duz, [x, y + h + 0.08, z - d / 2], [x, y + h + 0.08, z + d / 2], 0.12, { renk: 0xb2603a }, 5);
  // Üçgen alın ve pervazları
  const u = new THREE.Shape();
  u.moveTo(-w / 2 + 0.25, 0);
  u.lineTo(w / 2 - 0.25, 0);
  u.lineTo(0, h - 0.12);
  u.closePath();
  T.ekle(alinMalzeme, new THREE.ShapeGeometry(u), { k: [x, y, z + d / 2 - 0.3], uv: 1.2, damar: true, renk: alin });
  for (const s of [-1, 1]) T.kiris(M.ahsap, [x + (s * w) / 2, y - 0.02, z + d / 2 - 0.02], [x, y + h - 0.02, z + d / 2 - 0.02], 0.14, ah(KOYU_AHSAP));
}

export function baca(T, M, x, y, z, h = 1.2) {
  T.kutu(M.tas, 0.56, h, 0.56, { k: [x, y + h / 2, z], uv: 1.4, renk: 0xf0dcc0 });
  T.kutu(M.kesmeTas, 0.74, 0.12, 0.74, { k: [x, y + h + 0.05, z], uv: 1.1 });
  T.ekle(M.kiremit, new THREE.ConeGeometry(0.52, 0.26, 4).rotateY(Math.PI / 4), { k: [x, y + h + 0.34, z] });
  for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) T.kutu(M.duz, 0.1, 0.16, 0.1, { k: [x + a, y + h + 0.17, z + b], renk: 0xc9b79a });
}

/** Sivri kemerli ahşap kapı; tasCerceve: kesme taş kemer */
export function kapi(T, M, { x, y, z, w = 1.15, h = 2, renk = 0x8a5a3a, tasCerceve = false }) {
  const cerceve = sivriKemer(new THREE.Shape(), w + 0.44, h + 0.28);
  cerceve.holes.push(sivriKemer(new THREE.Path(), w, h, 0.01));
  const g = new THREE.ExtrudeGeometry(cerceve, { depth: 0.18, bevelEnabled: false, curveSegments: 4 });
  T.ekle(tasCerceve ? M.kesmeTas : M.ahsap, g, { k: [x, y, z - 0.04], ...(tasCerceve ? { uv: 1.1, renk: TAS_ACIK } : ah(KOYU_AHSAP)) });
  T.ekle(M.ahsap, new THREE.ShapeGeometry(sivriKemer(new THREE.Shape(), w + 0.02, h + 0.01), 4), { k: [x, y, z + 0.05], uv: 1, damar: true, renk });
  T.kutu(M.ahsap, 0.06, h * 0.94, 0.05, { k: [x, y + h * 0.47, z + 0.07], ...ah(KOYU_AHSAP) });
  for (const s of [-1, 1]) T.ekle(M.pirinc, new THREE.TorusGeometry(0.07, 0.02, 4, 8), { k: [x + s * 0.15, y + h * 0.5, z + 0.1], renk: 0xe0b050 });
}

/** Direk ucunda sallanan küçük fener */
export function fener(T, M, x, y, z, b = 1) {
  T.ekle(M.fener, new THREE.CylinderGeometry(0.1 * b, 0.1 * b, 0.24 * b, 6), { k: [x, y, z], renk: 0xffdf9a });
  T.ekle(M.pirinc, new THREE.ConeGeometry(0.17 * b, 0.15 * b, 6), { k: [x, y + 0.2 * b, z], renk: 0xc8932f });
  T.ekle(M.pirinc, new THREE.CylinderGeometry(0.13 * b, 0.1 * b, 0.05 * b, 6), { k: [x, y - 0.14 * b, z], renk: 0xc8932f });
}

export function fenerDiregi(T, M, x, z, y = 0) {
  T.kutu(M.kesmeTas, 0.42, 0.26, 0.42, { k: [x, y + 0.13, z], uv: 1.1 });
  T.ekle(M.ahsap, new THREE.CylinderGeometry(0.06, 0.08, 2.6, 6), { k: [x, y + 1.5, z], ...ah(KOYU_AHSAP) });
  T.kutu(M.ahsap, 0.6, 0.07, 0.07, { k: [x + 0.22, y + 2.7, z], ...ah(KOYU_AHSAP) });
  fener(T, M, x + 0.45, y + 2.38, z, 1.25);
}

/** İki yüzü de görünen, dalgalı kumaş (sancak, bez) */
export function kumas(T, M, { en, boy, k, d = [0, 0, 0], renk, dalga = 0.08, boya = null }) {
  for (const yuz of [0, 1]) {
    const g = new THREE.PlaneGeometry(en, boy, 5, 5);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5 + p.getY(i) * 2.4) * dalga);
    g.computeVertexNormals();
    if (yuz) {
      const s = g.index.array;
      for (let i = 0; i < s.length; i += 3) [s[i], s[i + 1]] = [s[i + 1], s[i]];
      const n = g.attributes.normal;
      for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    }
    T.ekle(M.duz, g, { k, d, renk, ...(boya ? { boya } : {}) });
  }
}

/** Direğe asılı sancak: koyu zemin, altın kenar, ortada sekiz kollu yıldız */
export function sancak(T, M, x, y, z, { renk = 0xa3241f, don = 0, boy = 3.6 } = {}) {
  const c = Math.cos(don);
  const s = Math.sin(don);
  T.ekle(M.ahsap, new THREE.CylinderGeometry(0.06, 0.08, boy, 6), { k: [x, y + boy / 2, z], ...ah(KOYU_AHSAP) });
  T.ekle(M.pirinc, new THREE.SphereGeometry(0.12, 8, 6), { k: [x, y + boy + 0.08, z], renk: 0xe2b04a });
  T.kutu(M.ahsap, 1.15, 0.08, 0.08, { k: [x, y + boy - 0.25, z], d: [0, don, 0], ...ah(KOYU_AHSAP) });
  const altin = 0xe8c26a;
  const yer = (e) => [x + e * s, y + boy - 1.05, z + e * c];
  kumas(T, M, { en: 0.98, boy: 1.5, k: yer(0), d: [0, don, 0], renk, dalga: 0.03, boya: (r, px, py) => r.set(Math.abs(py - y - boy + 1.05) > 0.62 ? altin : renk) });
  for (const e of [-0.06, 0.06]) for (const t of [0, Math.PI / 4]) T.kutu(M.duz, 0.34, 0.34, 0.02, { k: yer(e), d: [0, don, t], renk: altin });
}

/** Taş: köşeleri bozulmuş kaya */
export function kayaGeo(r, tohum, ayrinti = 1) {
  // Yüzleri düz, kenarları keskin: yontulmamış kaya
  const ham = new THREE.IcosahedronGeometry(r, ayrinti);
  const p = ham.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin((v.x * 3.1) / r + tohum * 7) * Math.cos((v.y * 2.7) / r + tohum * 3) + 0.7 * Math.sin((v.z * 4.3) / r + tohum * 5) * Math.sin((v.x * 2.2) / r + tohum);
    v.multiplyScalar(1 + n * 0.26);
    // Basamaklı kesim: tepeler ve yanlar düzleşir
    v.y = v.y * 0.7 + Math.round((v.y / r) * 2.2) * r * 0.14;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  ham.computeVertexNormals();
  return ham;
}

/** a'dan b'ye ahşap çit */
export function cit(T, M, a, b, { h = 1, ara = 1.9, y = () => 0, renk = AHSAP } = {}) {
  const uz = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(uz / ara));
  const yer = (i) => {
    const x = a[0] + ((b[0] - a[0]) * i) / n;
    const z = a[1] + ((b[1] - a[1]) * i) / n;
    return [x, y(x, z), z];
  };
  for (let i = 0; i <= n; i++) {
    const p = yer(i);
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.09, 0.11, h + 0.3, 5), { k: [p[0], p[1] + h / 2, p[2]], ...ah(renk) });
    if (i === n) break;
    const q = yer(i + 1);
    for (const u of [0.42, 0.86]) T.kiris(M.ahsap, [p[0], p[1] + h * u, p[2]], [q[0], q[1] + h * u, q[2]], 0.09, ah(renk), 0.06);
  }
}

export function kursunKubbe(T, M, x, y, z, r, dilim = 16) {
  const g = new THREE.SphereGeometry(r, dilim, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.92, 1);
  T.ekle(M.kursun, g, { k: [x, y, z], boya: (c, a, b, e, i) => c.set((i % (dilim + 1)) % 2 ? 0x8596a0 : 0xa3b3b9) });
  T.ekle(M.pirinc, new THREE.CylinderGeometry(0.03, 0.06, 0.5, 5), { k: [x, y + r * 0.92 + 0.2, z], renk: 0xe2b04a });
  T.ekle(M.pirinc, new THREE.SphereGeometry(0.1, 6, 5), { k: [x, y + r * 0.92 + 0.12, z], renk: 0xe2b04a });
}

/** Odun istifi */
export function odunIstifi(T, M, x, y, z, don = 0, n = 3) {
  const c = Math.cos(don);
  const s = Math.sin(don);
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n - k; i++) {
      const u = (i - (n - k - 1) / 2) * 0.36;
      T.ekle(M.kabuk, new THREE.CylinderGeometry(0.17, 0.17, 1.4, 7).rotateX(Math.PI / 2), { k: [x + u * c, y + 0.17 + k * 0.3, z - u * s], d: [0, don, 0], uv: 0.9, renk: 0xd9b48c });
      for (const e of [-0.705, 0.705]) T.ekle(M.duz, new THREE.CircleGeometry(0.16, 7).rotateY(e < 0 ? Math.PI : 0), { k: [x + u * c + e * s, y + 0.17 + k * 0.3, z - u * s + e * c], d: [0, don, 0], renk: 0xe6c08a });
    }
  }
}
