import * as THREE from "three";
import { Toplayici, tohumluRastgele, tuvalYap, yumusakAdim } from "../meydan3d/araclar";
import { dokuKutuphanesi } from "../meydan3d/malzemeler";
import { odaMalzemeleri } from "./malzemeler";
import { BOYALAR, ESYA_YAPICILARI, ODA, PENCERELER, YER_3B } from "./esyalar";

// =============================================================
// Kendi Evim — odanın kendisi: duvar, pencere, tavan, kapı, ışık
// Eşyalar ayrı ayrı kurulur; öğrenci birini değiştirince yalnız o parça yenilenir.
// =============================================================

/** Güneşin geldiği yön: kuzeydoğudan alçak sabah ışığı, pencere izleri halıya düşer */
const GUNES = new THREE.Vector3(6, 5, -4).normalize();
const DUVAR_KALIN = 0.26;
const YUKLUK = { z: 2.05, w: 1.4, d: 0.46, h: 2.25 };
const KAPI = { x: 0.95, w: 0.94, h: 2.04 };

const SABIT_ENGELLER = [
  [-ODA.x, YUKLUK.z - YUKLUK.w / 2, -ODA.x + YUKLUK.d, YUKLUK.z + YUKLUK.w / 2],
  [2.44, 2.2, 3.2, 2.8],
];

const kesimler = (a, b, ara, zorunlu) => {
  const n = Math.max(1, Math.round((b - a) / ara));
  const s = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  for (const z of zorunlu) if (z > a && z < b) s.push(z);
  return [...new Set(s.map((x) => +x.toFixed(4)))].sort((p, q) => p - q);
};

/** Pencere boşlukları açılmış duvar; sık köşeler, köşe karartmasını taşır */
function duvarGeo(en, delikler) {
  // Uçlar köşede birbirini geçer: köşe aralığından güneş sızmaz
  const xs = kesimler(-en / 2 - 0.15, en / 2 + 0.15, 0.34, delikler.flatMap((d) => [d.merkez - d.w / 2, d.merkez + d.w / 2]));
  const ys = kesimler(-0.12, ODA.h + 0.12, 0.24, delikler.flatMap((d) => [d.alt, d.ust]));
  const konum = [];
  const uv = [];
  const sira = [];
  for (const y of ys) for (const x of xs) {
    konum.push(x, y, 0);
    uv.push(x / 1.6, y / 1.6);
  }
  for (let j = 0; j < ys.length - 1; j++) {
    for (let i = 0; i < xs.length - 1; i++) {
      const ox = (xs[i] + xs[i + 1]) / 2;
      const oy = (ys[j] + ys[j + 1]) / 2;
      if (delikler.some((d) => Math.abs(ox - d.merkez) < d.w / 2 && oy > d.alt && oy < d.ust)) continue;
      const a = j * xs.length + i;
      sira.push(a, a + 1, a + xs.length, a + 1, a + xs.length + 1, a + xs.length);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(sira);
  g.computeVertexNormals();
  return g;
}

/** Köşe, tavan ve süpürgelik dibinde ışık azalır */
const kosede = (en) => (x, y) => {
  const yan = en / 2 - Math.abs(x);
  return (0.74 + 0.26 * yumusakAdim(0, 0.55, yan)) * (0.72 + 0.28 * yumusakAdim(0, 0.5, y)) * (0.68 + 0.32 * yumusakAdim(0, 0.45, ODA.h - y));
};

const DUVARLAR = {
  kuzey: { en: ODA.x * 2, yer: [0, 0, -ODA.z, 0] },
  guney: { en: ODA.x * 2, yer: [0, 0, ODA.z, Math.PI] },
  dogu: { en: ODA.z * 2, yer: [ODA.x, 0, 0, -Math.PI / 2] },
  bati: { en: ODA.z * 2, yer: [-ODA.x, 0, 0, Math.PI / 2] },
};

function zeminKur(T, M) {
  T.yerles(0, 0, 0, 0);
  T.ekle(M.duz, new THREE.PlaneGeometry(ODA.x * 2.1, ODA.z * 2.1).rotateX(-Math.PI / 2), { k: [0, -0.012, 0], renk: 0x2c1a10 });
  // Boydan boya döşeme tahtaları: her biri biraz farklı tonda, ek yerleri şaşırtmalı
  const r = tohumluRastgele(12);
  const en = 0.2;
  const n = Math.round((ODA.x * 2) / en);
  const golge = (x, y, z) => 0.62 + 0.38 * yumusakAdim(0, 0.5, Math.min(ODA.x - Math.abs(x), ODA.z - Math.abs(z)));
  for (let i = 0; i < n; i++) {
    let z = -ODA.z;
    while (z < ODA.z - 0.01) {
      const boy = Math.min(ODA.z - z, 1.3 + r() * 1.7);
      const t = 0.82 + r() * 0.32;
      const renk = new THREE.Color(0xd9b997).multiplyScalar(t);
      T.ekle(M.ahsap, new THREE.BoxGeometry(en - 0.007, 0.02, boy - 0.007, 1, 1, 4), { k: [-ODA.x + (i + 0.5) * en, -0.01, z + boy / 2], uv: 0.95, damar: true, renk, golge });
      z += boy;
    }
  }
}

function tavanKur(T, M) {
  T.yerles(0, 0, 0, 0);
  const golge = (x, y, z) => 0.6 + 0.4 * yumusakAdim(0, 0.7, Math.min(ODA.x - Math.abs(x), ODA.z - Math.abs(z)));
  T.ekle(M.ahsap, new THREE.PlaneGeometry(ODA.x * 2 + 0.6, ODA.z * 2 + 0.6, 12, 10).rotateX(Math.PI / 2), { k: [0, ODA.h, 0], uv: 1.2, renk: 0xcfb08c, golge });
  for (let k = -3; k <= 3; k++) {
    const z = 0.1 + k * 0.78;
    T.ekle(M.ahsap, new THREE.BoxGeometry(ODA.x * 2, 0.14, 0.13, 10, 1, 1), { k: [0, ODA.h - 0.07, z], uv: 0.9, damar: true, renk: 0xa07c5e, golge });
  }
  // Duvar üstü ahşap pervaz
  for (const [w, d, x, z] of [[ODA.x * 2, 0.07, 0, -ODA.z + 0.035], [ODA.x * 2, 0.07, 0, ODA.z - 0.035], [0.07, ODA.z * 2, -ODA.x + 0.035, 0], [0.07, ODA.z * 2, ODA.x - 0.035, 0]]) {
    T.kutu(M.ahsap, w, 0.11, d, { k: [x, ODA.h - 0.055, z], uv: 0.9, damar: true, renk: 0x92705a });
  }
}

function pencereKur(T, M, p) {
  const D = DUVARLAR[p.duvar];
  T.yerles(...D.yer);
  const { merkez: m, w, alt, ust } = p;
  const h = ust - alt;
  const oy = (ust + alt) / 2;
  const k = DUVAR_KALIN;
  // Duvar kalınlığı (dışarı doğru): söve, lento, denizlik
  for (const s of [-1, 1]) T.kutu(M.duvar, 0.06, h, k, { k: [m + s * (w / 2 + 0.03), oy, -k / 2], uv: 1.6, renk: 0xf1ece2 });
  T.kutu(M.duvar, w + 0.12, 0.06, k, { k: [m, ust + 0.03, -k / 2], uv: 1.6, renk: 0xd8d2c6 });
  T.kutu(M.ahsap, w + 0.2, 0.045, k + 0.09, { k: [m, alt - 0.012, -k / 2 + 0.045], uv: 0.9, damar: true, renk: 0xd2b292 });
  // İç pervaz
  for (const s of [-1, 1]) T.kutu(M.ahsap, 0.07, h + 0.02, 0.03, { k: [m + s * (w / 2 + 0.035), oy + 0.01, 0.012], uv: 0.9, damar: true, renk: 0xab8768 });
  T.kutu(M.ahsap, w + 0.22, 0.08, 0.036, { k: [m, ust + 0.045, 0.014], uv: 0.9, damar: true, renk: 0xab8768 });
  // Kasa ve kayıtlar
  const z = -k + 0.07;
  const c = { uv: 0.6, damar: true, renk: 0xb8936f };
  for (const s of [-1, 1]) T.kutu(M.ahsap, 0.055, h, 0.05, { k: [m + s * (w / 2 - 0.027), oy, z], ...c });
  for (const y of [alt + 0.027, ust - 0.027]) T.kutu(M.ahsap, w, 0.055, 0.05, { k: [m, y, z], ...c });
  T.kutu(M.ahsap, 0.04, h, 0.045, { k: [m, oy, z], ...c });
  for (const y of [alt + h * 0.36, alt + h * 0.68]) T.kutu(M.ahsap, w, 0.028, 0.035, { k: [m, y, z], ...c });
}

function kapiKur(T, M) {
  T.yerles(...DUVARLAR.guney.yer);
  const x = -KAPI.x; // güney duvarında yerel x ters döner
  const c = { uv: 0.8, damar: true };
  for (const s of [-1, 1]) T.kutu(M.ahsap, 0.11, KAPI.h + 0.1, 0.09, { k: [x + s * (KAPI.w / 2 + 0.05), KAPI.h / 2 + 0.05, 0.045], ...c, renk: 0xa07c60 });
  T.kutu(M.ahsap, KAPI.w + 0.32, 0.13, 0.11, { k: [x, KAPI.h + 0.055, 0.055], ...c, renk: 0xa07c60 });
  for (let i = 0; i < 5; i++) T.kutu(M.ahsap, KAPI.w / 5 - 0.006, KAPI.h, 0.04, { k: [x - KAPI.w / 2 + (i + 0.5) * (KAPI.w / 5), KAPI.h / 2, 0.02], ...c, renk: i % 2 ? 0xb48f6c : 0xa98463 });
  for (const y of [0.32, 1.02, 1.74]) {
    T.kutu(M.ahsap, KAPI.w, 0.1, 0.03, { k: [x, y, 0.052], ...c, renk: 0x92705a });
    for (let i = 0; i < 6; i++) T.ekle(M.demir, new THREE.SphereGeometry(0.014, 8, 6), { k: [x - KAPI.w / 2 + 0.08 + i * 0.156, y, 0.07], renk: 0x3f3a36 });
  }
  T.ekle(M.demir, new THREE.TorusGeometry(0.055, 0.009, 7, 20), { k: [x + 0.34, 1.05, 0.085], renk: 0x3f3a36 });
  T.ekle(M.demir, new THREE.CylinderGeometry(0.03, 0.03, 0.012, 14).rotateX(Math.PI / 2), { k: [x + 0.34, 1.11, 0.074], renk: 0x3f3a36 });
  // Paspas
  T.ekle(M.hasir, new THREE.PlaneGeometry(0.84, 0.46).rotateX(-Math.PI / 2), { k: [x, 0.012, 0.36], uv: [2.2, 1.2], renk: 0xd8c09a });
}

/** Yüklük: gündüz yorganların durduğu gömme dolap */
function yuklukKur(T, M) {
  T.yerles(-ODA.x, 0, YUKLUK.z, Math.PI / 2);
  const { w, d, h } = YUKLUK;
  const c = (renk) => ({ uv: 0.9, damar: true, renk });
  for (const s of [-1, 1]) T.kutu(M.ahsap, 0.07, h, d, { k: [s * (w / 2 - 0.035), h / 2, d / 2], ...c(0xa07c60) });
  T.kutu(M.ahsap, w, h, 0.03, { k: [0, h / 2, 0.02], ...c(0x8b6a52) });
  for (const y of [0.05, 0.86, h - 0.04]) T.kutu(M.ahsap, w, 0.06, d, { k: [0, y, d / 2], ...c(0xa07c60) });
  T.kutu(M.ahsap, w + 0.1, 0.07, d + 0.06, { k: [0, h, d / 2 + 0.02], ...c(0x92705a) });
  for (const s of [-1, 1]) {
    T.kutu(M.ahsap, w / 2 - 0.08, 0.72, 0.035, { k: [s * (w / 4 - 0.015), 0.455, d - 0.02], ...c(0xb8936f) });
    T.kutu(M.ahsap, w / 2 - 0.24, 0.52, 0.02, { k: [s * (w / 4 - 0.015), 0.455, d + 0.004], ...c(0xcba98a) });
    T.ekle(M.pirinc, new THREE.SphereGeometry(0.018, 10, 8), { k: [s * 0.07, 0.47, d + 0.016], renk: 0xe0b04a });
  }
  // Katlı yorganlar ve yastıklar
  [[0x8b2430, 0.15], [0xe6d3a4, 0.13], [0x2f6f7a, 0.15], [0xc08a34, 0.13]].reduce((y, [renk, kalin], i) => {
    const g = new THREE.CapsuleGeometry(kalin / 2, w - 0.34, 4, 10).rotateZ(Math.PI / 2).scale(1, 1, 2.35);
    T.ekle(M.kumas, g, { k: [(i % 2) * 0.02, y + kalin / 2, d / 2 + 0.01], renk, golge: (x, yy) => 0.72 + 0.28 * yumusakAdim(y, y + kalin, yy) });
    return y + kalin * 0.94;
  }, 0.89);
  for (const s of [-1, 1]) T.ekle(M.kumas, new THREE.CapsuleGeometry(0.1, 0.32, 4, 12).rotateZ(Math.PI / 2).scale(1, 1, 1.3), { k: [s * 0.29, 1.52, d / 2 + 0.02], renk: 0xf7efdf });
}

function ufakEsyalar(T, M) {
  // Güneydoğu köşesi: su küpü ve testi
  T.yerles(2.78, 0, 2.42, 0);
  const kup = [[0, 0], [0.13, 0], [0.24, 0.16], [0.28, 0.36], [0.25, 0.54], [0.16, 0.66], [0.15, 0.72], [0.19, 0.76], [0.16, 0.77], [0, 0.7]].map(([a, b]) => new THREE.Vector2(a, b));
  T.ekle(M.duz, new THREE.LatheGeometry(kup, 24), { renk: 0xb87f5c, golge: (x, y) => 0.6 + 0.4 * yumusakAdim(0, 0.4, y) });
  T.ekle(M.duz, new THREE.TorusGeometry(0.278, 0.011, 5, 26).rotateX(Math.PI / 2), { k: [0, 0.4, 0], renk: 0xeacfa4 });
  T.ekle(M.ahsap, new THREE.CylinderGeometry(0.2, 0.2, 0.025, 20), { k: [0, 0.785, 0], uv: 0.5, renk: 0xd2b292 });
  T.ekle(M.golge, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), { k: [0, 0.006, 0] });
  // Kapının yanında askılık: heybe ve fener
  T.yerles(-0.75, 0, ODA.z, Math.PI);
  T.kutu(M.ahsap, 1.1, 0.12, 0.035, { k: [0, 1.72, 0.018], uv: 0.8, damar: true, renk: 0xa07c60 });
  for (const x of [-0.42, -0.14, 0.14, 0.42]) T.boru(M.ahsap, [x, 1.72, 0.03], [x, 1.75, 0.13], 0.013, { uv: 0.4, renk: 0xc4a07c }, 8);
  const heybe = new THREE.PlaneGeometry(0.34, 0.44, 8, 6);
  const p = heybe.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * (1 - (p.getX(i) / 0.17) ** 2) * (0.5 - p.getY(i) / 0.44));
  heybe.computeVertexNormals();
  T.ekle(M.kilim, heybe, { k: [-0.28, 1.36, 0.07], uv: [0.5, 0.9] });
  T.boru(M.kumas, [-0.4, 1.56, 0.075], [-0.28, 1.74, 0.09], 0.012, { renk: 0x7d2320 }, 6);
  T.boru(M.kumas, [-0.16, 1.56, 0.075], [-0.28, 1.74, 0.09], 0.012, { renk: 0x7d2320 }, 6);
  T.ekle(M.kumas, new THREE.CylinderGeometry(0.085, 0.1, 0.11, 20), { k: [0.42, 1.76, 0.1], d: [0.25, 0, 0], renk: 0x8b2430 });
}

/** Pencereden süzülen ışık demetleri ve (gölgesiz cihazda) yerdeki ışık lekesi */
function isikDemetleri(T, M, hafif) {
  T.yerles(0, 0, 0, 0);
  T.ust = null;
  const yon = GUNES.clone().negate();
  const noktalar = (p, u, y) => (p.duvar === "kuzey" ? new THREE.Vector3(p.merkez + u, y, -ODA.z) : new THREE.Vector3(ODA.x, y, p.merkez + u));
  const duvaraKadar = (n) => {
    let s = (n.y - 0.03) / -yon.y;
    if (n.x + yon.x * s < -ODA.x) s = (-ODA.x - n.x) / yon.x;
    return s;
  };
  for (const p of PENCERELER) {
    if (hafif) {
      const g = new THREE.BufferGeometry();
      const v = [];
      for (const [a, b] of [[0, 0.5], [0.5, 1]]) for (const [c, d] of [[0.04, 0.33], [0.39, 0.65], [0.71, 0.97]]) {
        const y = (t) => p.alt + (p.ust - p.alt) * t;
        const u = (t) => (t - 0.5) * p.w * 0.9;
        const k = [[a + 0.03, c], [b - 0.03, c], [b - 0.03, d], [a + 0.03, d]].map(([s, t]) => {
          const n = noktalar(p, u(s), y(t));
          return n.addScaledVector(yon, (n.y - 0.034) / -yon.y);
        });
        if (k.some((n) => Math.abs(n.x) > ODA.x)) continue;
        for (const i of [0, 1, 2, 0, 2, 3]) v.push(k[i].x, 0.034, k[i].z);
      }
      if (!v.length) continue;
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2));
      g.computeVertexNormals();
      const son = new THREE.Mesh(g, M.leke);
      g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(v.length).fill(1), 3));
      M.leke.side = THREE.DoubleSide;
      T.hazirMesh = [...(T.hazirMesh ?? []), son];
      continue;
    }
    for (let i = 0; i < 8; i++) {
      const u = ((i + 0.5) / 8 - 0.5) * p.w * 0.92;
      const a = noktalar(p, u, p.alt + 0.05);
      const b = noktalar(p, u, p.ust - 0.05);
      const a2 = a.clone().addScaledVector(yon, duvaraKadar(a));
      const b2 = b.clone().addScaledVector(yon, duvaraKadar(b));
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, b2, a2].flatMap((n) => n.toArray()), 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.computeVertexNormals();
      T.ekle(M.huzme, g, {});
    }
  }
}

/** Güneşin gölge alanı: odanın sekiz köşesini tam içine alan en küçük çerçeve */
function golgeCercevesi() {
  const yer = GUNES.clone().multiplyScalar(9);
  const m = new THREE.Matrix4().lookAt(yer, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)).setPosition(yer).invert();
  const kutu = new THREE.Box3();
  for (const x of [-1, 1]) for (const y of [0, 1]) for (const z of [-1, 1]) {
    kutu.expandByPoint(new THREE.Vector3(x * (ODA.x + 0.3), y * (ODA.h + 0.12), z * (ODA.z + 0.3)).applyMatrix4(m));
  }
  return { left: kutu.min.x, right: kutu.max.x, bottom: kutu.min.y, top: kutu.max.y, near: Math.max(0.5, -kutu.max.z - 0.5), far: -kutu.min.z + 0.5 };
}

function mektupKur(M) {
  const grup = new THREE.Group();
  const T = new Toplayici();
  const w = 0.25;
  const d = 0.165;
  T.kutu(M.duz, w, 0.012, d, { k: [0, 0.006, 0], renk: 0xf6e9c8 });
  const kapak = new THREE.Shape().moveTo(-w / 2, -d / 2).lineTo(w / 2, -d / 2).lineTo(0, d * 0.14).closePath();
  T.ekle(M.bez, new THREE.ShapeGeometry(kapak).rotateX(Math.PI / 2), { k: [0, 0.0145, 0], renk: 0xe6d3a4 });
  for (const s of [-1, 1]) T.boru(M.duz, [s * (w / 2), 0.0146, -d / 2], [0, 0.0146, d * 0.14], 0.0016, { renk: 0xb99a62 }, 4);
  T.ekle(M.duz, new THREE.CylinderGeometry(0.022, 0.025, 0.009, 18), { k: [0, 0.018, d * 0.1], renk: 0xa81f24 });
  T.ekle(M.duz, new THREE.TorusGeometry(0.013, 0.0025, 5, 16).rotateX(Math.PI / 2), { k: [0, 0.0228, d * 0.1], renk: 0xd8584f });
  T.bitir(grup);
  grup.rotation.y = 0.22;
  return grup;
}

function tozKur(scene, dokular, adet) {
  const [c, ctx] = tuvalYap(32, 32);
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255,240,205,1)");
  g.addColorStop(1, "rgba(255,240,205,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  const doku = dokular.ekle(new THREE.CanvasTexture(c));
  const konum = new Float32Array(adet * 3);
  const r = tohumluRastgele(77);
  for (let i = 0; i < adet; i++) konum.set([(r() - 0.4) * 5, 0.3 + r() * 2.1, (r() - 0.62) * 4.4], i * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(konum, 3));
  const mat = new THREE.PointsMaterial({ map: doku, size: 0.016, transparent: true, opacity: 0.55, depthWrite: false, color: 0xffeccc });
  const nokta = new THREE.Points(geo, mat);
  nokta.frustumCulled = false;
  scene.add(nokta);
  return (t, dt) => {
    for (let i = 0; i < adet; i++) {
      konum[i * 3] += Math.sin(t * 0.25 + i) * 0.03 * dt;
      konum[i * 3 + 1] += (Math.cos(t * 0.31 + i * 1.7) * 0.03 - 0.004) * dt;
      konum[i * 3 + 2] += Math.cos(t * 0.21 + i * 0.7) * 0.03 * dt;
      if (konum[i * 3 + 1] < 0.1) konum[i * 3 + 1] = 2.3;
    }
    geo.attributes.position.needsUpdate = true;
  };
}

export function odaKur({ scene, renderer, profil }) {
  const hafif = profil.ad === "dusuk";
  const zaman = { value: 0 };
  let kirli = true; // ortam yansıması yenilensin
  const dokular = dokuKutuphanesi({
    kabartma: !hafif,
    anizotropi: hafif ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    bitince: () => (kirli = true),
  });
  const M = odaMalzemeleri({ dokular, profilAd: profil.ad, zaman });

  // ---------- Işık ----------
  const gunes = new THREE.DirectionalLight(0xffdfae, hafif ? 0.55 : 6.2);
  gunes.position.copy(GUNES).multiplyScalar(9);
  if (renderer.shadowMap.enabled) {
    gunes.castShadow = true;
    const b = profil.ad === "yuksek" ? 2048 : 1024;
    gunes.shadow.mapSize.set(b, b);
    Object.assign(gunes.shadow.camera, golgeCercevesi());
    gunes.shadow.bias = -0.0006;
    gunes.shadow.normalBias = 0.02;
    gunes.shadow.radius = profil.yumusakGolge ? 2.4 : 1.4;
  }
  const gok = new THREE.HemisphereLight(0xe9eefa, 0xb39a7c, hafif ? 2.1 : 1.5);
  const ates = new THREE.PointLight(0xff8a3c, 0, 6.5, 1.9);
  const lamba = new THREE.PointLight(0xffc47a, 0, 7, 1.8);
  scene.add(gunes, gunes.target, gok, ates, lamba);

  // ---------- Oda ----------
  const T = new Toplayici();
  zeminKur(T, M);
  tavanKur(T, M);
  for (const [ad, D] of Object.entries(DUVARLAR)) {
    T.yerles(...D.yer);
    T.ekle(M.duvar, duvarGeo(D.en, PENCERELER.filter((p) => p.duvar === ad)), { golge: kosede(D.en) });
    // Duvarın dış yüzü (görünmez, gölge düşürür): köşe dibine ince güneş çizgisi sızmasın
    if (renderer.shadowMap.enabled) T.ekle(M.duvar, duvarGeo(D.en + 0.3, PENCERELER.filter((p) => p.duvar === ad)), { k: [0, 0, -DUVAR_KALIN + 0.01] });
    // Süpürgelik (kapının önünde kesilir)
    const parca = ad === "guney" ? [[-D.en / 2, -KAPI.x - KAPI.w / 2 - 0.1], [-KAPI.x + KAPI.w / 2 + 0.1, D.en / 2]] : [[-D.en / 2, D.en / 2]];
    for (const [a, b] of parca) T.kutu(M.ahsap, b - a, 0.1, 0.022, { k: [(a + b) / 2, 0.05, 0.011], uv: 0.9, damar: true, renk: 0xa07c60 });
  }
  for (const p of PENCERELER) pencereKur(T, M, p);
  kapiKur(T, M);
  yuklukKur(T, M);
  ufakEsyalar(T, M);
  const huzmeGrubu = new THREE.Group();
  scene.add(huzmeGrubu);
  const H = new Toplayici();
  isikDemetleri(H, M, hafif);
  H.bitir(huzmeGrubu, { golgeAt: false, golgeAl: false });
  for (const m of H.hazirMesh ?? []) huzmeGrubu.add(m);
  // Dışarısı: kuzeybatıdan güneydoğuya uzanan köy manzarası (güneş ışığını kesmez)
  const manzara = new THREE.CylinderGeometry(15, 15, 13.6, 40, 1, true, Math.PI * 0.36, Math.PI * 1.14);
  T.ust = null;
  T.ekle(M.manzara, manzara, { k: [0, 3.7, 0] });
  T.bitir(scene);

  // ---------- Eşyalar ----------
  const yerler = {}; // yer → { grup, engeller, isiklar, canlilar }
  const gosterilen = {};
  const canlananlar = [];
  let sofraUstu = new THREE.Vector3(0, 0.23, 0.05);
  const mektup = mektupKur(M);
  mektup.visible = false;
  scene.add(mektup);

  const isiklariAyarla = () => {
    const o = yerler.ocak?.isiklar[0];
    const k = yerler.kandil?.isiklar[0];
    if (o) {
      ates.position.set(...o.k);
      ates.color.set(o.renk);
      ates.userData.guc = o.guc * (hafif ? 0.8 : 1);
    }
    if (k) {
      lamba.position.set(...k.k);
      lamba.color.set(k.renk);
      lamba.intensity = k.guc * (hafif ? 0.7 : 1);
    }
  };

  function boyaUygula(i, grup, T2) {
    const b = BOYALAR[i] ?? BOYALAR[0];
    M.duvar.color.set(b.duvar);
    for (const D of Object.values(DUVARLAR)) {
      T2.yerles(...D.yer);
      if (b.kusak) {
        T2.ekle(M[b.kusak], new THREE.PlaneGeometry(D.en, 0.26), { k: [0, 2.58, 0.006], uv: [Math.round(D.en / 0.52), 1] });
      }
      T2.kutu(M.duz, D.en, 0.022, 0.008, { k: [0, b.kusak ? 2.43 : 2.5, 0.003], renk: b.cizgi });
    }
  }

  function esyaGoster(yer, i, canlandir = false) {
    if (gosterilen[yer] === i) return;
    const eski = yerler[yer];
    if (eski) {
      eski.grup.traverse((n) => n.geometry?.dispose?.());
      scene.remove(eski.grup);
    }
    const kayit = { grup: new THREE.Group(), engeller: [], isiklar: [], canlilar: [] };
    const E = new Toplayici();
    if (yer === "boya") boyaUygula(i, kayit.grup, E);
    else {
      ESYA_YAPICILARI[yer]?.[i]?.(E, M, {
        Toplayici,
        grup: kayit.grup,
        golge: (x, z, w, d) => E.ekle(M.golge, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), { k: [x, 0.028, z] }),
        engel: (...e) => kayit.engeller.push(e),
        isik: (x, y, z, renk, guc) => kayit.isiklar.push({ k: [x, y, z], renk, guc }),
        canli: (fn) => kayit.canlilar.push(fn),
        ust: (x, y, z) => (sofraUstu = new THREE.Vector3(x, y, z).applyMatrix4(E.ust)),
      });
    }
    E.bitir(kayit.grup);
    kayit.grup.traverse((n) => {
      if (n.material === M.golge) n.renderOrder = -1;
    });
    scene.add(kayit.grup);
    yerler[yer] = kayit;
    gosterilen[yer] = i;
    isiklariAyarla();
    if (yer === "sofra") mektup.position.copy(sofraUstu);
    if (canlandir && yer !== "boya") canlananlar.push({ yer, t: 0, grup: kayit.grup });
    kirli = true;
    renderer.shadowMap.needsUpdate = true;
  }

  // Dokunma kutuları
  const kutular = Object.entries(YER_3B)
    .filter(([, b]) => b.dokun)
    .map(([yer, { dokun: [m, o] }]) => ({ yer, kutu: new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...m), new THREE.Vector3(...o)) }));
  const _v = new THREE.Vector3();

  // ---------- Ortam ışığı: odanın kendi görüntüsünden (pencere, duvar rengi ve ateş her yere yansır) ----------
  let ortam = null;
  let ortamSaati = 0;
  function ortamYenile() {
    kirli = false;
    if (hafif) return;
    const gizle = [huzmeGrubu, mektup];
    const eskiGor = gizle.map((g) => g.visible);
    gizle.forEach((g) => (g.visible = false));
    scene.environment = null;
    gok.intensity = 1.5; // yansıma çekilirken gökyüzü payı tam açık
    const pmrem = new THREE.PMREMGenerator(renderer);
    const yeni = pmrem.fromScene(scene, 0.02, 0.1, 40, { size: 128, position: new THREE.Vector3(0.1, 1.35, 0.5) });
    pmrem.dispose();
    ortam?.dispose();
    ortam = yeni;
    scene.environment = yeni.texture;
    scene.environmentIntensity = 0.92;
    gok.intensity = 0.72;
    gizle.forEach((g, i) => (g.visible = eskiGor[i]));
  }

  const tozGuncelle = hafif ? null : tozKur(scene, dokular, profil.ad === "yuksek" ? 90 : 45);

  return {
    esyaGoster,
    gosterilen,
    zemin: ODA,
    engeller: () => [...SABIT_ENGELLER, ...Object.values(yerler).flatMap((y) => y.engeller)],
    mektupGoster(acik) {
      mektup.visible = acik;
      renderer.shadowMap.needsUpdate = true;
    },
    /** Işının değdiği ilk eşya yeri; yoksa null */
    dokunulan(isin) {
      let en = null;
      let enUz = Infinity;
      for (const { yer, kutu } of kutular) {
        const n = isin.intersectBox(kutu, _v);
        const u = n ? n.distanceTo(isin.origin) : Infinity;
        if (u < enUz && u > 0.05) {
          enUz = u;
          en = yer;
        }
      }
      return en;
    },
    hazirMi: dokular.hazirMi,
    guncelle(t, dt) {
      zaman.value = t;
      ates.intensity = (ates.userData.guc ?? 0) * (0.84 + 0.1 * Math.sin(t * 9.1) + 0.07 * Math.sin(t * 15.7 + 1.3) + 0.05 * Math.sin(t * 4.3));
      for (const y of Object.values(yerler)) for (const fn of y.canlilar) fn(t, dt);
      if (mektup.visible) mektup.position.y = sofraUstu.y + 0.012 + Math.max(0, Math.sin(t * 2.2)) * 0.022;
      tozGuncelle?.(t, dt);
      // Yeni eşya hafifçe büyüyerek yerine oturur
      for (let i = canlananlar.length - 1; i >= 0; i--) {
        const c = canlananlar[i];
        c.t = Math.min(1, c.t + dt / 0.42);
        const s = 1 + Math.sin(c.t * Math.PI) * 0.05 - (1 - c.t) ** 3 * 0.3;
        const p = YER_3B[c.yer].dokun?.[0] ?? [0, 0, 0];
        const taban = ["raf", "duvar", "kandil"].includes(c.yer) ? p[1] : 0;
        c.grup.scale.setScalar(s);
        c.grup.position.set(p[0] * (1 - s), taban * (1 - s), p[2] * (1 - s));
        renderer.shadowMap.needsUpdate = true;
        if (c.t >= 1) {
          c.grup.scale.setScalar(1);
          c.grup.position.set(0, 0, 0);
          canlananlar.splice(i, 1);
        }
      }
      // Yansıma: değişiklikten kısa süre sonra bir kez (her karede değil)
      if (kirli && !canlananlar.length) {
        ortamSaati += dt;
        if (ortamSaati > 0.25 || !ortam) {
          ortamSaati = 0;
          ortamYenile();
        }
      }
    },
    birak() {
      ortam?.dispose();
      dokular.birak();
      for (const m of M.hepsi()) m.dispose();
    },
  };
}
