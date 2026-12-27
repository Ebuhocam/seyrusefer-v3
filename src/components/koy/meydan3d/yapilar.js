import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { govdeGeo, gurultu, halkaGeo, kirmaCatiGeo, sivriKemer, tohumluRastgele, yumusakAdim } from "./araclar";

const AHSAP = 0xa9805c;
const KOYU_AHSAP = 0x76543a;

// ---------- ZEMİN VE ARAZİ ----------

/** Halka halka kaldırım, aralarında traverten kuşaklar, ortada çini madalyon */
export function meydanZeminiKur(T, M) {
  const golge = (x, y, z) => {
    const r = Math.hypot(x, z);
    return (0.86 + gurultu(x * 0.55 + 9, z * 0.55) * 0.26) * (1 - 0.3 * yumusakAdim(10.6, 11.9, r));
  };
  const renk = (c, x, y, z) => c.set(0xf0e4cf).lerp(new THREE.Color(0xd3c4a8), gurultu(x * 0.3, z * 0.3 + 5));
  T.ekle(M.madalyon, new THREE.CircleGeometry(2.05, 40), { d: [-Math.PI / 2, 0, 0], k: [0, 0.012, 0] });
  for (const [a, b] of [[2.3, 4.6], [4.95, 7.7], [8.05, 11.7]]) {
    T.ekle(M.kaldirim, halkaGeo(a, b, 72, 4, 2.3), { k: [0, 0.01, 0], golge, boya: renk });
  }
  for (const [a, b] of [[2.05, 2.3], [4.6, 4.95], [7.7, 8.05]]) {
    T.ekle(M.kesmeTas, halkaGeo(a, b, 72, 1, 0.9), { k: [0, 0.012, 0], golge, renk: 0xd9c6a2 });
  }
  // Merkezden dışa sekiz taş ışın
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const g = new THREE.PlaneGeometry(0.27, 9.4);
    T.ekle(M.kesmeTas, g.rotateX(-Math.PI / 2).translate(0, 0, 7).rotateY(a), { k: [0, 0.016, 0], uv: 0.9, golge, renk: 0xd9c6a2 });
  }
  // Oturulacak yükseklikte bordür (güneyde köy yoluna açılır)
  const adet = 44;
  for (let i = 0; i < adet; i++) {
    const a = ((i + 0.5) / adet) * Math.PI * 2;
    if (Math.abs(Math.sin(a)) < 0.19 && Math.cos(a) > 0) continue;
    T.kutu(M.kesmeTas, 1.66, 0.3, 0.42, {
      k: [Math.sin(a) * 11.95, 0.14, Math.cos(a) * 11.95], d: [0, a, 0], uv: 1.1,
      renk: i % 3 ? 0xfff2da : 0xe9dabd, golge: (x, y) => 0.72 + 0.28 * yumusakAdim(0, 0.2, y),
    });
  }
}

const CAMI = { x: -1.6, z: -33 };

export function araziY(x, z) {
  const r = Math.hypot(x, z);
  const tepe = yumusakAdim(25, 66, r) * (2.5 + gurultu(x * 0.045 + 3, z * 0.045 + 8) * 13);
  const c = 1 - yumusakAdim(9, 17, Math.hypot(x - CAMI.x, z - CAMI.z));
  return (tepe + (gurultu(x * 0.3, z * 0.3) - 0.5) * 0.35 * yumusakAdim(20, 30, r)) * (1 - c) + 1.5 * c - 0.02;
}

export function araziKur(T, M) {
  const halkalar = [11.7, 12.6, 13.6, 14.8, 16.2, 18, 20, 22.5, 25.5, 29, 33, 38, 44, 51, 59, 68, 80, 96];
  const dilim = 112;
  const konum = [];
  const uv = [];
  const sira = [];
  for (const r of halkalar) {
    for (let j = 0; j <= dilim; j++) {
      const a = (j / dilim) * Math.PI * 2;
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      konum.push(x, araziY(x, z), z);
      uv.push(x / 2.6, z / 2.6);
    }
  }
  for (let i = 0; i < halkalar.length - 1; i++) {
    for (let j = 0; j < dilim; j++) {
      const a = i * (dilim + 1) + j;
      sira.push(a, a + dilim + 1, a + 1, a + 1, a + dilim + 1, a + dilim + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(sira);
  geo.computeVertexNormals();
  const cim = [new THREE.Color(0x9fc45a), new THREE.Color(0x7fae48), new THREE.Color(0xc3cb74)];
  const toprak = new THREE.Color(0xe3c497);
  const tarla = [new THREE.Color(0xe8cf7a), new THREE.Color(0xb98f62), new THREE.Color(0x8fb552), new THREE.Color(0xd8c98a)];
  T.ekle(M.cimen, geo, {
    boya: (c, x, y, z) => {
      const r = Math.hypot(x, z);
      const g = gurultu(x * 0.22 + 4, z * 0.22);
      c.copy(cim[0]).lerp(cim[g > 0.5 ? 1 : 2], Math.abs(g - 0.5) * 1.8);
      // Uzak yamaçlarda tarla yamaları
      if (r > 34) {
        const t = Math.floor(gurultu(Math.floor(x / 9) * 3.1, Math.floor(z / 7) * 2.3) * 5.5);
        if (t < 4) c.lerp(tarla[t], 0.62);
      }
      const yol = z > 0 ? 1 - yumusakAdim(1.2, 2.6, Math.abs(x + Math.sin(z * 0.16) * 1.6 - Math.sin(11.7 * 0.16) * 1.6)) : 0;
      const ayak = (1 - yumusakAdim(12.4, 15.5, r)) * (0.35 + g * 0.5);
      c.lerp(toprak, Math.min(1, Math.max(yol, ayak)));
      c.multiplyScalar(1.15);
    },
  });
}

/** Ufuktaki mavi dağlar (sisten etkilenmez, ışık hesabı yok) */
export function daglarKur(scene) {
  const dilim = 120;
  const konum = [];
  const renk = [];
  const sira = [];
  const c = new THREE.Color();
  const katlar = [
    { r: 97, taban: 10, boy: 17, f: 5, renk: 0xa9bccb },
    { r: 94, taban: 6, boy: 12, f: 8, renk: 0x93aba9 },
  ];
  katlar.forEach((k, ki) => {
    const ilk = konum.length / 3;
    for (let j = 0; j <= dilim; j++) {
      const a = (j / dilim) * Math.PI * 2;
      const p = j % dilim;
      const pa = (p / dilim) * Math.PI * 2;
      const h = k.taban + (gurultu(Math.cos(pa) * k.f + 20 + ki * 9, Math.sin(pa) * k.f + 20) * 0.75 + gurultu(Math.cos(pa) * k.f * 4 + 50, Math.sin(pa) * k.f * 4 + 50) * 0.25) * k.boy;
      konum.push(Math.sin(a) * k.r, -6, Math.cos(a) * k.r, Math.sin(a) * k.r, h, Math.cos(a) * k.r);
      c.set(0xe8dcc4);
      renk.push(c.r, c.g, c.b);
      c.set(k.renk);
      renk.push(c.r, c.g, c.b);
      if (j < dilim) {
        const i = ilk + j * 2;
        sira.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
      }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(renk, 3));
  geo.setIndex(sira);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
  m.renderOrder = 4;
  scene.add(m);
}

// ---------- ANADOLU EVİ ----------

function pencere(T, M, { x, y, z, w = 0.62, h = 1.12, donY = 0, kepenk = 0x5f7f86, saksi = 0, r }) {
  const c = Math.cos(donY);
  const s = Math.sin(donY);
  const yer = (px, py, pz) => [x + px * c + pz * s, y + py, z - px * s + pz * c];
  const d = [0, donY, 0];
  T.kutu(M.cam, w, h, 0.04, { k: yer(0, 0, 0.0), d, renk: 0x4b5c66 });
  for (const sx of [-1, 1]) T.kutu(M.ahsap, 0.09, h + 0.18, 0.13, { k: yer(sx * (w / 2 + 0.03), 0, 0.03), d, uv: 1.2, damar: true, renk: KOYU_AHSAP });
  T.kutu(M.ahsap, w + 0.3, 0.1, 0.17, { k: yer(0, h / 2 + 0.06, 0.04), d, uv: 1.2, damar: true, renk: KOYU_AHSAP });
  T.kutu(M.ahsap, w + 0.34, 0.08, 0.26, { k: yer(0, -h / 2 - 0.05, 0.08), d, uv: 1.2, damar: true, renk: KOYU_AHSAP });
  T.kutu(M.ahsap, 0.045, h, 0.06, { k: yer(0, 0, 0.03), d, uv: 1.2, damar: true, renk: AHSAP });
  T.kutu(M.ahsap, w, 0.045, 0.06, { k: yer(0, h * 0.17, 0.03), d, uv: 1.2, damar: true, renk: AHSAP });
  if (kepenk) {
    for (const sx of [-1, 1]) {
      const kx = sx * (w / 2 + 0.1 + w * 0.25);
      T.kutu(M.ahsap, w * 0.5, h + 0.06, 0.05, { k: yer(kx, 0, 0.06), d, uv: 0.9, damar: true, renk: kepenk });
      for (const ky of [-h * 0.3, h * 0.3]) T.kutu(M.ahsap, w * 0.46, 0.07, 0.08, { k: yer(kx, ky, 0.065), d, uv: 1.2, damar: true, renk: kepenk, golge: () => 0.8 });
    }
  }
  if (saksi) {
    T.kutu(M.duz, w * 0.9, 0.17, 0.18, { k: yer(0, -h / 2 + 0.07, 0.17), d, renk: 0xb1552f });
    for (let i = 0; i < 6; i++) {
      const px = (r() - 0.5) * w * 0.8;
      T.ekle(M.duz, new THREE.IcosahedronGeometry(0.075 + r() * 0.04, 0), { k: yer(px, -h / 2 + 0.2 + r() * 0.08, 0.17), renk: 0x4f7f34 });
      T.ekle(M.duz, new THREE.IcosahedronGeometry(0.05 + r() * 0.025, 0), { k: yer(px + 0.03, -h / 2 + 0.29 + r() * 0.08, 0.2), renk: saksi });
    }
  }
}

function cati(T, M, { w, d, h, y, z = 0, renk = 0xffffff, ayrinti = true }) {
  const { geo, kose: n } = kirmaCatiGeo(w, d, h, 1.5);
  T.ekle(M.kiremit, geo, { k: [0, y, z], renk, golge: (px, py) => 0.82 + 0.2 * yumusakAdim(y, y + h, py) });
  const k = (p, dy = 0.02) => [p[0], p[1] + y + dy, p[2] + z];
  T.boru(M.duz, k(n.M1), k(n.M2), 0.1, { renk: 0xb2603a });
  if (!ayrinti) return;
  for (const [a, b] of [[n.A, n.M1], [n.D, n.M1], [n.B, n.M2], [n.C, n.M2]]) T.boru(M.duz, k(a), k(b), 0.085, { renk: 0xa85733 });
  // Saçak altı tahtası ve alın pervazı
  T.kutu(M.ahsap, w - 0.06, 0.06, d - 0.06, { k: [0, y - 0.04, z], uv: 1.3, renk: 0x8d6a4c, golge: () => 0.62 });
  for (const s of [-1, 1]) {
    T.kutu(M.ahsap, w, 0.13, 0.06, { k: [0, y - 0.02, z + (s * d) / 2], uv: 1.2, damar: true, renk: KOYU_AHSAP });
    T.kutu(M.ahsap, 0.06, 0.13, d, { k: [(s * w) / 2, y - 0.02, z], uv: 1.2, damar: true, renk: KOYU_AHSAP });
  }
  // Saçak ucunda yuvarlak kiremit dizisi: çatının kenarı düz çizgi gibi durmasın
  const uc = (px, pz, don) => {
    const g = new THREE.CylinderGeometry(0.075, 0.085, 0.3, 5, 1, true, -Math.PI / 2, Math.PI);
    T.ekle(M.duz, g.rotateX(Math.PI / 2 - 0.45), { k: [px, y + 0.06, pz], d: [0, don, 0], renk: 0xb4623b, golge: () => 0.9 });
  };
  const ara = M.hafif ? 0.3 : 0.21;
  for (let px = -w / 2 + 0.12; px < w / 2; px += ara) uc(px, z + d / 2, 0);
  for (let pz = -d / 2 + 0.12; pz < d / 2; pz += ara) {
    uc(w / 2, z + pz, Math.PI / 2);
    uc(-w / 2, z + pz, -Math.PI / 2);
  }
}

export function evKur(T, M, { w = 5.2, d = 4.4, siva = 0xfff6e6, kepenk = 0x5f7f86, kapi = 0x8a5a3a, cumba = 0, capraz = true, cicek = 0xe03a34, tohum = 1 }) {
  const r = tohumluRastgele(tohum);
  const h1 = 2.55;
  const h2 = 2.55;
  const on = d / 2;
  const cik = 0.28; // üst katın dışa taşması
  const tasGolge = (x, y) => (0.62 + 0.38 * yumusakAdim(0, 0.8, y)) * (1 - 0.42 * yumusakAdim(h1 - 0.8, h1, y));
  // Taş zemin kat, subasman ve köşe taşları
  T.kutu(M.tas, w, h1, d, { k: [0, h1 / 2, 0], uv: 1.9, golge: tasGolge }, 6);
  T.kutu(M.kesmeTas, w + 0.16, 0.34, d + 0.16, { k: [0, 0.17, 0], uv: 1.2, golge: (x, y) => 0.62 + 0.38 * yumusakAdim(0, 0.34, y) });
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const uz = i % 2 ? 0.34 : 0.52;
      T.kutu(M.kesmeTas, uz, 0.33, 0.3, { k: [sx * (w / 2 - uz / 2 + 0.04), 0.52 + i * 0.36, on - 0.1], uv: 1.1, renk: 0xffeed0, golge: tasGolge });
    }
  }
  // Sivri kemerli kapı
  const kx = cumba === 0 ? 0 : -cumba * w * 0.22;
  const cerceve = sivriKemer(new THREE.Shape(), 1.62, 2.34);
  cerceve.holes.push(sivriKemer(new THREE.Path(), 1.12, 2.04, 0.01));
  T.ekle(M.kesmeTas, new THREE.ExtrudeGeometry(cerceve, { depth: 0.2, bevelEnabled: false, curveSegments: 6 }), { k: [kx, 0, on - 0.02], uv: 1.1, renk: 0xffefd2, golge: (x, y) => 0.7 + 0.3 * yumusakAdim(0, 0.6, y) });
  T.ekle(M.ahsap, new THREE.ShapeGeometry(sivriKemer(new THREE.Shape(), 1.14, 2.05), 6), { k: [kx, 0, on + 0.05], uv: 1.1, damar: true, renk: kapi, golge: (x, y) => 1 - 0.35 * yumusakAdim(1.4, 2.05, y) });
  T.kutu(M.ahsap, 0.05, 1.95, 0.05, { k: [kx, 0.98, on + 0.07], uv: 1.2, damar: true, renk: KOYU_AHSAP });
  for (const y of [0.45, 1.05, 1.6]) for (const sx of [-1, 1]) T.kutu(M.ahsap, 0.46, 0.08, 0.04, { k: [kx + sx * 0.28, y, on + 0.07], uv: 1.2, damar: true, renk: KOYU_AHSAP });
  for (const sx of [-1, 1]) T.ekle(M.pirinc, new THREE.TorusGeometry(0.055, 0.013, 5, 10), { k: [kx + sx * 0.12, 1.12, on + 0.1], renk: 0xd8a84a });
  T.kutu(M.kesmeTas, 1.9, 0.15, 0.62, { k: [kx, 0.075, on + 0.34], uv: 1.1, renk: 0xffefd2 });
  // Zemin katta demir parmaklıklı küçük pencereler
  for (const sx of [-1, 1]) {
    const x = sx * w * 0.34;
    if (Math.abs(x - kx) < 1.25) continue;
    T.kutu(M.cam, 0.5, 0.62, 0.05, { k: [x, 1.35, on + 0.01], renk: 0x39434a });
    T.kutu(M.kesmeTas, 0.78, 0.16, 0.12, { k: [x, 1.75, on + 0.03], uv: 1.1, renk: 0xffefd2 });
    T.kutu(M.kesmeTas, 0.72, 0.12, 0.16, { k: [x, 0.99, on + 0.04], uv: 1.1, renk: 0xffefd2 });
    for (const bx of [-0.15, 0, 0.15]) T.kutu(M.duz, 0.025, 0.64, 0.025, { k: [x + bx, 1.35, on + 0.06], renk: 0x2a2623 });
  }

  // Çıkma kirişleri ve hatıl
  for (let x = -w / 2 + 0.1; x <= w / 2; x += 0.52) T.kutu(M.ahsap, 0.13, 0.15, 0.5, { k: [x, h1 - 0.06, on + 0.16], uv: 1.1, damar: true, renk: KOYU_AHSAP, golge: () => 0.8 });
  const uw = w + cik * 2;
  const ud = d + cik * 2;
  const uz = on + cik;
  T.kutu(M.ahsap, uw + 0.1, 0.17, ud + 0.1, { k: [0, h1 + 0.08, 0], uv: 1.1, damar: true, renk: KOYU_AHSAP });
  // Sıvalı üst kat
  const y0 = h1 + 0.16;
  const sivaGolge = (x, y) => (1 - 0.5 * yumusakAdim(y0 + h2 - 0.9, y0 + h2, y)) * (0.9 + 0.1 * yumusakAdim(y0, y0 + 0.5, y));
  T.kutu(M.siva, uw, h2, ud, { k: [0, y0 + h2 / 2, 0], uv: 2.6, renk: siva, golge: sivaGolge }, 6);
  // Hımış ahşap çatkı
  const f = uz + 0.02;
  const ka = { uv: 1.1, renk: KOYU_AHSAP, golge: sivaGolge };
  for (const x of [-uw / 2 + 0.07, uw / 2 - 0.07]) {
    T.kiris(M.ahsap, [x, y0, f - 0.02], [x, y0 + h2, f - 0.02], 0.15, ka);
    T.kiris(M.ahsap, [x, y0, -uz], [x, y0 + h2, -uz], 0.15, ka);
  }
  T.kiris(M.ahsap, [-uw / 2, y0 + h2 - 0.08, f], [uw / 2, y0 + h2 - 0.08, f], 0.13, ka);
  T.kiris(M.ahsap, [-uw / 2, y0 + 0.52, f], [uw / 2, y0 + 0.52, f], 0.09, ka);

  // Cumba: eliböğründelerle taşınan çıkma
  const cw = w * 0.42;
  const cx = cumba * w * 0.24;
  const cd = 0.72;
  const cz = uz + cd / 2;
  const cy = y0 + 0.02;
  const ch = h2 - 0.12;
  T.kutu(M.siva, cw, ch, cd, { k: [cx, cy + ch / 2, cz], uv: 2.6, renk: siva, golge: sivaGolge }, 6);
  T.kutu(M.ahsap, cw + 0.12, 0.14, cd + 0.1, { k: [cx, cy, cz], uv: 1.1, damar: true, renk: KOYU_AHSAP });
  T.kutu(M.ahsap, cw + 0.08, 0.12, cd + 0.06, { k: [cx, cy + ch - 0.05, cz], uv: 1.1, damar: true, renk: KOYU_AHSAP, golge: () => 0.7 });
  for (const sx of [-1, 0, 1]) {
    const x = cx + sx * (cw / 2 - 0.1);
    T.kiris(M.ahsap, [x, h1 - 0.95, on], [x, cy - 0.04, uz + cd - 0.06], 0.11, { uv: 1.1, renk: AHSAP, golge: () => 0.85 });
    if (sx) T.kiris(M.ahsap, [cx + sx * (cw / 2 - 0.05), cy, uz + cd], [cx + sx * (cw / 2 - 0.05), cy + ch, uz + cd], 0.12, ka);
  }
  const py = y0 + 1.36;
  for (const sx of [-1, 1]) pencere(T, M, { x: cx + sx * cw * 0.235, y: py, z: uz + cd + 0.03, w: 0.6, h: 1.15, kepenk: 0, saksi: sx < 0 ? cicek : 0, r });
  for (const sx of [-1, 1]) pencere(T, M, { x: cx + sx * (cw / 2 + 0.03), y: py, z: cz, w: 0.4, h: 1.1, donY: (sx * Math.PI) / 2, kepenk: 0, r });

  // Cumbanın yanındaki pencereler ve çaprazlar
  for (const sx of [-1, 1]) {
    const ic = cx + sx * (cw / 2);
    const dis = (sx * uw) / 2;
    const bos = Math.abs(dis - ic);
    if (bos < 1.15) continue;
    const orta = (ic + dis) / 2;
    if (bos > 2.3) {
      pencere(T, M, { x: orta - sx * 0.62, y: py, z: f + 0.01, kepenk, saksi: cicek, r, w: 0.5 });
      pencere(T, M, { x: orta + sx * 0.62, y: py, z: f + 0.01, kepenk, r, w: 0.5 });
    } else {
      pencere(T, M, { x: orta, y: py, z: f + 0.01, kepenk, saksi: r() < 0.6 ? cicek : 0, r, w: Math.min(0.62, bos * 0.36) });
    }
    if (capraz) {
      T.kiris(M.ahsap, [dis - sx * 0.12, y0 + 0.02, f], [dis - sx * 0.62, y0 + 0.5, f], 0.07, ka);
      T.kiris(M.ahsap, [ic + sx * 0.08, y0 + 0.02, f], [ic + sx * 0.5, y0 + 0.5, f], 0.07, ka);
    }
  }
  for (const sx of [-1, 1]) {
    for (const pz of [-0.95, 0.95]) pencere(T, M, { x: sx * (uw / 2 + 0.02), y: py, z: pz, donY: (sx * Math.PI) / 2, kepenk, r, w: 0.55 });
  }

  // Kiremit çatı, geniş saçak, baca
  const cyat = y0 + h2 + 0.06;
  cati(T, M, { w: uw + 1.7, d: ud + 1.9, h: 1.55, y: cyat, z: 0.12, renk: [0xffffff, 0xffe3d0, 0xf2d9c9][Math.floor(r() * 3)] });
  const bx = (r() < 0.5 ? -1 : 1) * w * 0.2;
  T.kutu(M.siva, 0.5, 1.5, 0.5, { k: [bx, cyat + 1.35, -0.5], uv: 2.2, renk: siva, golge: () => 0.92 });
  T.kutu(M.kesmeTas, 0.64, 0.1, 0.64, { k: [bx, cyat + 2.12, -0.5], uv: 1.1 });
  for (const ax of [-0.2, 0.2]) for (const az of [-0.2, 0.2]) T.kutu(M.siva, 0.09, 0.22, 0.09, { k: [bx + ax, cyat + 2.26, -0.5 + az], uv: 1 });
  T.ekle(M.kiremit, new THREE.ConeGeometry(0.52, 0.3, 4), { k: [bx, cyat + 2.52, -0.5], d: [0, Math.PI / 4, 0] });
  return { baca: [bx, cyat + 2.6, -0.5] };
}

/** Uzaktaki evler: aynı dil, çok daha az parça */
export function uzakEvKur(T, M, { w, d, siva, r }) {
  T.kutu(M.tas, w, 2.2, d, { k: [0, 1, 0], uv: 1.9, golge: (x, y) => 0.7 + 0.3 * yumusakAdim(0, 0.9, y) }, 3);
  T.kutu(M.siva, w + 0.4, 2.3, d + 0.4, { k: [0, 3.2, 0], uv: 2.6, renk: siva, golge: (x, y) => 1 - 0.4 * yumusakAdim(3.6, 4.35, y) }, 4);
  T.kutu(M.ahsap, w + 0.5, 0.16, d + 0.5, { k: [0, 2.08, 0], uv: 1.1, damar: true, renk: KOYU_AHSAP });
  const on = d / 2 + 0.22;
  for (const x of [-w * 0.3, 0, w * 0.3]) {
    T.kutu(M.ahsap, 0.72, 1.14, 0.06, { k: [x, 3.25, on], uv: 1.1, renk: KOYU_AHSAP });
    T.kutu(M.cam, 0.52, 0.94, 0.06, { k: [x, 3.25, on + 0.02], renk: 0x4b5c66 });
  }
  T.kutu(M.ahsap, 1, 1.8, 0.08, { k: [0, 0.9, d / 2 + 0.03], uv: 1.1, renk: 0x8a5a3a });
  cati(T, M, { w: w + 1.7, d: d + 1.7, h: 1.4, y: 4.4, ayrinti: false, renk: r() < 0.5 ? 0xffffff : 0xffe0cc });
  T.kutu(M.siva, 0.45, 1.2, 0.45, { k: [w * 0.2, 5.6, -0.4], uv: 2, renk: siva });
}

/** Avlu duvarı: moloz taş, üstü kiremit harpuşta */
export function avluDuvariKur(T, M, a, b, h = 1.45) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const boy = Math.hypot(dx, dz);
  if (boy < 0.4) return;
  T.yerles((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, -Math.atan2(dz, dx));
  T.kutu(M.tas, boy, h, 0.42, { k: [0, h / 2, 0], uv: 1.9, golge: (x, y) => 0.62 + 0.38 * yumusakAdim(0, 0.7, y) }, 4);
  const { geo } = kirmaCatiGeo(boy + 0.1, 0.78, 0.26, 1.5);
  T.ekle(M.kiremit, geo, { k: [0, h, 0] });
  T.boru(M.duz, [-boy / 2, h + 0.26, 0], [boy / 2, h + 0.26, 0], 0.07, { renk: 0xb2603a });
}

// ---------- CAMİ (kuzeyde, evlerin arasından görünür) ----------

function alem(T, M, x, y, z, b = 1) {
  T.ekle(M.pirinc, new THREE.CylinderGeometry(0.025 * b, 0.05 * b, 0.6 * b, 6), { k: [x, y + 0.3 * b, z], renk: 0xe2b04a });
  T.ekle(M.pirinc, new THREE.SphereGeometry(0.1 * b, 8, 6), { k: [x, y + 0.18 * b, z], renk: 0xe2b04a });
  T.ekle(M.pirinc, new THREE.SphereGeometry(0.07 * b, 8, 6), { k: [x, y + 0.4 * b, z], renk: 0xe2b04a });
  T.ekle(M.pirinc, new THREE.TorusGeometry(0.13 * b, 0.028 * b, 5, 14, Math.PI * 1.5), { k: [x, y + 0.76 * b, z], d: [0, 0, Math.PI * 0.75], renk: 0xe2b04a });
}

function kursunKubbe(T, M, x, y, z, r, dilim = 20) {
  const g = new THREE.SphereGeometry(r, dilim, 9, 0, Math.PI * 2, 0, Math.PI / 2);
  g.scale(1, 0.92, 1);
  T.ekle(M.kursun, g, { k: [x, y, z], renk: 0x8b9aa0, boya: (c, px, py, pz, i) => c.set(i % (dilim + 1) % 2 ? 0x8596a0 : 0x9fb0b6) });
}

export function camiKur(T, M) {
  const y0 = 1.45;
  T.yerles(CAMI.x, y0, CAMI.z, Math.atan2(-CAMI.x, -CAMI.z));
  const tas = { uv: 1.5, renk: 0xfff0d6 };
  const tg = (x, y) => 0.75 + 0.25 * yumusakAdim(0, 1.6, y);
  T.kutu(M.kesmeTas, 10.6, 0.6, 12.4, { k: [0, 0, 0.8], ...tas });
  T.kutu(M.kesmeTas, 9.4, 6, 9.4, { k: [0, 3.2, 0], ...tas, golge: tg }, 4);
  T.kutu(M.kesmeTas, 9.8, 0.28, 9.8, { k: [0, 6.25, 0], ...tas });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(4.25, 4.45, 1.5, 16), { k: [0, 7.1, 0], uv: 1.5, renk: 0xfff0d6 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    T.kutu(M.cam, 0.46, 0.8, 0.12, { k: [Math.sin(a) * 4.32, 7.15, Math.cos(a) * 4.32], d: [0, a, 0], renk: 0x39525c });
  }
  kursunKubbe(T, M, 0, 7.8, 0, 4.25, 28);
  alem(T, M, 0, 11.7, 0, 1.7);
  // Son cemaat yeri: üç kemer, üç küçük kubbe
  for (let i = -1; i <= 1; i++) {
    const kemer = new THREE.Shape();
    kemer.moveTo(-1.55, 0);
    kemer.lineTo(1.55, 0);
    kemer.lineTo(1.55, 4.3);
    kemer.lineTo(-1.55, 4.3);
    kemer.closePath();
    kemer.holes.push(sivriKemer(new THREE.Path(), 2.55, 3.65, 0.01));
    T.ekle(M.kesmeTas, new THREE.ExtrudeGeometry(kemer, { depth: 0.4, bevelEnabled: false, curveSegments: 6 }), { k: [i * 3.1, 0.3, 6.3], ...tas });
    kursunKubbe(T, M, i * 3.1, 4.7, 5.5, 1.35, 14);
    alem(T, M, i * 3.1, 5.9, 5.5, 0.7);
  }
  T.kutu(M.kesmeTas, 9.5, 0.16, 2.1, { k: [0, 4.65, 5.6], ...tas });
  T.kutu(M.ahsap, 1.7, 2.9, 0.1, { k: [0, 1.75, 4.76], uv: 1.2, damar: true, renk: 0x8a5a3a });
  T.kutu(M.cini, 2.3, 0.7, 0.1, { k: [0, 3.6, 4.76], uv: 0.7 });
  for (const sx of [-1, 1]) T.kutu(M.cam, 1.1, 1.7, 0.1, { k: [sx * 3.1, 2.3, 4.74], renk: 0x39525c });
  // Minare
  const mx = 5.6;
  const mz = 3.4;
  T.kutu(M.kesmeTas, 2, 5.4, 2, { k: [mx, 2.7, mz], ...tas });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.72, 1.3, 1.3, 12), { k: [mx, 6, mz], uv: 1.5, renk: 0xfff0d6 });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.62, 0.72, 7.4, 12), { k: [mx, 10.2, mz], uv: 1.5, renk: 0xfff0d6 });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(1.12, 0.66, 0.7, 12), { k: [mx, 13.9, mz], uv: 1.1, renk: 0xffe8c4, golge: (x, y) => 0.6 + 0.4 * yumusakAdim(13.5, 14.3, y) });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(1.14, 1.14, 0.62, 12, 1, true), { k: [mx, 14.55, mz], uv: 1.1, renk: 0xfff0d6 });
  T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.52, 0.56, 2.6, 12), { k: [mx, 15.4, mz], uv: 1.5, renk: 0xfff0d6 });
  T.ekle(M.kursun, new THREE.ConeGeometry(0.72, 2.7, 12), { k: [mx, 18, mz], renk: 0x8b9aa0 });
  alem(T, M, mx, 19.3, mz, 1.3);
}

// ---------- ŞADIRVAN ----------

export function sadirvanKur(T, M, x, z) {
  T.yerles(x, 0, z, 0);
  const sekiz = (r1, r2, h) => new THREE.CylinderGeometry(r1, r2, h, 8).rotateY(Math.PI / 8);
  const mermer = 0xfff6e8;
  T.ekle(M.kesmeTas, sekiz(2.45, 2.52, 0.16), { k: [0, 0.08, 0], uv: 1.1, renk: 0xe6d6ba });
  T.ekle(M.kesmeTas, sekiz(2.18, 2.24, 0.16), { k: [0, 0.24, 0], uv: 1.1, renk: 0xf6e8cd });
  // Hazne: köşeli gövde, çini ve oyma panolar
  T.ekle(M.kesmeTas, sekiz(1.12, 1.16, 1.06), { k: [0, 0.85, 0], uv: 1.2, renk: mermer, golge: (px, y) => 0.72 + 0.28 * yumusakAdim(0.3, 0.8, y) });
  T.ekle(M.kesmeTas, sekiz(1.27, 1.17, 0.13), { k: [0, 1.4, 0], uv: 1.2, renk: mermer });
  T.ekle(M.kesmeTas, new THREE.RingGeometry(1.0, 1.27, 8).rotateX(-Math.PI / 2).rotateY(Math.PI / 8), { k: [0, 1.47, 0], uv: 1.2, renk: mermer });
  T.ekle(M.su, new THREE.CircleGeometry(1.03, 24).rotateX(-Math.PI / 2), { k: [0, 1.43, 0], uv: [1.4, 1.4] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const s = Math.sin(a);
    const c = Math.cos(a);
    const ic = 1.066;
    const pano = sivriKemer(new THREE.Shape(), 0.6, 0.86);
    pano.holes.push(sivriKemer(new THREE.Path(), 0.48, 0.77, 0.05));
    T.ekle(M.kesmeTas, new THREE.ExtrudeGeometry(pano, { depth: 0.05, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, ic).rotateY(a), { k: [0, 0.42, 0], uv: 1.2, renk: mermer });
    T.ekle(M.cini, new THREE.ShapeGeometry(sivriKemer(new THREE.Shape(), 0.5, 0.78, 0.04), 5).translate(0, 0, ic + 0.012).rotateY(a), { k: [0, 0.42, 0], uv: [2.6, 2.6] });
    // Pirinç musluk
    T.boru(M.pirinc, [s * ic, 0.95, c * ic], [s * 1.27, 0.95, c * 1.27], 0.026, { renk: 0xe2b04a });
    T.boru(M.pirinc, [s * 1.26, 0.97, c * 1.26], [s * 1.28, 0.87, c * 1.28], 0.022, { renk: 0xe2b04a });
    T.ekle(M.pirinc, new THREE.SphereGeometry(0.034, 6, 5), { k: [s * 1.19, 1.0, c * 1.19], renk: 0xe2b04a });
    // Musluktan akan su
    const akis = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 1.28, 0.87, c * 1.28), new THREE.Vector3(s * 1.33, 0.7, c * 1.33), new THREE.Vector3(s * 1.35, 0.36, c * 1.35)), 6, 0.017, 5);
    T.ekle(M.akis, akis, { uv: [1, 1] });
    // Fıskiyeden hazneye kavis
    const fis = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 0.05, 1.98, c * 0.05), new THREE.Vector3(s * 0.36, 2.42, c * 0.36), new THREE.Vector3(s * 0.62, 1.44, c * 0.62)), 9, 0.015, 5);
    T.ekle(M.akis, fis, { uv: [1.5, 1] });
    // Oturak taşları
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.17, 0.2, 0.32, 8), { k: [s * 1.72, 0.48, c * 1.72], uv: 1.1, renk: 0xf6e8cd });
  }
  // Su oluğu
  T.ekle(M.su, new THREE.RingGeometry(1.2, 1.5, 24).rotateX(-Math.PI / 2), { k: [0, 0.335, 0], uv: [2, 2] });
  T.ekle(M.kesmeTas, new THREE.TorusGeometry(1.54, 0.055, 5, 8).rotateX(Math.PI / 2).rotateY(Math.PI / 8), { k: [0, 0.35, 0], uv: 1.1, renk: mermer });
  // Fıskiye çanağı
  T.ekle(M.kesmeTas, new THREE.LatheGeometry([[0, 1.3], [0.16, 1.3], [0.08, 1.45], [0.07, 1.7], [0.13, 1.78], [0.3, 1.88], [0.33, 1.93], [0.26, 1.92], [0, 1.88]].map(([a, b]) => new THREE.Vector2(a, b)), 14), { uv: [1, 1], renk: mermer });

  // Sekiz mermer sütun, sivri kemerler
  const R = 2.0;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const sx = Math.sin(a) * R;
    const sz = Math.cos(a) * R;
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.085, 0.1, 1.95, 10), { k: [sx, 1.4, sz], uv: 1.1, renk: 0xfffaf0 });
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.14, 0.15, 0.14, 8), { k: [sx, 0.39, sz], uv: 1.1, renk: 0xf0e0c2 });
    T.ekle(M.kesmeTas, new THREE.CylinderGeometry(0.19, 0.1, 0.2, 8), { k: [sx, 2.44, sz], uv: 1.1, renk: 0xffeccb });
    const w = 2 * R * Math.sin(Math.PI / 8);
    const kemer = new THREE.Shape();
    kemer.moveTo(-w / 2, 0);
    kemer.lineTo(w / 2, 0);
    kemer.lineTo(w / 2, 0.98);
    kemer.lineTo(-w / 2, 0.98);
    kemer.closePath();
    kemer.holes.push(sivriKemer(new THREE.Path(), w - 0.2, 0.8, 0.003));
    const b = (i / 8) * Math.PI * 2;
    const rr = R * Math.cos(Math.PI / 8);
    T.ekle(M.kesmeTas, new THREE.ExtrudeGeometry(kemer, { depth: 0.16, bevelEnabled: false, curveSegments: 7 }).translate(0, 2.52, rr - 0.08).rotateY(b), { uv: 1.1, renk: 0xffefd2 });
    T.ekle(M.cini, new THREE.PlaneGeometry(w - 0.06, 0.14).translate(0, 3.42, rr + 0.086).rotateY(b), { uv: [5, 0.5] });
  }
  // Ahşap saçak + kurşun kubbe
  T.ekle(M.ahsap, sekiz(2.62, 2.16, 0.16), { k: [0, 3.56, 0], uv: 1.1, renk: 0x9a6f4c, golge: () => 0.78 });
  T.ekle(M.ahsap, sekiz(2.66, 2.66, 0.1), { k: [0, 3.68, 0], uv: 1.1, renk: KOYU_AHSAP });
  const etek = new THREE.CylinderGeometry(1.72, 2.68, 0.5, 8, 1, true).rotateY(Math.PI / 8);
  T.ekle(M.kursun, etek, { k: [0, 3.98, 0], renk: 0x8b9aa0 });
  T.ekle(M.kesmeTas, sekiz(1.6, 1.66, 0.26), { k: [0, 4.32, 0], uv: 1.1, renk: 0xffefd2 });
  kursunKubbe(T, M, 0, 4.44, 0, 1.58, 24);
  alem(T, M, 0, 5.86, 0, 1);
}

// ---------- ULU ÇINAR ----------

/** Yaprak kartlarını biriktirir; tek InstancedMesh olur */
export class YaprakListesi {
  constructor(tohum = 3) {
    this.liste = [];
    this.r = tohumluRastgele(tohum);
  }

  top(merkez, yaricap, adet, boy, renkler, tac = null) {
    const r = this.r;
    const t = tac ?? { m: merkez, y: yaricap };
    for (let i = 0; i < adet; i++) {
      const u = r() * 2 - 1;
      const a = r() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const d = 0.62 + r() * 0.42;
      const p = [merkez[0] + Math.cos(a) * s * yaricap[0] * d, merkez[1] + u * yaricap[1] * d, merkez[2] + Math.sin(a) * s * yaricap[2] * d];
      const n = new THREE.Vector3((p[0] - t.m[0]) / t.y[0], (p[1] - t.m[1]) / t.y[1] + 0.18, (p[2] - t.m[2]) / t.y[2]).normalize();
      // Tacın altı ve içi gölgede kalır
      const isik = 0.5 + 0.5 * yumusakAdim(-0.7, 0.65, n.y) + (r() - 0.5) * 0.14;
      const renk = new THREE.Color(renkler[Math.floor(r() * renkler.length)]).multiplyScalar(isik);
      this.liste.push({ p, n, boy: boy * (0.75 + r() * 0.5), renk, d: [r() * 6.28, r() * 6.28, r() * 6.28] });
    }
  }

  bitir(scene, malzeme, { oran = 1, golge = true } = {}) {
    const secilen = this.liste.filter((_, i) => (i * 0.6180339) % 1 < oran);
    const geo = new THREE.PlaneGeometry(1, 1);
    const ikinci = new THREE.PlaneGeometry(1, 1).rotateY(Math.PI / 2).rotateX(0.4);
    const birlesik = new THREE.BufferGeometry();
    for (const ad of ["position", "normal", "uv"]) {
      const a = geo.attributes[ad];
      const b = ikinci.attributes[ad];
      const v = new Float32Array(a.array.length + b.array.length);
      v.set(a.array, 0);
      v.set(b.array, a.array.length);
      birlesik.setAttribute(ad, new THREE.BufferAttribute(v, a.itemSize));
    }
    birlesik.setIndex([...geo.index.array, ...[...ikinci.index.array].map((i) => i + 4)]);
    geo.dispose();
    ikinci.dispose();
    return ornekle(scene, birlesik, malzeme, secilen.map((y) => ({ ...y, boy: y.boy / Math.sqrt(Math.max(0.5, oran)) })), golge);
  }
}

/** p, n, boy, renk, d listesinden InstancedMesh kurar (n: ışığın geleceği yüzey yönü) */
export function ornekle(scene, geo, malzeme, liste, golge = false) {
  const m = new THREE.InstancedMesh(geo, malzeme, liste.length);
  const nor = new Float32Array(liste.length * 3);
  const o = new THREE.Object3D();
  liste.forEach((y, i) => {
    o.position.set(...y.p);
    o.rotation.set(...y.d);
    o.scale.setScalar(y.boy);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, y.renk);
    nor.set([y.n.x, y.n.y, y.n.z], i * 3);
  });
  geo.setAttribute("aNormal", new THREE.InstancedBufferAttribute(nor, 3));
  m.castShadow = golge;
  m.receiveShadow = false;
  m.frustumCulled = false;
  scene.add(m);
  return m;
}

const CINAR_YAPRAK = [0xffffff, 0xf3ffd9, 0xe4f3c0, 0xfff6cf, 0xd5e8b0];

export function cinarKur(T, M, yapraklar, x, z) {
  T.yerles(x, 0, z, 0);
  const kab = (ayar) => ({ golge: (px, y) => (0.55 + 0.45 * yumusakAdim(0, 0.9, y)) * (1 - 0.35 * yumusakAdim(3.6, 6, y)), renk: 0xfff0dc, ...ayar });
  T.ekle(M.kabuk, govdeGeo([[0, -0.1, 0], [0.05, 1, 0.02], [-0.08, 2.2, 0.06], [0.05, 3.5, 0]], [0.78, 0.66, 0.58, 0.5], { dilim: 18, boyDilim: 16, kokler: 6, tohum: 2 }), kab());
  const tac = { m: [0, 6.0, 0], y: [5.0, 3.0, 4.8] };
  const dallar = [
    [[0, 2.9, 0], [-1.1, 4.1, 0.5], [-2.5, 4.9, 1.0], [-3.5, 5.6, 1.2]],
    [[0, 3.0, 0], [1.1, 4.1, -0.5], [2.4, 5.1, -0.9], [3.3, 6.0, -1.2]],
    [[0, 3.1, 0], [0.4, 4.3, 1.2], [0.8, 5.0, 2.5], [0.9, 5.7, 3.3]],
    [[0, 3.0, 0], [-0.5, 4.3, -1.1], [-1.0, 5.2, -2.3], [-1.3, 6.0, -3.0]],
    [[0, 3.2, 0], [0.15, 4.8, 0.1], [-0.1, 6.2, 0.2], [0.1, 7.6, 0]],
    [[0, 3.2, 0], [-0.9, 4.7, -0.3], [-1.8, 6.1, -0.6], [-2.2, 7.0, -0.8]],
    [[0, 3.2, 0], [1.0, 4.7, 0.7], [1.9, 5.9, 1.4], [2.4, 6.8, 1.6]],
  ];
  for (let i = 0; i < dallar.length; i++) {
    T.ekle(M.kabuk, govdeGeo(dallar[i], [0.36, 0.25, 0.16, 0.07], { dilim: 8, boyDilim: 7, tohum: i + 5 }), kab());
    const u = dallar[i][2];
    const uc = dallar[i][3];
    for (const [ex, ey, ez] of [[0.9, 0.5, 0.7], [-0.7, 0.4, -0.9]]) {
      T.ekle(M.kabuk, govdeGeo([u, [u[0] + ex * 0.6, u[1] + ey * 0.6, u[2] + ez * 0.6], [u[0] + ex * 1.3, u[1] + ey * 1.5, u[2] + ez * 1.3]], [0.13, 0.08, 0.03], { dilim: 5, boyDilim: 4, tohum: i + 9 }), kab());
    }
    yapraklar.top([x + uc[0], uc[1] + 0.2, z + uc[2]], [1.75, 1.15, 1.75], 74, 1.15, CINAR_YAPRAK, { m: [x + tac.m[0], tac.m[1], z + tac.m[2]], y: tac.y });
    yapraklar.top([x + u[0] * 0.9, u[1] + 0.7, z + u[2] * 0.9], [1.3, 0.75, 1.3], 26, 1.05, CINAR_YAPRAK, { m: [x + tac.m[0], tac.m[1], z + tac.m[2]], y: tac.y });
  }
  // Daldan sarkan pirinç fenerler
  for (const [fx, fy, fz] of [[-1.7, 3.05, 1.3], [0.7, 3.15, 2.0], [1.75, 3.2, -0.6]]) {
    T.boru(M.duz, [fx, fy + 0.2, fz], [fx, fy + 1.9, fz], 0.012, { renk: 0x3a2b1c }, 4);
    T.ekle(M.fener, new THREE.CylinderGeometry(0.085, 0.085, 0.2, 6), { k: [fx, fy, fz], renk: 0xffe2a0 });
    T.ekle(M.pirinc, new THREE.ConeGeometry(0.14, 0.12, 6), { k: [fx, fy + 0.16, fz], renk: 0xc8932f });
    T.ekle(M.pirinc, new THREE.CylinderGeometry(0.11, 0.09, 0.04, 6), { k: [fx, fy - 0.12, fz], renk: 0xc8932f });
  }
}

/** Çınar altı sediri: sırtı gövdeye dayalı, yüzü meydana dönük */
export function sedirKur(T, M, x, z, don) {
  T.yerles(x, 0, z, don);
  const ah = { uv: 1.0, damar: true, renk: 0xb98a62 };
  T.kutu(M.ahsap, 2.7, 0.09, 1.08, { k: [0, 0.4, 0], ...ah });
  T.kutu(M.ahsap, 2.7, 0.15, 0.07, { k: [0, 0.3, 0.5], ...ah, renk: AHSAP });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.13, 0.42, 0.13, { k: [sx * 1.25, 0.21, sz * 0.44], ...ah, renk: KOYU_AHSAP });
  for (let i = 0; i <= 12; i++) T.ekle(M.ahsap, new THREE.CylinderGeometry(0.026, 0.026, 0.44, 6), { k: [-1.28 + i * 0.2133, 0.66, -0.5], uv: 0.8, renk: AHSAP });
  T.kutu(M.ahsap, 2.72, 0.08, 0.09, { k: [0, 0.91, -0.5], ...ah, renk: KOYU_AHSAP });
  for (const sx of [-1, 1]) {
    for (let i = 0; i <= 4; i++) T.ekle(M.ahsap, new THREE.CylinderGeometry(0.024, 0.024, 0.28, 6), { k: [sx * 1.3, 0.58, -0.4 + i * 0.2], uv: 0.8, renk: AHSAP });
    T.kutu(M.ahsap, 0.08, 0.07, 1.04, { k: [sx * 1.3, 0.75, 0], ...ah, renk: KOYU_AHSAP });
  }
  // Minder, öne sarkan kilim, yastıklar
  T.ekle(M.duz, new RoundedBoxGeometry(2.5, 0.12, 0.94, 2, 0.05), { k: [0, 0.5, 0], renk: 0x7d2320 });
  const kilim = new THREE.PlaneGeometry(1.5, 1.35, 1, 10);
  const p = kilim.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = 0.675 - p.getY(i); // 0 arka .. 1.35 ön uç
    const oturan = Math.min(t, 0.96);
    p.setXYZ(i, p.getX(i), 0.572 - Math.max(0, t - 0.96), -0.46 + oturan + (t > 0.96 ? 0.02 : 0));
  }
  kilim.computeVertexNormals();
  T.ekle(M.kilim, kilim, { k: [0, 0, 0] });
  [[-0.95, 0x1d5a63], [-0.32, 0xc08a2e], [0.32, 0x8e2a24], [0.95, 0x1d5a63]].forEach(([yx, renk]) => {
    T.ekle(M.duz, new RoundedBoxGeometry(0.56, 0.36, 0.16, 2, 0.075), { k: [yx, 0.76, -0.38], d: [-0.2, 0, 0], renk });
  });
}

/** Bakır sini, ince belli bardaklar, semaver */
export function siniKur(T, M, x, z) {
  T.yerles(x, 0, z, 0);
  T.ekle(M.ahsap, new THREE.CylinderGeometry(0.33, 0.27, 0.34, 8), { k: [0, 0.17, 0], uv: 0.8, renk: AHSAP });
  T.ekle(M.pirinc, new THREE.LatheGeometry([[0, 0], [0.42, 0], [0.47, 0.035], [0.45, 0.04], [0.41, 0.012], [0, 0.012]].map(([a, b]) => new THREE.Vector2(a, b)), 24), { k: [0, 0.35, 0], renk: 0xd08a4a });
  const sem = [[0, 0], [0.1, 0], [0.07, 0.05], [0.12, 0.1], [0.13, 0.24], [0.08, 0.32], [0.09, 0.35], [0.03, 0.39], [0.03, 0.44], [0, 0.45]];
  T.ekle(M.pirinc, new THREE.LatheGeometry(sem.map(([a, b]) => new THREE.Vector2(a, b)), 14), { k: [-0.12, 0.362, -0.08], renk: 0xe0a850 });
  for (let i = 0; i < 4; i++) {
    const a = i * 0.8 + 0.2;
    const bx = Math.cos(a) * 0.29;
    const bz = Math.sin(a) * 0.29;
    T.ekle(M.duz, new THREE.CylinderGeometry(0.055, 0.05, 0.012, 10), { k: [bx, 0.37, bz], renk: 0xf2ead8 });
    T.ekle(M.duz, new THREE.CylinderGeometry(0.03, 0.024, 0.075, 8), { k: [bx, 0.415, bz], renk: 0xa23a14 });
  }
}

// ---------- KÜRSÜ, TEZGÂH, KAĞNI, KÜPLER ----------

export function panoKur(T, M, ilanMalzemesi, x, z) {
  T.yerles(x, 0, z, 0);
  for (const sx of [-1, 1]) {
    T.kutu(M.kesmeTas, 0.4, 0.3, 0.4, { k: [sx * 1.05, 0.15, 0], uv: 1.1 });
    T.kiris(M.ahsap, [sx * 1.05, 0.25, 0], [sx * 1.05, 2.5, 0], 0.14, { uv: 1.1, renk: AHSAP });
    T.kiris(M.ahsap, [sx * 1.05, 1.95, 0], [sx * 0.6, 2.42, 0], 0.08, { uv: 1.1, renk: KOYU_AHSAP });
  }
  T.kutu(M.ahsap, 2.1, 1.3, 0.08, { k: [0, 1.52, 0], uv: 1.1, renk: 0xc29a70 });
  T.ekle(ilanMalzemesi, new THREE.PlaneGeometry(1.76, 0.98), { k: [0, 1.54, 0.05] });
  for (const sy of [-1, 1]) T.kutu(M.ahsap, 2.2, 0.1, 0.13, { k: [0, 1.52 + sy * 0.65, 0.01], uv: 1.1, damar: true, renk: KOYU_AHSAP });
  cati(T, M, { w: 2.8, d: 1.1, h: 0.48, y: 2.52 });
  for (const sx of [-1, 1]) {
    T.kutu(M.kesmeTas, 0.42, 0.34, 0.42, { k: [sx * 2.4, 0.17, -0.2], uv: 1.1 });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.045, 0.06, 4.4, 8), { k: [sx * 2.4, 2.3, -0.2], uv: 1.1, renk: KOYU_AHSAP });
    T.ekle(M.pirinc, new THREE.SphereGeometry(0.09, 10, 8), { k: [sx * 2.4, 4.55, -0.2], renk: 0xe2b04a });
    T.ekle(M.pirinc, new THREE.ConeGeometry(0.05, 0.22, 8), { k: [sx * 2.4, 4.7, -0.2], renk: 0xe2b04a });
  }
}

export function tezgahKur(T, M, x, z, mallar, tohum) {
  const r = tohumluRastgele(tohum);
  T.yerles(x, 0, z, Math.atan2(-x, -z));
  const ah = { uv: 1.0, damar: true, renk: AHSAP };
  for (const sx of [-1, 1]) {
    T.kiris(M.ahsap, [sx * 1.35, 0, 0.55], [sx * 1.35, 2.15, 0.55], 0.09, ah);
    T.kiris(M.ahsap, [sx * 1.35, 0, -0.6], [sx * 1.35, 2.65, -0.6], 0.09, ah);
  }
  T.kutu(M.ahsap, 2.7, 0.07, 1.0, { k: [0, 0.82, 0.05], ...ah });
  T.kutu(M.ahsap, 2.7, 0.62, 0.06, { k: [0, 0.48, 0.5], uv: 1.0, damar: true, renk: 0xc29a70 });
  // Gölgelik: önü dalgalı bez
  const bez = new THREE.PlaneGeometry(3.1, 1.75, 16, 6);
  const p = bez.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const bx = p.getX(i);
    const t = (0.875 - p.getY(i)) / 1.75;
    const y = 2.72 - t * 0.62 - Math.sin(Math.min(1, t / 0.85) * Math.PI) * 0.09;
    p.setXYZ(i, bx, t > 0.86 ? y - 0.2 - 0.05 * Math.cos(bx * 8.1) : y, -0.72 + Math.min(t, 0.88) * 1.75);
  }
  bez.computeVertexNormals();
  T.ekle(M.bez, bez, { golge: () => 1 });
  mallar.forEach((mal, i) => {
    const kx = -0.95 + i * 0.64;
    T.kutu(M.ahsap, 0.58, 0.05, 0.7, { k: [kx, 0.9, 0.08], uv: 0.9, renk: 0xc7a27b });
    for (const s of [-1, 1]) {
      T.kutu(M.ahsap, 0.58, 0.15, 0.03, { k: [kx, 0.96, 0.08 + s * 0.35], uv: 0.9, damar: true, renk: 0xc7a27b });
      T.kutu(M.ahsap, 0.03, 0.15, 0.7, { k: [kx + s * 0.28, 0.96, 0.08], uv: 0.9, damar: true, renk: 0xc7a27b });
    }
    const b = mal.boy;
    const ara = b * (M.hafif ? 2 : 1.8);
    for (let a = -0.21; a <= 0.22; a += ara) {
      for (let c = -0.27; c <= 0.28; c += ara) {
        T.ekle(M.duz, new THREE.SphereGeometry(b, M.hafif ? 5 : 6, M.hafif ? 3 : 4), {
          k: [kx + a + (r() - 0.5) * 0.03, 0.96 + b * 0.5 + r() * b * 0.9, 0.08 + c + (r() - 0.5) * 0.03],
          o: [1, mal.uzun ? 0.8 : 1, mal.uzun ?? 1], renk: mal.renk[Math.floor(r() * mal.renk.length)],
        });
      }
    }
  });
  for (const [sx, renk] of [[-1.8, 0xd9c6a0], [-1.45, 0xcbb488]]) {
    const cuval = new THREE.LatheGeometry([[0, 0], [0.24, 0], [0.29, 0.2], [0.26, 0.46], [0.2, 0.52], [0.24, 0.58], [0.17, 0.55], [0, 0.53]].map(([a, b]) => new THREE.Vector2(a, b)), 11);
    T.ekle(M.duz, cuval, { k: [sx, 0, 0.75 + r() * 0.2], renk, golge: (a, y) => 0.65 + 0.35 * yumusakAdim(0, 0.35, y) });
  }
}

export function kupKur(T, M, x, z, b = 1, renk = 0xb8673c) {
  T.yerles(x, 0, z, 0);
  const profil = [[0, 0], [0.13, 0], [0.24, 0.16], [0.3, 0.36], [0.26, 0.58], [0.14, 0.72], [0.12, 0.78], [0.17, 0.84], [0.13, 0.83], [0, 0.7]];
  T.ekle(M.duz, new THREE.LatheGeometry(profil.map(([a, c]) => new THREE.Vector2(a * b, c * b)), 14), { renk, golge: (px, y) => 0.6 + 0.4 * yumusakAdim(0, 0.35, y) });
}

export function kagniKur(T, M, x, z, don) {
  T.yerles(x, 0, z, don);
  const ah = { uv: 0.9, damar: true, renk: AHSAP };
  for (const sx of [-1, 1]) {
    T.ekle(M.ahsap, new THREE.TorusGeometry(0.52, 0.06, 6, 18), { k: [sx * 0.72, 0.58, 0], d: [0, Math.PI / 2, 0], uv: [6, 1], renk: KOYU_AHSAP });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.12, 0.12, 0.16, 8), { k: [sx * 0.72, 0.58, 0], d: [0, 0, Math.PI / 2], uv: 0.8, renk: KOYU_AHSAP });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      T.kiris(M.ahsap, [sx * 0.72, 0.58 + Math.cos(a) * 0.5, Math.sin(a) * 0.5], [sx * 0.72, 0.58 - Math.cos(a) * 0.5, -Math.sin(a) * 0.5], 0.06, ah);
    }
    T.kiris(M.ahsap, [sx * 0.5, 0.78, -1.0], [sx * 0.12, 0.34, 2.1], 0.09, ah);
    T.kutu(M.ahsap, 0.05, 0.34, 1.9, { k: [sx * 0.56, 1.0, -0.1], ...ah });
  }
  T.kutu(M.ahsap, 1.12, 0.07, 1.95, { k: [0, 0.82, -0.1], ...ah });
  T.ekle(M.duz, new THREE.IcosahedronGeometry(0.62, 2), {
    k: [0, 1.06, -0.15], o: [0.86, 0.62, 1.4],
    boya: (c, a, b, e) => c.set(0xd9b45a).multiplyScalar(0.7 + gurultu(a * 14, e * 14 + b * 9) * 0.55),
  });
}

/** Selvi: aşağıdan yukarı incelen, yüzeyi tüylü */
export function serviKur(T, M, x, y, z, boy, tohum) {
  T.yerles(x, y, z, tohum);
  T.ekle(M.kabuk, new THREE.CylinderGeometry(0.12, 0.17, 1, 6), { k: [0, 0.4, 0], uv: 0.9, renk: 0xb09070 });
  const g = new THREE.LatheGeometry([[0.02, 0.5], [0.6, 0.9], [0.78, 1.8], [0.68, 3.2], [0.44, 4.7], [0.2, 5.8], [0.0, 6.6]].map(([a, b]) => new THREE.Vector2(a, b)), 11);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const j = Math.floor(i / 7) % 11;
    const o = 0.78 + gurultu(j * 2.3 + tohum, p.getY(i) * 2.1) * 0.5;
    p.setXYZ(i, p.getX(i) * o, p.getY(i), p.getZ(i) * o);
  }
  g.scale(1, boy / 6.6, 1);
  g.computeVertexNormals();
  T.ekle(M.cimen, g, { uv: 1.1, boya: (c, a, b) => c.set(0x5f8f4a).multiplyScalar(0.5 + 0.55 * yumusakAdim(0, boy, b)) });
}

export function agacKur(T, M, yapraklar, x, y, z, boy, tohum, adet) {
  const r = tohumluRastgele(tohum);
  T.yerles(x, y, z, r() * 6);
  T.ekle(M.kabuk, govdeGeo([[0, -0.2, 0], [0.08, boy * 0.25, 0.05], [-0.05, boy * 0.6, 0]], [0.2, 0.14, 0.06], { dilim: 6, boyDilim: 4, tohum }), { renk: 0xd9c0a4 });
  const renkler = [[0xf0ffd0, 0xd9f0b0], [0xffffff, 0xe6f5c4], [0xffeeb0, 0xf3f3b8]][Math.floor(r() * 3)];
  yapraklar.top([x, y + boy * 0.68, z], [boy * 0.34, boy * 0.33, boy * 0.34], adet, boy * 0.34, renkler);
}

// ---------- İNSANLAR ----------

/**
 * Köylü. Her uzuv tek model: gövde, iki kol, baş. Oturan: sedirde bağdaş kurar.
 * Dönen kollar ve baş eskisi gibi ayrı ayrı oynatılabilir.
 */
export function koyluKur(M, ToplayiciSinifi, { kaftan = 0x27406e, ic = 0xe9dcc0, kusak = 0xc98a2b, serit = 0xd9a94a, baslik = "sarik", baslikRenk = 0xf4eee0, sakal = 0x4a3524, ten = 0xe8b48c, boy = 1, oturan = false }) {
  const grup = new THREE.Group();
  const parca = (fn) => {
    const T = new ToplayiciSinifi();
    const g = new THREE.Group();
    fn(T);
    T.bitir(g);
    return g;
  };
  const kumas = new THREE.Color(kaftan);
  const seritC = new THREE.Color(serit);
  const icC = new THREE.Color(ic);

  const govde = parca((T) => {
    const profil = oturan
      ? [[0.02, 0.6], [0.36, 0.6], [0.4, 0.68], [0.3, 0.8], [0.225, 0.95], [0.215, 1.03], [0.24, 1.2], [0.25, 1.31], [0.225, 1.4], [0.15, 1.46], [0.08, 1.49], [0.075, 1.56]]
      : [[0.02, 0.13], [0.33, 0.13], [0.332, 0.185], [0.33, 0.19], [0.3, 0.5], [0.255, 0.8], [0.215, 1.0], [0.215, 1.06], [0.24, 1.22], [0.25, 1.32], [0.225, 1.4], [0.15, 1.46], [0.08, 1.49], [0.075, 1.56]];
    const dilim = 40;
    const DILIM = (Math.PI * 2) / dilim; // şeritler dikiş çizgilerine denk gelsin
    const g = new THREE.LatheGeometry(profil.map(([a, b]) => new THREE.Vector2(a, b)), dilim);
    const p = g.attributes.position;
    const N = profil.length;
    for (let i = 0; i < p.count; i++) {
      const j = Math.floor(i / N) % dilim;
      const y = p.getY(i);
      const etek = 1 - yumusakAdim(oturan ? 0.6 : 0.3, 0.98, y);
      const kat = 1 + Math.sin((j / dilim) * Math.PI * 2 * 7) * 0.075 * etek; // kumaş kıvrımı
      const omuz = 1 + 0.12 * yumusakAdim(1.1, 1.34, y); // omuzlar yana geniş
      p.setXYZ(i, p.getX(i) * kat * omuz, y, p.getZ(i) * kat * 0.8);
    }
    g.computeVertexNormals();
    T.ekle(M.duz, g, {
      yuzBoya: true,
      boya: (c, x, y, z) => {
        const a = Math.abs(Math.atan2(x, z / 0.8)); // 0: ön orta
        if (y > 1.468) c.set(ten);
        else if (y < 0.187 && !oturan) c.copy(seritC);
        else if (a < DILIM) c.copy(icC);
        else if (a < DILIM * 2) c.copy(seritC);
        else c.copy(kumas);
        c.multiplyScalar(0.74 + 0.26 * yumusakAdim(0.1, 0.8, y));
      },
    });
    T.ekle(M.duz, new THREE.CylinderGeometry(0.236, 0.236, 0.13, 20).scale(1, 1, 0.82), { k: [0, 1.03, 0], renk: kusak });
    T.ekle(M.duz, new THREE.TorusGeometry(0.236, 0.018, 5, 20).rotateX(Math.PI / 2).scale(1, 1, 0.82), { k: [0, 1.05, 0], renk: serit });
    T.ekle(M.duz, new RoundedBoxGeometry(0.07, 0.24, 0.03, 1, 0.012), { k: [0.14, 0.9, 0.17], d: [-0.1, 0, 0.08], renk: kusak, golge: () => 0.85 });
    if (oturan) {
      for (const sx of [-1, 1]) {
        T.ekle(M.duz, new THREE.SphereGeometry(0.2, 12, 8), { k: [sx * 0.27, 0.67, 0.14], o: [1.35, 0.55, 0.95], renk: kaftan, golge: () => 0.85 });
        T.ekle(M.duz, new THREE.SphereGeometry(0.075, 8, 6), { k: [sx * 0.13, 0.63, 0.34], o: [1.5, 0.7, 0.8], renk: 0x4a2e1c });
      }
    } else {
      for (const sx of [-1, 1]) {
        T.ekle(M.duz, new THREE.SphereGeometry(0.085, 10, 8), { k: [sx * 0.115, 0.055, 0.1], o: [0.8, 0.65, 1.75], renk: 0x5a3620 });
        T.ekle(M.duz, new THREE.ConeGeometry(0.03, 0.09, 6), { k: [sx * 0.115, 0.085, 0.245], d: [0.9, 0, 0], renk: 0x5a3620 });
        T.ekle(M.duz, new THREE.CylinderGeometry(0.07, 0.06, 0.16, 8), { k: [sx * 0.115, 0.12, 0.03], renk: 0x5b4a3a });
      }
    }
  });
  grup.add(govde);

  const kolYap = (sx) => {
    const kol = parca((T) => {
      T.ekle(M.duz, new THREE.SphereGeometry(0.08, 12, 9), { k: [0, -0.02, 0], o: [1, 1.1, 1], renk: kaftan });
      T.ekle(M.duz, new THREE.CylinderGeometry(0.078, 0.066, 0.26, 10), { k: [0, -0.13, 0], renk: kaftan });
      T.ekle(M.duz, new THREE.SphereGeometry(0.068, 8, 6), { k: [0, -0.26, 0], renk: kaftan });
      const on = new THREE.CylinderGeometry(0.066, 0.1, 0.25, 10, 1).translate(0, -0.125, 0).rotateX(oturan ? -0.95 : -0.55);
      T.ekle(M.duz, on, { k: [0, -0.26, 0], renk: kaftan, golge: () => 0.94 });
      const a = oturan ? 0.95 : 0.55;
      const uc = (t) => [0, -0.26 - Math.cos(a) * t, Math.sin(a) * t];
      T.ekle(M.duz, new THREE.CylinderGeometry(0.102, 0.102, 0.03, 10).rotateX(-a), { k: uc(0.245), renk: serit });
      T.ekle(M.duz, new THREE.SphereGeometry(0.052, 9, 7), { k: uc(0.3), o: [0.8, 1.15, 0.95], renk: ten });
      T.ekle(M.duz, new THREE.SphereGeometry(0.02, 6, 5), { k: [-sx * 0.04, uc(0.28)[1], uc(0.28)[2] + 0.02], o: [1, 1.7, 1], renk: ten });
    });
    kol.position.set(sx * 0.246, 1.36, 0);
    kol.rotation.z = sx * 0.13;
    return kol;
  };
  const solKol = kolYap(-1);
  const sagKol = kolYap(1);
  grup.add(solKol, sagKol);

  const basGrup = parca((T) => {
    T.ekle(M.duz, new THREE.SphereGeometry(0.165, 20, 16), {
      o: [0.93, 1.12, 0.98],
      boya: (c, x, y, z) => {
        c.set(ten);
        // Yanak allığı
        const y1 = Math.max(0, 1 - Math.hypot(Math.abs(x) - 0.085, y + 0.035) / 0.05);
        if (z > 0.05) c.lerp(new THREE.Color(0xd9826a), y1 * 0.5);
      },
    });
    for (const sx of [-1, 1]) {
      T.ekle(M.duz, new THREE.SphereGeometry(0.0225, 10, 8), { k: [sx * 0.055, 0.02, 0.1455], o: [1.15, 0.72, 0.5], renk: 0xf6eee0 });
      T.ekle(M.duz, new THREE.SphereGeometry(0.0155, 10, 8), { k: [sx * 0.054, 0.02, 0.1535], o: [1, 1.02, 0.45], renk: 0x2e1c10 });
      T.ekle(M.duz, new THREE.SphereGeometry(0.0042, 5, 4), { k: [sx * 0.054 + 0.005, 0.026, 0.16], renk: 0xffffff });
      // Üst göz kapağı
      T.ekle(M.duz, new THREE.SphereGeometry(0.0255, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.42), { k: [sx * 0.055, 0.0205, 0.1445], o: [1.16, 0.84, 0.58], renk: ten, golge: () => 0.86 });
      T.ekle(M.duz, new THREE.CapsuleGeometry(0.0085, 0.046, 2, 6).rotateZ(Math.PI / 2 - sx * 0.14), { k: [sx * 0.058, 0.066, 0.15], renk: baslik === "yazma" ? 0x4a3020 : sakal });
      T.ekle(M.duz, new THREE.SphereGeometry(0.032, 8, 6), { k: [sx * 0.152, 0.0, 0.0], o: [0.5, 1.1, 0.8], renk: ten });
    }
    T.ekle(M.duz, new THREE.SphereGeometry(0.024, 8, 6), { k: [0, -0.018, 0.166], o: [0.85, 1.25, 0.9], renk: ten, golge: () => 0.95 });
    if (baslik === "yazma") {
      T.ekle(M.duz, new THREE.TorusGeometry(0.024, 0.0065, 4, 8, Math.PI).rotateZ(Math.PI), { k: [0, -0.062, 0.153], renk: 0xa8483c });
      // Yüzü açıkta bırakan yazma
      const ortu = new THREE.SphereGeometry(0.2, 22, 16);
      const p = ortu.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)];
        const yuz = c > 0.02 && Math.hypot(a / 0.13, (b + 0.005) / 0.16) < 1;
        p.setXYZ(i, a * 0.98, b * 1.12, yuz ? Math.min(c, 0.05) : c * 0.98 - 0.012);
      }
      ortu.computeVertexNormals();
      T.ekle(M.duz, ortu, { k: [0, 0.012, -0.008], renk: baslikRenk });
      T.ekle(M.duz, new THREE.LatheGeometry([[0.3, -0.3], [0.318, -0.29], [0.305, -0.2], [0.245, -0.1], [0.16, -0.03], [0.12, 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 22).scale(1, 1, 0.8), { k: [0, -0.09, 0], renk: baslikRenk, golge: (x, y) => 0.84 + 0.16 * yumusakAdim(-0.36, -0.12, y) });
      T.ekle(M.duz, new THREE.TorusGeometry(0.316, 0.01, 5, 28).rotateX(Math.PI / 2).scale(1, 1, 0.8), { k: [0, -0.378, 0], renk: kusak });
    } else {
      // Sakal ve bıyık
      T.ekle(M.duz, new THREE.SphereGeometry(0.135, 18, 9, 0, Math.PI * 2, Math.PI * 0.53, Math.PI * 0.47), { k: [0, -0.046, 0.034], o: [1.05, 1.32, 1.0], renk: sakal, golge: (x, y) => 0.8 + 0.25 * yumusakAdim(-0.22, -0.08, y) });
      for (const sx of [-1, 1]) T.ekle(M.duz, new THREE.CapsuleGeometry(0.015, 0.05, 3, 7).rotateZ(Math.PI / 2 + sx * 0.32), { k: [sx * 0.034, -0.05, 0.166], renk: sakal, golge: () => 1.1 });
      T.ekle(M.duz, new THREE.SphereGeometry(0.162, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.5), { k: [0, 0.03, -0.022], o: [1.0, 1.08, 1.0], renk: sakal });
      if (baslik === "sarik") {
        T.ekle(M.duz, new THREE.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), { k: [0, 0.13, -0.01], o: [1, 1.05, 1], renk: kusak });
        for (const [y, R, k, e] of [[0.105, 0.142, 0.05, 0.16], [0.14, 0.15, 0.052, -0.14], [0.178, 0.132, 0.046, 0.1]]) {
          T.ekle(M.duz, new THREE.TorusGeometry(R, k, 8, 20).rotateX(Math.PI / 2 + e), { k: [0, y, -0.012], renk: baslikRenk, golge: (x, yy) => 0.86 + yy * 0.5 });
        }
      } else {
        T.ekle(M.duz, new THREE.LatheGeometry([[0.17, 0], [0.168, 0.06], [0.158, 0.17], [0.143, 0.25], [0.11, 0.285], [0, 0.295]].map(([a, b]) => new THREE.Vector2(a, b)), 18), { k: [0, 0.075, -0.01], renk: baslikRenk });
        T.ekle(M.duz, new THREE.CapsuleGeometry(0.181, 0.012, 3, 20).scale(1, 0.24, 1), { k: [0, 0.105, -0.01], renk: 0xd8c3a0 });
      }
    }
  });
  basGrup.position.y = 1.655;
  grup.add(basGrup);
  grup.scale.setScalar(boy);
  return { grup, basGrup, solKol, sagKol };
}

export function sandikKur(T, M) {
  T.kutu(M.ahsap, 0.62, 0.34, 0.4, { k: [0, 0.2, 0.42], uv: 0.8, damar: true, renk: 0xb98a62 });
  T.ekle(M.ahsap, new THREE.CylinderGeometry(0.2, 0.2, 0.62, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), { k: [0, 0.37, 0.42], uv: 0.8, renk: 0xa87a55 });
  for (const sx of [-0.2, 0.2]) T.kutu(M.pirinc, 0.045, 0.36, 0.42, { k: [sx, 0.2, 0.42], renk: 0xb98a3a });
  T.ekle(M.duz, new THREE.IcosahedronGeometry(0.21, 2), { k: [0.52, 0.2, 0.5], o: [1.1, 0.85, 1], renk: 0x9a4a3a });
  T.ekle(M.duz, new THREE.ConeGeometry(0.07, 0.14, 6), { k: [0.52, 0.42, 0.5], renk: 0x9a4a3a });
}

export function rahleKur(T, M) {
  // X biçimli rahle, üstünde açık defter (X oyuncuya bakar)
  for (const s of [-1, 1]) T.ekle(M.ahsap, new THREE.BoxGeometry(0.035, 0.98, 0.42).rotateZ(s * 0.42), { k: [0, 0.47, 0.2], uv: 0.8, damar: true, renk: 0xb98a62 });
  for (const s of [-1, 1]) {
    T.ekle(M.duz, new THREE.BoxGeometry(0.25, 0.022, 0.34).rotateZ(-s * 0.42), { k: [s * 0.115, 0.9, 0.2], renk: 0x7a2f22 });
    T.ekle(M.duz, new THREE.BoxGeometry(0.235, 0.03, 0.31).rotateZ(-s * 0.4), { k: [s * 0.112, 0.922, 0.2], renk: 0xf6ebcd });
  }
}
