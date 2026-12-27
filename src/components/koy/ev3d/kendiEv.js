import * as THREE from "three";
import { yumusakAdim } from "../meydan3d/araclar";
import { BOYALAR, ESYA_YAPICILARI, ODA, PENCERELER, YER_3B } from "./esyalar";

// =============================================================
// Kendi Evim — oda tanımı (oda.js ve EvOdasi3D.js bu tanımdan kurar)
// Eşyalardan ayrı, hep yerinde duranlar: yüklük, su küpü, askılık
// =============================================================

const YUKLUK = { z: 2.05, w: 1.4, d: 0.46, h: 2.25 };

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

/**
 * Oda tanımı alanları:
 * oda ölçü · pencereler · kapilar (güney ya da batı duvarı, m: duvar boyunca yeri) · yerler (dokunma, kamera, etiket) · yapicilar (yer → seçenek listesi)
 * sira: açılışta kurulma sırası · duragan: değişince büyüyerek gelmeyen yerler · isikYerleri: hangi yer hangi ışığı verir
 */
export const KENDI_EV = {
  kod: "kendi_evim",
  giris: "🚪 Evine giriyorsun…",
  oda: ODA,
  pencereler: PENCERELER,
  kapilar: [{ duvar: "guney", m: 0.95, w: 0.94, h: 2.04 }],
  tahtaZemin: true,
  yerler: YER_3B,
  yapicilar: { ...ESYA_YAPICILARI, boya: BOYALAR.map((b) => (T, M, ek) => ek.boya(b)) },
  sira: ["boya", "hali", "ocak", "sofra", "sedir", "kandil", "perde", "masa", "duvar", "raf", "kose"],
  duragan: ["boya"],
  isikYerleri: { ates: "ocak", lamba: "kandil" },
  mektupYeri: "sofra",
  // Kapıdan yeni girmiş gibi: ocağa ve halıya bakarak başlar
  baslangic: { x: 0.75, z: 2.2, yaw: 0.17, pitch: -0.1 },
  engeller: [
    [-ODA.x, YUKLUK.z - YUKLUK.w / 2, -ODA.x + YUKLUK.d, YUKLUK.z + YUKLUK.w / 2],
    [2.44, 2.2, 3.2, 2.8],
  ],
  sabitKur(T, M) {
    yuklukKur(T, M);
    ufakEsyalar(T, M);
  },
};
