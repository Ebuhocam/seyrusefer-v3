import * as THREE from "three";
import { Toplayici, gurultu, tohumluRastgele, yumusakAdim } from "../meydan3d/araclar";
import { agacKur, kagniKur, kupKur, ornekle } from "../meydan3d/yapilar";
import { ACIK_AHSAP, AHSAP, KOYU_AHSAP, ah, cit, fenerDiregi, kayaGeo, kirmaCati, odunIstifi } from "./parcalar";
import {
  BINA_YERLERI, DERE, DERE_YARI, GENISLEME_YERLERI, NOKTA_YERLERI, SEKI, TARLA, TAS_YOLLAR, TOPRAK_YOLLAR, araziY, cizgiUzakligi, sekideMi, yerele,
} from "./yerlesim";

// =============================================================
// 3B KÖY — çevre: orman, ağaçlar, taş ocağı, pano, haberci, çiçekler
// =============================================================

const kuru = (x, z) => Math.max(0, araziY(x, z));

/** Yapı, yol ya da açık bölge üstünde mi (ağaç dikilmez) */
function dolu(x, z, pay, kapaliAdlar = null) {
  if (Math.hypot(x, z) < 8.4 + pay) return true;
  if (sekideMi(x, z, 1.6 + pay)) return true;
  if (cizgiUzakligi(x, z, DERE) < DERE_YARI + 0.9 + pay) return true;
  for (const y of TAS_YOLLAR) if (cizgiUzakligi(x, z, y.n) < y.yari + 0.8 + pay) return true;
  for (const y of TOPRAK_YOLLAR) if (cizgiUzakligi(x, z, y.n) < y.yari + 0.5 + pay) return true;
  for (const [id, b] of Object.entries(BINA_YERLERI)) if (Math.hypot(x - b.x, z - b.z) < (id === "mektep" || id === "kiraathane" ? 8.2 : 6.2) + pay) return true;
  const [u, v] = yerele(x, z, TARLA, TARLA.don);
  if (Math.abs(u) < TARLA.en / 2 + 1.6 + pay && Math.abs(v) < TARLA.boy / 2 + 1.6 + pay) return true;
  for (const [ad, b] of Object.entries(GENISLEME_YERLERI)) {
    if (Math.hypot(x - b.x, z - b.z) < b.r + pay && !kapaliAdlar?.includes(ad)) return true;
    if (cizgiUzakligi(x, z, b.yol) < 1.9 + pay) return true;
  }
  const o = NOKTA_YERLERI.orman;
  if (Math.hypot(x - o.x, z - o.z) < 7.6 + pay) return true;
  const m = NOKTA_YERLERI.maden;
  return Math.hypot(x - m.x, z - m.z) < 9.5 + pay;
}

/** Çam: dört katlı dal örtüsü; bir kez kurulur, örneklenerek çoğalır */
function camGeo() {
  const T = new Toplayici();
  const g = new THREE.Group();
  const M = { duz: new THREE.MeshBasicMaterial() };
  T.ekle(M.duz, new THREE.CylinderGeometry(0.14, 0.22, 1.3, 6), { k: [0, 0.6, 0], renk: 0x7a5a3e });
  // Her kat, uçları sarkan bir yıldız: yukarıdan bakınca dal dal görünür
  const kat = [[1.55, 0.75, 1.5], [1.4, 1.45, 1.45], [1.2, 2.15, 1.4], [0.98, 2.85, 1.35], [0.74, 3.55, 1.25], [0.48, 4.25, 1.2]];
  const koyu = new THREE.Color(0x1d4a2b);
  const acik = new THREE.Color(0x5f9a48);
  kat.forEach(([r, y, h], k) => {
    const uc = 8;
    const konum = [];
    const renk = [];
    for (let i = 0; i < uc * 2; i++) {
      const kose = (n) => {
        const a = (n / (uc * 2)) * Math.PI * 2 + k * 0.62;
        const dis = n % 2 === 0;
        const rr = dis ? r * (0.94 + 0.12 * Math.sin(n * 2.3 + k * 1.7)) : r * 0.62;
        return [Math.sin(a) * rr, y + (dis ? -0.16 : 0.12), Math.cos(a) * rr];
      };
      konum.push(0, y + h, 0, ...kose(i), ...kose(i + 1));
      renk.push(0, i % 2 ? 0 : 1, i % 2 ? 1 : 0);
    }
    const c = new THREE.BufferGeometry();
    c.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
    c.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((konum.length / 3) * 2), 2));
    c.computeVertexNormals();
    // Işık yüzeyin yarı kendi yönünden, yarı ağacın yuvarlaklığından gelir
    const n = c.attributes.normal;
    const p = c.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < n.count; i++) {
      v.set(p.getX(i), 0.75, p.getZ(i)).normalize();
      v.lerp(new THREE.Vector3().fromBufferAttribute(n, i), 0.5).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
    }
    T.ekle(M.duz, c, { boya: (q, a, b, e, i) => q.copy(koyu).lerp(acik, (renk[i] ? 0.85 : 0.18) + k * 0.05) });
  });
  const [m] = T.bitir(g);
  M.duz.dispose();
  return m.geometry;
}

const _o = new THREE.Object3D();
function camlariDik(sahne, M, yerler) {
  const m = new THREE.InstancedMesh(camGeo(), M.duz, yerler.length);
  const c = new THREE.Color();
  yerler.forEach(([x, z, b, d], i) => {
    _o.position.set(x, kuru(x, z) - 0.08, z);
    _o.rotation.set(0, d, 0);
    _o.scale.set(b, b * (0.92 + (d % 1) * 0.3), b);
    _o.updateMatrix();
    m.setMatrixAt(i, _o.matrix);
    m.setColorAt(i, c.setHSL(0.27 + (d % 0.4) * 0.12, 0.25, 0.86 + (d % 0.3) * 0.4));
  });
  m.castShadow = true;
  m.receiveShadow = true;
  m.frustumCulled = false;
  sahne.add(m);
  return m;
}

/**
 * Ağaçlar, çalılar, otlar. Engel listesine [x, z, r] ekler.
 * @param kapali henüz açılmamış bölgelerin adları (yabani hâlleriyle görünürler)
 */
export function bitkileriKur({ sahne, T, M, yapraklar, miktar, engeller, kapali }) {
  const r = tohumluRastgele(41);
  // 1. Çam ormanı: kuzeybatı ve çevredeki tepeler
  const cam = [];
  const dene = (adet, x0, x1, z0, z1, ara, boy) => {
    let k = 0;
    for (let i = 0; i < adet * 14 && k < adet; i++) {
      const x = x0 + r() * (x1 - x0);
      const z = z0 + r() * (z1 - z0);
      if (dolu(x, z, 0.4)) continue;
      if (cam.some((c) => Math.hypot(c[0] - x, c[1] - z) < ara)) continue;
      cam.push([x, z, boy[0] + r() * (boy[1] - boy[0]), r() * 6.28]);
      k++;
    }
  };
  dene(Math.round(64 * miktar.agac), -62, -15.5, -56, -13, 2.5, [0.95, 1.55]);
  dene(Math.round(26 * miktar.agac), -30, 26, -72, -50, 3.4, [1.1, 1.7]);
  dene(Math.round(18 * miktar.agac), 50, 74, -50, 30, 4, [1, 1.6]);
  dene(Math.round(16 * miktar.agac), -76, -60, -10, 44, 4, [1, 1.6]);
  dene(Math.round(8 * miktar.agac), -34, -26, 30, 52, 3, [0.8, 1.2]);
  dene(Math.round(10 * miktar.agac), 26, 50, 32, 60, 3.6, [0.8, 1.3]);
  camlariDik(sahne, M, cam);
  for (const [x, z, b] of cam) if (Math.abs(x) < 60) engeller.push([x, z, 0.5 * b]);

  // 2. Geniş yapraklı ağaçlar: köyün içinde elle seçilen yerler
  const agac = [
    [-23.6, -4.8, 5.2], [-7.6, -20.4, 4.4], [22.4, -15.6, 5], [22.6, 5.2, 4.6], [21.6, 13.6, 5], [-29.6, 20.4, 5.2], [-19.4, 8.2, 4.2],
    [5.6, 27.6, 4.4], [-18.8, 29.6, 4.8], [20.4, 29.4, 4.6], [-41.6, -4.6, 5.6], [29.6, 7.4, 5], [7.4, -21, 4.2], [-9.6, 32.8, 4.2],
  ];
  agac.forEach(([x, z, b], i) => {
    if (dolu(x, z, -0.9)) return;
    agacKur(T, M, yapraklar, x, kuru(x, z), z, b, 30 + i, Math.round(30 * miktar.yaprak + 8));
    T.ust = null;
    engeller.push([x, z, 0.45]);
  });
  for (let i = 0, k = 0; i < 400 && k < Math.round(20 * miktar.agac); i++) {
    const a = r() * 6.28;
    const u = 50 + r() * 26;
    const x = Math.sin(a) * u;
    const z = Math.cos(a) * u * 0.95;
    if (dolu(x, z, 1.4)) continue;
    agacKur(T, M, yapraklar, x, kuru(x, z), z, 4.6 + r() * 2.4, 60 + i, 14);
    T.ust = null;
    k++;
  }

  // 3. Çalılar: seki dibi, yol kenarları ve açılmamış bölgelerin yabanı
  const CALI = [[0xd9f0b0, 0xbfe08a], [0xf0ffd0, 0xd3eca0]];
  const cali = (x, z, b = 1) => yapraklar.top([x, kuru(x, z) + 0.45 * b, z], [0.75 * b, 0.45 * b, 0.75 * b], Math.round(7 * miktar.yaprak + 3), 0.85 * b, CALI[Math.floor(r() * 2)]);
  for (const [x, z, b] of [[-3.6, -21, 1.1], [3.7, -21, 1.1], [-5.4, -20.6, 0.8], [5.5, -20.7, 0.8], [-7.6, -12, 0.8], [7.8, -12.2, 0.8], [-18.6, -1.4, 0.9], [19, -1.8, 0.9], [-26.8, 16.4, 1], [17.8, 27.8, 1], [2.2, 28.8, 0.8], [-15.4, 28.8, 0.9], [24.8, 9.8, 1.1]]) cali(x, z, b);
  for (const ad of kapali) {
    const b = GENISLEME_YERLERI[ad];
    for (let i = 0; i < 16; i++) {
      const a = r() * 6.28;
      const u = Math.sqrt(r()) * b.r;
      const x = b.x + Math.cos(a) * u;
      const z = b.z + Math.sin(a) * u;
      if (i % 4 === 3) T.ekle(M.siva, kayaGeo(0.5 + r() * 0.5, i), { k: [x, kuru(x, z) + 0.2, z], renk: 0xada496, d: [0, r() * 6, 0] });
      else cali(x, z, 0.9 + r() * 0.7);
    }
  }

  // 4. Ot ve çiçek kümeleri
  const otGeo = () => {
    const T2 = new Toplayici();
    const g = new THREE.Group();
    T2.ekle(M.duz, new THREE.PlaneGeometry(0.95, 0.72), { k: [0, 0.32, 0] });
    T2.ekle(M.duz, new THREE.PlaneGeometry(0.95, 0.72), { k: [0, 0.32, 0], d: [0, Math.PI / 2, 0] });
    const geo = T2.bitir(g)[0].geometry;
    geo.deleteAttribute("color");
    return geo;
  };
  const otlar = (adet) => {
    const liste = [];
    for (let i = 0; i < adet * 8 && liste.length < adet; i++) {
      const x = -50 + r() * 100;
      const z = -46 + r() * 100;
      if (dolu(x, z, -0.2)) continue;
      liste.push({
        p: [x, kuru(x, z) - 0.03, z], n: new THREE.Vector3(0, 1, 0), boy: 0.6 + r() * 0.75, d: [0, r() * 6.28, 0],
        renk: new THREE.Color(0xd9e8a8).lerp(new THREE.Color(0xf5e6a0), gurultu(x * 0.4, z * 0.4)),
      });
    }
    return liste;
  };
  ornekle(sahne, otGeo(), M.ot, otlar(miktar.ot));
  ornekle(sahne, otGeo(), M.cicek, otlar(miktar.cicek));
}

/** Orman açıklığı: kütükler, istifler, baltalı kütük */
export function ormanAcikligi(T, M, engeller) {
  const { x: X, z: Z } = NOKTA_YERLERI.orman;
  const r = tohumluRastgele(9);
  const y = (x, z) => kuru(x, z);
  for (const [a, b] of [[-3.8, -2.6], [2.9, -3.8], [-1.4, 3.7], [4.4, 1.6], [-5, 1.4], [0.6, -5]]) {
    const x = X + a;
    const z = Z + b;
    T.ekle(M.kabuk, new THREE.CylinderGeometry(0.36, 0.5, 0.56, 9), { k: [x, y(x, z) + 0.24, z], uv: 0.9, renk: 0xd9b890 });
    T.ekle(M.duz, new THREE.CircleGeometry(0.35, 9).rotateX(-Math.PI / 2), { k: [x, y(x, z) + 0.525, z], renk: 0xe9c896 });
    T.ekle(M.duz, new THREE.RingGeometry(0.12, 0.17, 9).rotateX(-Math.PI / 2), { k: [x, y(x, z) + 0.53, z], renk: 0xb98a5c });
    engeller.push([x, z, 0.4]);
  }
  odunIstifi(T, M, X + 2.4, y(X + 2.4, Z - 0.6), Z - 0.6, 0.9, 3);
  odunIstifi(T, M, X - 2.4, y(X - 2.4, Z + 0.6), Z + 0.6, -0.4, 2);
  engeller.push([X + 2.4, Z - 0.6, 1], [X - 2.4, Z + 0.6, 0.9]);
  // Ortadaki kütüğe saplı balta
  T.ekle(M.kabuk, new THREE.CylinderGeometry(0.52, 0.62, 0.66, 10), { k: [X, y(X, Z) + 0.3, Z + 0.4], uv: 0.9, renk: 0xe0c09a });
  T.ekle(M.duz, new THREE.CircleGeometry(0.5, 10).rotateX(-Math.PI / 2), { k: [X, y(X, Z) + 0.635, Z + 0.4], renk: 0xf0d2a0 });
  T.kiris(M.ahsap, [X + 0.1, y(X, Z) + 0.72, Z + 0.4], [X + 0.95, y(X, Z) + 1.45, Z + 0.55], 0.09, ah(AHSAP));
  T.kutu(M.duz, 0.14, 0.42, 0.34, { k: [X + 0.12, y(X, Z) + 0.76, Z + 0.4], d: [0, 0, -0.7], renk: 0x9aa3ab });
  engeller.push([X, Z + 0.4, 0.6]);
  for (let i = 0; i < 18; i++) {
    const a = r() * 6.28;
    const u = 1 + r() * 4.6;
    T.kutu(M.duz, 0.2, 0.03, 0.09, { k: [X + Math.cos(a) * u, y(X + Math.cos(a) * u, Z + Math.sin(a) * u) + 0.03, Z + Math.sin(a) * u], d: [0, r() * 6, 0], renk: 0xe8cb98 });
  }
}

/** Taş ocağı: kaya kütlesi, ahşap ağızlı galeri, ray ve vagon */
export function ocakKur(T, M, engeller) {
  const { x: X, z: Z } = NOKTA_YERLERI.maden;
  const r = tohumluRastgele(23);
  const renk = (y0, h) => (c, x, y, z) => c.set(0x857a6e).lerp(new THREE.Color(0xc4b8a6), yumusakAdim(y0 - h * 0.2, y0 + h * 0.7, y) * 0.9).multiplyScalar(0.82 + gurultu(x * 0.9, z * 0.9 + y) * 0.3);
  const kaya = (x, z, b, yuk = 1, i = 0) => {
    const y = kuru(x, z);
    T.ekle(M.siva, kayaGeo(b, i * 1.7 + 0.3, 1), { k: [x, y + b * 0.42 * yuk, z], o: [1, yuk, 1], d: [0, i * 1.3, 0], uv: 2.4, boya: renk(y, b * yuk) });
    engeller.push([x, z, b * 0.86]);
  };
  // Galeri ağzı GB'ye bakar; kayalar arkasında yay çizer
  const G = [X + 2.6, Z - 2.6];
  const kutle = [[2.6, -2, 3, 1.5], [5.4, 1, 2.8, 1.4], [0, -5, 2.8, 1.3], [5, -4.6, 3.6, 1.7], [-2.6, -7.4, 2.2, 1.1], [7.4, 4.4, 2.3, 1.2], [2.6, -8.6, 2.6, 1.3], [8.8, -1, 3, 1.6], [-5, -8.6, 1.6, 0.9], [7, 7.6, 1.6, 0.9]];
  kutle.forEach(([a, b, c, h], i) => kaya(G[0] + a, G[1] + b, c, h, i + 1));
  for (let i = 0; i < 9; i++) kaya(X - 6.4 + r() * 11, Z + 4.6 + r() * 3.4, 0.35 + r() * 0.4, 0.9, i + 20);
  T.yerles(G[0], 0, G[1], -Math.PI / 4);
  T.kutu(M.duz, 2.5, 2.7, 0.3, { k: [0, 1.35, 0.35], renk: 0x1c1612 });
  for (const s of [-1, 1]) {
    T.kutu(M.ahsap, 0.36, 3, 0.4, { k: [s * 1.35, 1.5, 0.7], ...ah(KOYU_AHSAP) });
    T.kutu(M.ahsap, 0.3, 2.8, 0.36, { k: [s * 1.3, 1.4, 1.5], ...ah() });
  }
  T.kutu(M.ahsap, 3.5, 0.4, 0.5, { k: [0, 3.05, 0.7], ...ah(KOYU_AHSAP) });
  T.kutu(M.ahsap, 3.2, 0.34, 0.4, { k: [0, 2.9, 1.5], ...ah() });
  for (let i = 0; i < 4; i++) T.kutu(M.ahsap, 0.7, 0.1, 1.5, { k: [-1.2 + i * 0.8, 3.24, 1.1], ...ah(ACIK_AHSAP) });
  // Ray ve travers
  for (let i = 0; i < 9; i++) T.kutu(M.ahsap, 1.5, 0.1, 0.24, { k: [0, 0.08, 1 + i * 0.72], ...ah(KOYU_AHSAP) });
  for (const s of [-1, 1]) T.kutu(M.duz, 0.08, 0.12, 6.4, { k: [s * 0.48, 0.17, 3.9], renk: 0x7c7f84 });
  // Vagon ve içindeki taşlar
  const vz = 4.6;
  T.kutu(M.duz, 1.25, 0.72, 1.7, { k: [0, 0.88, vz], renk: 0x7d8790, golge: (x, y) => 0.75 + 0.25 * yumusakAdim(0.5, 1.1, y) });
  T.kutu(M.duz, 1.4, 0.1, 1.86, { k: [0, 1.22, vz], renk: 0x99a3ab });
  for (const s of [-1, 1]) for (const e of [-0.55, 0.55]) T.ekle(M.duz, new THREE.CylinderGeometry(0.26, 0.26, 0.12, 10).rotateZ(Math.PI / 2), { k: [s * 0.56, 0.36, vz + e], renk: 0x4b4f55 });
  for (let i = 0; i < 6; i++) T.ekle(M.siva, new THREE.IcosahedronGeometry(0.3, 0), { k: [((i % 3) - 1) * 0.36, 1.34, vz - 0.4 + Math.floor(i / 3) * 0.7], d: [i, i * 2, 0], renk: 0xc9beae });
  T.ust = null;
  const v = new THREE.Vector3(0, 0, vz).applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 4);
  engeller.push([G[0] + v.x, G[1] + v.z, 1.05], [G[0] - 0.4, G[1] + 0.4, 1.4]);
  // Kazma ve taş yığını
  T.kiris(M.ahsap, [X - 3.4, 0.05, Z + 1.6], [X - 2.7, 1.2, Z + 1.3], 0.09, ah());
  T.kiris(M.duz, [X - 3.1, 1.02, Z + 1.05], [X - 2.3, 1.28, Z + 1.6], 0.1, { renk: 0x8d969e });
}

/** Görev panosu, yön tabelası, kağnı, küpler ve bahçe fenerleri */
export function esyalariKur(T, M, ilanMalzemesi, engeller) {
  const p = NOKTA_YERLERI.pano;
  T.yerles(p.x, 0, p.z, 0);
  for (const s of [-1, 1]) {
    T.kutu(M.kesmeTas, 0.5, 0.3, 0.5, { k: [s * 1.5, 0.15, 0], uv: 1.1 });
    T.kutu(M.ahsap, 0.22, 2.7, 0.22, { k: [s * 1.5, 1.45, 0], ...ah() });
  }
  T.kutu(M.ahsap, 2.9, 1.7, 0.12, { k: [0, 1.7, -0.02], uv: 1.1, renk: ACIK_AHSAP });
  T.ekle(ilanMalzemesi, new THREE.PlaneGeometry(2.5, 1.36), { k: [0, 1.7, 0.06] });
  for (const s of [-1, 1]) T.kutu(M.ahsap, 3.1, 0.14, 0.2, { k: [0, 1.7 + s * 0.86, 0], ...ah(KOYU_AHSAP) });
  kirmaCati(T, M, { w: 3.9, d: 1.5, h: 0.62, y: 2.84 });
  T.ust = null;
  engeller.push([p.x - 1.2, p.z, 0.5], [p.x, p.z, 0.5], [p.x + 1.2, p.z, 0.5]);
  // Yol ağzındaki yön tabelası
  T.kutu(M.ahsap, 0.18, 2.5, 0.18, { k: [0.9, 1.25, 30.2], ...ah(KOYU_AHSAP) });
  T.kutu(M.ahsap, 1.5, 0.42, 0.1, { k: [0.6, 2.1, 30.3], d: [0, 0.25, 0.05], ...ah(ACIK_AHSAP) });
  T.kutu(M.ahsap, 1.3, 0.38, 0.1, { k: [1.2, 1.6, 30.3], d: [0, -0.2, -0.04], ...ah(ACIK_AHSAP) });
  engeller.push([0.9, 30.2, 0.3]);
  kagniKur(T, M, -26.4, -1.6, 0.9);
  T.ust = null;
  engeller.push([-26.4, -1.6, 1.3]);
  for (const [x, z, b] of [[-9.6, 4.4, 0.9], [-9, 4.9, 0.7], [18.4, 6, 0.85], [-1, 19.8, 0.8], [9, 19.4, 0.85], [-24.6, 18.4, 0.8]]) {
    kupKur(T, M, x, z, b, b > 0.8 ? 0xb8673c : 0xc98a5a);
    engeller.push([x, z, 0.3]);
  }
  T.ust = null;
  for (const [x, z] of [[-8.4, 9.2], [8.2, 9.2], [-17.6, 22.6], [-6.6, -9.8], [6.4, -9.8]]) {
    fenerDiregi(T, M, x, z);
    engeller.push([x, z, 0.25]);
  }
  // Kıraathane'nin doğusundaki küçük bahçe
  cit(T, M, [19.2, 11.6], [24.2, 11.6], { h: 0.8 });
  cit(T, M, [24.2, 11.6], [24.2, 17], { h: 0.8 });
  for (let i = 0; i < 10; i++) T.ekle(M.duz, new THREE.IcosahedronGeometry(0.28, 1), { k: [19.8 + (i % 5) * 0.95, 0.18, 12.4 + Math.floor(i / 5) * 0.9], o: [1, 0.8, 1], renk: i % 2 ? 0x8fbf4a : 0x6aa04a });
}

/** Atlı haberci (tek parça model) */
export function haberciGeo(M) {
  const T = new Toplayici();
  const doru = 0x9a5f38;
  const koyu = 0x4a2d1c;
  const kapsul = (r, u) => new THREE.CapsuleGeometry(r, u, 3, 9);
  // At
  T.ekle(M.duz, kapsul(0.4, 1.0).rotateX(Math.PI / 2), { k: [0, 1.35, 0], o: [0.92, 1.05, 1], renk: doru });
  T.ekle(M.duz, kapsul(0.21, 0.72).rotateX(0.62), { k: [0, 1.88, 0.86], renk: doru });
  T.ekle(M.duz, kapsul(0.165, 0.36).rotateX(1.25), { k: [0, 2.24, 1.32], renk: doru });
  T.ekle(M.duz, new THREE.SphereGeometry(0.13, 8, 6), { k: [0, 2.13, 1.6], renk: 0x6b4128 });
  for (const s of [-1, 1]) {
    T.ekle(M.duz, new THREE.ConeGeometry(0.06, 0.2, 5), { k: [s * 0.09, 2.5, 1.12], renk: doru });
    T.ekle(M.duz, new THREE.SphereGeometry(0.035, 6, 5), { k: [s * 0.14, 2.3, 1.36], renk: 0x1a120c });
    for (const z of [-0.55, 0.55]) {
      T.ekle(M.duz, new THREE.CylinderGeometry(0.13, 0.075, 0.95, 7), { k: [s * 0.24, 0.62, z], renk: doru });
      T.ekle(M.duz, new THREE.CylinderGeometry(0.085, 0.1, 0.2, 7), { k: [s * 0.24, 0.1, z], renk: koyu });
    }
  }
  for (let i = 0; i < 6; i++) T.kutu(M.duz, 0.09, 0.32, 0.2, { k: [0, 2.32 - i * 0.12, 0.95 - i * 0.11], d: [0.5, 0, 0], renk: koyu });
  T.ekle(M.duz, new THREE.ConeGeometry(0.13, 0.95, 7).rotateX(Math.PI - 0.35), { k: [0, 1.15, -1.04], renk: koyu });
  // Eyer örtüsü, heybe
  T.ekle(M.duz, new THREE.CylinderGeometry(0.455, 0.455, 0.85, 12, 1, true, -1.35, 2.7).rotateX(Math.PI / 2).rotateZ(Math.PI), { k: [0, 1.36, -0.02], renk: 0xa3241f });
  for (const s of [-1, 1]) T.kutu(M.duz, 0.16, 0.42, 0.46, { k: [s * 0.45, 1.2, -0.48], renk: 0xc98a3a });
  // Binici
  T.ekle(M.duz, new THREE.CylinderGeometry(0.2, 0.32, 0.72, 10), { k: [0, 2.1, -0.02], renk: 0x2f6a4a });
  T.ekle(M.duz, new THREE.CylinderGeometry(0.29, 0.29, 0.12, 10), { k: [0, 1.95, -0.02], renk: 0xc98a2b });
  T.ekle(M.duz, new THREE.SphereGeometry(0.22, 12, 9), { k: [0, 2.7, 0], renk: 0xe8b48c });
  T.ekle(M.duz, new THREE.TorusGeometry(0.19, 0.085, 7, 12).rotateX(Math.PI / 2), { k: [0, 2.83, 0], renk: 0xf4eee0 });
  T.ekle(M.duz, new THREE.SphereGeometry(0.17, 10, 6, 0, 6.3, 0, 1.6), { k: [0, 2.86, 0], renk: 0xa3241f });
  T.ekle(M.duz, new THREE.SphereGeometry(0.17, 8, 6), { k: [0, 2.6, 0.07], o: [1, 0.8, 0.8], renk: 0x4a3524 });
  for (const s of [-1, 1]) {
    T.kiris(M.duz, [s * 0.24, 2.36, 0], [s * 0.2, 2.05, 0.42], 0.15, { renk: 0x2f6a4a });
    T.kiris(M.duz, [s * 0.3, 1.8, 0], [s * 0.42, 1.15, 0.16], 0.19, { renk: 0xe2d2ae });
    T.kutu(M.duz, 0.14, 0.14, 0.32, { k: [s * 0.44, 1.05, 0.22], renk: 0x4a2d1c });
    T.ekle(M.duz, new THREE.SphereGeometry(0.03, 6, 5), { k: [s * 0.08, 2.72, 0.2], renk: 0x1a120c });
  }
  // Elinde rulo mektup
  T.ekle(M.duz, new THREE.CylinderGeometry(0.07, 0.07, 0.46, 8).rotateZ(0.5), { k: [0.2, 2.16, 0.5], renk: 0xfbf0cf });
  const g = new THREE.Group();
  const [m] = T.bitir(g);
  return m.geometry;
}

/** Arsa ve yapıların engel kutuları */
export function yapiKutulari(binalar) {
  const liste = [];
  for (const [id, b] of Object.entries(BINA_YERLERI)) {
    if (id === "sosyalmeydan") {
      liste.push({ x: 0, z: 0, don: 0, yari: binalar[id] ? [2.2, 2.2] : [1.3, 1.3] });
      if ((binalar[id] ?? 0) >= 3) for (const x of [-4.6, 4.6]) liste.push({ x, z: -4.9, don: Math.atan2(-x, 4.9), yari: [1.6, 0.9] });
      continue;
    }
    if (!binalar[id]) {
      liste.push({ x: b.x, z: b.z, don: b.don, yari: [2.4, 1.6] });
      continue;
    }
    const ek = id === "kiraathane" && binalar[id] >= 2 ? 1.2 : id === "mektep" && binalar[id] >= 3 ? 1.4 : 0;
    const yer = id === "otag" ? { x: b.x, z: b.z } : b;
    liste.push({ x: yer.x, z: yer.z, don: b.don, yari: [b.yari[0] + ek, b.yari[1]] });
  }
  return liste;
}
export { SEKI };
