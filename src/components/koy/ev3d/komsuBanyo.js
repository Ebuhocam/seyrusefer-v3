import * as THREE from "three";
import { sivriKemer, tohumluRastgele, yumusakAdim } from "../meydan3d/araclar";
import { ahsapAyar, ALTIN, BAKIR, CAM_AGACI, CEVIZ, ibrik, KOYU_CEVIZ, MESE, ocakYuzu, sardunya, testi, torna, yuvarlak } from "./esyalar";
import {
  badanali, batiya, doguya, eskiDuvar, eskiTahta, havluAs, idareLambasi, kaplama, KODA, kova, kuzeye, levhaZemin, ovalAyna, perdeAs, tasZemin, TAVAN_ISIKLARI, toprakZemin, yirtikPerde,
} from "./komsuOrtak";

// =============================================================
// Komşu evi — Banyo ve Tuvalet (0 eski tulumba · 1 ahşap gusülhane · 2 taş zemin · 3 mermer kurna)
// Tuvalet her seviyede kapısı kapalı bir bölmedir; içi görünmez.
// =============================================================

const PENCERELER = [
  { duvar: "kuzey", merkez: 0.35, w: 0.9, alt: 1.46, ust: 2.16 },
  { duvar: "dogu", merkez: 0.45, w: 0.96, alt: 1.46, ust: 2.16 },
];
const YIPRANMA = [["kuzey", 1.5, 5, 1.7], ["bati", -0.4, 9, 1.5], ["dogu", -1.0, 3, 1.2], ["dogu", 1.5, 8, null]];

// ---------- SU (kuzey duvarı) ----------
const SU_X = 0.35;
const suEngeli = (ek, w, z1) => {
  ek.golge(0, 0.45, w + 0.4, 1.3);
  ek.engel(SU_X - w / 2, -KODA.z, SU_X + w / 2, z1);
};
/** Damlayan su: musluktan aşağı düşer, yalakta kaybolur */
function damla(M, ek, x, y0, y1, z) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 7).scale(1, 1.6, 1), M.su);
  m.geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count * 3).fill(0.8), 3));
  m.position.set(x, y0, z);
  ek.grup.add(m);
  ek.canli((t) => {
    const k = (t * 0.8) % 1;
    m.visible = k < 0.42;
    m.position.y = y0 - (y0 - y1) * (k / 0.42) ** 2;
  });
}
const musluk = (T, M, x, y, z, b = 1) => {
  T.boru(M.pirinc, [x, y, z], [x, y, z + 0.13 * b], 0.016 * b, { renk: ALTIN }, 10);
  T.boru(M.pirinc, [x, y, z + 0.12 * b], [x, y - 0.06 * b, z + 0.14 * b], 0.013 * b, { renk: ALTIN }, 10);
  T.ekle(M.pirinc, torna([[0, 0], [0.02, 0], [0.014, 0.04], [0, 0.045]], 10, b), { k: [x, y + 0.012, z + 0.08 * b], renk: ALTIN });
  T.kutu(M.pirinc, 0.08 * b, 0.014 * b, 0.016 * b, { k: [x, y + 0.062 * b, z + 0.08 * b], renk: ALTIN });
  T.ekle(M.pirinc, new THREE.CylinderGeometry(0.035 * b, 0.035 * b, 0.012, 18).rotateX(Math.PI / 2), { k: [x, y, z + 0.006], renk: ALTIN });
};
/** Hamam kurnası: yere oturan, yivli oyulmuş geniş taş ya da mermer su teknesi */
const kurna = (T, M, malzeme, x, z, b, renk, uv = 1.1) => {
  const g = torna([[0, 0], [0.27, 0], [0.285, 0.035], [0.26, 0.06], [0.262, 0.08], [0.3, 0.17], [0.325, 0.28], [0.33, 0.35], [0.365, 0.375], [0.37, 0.44], [0.31, 0.44], [0.27, 0.32], [0, 0.26]], 48, b);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / b;
    const r = Math.hypot(p.getX(i), p.getZ(i)) / b;
    if (r < 0.255 || y < 0.07 || y > 0.355) continue;
    const k = 1 - 0.05 * Math.abs(Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 8));
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  g.computeVertexNormals();
  T.ekle(malzeme, g, { k: [x, 0, z], uv, renk, golge: (px, py) => 0.8 + 0.2 * yumusakAdim(0, 0.2, py) });
  T.ekle(M.su, new THREE.CircleGeometry(0.295 * b, 30).rotateX(-Math.PI / 2), { k: [x, 0.39 * b, z], renk: 0xa6dbe6 });
};
const suTasi = (T, M, x, y, z, malzeme, renk) => T.ekle(malzeme, torna([[0, 0.012], [0.03, 0], [0.085, 0.035], [0.09, 0.05], [0.08, 0.048], [0, 0.022]], 20), { k: [x, y, z], renk });

const SULAR = [
  // Eski tulumba ve ağaç yalak
  (T, M, ek) => {
    kuzeye(T, SU_X);
    const demir = 0x6d6a66;
    T.kutu(M.tas, 0.62, 0.16, 0.56, { k: [0, 0.08, 0.36], uv: 0.8, renk: 0xa39884 });
    T.ekle(M.demir, torna([[0, 0], [0.13, 0], [0.13, 0.03], [0.07, 0.05], [0.07, 0.42], [0.1, 0.44], [0.1, 0.72], [0.115, 0.73], [0.115, 0.77], [0.05, 0.8], [0.02, 0.84], [0, 0.84]], 18), { k: [0, 0.16, 0.36], renk: demir });
    T.boru(M.demir, [0, 0.98, 0.36], [0, 1.14, 0.36], 0.014, { renk: 0x55504c }, 8);
    // Kol
    const kol = new THREE.CatmullRomCurve3([[-0.02, 1.13, 0.36], [0.16, 1.17, 0.36], [0.36, 1.06, 0.36], [0.46, 0.8, 0.36]].map((n) => new THREE.Vector3(...n)));
    T.ekle(M.demir, new THREE.TubeGeometry(kol, 14, 0.017, 7), { renk: 0x7a4a34 });
    T.boru(M.demir, [0.1, 0.92, 0.36], [0.1, 1.16, 0.36], 0.012, { renk: 0x55504c }, 6);
    // Ağız
    const agiz = new THREE.CatmullRomCurve3([[-0.07, 0.76, 0.4], [-0.1, 0.78, 0.54], [-0.12, 0.74, 0.62], [-0.12, 0.68, 0.64]].map((n) => new THREE.Vector3(...n)));
    T.ekle(M.demir, new THREE.TubeGeometry(agiz, 12, 0.034, 10), { renk: demir });
    // Yalak: oyulmuş kütük
    const yalak = torna([[0, 0], [0.24, 0], [0.27, 0.12], [0.26, 0.24], [0.21, 0.24], [0.19, 0.1], [0, 0.09]], 18);
    T.ekle(M.ahsap, yalak.scale(1.75, 1, 0.92), { k: [-0.12, 0, 0.86], uv: 0.8, renk: 0x8f7257 });
    T.ekle(M.su, new THREE.CircleGeometry(0.2, 22).rotateX(-Math.PI / 2).scale(1.75, 1, 0.92), { k: [-0.12, 0.17, 0.86], renk: 0x86b8c0 });
    // Yerde su birikintisi
    T.ekle(M.su, new THREE.CircleGeometry(0.34, 20).rotateX(-Math.PI / 2).scale(1.3, 1, 0.8), { k: [0.42, 0.017, 0.98], renk: 0x4e6a68 });
    kova(T, M, 0.66, 0, 0.62, 0.95, { su: true, renk: 0x94785e });
    damla(M, ek, SU_X - 0.12, 0.66, 0.18, -KODA.z + 0.65);
    suEngeli(ek, 1.34, -1.22);
  },
  // Temiz su küpü, tahta sehpa
  (T, M, ek) => {
    kuzeye(T, SU_X);
    T.kutu(M.ahsap, 1.0, 0.05, 0.56, { k: [0, 0.34, 0.32], ...ahsapAyar(CAM_AGACI) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.07, 0.32, 0.07, { k: [sx * 0.43, 0.16, 0.32 + sz * 0.22], ...ahsapAyar(0xdcb078) });
    T.ekle(M.duz, torna([[0, 0], [0.13, 0], [0.24, 0.16], [0.28, 0.36], [0.25, 0.54], [0.16, 0.66], [0.15, 0.72], [0.19, 0.76], [0.16, 0.77], [0, 0.7]], 24, 0.9), { k: [-0.18, 0.365, 0.32], renk: 0xc07a50, golge: (x, y) => 0.7 + 0.3 * yumusakAdim(0.36, 0.7, y) });
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.18, 0.18, 0.025, 20), { k: [-0.18, 1.07, 0.32], uv: 0.5, renk: 0xd2b292 });
    // Tahta musluk
    T.boru(M.ahsap, [-0.18, 0.5, 0.5], [-0.18, 0.49, 0.66], 0.022, { uv: 0.4, renk: MESE }, 10);
    T.boru(M.ahsap, [-0.18, 0.48, 0.6], [-0.18, 0.57, 0.6], 0.012, { uv: 0.4, renk: CEVIZ }, 8);
    kova(T, M, -0.18, 0, 0.72, 0.95, { su: true });
    ibrik(T, M, 0.3, 0.365, 0.32, 0.62, M.bakir, BAKIR, 0.3);
    suTasi(T, M, 0.38, 0.365, 0.5, M.bakir, BAKIR);
    suEngeli(ek, 1.12, -1.42);
  },
  // Taş kurna
  (T, M, ek) => {
    kuzeye(T, SU_X);
    const s = new THREE.ExtrudeGeometry(sivriKemer(new THREE.Shape(), 1.16, 1.38, 0), { depth: 0.09, bevelEnabled: false, curveSegments: 8 });
    T.ekle(M.tas, s, { uv: 0.9, renk: 0xd6cab4 });
    kurna(T, M, M.tas, 0, 0.42, 1.12, 0xe2d6c0, 0.9);
    musluk(T, M, 0, 0.84, 0.09, 1.1);
    for (const q of [-1, 1]) {
      T.kutu(M.tas, 0.42, 0.3, 0.42, { k: [q * 0.72, 0.15, 0.24], uv: 0.8, renk: 0xc4b8a2 });
    }
    suTasi(T, M, 0.68, 0.302, 0.22, M.bakir, BAKIR);
    ibrik(T, M, -0.7, 0.3, 0.22, 0.55, M.bakir, BAKIR, 0.5);
    damla(M, ek, SU_X, 0.77, 0.44, -KODA.z + 0.09 + 0.154);
    suEngeli(ek, 1.86, -1.56);
  },
  // Mermer kurna: çini aynalıklı, sekizgen tekneli, iki musluklu
  (T, M, ek, ev) => {
    kuzeye(T, SU_X);
    // Aynalık: geniş mermer levha, içinde üç kemerli çini niş
    T.ekle(M.mermer, yuvarlak(1.96, 1.24, 0.09, 0.014), { k: [0, 0.62, 0.045], uv: 1.1 });
    T.ekle(M.mermer, yuvarlak(2.06, 0.07, 0.15, 0.018), { k: [0, 1.26, 0.075], uv: 1.1 });
    for (const [x, w, h] of [[-0.64, 0.46, 0.62], [0, 0.66, 0.72], [0.64, 0.46, 0.62]]) {
      T.ekle(M.cini, new THREE.ShapeGeometry(sivriKemer(new THREE.Shape(), w, h, 0), 10), { k: [x, 0.44, 0.093], uv: [3, 3] });
      T.ekle(M.mermer, ocakYuzu(w + 0.1, h + 0.06, w, h, 0.022, true), { k: [x, 0.44, 0.09], uv: 1.1, renk: 0xffffff });
    }
    // Tekne: sekiz yüzlü
    const g = torna([[0, 0], [0.4, 0], [0.42, 0.05], [0.37, 0.08], [0.37, 0.36], [0.44, 0.4], [0.44, 0.46], [0.36, 0.46], [0.33, 0.3], [0, 0.28]], 8).rotateY(Math.PI / 8).toNonIndexed();
    g.computeVertexNormals();
    T.ekle(M.mermer, g, { k: [0, 0, 0.5], uv: 1.1 });
    T.ekle(M.su, new THREE.CircleGeometry(0.35, 8).rotateZ(Math.PI / 8).rotateX(-Math.PI / 2), { k: [0, 0.42, 0.5], renk: 0x9fd6e4 });
    for (let k = -1; k <= 1; k++) {
      const a = (k * Math.PI) / 4;
      const r0 = 0.37 * Math.cos(Math.PI / 8) + 0.004;
      T.ekle(M.duz, new THREE.CircleGeometry(0.075, 8).rotateZ(Math.PI / 8).translate(0, 0, r0).rotateY(a), { k: [0, 0.22, 0.5], renk: ev.renk });
      T.ekle(M.pirinc, new THREE.CircleGeometry(0.045, 8).rotateZ(Math.PI / 8).translate(0, 0, r0 + 0.002).rotateY(a), { k: [0, 0.22, 0.5], renk: ALTIN });
    }
    for (const q of [-1, 1]) {
      musluk(T, M, q * 0.16, 0.8, 0.095, 1.25);
      // Oturma taşları
      T.ekle(M.mermer, yuvarlak(0.46, 0.34, 0.5, 0.03, 3), { k: [q * 0.86, 0.17, 0.34], uv: 1.1 });
      T.kutu(M.cini, 0.36, 0.16, 0.01, { k: [q * 0.86, 0.17, 0.592], uv: 0.3 });
    }
    suTasi(T, M, 0.86, 0.342, 0.32, M.pirinc, 0xf0c860);
    // Sabun ve lif
    T.ekle(M.duz, yuvarlak(0.09, 0.035, 0.06, 0.014, 3), { k: [-0.8, 0.36, 0.26], d: [0, 0.3, 0], renk: 0xe9dfa8 });
    T.ekle(M.kumas, new THREE.SphereGeometry(0.055, 12, 9).scale(1.2, 0.7, 1), { k: [-0.96, 0.375, 0.36], renk: 0xf0d9a0 });
    damla(M, ek, SU_X - 0.16, 0.71, 0.43, -KODA.z + 0.095 + 0.175);
    suEngeli(ek, 2.18, -1.4);
  },
];

// ---------- BÖLME (kuzeybatı köşesi; yerel z=0 kuzey duvarı) ----------
const BOLME = { x: -2.06, w: 1.22, d: 1.28 };
const bolmeyeYerles = (T) => T.yerles(BOLME.x, 0, -KODA.z, 0);
const bolmeEngeli = (ek) => {
  ek.golge(0, 0.8, BOLME.w + 0.4, BOLME.d + 0.7);
  ek.engel(-KODA.x, -KODA.z, BOLME.x + BOLME.w / 2 + 0.04, -KODA.z + BOLME.d + 0.05);
};
/** Tahta kapı: baklava delikli, tokmaklı */
function bolmeKapisi(T, M, { h = 1.86, w = 0.74, z, renk, koyu, kulp = M.demir, kulpRenk = 0x3f3a36, x = 0.0 }) {
  for (let i = 0; i < 4; i++) T.kutu(M.ahsap, w / 4 - 0.006, h, 0.035, { k: [x - w / 2 + (i + 0.5) * (w / 4), h / 2 + 0.03, z], uv: 0.8, damar: true, renk: i % 2 ? renk : new THREE.Color(renk).multiplyScalar(0.92) });
  for (const y of [0.3, h - 0.25]) T.kutu(M.ahsap, w, 0.09, 0.03, { k: [x, y, z + 0.028], uv: 0.8, damar: true, renk: koyu });
  T.ekle(M.duz, new THREE.CircleGeometry(0.06, 4), { k: [x, h - 0.48, z + 0.0185], renk: 0x2a1c12 });
  T.ekle(kulp, new THREE.TorusGeometry(0.04, 0.009, 7, 18), { k: [x + w / 2 - 0.1, 0.98, z + 0.034], renk: kulpRenk });
}

const BOLMELER = [
  // Çalı çit ve çuval bezi
  (T, M, ek) => {
    bolmeyeYerles(T);
    const r = tohumluRastgele(5);
    const cit = (x0, z0, x1, z1) => {
      const uz = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.round(uz / 0.07);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const h = 1.34 + r() * 0.36;
        const x = x0 + (x1 - x0) * t;
        const z = z0 + (z1 - z0) * t;
        T.boru(M.ahsap, [x, 0, z], [x + (r() - 0.5) * 0.09, h, z + (r() - 0.5) * 0.07], 0.016 + r() * 0.01, { uv: 0.4, renk: [0x8f7354, 0x7a6048, 0xa58a68][i % 3] }, 6);
      }
      for (const y of [0.4, 0.86, 1.2]) T.boru(M.ahsap, [x0, y, z0 + 0.03], [x1, y + 0.03, z1 + 0.03], 0.02, { uv: 0.5, renk: 0x6a523c }, 6);
    };
    cit(BOLME.w / 2, 0.02, BOLME.w / 2, BOLME.d - 0.06);
    cit(-BOLME.w / 2 + 0.02, BOLME.d, -0.32, BOLME.d);
    // Giriş yerine asılı bez
    const g = new THREE.PlaneGeometry(0.86, 1.42, 16, 10);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const alt = 0.5 - p.getY(i) / 1.42;
      p.setZ(i, Math.sin(p.getX(i) * 22) * 0.03 * (0.4 + alt * 0.6));
      p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 31) * 0.02 * alt);
    }
    g.computeVertexNormals();
    T.ekle(M.bez, g, { k: [0.16, 0.8, BOLME.d], renk: 0xa3906e });
    T.kutu(M.bez, 0.16, 0.18, 0.004, { k: [0.02, 0.7, BOLME.d + 0.04], d: [0, 0, 0.12], renk: 0x7a6a62 });
    T.boru(M.ahsap, [-0.36, 1.52, BOLME.d], [0.64, 1.52, BOLME.d], 0.017, { uv: 0.5, renk: 0x6a523c }, 7);
    bolmeEngeli(ek);
  },
  // Ahşap gusülhane
  (T, M, ek) => {
    bolmeyeYerles(T);
    const H = 2.0;
    const tahta = (x, z, w, don, i) => T.kutu(M.ahsap, w - 0.01, H, 0.035, { k: [x, H / 2, z], d: [0, don, 0], uv: 0.85, damar: true, renk: [CAM_AGACI, 0xe2bf8e, 0xecca9a][i % 3] });
    for (let i = 0; i < 8; i++) tahta(BOLME.w / 2, 0.08 + i * (BOLME.d / 8), BOLME.d / 8, Math.PI / 2, i);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) tahta(s * (0.43 + i * 0.12), BOLME.d, 0.12, 0, i + (s > 0 ? 1 : 0));
    T.kutu(M.ahsap, BOLME.w + 0.1, 0.1, 0.08, { k: [0, H - 0.02, BOLME.d], ...ahsapAyar(CEVIZ) });
    T.kutu(M.ahsap, 0.08, 0.1, BOLME.d, { k: [BOLME.w / 2, H - 0.02, BOLME.d / 2], ...ahsapAyar(CEVIZ) });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.06, H, 0.07, { k: [s * 0.39, H / 2, BOLME.d + 0.012], ...ahsapAyar(CEVIZ) });
    bolmeKapisi(T, M, { z: BOLME.d - 0.005, renk: 0xd8b484, koyu: CEVIZ });
    bolmeEngeli(ek);
  },
  // Kesme taş bölme, ahşap kapı
  (T, M, ek) => {
    bolmeyeYerles(T);
    const H = 2.14;
    const tas = { uv: 0.95, renk: 0xddd1bb };
    T.kutu(M.tas, 0.1, H, BOLME.d, { k: [BOLME.w / 2 - 0.02, H / 2, BOLME.d / 2], ...tas });
    for (const s of [-1, 1]) T.kutu(M.tas, 0.24, H, 0.1, { k: [s * 0.51, H / 2, BOLME.d - 0.02], ...tas });
    T.kutu(M.tas, 0.8, H - 1.92, 0.1, { k: [0, (H + 1.92) / 2, BOLME.d - 0.02], ...tas });
    T.kutu(M.tas, BOLME.w + 0.1, 0.07, 0.17, { k: [0.02, H, BOLME.d - 0.02], uv: 0.9, renk: 0xe8dcc6 });
    T.kutu(M.tas, 0.17, 0.07, BOLME.d, { k: [BOLME.w / 2 - 0.02, H, BOLME.d / 2], uv: 0.9, renk: 0xe8dcc6 });
    bolmeKapisi(T, M, { z: BOLME.d - 0.01, renk: 0xb48f6c, koyu: KOYU_CEVIZ, w: 0.78 });
    bolmeEngeli(ek);
  },
  // Çini kuşaklı beyaz bölme, oymalı kapı
  (T, M, ek, ev) => {
    bolmeyeYerles(T);
    const H = 2.2;
    const mer = { uv: 1.1, renk: 0xffffff };
    const siva = { uv: 1.4, renk: 0xfffaf0 };
    T.kutu(M.siva, 0.1, H, BOLME.d, { k: [BOLME.w / 2 - 0.02, H / 2, BOLME.d / 2], ...siva });
    T.kutu(M.karo, 0.012, 1.2, BOLME.d, { k: [BOLME.w / 2 + 0.034, 0.6, BOLME.d / 2], uv: 0.42 });
    for (const s of [-1, 1]) {
      T.kutu(M.siva, 0.24, H, 0.1, { k: [s * 0.51, H / 2, BOLME.d - 0.02], ...siva });
      T.kutu(M.karo, 0.24, 1.2, 0.012, { k: [s * 0.51, 0.6, BOLME.d + 0.034], uv: 0.42 });
      T.kutu(M.mermer, 0.07, 1.98, 0.13, { k: [s * 0.41, 0.99, BOLME.d - 0.01], ...mer });
    }
    T.kutu(M.siva, 0.8, H - 1.94, 0.1, { k: [0, (H + 1.94) / 2, BOLME.d - 0.02], ...siva });
    T.kutu(M.mermer, 0.9, 0.08, 0.14, { k: [0, 1.98, BOLME.d - 0.01], ...mer });
    for (const [w, d, x, z] of [[BOLME.w + 0.12, 0.2, 0.02, BOLME.d - 0.02], [0.2, BOLME.d, BOLME.w / 2 - 0.02, BOLME.d / 2]]) T.kutu(M.mermer, w, 0.07, d, { k: [x, H, z], ...mer });
    T.kutu(M.duz, 0.016, 0.045, BOLME.d, { k: [BOLME.w / 2 + 0.036, 1.215, BOLME.d / 2], renk: ev.renk });
    // Kapı: iki tablalı, pirinç kollu
    const z = BOLME.d - 0.01;
    T.kutu(M.ahsap, 0.76, 1.94, 0.04, { k: [0, 0.98, z], ...ahsapAyar(CEVIZ) });
    T.ekle(M.ahsap, yuvarlak(0.56, 0.62, 0.02, 0.008), { k: [0, 0.44, z + 0.024], ...ahsapAyar(MESE) });
    T.ekle(M.ahsap, new THREE.ExtrudeGeometry(sivriKemer(new THREE.Shape(), 0.56, 0.92, 0), { depth: 0.014, bevelEnabled: false, curveSegments: 8 }), { k: [0, 0.88, z + 0.018], uv: 0.8, renk: MESE });
    T.ekle(M.pirinc, new THREE.TorusGeometry(0.1, 0.01, 6, 24), { k: [0, 1.36, z + 0.036], renk: ALTIN });
    T.ekle(M.duz, new THREE.CircleGeometry(0.09, 8), { k: [0, 1.36, z + 0.035], renk: ev.renk });
    T.boru(M.pirinc, [0.3, 1.0, z + 0.05], [0.2, 1.0, z + 0.06], 0.011, { renk: ALTIN }, 8);
    T.ekle(M.pirinc, new THREE.CylinderGeometry(0.024, 0.024, 0.03, 14).rotateX(Math.PI / 2), { k: [0.3, 1.0, z + 0.034], renk: ALTIN });
    bolmeEngeli(ek);
  },
];

// ---------- EL YIKAMA (batı duvarı, bölme ile iç kapı arası) ----------
const LAV_Z = 0.02;
const lavEngeli = (ek, w, d) => {
  ek.golge(0, d / 2, w + 0.4, d + 0.5);
  ek.engel(-KODA.x, LAV_Z - w / 2, -KODA.x + d, LAV_Z + w / 2);
};
const LAVABOLAR = [
  (T, M, ek) => {
    batiya(T, LAV_Z);
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.19, 0.22, 0.42, 16), { k: [0, 0.21, 0.28], uv: 0.6, renk: 0x84664c });
    testi(T, M, 0.05, 0.42, 0.24, 0.6, 0x9a6244);
    idareLambasi(T, M, -0.1, 0.42, 0.34);
    ek.isik(-KODA.x + 0.5, 0.85, LAV_Z + 0.1, 0xffa040, 2.2);
    T.boru(M.demir, [0.34, 1.52, 0], [0.34, 1.54, 0.08], 0.007, { renk: 0x4a4540 }, 6);
    havluAs(T, M, 0.34, 1.52, 0.06, 0.24, 0.5, 0x9c927c, 0x7a6a62);
    lavEngeli(ek, 0.5, 0.5);
  },
  (T, M, ek, ev) => {
    batiya(T, LAV_Z);
    T.ekle(M.ahsap, yuvarlak(0.76, 0.04, 0.44, 0.01), { k: [0, 0.74, 0.24], ...ahsapAyar(CAM_AGACI) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) T.kutu(M.ahsap, 0.05, 0.72, 0.05, { k: [sx * 0.32, 0.36, 0.24 + sz * 0.16], ...ahsapAyar(0xdcb078) });
    T.kutu(M.ahsap, 0.66, 0.03, 0.36, { k: [0, 0.22, 0.24], ...ahsapAyar(0xdcb078) });
    T.ekle(M.bakir, torna([[0, 0], [0.14, 0], [0.23, 0.1], [0.22, 0.105], [0, 0.03]], 24), { k: [-0.08, 0.76, 0.25], renk: BAKIR });
    ibrik(T, M, 0.24, 0.76, 0.2, 0.55, M.bakir, BAKIR, Math.PI);
    T.boru(M.ahsap, [-0.3, 1.5, 0.05], [0.3, 1.5, 0.05], 0.014, { uv: 0.4, renk: CEVIZ }, 8);
    havluAs(T, M, 0, 1.5, 0.05, 0.36, 0.46, 0xf4ead2, ev.kumas);
    lavEngeli(ek, 0.8, 0.5);
  },
  (T, M, ek, ev) => {
    batiya(T, LAV_Z);
    T.ekle(M.tas, torna([[0, 0], [0.2, 0], [0.19, 0.06], [0.12, 0.1], [0.12, 0.62], [0.2, 0.7], [0, 0.7]], 20), { k: [0, 0, 0.26], uv: 0.8, renk: 0xd6cab4 });
    T.ekle(M.tas, torna([[0, 0], [0.2, 0], [0.3, 0.12], [0.3, 0.17], [0.26, 0.17], [0.2, 0.08], [0, 0.06]], 24).scale(1.12, 1, 0.86), { k: [0, 0.68, 0.28], uv: 0.8, renk: 0xe4d8c2 });
    T.ekle(M.su, new THREE.CircleGeometry(0.25, 22).rotateX(-Math.PI / 2).scale(1.12, 1, 0.86), { k: [0, 0.81, 0.28], renk: 0xa6dbe6 });
    musluk(T, M, 0, 1.08, 0.0, 1);
    ovalAyna(T, M, 0, 1.56, 0.012, 0.24, { cerceve: M.ahsap, renk: CEVIZ });
    T.boru(M.ahsap, [0.36, 1.32, 0.05], [0.74, 1.32, 0.05], 0.013, { uv: 0.4, renk: CEVIZ }, 8);
    havluAs(T, M, 0.55, 1.32, 0.05, 0.3, 0.48, 0xfaf3e2, ev.kumas);
    lavEngeli(ek, 0.72, 0.56);
  },
  // Mermer el yıkama, altın çerçeveli ayna
  (T, M, ek, ev) => {
    batiya(T, LAV_Z);
    const kapak = ev.renk;
    T.kutu(M.duz, 0.96, 0.62, 0.42, { k: [0, 0.43, 0.22], renk: 0xe9dcc0 });
    for (const s of [-1, 1]) {
      T.ekle(M.duz, yuvarlak(0.44, 0.54, 0.022, 0.008), { k: [s * 0.235, 0.43, 0.436], renk: kapak });
      T.ekle(M.duz, new THREE.ExtrudeGeometry(sivriKemer(new THREE.Shape(), 0.3, 0.4, 0), { depth: 0.01, bevelEnabled: false, curveSegments: 6 }), { k: [s * 0.235, 0.22, 0.444], uv: 0.8, renk: 0xf4ead2 });
      T.ekle(M.pirinc, new THREE.SphereGeometry(0.016, 10, 8), { k: [s * 0.05, 0.5, 0.46], renk: ALTIN });
      for (const q of [0.08, 0.38]) T.ekle(M.pirinc, new THREE.SphereGeometry(0.04, 12, 9), { k: [s * 0.42, 0.06, q], renk: ALTIN });
    }
    T.ekle(M.mermer, yuvarlak(1.04, 0.06, 0.52, 0.018, 3), { k: [0, 0.77, 0.26], uv: 1.1 });
    T.ekle(M.mermer, torna([[0, 0.02], [0.14, 0], [0.23, 0.1], [0.235, 0.13], [0.2, 0.13], [0, 0.05]], 28).scale(1.15, 1, 0.9), { k: [0, 0.8, 0.28], uv: 1.1 });
    T.ekle(M.su, new THREE.CircleGeometry(0.2, 24).rotateX(-Math.PI / 2).scale(1.15, 1, 0.9), { k: [0, 0.905, 0.28], renk: 0xa6dbe6 });
    musluk(T, M, 0, 1.12, 0.012, 1.1);
    ovalAyna(T, M, 0, 1.68, 0.02, 0.32);
    T.ekle(M.pirinc, new THREE.SphereGeometry(0.036, 12, 8).scale(1.6, 1, 0.5), { k: [0, 2.03, 0.03], renk: ALTIN });
    T.ekle(M.duz, yuvarlak(0.08, 0.03, 0.055, 0.012, 3), { k: [0.38, 0.815, 0.3], renk: 0xe9dfa8 });
    T.ekle(M.pirinc, new THREE.CylinderGeometry(0.013, 0.013, 0.05, 10).rotateX(Math.PI / 2), { k: [0.72, 1.44, 0.03], renk: ALTIN });
    T.boru(M.pirinc, [0.58, 1.42, 0.06], [0.88, 1.42, 0.06], 0.01, { renk: ALTIN }, 8);
    havluAs(T, M, 0.73, 1.42, 0.06, 0.26, 0.5, 0xfffaf0, ev.kumas);
    sardunya(T.yerles(-KODA.x + 0.2, 0.8, LAV_Z + 0.38, 0), M, 0, 0, 0.36, 7, 0xf07a9a);
    lavEngeli(ek, 1.06, 0.56);
  },
];

// ---------- HAVLULUK (doğu duvarı, pencerenin altı) ----------
const HAVLU_Z = 0.55;
const havluEngeli = (ek, w, d) => {
  ek.golge(0, d / 2, w + 0.4, d + 0.5);
  ek.engel(KODA.x - d, HAVLU_Z - w / 2, KODA.x, HAVLU_Z + w / 2);
};
const katliHavlu = (T, M, x, y, z, renkler, w = 0.36) =>
  renkler.forEach((renk, i) => T.ekle(M.kumas, yuvarlak(w, 0.075, 0.28, 0.03, 3), { k: [x, y + 0.038 + i * 0.072, z], d: [0, (i % 2) * 0.05, 0], renk }));

/** Takunya: hamam nalını */
const takunya = (T, M, x, z, don, sedef) => {
  for (const s of [-1, 1]) {
    const c = Math.cos(don);
    const q = Math.sin(don);
    const o = [x + s * 0.06 * c, z - s * 0.06 * q];
    T.ekle(M.ahsap, new THREE.CylinderGeometry(0.5, 0.5, 1, 18).scale(0.085, 0.022, 0.24).rotateY(don), { k: [o[0], 0.07, o[1]], uv: 0.4, renk: KOYU_CEVIZ });
    for (const b of [-0.06, 0.06]) T.ekle(M.ahsap, new THREE.BoxGeometry(0.075, 0.06, 0.02).translate(0, 0, b).rotateY(don), { k: [o[0], 0.03, o[1]], uv: 0.4, renk: KOYU_CEVIZ });
    T.ekle(sedef ? M.pirinc : M.kumas, new THREE.TorusGeometry(0.045, 0.012, 6, 14, Math.PI).translate(0, 0, 0.03).rotateY(don), { k: [o[0], 0.075, o[1]], renk: sedef ? ALTIN : 0x8b2430 });
  }
};

const HAVLULUKLAR = [
  (T, M, ek) => {
    doguya(T, HAVLU_Z);
    // Devrilmiş kova, süpürge ve otlar
    kova(T, M, -0.1, 0.13, 0.42, 0.9, { d: [1.45, 0, 0.3], renk: 0x7f6850 });
    T.boru(M.ahsap, [0.5, 0.36, 0.2], [0.44, 1.36, 0.05], 0.014, { uv: 0.4, renk: 0x9a8064 }, 7);
    const r = tohumluRastgele(8);
    for (let i = 0; i < 26; i++) T.boru(M.duz, [0.5 + (r() - 0.5) * 0.04, 0.4, 0.19], [0.5 + (r() - 0.5) * 0.24, 0.02, 0.24 + (r() - 0.5) * 0.12], 0.005, { renk: r() < 0.5 ? 0xb89a5a : 0x9a7f48 }, 4);
    ek.golge(0.1, 0.35, 1.2, 0.9);
    ek.engel(2.1, 0.2, KODA.x, 1.2);
  },
  (T, M, ek, ev) => {
    doguya(T, HAVLU_Z);
    T.ekle(M.ahsap, yuvarlak(1.1, 0.05, 0.4, 0.012), { k: [0, 0.44, 0.24], ...ahsapAyar(CAM_AGACI) });
    for (const s of [-1, 1]) T.kutu(M.ahsap, 0.05, 0.42, 0.34, { k: [s * 0.44, 0.21, 0.24], ...ahsapAyar(0xdcb078) });
    katliHavlu(T, M, -0.24, 0.465, 0.24, [0xf4ead2, ev.kumas]);
    T.ekle(M.hasir, torna([[0, 0], [0.13, 0], [0.17, 0.15], [0.155, 0.15], [0, 0.03]], 22), { k: [0.26, 0.465, 0.24], uv: [4, 1], renk: 0xe0be88 });
    takunya(T, M, 0.05, 0.6, 0.2, false);
    havluEngeli(ek, 1.12, 0.48);
  },
  (T, M, ek, ev) => {
    doguya(T, HAVLU_Z);
    T.kutu(M.tas, 1.5, 0.4, 0.44, { k: [0, 0.2, 0.22], uv: 0.9, renk: 0xd0c4ae });
    T.ekle(M.ahsap, yuvarlak(1.54, 0.045, 0.48, 0.012), { k: [0, 0.42, 0.235], ...ahsapAyar(MESE) });
    katliHavlu(T, M, -0.46, 0.443, 0.24, [ev.kumas, 0xf4ead2, ev.ikinci]);
    T.kutu(M.ahsap, 1.3, 0.09, 0.03, { k: [0, 1.32, 0.015], ...ahsapAyar(CEVIZ) });
    for (const x of [-0.45, -0.15, 0.15, 0.45]) T.boru(M.ahsap, [x, 1.32, 0.02], [x, 1.35, 0.1], 0.012, { uv: 0.4, renk: CEVIZ }, 8);
    havluAs(T, M, 0.45, 1.33, 0.07, 0.24, 0.5, ev.kumas, 0xf4e0a8);
    havluAs(T, M, 0.12, 1.33, 0.07, 0.24, 0.56, 0xf4ead2, ev.ikinci);
    takunya(T, M, 0.1, 0.62, 0.2, false);
    havluEngeli(ek, 1.56, 0.5);
  },
  // Mermer seki, işlemeli havlular, çiçek
  (T, M, ek, ev) => {
    doguya(T, HAVLU_Z);
    T.kutu(M.mermer, 1.6, 0.4, 0.46, { k: [0, 0.2, 0.23], uv: 1.1, renk: 0xf2ece0 });
    T.kutu(M.cini, 1.44, 0.24, 0.01, { k: [0, 0.2, 0.464], uv: 0.36 });
    T.ekle(M.mermer, yuvarlak(1.68, 0.06, 0.52, 0.02, 3), { k: [0, 0.43, 0.26], uv: 1.1 });
    T.ekle(M.kumas, yuvarlak(0.86, 0.09, 0.44, 0.035, 3), { k: [0.26, 0.5, 0.25], renk: ev.kumas });
    katliHavlu(T, M, -0.5, 0.46, 0.25, [0xfffaf0, ev.ikinci, 0xfffaf0, ev.kumas]);
    T.boru(M.pirinc, [-0.62, 1.32, 0.09], [0.62, 1.32, 0.09], 0.012, { renk: ALTIN }, 10);
    for (const s of [-1, 1]) T.ekle(M.pirinc, new THREE.SphereGeometry(0.026, 12, 9), { k: [s * 0.63, 1.32, 0.09], renk: ALTIN });
    [[-0.4, 0xfffaf0, ev.kumas], [0, ev.kumas, 0xf4e0a8], [0.4, 0xfffaf0, ev.ikinci]].forEach(([x, renk, serit]) => havluAs(T, M, x, 1.32, 0.09, 0.3, 0.52, renk, serit));
    takunya(T, M, 0.3, 0.68, 0.2, true);
    // Ayak havlusu
    T.ekle(M.kumas, yuvarlak(0.8, 0.02, 0.5, 0.009, 2), { k: [-0.25, 0.012, 0.92], renk: 0xfffaf0 });
    for (const s of [-1, 1]) T.kutu(M.kumas, 0.03, 0.022, 0.5, { k: [-0.25 + s * 0.32, 0.013, 0.92], renk: ev.kumas });
    sardunya(T.yerles(2.3, 0, 1.72, 0), M, 0, 0, 0.86, 3, 0xe03a34);
    ek.engel(2.06, 1.46, KODA.x, 2.0);
    doguya(T, HAVLU_Z);
    havluEngeli(ek, 1.7, 0.54);
  },
];

// Duvar diplerinde biten otlar (0. seviye: "bahçede" kalmış banyo)
function otlar(T, M) {
  T.yerles(0, 0, 0, 0);
  const r = tohumluRastgele(19);
  for (let i = 0; i < 20; i++) {
    const kuzey = r() < 0.5;
    const x = kuzey ? 1.1 + r() * 1.5 : 2.56 - r() * 0.16;
    const z = kuzey ? -2.3 + r() * 0.2 : -2.2 + r() * 2.2;
    const b = 0.7 + r() * 0.8;
    for (const a of [0, 1.57]) T.ekle(M.yabanOt, new THREE.PlaneGeometry(0.3 * b, 0.26 * b).translate(0, 0.12 * b, 0).rotateY(a + r() * 0.6), { k: [x, 0, z], renk: r() < 0.5 ? 0xb8cc84 : 0x9ab870 });
  }
}

const PERDELER = [
  (T, M) => yirtikPerde(T, M, PENCERELER[1]),
  (T, M) => perdeAs(T, M, M.bez, PENCERELER, { renk: 0xfff3dc, topla: 0.12, boyEk: 0.04 }),
  (T, M) => perdeAs(T, M, M.basma, PENCERELER, { uv: [1.6, 1.9], topla: 0.2, boyEk: 0.04 }),
  (T, M, ek, ev) => perdeAs(T, M, M.bez, PENCERELER, { renk: 0xfffaf0, topla: 0.34, bag: ev.kumas, boyEk: 0.04 }),
];

export const BANYO = {
  pencereler: PENCERELER,
  sira: ["duvar", "zemin", "su", "bolme", "lavabo", "havlu", "perde", "kandil"],
  isikYerleri: { ates: "lavabo", lamba: "kandil" },
  baslangic: { x: 0.15, z: 1.95, yaw: 0.12, pitch: -0.14 },
  yerler: {
    oda: { bak: [1.1, 1.72, 2.05, -0.25, 0.8, -1.7] },
    su: { ad: "su", bak: [0.35, 1.4, 0.3, SU_X, 0.7, -2.2], dokun: [[SU_X, 0.65, -2.0], [1.4, 1.3, 0.9]], yanina: [0.35, -0.95] },
    bolme: { bak: [-1.2, 1.4, 0.8, BOLME.x, 1.05, -1.2], dokun: [[BOLME.x, 1.05, -1.75], [1.25, 2.1, 1.3]], yanina: [-1.6, -0.65] },
  },
  yapicilar: (ev) => ({
    duvar: [
      (T, M, ek) => eskiDuvar(T, M, ek, YIPRANMA),
      badanali,
      (T, M, ek) => {
        ek.boya({ duvar: ev.duvar, cizgi: ev.cizgi });
        kaplama(T, M, M.tas, 1.12, PENCERELER, { metre: 1.2, renk: 0xe0d4be, bordur: 0xc8bca6, bordurMalzeme: M.tas });
      },
      (T, M, ek) => {
        ek.boya({ duvar: 0xfffaf0, cizgi: ev.cizgi });
        kaplama(T, M, M.karo, 1.34, PENCERELER, { metre: 0.42, bordur: ev.renk });
      },
    ],
    zemin: [
      (T, M) => {
        toprakZemin(T, M, { saman: false });
        otlar(T, M);
      },
      eskiTahta,
      tasZemin,
      (T, M) => levhaZemin(T, M, M.mermer, 0.6, (i, j) => ((i + j) % 2 ? 0xe4ddd0 : 0xffffff), 0xa89f8e),
    ],
    su: SULAR,
    bolme: BOLMELER,
    lavabo: LAVABOLAR,
    havlu: HAVLULUKLAR,
    perde: PERDELER,
    kandil: TAVAN_ISIKLARI,
  }),
};
