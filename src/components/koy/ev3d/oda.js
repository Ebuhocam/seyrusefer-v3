import * as THREE from "three";
import { Toplayici, tohumluRastgele, tuvalYap, yumusakAdim } from "../meydan3d/araclar";
import { dokuKutuphanesi } from "../meydan3d/malzemeler";
import { odaMalzemeleri } from "./malzemeler";

// =============================================================
// 3B oda kurucu: duvar, pencere, tavan, kapı, ışık (Kendi Evim ve komşu evleri ortak kullanır)
// Hangi oda olduğunu "tanim" söyler: kendiEv.js ya da komsu.js.
// Eşyalar ayrı ayrı kurulur; biri değişince yalnız o parça yenilenir.
// =============================================================

/** Güneşin geldiği yön: kuzeydoğudan alçak sabah ışığı, pencere izleri halıya düşer */
const GUNES = new THREE.Vector3(6, 5, -4).normalize();
const DUVAR_KALIN = 0.26;

const kesimler = (a, b, ara, zorunlu) => {
  const n = Math.max(1, Math.round((b - a) / ara));
  const s = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  for (const z of zorunlu) if (z > a && z < b) s.push(z);
  return [...new Set(s.map((x) => +x.toFixed(4)))].sort((p, q) => p - q);
};

/** Pencere boşlukları açılmış duvar ya da duvar kaplaması (y0..y1); sık köşeler, köşe karartmasını taşır */
export function duvarGeo(en, delikler, y0, y1, { pay = 0.15, metre = 1.6 } = {}) {
  // Uçlar köşede birbirini geçer: köşe aralığından güneş sızmaz
  const xs = kesimler(-en / 2 - pay, en / 2 + pay, 0.34, delikler.flatMap((d) => [d.merkez - d.w / 2, d.merkez + d.w / 2]));
  const ys = kesimler(y0, y1, 0.24, delikler.flatMap((d) => [d.alt, d.ust]));
  const konum = [];
  const uv = [];
  const sira = [];
  for (const y of ys) for (const x of xs) {
    konum.push(x, y, 0);
    uv.push(x / metre, y / metre);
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
const kosede = (en, tavan) => (x, y) => {
  const yan = en / 2 - Math.abs(x);
  return (0.74 + 0.26 * yumusakAdim(0, 0.55, yan)) * (0.72 + 0.28 * yumusakAdim(0, 0.5, y)) * (0.68 + 0.32 * yumusakAdim(0, 0.45, tavan - y));
};

/** Duvarların boyu ve yeri; yerel x duvar boyunca, +z odanın içine */
export const duvarYerleri = (o) => ({
  kuzey: { en: o.x * 2, yer: [0, 0, -o.z, 0] },
  guney: { en: o.x * 2, yer: [0, 0, o.z, Math.PI] },
  dogu: { en: o.z * 2, yer: [o.x, 0, 0, -Math.PI / 2] },
  bati: { en: o.z * 2, yer: [-o.x, 0, 0, Math.PI / 2] },
});

export function tahtaZemin(T, M, ODA, { ton = 0xd9b997, oynama = 0.32, aralik = 0.007 } = {}) {
  T.yerles(0, 0, 0, 0);
  // Boydan boya döşeme tahtaları: her biri biraz farklı tonda, ek yerleri şaşırtmalı
  const r = tohumluRastgele(12);
  const en = 0.2;
  const n = Math.round((ODA.x * 2) / en);
  const golge = (x, y, z) => 0.62 + 0.38 * yumusakAdim(0, 0.5, Math.min(ODA.x - Math.abs(x), ODA.z - Math.abs(z)));
  for (let i = 0; i < n; i++) {
    let z = -ODA.z;
    while (z < ODA.z - 0.01) {
      const boy = Math.min(ODA.z - z, 1.3 + r() * 1.7);
      const t = 0.98 - oynama / 2 + r() * oynama;
      const renk = new THREE.Color(ton).multiplyScalar(t);
      T.ekle(M.ahsap, new THREE.BoxGeometry(en - aralik, 0.02, boy - aralik, 1, 1, 4), { k: [-ODA.x + (i + 0.5) * en, -0.01, z + boy / 2], uv: 0.95, damar: true, renk, golge });
      z += boy;
    }
  }
}

function tavanKur(T, M, ODA) {
  T.yerles(0, 0, 0, 0);
  const golge = (x, y, z) => 0.6 + 0.4 * yumusakAdim(0, 0.7, Math.min(ODA.x - Math.abs(x), ODA.z - Math.abs(z)));
  T.ekle(M.ahsap, new THREE.PlaneGeometry(ODA.x * 2 + 0.6, ODA.z * 2 + 0.6, 12, 10).rotateX(Math.PI / 2), { k: [0, ODA.h, 0], uv: 1.2, renk: 0xcfb08c, golge });
  const kirisler = Math.floor((ODA.z - 0.2) / 0.78);
  for (let k = -kirisler; k <= kirisler; k++) {
    const z = 0.1 + k * 0.78;
    T.ekle(M.ahsap, new THREE.BoxGeometry(ODA.x * 2, 0.14, 0.13, 10, 1, 1), { k: [0, ODA.h - 0.07, z], uv: 0.9, damar: true, renk: 0xa07c5e, golge });
  }
  // Duvar üstü ahşap pervaz
  for (const [w, d, x, z] of [[ODA.x * 2, 0.07, 0, -ODA.z + 0.035], [ODA.x * 2, 0.07, 0, ODA.z - 0.035], [0.07, ODA.z * 2, -ODA.x + 0.035, 0], [0.07, ODA.z * 2, ODA.x - 0.035, 0]]) {
    T.kutu(M.ahsap, w, 0.11, d, { k: [x, ODA.h - 0.055, z], uv: 0.9, damar: true, renk: 0x92705a });
  }
}

function pencereKur(T, M, ODA, p) {
  const D = duvarYerleri(ODA)[p.duvar];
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

function kapiKur(T, M, ODA, KAPI) {
  T.yerles(...duvarYerleri(ODA)[KAPI.duvar].yer);
  const x = -KAPI.m; // güney ve batı duvarında yerel x ters döner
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

/** Pencereden süzülen ışık demetleri ve (gölgesiz cihazda) yerdeki ışık lekesi */
function isikDemetleri(T, M, hafif, { oda: ODA, pencereler }) {
  T.yerles(0, 0, 0, 0);
  T.ust = null;
  const yon = GUNES.clone().negate();
  const noktalar = (p, u, y) => (p.duvar === "kuzey" ? new THREE.Vector3(p.merkez + u, y, -ODA.z) : new THREE.Vector3(ODA.x, y, p.merkez + u));
  const duvaraKadar = (n) => {
    let s = (n.y - 0.03) / -yon.y;
    if (n.x + yon.x * s < -ODA.x) s = (-ODA.x - n.x) / yon.x;
    return s;
  };
  for (const p of pencereler) {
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
function golgeCercevesi(ODA) {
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

export function odaKur({ scene, cizici, profil, tanim }) {
  const { renderer } = cizici;
  const { oda: ODA, pencereler, kapilar } = tanim;
  const DUVARLAR = duvarYerleri(ODA);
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
    Object.assign(gunes.shadow.camera, golgeCercevesi(ODA));
    gunes.shadow.bias = -0.0006;
    gunes.shadow.normalBias = 0.02;
    gunes.shadow.radius = profil.yumusakGolge ? 2.4 : 1.4;
  }
  const gok = new THREE.HemisphereLight(0xe9eefa, 0xb39a7c, hafif ? 2.1 : 1.5);
  const ates = new THREE.PointLight(0xff8a3c, 0, 6.5, 1.9);
  const lamba = new THREE.PointLight(0xffc47a, 0, 7, 1.8);
  scene.add(gunes, gunes.target, gok, ates, lamba);
  // Işıklar çiziciye önden tanıtılır: yoksa ilk gölge ışıksız sayılıp ayrıca derlenir (oda geçişinde ~1 sn donma)
  renderer.compile(new THREE.Group(), new THREE.PerspectiveCamera(), scene);

  // ---------- Oda ----------
  const T = new Toplayici();
  T.ekle(M.duz, new THREE.PlaneGeometry(ODA.x * 2.1, ODA.z * 2.1).rotateX(-Math.PI / 2), { k: [0, -0.012, 0], renk: 0x2c1a10 });
  if (tanim.tahtaZemin) tahtaZemin(T, M, ODA);
  tavanKur(T, M, ODA);
  for (const [ad, D] of Object.entries(DUVARLAR)) {
    T.yerles(...D.yer);
    const delikler = pencereler.filter((p) => p.duvar === ad);
    T.ekle(M.duvar, duvarGeo(D.en, delikler, -0.12, ODA.h + 0.12), { golge: kosede(D.en, ODA.h) });
    // Duvarın dış yüzü (görünmez, gölge düşürür): köşe dibine ince güneş çizgisi sızmasın
    if (renderer.shadowMap.enabled) T.ekle(M.duvar, duvarGeo(D.en + 0.3, delikler, -0.12, ODA.h + 0.12), { k: [0, 0, -DUVAR_KALIN + 0.01] });
    // Süpürgelik (kapının önünde kesilir)
    const k = kapilar.find((n) => n.duvar === ad);
    const parca = k ? [[-D.en / 2, -k.m - k.w / 2 - 0.1], [-k.m + k.w / 2 + 0.1, D.en / 2]] : [[-D.en / 2, D.en / 2]];
    for (const [a, b] of parca) T.kutu(M.ahsap, b - a, 0.1, 0.022, { k: [(a + b) / 2, 0.05, 0.011], uv: 0.9, damar: true, renk: 0xa07c60 });
  }
  for (const p of pencereler) pencereKur(T, M, ODA, p);
  for (const k of kapilar) kapiKur(T, M, ODA, k);
  tanim.sabitKur?.(T, M);
  const huzmeGrubu = new THREE.Group();
  scene.add(huzmeGrubu);
  const H = new Toplayici();
  isikDemetleri(H, M, hafif, tanim);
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
  const mektup = tanim.mektupYeri ? mektupKur(M) : null;
  if (mektup) {
    mektup.visible = false;
    scene.add(mektup);
  }

  const isiklariAyarla = () => {
    const o = yerler[tanim.isikYerleri.ates]?.isiklar[0];
    const k = yerler[tanim.isikYerleri.lamba]?.isiklar[0];
    ates.userData.guc = 0;
    if (o) {
      ates.position.set(...o.k);
      ates.color.set(o.renk);
      ates.userData.guc = o.guc * (hafif ? 0.8 : 1);
    }
    lamba.intensity = 0;
    if (k) {
      lamba.position.set(...k.k);
      lamba.color.set(k.renk);
      lamba.intensity = k.guc * (hafif ? 0.7 : 1);
    }
  };

  /** Duvar boyası: renk, üst kuşak ve ince çizgi */
  function boyaUygula(b, T2) {
    M.duvar.color.set(b.duvar);
    if (b.cizgi == null) return;
    for (const D of Object.values(DUVARLAR)) {
      T2.yerles(...D.yer);
      if (b.kusak) {
        T2.ekle(M[b.kusak], new THREE.PlaneGeometry(D.en, 0.26), { k: [0, ODA.h - 0.27, 0.006], uv: [Math.round(D.en / 0.52), 1] });
      }
      T2.kutu(M.duz, D.en, 0.022, 0.008, { k: [0, ODA.h - (b.kusak ? 0.42 : 0.35), 0.003], renk: b.cizgi });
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
    tanim.yapicilar[yer]?.[i]?.(E, M, {
      Toplayici,
      oda: ODA,
      grup: kayit.grup,
      golge: (x, z, w, d) => E.ekle(M.golge, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), { k: [x, 0.028, z] }),
      engel: (...e) => kayit.engeller.push(e),
      isik: (x, y, z, renk, guc) => kayit.isiklar.push({ k: [x, y, z], renk, guc }),
      canli: (fn) => kayit.canlilar.push(fn),
      ust: (x, y, z) => (sofraUstu = new THREE.Vector3(x, y, z).applyMatrix4(E.ust)),
      boya: (b) => boyaUygula(b, E),
    });
    E.bitir(kayit.grup);
    kayit.grup.traverse((n) => {
      if (n.material === M.golge) n.renderOrder = -1;
    });
    scene.add(kayit.grup);
    yerler[yer] = kayit;
    gosterilen[yer] = i;
    isiklariAyarla();
    if (yer === tanim.mektupYeri) mektup?.position.copy(sofraUstu);
    if (canlandir && !tanim.duragan.includes(yer)) canlananlar.push({ yer, t: 0, grup: kayit.grup });
    kirli = true;
    renderer.shadowMap.needsUpdate = true;
  }

  // Dokunma kutuları
  const kutular = Object.entries(tanim.yerler)
    .filter(([, b]) => b.dokun)
    .map(([yer, { dokun: [m, o] }]) => ({ yer, kutu: new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...m), new THREE.Vector3(...o)) }));
  const _v = new THREE.Vector3();

  // ---------- Ortam ışığı: odanın kendi görüntüsünden (pencere, duvar rengi ve ateş her yere yansır) ----------
  let ortam = null;
  let ortamSaati = 0;
  function ortamYenile() {
    kirli = false;
    if (hafif) return;
    const gizle = [huzmeGrubu, ...(mektup ? [mektup] : [])];
    const eskiGor = gizle.map((g) => g.visible);
    gizle.forEach((g) => (g.visible = false));
    scene.environment = null;
    gok.intensity = 1.5; // yansıma çekilirken gökyüzü payı tam açık
    const yeni = cizici.yansitici.fromScene(scene, 0.02, 0.1, 40, { size: 128, position: new THREE.Vector3(...(tanim.ortamNoktasi ?? [0.1, 1.35, 0.5])) });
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
    engeller: () => [...(tanim.engeller ?? []), ...Object.values(yerler).flatMap((y) => y.engeller)],
    mektupGoster(acik) {
      if (!mektup || mektup.visible === acik) return;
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
    ortamYenile,
    guncelle(t, dt) {
      zaman.value = t;
      ates.intensity = (ates.userData.guc ?? 0) * (0.84 + 0.1 * Math.sin(t * 9.1) + 0.07 * Math.sin(t * 15.7 + 1.3) + 0.05 * Math.sin(t * 4.3));
      for (const y of Object.values(yerler)) for (const fn of y.canlilar) fn(t, dt);
      if (mektup?.visible) mektup.position.y = sofraUstu.y + 0.012 + Math.max(0, Math.sin(t * 2.2)) * 0.022;
      tozGuncelle?.(t, dt);
      // Yeni eşya hafifçe büyüyerek yerine oturur
      for (let i = canlananlar.length - 1; i >= 0; i--) {
        const c = canlananlar[i];
        c.t = Math.min(1, c.t + dt / 0.42);
        const s = 1 + Math.sin(c.t * Math.PI) * 0.05 - (1 - c.t) ** 3 * 0.3;
        const p = tanim.yerler[c.yer]?.dokun?.[0] ?? [0, 0, 0];
        const taban = tanim.yerler[c.yer]?.asili ? p[1] : 0;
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
      if (kirli && !canlananlar.length && cizici.durum === "hazir") {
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
