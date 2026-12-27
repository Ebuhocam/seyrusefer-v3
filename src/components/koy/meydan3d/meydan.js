import * as THREE from "three";
import { Toplayici, gurultu, tohumluRastgele } from "./araclar";
import { dokuKutuphanesi, malzemeKutuphanesi, sancakDokusu, temasGolgeDokusu } from "./malzemeler";
import {
  YaprakListesi, agacKur, araziKur, araziY, avluDuvariKur, camiKur, cinarKur, daglarKur, evKur, kagniKur, koyluKur, kupKur,
  meydanZeminiKur, ornekle, panoKur, rahleKur, sadirvanKur, sandikKur, sedirKur, serviKur, siniKur, tezgahKur, uzakEvKur,
} from "./yapilar";

// =============================================================
// Köy meydanının tamamını kurar; her karede oynayan ayrıntıları günceller.
// Yerleşim: güney (+z) köy yolu ve başlangıç noktası, kuzey (-z) duyuru panosu ve arkasında cami.
// =============================================================

const SADIRVAN = [-5.2, -2.2];
const CINAR = [5.4, -2.5];
const SEDIR = { x: 4.0, z: -1.3, don: -0.862 };
const PANO = [-0.4, -7.6];

// aci: güneyden başlayan saat yönü tersi açı; evlerin yüzü hep meydana döner
const EVLER = [
  { aci: 2.74, r: 15.6, w: 5.2, siva: 0xfff4e0, kepenk: 0x4f7f86, kapi: 0x9a6238, cumba: 0, cicek: 0xe03a34 },
  { aci: 2.1, r: 15.8, w: 5.8, siva: 0xf3d3a2, kepenk: 0x6b4a33, kapi: 0x5f7f86, cumba: 1, cicek: 0xf07a9a },
  { aci: 1.5, r: 15.8, w: 5.0, siva: 0xfffaf0, kepenk: 0x7f9a5c, kapi: 0x9a6238, cumba: 0, cicek: 0xe03a34 },
  { aci: 0.92, r: 15.8, w: 5.6, siva: 0xf0dcc4, kepenk: 0x9a4a38, kapi: 0x7a5236, cumba: -1, cicek: 0xf5b03a },
  { aci: 0.46, r: 18.2, w: 5.0, siva: 0xfff4e0, kepenk: 0x4f7f86, kapi: 0x9a6238, cumba: 0, cicek: 0xe03a34 },
  { aci: -0.46, r: 18.2, w: 5.2, siva: 0xf3d3a2, kepenk: 0x6b4a33, kapi: 0x5f7f86, cumba: 1, cicek: 0xf07a9a },
  { aci: -0.92, r: 15.8, w: 5.4, siva: 0xfffaf0, kepenk: 0x7f9a5c, kapi: 0x7a5236, cumba: 0, cicek: 0xe03a34 },
  { aci: -1.5, r: 15.8, w: 5.8, siva: 0xe9d6da, kepenk: 0x5d6f8f, kapi: 0x9a6238, cumba: -1, cicek: 0xf5b03a },
  { aci: -2.1, r: 15.8, w: 5.2, siva: 0xfff4e0, kepenk: 0x9a4a38, kapi: 0x5f7f86, cumba: 0, cicek: 0xe03a34 },
  { aci: -2.74, r: 15.6, w: 5.6, siva: 0xd9e3e2, kepenk: 0x6b4a33, kapi: 0x9a6238, cumba: 1, cicek: 0xf07a9a },
];

const OLCEK = {
  yuksek: { yaprak: 1, ot: 560, cicek: 110, agac: 1, duman: true },
  orta: { yaprak: 0.72, ot: 320, cicek: 64, agac: 0.7, duman: true },
  dusuk: { yaprak: 0.5, ot: 130, cicek: 26, agac: 0.45, duman: false },
};

function sancaklarKur(scene, dokular) {
  const bezler = [[-2.4, "#0f6f78", "#f0dfb0"], [2.4, "#a3241f", "#f2d58a"]].map(([dx, zemin, motif]) => {
    const geo = new THREE.PlaneGeometry(0.95, 1.5, 9, 6);
    geo.translate(0.475, 0, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: dokular.ekle(sancakDokusu(zemin, motif)), roughness: 0.8, side: THREE.DoubleSide }));
    m.position.set(PANO[0] + dx + 0.05, 3.55, PANO[1] - 0.2);
    m.castShadow = true;
    scene.add(m);
    return { geo, x: Float32Array.from({ length: geo.attributes.position.count }, (_, i) => geo.attributes.position.getX(i)) };
  });
  return (t) => {
    bezler.forEach(({ geo, x }, k) => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = x[i];
        p.setZ(i, Math.sin(u * 5.2 - t * 3.6 + k * 2 + p.getY(i) * 0.9) * 0.13 * u);
        p.setX(i, u * (0.94 + Math.sin(t * 1.3 + k) * 0.03));
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    });
  };
}

/** Yerde yem toplayan, yaklaşınca havalanıp az sonra dönen güvercinler */
function guvercinlerKur(scene, M, adet = 11) {
  const r = tohumluRastgele(12);
  const tek = (fn) => {
    const T = new Toplayici();
    const g = new THREE.Group();
    fn(T);
    const [m] = T.bitir(g);
    return m.geometry;
  };
  const gri = 0x8d97a6;
  const govde = tek((T) => {
    T.ekle(M.duz, new THREE.SphereGeometry(0.075, 9, 7), { o: [0.85, 0.85, 1.5], k: [0, 0.12, 0], renk: gri });
    T.ekle(M.duz, new THREE.SphereGeometry(0.05, 8, 6), { o: [0.9, 1.4, 0.9], k: [0, 0.18, 0.085], renk: 0x4f7a78 });
    T.ekle(M.duz, new THREE.SphereGeometry(0.036, 8, 6), { k: [0, 0.245, 0.105], renk: 0x6d7887 });
    T.ekle(M.duz, new THREE.ConeGeometry(0.011, 0.035, 5).rotateX(Math.PI / 2), { k: [0, 0.24, 0.15], renk: 0x3a3330 });
    T.kutu(M.duz, 0.075, 0.014, 0.14, { k: [0, 0.11, -0.15], renk: 0x59626e });
    for (const s of [-1, 1]) T.kutu(M.duz, 0.01, 0.06, 0.01, { k: [s * 0.028, 0.03, 0], renk: 0xc96a55 });
  });
  const kanat = tek((T) => {
    const g = new THREE.SphereGeometry(0.1, 8, 5).scale(1.35, 0.14, 0.75).translate(0.1, 0, 0);
    T.ekle(M.duz, g, { boya: (c, x) => c.set(x > 0.16 ? 0x4a525e : gri) });
  });
  const govdeler = new THREE.InstancedMesh(govde, M.duz, adet);
  const kanatlar = new THREE.InstancedMesh(kanat, M.duz, adet * 2);
  for (const m of [govdeler, kanatlar]) {
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
  }
  const kuslar = Array.from({ length: adet }, (_, i) => {
    const a = r() * 6.28;
    const u = Math.sqrt(r()) * 1.7;
    const yuva = i < 7 ? [-2.6, 3.0] : [3.6, 3.4];
    return { x: yuva[0] + Math.cos(a) * u, z: yuva[1] + Math.sin(a) * u, y: r() * 6.28, faz: r() * 9, ucus: 0, yon: 0 };
  });
  const o = new THREE.Object3D();
  const k = new THREE.Object3D();
  k.rotation.order = "YXZ";
  const son = new THREE.Matrix4();
  o.rotation.order = "YXZ";
  return (t, dt, oyuncu) => {
    kuslar.forEach((s, i) => {
      const uzak = Math.hypot(oyuncu.x - s.x, oyuncu.z - s.z);
      if (s.ucus <= 0 && uzak < 1.9) {
        s.ucus = 7 + (i % 4) * 0.5;
        s.sure = s.ucus;
        s.yon = Math.atan2(s.x - oyuncu.x, s.z - oyuncu.z) + (i % 3 - 1) * 0.35;
      }
      let kol = 0.12;
      if (s.ucus > 0) {
        s.ucus -= dt;
        // Oyuncu hâlâ oradaysa havada kal
        if (s.ucus < 1.6 && uzak < 3) s.ucus = 1.6;
        const g = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, s.ucus / s.sure))));
        const a = s.yon + (1 - s.ucus / s.sure) * 5;
        o.position.set(s.x + Math.sin(a) * g * 6, g * 5.2, s.z + Math.cos(a) * g * 6);
        o.rotation.set(-0.25 * g, a + 1.2, 0.3 * g);
        kol = Math.sin(t * 24 + s.faz) * 0.95 * Math.min(1, g * 6) + 0.12;
      } else {
        const d = (t * 0.45 + s.faz) % 3;
        const yem = d < 1.2 ? Math.max(0, Math.sin(d * 5.24 * 2)) : 0;
        o.position.set(s.x, 0.012, s.z);
        o.rotation.set(yem * 0.75, s.y + Math.sin(t * 0.22 + s.faz) * 0.9, 0);
      }
      o.updateMatrix();
      govdeler.setMatrixAt(i, o.matrix);
      const acik = s.ucus > 0;
      for (const e of [0, 1]) {
        const yan = e ? -1 : 1;
        if (acik) {
          k.position.set(yan * 0.045, 0.145, 0);
          k.rotation.set(0, e ? Math.PI : 0, kol);
          k.scale.set(1.25, 1, 1);
        } else {
          // Kapalı kanat: gövdenin yanına yatık, ucu kuyruğa bakar
          k.position.set(yan * 0.056, 0.132, 0.055);
          k.rotation.set(yan * 1.2, Math.PI / 2, -0.12);
          k.scale.set(0.88, 1, 0.72);
        }
        k.updateMatrix();
        kanatlar.setMatrixAt(i * 2 + e, son.multiplyMatrices(o.matrix, k.matrix));
      }
    });
    govdeler.instanceMatrix.needsUpdate = true;
    kanatlar.instanceMatrix.needsUpdate = true;
  };
}

function dumanKur(scene, bacalar, doku) {
  const N = 9;
  const konum = new Float32Array(bacalar.length * N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(konum, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: doku, color: 0xf2ece2, size: 1.5, transparent: true, opacity: 0.2, depthWrite: false }));
  m.frustumCulled = false;
  scene.add(m);
  return (t) => {
    bacalar.forEach((b, j) => {
      for (let i = 0; i < N; i++) {
        const u = (t * 0.075 + i / N + j * 0.37) % 1;
        const n = (j * N + i) * 3;
        konum[n] = b.x - u * u * 2.4 + Math.sin(u * 7 + j + t * 0.4) * 0.22 * u;
        konum[n + 1] = b.y + u * 4.2;
        konum[n + 2] = b.z - u * u * 1.2;
      }
    });
    geo.attributes.position.needsUpdate = true;
  };
}

export function meydaniKur({ scene, renderer, profil, gunesYon, ilanDokusu, gunlukOlayHazir, aktifOlayTuru, etkilesimNesneleri }) {
  const miktar = OLCEK[profil.ad] ?? OLCEK.yuksek;
  const hafif = profil.ad === "dusuk";
  const zaman = { value: 0 };
  const dokular = dokuKutuphanesi({
    kabartma: !hafif,
    anizotropi: Math.min(renderer.capabilities.getMaxAnisotropy(), profil.ad === "yuksek" ? 8 : hafif ? 2 : 4),
  });
  const M = malzemeKutuphanesi({ dokular, profilAd: profil.ad, zaman, gunesYon });
  const r = tohumluRastgele(7);
  const guncelleyiciler = [];

  // 1. Zemin (gölge alır, atmaz)
  const Z = new Toplayici();
  meydanZeminiKur(Z, M);
  araziKur(Z, M);
  // Çizim sırası: önce evler, sonra zemin, en son dağ ve gök. Arkada kalan pikseller boşuna boyanmaz
  for (const m of Z.bitir(scene, { golgeAt: false })) m.renderOrder = 3;
  daglarKur(scene);

  // 2. Evler, avlu duvarları, yapılar
  // Evler dört bölgede toplanır: oyuncunun arkasında kalan bölge hiç çizilmez
  const bolgeler = { kuzey: new Toplayici(), dogu: new Toplayici(), bati: new Toplayici(), guney: new Toplayici() };
  const bolgeSec = (aci) => (Math.abs(aci) > 2 ? bolgeler.kuzey : Math.abs(aci) < 0.6 ? bolgeler.guney : aci > 0 ? bolgeler.dogu : bolgeler.bati);
  const yapraklar = new YaprakListesi(3);
  const bacalar = [];
  EVLER.forEach((e, i) => {
    const T = bolgeSec(e.aci);
    const x = Math.sin(e.aci) * e.r;
    const z = Math.cos(e.aci) * e.r;
    const don = Math.atan2(-x, -z);
    T.yerles(x, 0, z, don);
    const { baca } = evKur(T, M, { ...e, tohum: i + 3 });
    if (i % 3 === 0) bacalar.push(new THREE.Vector3(...baca).applyMatrix4(T.ust));
    // Kapı önü küpleri
    const kap = new THREE.Vector3(1.9, 0, 2.75).applyMatrix4(T.ust);
    kupKur(T, M, kap.x, kap.z, 0.85 + (i % 3) * 0.12, i % 2 ? 0xb8673c : 0xc98a5a);
    if (i % 2) kupKur(T, M, kap.x + 0.42, kap.z + 0.2, 0.6, 0xa85a35);
    const sonraki = EVLER[i + 1];
    if (sonraki) {
      const kose = (h, s) => {
        const p = new THREE.Vector3((s * h.w) / 2, 0, 0.4);
        const hx = Math.sin(h.aci) * h.r;
        const hz = Math.cos(h.aci) * h.r;
        p.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-hx, -hz));
        return [p.x + hx, p.z + hz];
      };
      if (Math.abs(e.aci - sonraki.aci) < 0.8) avluDuvariKur(T, M, kose(e, 1), kose(sonraki, -1));
    }
  });
  for (const b of Object.values(bolgeler)) b.bitir(scene);

  const T = new Toplayici();
  sadirvanKur(T, M, ...SADIRVAN);
  cinarKur(T, M, yapraklar, ...CINAR);
  sedirKur(T, M, SEDIR.x, SEDIR.z, SEDIR.don);
  siniKur(T, M, 2.95, -2.25);
  const ilanMat = new THREE.MeshStandardMaterial({ map: ilanDokusu, roughness: 0.85, emissive: 0xffffff, emissiveMap: ilanDokusu, emissiveIntensity: 0.16 });
  panoKur(T, M, ilanMat, ...PANO);
  const yer = (aci, u) => [Math.sin(aci) * u, Math.cos(aci) * u];
  const elma = { boy: 0.052, renk: [0xc22f24, 0xd8492f, 0xb8a03a] };
  const portakal = { boy: 0.058, renk: [0xe8892a, 0xf09a35] };
  const uzum = { boy: 0.04, renk: [0x5a2f62, 0x6f3f78, 0x4a2752] };
  const kavun = { boy: 0.1, renk: [0xd9c04a, 0xc9b03a], uzun: 1.3 };
  const biber = { boy: 0.045, renk: [0x4f8f34, 0x6fa83f, 0xc22f24], uzun: 1.7 };
  tezgahKur(T, M, ...yer(2.42, 13.2), [elma, portakal, biber, uzum], 1);
  tezgahKur(T, M, ...yer(-2.42, 13.2), [kavun, elma, uzum, biber], 2);
  tezgahKur(T, M, ...yer(1.2, 13.2), [portakal, biber, kavun, elma], 3);
  kagniKur(T, M, ...yer(-1.2, 13.4), 0.5);

  // 3. Çevre ağaçları ve selviler
  const agaclar = [[2.42, 18.4, 5], [1.8, 18.8, 5.6], [1.2, 18.6, 4.8], [-1.2, 18.8, 5.4], [-1.8, 18.6, 5], [-2.42, 18.6, 5.8], [3.02, 22.5, 6], [-2.96, 23.5, 5.6], [0.16, 24, 5.6], [-0.2, 26, 6]];
  agaclar.forEach(([a, u, b], i) => agacKur(T, M, yapraklar, ...((p) => [p[0], araziY(...p), p[1]])(yer(a, u)), b, 30 + i, 30));
  T.bitir(scene);

  // Uzak katman: ikinci sıra evler, cami, yamaç ağaçları (gölge haritasına girmez)
  const U = new Toplayici();
  camiKur(U, M);
  for (let i = 0; i < 15; i++) {
    const a = -2.75 + (i / 14) * 5.5 + (r() - 0.5) * 0.16;
    const u = 25 + r() * 11;
    const [x, z] = yer(a, u);
    U.yerles(x, araziY(x, z) - 0.25, z, Math.atan2(-x, -z) + (r() - 0.5) * 0.9);
    uzakEvKur(U, M, { w: 4.4 + r() * 1.6, d: 3.8 + r(), siva: [0xfff4e0, 0xf3d9b4, 0xf5e6d8, 0xe6e2d6][Math.floor(r() * 4)], r });
  }
  for (const [a, u, b] of [[2.93, 24.5, 7.5], [-2.86, 25.5, 8], [2.98, 40, 9], [-2.95, 41, 9], [3.08, 45, 8.5], [2.3, 22.5, 7], [-2.28, 22.5, 7.5], [1.5, 22, 7], [-1.5, 22.5, 7.5], [0.7, 23, 7], [-0.7, 23, 7.2]]) {
    const [x, z] = yer(a, u);
    serviKur(U, M, x, araziY(x, z) - 0.1, z, b, a * 7);
  }
  for (let i = 0; i < Math.round(26 * miktar.agac); i++) {
    const a = r() * 6.28;
    const u = 30 + r() * 24;
    const [x, z] = yer(a, u);
    if (Math.abs(x + 1.6) < 9 && z < -22 && z > -46) continue;
    agacKur(U, M, yapraklar, x, araziY(x, z), z, 4.5 + r() * 3, 60 + i, 13);
  }
  U.bitir(scene, { golgeAt: false, golgeAl: false });
  yapraklar.bitir(scene, M.yaprak, { oran: miktar.yaprak, golge: true }).renderOrder = 2;

  // 4. Çimen ve gelincikler
  const otGeo = () => {
    const T2 = new Toplayici();
    const g = new THREE.Group();
    T2.ekle(M.duz, new THREE.PlaneGeometry(0.85, 0.7), { k: [0, 0.33, 0] });
    T2.ekle(M.duz, new THREE.PlaneGeometry(0.85, 0.7), { k: [0, 0.33, 0], d: [0, Math.PI / 2, 0] });
    const geo = T2.bitir(g)[0].geometry;
    geo.deleteAttribute("color");
    return geo;
  };
  const otlar = (adet, dis) => {
    const liste = [];
    while (liste.length < adet) {
      const a = r() * 6.28;
      const u = 12.4 + r() * r() * dis;
      const [x, z] = yer(a, u);
      if (z > 0 && Math.abs(x) < 2.6) continue;
      liste.push({
        p: [x, araziY(x, z), z], n: new THREE.Vector3(0, 1, 0), boy: 0.55 + r() * 0.75, d: [0, r() * 6.28, 0],
        renk: new THREE.Color(0xd9e8a8).lerp(new THREE.Color(0xf5e6a0), gurultu(x * 0.4, z * 0.4)),
      });
    }
    return liste;
  };
  ornekle(scene, otGeo(), M.ot, otlar(miktar.ot, 15));
  ornekle(scene, otGeo(), M.cicek, otlar(miktar.cicek, 11));

  // 5. İnsanlar
  const misafirGrup = new THREE.Group();
  misafirGrup.position.set(0, 0, -1.6);
  const misafirKarakterler = [];
  const kisi = (ayar, x, z, don) => {
    const k = koyluKur(M, Toplayici, ayar);
    k.grup.position.set(x, 0.035, z);
    k.grup.rotation.y = don;
    return k;
  };
  if (gunlukOlayHazir) {
    const E = new Toplayici();
    E.ekle(M.kilim, new THREE.PlaneGeometry(3, 1.9).rotateX(-Math.PI / 2), { k: [0, 0.03, 0] });
    if (aktifOlayTuru === "dava") {
      misafirKarakterler.push(
        kisi({ kaftan: 0x2b4f86, kusak: 0xd29a34, baslik: "sarik", baslikRenk: 0xf6f1e4, sakal: 0x9a9086 }, -0.7, 0, 0.35),
        kisi({ kaftan: 0x8c2a24, kusak: 0x2f6a62, baslik: "bork", baslikRenk: 0x7a4a2a, sakal: 0x3a2617, boy: 1.03 }, 0.7, 0, -0.35)
      );
      rahleKur(E, M);
    } else {
      misafirKarakterler.push(
        kisi({ kaftan: 0x5f6b34, kusak: 0xb0562a, baslik: "bork", baslikRenk: 0x6a5a4a, sakal: 0x4a3222 }, -0.64, 0, 0.25),
        kisi({ kaftan: 0x1f7a74, kusak: 0xe0b04a, baslik: "yazma", baslikRenk: 0xf6e6c4, ten: 0xefc09a, boy: 0.95 }, 0.64, 0, -0.25)
      );
      sandikKur(E, M);
    }
    E.bitir(misafirGrup, { golgeAt: true });
    for (const k of misafirKarakterler) misafirGrup.add(k.grup);
    const kutu = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.2, 1.8), new THREE.MeshBasicMaterial({ visible: false }));
    kutu.position.y = 1.1;
    kutu.userData = { etkilesimTuru: "misafir" };
    misafirGrup.add(kutu);
    etkilesimNesneleri.push(kutu);
  }
  scene.add(misafirGrup);
  const sohbetEhli = koyluKur(M, Toplayici, { kaftan: 0x2f6a4a, kusak: 0xe0a83a, baslik: "sarik", baslikRenk: 0xfaf4e4, sakal: 0xe6e0d4, oturan: true });
  const c = Math.cos(SEDIR.don);
  const s = Math.sin(SEDIR.don);
  sohbetEhli.grup.position.set(SEDIR.x + 0.5 * c + 0.02 * s, -0.035, SEDIR.z - 0.5 * s + 0.02 * c);
  sohbetEhli.grup.rotation.y = SEDIR.don;
  scene.add(sohbetEhli.grup);

  // 6. Temas gölgeleri: gölge haritası olmayan zayıf cihazda da cisimler havada durmaz
  const G = new Toplayici();
  const golgeMat = new THREE.MeshBasicMaterial({ map: dokular.ekle(temasGolgeDokusu()), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const leke = (x, z, w, d, don = 0) => G.ekle(golgeMat, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).rotateY(don), { k: [x, 0.024, z] });
  leke(...SADIRVAN, 7, 7);
  leke(...CINAR, 5, 5);
  leke(SEDIR.x, SEDIR.z, 3.9, 2.2, SEDIR.don);
  leke(2.95, -2.25, 1.5, 1.5);
  leke(PANO[0], PANO[1], 4, 1.5);
  if (gunlukOlayHazir) for (const x of [-0.68, 0.68]) leke(x, -1.6, 1.2, 1.1);
  if (hafif) {
    leke(CINAR[0] - 3.4, CINAR[1] - 2, 12, 10, 0.6);
    leke(SADIRVAN[0] - 2.4, SADIRVAN[1] - 1.5, 6.5, 5.5);
  }
  for (const m of G.bitir(scene, { golgeAt: false, golgeAl: false })) m.renderOrder = -1; // saydamların ilki

  // 7. Dokunma alanları
  for (const [tur, [x, z], yr, h] of [["cesme", SADIRVAN, 2.5, 5.4], ["cinar", [4.9, -2.1], 2.5, 5]]) {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(yr, yr, h, 8), new THREE.MeshBasicMaterial({ visible: false }));
    v.position.set(x, h / 2, z);
    v.userData = { etkilesimTuru: tur };
    scene.add(v);
    etkilesimNesneleri.push(v);
  }

  // 8. Canlı ayrıntılar
  guncelleyiciler.push(sancaklarKur(scene, dokular), guvercinlerKur(scene, M, hafif ? 6 : 11));
  if (miktar.duman) guncelleyiciler.push(dumanKur(scene, bacalar, dokular.ekle(dumanDokusu())));
  scene.updateMatrixWorld(true);

  return {
    misafirKarakterler,
    sohbetEhli,
    hazirMi: dokular.hazirMi,
    guncelle(t, dt, oyuncu) {
      zaman.value = t;
      M.suKabartma.offset.set(t * 0.035, t * 0.05);
      M.suAkis.offset.x = -t * 1.1;
      for (const g of guncelleyiciler) g(t, dt, oyuncu);
    },
    birak() {
      dokular.birak();
      for (const m of Object.values(M)) if (m?.isMaterial) m.dispose();
    },
  };
}

function dumanDokusu() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,.9)");
  g.addColorStop(0.5, "rgba(255,255,255,.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
