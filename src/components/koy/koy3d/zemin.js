import * as THREE from "three";
import { gurultu, halkaGeo, tohumluRastgele, yumusakAdim } from "../meydan3d/araclar";
import { ah, AHSAP, KOYU_AHSAP, cit } from "./parcalar";
import {
  BINA_YERLERI, DERE, DERE_YARI, GENISLEME_YERLERI, KOPRULER, MERDIVENLER, NOKTA_YERLERI, SEKI, TARLA, TAS_YOLLAR, TOPRAK_YOLLAR,
  araziY, cizgiUzakligi, dunyaya,
} from "./yerlesim";

// =============================================================
// 3B KÖY — zemin: arazi, yollar, Oba sekisi, arsalar, tarla toprağı, dere
// =============================================================

const CIMEN_ACIK = new THREE.Color(0xa9d558).multiplyScalar(1.8);
const kumRenk = new THREE.Color(0xe6c48e);
const topRenk = new THREE.Color(0xeec58a).multiplyScalar(2.1);

/** Arazi: ortası sık, çevresi seyrek örgü; renkler köşelerde (yol, çimen, kaya) */
export function araziKur(T, M, siklik, acikBolgeler) {
  const eksen = [];
  // Köyün içi "siklik" metrede bir, dışarı doğru açılır
  for (let u = 0; u < 60; u += siklik) eksen.push(u);
  for (let u = 60, a = siklik * 1.6; u < 118; u += a, a *= 1.35) eksen.push(u);
  eksen.push(122);
  const e = [...eksen.slice(1).reverse().map((u) => -u), ...eksen];
  const n = e.length;
  const konum = new Float32Array(n * n * 3);
  const uv = new Float32Array(n * n * 2);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      konum.set([e[i], araziY(e[i], e[j]) - 0.02, e[j]], k * 3);
      uv.set([e[i] / 3.1, e[j] / 3.1], k * 2);
    }
  }
  const sira = [];
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const a = j * n + i;
      // Köşegen yönü sırayla değişir: tepeler çizgi çizgi görünmez
      if ((i + j) % 2) sira.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      else sira.push(a, a + n, a + n + 1, a, a + n + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(konum, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(sira);
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal;
  // Çim fotoğrafı koyu ve kahverengidir: renkler 1'in üstüne çıkarılır ki resimdeki canlı yeşile varsın
  const cim = [0xa6d052, 0x83bb40, 0xc9d86c].map((r) => new THREE.Color(r).multiplyScalar(1.75));
  const kaya = new THREE.Color(0xd2bd9a).multiplyScalar(1.7);
  const orman = new THREE.Color(0x7fa548).multiplyScalar(1.5);
  const kiyi = new THREE.Color(0xd9c594).multiplyScalar(1.7);
  const yollar = TOPRAK_YOLLAR.map((y) => ({ ...y, n: yumusakCizgi(y.n, 26).map((p) => [p.x, p.z]) }));
  for (const ad of acikBolgeler) yollar.push({ yari: 1.4, n: yumusakCizgi(GENISLEME_YERLERI[ad].yol, 20).map((p) => [p.x, p.z]) });
  const O = NOKTA_YERLERI.orman;
  const D = NOKTA_YERLERI.maden;
  T.ekle(M.cimen, geo, {
    boya: (c, x, y, z, i) => {
      const g = gurultu(x * 0.17 + 4, z * 0.17);
      const g2 = gurultu(x * 0.55 + 14, z * 0.55 + 3);
      c.copy(cim[0]).lerp(cim[g > 0.5 ? 1 : 2], Math.min(1, Math.abs(g - 0.5) * 2.1)).multiplyScalar(0.9 + g2 * 0.22);
      const on = yumusakAdim(-26, -44, x) * yumusakAdim(-8, -22, z);
      if (on) c.lerp(orman, on * 0.7);
      const dik = 1 - yumusakAdim(0.74, 0.93, nrm.getY(i));
      if (dik > 0) c.lerp(kaya, dik);
      let t = 0;
      if (Math.abs(x) < 60 && z > -48 && z < 74) {
        for (const yol of yollar) {
          const u = cizgiUzakligi(x, z, yol.n) + (g2 - 0.5) * 0.9;
          if (u < yol.yari + 1.1) t = Math.max(t, 1 - yumusakAdim(yol.yari * 0.55, yol.yari + 1.1, u));
        }
        // Orman açıklığı ve ocak önü çıplak toprak
        t = Math.max(t, 1 - yumusakAdim(5, 8.6, Math.hypot(x - O.x, z - O.z) + (g - 0.5) * 3.4));
        t = Math.max(t, 1 - yumusakAdim(5.4, 9, Math.hypot(x - D.x + 0.6, z - D.z - 1.4) + (g - 0.5) * 3));
        if (t) c.lerp(topRenk, t * 0.94);
        if (x < -18) {
          const u = cizgiUzakligi(x, z, DERE);
          if (u < DERE_YARI + 1.8) c.lerp(kiyi, 1 - yumusakAdim(DERE_YARI, DERE_YARI + 1.8, u));
        }
      }
    },
  });
}

export function yumusakCizgi(n, adet) {
  return new THREE.CatmullRomCurve3(n.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "catmullrom", 0.4).getSpacedPoints(adet);
}

/** Yol şeridi: orta çizginin iki yanına açılan, araziye oturan yüzey */
function seritGeo(noktalar, yari, metre, yuk) {
  const konum = [];
  const uv = [];
  const sira = [];
  let uz = 0;
  const N = noktalar.length;
  for (let i = 0; i < N; i++) {
    const a = noktalar[Math.max(0, i - 1)];
    const b = noktalar[Math.min(N - 1, i + 1)];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const l = Math.hypot(dx, dz) || 1;
    if (i) uz += Math.hypot(noktalar[i].x - noktalar[i - 1].x, noktalar[i].z - noktalar[i - 1].z);
    for (const s of [-1, 1]) {
      const x = noktalar[i].x + (-dz / l) * yari * s;
      const z = noktalar[i].z + (dx / l) * yari * s;
      konum.push(x, yuk(x, z), z);
      uv.push((s * yari) / metre, uz / metre);
    }
    if (i < N - 1) {
      const k = i * 2;
      sira.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(sira);
  g.computeVertexNormals();
  return g;
}

const tasRenk = (c, x, y, z) => c.set(0xf2e4cb).lerp(kumRenk, gurultu(x * 0.4, z * 0.4 + 5) * 0.4);

export function tasYolKur(T, M, n, yari, sade) {
  const p = yumusakCizgi(n, Math.max(6, Math.round(n.length * 5)));
  const yuk = (x, z) => Math.max(0, araziY(x, z)) + 0.045;
  T.ekle(M.kaldirim, seritGeo(p, yari, 2.3, yuk), { boya: tasRenk });
  // Kenar taşları
  const ara = sade ? 2.2 : 1.1;
  for (const s of [-1, 1]) {
    let kalan = 0;
    for (let i = 1; i < p.length; i++) {
      const dx = p[i].x - p[i - 1].x;
      const dz = p[i].z - p[i - 1].z;
      const l = Math.hypot(dx, dz);
      for (; kalan < l; kalan += ara) {
        const t = kalan / l;
        const x = p[i - 1].x + dx * t + (-dz / l) * yari * s;
        const z = p[i - 1].z + dz * t + (dx / l) * yari * s;
        if (Math.hypot(x, z) < 7.3) continue;
        T.kutu(M.kesmeTas, 0.26, 0.2, ara - 0.06, { k: [x, yuk(x, z) + 0.04, z], d: [0, Math.atan2(dx, dz), 0], uv: 1.1, renk: 0xf6e6c8 });
      }
      kalan -= l;
    }
  }
}

/** Ortadaki yuvarlak meydan: halka halka kaldırım */
export function meydanZemini(T, M) {
  for (const [a, b] of [[2.7, 4.5], [4.85, 7.05]]) T.ekle(M.kaldirim, halkaGeo(a, b, 56, 2, 2.3), { k: [0, 0.06, 0], boya: tasRenk });
  for (const [a, b] of [[4.5, 4.85], [2.35, 2.7]]) T.ekle(M.kesmeTas, halkaGeo(a, b, 56, 1, 0.9), { k: [0, 0.065, 0], renk: 0xe2cda6 });
  T.ekle(M.kaldirim, new THREE.CircleGeometry(2.4, 32).rotateX(-Math.PI / 2), { k: [0, 0.055, 0], uv: 2.3, boya: tasRenk });
  const adet = 46;
  for (let i = 0; i < adet; i++) {
    const a = ((i + 0.5) / adet) * Math.PI * 2;
    const x = Math.sin(a) * 7.2;
    const z = Math.cos(a) * 7.2;
    // Yolların ağzı açık kalır
    if ([...TAS_YOLLAR, ...TOPRAK_YOLLAR].some((y) => cizgiUzakligi(x, z, y.n) < y.yari)) continue;
    T.kutu(M.kesmeTas, 0.92, 0.26, 0.34, { k: [x, 0.13, z], d: [0, a, 0], uv: 1.1, renk: i % 3 ? 0xfff2da : 0xe9dabd });
  }
}

/** Oba'nın taş sekisi: duvarlar, döşeme, korkuluk, iki merdiven */
export function sekiKur(T, M) {
  const { x: X, z: Z, y: H, yari } = SEKI;
  const R = yari * Math.SQRT2;
  const k = R - 5.2; // kesik güney kenarının z'si
  const kose = [[-R, 0], [0, -R], [R, 0], [R - k, k], [-(R - k), k]].map(([a, b]) => [X + a, Z + b]);
  // Döşeme
  const s = new THREE.Shape();
  kose.forEach(([a, b], i) => s[i ? "lineTo" : "moveTo"](a, -b));
  s.closePath();
  const dos = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
  T.ekle(M.kesmeTas, dos, { k: [0, H, 0], uv: 2, renk: 0xe9dcc2 });
  // Ortadaki yükseltilmiş kare
  T.kutu(M.kesmeTas, 14.6, 0.14, 14.6, { k: [X, H + 0.02, Z], d: [0, Math.PI / 4, 0], uv: 1.6, renk: 0xfff0d6 });
  T.kutu(M.kaldirim, 13.8, 0.06, 13.8, { k: [X, H + 0.09, Z], d: [0, Math.PI / 4, 0], uv: 2.3, renk: 0xf2e6cf });
  // Duvarlar (merdiven ağızları açık)
  const golge = (px, y) => 0.62 + 0.38 * yumusakAdim(0, H * 0.8, y);
  for (let i = 0; i < 5; i++) {
    const a = kose[i];
    const b = kose[(i + 1) % 5];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const l = Math.hypot(dx, dz);
    const don = -Math.atan2(dz, dx);
    T.kutu(M.tas, l + 0.3, H + 0.5, 0.6, { k: [(a[0] + b[0]) / 2, (H - 0.5) / 2, (a[1] + b[1]) / 2], d: [0, don, 0], uv: 1.9, renk: 0xf2e6d2, golge }, 3);
    // Korkuluk taşları
    const n = Math.round(l / 1.15);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const x = a[0] + dx * t;
      const z = a[1] + dz * t;
      if (MERDIVENLER.some((m) => Math.hypot(x - m.x, z - m.z) < m.yari + 0.35)) continue;
      T.kutu(M.kesmeTas, l / n - 0.04, 0.5, 0.52, { k: [x, H + 0.25, z], d: [0, don, 0], uv: 1.1, renk: j % 3 ? 0xfff2da : 0xe9dabd });
    }
  }
  for (const m of MERDIVENLER) {
    const N = 9;
    const adim = (m.boy + 0.3) / N;
    for (let i = 0; i < N; i++) {
      const h = H * (1 - (i + 0.5) / N);
      const [x, z] = dunyaya(0, -0.3 + (i + 0.5) * adim, m, m.don);
      T.kutu(M.kesmeTas, m.yari * 2, h, adim + 0.02, { k: [x, h / 2, z], d: [0, m.don, 0], uv: 1.2, renk: i % 2 ? 0xf6e8cc : 0xe9dabd });
    }
    for (const s2 of [-1, 1]) {
      const bas = dunyaya(s2 * (m.yari + 0.22), -0.4, m, m.don);
      const dip = dunyaya(s2 * (m.yari + 0.22), m.boy + 0.1, m, m.don);
      T.kiris(M.kesmeTas, [bas[0], H + 0.05, bas[1]], [dip[0], 0.2, dip[1]], 0.9, { uv: 1.2, renk: 0xf2e4c8 }, 0.42);
      T.kutu(M.kesmeTas, 0.6, 0.85, 0.6, { k: [dip[0], 0.4, dip[1]], d: [0, m.don, 0], uv: 1.1, renk: 0xfff2da });
    }
  }
}

/** Parsel: taş çerçeve; yapı kurulunca kum yerine taş döşeme ve çimen */
export function arsaKur(T, M, id, dolu) {
  const b = BINA_YERLERI[id];
  if (id === "otag" || id === "sosyalmeydan") return;
  const buyuk = id === "mektep" || id === "kiraathane";
  const yari = buyuk ? 5.4 : 3.95;
  T.yerles(b.x, 0, b.z, b.don);
  if (buyuk) T.kutu(M.kaldirim, yari * 2, 0.16, yari * 2, { k: [0, 0.07, 0], uv: 2.3, renk: dolu ? 0xf2e6cf : 0xe4d3b4 });
  else {
    T.kutu(dolu ? M.cimen : M.siva, yari * 2, 0.14, yari * 2, { k: [0, 0.05, 0], uv: 2.4, renk: dolu ? CIMEN_ACIK : 0xe2bb80 });
    if (dolu) T.kutu(M.kaldirim, 2.4, 0.05, yari - 2, { k: [0, 0.13, yari / 2 + 1], uv: 2.3, renk: 0xf2e6cf });
  }
  const n = buyuk ? 9 : 7;
  for (let i = 0; i < n; i++) {
    const u = -yari + ((i + 0.5) * yari * 2) / n;
    for (const s of [-1, 1]) {
      // Kapı yolu açık kalsın
      if (!(s > 0 && Math.abs(u) < 1)) T.kutu(M.kesmeTas, (yari * 2) / n - 0.05, 0.34, 0.36, { k: [u, 0.15, s * yari], uv: 1.1, renk: i % 3 ? 0xfff2da : 0xe9dabd });
      T.kutu(M.kesmeTas, 0.36, 0.34, (yari * 2) / n - 0.05, { k: [s * yari, 0.15, u], uv: 1.1, renk: i % 3 ? 0xfff2da : 0xe9dabd });
    }
  }
  T.ust = null;
}

/** Tarla: üç parsel, aralarında su arkı, çevresinde çit */
export function tarlaZemini(T, M) {
  const { x, z, don, en, boy } = TARLA;
  const m = { x, z };
  const pb = boy / 3;
  T.yerles(x, 0, z, don);
  for (let p = 0; p < 3; p++) {
    const v0 = -boy / 2 + pb * p + pb / 2;
    T.kutu(M.siva, en - 0.5, 0.16, pb - 0.7, { k: [0, 0.03, v0], uv: 2.2, renk: 0x9a6a42 });
    for (let i = 0; i < 8; i++) {
      const u = -en / 2 + 0.75 + (i * (en - 1.5)) / 7;
      T.ekle(M.siva, new THREE.CylinderGeometry(0.32, 0.36, pb - 0.9, 5, 1, false).rotateX(Math.PI / 2), { k: [u, 0.04, v0], o: [1, 0.55, 1], uv: 1.6, renk: i % 2 ? 0x8a5a36 : 0x7d5030 });
    }
    if (p < 2) T.ekle(M.su, new THREE.PlaneGeometry(en - 0.3, 0.42).rotateX(-Math.PI / 2), { k: [0, 0.07, v0 + pb / 2], uv: [4, 0.3] });
  }
  T.ust = null;
  const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => dunyaya((a * en) / 2 + a * 0.35, (b * boy) / 2 + b * 0.35, m, don));
  const y = (a, b) => Math.max(0, araziY(a, b));
  // Doğu kenarında (köprü tarafı) giriş açık
  for (let i = 0; i < 4; i++) {
    const a = K[i];
    const b = K[(i + 1) % 4];
    if (i === 1) {
      const orta = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      cit(T, M, a, orta(0.36), { y });
      cit(T, M, orta(0.56), b, { y });
    } else cit(T, M, a, b, { y });
  }
}

/** Dere suyu ve köprüler */
export function dereKur(T, M) {
  const p = yumusakCizgi(DERE, 70);
  const g = seritGeo(p, DERE_YARI + 0.35, 3, (x, z) => {
    let en = Infinity;
    let y = 0;
    for (const q of p) {
      const u = Math.hypot(q.x - x, q.z - z);
      if (u < en) {
        en = u;
        y = araziY(q.x, q.z);
      }
    }
    return y + 0.42;
  });
  T.ekle(M.su, g, {});
  const r = tohumluRastgele(17);
  for (let i = 2; i < p.length - 2; i++) {
    if (p[i].x < -62) continue;
    for (const s of [-1, 1]) {
      if (r() < 0.45) continue;
      const dx = p[i + 1].x - p[i].x;
      const dz = p[i + 1].z - p[i].z;
      const l = Math.hypot(dx, dz);
      const u = DERE_YARI + 0.45 + r() * 0.5;
      const x = p[i].x - (dz / l) * u * s;
      const z = p[i].z + (dx / l) * u * s;
      if (KOPRULER.some((k) => Math.hypot(k.x - x, k.z - z) < 2.6)) continue;
      const b = 0.22 + r() * 0.3;
      T.ekle(M.siva, new THREE.IcosahedronGeometry(b, 0), { k: [x, araziY(x, z) + b * 0.3, z], o: [1.2, 0.7, 1], d: [0, r() * 6, 0], renk: r() < 0.5 ? 0xb5aa9a : 0x9d9488 });
    }
  }
  for (const k of KOPRULER) {
    T.yerles(k.x, 0, k.z, k.don);
    for (let i = 0; i < 13; i++) {
      const v = -2.5 + (i * 5) / 12;
      T.kutu(M.ahsap, 2.3, 0.1, 0.36, { k: [0, 0.22 + 0.26 * Math.cos((v / 2.5) * (Math.PI / 2)), v], ...ah(i % 2 ? AHSAP : 0xb88f68) });
    }
    for (const s of [-1, 1]) {
      for (const v of [-2.3, 0, 2.3]) T.kutu(M.ahsap, 0.16, 1.2, 0.16, { k: [s * 1.12, 0.5, v], ...ah(KOYU_AHSAP) });
      T.kiris(M.ahsap, [s * 1.12, 0.95, -2.3], [s * 1.12, 1.1, 0], 0.1, ah());
      T.kiris(M.ahsap, [s * 1.12, 1.1, 0], [s * 1.12, 0.95, 2.3], 0.1, ah());
    }
    T.ust = null;
  }
}
