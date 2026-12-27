import * as THREE from "three";
import { Toplayici, yumusakAdim } from "../meydan3d/araclar";

// =============================================================
// 3B KÖY — insanlar
// 14 öğrenci karakteri (profil resimlerindeki kıyafetleriyle) ve köylüler.
// Her insan TEK modeldir: uzuv numarası uv.x'te durur, yürüyüşü ekran kartı oynatır (kişi başı 1 çizim).
// Uzuv: 0 gövde · 1 sol kol · 2 sağ kol · 3 sol bacak · 4 sağ bacak · 5 baş
// =============================================================

const TEN = 0xf0bd94;
const SAC = 0x3a2519;
const PAPUC = 0x6b4128;

/**
 * baslik: takke | bork | kulah | sarik | yazma | ortu | tac | yok · sac: kisa | dagin | kivircik | uzun | orgu | topuz | yok
 * etek: uzun elbise (yoksa kısa entari ve şalvar) · esya: tomar | kitap | yay | canta | yok
 */
export const KARAKTER_GORUNUMU = {
  ahmet: { baslik: "takke", baslikRenk: 0xfbf3df, serit: 0xc7a56a, sac: "kisa", sacRenk: 0x2b1c14, ust: 0xfaf0d8, yelek: 0x2a51a8, nakis: 0xd2543a, alt: 0xf3e6c4, kusak: 0xa3392c, esya: "tomar" },
  alp: { baslik: "bork", baslikRenk: 0x27406e, serit: 0x7a4a2a, sac: "dagin", sacRenk: 0x2b1c14, ust: 0x8a2f42, yelek: null, alt: 0x6b2636, kusak: 0x6b4128, esya: "yay" },
  omer: { baslik: "yok", sac: "dagin", sacRenk: 0x3a2417, ust: 0xefdcb6, yelek: 0x6f7a34, nakis: 0xd6b45a, alt: 0xe2cda0, kusak: 0x7d5a34, esya: "kitap", esyaRenk: 0x8a4a2a },
  yusuf: { baslik: "takke", baslikRenk: 0x1f8a52, serit: 0x146239, sac: "kisa", sacRenk: 0x2b1c14, ust: 0x5cc2c0, yelek: 0xead3a2, nakis: 0xcdb079, alt: 0x4fb1b2, kusak: 0xb98a4e },
  kerem: { baslik: "takke", baslikRenk: 0xc9752f, serit: 0x8f4c1c, sac: "kivircik", sacRenk: 0x5a3220, ust: 0xcf5f28, yelek: null, nakis: 0xe8b85a, alt: 0xb04f22, kusak: 0x3d5a8a, esya: "canta" },
  elif: { baslik: "ortu", baslikRenk: 0x4fb8b6, serit: 0xf0c778, ust: 0xfaf1da, yelek: 0x1f8580, nakis: 0x155f5f, alt: 0x1f8580, kusak: 0x14605e, etek: true },
  zeynep: { baslik: "ortu", baslikRenk: 0xa8303f, serit: 0x7c1f30, ust: 0x7c2c50, yelek: 0x7c2c50, nakis: 0xe0a850, alt: 0xf1e3c4, kusak: 0x5c1f3a, etek: true, esya: "kitap", esyaRenk: 0x7a4526 },
  meryem: { baslik: "ortu", baslikRenk: 0x4e9a74, serit: 0x37785a, ust: 0xfaf0d8, yelek: 0xdc9a2c, nakis: 0xa8641c, alt: 0xdc9a2c, kusak: 0x9a5f22, etek: true },
  bala: { baslik: "yok", sac: "orgu", sacRenk: 0x4a2b1a, cicek: 0xe03a34, ust: 0xfcf4e2, yelek: 0xa3292f, nakis: 0xe8b85a, alt: 0xa3292f, kusak: 0xd9a03c, etek: true },
  defne: { baslik: "tac", baslikRenk: 0x9a5f34, sac: "uzun", sacRenk: 0x7a4526, ust: 0x7fd0ac, yelek: null, nakis: 0xe07860, alt: 0x7fd0ac, kusak: 0xe08a6c, etek: true },
  gulfem: { baslik: "ortu", baslikRenk: 0x5fa8b0, serit: 0xe3c070, ust: 0xf5ead0, yelek: 0xb04a28, nakis: 0xe8b85a, alt: 0x3f7f98, kusak: 0x2f6480, etek: true },
  asiye: { baslik: "ortu", baslikRenk: 0x7c2440, serit: 0xc9963c, ust: 0x7a8534, yelek: 0xa8742c, nakis: 0xe0b85a, alt: 0xb07a30, kusak: 0x6b4a1e, etek: true },
  erva: { baslik: "yok", sac: "topuz", sacRenk: 0x2e1c14, cicek: 0xd2543a, cil: true, ust: 0xf8eed8, yelek: 0x315f98, nakis: 0xe0b04a, alt: 0x315f98, kusak: 0xb5442c, etek: true, boy: 0.9 },
  hira: { baslik: "ortu", baslikRenk: 0xcf5a35, serit: 0xf0c778, ust: 0xa06a34, yelek: 0x6f7a34, nakis: 0xd6b45a, alt: 0x7d5626, kusak: 0x9a4a28, etek: true, boy: 0.9 },
};

/** Köyde dolaşan yetişkinler */
export const KOYLULER = [
  { baslik: "sarik", baslikRenk: 0xf6f0e0, serit: 0x2b4f86, sac: "kisa", sakal: 0x8f867a, sacRenk: 0x8f867a, ust: 0x2f6a4a, yelek: 0x27583e, nakis: 0xd6b45a, alt: 0x2f6a4a, kusak: 0xc98a2b, etek: true, boy: 1.12, bas: 0.9 },
  { baslik: "ortu", baslikRenk: 0xf0e2c4, serit: 0xc98a3a, ust: 0x9a3a4a, yelek: 0x6b2a3c, nakis: 0xe0b04a, alt: 0x9a3a4a, kusak: 0x2f6a62, etek: true, boy: 1.06, bas: 0.92, esya: "kup" },
  { baslik: "takke", baslikRenk: 0xb9864e, serit: 0x7a5230, sac: "kisa", sacRenk: 0x3a2519, sakal: 0x3a2519, ust: 0xe9dcc0, yelek: 0x7a5a34, alt: 0x5f6b7a, kusak: 0xa3392c, boy: 1.12, bas: 0.9, esya: "odun" },
  { baslik: "ortu", baslikRenk: 0x7fae8a, serit: 0x4c7f5c, ust: 0xdcb878, yelek: 0x3f6a86, nakis: 0xf0dca8, alt: 0x3f6a86, kusak: 0xa8522e, etek: true, boy: 1.05, bas: 0.92, esya: "sepet" },
  { baslik: "kulah", baslikRenk: 0xa8522e, serit: 0xf0dfb8, sac: "kisa", sacRenk: 0x5a3a24, sakal: 0x5a3a24, ust: 0x3a6f88, yelek: 0x274f66, nakis: 0xd6b45a, alt: 0xb9a27c, kusak: 0xc9962c, boy: 1.12, bas: 0.9 },
  { baslik: "sarik", baslikRenk: 0xfaf4e4, serit: 0x7c2440, sac: "yok", sakal: 0xefe9de, sacRenk: 0xefe9de, ust: 0x6b4a6a, yelek: 0x523652, nakis: 0xd6b45a, alt: 0x6b4a6a, kusak: 0xb98a3a, etek: true, boy: 1.08, bas: 0.92, esya: "asa" },
];

const KOL_Y = 1.13;
const BACAK_Y = 0.62;
const BAS_Y = 1.24;
const kure = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
const kapsul = (r, u, b = 8) => new THREE.CapsuleGeometry(r, u, 3, b);

/** Bir insanın birleşik modeli */
export function insanGeo(g) {
  const T = new Toplayici();
  const mal = { userData: {} };
  let uzuv = 0;
  const ekle = (geo, ayar) => {
    T.ekle(mal, geo, ayar);
    const kova = T.kovalar.get(mal);
    const p = kova[kova.length - 1];
    const u = new Float32Array(p.attributes.position.count * 2);
    for (let i = 0; i < u.length; i += 2) u[i] = uzuv;
    p.setAttribute("uv", new THREE.BufferAttribute(u, 2));
  };
  const kutu = (w, h, d, a) => ekle(new THREE.BoxGeometry(w, h, d), a);
  const ten = g.ten ?? TEN;
  const altGolge = (x, y) => 0.72 + 0.28 * yumusakAdim(0.05, 0.8, y);

  // ---- Bacaklar, papuçlar ----
  for (const s of [-1, 1]) {
    uzuv = s < 0 ? 3 : 4;
    if (!g.etek) ekle(kapsul(0.115, 0.34), { k: [s * 0.13, 0.36, 0], o: [1, 1, 1], renk: g.alt, golge: altGolge });
    ekle(kure(0.115, 10, 7), { o: [0.86, 0.72, 1.45], k: [s * 0.13, 0.085, 0.055], renk: PAPUC });
    ekle(new THREE.ConeGeometry(0.05, 0.13, 6).rotateX(1.1), { k: [s * 0.13, 0.12, 0.2], renk: PAPUC }); // çarık burnu
  }

  // ---- Gövde ----
  uzuv = 0;
  const profil = (n) => new THREE.LatheGeometry(n.map(([a, b]) => new THREE.Vector2(a, b)), 16);
  if (g.etek) {
    // Uzun elbise: pileli etek
    const e = profil([[0.34, 0.1], [0.355, 0.13], [0.3, 0.45], [0.22, 0.84]]);
    const p = e.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const j = Math.floor(i / 4) % 16;
      const f = 1 + (j % 2 ? 0.05 : -0.05) * (1 - yumusakAdim(0.3, 0.84, p.getY(i)));
      p.setX(i, p.getX(i) * f);
      p.setZ(i, p.getZ(i) * f * 0.92);
    }
    e.computeVertexNormals();
    ekle(e, { boya: (c, x, y) => c.set(y < 0.17 && g.nakis ? g.nakis : g.alt).multiplyScalar(altGolge(x, y)) });
  } else {
    ekle(profil([[0.27, 0.42], [0.275, 0.45], [0.215, 0.84]]).scale(1, 1, 0.86), { renk: g.ust, golge: (x, y) => 0.78 + 0.22 * yumusakAdim(0.42, 0.8, y) });
  }
  ekle(profil([[0.21, 0.8], [0.235, 0.95], [0.245, 1.08], [0.19, 1.2], [0.09, 1.26]]).scale(1, 1, 0.82), { renk: g.ust });
  if (g.yelek) {
    // Önü açık yelek
    const y = new THREE.CylinderGeometry(0.262, 0.252, 0.44, 18, 2, true, 0.36, Math.PI * 2 - 0.72).scale(1, 1, 0.86);
    ekle(y, { k: [0, 0.99, 0], renk: g.yelek, golge: (a, b) => 0.84 + 0.16 * yumusakAdim(0.78, 1.1, b) });
    ekle(new THREE.TorusGeometry(0.2, 0.062, 6, 16, Math.PI * 1.55).rotateZ(-Math.PI * 0.275).rotateX(-Math.PI / 2 - 0.12).scale(1.05, 1, 0.86), { k: [0, 1.19, -0.005], renk: g.yelek });
    if (g.nakis) for (const s of [-1, 1]) {
      kutu(0.028, 0.42, 0.022, { k: [s * 0.098, 0.99, 0.216], d: [0, s * 0.42, 0], renk: g.nakis });
      for (const yy of [0.88, 1.0, 1.12]) kutu(0.05, 0.05, 0.02, { k: [s * 0.158, yy, 0.192], d: [0, s * 0.68, Math.PI / 4], renk: g.nakis });
    }
  } else if (g.nakis) kutu(0.13, 0.32, 0.02, { k: [0, 1.04, 0.2], renk: g.nakis });
  ekle(new THREE.CylinderGeometry(0.236, 0.244, 0.11, 16).scale(1, 1, 0.87), { k: [0, 0.81, 0], renk: g.kusak });
  kutu(0.07, 0.22, 0.03, { k: [0.12, 0.69, 0.215], d: [0.08, 0, 0.08], renk: g.kusak });
  ekle(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 8), { k: [0, 1.26, 0], renk: ten, golge: () => 0.82 });

  // ---- Kollar ----
  for (const s of [-1, 1]) {
    uzuv = s < 0 ? 1 : 2;
    ekle(kapsul(0.083, 0.2).rotateZ(s * 0.24), { k: [s * 0.285, 1.0, 0], renk: g.ust });
    ekle(new THREE.CylinderGeometry(0.078, 0.1, 0.2, 9).rotateZ(s * 0.12).rotateX(-0.28), { k: [s * 0.325, 0.82, 0.035], renk: g.ust, golge: () => 0.94 });
    if (g.nakis) ekle(new THREE.CylinderGeometry(0.102, 0.106, 0.035, 9).rotateZ(s * 0.12).rotateX(-0.28), { k: [s * 0.337, 0.735, 0.062], renk: g.nakis });
    ekle(kure(0.068, 8, 6), { k: [s * 0.342, 0.685, 0.075], renk: ten });
  }

  // ---- Eşyalar ----
  uzuv = 2;
  if (g.esya === "tomar") {
    ekle(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 9).rotateX(1.2), { k: [0.34, 0.7, 0.14], renk: 0xf5e4b8 });
    ekle(new THREE.CylinderGeometry(0.054, 0.054, 0.05, 9).rotateX(1.2), { k: [0.34, 0.7, 0.14], renk: 0xa3241f });
  } else if (g.esya === "kitap") {
    kutu(0.2, 0.27, 0.07, { k: [0.34, 0.72, 0.15], d: [0.25, 0.5, 0], renk: g.esyaRenk });
    kutu(0.185, 0.25, 0.05, { k: [0.352, 0.722, 0.156], d: [0.25, 0.5, 0], renk: 0xf5e8c8 });
  } else if (g.esya === "asa") ekle(new THREE.CylinderGeometry(0.025, 0.03, 1.5, 6), { k: [0.36, 0.78, 0.16], renk: 0x7a5538 });
  else if (g.esya === "sepet") {
    ekle(new THREE.CylinderGeometry(0.16, 0.12, 0.17, 10, 1, true), { k: [0.36, 0.55, 0.1], renk: 0xc99a58 });
    ekle(new THREE.CylinderGeometry(0.15, 0.12, 0.05, 10), { k: [0.36, 0.6, 0.1], renk: 0x6a4a2a });
    ekle(new THREE.TorusGeometry(0.13, 0.014, 5, 10, Math.PI), { k: [0.36, 0.63, 0.1], renk: 0xa87a3e });
    for (let i = 0; i < 4; i++) ekle(kure(0.055, 7, 5), { k: [0.36 + Math.cos(i * 1.6) * 0.07, 0.65, 0.1 + Math.sin(i * 1.6) * 0.07], renk: i % 2 ? 0xc22f24 : 0xe0a03a });
  }
  uzuv = 0;
  if (g.esya === "yay") {
    ekle(new THREE.TorusGeometry(0.42, 0.024, 5, 14, Math.PI * 0.95).rotateZ(-0.6), { k: [0.06, 1.0, -0.25], renk: 0x7a5230 });
    ekle(new THREE.CylinderGeometry(0.075, 0.06, 0.5, 8).rotateZ(-0.5), { k: [-0.12, 1.06, -0.26], renk: 0x5a3820 });
    for (let i = 0; i < 3; i++) kutu(0.03, 0.12, 0.05, { k: [-0.27 + i * 0.045, 1.36 - i * 0.015, -0.26], d: [0, 0, 0.5], renk: 0xf0e6d0 });
    for (const s of [-1, 1]) kutu(0.06, 0.52, 0.02, { k: [0, 1.0, 0.213], d: [-0.06, 0, s * 0.72], renk: 0x7a4a2a });
  } else if (g.esya === "canta") {
    kutu(0.13, 0.22, 0.24, { k: [-0.3, 0.68, 0.03], renk: 0x7a4a2a });
    kutu(0.14, 0.1, 0.25, { k: [-0.302, 0.75, 0.03], renk: 0x5f3820 });
    kutu(0.045, 0.56, 0.02, { k: [0, 1.0, 0.213], d: [-0.06, 0, -0.75], renk: 0x6b4128 });
  } else if (g.esya === "odun") {
    for (let i = 0; i < 5; i++) ekle(new THREE.CylinderGeometry(0.06, 0.06, 0.74, 6).rotateZ(Math.PI / 2), { k: [0, 0.95 + (i % 3) * 0.115, -0.27 - (i > 2 ? 0.11 : 0)], renk: i % 2 ? 0x9a7048 : 0xb58a5c });
  }

  // ---- Baş ----
  uzuv = 5;
  const b = g.bas ?? 1;
  const Y = BAS_Y + 0.27 * b;
  const R = 0.3 * b;
  const yer = (x, y, z) => [x * b, Y + y * b, z * b];
  ekle(kure(R, 18, 14), { o: [0.97, 1, 0.95], k: [0, Y, 0], boya: (c, x, y, z) => c.set(ten).lerp(new THREE.Color(0xf08f76), z > 0.1 * b ? 0.42 * Math.exp(-(((Math.abs(x) - 0.165 * b) ** 2 + (y - Y + 0.075 * b) ** 2) / (0.0045 * b * b))) : 0) });
  // Yüz: iri gözler, kaş, burun, gülümseme
  for (const s of [-1, 1]) {
    ekle(kure(0.047 * b, 10, 8), { o: [0.92, 1.25, 0.5], k: yer(s * 0.1, 0.0, 0.262), d: [0, s * 0.34, 0], renk: 0xffffff });
    ekle(kure(0.036 * b, 9, 7), { o: [0.95, 1.25, 0.5], k: yer(s * 0.096, -0.002, 0.276), d: [0, s * 0.34, 0], renk: 0x2a170e });
    ekle(kure(0.012 * b, 6, 4), { k: yer(s * 0.096 + 0.014, 0.022, 0.292), renk: 0xffffff });
    kutu(0.09 * b, 0.02 * b, 0.03 * b, { k: yer(s * 0.102, 0.083, 0.262), d: [0, s * 0.36, s * -0.12], renk: g.sacRenk ?? SAC });
    if (g.baslik !== "ortu") ekle(kure(0.055 * b, 8, 6), { o: [0.55, 1, 0.8], k: yer(s * 0.292, -0.02, 0), renk: ten, golge: () => 0.92 });
  }
  ekle(kure(0.027 * b, 7, 6), { k: yer(0, -0.055, 0.29), renk: ten, golge: () => 0.93 });
  ekle(new THREE.TorusGeometry(0.052 * b, 0.0105 * b, 5, 9, Math.PI).rotateZ(Math.PI), { k: yer(0, -0.095, 0.266), d: [0.2, 0, 0], renk: 0x9a3a30 });
  if (g.cil) for (const [x, y] of [[-0.15, -0.05], [-0.12, -0.075], [-0.17, -0.08], [0.15, -0.05], [0.12, -0.075], [0.17, -0.08]]) ekle(kure(0.0085 * b, 5, 4), { k: yer(x, y, 0.252 - Math.abs(x) * 0.12), renk: 0xb06a42 });
  if (g.sakal) {
    ekle(kure(0.21 * b, 12, 9), { o: [1.02, 0.86, 0.72], k: yer(0, -0.19, 0.115), renk: g.sakal });
    ekle(new THREE.TorusGeometry(0.06 * b, 0.022 * b, 5, 9, Math.PI), { k: yer(0, -0.105, 0.272), renk: g.sakal });
  }

  const sacR = g.sacRenk ?? SAC;
  const kabuk = (r, y, z, renk = sacR) => ekle(kure(r * b, 16, 12), { k: yer(0, y, z), renk, golge: (a, c) => 0.82 + 0.18 * yumusakAdim(Y - 0.1, Y + 0.3 * b, c) });
  if (g.sac && g.sac !== "yok" && g.baslik !== "ortu") {
    kabuk(0.327, 0.04, -0.05);
    if (g.sac === "kivircik") {
      for (let i = 0; i < 22; i++) {
        const a = 0.75 + (i / 21) * (Math.PI * 2 - 1.5);
        const k = i % 2;
        ekle(kure(0.088 * b, 7, 5), { k: yer(Math.sin(a) * 0.3, 0.1 - k * 0.15, Math.cos(a) * 0.3 - 0.02), renk: sacR, golge: () => 0.88 + k * 0.14 });
      }
      for (const [x, y] of [[-0.15, 0.17], [0, 0.185], [0.14, 0.17]]) ekle(kure(0.07 * b, 7, 5), { k: yer(x, y, 0.235), renk: sacR });
    } else {
      // Kâküller
      const tel = g.sac === "dagin" ? [[-0.2, 0.13, 0.4], [-0.11, 0.17, 0.25], [-0.02, 0.18, 0.1], [0.08, 0.175, -0.25], [0.17, 0.14, -0.45]] : [[-0.18, 0.15, 0.35], [-0.07, 0.185, 0.15], [0.05, 0.188, -0.1], [0.16, 0.155, -0.35]];
      for (const [x, y, d] of tel) ekle(kure(0.075 * b, 7, 6), { o: [0.9, 1.25, 0.6], k: yer(x, y, 0.235 - Math.abs(x) * 0.25), d: [-0.5, 0, d], renk: sacR });
      if (g.sac === "dagin" && g.baslik === "yok") for (let i = 0; i < 9; i++) ekle(new THREE.ConeGeometry(0.075 * b, 0.17 * b, 5), { k: yer(Math.sin(i * 2.4) * 0.16, 0.33 + (i % 3) * 0.02, Math.cos(i * 2.4) * 0.15 - 0.04), d: [Math.cos(i * 2.4) * 0.9, 0, -Math.sin(i * 2.4) * 0.9], renk: sacR });
    }
    if (g.sac === "uzun") {
      for (let i = 0; i < 9; i++) {
        const a = 1.25 + (i / 8) * (Math.PI * 2 - 2.5);
        ekle(kapsul(0.085 * b, 0.36 * b, 7), { k: yer(Math.sin(a) * 0.27, -0.2, Math.cos(a) * 0.25 - 0.03), d: [0, 0, Math.sin(a) * 0.16], renk: sacR, golge: () => 0.86 + (i % 2) * 0.14 });
      }
    }
    if (g.sac === "orgu") for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) ekle(kure((0.064 - i * 0.003) * b, 7, 6), { o: [1.05, 0.9, 1], k: yer(s * (0.27 - i * 0.008), -0.14 - i * 0.085, 0.1 + i * 0.012), renk: sacR, golge: () => 0.88 + (i % 2) * 0.16 });
      ekle(kure(0.045 * b, 6, 5), { k: yer(s * 0.215, -0.74, 0.18), renk: g.cicek });
    }
    if (g.sac === "topuz") for (const s of [-1, 1]) {
      ekle(kure(0.135 * b, 10, 8), { k: yer(s * 0.23, 0.29, -0.02), renk: sacR });
      ekle(new THREE.TorusGeometry(0.1 * b, 0.022 * b, 5, 10).rotateZ(s * 0.7), { k: yer(s * 0.175, 0.225, -0.01), renk: g.cicek });
      for (let i = 0; i < 4; i++) ekle(kure(0.036 * b, 6, 5), { k: yer(s * (0.33 + i * 0.012), 0.12 - i * 0.075, 0.04), renk: i % 2 ? g.cicek : sacR });
    }
    if (g.cicek && g.sac === "orgu") for (let i = 0; i < 5; i++) ekle(kure(0.028 * b, 6, 5), { k: yer(0.2 + Math.cos(i * 1.26) * 0.035, 0.2 + Math.sin(i * 1.26) * 0.035, 0.19), renk: g.cicek });
  }

  const serit = g.serit ?? g.baslikRenk;
  if (g.baslik === "takke") {
    ekle(new THREE.CylinderGeometry(0.292 * b, 0.316 * b, 0.13 * b, 18, 1, true), { k: yer(0, 0.2, -0.02), renk: g.baslikRenk });
    ekle(new THREE.SphereGeometry(0.294 * b, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 1), { k: yer(0, 0.262, -0.02), renk: g.baslikRenk });
    ekle(new THREE.CylinderGeometry(0.319 * b, 0.321 * b, 0.045 * b, 18, 1, true), { k: yer(0, 0.155, -0.02), renk: serit });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      kutu(0.035 * b, 0.035 * b, 0.02 * b, { k: yer(Math.sin(a) * 0.307, 0.215, Math.cos(a) * 0.307 - 0.02), d: [0, a, Math.PI / 4], renk: serit });
    }
    kutu(0.05 * b, 0.05 * b, 0.05 * b, { k: yer(0, 0.387, -0.02), d: [0, Math.PI / 4, 0], renk: serit });
  } else if (g.baslik === "bork") {
    ekle(new THREE.LatheGeometry([[0.31, 0], [0.29, 0.12], [0.2, 0.25], [0.06, 0.34], [0, 0.36]].map(([a, c]) => new THREE.Vector2(a * b, c * b)), 16), { k: yer(0, 0.16, -0.02), renk: g.baslikRenk });
    ekle(new THREE.TorusGeometry(0.3 * b, 0.072 * b, 8, 18).rotateX(Math.PI / 2).scale(1, 1.25, 1), { k: yer(0, 0.17, -0.01), renk: serit });
    for (const x of [-0.05, 0, 0.05]) kutu(0.014 * b, 0.075 * b, 0.02, { k: yer(x, 0.17, 0.355), renk: 0xf0e6d0 });
  } else if (g.baslik === "kulah") {
    ekle(new THREE.LatheGeometry([[0.31, 0], [0.27, 0.2], [0.18, 0.4], [0.08, 0.48], [0, 0.49]].map(([a, c]) => new THREE.Vector2(a * b, c * b)), 16), { k: yer(0, 0.14, -0.02), renk: g.baslikRenk });
    ekle(new THREE.TorusGeometry(0.295 * b, 0.05 * b, 7, 16).rotateX(Math.PI / 2), { k: yer(0, 0.16, -0.02), renk: serit });
  } else if (g.baslik === "sarik") {
    ekle(new THREE.SphereGeometry(0.26 * b, 14, 7, 0, 6.3, 0, 1.6).scale(1, 0.95, 1), { k: yer(0, 0.22, -0.02), renk: serit });
    [[0.27, 0.105, 0.17], [0.25, 0.1, 0.27]].forEach(([r, k, y], i) => ekle(new THREE.TorusGeometry(r * b, k * b, 8, 16).rotateX(Math.PI / 2).rotateZ(i ? 0.09 : -0.09), { k: yer(0, y, -0.02), renk: g.baslikRenk, golge: () => 0.92 + i * 0.08 }));
  } else if (g.baslik === "tac") {
    ekle(new THREE.TorusGeometry(0.322 * b, 0.028 * b, 6, 18, Math.PI).rotateX(-0.42), { k: yer(0, 0.045, -0.02), renk: g.baslikRenk });
  } else if (g.baslik === "ortu") {
    // Örtü: baştan biraz büyük ve geride duran küre; yüz açıklığı kendiliğinden çıkar
    const c0 = new THREE.Color(g.baslikRenk);
    ekle(kure(0.366 * b, 20, 16), {
      k: yer(0, 0.018, -0.086), o: [0.97, 1, 1],
      boya: (c, x, y, z) => c.copy(c0).multiplyScalar(0.84 + 0.2 * yumusakAdim(Y - 0.25, Y + 0.3, y) + 0.05 * Math.sin(y * 34 + x * 9)),
    });
    ekle(new THREE.TorusGeometry(0.212 * b, 0.03 * b, 7, 22).scale(1, 1.06, 1), { k: yer(0, 0.005, 0.205), renk: g.baslikRenk });
    ekle(new THREE.TorusGeometry(0.198 * b, 0.014 * b, 5, 20, Math.PI).scale(1, 1.06, 1), { k: yer(0, 0.012, 0.226), renk: serit });
    // Omuza dökülen kısım ve önde sarkan ucu
    uzuv = 0;
    const dokum = profil([[0.33, 0.985], [0.345, 1.0], [0.315, 1.12], [0.25, 1.25], [0.2, 1.31]]).scale(1, 1, 0.9);
    ekle(dokum, { k: [0, 0, -0.01], boya: (c, x, y, z) => c.copy(c0).multiplyScalar(y < 1.02 ? 0.72 : 0.86 + 0.16 * yumusakAdim(1, 1.3, y) + 0.05 * Math.sin(Math.atan2(x, z) * 9)) });
    kutu(0.17, 0.34, 0.05, { k: [-0.1, 0.94, 0.29], d: [0.1, -0.2, 0.06], renk: g.baslikRenk });
    kutu(0.172, 0.035, 0.054, { k: [-0.112, 0.785, 0.272], d: [0.1, -0.2, 0.06], renk: serit });
    ekle(new THREE.TorusGeometry(0.2, 0.062, 7, 16).rotateX(Math.PI / 2 - 0.2).scale(1.05, 1, 1), { k: [0, 1.25, 0.03], renk: g.baslikRenk });
    // Omuzda desen
    for (let i = 0; i < 9; i++) kutu(0.04, 0.04, 0.02, { k: [Math.sin(i * 0.7) * 0.335, 1.045, Math.cos(i * 0.7) * 0.3 - 0.01], d: [0.2, i * 0.7, Math.PI / 4], renk: serit });
    uzuv = 5;
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4;
      const h = 0.95 - (i / 12) * 1.25;
      const r = Math.sqrt(Math.max(0, 1 - h * h));
      const v = [Math.sin(a) * r, h, Math.cos(a) * r];
      if (v[2] > 0.45 && v[1] < 0.72) continue;
      ekle(new THREE.OctahedronGeometry(0.024 * b, 0), { k: yer(v[0] * 0.357, 0.018 + v[1] * 0.367, -0.086 + v[2] * 0.367), renk: serit });
    }
  }
  if (g.esya === "kup") {
    ekle(new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.18, 0.12], [0.17, 0.25], [0.08, 0.35], [0.11, 0.4], [0.08, 0.4], [0, 0.3]].map(([a, c]) => new THREE.Vector2(a, c)), 12), { k: yer(0, 0.39, -0.08), renk: 0xb8673c });
    ekle(new THREE.TorusGeometry(0.11, 0.035, 5, 12).rotateX(Math.PI / 2), { k: yer(0, 0.385, -0.08), renk: 0xf0e2c4 });
  }
  const grup = new THREE.Group();
  const [m] = T.bitir(grup);
  const geo = m.geometry;
  if (g.boy && g.boy !== 1) geo.scale(g.boy, g.boy, g.boy);
  geo.userData.boy = g.boy ?? 1;
  return geo;
}

/**
 * Yürüyen insan malzemesi: uzuvları köşe gölgelendiricisi döndürür.
 * yuru: x adım açısı · y adım şiddeti (0 durur, 1 yürür) · z el sallama · w nefes
 */
export function insanMalzemesi(hafif, boy = 1) {
  const m = hafif ? new THREE.MeshLambertMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const yuru = { value: new THREE.Vector4() };
  m.userData.yuru = yuru.value;
  m.onBeforeCompile = (s) => {
    s.uniforms.uYuru = yuru;
    s.uniforms.uBoy = { value: boy };
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec4 uYuru;
        uniform float uBoy;
        vec3 uzuvAci() { // x: öne-arkaya, y: yana açı, z: dönme yüksekliği
          float u = uv.x;
          float s = sin(uYuru.x) * uYuru.y;
          if (u < 0.5) return vec3(0.0, sin(uYuru.x) * uYuru.y * 0.035, 0.6);
          if (u < 1.5) return vec3(s * 0.85, 0.0, ${KOL_Y.toFixed(2)});
          if (u < 2.5) return vec3(-s * 0.85 * (1.0 - uYuru.z), uYuru.z * (2.45 + sin(uYuru.w * 5.0) * 0.28), ${KOL_Y.toFixed(2)});
          if (u < 3.5) return vec3(-s * 0.72, 0.0, ${BACAK_Y.toFixed(2)});
          if (u < 4.5) return vec3(s * 0.72, 0.0, ${BACAK_Y.toFixed(2)});
          return vec3(sin(uYuru.x * 2.0) * uYuru.y * 0.045 + sin(uYuru.w * 0.8) * 0.02, sin(uYuru.w * 0.6) * 0.05 * (1.0 - uYuru.y), ${BAS_Y.toFixed(2)});
        }
        vec3 uzuvDon(vec3 p, vec3 a) {
          float c = cos(a.x); float s = sin(a.x);
          p.yz = vec2(p.y * c - p.z * s, p.y * s + p.z * c);
          c = cos(a.y); s = sin(a.y);
          p.xy = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
          return p;
        }`
      )
      .replace("#include <beginnormal_vertex>", "vec3 uAci = uzuvAci();\nvec3 objectNormal = uzuvDon(normal, uAci);")
      .replace(
        "#include <begin_vertex>",
        `vec3 uMerkez = vec3(uv.x > 0.5 && uv.x < 1.5 ? -0.25 : (uv.x > 1.5 && uv.x < 2.5 ? 0.25 : 0.0), uAci.z, 0.0) * uBoy;
        vec3 transformed = uzuvDon(position - uMerkez, uAci) + uMerkez;
        transformed.y += abs(cos(uYuru.x)) * uYuru.y * 0.05 * step(uv.x, 2.5) + abs(cos(uYuru.x)) * uYuru.y * 0.05 * step(4.5, uv.x);
        transformed.y += sin(uYuru.w * 1.8) * 0.006 * step(0.7, position.y);`
      );
  };
  m.customProgramCacheKey = () => "koy-insan";
  return m;
}

/** Sahneye konacak insan: model + yürüyüş ayarı */
export function insanKur(gorunum, hafif) {
  const geo = insanGeo(gorunum);
  const malzeme = insanMalzemesi(hafif, gorunum.boy ?? 1);
  const m = new THREE.Mesh(geo, malzeme);
  m.frustumCulled = false;
  return { mesh: m, yuru: malzeme.userData.yuru, birak: () => (geo.dispose(), malzeme.dispose()) };
}
