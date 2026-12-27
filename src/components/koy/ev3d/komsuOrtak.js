import * as THREE from "three";
import { gurultu, sivriKemer, tohumluRastgele, yumusakAdim } from "../meydan3d/araclar";
import { ALTIN, BAKIR, camKandil, fenerGovdesi, haliSer, perdeTak, torna, yuvarlak, zincir } from "./esyalar";
import { duvarGeo, duvarYerleri, tahtaZemin } from "./oda";

// =============================================================
// Komşu evleri — üç odanın (yatak, mutfak, banyo) ortak parçaları
// Her yapıcı listesinin sırası odanın güzellik seviyesidir: 0 eski · 1 · 2 · 3 tamam.
// Oda ölçüleri (m): x -2.7..2.7 (batı..doğu), z -2.4..2.4 (kuzey..güney), tavan 2.7
// =============================================================

export const KODA = { x: 2.7, z: 2.4, h: 2.7 };
export const DIS_KAPI = { duvar: "guney", m: 0.1, w: 0.94, h: 2.04 };
export const IC_KAPI = { duvar: "bati", m: 1.5, w: 0.88, h: 1.98 };

/** Yerel eksen duvara oturur: x duvar boyunca, +z odanın içine */
export const kuzeye = (T, x) => T.yerles(x, 0, -KODA.z, 0);
export const doguya = (T, z) => T.yerles(KODA.x, 0, z, -Math.PI / 2);
export const batiya = (T, z) => T.yerles(-KODA.x, 0, z, Math.PI / 2);

const kenardan = (x, z) => Math.min(KODA.x - Math.abs(x), KODA.z - Math.abs(z));
const zeminGolgesi = (x, y, z) => 0.62 + 0.38 * yumusakAdim(0, 0.5, kenardan(x, z));
const tonla = (renk, t) => new THREE.Color(renk).multiplyScalar(t);

// ---------- ZEMİN ----------
export function toprakZemin(T, M, { saman = true } = {}) {
  T.yerles(0, 0, 0, 0);
  const g = new THREE.PlaneGeometry(KODA.x * 2, KODA.z * 2, 40, 36).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, gurultu(p.getX(i) * 2.1 + 9, p.getZ(i) * 2.1) * 0.014 - 0.002);
  g.computeVertexNormals();
  const a = new THREE.Color(0xc49c70);
  const b = new THREE.Color(0x92704f);
  T.ekle(M.siva, g, { uv: 1.1, golge: zeminGolgesi, boya: (c, x, y, z) => c.copy(a).lerp(b, gurultu(x * 1.3 + 3, z * 1.3) * 0.7 + gurultu(x * 5, z * 5 + 7) * 0.3) });
  const r = tohumluRastgele(31);
  for (let i = 0; i < 34; i++) {
    const s = 0.012 + r() * 0.022;
    T.ekle(M.duz, new THREE.IcosahedronGeometry(s, 0).scale(1.3, 0.6, 1), { k: [(r() - 0.5) * 5, 0.012, (r() - 0.5) * 4.4], d: [0, r() * 6, 0], renk: r() < 0.5 ? 0x8f8374 : 0x7a6a58 });
  }
  if (!saman) return;
  for (let i = 0; i < 60; i++) T.kutu(M.duz, 0.07 + r() * 0.1, 0.004, 0.005, { k: [(r() - 0.5) * 4.8, 0.016, (r() - 0.5) * 4.2], d: [0, r() * 3.1, 0], renk: 0xc9a860 });
}

export const eskiTahta = (T, M) => tahtaZemin(T, M, KODA, { ton: 0xad9076, oynama: 0.5, aralik: 0.018 });
export const temizTahta = (T, M) => tahtaZemin(T, M, KODA);
export const cilaliTahta = (T, M) => tahtaZemin(T, M, KODA, { ton: 0xe8c197, oynama: 0.16, aralik: 0.004 });

export function tasZemin(T, M) {
  T.yerles(0, 0, 0, 0);
  T.ekle(M.tas, new THREE.PlaneGeometry(KODA.x * 2, KODA.z * 2, 18, 16).rotateX(-Math.PI / 2), {
    uv: 1.5,
    golge: zeminGolgesi,
    boya: (c, x, y, z) => c.set(0xd2c6b2).multiplyScalar(0.86 + gurultu(x * 1.7, z * 1.7 + 4) * 0.24),
  });
}

/** Levha levha döşeme (mermer, karo): renk(i, j) damaya izin verir */
export function levhaZemin(T, M, malzeme, boy, renk, derz = 0xb9ad98) {
  T.yerles(0, 0, 0, 0);
  T.ekle(M.duz, new THREE.PlaneGeometry(KODA.x * 2, KODA.z * 2, 8, 8).rotateX(-Math.PI / 2), { k: [0, -0.004, 0], renk: derz, golge: zeminGolgesi });
  const r = tohumluRastgele(8);
  const nx = Math.round((KODA.x * 2) / boy);
  const nz = Math.round((KODA.z * 2) / boy);
  const w = (KODA.x * 2) / nx;
  const d = (KODA.z * 2) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    T.ekle(malzeme, new THREE.PlaneGeometry(w - 0.008, d - 0.008, 2, 2).rotateX(-Math.PI / 2), {
      k: [-KODA.x + (i + 0.5) * w, 0, -KODA.z + (j + 0.5) * d],
      uv: 1.1,
      renk: tonla(renk(i, j), 0.95 + r() * 0.08),
      golge: zeminGolgesi,
    });
  }
}

// ---------- DUVAR ----------
/** Duvarda yukarıdan aşağı inen çatlak (yerel x duvar boyunca) */
function catlak(T, M, x, y, boy, tohum, z = 0.004) {
  const r = tohumluRastgele(tohum);
  const cizgi = (x0, y0, uz, en, yon) => {
    const n = Math.max(4, Math.round(uz / 0.09));
    const konum = [];
    let px = x0;
    let py = y0;
    const dal = [];
    for (let i = 0; i <= n; i++) {
      const w = en * (1 - i / n) + 0.0015;
      konum.push([px - w, py], [px + w, py]);
      if (i > 1 && i < n - 1 && r() < 0.22) dal.push([px, py]);
      px += (r() - 0.5 + yon) * 0.085;
      py -= uz / n;
    }
    const g = new THREE.BufferGeometry();
    const v = [];
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [konum[i * 2], konum[i * 2 + 1], konum[i * 2 + 2], konum[i * 2 + 3]];
      for (const q of [a, c, b, b, c, d]) v.push(q[0], q[1], z);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2));
    g.computeVertexNormals();
    T.ekle(M.duz, g, { renk: 0x4e443a });
    return dal;
  };
  const dallar = cizgi(x, y, boy, 0.009, (r() - 0.5) * 0.4);
  dallar.slice(0, 3).forEach(([dx, dy], i) => cizgi(dx, dy, boy * 0.32, 0.005, i % 2 ? 0.55 : -0.55));
}

/** Sıvası dökülmüş yer: kırık kenarlı sıva, altından taş örgü */
function dokuk(T, M, x, y, w, h, tohum) {
  const r = tohumluRastgele(tohum);
  const n = 15;
  const kenar = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 0.72 + r() * 0.32;
    return [Math.cos(a) * (w / 2) * k, Math.sin(a) * (h / 2) * k];
  });
  const sekil = (b) => {
    const s = new THREE.Shape();
    kenar.forEach(([a, c], i) => (i ? s.lineTo(a * b, c * b) : s.moveTo(a * b, c * b)));
    return new THREE.ShapeGeometry(s.closePath());
  };
  T.ekle(M.duz, sekil(1.1), { k: [x, y, 0.004], renk: 0x9c8c78 });
  T.ekle(M.tas, sekil(1), { k: [x, y, 0.007], uv: 0.95, renk: 0xb0a08a });
}

/** Duvar dibinden yükselen nem izi: lekenin yalnız üst ucu görünür */
const nemLekesi = (T, M, x) => T.ekle(M.golge, new THREE.PlaneGeometry(2.4, 1.5), { k: [x, -0.42, 0.009] });

/** Bakımsız duvar: kararmış sıva, çatlak, dökük. liste: [duvar, x, tohum, dokukY] */
export function eskiDuvar(T, M, ek, liste) {
  ek.boya({ duvar: 0xcbbba2 });
  const D = duvarYerleri(KODA);
  for (const [ad, x, tohum, dokukY] of liste) {
    T.yerles(...D[ad].yer);
    catlak(T, M, x, 2.5, 0.9 + (tohum % 3) * 0.3, tohum);
    if (dokukY) dokuk(T, M, x + 0.12, dokukY, 0.62 + (tohum % 4) * 0.08, 0.42 + (tohum % 3) * 0.07, tohum + 5);
    nemLekesi(T, M, x - 0.2);
  }
}

/** Yeni badana: temiz, süssüz duvar */
export const badanali = (T, M, ek) => ek.boya({ duvar: 0xf6ecd8 });

/** Duvar kaplaması: pencere ve kapıların çevresinden kesilir (karo, taş, ahşap lambri) */
export function kaplama(T, M, malzeme, y1, pencereler, { metre = 0.4, renk = 0xffffff, bordur = null, bordurMalzeme = null } = {}) {
  for (const [ad, D] of Object.entries(duvarYerleri(KODA))) {
    const delik = pencereler.filter((p) => p.duvar === ad);
    for (const k of [DIS_KAPI, IC_KAPI]) if (k.duvar === ad) delik.push({ merkez: -k.m, w: k.w + 0.24, alt: -1, ust: k.h + 0.13 });
    T.yerles(...D.yer);
    const g = duvarGeo(D.en, delik, 0, y1, { pay: 0, metre });
    T.ekle(malzeme, g, { k: [0, 0, 0.012], renk, golge: (x, y) => (0.78 + 0.22 * yumusakAdim(0, 0.45, D.en / 2 - Math.abs(x))) * (0.78 + 0.22 * yumusakAdim(0, 0.4, y)) });
    if (bordur == null) continue;
    // Üst bordür: açıklıkların arasında kalan parçalar
    const kes = delik.filter((d) => d.ust > y1 && d.alt < y1).sort((a, b) => a.merkez - b.merkez);
    let a = -D.en / 2;
    for (const d of [...kes, { merkez: D.en / 2, w: 0 }]) {
      const b = d.merkez - d.w / 2;
      if (b - a > 0.03) T.kutu(bordurMalzeme ?? M.duz, b - a, 0.05, 0.034, { k: [(a + b) / 2, y1, 0.017], uv: bordurMalzeme ? 0.9 : null, damar: true, renk: bordur });
      a = d.merkez + d.w / 2;
    }
  }
}

// ---------- AYDINLATMA ----------
/** Küçük idare lambası: gaz haznesi ve titrek alev */
export function idareLambasi(T, M, x, y, z) {
  T.ekle(M.demir, torna([[0, 0], [0.05, 0], [0.055, 0.03], [0.03, 0.055], [0.014, 0.06], [0.014, 0.08], [0, 0.08]], 14), { k: [x, y, z], renk: 0x6a5c4a });
  T.ekle(M.demir, new THREE.TorusGeometry(0.022, 0.005, 5, 12), { k: [x + 0.066, y + 0.03, z], renk: 0x6a5c4a });
  T.ekle(M.koz, new THREE.SphereGeometry(0.012, 8, 7).scale(1, 2.3, 1), { k: [x, y + 0.104, z], renk: 0xffa53c });
}

const LAMBA_Z = 0.15;
/** Tavandan sarkan ışık: 0 yok, 1 demir fener, 2 bakır fener, 3 üç renkli cam kandil */
export const TAVAN_ISIKLARI = [
  () => {},
  (T, M, ek) => {
    T.yerles(0, 0, LAMBA_Z, 0);
    zincir(T, M, 0, 2.42, KODA.h - 0.14, 0);
    fenerGovdesi(T, M, 0, 2.14, 0, 0.92, M.demir, 0x4a4643, 4);
    ek.isik(0, 2.02, LAMBA_Z, 0xffc47a, 2.6);
  },
  (T, M, ek) => {
    T.yerles(0, 0, LAMBA_Z, 0);
    zincir(T, M, 0, 2.44, KODA.h - 0.14, 0, BAKIR, M.bakir);
    fenerGovdesi(T, M, 0, 2.12, 0, 1.08, M.bakir, BAKIR, 8);
    ek.isik(0, 2.0, LAMBA_Z, 0xffc070, 3.5);
  },
  (T, M, ek) => {
    T.yerles(0, 0, LAMBA_Z, 0);
    T.ekle(M.pirinc, torna([[0, 0], [0.16, 0.02], [0.17, 0.05], [0, 0.07]], 20), { k: [0, KODA.h - 0.2, 0], renk: ALTIN });
    [[0, 1.98, 0.05, 1.05, "mozaikMavi"], [-0.27, 2.16, -0.06, 0.86, "mozaikKirmizi"], [0.27, 2.2, -0.02, 0.86, "mozaikYesil"]].forEach(([x, y, z, b, ad]) => {
      T.boru(M.pirinc, [x, y + 0.4 * b, z], [x * 0.35, KODA.h - 0.18, z * 0.4], 0.005, { renk: ALTIN }, 5);
      camKandil(T, M, x, y, z, b, M[ad]);
    });
    ek.isik(0, 1.96, LAMBA_Z, 0xffd0a0, 4.4);
  },
];

// ---------- KUMAŞ ----------
/** Yorgan: kapitone kabartı, kenarlardan aşağı dökülür */
export function yorgan(T, M, x, y, z, w, d, renk, islem, { sarkma = 0.16, kabar = 0.022, n = 5, malzeme } = {}) {
  const W = w + sarkma * 2;
  const g = new THREE.PlaneGeometry(W, d, 34, 30).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  const u0 = p.array.slice();
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i);
    const pz = p.getZ(i);
    const tasan = Math.max(0, Math.abs(px) - w / 2);
    const s = Math.sign(px);
    const puf = kabar * Math.sqrt(Math.abs(Math.sin((px / w) * Math.PI * n) * Math.sin((pz / d) * Math.PI * (n + 1))));
    const on = yumusakAdim(d / 2, d / 2 - 0.09, pz) * yumusakAdim(-d / 2, -d / 2 + 0.05, pz);
    if (tasan > 0) p.setXYZ(i, s * (w / 2 + 0.02 + tasan * 0.18 + Math.sin(pz * 13) * 0.008), y - tasan * 0.96 + 0.004, pz);
    else p.setXYZ(i, px, y + 0.012 + puf - (1 - on) * 0.05 - 0.02 * yumusakAdim(w / 2 - 0.07, w / 2, Math.abs(px)), pz);
  }
  g.computeVertexNormals();
  const c1 = new THREE.Color(renk);
  const c2 = new THREE.Color(islem);
  // Desen, kumaş düzken çizilmiş gibi: kenar şeridi ve ortada baklava göbek
  const sira = g.index.array.slice();
  T.ekle(malzeme ?? M.kumas, g, {
    k: [x, 0, z],
    yuzBoya: true,
    boya: (c, _x, _y, _z, i) => {
      const t = i - (i % 3);
      let a = 0;
      let b = 0;
      for (let q = 0; q < 3; q++) {
        a += u0[sira[t + q] * 3] / 3;
        b += u0[sira[t + q] * 3 + 2] / 3;
      }
      const u = Math.abs(a) / (w / 2);
      const v = Math.abs(b) / (d / 2);
      const kenar = Math.max(u, v);
      const gobek = u + v;
      c.copy((kenar > 0.74 && kenar < 0.86) || (gobek < 0.62 && gobek > 0.42) || gobek < 0.2 ? c2 : c1);
    },
  });
}

export const kilimSer = (T, M, malzeme, en, boy, yer, sacak) => haliSer(T, M, malzeme, en, boy, sacak, yer);

/** Her pencereye perde; kısa: tezgâh ve banyo pencereleri için eteği denizlikte biter */
export const perdeAs = (T, M, malzeme, pencereler, ayar) => perdeTak(T, M, malzeme, { oda: KODA, pencereler, ...ayar });

/** Eski evde perde niyetine çivilenmiş çuval bezi */
export function yirtikPerde(T, M, p) {
  if (p.duvar === "kuzey") kuzeye(T, p.merkez);
  else doguya(T, p.merkez);
  const w = p.w * 0.62;
  const h = (p.ust - p.alt) * 0.72;
  const g = new THREE.PlaneGeometry(w, h, 12, 8);
  const q = g.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const u = q.getX(i) / w;
    const alt = 0.5 - q.getY(i) / h;
    q.setY(i, q.getY(i) - alt * (Math.sin(u * 21) * 0.05 + Math.sin(u * 47) * 0.03) + Math.sin(u * 3.1 + 1.5) * -0.05 * (1 - alt));
    q.setZ(i, Math.sin(u * 16) * 0.016);
  }
  g.computeVertexNormals();
  T.ekle(M.bez, g, { k: [-p.w * 0.17, p.ust - h / 2 + 0.03, 0.05], renk: 0xa89675 });
  T.ekle(M.bez, new THREE.PlaneGeometry(0.13, 0.12), { k: [-p.w * 0.1, p.ust - h * 0.55, 0.072], d: [0, 0, 0.2], renk: 0x7a6a8a });
}

// ---------- KAPLAR ----------
const tencereProfili = [[0, 0], [0.16, 0], [0.18, 0.03], [0.18, 0.17], [0.2, 0.185], [0.17, 0.185], [0, 0.16]];
export function tencere(T, M, x, y, z, b = 1, { renk = BAKIR, kapak = false, malzeme = M.bakir } = {}) {
  T.ekle(malzeme, torna(tencereProfili, 20, b), { k: [x, y, z], renk });
  for (const s of [-1, 1]) T.ekle(malzeme, new THREE.TorusGeometry(0.03 * b, 0.008 * b, 5, 10), { k: [x + s * 0.2 * b, y + 0.13 * b, z], renk });
  if (!kapak) return;
  T.ekle(malzeme, torna([[0.2, 0.18], [0.17, 0.215], [0.06, 0.25], [0.02, 0.255], [0.03, 0.28], [0, 0.29]], 20, b), { k: [x, y, z], renk });
}

/** Tahta kova: çemberli, içinde su olabilir */
export function kova(T, M, x, y, z, b = 1, { su = false, renk = 0xb08a62, d = [0, 0, 0] } = {}) {
  const g = torna([[0, 0.02], [0.125, 0], [0.16, 0.27], [0.145, 0.27], [0.112, 0.03], [0, 0.03]], 16, b);
  T.ekle(M.ahsap, g, { k: [x, y, z], d, uv: 0.5, renk });
  if (d[0] || d[2]) return;
  for (const [h, r] of [[0.06, 0.137], [0.2, 0.155]]) T.ekle(M.demir, new THREE.TorusGeometry(r * b, 0.007 * b, 5, 20).rotateX(Math.PI / 2), { k: [x, y + h * b, z], renk: 0x57504a });
  T.ekle(M.demir, new THREE.TorusGeometry(0.155 * b, 0.006 * b, 5, 18, Math.PI), { k: [x, y + 0.26 * b, z], d: [0.5, 0.4, 0], renk: 0x57504a });
  if (su) T.ekle(M.su, new THREE.CircleGeometry(0.14 * b, 18).rotateX(-Math.PI / 2), { k: [x, y + 0.225 * b, z], renk: 0x6fb4c8 });
}

export function cuval(T, M, x, z, b = 1, { renk = 0xc2a878, ic = null, tohum = 1 } = {}) {
  const g = torna([[0, 0], [0.17, 0], [0.235, 0.07], [0.25, 0.2], [0.225, 0.36], [0.17, 0.45], [0.2, 0.5], [0.175, 0.505], [0.145, 0.45], [0, 0.43]], 30, b);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.045 * Math.sin(a * 3 + tohum) + 0.03 * Math.sin(a * 7 + p.getY(i) * 12 + tohum);
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  g.computeVertexNormals();
  T.ekle(M.bez, g, { k: [x, 0, z], renk, golge: (px, py) => 0.68 + 0.32 * yumusakAdim(0, 0.25 * b, py) });
  if (ic != null) T.ekle(M.kumas, new THREE.SphereGeometry(0.15 * b, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), { k: [x, 0.42 * b, z], renk: ic });
}

/** Çini tabak: kenarda ince su, ortada çiçek; dik (duvarda, rafta) ya da yatık */
export function tabak(T, M, x, y, z, r, { yatik = false, renk = 0x2a5fa8 } = {}) {
  const d = yatik ? [-Math.PI / 2, 0, 0] : [-0.12, 0, 0];
  T.ekle(M.duz, new THREE.CylinderGeometry(r, r * 0.72, 0.014, 26).rotateX(Math.PI / 2), { k: [x, y, z], d, renk: 0xfaf5e8 });
  const on = (n) => (yatik ? [x, y + n, z] : [x, y + n * 0.12, z + n]);
  const sus = (geo, c, n = 0.0085) => T.ekle(M.duz, geo, { k: on(n), d, renk: c });
  sus(new THREE.RingGeometry(r * 0.9, r * 0.96, 26), renk);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    sus(new THREE.CircleGeometry(r * 0.17, 8).scale(0.55, 1.25, 1).translate(0, r * 0.38, 0).rotateZ(a), i % 2 ? 0x2f93a8 : renk);
    sus(new THREE.CircleGeometry(r * 0.055, 6).translate(0, r * 0.74, 0).rotateZ(a), 0xc2452f);
  }
  sus(new THREE.CircleGeometry(r * 0.15, 10), 0xc2452f, 0.009);
}

/** Kapaklı dolap gövdesi: ön yüzü eşit bölmeli */
export function dolapGovdesi(T, M, w, h, d, bolme, { renk, kapak, y0 = 0, x = 0, kulp = M.pirinc, kulpRenk = ALTIN, boyali = false } = {}) {
  // Boyalı dolapta ahşap damarı görünmez
  const m = boyali ? M.duz : M.ahsap;
  T.kutu(m, w, h, d, { k: [x, y0 + h / 2, d / 2], uv: 0.9, damar: true, renk });
  for (let i = 0; i < bolme; i++) {
    const g = w / bolme;
    const cx = x - w / 2 + (i + 0.5) * g;
    T.ekle(m, yuvarlak(g - 0.03, h - 0.07, 0.022, 0.008), { k: [cx, y0 + h / 2, d + 0.008], uv: 0.9, damar: true, renk: kapak });
    T.ekle(m, yuvarlak(g - 0.15, h - 0.21, 0.012, 0.005), { k: [cx, y0 + h / 2, d + 0.02], uv: 0.9, damar: true, renk: tonla(kapak, 1.18) });
    T.ekle(kulp, new THREE.SphereGeometry(0.016, 10, 8), { k: [cx + (i % 2 ? -1 : 1) * (g / 2 - 0.055), y0 + h / 2 + 0.02, d + 0.032], renk: kulpRenk });
  }
}

/** Oval ayna, altın çerçeve */
export function ovalAyna(T, M, x, y, z, r, { cerceve = M.pirinc, renk = ALTIN } = {}) {
  T.ekle(M.ayna, new THREE.CircleGeometry(r, 32).scale(0.76, 1, 1), { k: [x, y, z + 0.012], renk: 0xe6eef0 });
  T.ekle(cerceve, new THREE.TorusGeometry(r, r * 0.09, 8, 36).scale(0.76, 1, 1), { k: [x, y, z + 0.012], renk });
}

export function havluAs(T, M, x, y, z, w, h, renk, serit) {
  for (const [s, b] of [[1, h], [-1, h * 0.72]]) {
    const g = new THREE.PlaneGeometry(w, b, 8, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 34) * 0.007 * (0.6 - p.getY(i) / b));
    g.computeVertexNormals();
    T.ekle(M.bez, g, { k: [x, y - b / 2, z + s * 0.014], renk });
    if (s > 0) for (const o of [0.8, 0.87]) T.kutu(M.bez, w, 0.016, 0.004, { k: [x, y - b * o, z + 0.021], renk: serit });
  }
}

/** Sivri kemer biçiminde düz levha */
export const kemerLevha = (w, h, kalin) => new THREE.ExtrudeGeometry(sivriKemer(new THREE.Shape(), w, h, 0), { depth: kalin, bevelEnabled: false, curveSegments: 8 });
