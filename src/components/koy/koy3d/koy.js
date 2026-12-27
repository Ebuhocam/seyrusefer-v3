import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Toplayici, tohumluRastgele, tuvalYap } from "../meydan3d/araclar";
import { dokuKutuphanesi, malzemeKutuphanesi, temasGolgeDokusu, tuvalDokusu, yildizYolu } from "../meydan3d/malzemeler";
import { YaprakListesi, daglarKur } from "../meydan3d/yapilar";
import { atesYeriBul, binaKur } from "./binalar";
import { bitkileriKur, esyalariKur, haberciGeo, ocakKur, ormanAcikligi, yapiKutulari } from "./cevre";
import { KOYLULER, insanKur } from "./karakter";
import {
  BINA_YERLERI, GENISLEME_YERLERI, NOKTA_YERLERI, TARLA, TAS_YOLLAR, izgaraKur, yerY, yolBul,
} from "./yerlesim";
import { araziKur, arsaKur, dereKur, meydanZemini, sekiKur, tarlaZemini, tasYolKur } from "./zemin";
import { bolgeKur, bolgeKutulari } from "./eserler";

// =============================================================
// 3B KÖY — hepsini bir araya getirir, her karede oynayan ayrıntıları günceller.
// Yapılar ayrı ayrı saklanır ama malzeme başına TEK model olarak çizilir:
// bir bina yükselince yalnız o bina yeniden kurulur, çizim emri sayısı artmaz.
// =============================================================

const OLCEK = {
  yuksek: { yaprak: 1, agac: 1, ot: 900, cicek: 190, arazi: 1.7, koylu: 5, duman: true, kus: 7, sis: 12 },
  orta: { yaprak: 0.7, agac: 0.8, ot: 380, cicek: 90, arazi: 2.2, koylu: 4, duman: true, kus: 5, sis: 9 },
  dusuk: { yaprak: 0.4, agac: 0.55, ot: 110, cicek: 34, arazi: 2.9, koylu: 2, duman: false, kus: 0, sis: 6 },
};

const GOK = 175;

/** Gök kubbe, ufuk dağları */
function gokKur(sahne) {
  const geo = new THREE.SphereGeometry(GOK, 24, 14);
  const p = geo.attributes.position;
  const r = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  const [ust, orta, ufuk] = [0x4a82c4, 0x9cc4e8, 0xeadfc6].map((v) => new THREE.Color(v));
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / GOK;
    if (y <= 0.02) c.copy(ufuk);
    else if (y < 0.3) c.lerpColors(ufuk, orta, THREE.MathUtils.smootherstep(y, 0.02, 0.3));
    else c.lerpColors(orta, ust, THREE.MathUtils.smootherstep(y, 0.3, 0.9));
    r.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(r, 3));
  const kubbe = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  kubbe.renderOrder = 5;
  kubbe.frustumCulled = false;
  sahne.add(kubbe);
  const dag = new THREE.Group();
  daglarKur(dag);
  dag.scale.set(1.62, 1.5, 1.62);
  sahne.add(dag);
  return kubbe;
}

/** Görev panosunun üstündeki kâğıtlar */
function ilanDokusu() {
  const [c, x] = tuvalYap(512, 280);
  x.fillStyle = "#c9a46c";
  x.fillRect(0, 0, 512, 280);
  const r = tohumluRastgele(8);
  for (const [a, b, w, h, d] of [[24, 28, 140, 190, -0.05], [182, 18, 150, 236, 0.02], [352, 34, 136, 170, 0.06]]) {
    x.save();
    x.translate(a + w / 2, b + h / 2);
    x.rotate(d);
    x.fillStyle = "rgba(60,36,14,.35)";
    x.fillRect(-w / 2 + 5, -h / 2 + 6, w, h);
    x.fillStyle = "#f8ecc9";
    x.fillRect(-w / 2, -h / 2, w, h);
    x.strokeStyle = "#a9792f";
    x.lineWidth = 3;
    x.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14);
    yildizYolu(x, 0, -h / 2 + 38, 19);
    x.fillStyle = "#a3241f";
    x.fill();
    x.fillStyle = "#6b4a2a";
    for (let i = 0; i < (h - 90) / 17; i++) x.fillRect(-w / 2 + 20, -h / 2 + 72 + i * 17, (w - 40) * (0.6 + r() * 0.4), 5);
    x.beginPath();
    x.arc(0, -h / 2 + 8, 6, 0, 7);
    x.fillStyle = "#7a1f1a";
    x.fill();
    x.restore();
  }
  return tuvalDokusu(c);
}

function bulutDokusu() {
  const [c, x] = tuvalYap(128, 128);
  const r = tohumluRastgele(6);
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.28;
    const u = r() * 26;
    const b = 18 + r() * 20;
    const px = 64 + Math.cos(a) * u;
    const py = 64 + Math.sin(a) * u;
    const g = x.createRadialGradient(px, py, 0, px, py, b);
    g.addColorStop(0, "rgba(255,255,255,.34)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
  return tuvalDokusu(c);
}

/** Açılmamış bölgelerin üstündeki sis: hepsi tek çizim, her öbek kameraya döner */
function sisKur(sahne, doku, zaman, adet) {
  const mal = new THREE.MeshBasicMaterial({ map: doku, transparent: true, depthWrite: false, opacity: 0.9, color: 0xfdf6e6 });
  mal.onBeforeCompile = (s) => {
    s.uniforms.uZaman = zaman;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uZaman;")
      .replace(
        "#include <project_vertex>",
        `vec4 orta = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float boy = length(instanceMatrix[0].xyz);
        float faz = orta.x * 1.7 + orta.z;
        orta.xz += vec2(sin(uZaman * 0.16 + faz), cos(uZaman * 0.13 + faz)) * 0.9;
        vec4 mvPosition = modelViewMatrix * orta;
        float d = faz + uZaman * 0.03;
        mvPosition.xy += mat2(cos(d), sin(d), -sin(d), cos(d)) * position.xy * boy;
        mvPosition.z += 3.0;
        gl_Position = projectionMatrix * mvPosition;`
      );
  };
  mal.customProgramCacheKey = () => "koy-sis";
  const azami = Object.keys(GENISLEME_YERLERI).length * adet;
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mal, azami);
  m.frustumCulled = false;
  m.renderOrder = 8;
  sahne.add(m);
  const o = new THREE.Object3D();
  return {
    mesh: m,
    kur(kapali) {
      const r = tohumluRastgele(3);
      let n = 0;
      for (const ad of kapali) {
        const b = GENISLEME_YERLERI[ad];
        for (let i = 0; i < adet; i++) {
          const a = i * 2.4;
          const u = Math.sqrt((i + 0.4) / adet) * b.r * 0.92;
          o.position.set(b.x + Math.cos(a) * u, b.y + 1.3 + r() * 1.6, b.z + Math.sin(a) * u);
          o.scale.setScalar(9.5 + r() * 5);
          o.updateMatrix();
          m.setMatrixAt(n++, o.matrix);
        }
      }
      m.count = n;
      m.visible = n > 0;
      m.instanceMatrix.needsUpdate = true;
    },
  };
}

function dumanKur(sahne, doku) {
  const N = 8;
  const azami = 12;
  const konum = new Float32Array(azami * N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(konum, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: doku, color: 0xf4eee4, size: 3.4, transparent: true, opacity: 0.2, depthWrite: false }));
  m.frustumCulled = false;
  m.renderOrder = 7;
  sahne.add(m);
  let bacalar = [];
  return {
    ayarla(b) {
      bacalar = b.slice(0, azami);
      geo.setDrawRange(0, bacalar.length * N);
      m.visible = bacalar.length > 0;
    },
    guncelle(t) {
      bacalar.forEach((b, j) => {
        for (let i = 0; i < N; i++) {
          const u = (t * 0.07 + i / N + j * 0.37) % 1;
          const n = (j * N + i) * 3;
          konum[n] = b.x + u * u * 2.6 + Math.sin(u * 7 + j + t * 0.4) * 0.24 * u;
          konum[n + 1] = b.y + u * 4.6;
          konum[n + 2] = b.z - u * u * 1.3;
        }
      });
      geo.attributes.position.needsUpdate = true;
    },
  };
}

/** Oba'nın ateşi: iki alev, ışıksız (ışık sayısı değişmez, malzeme yeniden derlenmez) */
function atesKur(sahne, M) {
  const g = new THREE.Group();
  const T = new Toplayici();
  const alev = (r, h) => new THREE.LatheGeometry([[0, 0], [r, h * 0.16], [r * 0.82, h * 0.42], [r * 0.34, h * 0.76], [0, h]].map(([a, b]) => new THREE.Vector2(a, b)), 7);
  T.ekle(M.fener, alev(0.3, 0.95), { renk: 0xff8a2a });
  T.ekle(M.fener, alev(0.17, 0.62), { k: [0.05, 0, 0.12], renk: 0xffd45a });
  for (const m of T.bitir(g, { golgeAt: false, golgeAl: false })) m.matrixAutoUpdate = false;
  sahne.add(g);
  return {
    ayarla(yer) {
      g.visible = Boolean(yer);
      if (yer) g.position.copy(yer);
    },
    guncelle(t) {
      if (!g.visible) return;
      g.scale.set(1 + Math.sin(t * 11) * 0.09, 1 + Math.sin(t * 8.3) * 0.16 + Math.sin(t * 19) * 0.07, 1 + Math.cos(t * 9.7) * 0.09);
      g.rotation.y = t * 0.9;
    },
  };
}

/** Köyün üstünde süzülen turnalar (kanatları gölgelendirici çırpar) */
function kuslarKur(sahne, zaman, adet) {
  if (!adet) return () => {};
  const geo = new THREE.BufferGeometry();
  // Gövde çizgisi ve iki kanat; uv.x: kanat ucuna uzaklık
  geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.34, 0, 0, -0.3, -0.85, 0, -0.12, 0, 0, 0.34, 0.85, 0, -0.12, 0, 0, -0.3, -0.05, 0.02, 0.1, 0.05, 0.02, 0.1, 0, 0.02, 0.62], 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0], 2));
  const mal = new THREE.MeshBasicMaterial({ color: 0xfaf6ec, side: THREE.DoubleSide });
  mal.onBeforeCompile = (s) => {
    s.uniforms.uZaman = zaman;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uZaman;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y += uv.x * sin(uZaman * 5.5 + instanceMatrix[3].x * 0.4) * 0.42;");
  };
  mal.customProgramCacheKey = () => "koy-kus";
  const m = new THREE.InstancedMesh(geo, mal, adet);
  m.frustumCulled = false;
  sahne.add(m);
  const o = new THREE.Object3D();
  return (t) => {
    for (let i = 0; i < adet; i++) {
      const k = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
      const a = t * 0.085 - Math.abs(k) * 0.055;
      const r = 33 + k * 1.5;
      o.position.set(Math.cos(a) * r, 15 + Math.sin(t * 0.5 + i) * 0.5, Math.sin(a) * r - 4);
      o.rotation.set(0, -a, 0);
      o.scale.setScalar(1.05);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
}

/** Tarladaki ürünler: her parsel kendi durumuyla (boş, büyüyor, olgun, çürük) */
function urunKur(T, M, noktalar) {
  const { x, z, don, en, boy } = TARLA;
  const pb = boy / 3;
  const r = tohumluRastgele(31);
  noktalar.forEach((n, p) => {
    if (n.evre === "bos") return;
    const v0 = -boy / 2 + pb * p + pb / 2;
    const olgun = n.evre === "olgun";
    const curuk = n.evre === "curuk";
    const b = curuk ? 0.75 : olgun ? 1 : 0.3 + ((n.oran ?? 40) / 100) * 0.55;
    const yesil = curuk ? 0x8a7a50 : 0x5a9a3a;
    T.yerles(x, 0, z, don);
    for (let i = 0; i < 8; i++) {
      const u = -en / 2 + 0.75 + (i * (en - 1.5)) / 7;
      const sira = n.tur === "bugday" ? 9 : 5;
      for (let j = 0; j < sira; j++) {
        const v = v0 - pb / 2 + 0.7 + (j * (pb - 1.4)) / (sira - 1) + (r() - 0.5) * 0.12;
        const uu = u + (r() - 0.5) * 0.12;
        if (n.tur === "bugday") {
          const h = 1.05 * b * (0.9 + r() * 0.2);
          const renk = curuk ? 0x8f7f58 : olgun ? 0xe8b93a : 0x8fbf4a;
          T.ekle(M.duz, new THREE.ConeGeometry(0.2, h, 5, 1, true).rotateX(Math.PI), { k: [uu, h / 2 + 0.1, v], d: [(r() - 0.5) * 0.25, r() * 6, (r() - 0.5) * 0.25 + (curuk ? 0.5 : 0)], boya: (c, a, y) => c.set(y > h * 0.62 ? renk : olgun || curuk ? 0xc09a40 : 0x6fa040) });
        } else if (n.tur === "domates") {
          const h = 0.95 * b;
          T.ekle(M.duz, new THREE.ConeGeometry(0.34 * b + 0.06, h, 6), { k: [uu, h / 2 + 0.1, v], d: [0, r() * 6, curuk ? 0.35 : 0], renk: yesil, golge: () => 0.85 + r() * 0.25 });
          if (olgun || curuk) for (let k = 0; k < 4; k++) T.ekle(M.duz, new THREE.IcosahedronGeometry(0.1, 0), { k: [uu + Math.cos(k * 1.7 + i) * 0.24, 0.26 + k * 0.13, v + Math.sin(k * 1.7 + i) * 0.24], renk: curuk ? 0x5a3a24 : 0xe0342a });
        } else {
          T.ekle(M.duz, new THREE.IcosahedronGeometry(0.42 * b + 0.05, 0), { k: [uu, 0.12, v], o: [1.25, 0.32, 1.1], d: [0, r() * 6, 0], renk: yesil, golge: () => 0.85 + r() * 0.25 });
          if ((olgun || curuk || b > 0.6) && j % 2 === i % 2) T.ekle(M.duz, new THREE.SphereGeometry(0.3 * b, 10, 7), { k: [uu + 0.12, 0.3 * b, v], o: [1.25, 1, 1], d: [0, r() * 6, 0], yuzBoya: true, boya: (c, a, y, e, q) => c.set(curuk ? 0x6b5a34 : Math.floor(q / 6) % 2 ? 0x2f6b2c : 0x7fb84a) });
        }
      }
    }
  });
  T.ust = null;
}

/** Köylüler: köyün içinde bir yerden bir yere yürür, durunca etrafa bakar */
function koylulerKur(sahne, hafif, adet, izgaraAl) {
  const DURAKLAR = [[-3, 9.4], [3.4, 8.8], [-9.6, 1.4], [9.8, 1.6], [-6.4, -10.6], [6.6, -10.8], [-17.6, 19.8], [17.4, 19.6], [2.6, 24], [-24.4, 3.6], [-20, 1.8], [1.8, 13.6], [22.4, 24.4], [-1.6, 29], [21, -0.6]];
  const r = tohumluRastgele(77);
  const kisiler = KOYLULER.slice(0, adet).map((g, i) => {
    const k = insanKur(g, hafif);
    const [x, z] = DURAKLAR[(i * 4 + 1) % DURAKLAR.length];
    sahne.add(k.mesh);
    return { ...k, x, z, don: r() * 6, yol: null, bekle: 1 + i * 1.7, faz: r() * 6, hiz: 1.05 + r() * 0.35, siddet: 0, selam: 0 };
  });
  let sira = 0;
  return {
    kisiler,
    guncelle(t, dt, oyuncu) {
      // Yol araması pahalıdır: bir karede en çok bir köylü yeni yol arar
      const aday = kisiler[sira++ % Math.max(1, kisiler.length)];
      if (aday && !aday.yol && aday.bekle <= 0) {
        const [hx, hz] = DURAKLAR[Math.floor(r() * DURAKLAR.length)];
        aday.yol = yolBul(izgaraAl(), aday, { x: hx + r() - 0.5, z: hz + r() - 0.5 });
      }
      for (const k of kisiler) {
        let yurudu = 0;
        const yakin = Math.hypot(oyuncu.x - k.x, oyuncu.z - k.z) < 2.6;
        if (k.yol?.length && !yakin) {
          const n = k.yol[0];
          const uz = Math.hypot(n.x - k.x, n.z - k.z);
          const adim = k.hiz * dt;
          if (uz <= adim) {
            k.yol.shift();
            if (!k.yol.length) {
              k.yol = null;
              k.bekle = 3 + r() * 7;
            }
          } else {
            k.x += ((n.x - k.x) / uz) * adim;
            k.z += ((n.z - k.z) / uz) * adim;
            k.don = donusYumusat(k.don, Math.atan2(n.x - k.x, n.z - k.z), 7, dt);
          }
          yurudu = 1;
        } else {
          k.bekle -= dt;
          // Yanına gelen öğrenciye döner, el sallar
          if (yakin) k.don = donusYumusat(k.don, Math.atan2(oyuncu.x - k.x, oyuncu.z - k.z), 6, dt);
        }
        k.siddet = THREE.MathUtils.damp(k.siddet, yurudu, 9, dt);
        k.selam = THREE.MathUtils.damp(k.selam, yakin ? 1 : 0, 6, dt);
        k.faz += dt * k.hiz * 6.2 * (yurudu ? 1 : 0);
        k.mesh.position.set(k.x, yerY(k.x, k.z), k.z);
        k.mesh.rotation.y = k.don;
        k.yuru.set(k.faz, k.siddet, k.selam, t + k.hiz * 9);
      }
    },
  };
}

export function donusYumusat(a, b, hiz, dt) {
  let f = (b - a) % (Math.PI * 2);
  if (f > Math.PI) f -= Math.PI * 2;
  if (f < -Math.PI) f += Math.PI * 2;
  return a + f * (1 - Math.exp(-hiz * dt));
}

/**
 * @param durum { binalar, tarla: sahaNoktalari("erzak"), genisleme: { acik: [], eserler: {} } }
 */
export function koyKur({ sahne, renderer, profil, gunesYon, durum }) {
  const miktar = OLCEK[profil.ad] ?? OLCEK.yuksek;
  const hafif = profil.ad === "dusuk";
  const zaman = { value: 0 };
  const dokular = dokuKutuphanesi({ kabartma: !hafif, anizotropi: Math.min(renderer.capabilities.getMaxAnisotropy(), profil.ad === "yuksek" ? 8 : hafif ? 2 : 4) });
  const M = malzemeKutuphanesi({ dokular, profilAd: profil.ad, zaman, gunesYon });
  const kubbe = gokKur(sahne);
  const olcum = {};
  const olc = (ad, is) => {
    const b = performance.now();
    const s = is();
    olcum[ad] = Math.round(performance.now() - b);
    return s;
  };

  let simdi = { binalar: { ...durum.binalar }, tarla: "", genisleme: durum.genisleme };
  const bolgeAdlari = Object.keys(GENISLEME_YERLERI);
  const acikMi = (ad) => simdi.genisleme?.acik?.includes(ad) ?? false;
  const kapaliAdlar = () => bolgeAdlari.filter((a) => !acikMi(a));

  // ---------- 1. Hiç değişmeyenler: yollar, seki, dere, ocak, orman ----------
  const sabit = new THREE.Group();
  sahne.add(sabit);
  olc("zemin", () => {
    const Z = new Toplayici();
    TAS_YOLLAR.forEach((y) => tasYolKur(Z, M, y.n, y.yari, hafif));
    meydanZemini(Z, M);
    dereKur(Z, M);
    for (const m of Z.bitir(sabit, { golgeAt: false })) m.renderOrder = m.material === M.su ? 2 : 1;
  });
  const sabitEngel = [];
  olc("sabit", () => {
    const T = new Toplayici();
    sekiKur(T, M);
    ormanAcikligi(T, M, sabitEngel);
    ocakKur(T, M, sabitEngel);
    const ilan = dokular.ekle(ilanDokusu());
    M.ilan = hafif ? new THREE.MeshLambertMaterial({ map: ilan, vertexColors: true }) : new THREE.MeshStandardMaterial({ map: ilan, vertexColors: true, roughness: 0.85, emissive: 0xffffff, emissiveMap: ilan, emissiveIntensity: 0.12 });
    esyalariKur(T, M, M.ilan, sabitEngel);
    tarlaZemini(T, M);
    T.bitir(sabit);
  });

  // ---------- 2. Bölge açılınca değişenler: arazi, ağaçlar, vakıf eserleri ----------
  const cevre = new THREE.Group();
  sahne.add(cevre);
  let cevreEngel = [];
  const donenler = []; // değirmen yelkenleri
  const cevreyiKur = () => {
    cevre.traverse((n) => n.geometry?.dispose());
    cevre.clear();
    donenler.length = 0;
    cevreEngel = [];
    const A = new Toplayici();
    araziKur(A, M, miktar.arazi, bolgeAdlari.filter(acikMi));
    for (const m of A.bitir(cevre, { golgeAt: false })) m.renderOrder = 3;
    const T = new Toplayici();
    const yapraklar = new YaprakListesi(3);
    bitkileriKur({ sahne: cevre, T, M, yapraklar, miktar, engeller: cevreEngel, kapali: kapaliAdlar() });
    for (const ad of bolgeAdlari) if (acikMi(ad)) bolgeKur({ T, M, yapraklar, ad, eserler: simdi.genisleme.eserler?.[ad] ?? [], miktar, engeller: cevreEngel, donen: (g) => (cevre.add(g), donenler.push(g)) });
    T.bitir(cevre);
    yapraklar.bitir(cevre, M.yaprak, { oran: 1, golge: true }).renderOrder = 2;
  };
  olc("cevre", cevreyiKur);

  // ---------- 3. Binalar ----------
  const depo = {}; // bina → Map(malzeme → model)
  const bacalar = {};
  const yapilar = new THREE.Group();
  sahne.add(yapilar);
  const binayiHazirla = (id) => {
    depo[id]?.forEach((g) => g.dispose());
    const T = new Toplayici();
    const s = simdi.binalar[id] ?? 0;
    arsaKur(T, M, id, s > 0);
    const { baca } = binaKur(T, M, id, s);
    bacalar[id] = baca;
    const cikti = new Map();
    for (const [mal, liste] of T.kovalar) {
      cikti.set(mal, mergeGeometries(liste, false));
      liste.forEach((g) => g.dispose());
    }
    depo[id] = cikti;
  };
  const binalariBirlestir = () => {
    for (const n of yapilar.children) n.geometry.dispose();
    yapilar.clear();
    const hepsi = new Map();
    for (const c of Object.values(depo)) for (const [mal, g] of c) hepsi.set(mal, [...(hepsi.get(mal) ?? []), g]);
    for (const [mal, liste] of hepsi) {
      const m = new THREE.Mesh(mergeGeometries(liste, false), mal);
      m.castShadow = mal.userData.golgeAtmaz !== true;
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      yapilar.add(m);
    }
  };
  olc("binalar", () => {
    Object.keys(BINA_YERLERI).forEach(binayiHazirla);
    binalariBirlestir();
  });

  // ---------- 4. Tarla ürünleri ----------
  const urunler = new THREE.Group();
  sahne.add(urunler);
  const tarlaAnahtari = (n) => (n ?? []).map((p) => `${p.evre}${p.evre === "buyuyor" ? Math.floor((p.oran ?? 0) / 20) : ""}`).join();
  const urunleriKur = (noktalar) => {
    for (const n of urunler.children) n.geometry.dispose();
    urunler.clear();
    simdi.tarla = tarlaAnahtari(noktalar);
    const T = new Toplayici();
    urunKur(T, M, noktalar ?? []);
    T.bitir(urunler);
  };
  olc("urun", () => urunleriKur(durum.tarla));

  // ---------- 5. Yürüme ızgarası ----------
  let izgara = null;
  const izgarayiKur = () => {
    izgara = izgaraKur({
      kutular: [...yapiKutulari(simdi.binalar), ...bolgeAdlari.filter(acikMi).flatMap((ad) => bolgeKutulari(ad, simdi.genisleme.eserler?.[ad] ?? []))],
      daireler: [...sabitEngel, ...cevreEngel],
      kapaliBolgeler: kapaliAdlar().map((ad) => GENISLEME_YERLERI[ad]),
    });
  };
  olc("izgara", izgarayiKur);

  // ---------- 6. Canlılar ve hareketli ayrıntılar ----------
  const bulut = dokular.ekle(bulutDokusu());
  const sis = sisKur(sahne, bulut, zaman, miktar.sis);
  sis.kur(kapaliAdlar());
  const duman = miktar.duman ? dumanKur(sahne, bulut) : null;
  const ates = atesKur(sahne, M);
  const kuslar = kuslarKur(sahne, zaman, miktar.kus);
  const koyluler = olc("koylu", () => koylulerKur(sahne, hafif, miktar.koylu, () => izgara));
  const hb = NOKTA_YERLERI.haberci;
  const haberci = new THREE.Mesh(haberciGeo(M), M.duz);
  haberci.position.set(hb.x, 0.02, hb.z);
  haberci.rotation.y = 0.75;
  haberci.castShadow = true;
  sahne.add(haberci);

  // Temas gölgeleri: insanların altı (gölge haritası hareket etmez)
  const lekeMal = new THREE.MeshBasicMaterial({ map: dokular.ekle(temasGolgeDokusu()), transparent: true, depthWrite: false, opacity: 0.75, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const lekeler = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), lekeMal, miktar.koylu + 2 + Object.keys(BINA_YERLERI).length);
  lekeler.frustumCulled = false;
  lekeler.renderOrder = 4;
  sahne.add(lekeler);
  const lm = new THREE.Matrix4();
  const lq = new THREE.Quaternion();
  const dik = new THREE.Vector3(0, 1, 0);
  const leke = (i, x, y, z, a, b, don = 0) => lekeler.setMatrixAt(i, lm.compose(new THREE.Vector3(x, y, z), lq.setFromAxisAngle(dik, don), new THREE.Vector3(a, 1, b)));

  const ayrintilariAyarla = () => {
    duman?.ayarla(Object.values(bacalar).filter(Boolean));
    ates.ayarla(atesYeriBul(simdi.binalar.otag ?? 1));
    let i = miktar.koylu + 1;
    leke(i++, hb.x, 0.05, hb.z, 2.6, 3.4, 0.75);
    for (const [id, b] of Object.entries(BINA_YERLERI)) {
      const var_ = (simdi.binalar[id] ?? 0) > 0 && id !== "otag" && !renderer.shadowMap.enabled;
      leke(i++, b.x - 1, 0.17, b.z - 1, var_ ? b.yari[0] * 3.2 : 0.0001, var_ ? b.yari[1] * 3.3 : 0.0001, b.don);
    }
    lekeler.instanceMatrix.needsUpdate = true;
  };
  ayrintilariAyarla();
  sahne.updateMatrixWorld(true);

  return {
    M, kubbe, olcum, zaman, koyluler: koyluler.kisiler,
    hazirMi: dokular.hazirMi,
    get izgara() {
      return izgara;
    },
    /** Oyun durumu değişince çağrılır; yalnız değişen kısım yeniden kurulur. Gölge yenilenecekse true döner. */
    esitle(yeni) {
      let golge = false;
      const degisen = Object.keys(BINA_YERLERI).filter((id) => (yeni.binalar?.[id] ?? 0) !== (simdi.binalar[id] ?? 0));
      const g = yeni.genisleme;
      const bolgeDegisti = JSON.stringify(g ?? null) !== JSON.stringify(simdi.genisleme ?? null);
      if (degisen.length) {
        simdi = { ...simdi, binalar: { ...yeni.binalar } };
        degisen.forEach(binayiHazirla);
        binalariBirlestir();
        golge = true;
      }
      if (bolgeDegisti) {
        simdi = { ...simdi, genisleme: g };
        cevreyiKur();
        sis.kur(kapaliAdlar());
        golge = true;
      }
      if (golge) {
        izgarayiKur();
        ayrintilariAyarla();
      }
      if (tarlaAnahtari(yeni.tarla) !== simdi.tarla) {
        urunleriKur(yeni.tarla);
        golge = true;
      }
      return golge;
    },
    guncelle(t, dt, oyuncu) {
      zaman.value = t;
      M.suKabartma.offset.set(t * 0.03, t * 0.045);
      M.suAkis.offset.x = -t * 1.1;
      koyluler.guncelle(t, dt, oyuncu);
      koyluler.kisiler.forEach((k, i) => leke(i + 1, k.x, yerY(k.x, k.z) + 0.05, k.z, 1.05, 1.05));
      leke(0, oyuncu.x, oyuncu.y + 0.05, oyuncu.z, 1.05, 1.05);
      lekeler.instanceMatrix.needsUpdate = true;
      duman?.guncelle(t);
      ates.guncelle(t);
      kuslar(t);
      for (const g of donenler) g.rotateZ(-dt * 0.55);
      haberci.scale.set(1, 1 + Math.sin(t * 1.7) * 0.008, 1);
    },
    birak() {
      for (const c of Object.values(depo)) c.forEach((g) => g.dispose());
      dokular.birak();
      sahne.traverse((n) => {
        n.geometry?.dispose?.();
        if (n.isInstancedMesh) n.dispose();
        for (const m of [n.material].flat()) m?.dispose?.();
      });
      for (const m of Object.values(M)) if (m?.isMaterial) m.dispose();
    },
  };
}
