"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { grafikProfili } from "./grafikProfili";
import { gurultu } from "./meydan3d/araclar";
import { meydaniKur } from "./meydan3d/meydan";

// =============================================================
// SEYRÜSEFER v3 — 3D BİRİNCİ ŞAHIS (FIRST-PERSON) KÖY MEYDANI
// - Kendi gözünden (y = 1.65m) 360° Anadolu/Selçuklu köy meydanı gezintisi
// - Mobil sanal joystick (sol alt, dokunmatik + fare destekli)
// - Yere veya meydandaki kişilere/ağaca/çeşmeye dokununca otomatik yanlarına yürüme
// - WASD / Ok tuşları ve sürükleyerek etrafa bakma desteği
// =============================================================

const GOZ_YUKSEKLIGI = 1.65;
const GOK_YARICAP = 100;
const MEYDAN_YARICAP = 11.2;

// Render döngüsü içinde sıfır GC için önceden ayrılmış matematik nesneleri
const _ileriYon = new THREE.Vector3();
const _sagYon = new THREE.Vector3();
const _hareketVek = new THREE.Vector3();
const _projMisafir = new THREE.Vector3();
const _projCinar = new THREE.Vector3();
const _projCesme = new THREE.Vector3();
const _tikNoktasi = new THREE.Vector3();
const _tikFare = new THREE.Vector2();
const _zeminDuzlemi = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _kameraEuler = new THREE.Euler(0, 0, 0, "YXZ");

// Çarpışma daireleri (x, z, yarıçap)
const ENGEL_DAIRELERI = [
  { x: -5.2, z: -2.2, r: 2.6 }, // Taş Şadırvan / Çeşme
  { x: 5.4, z: -2.5, r: 1.5 }, // Ulu Çınar gövdesi
  { x: 4.0, z: -1.3, r: 1.3 }, // Sohbet Sediri
  { x: -0.4, z: -7.6, r: 1.25 }, // Duyuru Kürsüsü ve Sancaklar
];

function yazilimGlTespit(gl) {
  try {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const param = dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function kareZamanlayiciOlustur(gl, yazilimGl) {
  let rafId = 0;
  let timerId = 0;
  let durdu = false;
  let sonCizim = 0;
  const gl2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext ? gl : null;

  const sonraki = (fn) => {
    if (durdu) return;
    if (!yazilimGl) {
      const fps = grafikProfili().fps;
      if (fps >= 60) {
        rafId = requestAnimationFrame(fn);
        return;
      }
      // Telefonda 30 kare/sn
      const aralik = 1000 / fps - 2;
      const bekle = (t) => {
        if (durdu) return;
        if (t - sonCizim >= aralik) {
          sonCizim = t;
          fn(t);
          return;
        }
        rafId = requestAnimationFrame(bekle);
      };
      rafId = requestAnimationFrame(bekle);
      return;
    }
    if (gl2) {
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      const yokla = () => {
        if (durdu) {
          gl2.deleteSync(sync);
          return;
        }
        const durum = gl2.clientWaitSync(sync, 0, 0);
        if (durum === gl2.TIMEOUT_EXPIRED) {
          timerId = window.setTimeout(yokla, 14);
          return;
        }
        gl2.deleteSync(sync);
        timerId = window.setTimeout(fn, 75);
      };
      timerId = window.setTimeout(yokla, 14);
    } else {
      timerId = window.setTimeout(fn, 80);
    }
  };

  const iptal = () => {
    durdu = true;
    cancelAnimationFrame(rafId);
    clearTimeout(timerId);
  };

  return { sonraki, iptal };
}

function aciFarkiNormalize(hedef, mevcut) {
  let fark = (hedef - mevcut) % (Math.PI * 2);
  if (fark > Math.PI) fark -= Math.PI * 2;
  if (fark < -Math.PI) fark += Math.PI * 2;
  return fark;
}


// THREE.Clock yerine THREE.Timer (sekme gizlenince dt sıçramaz)
function zamanOlcerKur() {
  const timer = new THREE.Timer();
  timer.connect(document);
  return {
    guncelle() {
      timer.update();
      return THREE.MathUtils.clamp(timer.getDelta(), 0.001, 0.12);
    },
    gecen: () => timer.getElapsed(),
    birak() {
      timer.disconnect();
      timer.dispose();
    },
  };
}

function tuvalYap(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function radyalDoku(rgb = "255,255,255", ic = 1, boyut = 64) {
  const [c, ctx] = tuvalYap(boyut, boyut);
  const g = ctx.createRadialGradient(boyut / 2, boyut / 2, 0, boyut / 2, boyut / 2, boyut / 2);
  g.addColorStop(0, `rgba(${rgb},${ic})`);
  g.addColorStop(0.55, `rgba(${rgb},${(ic * 0.45).toFixed(3)})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, boyut, boyut);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function bulutDokusuUret() {
  const [c, ctx] = tuvalYap(256, 128);
  for (const [x, y, r] of [[64, 78, 40], [100, 62, 46], [140, 58, 50], [182, 70, 44], [208, 84, 32], [120, 88, 44], [160, 90, 38]]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,250,240,0.95)");
    g.addColorStop(0.6, "rgba(255,246,232,0.55)");
    g.addColorStop(1, "rgba(255,246,232,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Gradyan gökyüzü kubbesi + yumuşak bulutlar; sis rengi ufukla aynı
function gokKubbesiKur(scene, dokular) {
  const geo = new THREE.SphereGeometry(GOK_YARICAP, 24, 16);
  const pos = geo.attributes.position;
  const renk = new Float32Array(pos.count * 3);
  const cUst = new THREE.Color(0x4a82c4);
  const cOrta = new THREE.Color(0x9cc4e8);
  const cUfuk = new THREE.Color(0xeadfc6);
  const g = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / GOK_YARICAP;
    if (y <= 0.02) g.copy(cUfuk);
    else if (y < 0.3) g.lerpColors(cUfuk, cOrta, THREE.MathUtils.smootherstep(y, 0.02, 0.3));
    else g.lerpColors(cOrta, cUst, THREE.MathUtils.smootherstep(y, 0.3, 0.9));
    renk.set([g.r, g.g, g.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(renk, 3));
  const kubbe = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })
  );
  kubbe.renderOrder = 5; // en son: yalnız boş kalan pikseller boyanır
  kubbe.frustumCulled = false;
  scene.add(kubbe);

  const bulutDoku = bulutDokusuUret();
  dokular.push(bulutDoku);
  const bulutGrubu = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: bulutDoku, transparent: true, opacity: 0.55 + (i % 3) * 0.12, depthWrite: false, fog: false })
    );
    const aci = (i / 9) * Math.PI * 2 + 0.4;
    const yuk = 0.14 + (((i * 37) % 11) / 11) * 0.3;
    const r = GOK_YARICAP * 0.9;
    s.position.set(Math.cos(aci) * r * Math.cos(yuk), r * Math.sin(yuk) + 4, Math.sin(aci) * r * Math.cos(yuk));
    const olcek = 34 + (i % 4) * 8;
    s.scale.set(olcek, olcek * 0.42, 1);
    bulutGrubu.add(s);
  }
  scene.add(bulutGrubu);
  scene.background = new THREE.Color(0xeadfc6);
  scene.fog = new THREE.FogExp2(0xe6ddc9, 0.0095);
  return { kubbe, bulutGrubu };
}

// Ortam yansıması gökyüzü kubbesinden üretilir (bakır/pirinç sıcak gökten yansır)
function ortamHaritasiKur(renderer, scene, kubbe, siddet = 0.6) {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(kubbe.geometry, kubbe.material));
  const zemin = new THREE.Mesh(new THREE.CircleGeometry(90, 16), new THREE.MeshBasicMaterial({ color: 0x8c7650 }));
  zemin.rotation.x = -Math.PI / 2;
  zemin.position.y = -1.5;
  const gunesTopu = new THREE.Mesh(
    new THREE.SphereGeometry(6, 12, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(7, 5.2, 3.2) })
  );
  gunesTopu.position.set(40, 42, 28);
  env.add(zemin, gunesTopu);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.03).texture;
  scene.environmentIntensity = siddet;
  zemin.geometry.dispose();
  zemin.material.dispose();
  gunesTopu.geometry.dispose();
  gunesTopu.material.dispose();
  pmrem.dispose();
}

// Havada süzülen toz zerrecikleri
function tozZerreleriKur(scene, dokular, adet = 70) {
  const doku = radyalDoku("255,240,205", 1, 32);
  dokular.push(doku);
  const geo = new THREE.BufferGeometry();
  const konum = new Float32Array(adet * 3);
  const faz = new Float32Array(adet);
  for (let i = 0; i < adet; i++) {
    konum[i * 3] = (Math.random() - 0.5) * 24;
    konum[i * 3 + 1] = 0.4 + Math.random() * 4.5;
    konum[i * 3 + 2] = (Math.random() - 0.5) * 24;
    faz[i] = Math.random() * Math.PI * 2;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(konum, 3));
  const mat = new THREE.PointsMaterial({ map: doku, size: 0.09, transparent: true, opacity: 0.45, depthWrite: false, color: 0xfff0cc });
  // Göze çok yaklaşan zerre dev bir parlamaya dönüşmesin
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <logdepthbuf_vertex>", "gl_PointSize = min(gl_PointSize, 7.0);\n#include <logdepthbuf_vertex>");
  };
  mat.customProgramCacheKey = () => "meydan-toz";
  const nokta = new THREE.Points(geo, mat);
  nokta.frustumCulled = false;
  scene.add(nokta);
  return (t, dt) => {
    for (let i = 0; i < adet; i++) {
      konum[i * 3] += Math.sin(t * 0.3 + faz[i]) * 0.12 * dt + 0.06 * dt;
      konum[i * 3 + 1] += Math.cos(t * 0.5 + faz[i]) * 0.1 * dt;
      konum[i * 3 + 2] += Math.cos(t * 0.25 + faz[i] * 1.3) * 0.1 * dt;
      if (konum[i * 3] > 12) konum[i * 3] = -12;
    }
    geo.attributes.position.needsUpdate = true;
  };
}

function duyuruMetniDokusuUret(renderer, dokuListesi) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#efe1c1";
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 484, 228);

    ctx.fillStyle = "#451a03";
    ctx.font = "bold 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Köy Meydanı Divanı", 256, 68);

    ctx.font = "20px Georgia, serif";
    ctx.fillStyle = "#573016";
    ctx.fillText("Adalet mülkün temelidir.", 256, 118);
    ctx.fillText("Komşu hakkı ve misafir ikramı", 256, 156);
    ctx.fillText("köyümüzün bereketidir.", 256, 192);
  }
  const doku = new THREE.CanvasTexture(c);
  doku.colorSpace = THREE.SRGBColorSpace;
  doku.anisotropy = renderer.capabilities.getMaxAnisotropy();
  dokuListesi.push(doku);
  return doku;
}

export default function KoyMeydani3DSahnesi({
  gunlukOlayHazir,
  aktifOlayTuru,
  misafirBaslik,
  misafirAltYazi,
  kalanSaat,
  diyalogAcik,
  onMisafirEtkilesim,
  onCinarSohbetAc,
  onBilgiMesaji,
  children,
}) {
  const tuvalKapsayiciRef = useRef(null);
  const misafirEtiketRef = useRef(null);
  const cinarEtiketRef = useRef(null);
  const cesmeEtiketRef = useRef(null);

  // Joystick durumu
  const joystickRef = useRef({ aktif: false, pointerId: null, dx: 0, dy: 0 });
  const [joyTopuz, setJoyTopuz] = useState({ x: 0, y: 0, aktif: false });
  const [yakinHedef, setYakinHedef] = useState(null); // "misafir" | "cinar" | "cesme" | null
  const [otoYuruyusBilgi, setOtoYuruyusBilgi] = useState(null);
  const [ipucuAcik, setIpucuAcik] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setIpucuAcik(false), 9000);
    return () => window.clearTimeout(t);
  }, []);

  // Dış callback'leri ref içinde tutalım ki WebGL sahnesi yeniden kurulmasın
  const geriCagrilarRef = useRef({
    onMisafirEtkilesim,
    onCinarSohbetAc,
    onBilgiMesaji,
    gunlukOlayHazir,
  });
  useEffect(() => {
    geriCagrilarRef.current = {
      onMisafirEtkilesim,
      onCinarSohbetAc,
      onBilgiMesaji,
      gunlukOlayHazir,
    };
  }, [onMisafirEtkilesim, onCinarSohbetAc, onBilgiMesaji, gunlukOlayHazir]);

  // Sahne içinden dışarıdan tetiklenebilen otomatik yürüyüş fonksiyonu
  const hedefeYuruRef = useRef(null);

  const misafirlereYuru = useCallback(() => {
    hedefeYuruRef.current?.("misafir", 0, 0.85, 0, -1.6);
  }, []);

  const cinaraYuru = useCallback(() => {
    hedefeYuruRef.current?.("cinar", 2.5, 0.2, 4.5, -1.9);
  }, []);

  const cesmeyeYuru = useCallback(() => {
    hedefeYuruRef.current?.("cesme", -2.8, -0.4, -5.2, -2.2);
  }, []);

  useEffect(() => {
    const kapsayici = tuvalKapsayiciRef.current;
    if (!kapsayici) return;

    const dokular = [];
    const etkilesimNesneleri = [];

    // Yazılımsal WebGL tespiti
    const testGl = document.createElement("canvas").getContext("webgl2");
    const yazilimGl = testGl ? yazilimGlTespit(testGl) : true;
    testGl?.getExtension("WEBGL_lose_context")?.loseContext();

    const profil = grafikProfili();
    const renderer = new THREE.WebGLRenderer({
      antialias: !yazilimGl && profil.aa,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    let pikselOrani = yazilimGl ? 1 : Math.min(window.devicePixelRatio || 1, profil.dpr);
    renderer.setPixelRatio(pikselOrani);
    renderer.shadowMap.enabled = !yazilimGl && profil.golge;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    // Evler ve ağaçlar yerinden oynamaz: gölge bir kez hesaplanır, her karede yeniden çizilmez
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    const ilkGenislik = Math.max(320, kapsayici.clientWidth || 960);
    const ilkYukseklik = Math.max(240, kapsayici.clientHeight || 540);
    renderer.setSize(ilkGenislik, ilkYukseklik, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    while (kapsayici.firstChild) kapsayici.removeChild(kapsayici.firstChild);
    kapsayici.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const { kubbe, bulutGrubu } = gokKubbesiKur(scene, dokular);
    ortamHaritasiKur(renderer, scene, kubbe, 0.6);

    const camera = new THREE.PerspectiveCamera(62, ilkGenislik / ilkYukseklik, 0.1, 150);
    camera.position.set(0, GOZ_YUKSEKLIGI, 6.8);

    // İkindi güneşi sağdan alçak gelir: çınarın benekli gölgesi meydana düşer
    const gunes = new THREE.DirectionalLight(0xffd9a0, 3.4);
    gunes.position.set(24, 25, 15);
    if (renderer.shadowMap.enabled) {
      gunes.castShadow = true;
      const golgeBoyut = profil.ad === "yuksek" ? 2048 : 1024;
      gunes.shadow.mapSize.set(golgeBoyut, golgeBoyut);
      const gk = gunes.shadow.camera;
      gk.left = -19;
      gk.right = 19;
      gk.top = 17;
      gk.bottom = -17;
      gk.near = 5;
      gk.far = 62;
      gunes.shadow.bias = -0.0005;
      gunes.shadow.normalBias = 0.04;
      gunes.shadow.radius = profil.yumusakGolge ? 2.2 : 1.4;
    }
    scene.add(gunes);

    const gokIsigi = new THREE.HemisphereLight(0xbcd6f2, 0x9a7f55, renderer.shadowMap.enabled ? 0.75 : 1.5);
    scene.add(gokIsigi);

    // Meydanın tamamı (zemin, evler, şadırvan, çınar, cami, insanlar): meydan3d/meydan.js
    const kurmaBasi = performance.now();
    const meydan = meydaniKur({
      scene,
      renderer,
      profil,
      gunesYon: gunes.position.clone().normalize(),
      ilanDokusu: duyuruMetniDokusuUret(renderer, dokular),
      gunlukOlayHazir,
      aktifOlayTuru,
      etkilesimNesneleri,
    });
    const kurmaMs = performance.now() - kurmaBasi;
    const { misafirKarakterler, sohbetEhli } = meydan;
    const tozGuncelle = tozZerreleriKur(scene, dokular);

    // 8. Dokunarak Yürüme Altın Hedef Halkası (Zemin üzerinde parlar)
    const hedefHalka = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.48, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    hedefHalka.rotation.x = -Math.PI / 2;
    hedefHalka.position.y = 0.04;
    hedefHalka.visible = false;
    scene.add(hedefHalka);

    // ---------- BİRİNCİ ŞAHIS (FPS) HAREKET VE KAMERA DURUMU ----------
    const oyuncuDurum = {
      x: 0,
      z: 6.8,
      yaw: 0, // 0 = Kuzeye (-Z yönüne) bakış
      pitch: -0.04,
      hedefYaw: 0,
      hedefPitch: -0.04,
      adimFazi: 0,
      otoHedef: null, // { tur, x, z, bakX, bakZ }
      misafirOtoAcildi: false,
    };

    // Yalnızca geliştirmede: hız ölçümü ve görüntü karşılaştırması için
    if (process.env.NODE_ENV !== "production") window.__meydan3B = { renderer, scene, camera, oyuncuDurum, profil, kurmaMs, get hazir() { return meydan.hazirMi(); } };

    const tuslar = {};
    const raycaster = new THREE.Raycaster();

    hedefeYuruRef.current = (tur, hx, hz, bakX, bakZ) => {
      oyuncuDurum.otoHedef = { tur, x: hx, z: hz, bakX, bakZ };
      hedefHalka.position.set(hx, 0.045, hz);
      hedefHalka.visible = true;
      setOtoYuruyusBilgi(
        tur === "misafir"
          ? "Misafirlerin yanına yürüyorsun…"
          : tur === "cinar"
          ? "Ulu Çınar gölgesine yürüyorsun…"
          : tur === "cesme"
          ? "Meydan Çeşmesi'ne yürüyorsun…"
          : "Seçilen noktaya yürüyorsun…"
      );
    };

    // Kamera sürükleme & dokunarak yürüme (Tap-to-walk) dinleyicileri
    const bakisSurukleme = {
      aktif: false,
      pointerId: null,
      basX: 0,
      basY: 0,
      sonX: 0,
      sonY: 0,
      toplamKayma: 0,
    };

    const tuvalPointerDown = (e) => {
      if (bakisSurukleme.aktif) return;
      bakisSurukleme.aktif = true;
      bakisSurukleme.pointerId = e.pointerId;
      bakisSurukleme.basX = e.clientX;
      bakisSurukleme.basY = e.clientY;
      bakisSurukleme.sonX = e.clientX;
      bakisSurukleme.sonY = e.clientY;
      bakisSurukleme.toplamKayma = 0;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const tuvalPointerMove = (e) => {
      if (!bakisSurukleme.aktif || e.pointerId !== bakisSurukleme.pointerId) return;
      const dx = e.clientX - bakisSurukleme.sonX;
      const dy = e.clientY - bakisSurukleme.sonY;
      bakisSurukleme.sonX = e.clientX;
      bakisSurukleme.sonY = e.clientY;
      bakisSurukleme.toplamKayma += Math.hypot(dx, dy);

      if (bakisSurukleme.toplamKayma > 5) {
        oyuncuDurum.hedefYaw -= dx * 0.0046;
        oyuncuDurum.hedefPitch = Math.max(
          -0.58,
          Math.min(0.58, oyuncuDurum.hedefPitch - dy * 0.0036)
        );
      }
    };

    const tuvalPointerUp = (e) => {
      if (!bakisSurukleme.aktif || e.pointerId !== bakisSurukleme.pointerId) return;
      bakisSurukleme.aktif = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);

      // Eğer sürükleme değil temiz bir dokunuş / tıklama ise -> Dokunulan yere veya kişilerin yanına yürü!
      if (bakisSurukleme.toplamKayma < 9) {
        const rect = renderer.domElement.getBoundingClientRect();
        _tikFare.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _tikFare.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(_tikFare, camera);
        const vurulanlar = raycaster.intersectObjects(etkilesimNesneleri, false);
        if (vurulanlar.length > 0) {
          const tur = vurulanlar[0].object.userData?.etkilesimTuru;
          if (tur === "misafir") {
            hedefeYuruRef.current?.("misafir", 0, 0.85, 0, -1.6);
            return;
          }
          if (tur === "cinar") {
            hedefeYuruRef.current?.("cinar", 2.5, 0.2, 4.5, -1.9);
            return;
          }
          if (tur === "cesme") {
            hedefeYuruRef.current?.("cesme", -2.8, -0.4, -5.2, -2.2);
            return;
          }
        }

        // Zemine tıklandıysa tıklanan taş noktasına yürü
        if (raycaster.ray.intersectPlane(_zeminDuzlemi, _tikNoktasi)) {
          const r = Math.hypot(_tikNoktasi.x, _tikNoktasi.z);
          if (r <= MEYDAN_YARICAP + 1.5) {
            const sinirliOran = r > MEYDAN_YARICAP ? MEYDAN_YARICAP / r : 1;
            const hx = _tikNoktasi.x * sinirliOran;
            const hz = _tikNoktasi.z * sinirliOran;
            hedefeYuruRef.current?.("zemin", hx, hz, hx, hz);
          }
        }
      }
    };

    const tusBas = (e) => {
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        tuslar[e.code] = true;
        oyuncuDurum.otoHedef = null;
        hedefHalka.visible = false;
      }
    };
    const tusBirak = (e) => {
      tuslar[e.code] = false;
    };

    const boyutGuncelle = () => {
      if (!kapsayici) return;
      const w = Math.max(200, kapsayici.clientWidth);
      const h = Math.max(200, kapsayici.clientHeight);
      camera.aspect = w / h;
      // Dar (dik) ekranda görüş alanını genişlet: meydan kadrajdan taşmasın
      camera.fov = camera.aspect < 1 ? Math.min(82, 62 / Math.max(0.62, camera.aspect) ** 0.55) : 62;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    boyutGuncelle();
    const boyutGozlem = new ResizeObserver(boyutGuncelle);
    boyutGozlem.observe(kapsayici);

    const tuvalEl = renderer.domElement;
    tuvalEl.addEventListener("pointerdown", tuvalPointerDown);
    tuvalEl.addEventListener("pointermove", tuvalPointerMove);
    tuvalEl.addEventListener("pointerup", tuvalPointerUp);
    tuvalEl.addEventListener("pointercancel", tuvalPointerUp);
    window.addEventListener("keydown", tusBas);
    window.addEventListener("keyup", tusBirak);
    window.addEventListener("resize", boyutGuncelle);
    window.addEventListener("orientationchange", boyutGuncelle);

    if (!yazilimGl) {
      renderer.compile(scene, camera);
    }

    // 3D Dünya koordinatını ekran üzerindeki yüzen etikete yansıtır
    const etiketYansit = (el, dunyaVek, w, h) => {
      if (!el) return;
      dunyaVek.project(camera);
      if (dunyaVek.z > 1) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }
      const sx = (dunyaVek.x * 0.5 + 0.5) * w;
      const sy = (-dunyaVek.y * 0.5 + 0.5) * h;
      const icerde = sx > 20 && sx < w - 20 && sy > 20 && sy < h - 20;
      el.style.opacity = icerde ? "1" : "0";
      el.style.pointerEvents = icerde ? "auto" : "none";
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
    };

    let oncekiYakin = null;
    const olcer = zamanOlcerKur();
    const zamanlayici = kareZamanlayiciOlustur(renderer.getContext(), yazilimGl);

    // Emniyet: cihaz hedef hıza yetişemiyorsa çözünürlük kademe kademe düşer (kasmak yerine biraz yumuşar)
    const hedefKareMs = 1000 / profil.fps;
    const enAzOran = 0.75;
    let kareSayisi = 0;
    let kareToplam = 0;
    const hiziDenetle = (dt) => {
      if (yazilimGl || !meydan.hazirMi() || pikselOrani <= enAzOran) return;
      if (dt > 0.1) return; // sekme değişimi, pencere açılması gibi tek seferlik duraklama
      kareToplam += dt * 1000;
      if (++kareSayisi < 90) return;
      const ortalama = kareToplam / kareSayisi;
      kareSayisi = 0;
      kareToplam = 0;
      if (ortalama < hedefKareMs * 1.45) return;
      pikselOrani = Math.max(enAzOran, pikselOrani * 0.82);
      renderer.setPixelRatio(pikselOrani);
      boyutGuncelle();
    };

    const kareCiz = () => {
      const dt = olcer.guncelle();
      const gecen = olcer.gecen();
      hiziDenetle(dt);

      const joy = joystickRef.current;
      let ileriGiris = 0;
      let yanGiris = 0;

      if (joy.aktif && (Math.abs(joy.dx) > 0.04 || Math.abs(joy.dy) > 0.04)) {
        oyuncuDurum.otoHedef = null;
        hedefHalka.visible = false;
        ileriGiris = -joy.dy;
        // Mobil tek parmak rahatlığı için yatay joystick hem bakışı döndürür hem hafif yana süzülür
        oyuncuDurum.hedefYaw -= joy.dx * 1.85 * dt;
        yanGiris = joy.dx * 0.35;
      } else {
        if (tuslar.KeyW || tuslar.ArrowUp) ileriGiris += 1;
        if (tuslar.KeyS || tuslar.ArrowDown) ileriGiris -= 1;
        if (tuslar.KeyA) yanGiris -= 1;
        if (tuslar.KeyD) yanGiris += 1;
        if (tuslar.ArrowLeft) oyuncuDurum.hedefYaw += 1.9 * dt;
        if (tuslar.ArrowRight) oyuncuDurum.hedefYaw -= 1.9 * dt;
      }

      let hareketVar = false;

      // Otomatik Dokun-ve-Yürü (Tap-to-Walk)
      if (oyuncuDurum.otoHedef) {
        const h = oyuncuDurum.otoHedef;
        const dx = h.x - oyuncuDurum.x;
        const dz = h.z - oyuncuDurum.z;
        const uzaklik = Math.hypot(dx, dz);

        // Yürürken bakışı hedefe doğru yumuşakça çevir
        const bakDx = h.bakX - oyuncuDurum.x;
        const bakDz = h.bakZ - oyuncuDurum.z;
        if (Math.hypot(bakDx, bakDz) > 0.15) {
          const istenenYaw = Math.atan2(-bakDx, -bakDz);
          oyuncuDurum.hedefYaw =
            oyuncuDurum.yaw + aciFarkiNormalize(istenenYaw, oyuncuDurum.yaw);
          oyuncuDurum.hedefPitch = -0.03;
        }

        if (uzaklik > 0.25) {
          const adim = Math.min(uzaklik, 5.4 * dt);
          oyuncuDurum.x += (dx / uzaklik) * adim;
          oyuncuDurum.z += (dz / uzaklik) * adim;
          hareketVar = true;
        } else {
          // Hedefe varıldı!
          const varilanTur = h.tur;
          oyuncuDurum.otoHedef = null;
          hedefHalka.visible = false;
          setOtoYuruyusBilgi(null);

          if (varilanTur === "misafir" && geriCagrilarRef.current.gunlukOlayHazir) {
            geriCagrilarRef.current.onMisafirEtkilesim?.();
          } else if (varilanTur === "cinar") {
            geriCagrilarRef.current.onBilgiMesaji?.(
              "🌳 Ulu Çınar'ın gölgesinde serinledin. Çınar Altı sohbeti artık Birlik Meydanı'nda!"
            );
          } else if (varilanTur === "cesme") {
            geriCagrilarRef.current.onBilgiMesaji?.(
              "⛲ Meydan şadırvanının serin suyundan içtin, gönlün ferahladı!"
            );
          }
        }
      } else if (Math.abs(ileriGiris) > 0.01 || Math.abs(yanGiris) > 0.01) {
        _ileriYon.set(-Math.sin(oyuncuDurum.yaw), 0, -Math.cos(oyuncuDurum.yaw));
        _sagYon.set(Math.cos(oyuncuDurum.yaw), 0, -Math.sin(oyuncuDurum.yaw));
        _hareketVek.set(0, 0, 0);
        _hareketVek.addScaledVector(_ileriYon, ileriGiris);
        _hareketVek.addScaledVector(_sagYon, yanGiris);
        if (_hareketVek.lengthSq() > 1) _hareketVek.normalize();

        oyuncuDurum.x += _hareketVek.x * 3.9 * dt;
        oyuncuDurum.z += _hareketVek.z * 3.9 * dt;
        hareketVar = true;
      }

      // Engel ve sınır çarpışma kontrolü
      const tumEngeller = geriCagrilarRef.current.gunlukOlayHazir
        ? [...ENGEL_DAIRELERI, { x: 0, z: -1.6, r: 1.35 }]
        : ENGEL_DAIRELERI;

      for (const eng of tumEngeller) {
        const ex = oyuncuDurum.x - eng.x;
        const ez = oyuncuDurum.z - eng.z;
        const mes = Math.hypot(ex, ez);
        if (mes < eng.r && mes > 0.001) {
          oyuncuDurum.x = eng.x + (ex / mes) * eng.r;
          oyuncuDurum.z = eng.z + (ez / mes) * eng.r;
        }
      }

      const merkezMesafe = Math.hypot(oyuncuDurum.x, oyuncuDurum.z);
      if (merkezMesafe > MEYDAN_YARICAP) {
        oyuncuDurum.x = (oyuncuDurum.x / merkezMesafe) * MEYDAN_YARICAP;
        oyuncuDurum.z = (oyuncuDurum.z / merkezMesafe) * MEYDAN_YARICAP;
      }

      // İpeksi kamera bakış yumuşatma ve doğal yürüme baş salınımı (head-bob)
      oyuncuDurum.yaw = THREE.MathUtils.damp(oyuncuDurum.yaw, oyuncuDurum.hedefYaw, 11, dt);
      oyuncuDurum.pitch = THREE.MathUtils.damp(oyuncuDurum.pitch, oyuncuDurum.hedefPitch, 11, dt);

      if (hareketVar) {
        oyuncuDurum.adimFazi += dt * 9.2;
      }
      const basYaylanmaY = hareketVar ? Math.sin(oyuncuDurum.adimFazi) * 0.042 : 0;
      const basYaylanmaX = hareketVar ? Math.cos(oyuncuDurum.adimFazi * 0.5) * 0.018 : 0;

      camera.position.set(
        oyuncuDurum.x + basYaylanmaX,
        GOZ_YUKSEKLIGI + basYaylanmaY,
        oyuncuDurum.z
      );
      _kameraEuler.set(oyuncuDurum.pitch, oyuncuDurum.yaw, 0);
      camera.quaternion.setFromEuler(_kameraEuler);

      // Yakınlık algılama (Joystick / klavye ile misafirlerin yanına gelince otomatik selamlama)
      const misafirUzaklik = Math.hypot(oyuncuDurum.x - 0, oyuncuDurum.z - -1.6);
      const cinarUzaklik = Math.hypot(oyuncuDurum.x - 4.4, oyuncuDurum.z - -2.0);
      const cesmeUzaklik = Math.hypot(oyuncuDurum.x - -5.2, oyuncuDurum.z - -2.2);

      let yeniYakin = null;
      if (geriCagrilarRef.current.gunlukOlayHazir && misafirUzaklik < 2.95) {
        yeniYakin = "misafir";
        if (!oyuncuDurum.misafirOtoAcildi) {
          oyuncuDurum.misafirOtoAcildi = true;
          geriCagrilarRef.current.onMisafirEtkilesim?.();
        }
      } else {
        if (misafirUzaklik > 3.6) oyuncuDurum.misafirOtoAcildi = false;
        if (cinarUzaklik < 3.5) yeniYakin = "cinar";
        else if (cesmeUzaklik < 3.3) yeniYakin = "cesme";
      }

      if (yeniYakin !== oncekiYakin) {
        oncekiYakin = yeniYakin;
        setYakinHedef(yeniYakin);
      }

      // Canlı ayrıntılar: su, yaprak, sancak, güvercin, duman
      meydan.guncelle(gecen, dt, oyuncuDurum);

      if (hedefHalka.visible) {
        const nabiz = 0.92 + Math.sin(gecen * 5.0) * 0.12;
        hedefHalka.scale.setScalar(nabiz);
      }

      misafirKarakterler.forEach((mk, idx) => {
        mk.solKol.rotation.x = Math.sin(gecen * 2.2 + idx * 1.5) * 0.22;
        mk.sagKol.rotation.x = -Math.sin(gecen * 1.9 + idx) * 0.18;
        // Oyuncu yaklaştıkça başlarını oyuncuya çevirsinler
        if (misafirUzaklik < 6.5) {
          mk.basGrup.rotation.y = Math.sin(gecen * 0.9 + idx) * 0.12;
        }
      });
      sohbetEhli.sagKol.rotation.x = -0.35 + Math.sin(gecen * 2.0) * 0.12;
      // Nefes alma / ağırlık verme: kişiler hafifçe salınır
      sohbetEhli.grup.rotation.z = Math.sin(gecen * 1.3) * 0.01;
      misafirKarakterler.forEach((mk, idx) => {
        mk.grup.rotation.z = Math.sin(gecen * 1.2 + idx * 2.1) * 0.012;
        mk.grup.position.y = 0.035 + Math.max(0, Math.sin(gecen * 1.7 + idx)) * 0.006;
      });

      tozGuncelle(gecen, dt);
      bulutGrubu.rotation.y += dt * 0.004;

      renderer.render(scene, camera);

      // Yüzen 3D etiket konumlarını güncelle
      const w = kapsayici.clientWidth || ilkGenislik;
      const h = kapsayici.clientHeight || ilkYukseklik;

      _projMisafir.set(0, 2.25, -1.6);
      etiketYansit(misafirEtiketRef.current, _projMisafir, w, h);

      _projCinar.set(4.8, 3.75, -2.0);
      etiketYansit(cinarEtiketRef.current, _projCinar, w, h);

      _projCesme.set(-5.4, 3.45, -2.2);
      etiketYansit(cesmeEtiketRef.current, _projCesme, w, h);

      zamanlayici.sonraki(kareCiz);
    };

    zamanlayici.sonraki(kareCiz);

    return () => {
      zamanlayici.iptal();
      hedefeYuruRef.current = null;
      tuvalEl.removeEventListener("pointerdown", tuvalPointerDown);
      tuvalEl.removeEventListener("pointermove", tuvalPointerMove);
      tuvalEl.removeEventListener("pointerup", tuvalPointerUp);
      tuvalEl.removeEventListener("pointercancel", tuvalPointerUp);
      window.removeEventListener("keydown", tusBas);
      window.removeEventListener("keyup", tusBirak);
      window.removeEventListener("resize", boyutGuncelle);
      window.removeEventListener("orientationchange", boyutGuncelle);
      boyutGozlem.disconnect();
      olcer.birak();

      meydan.birak();
      const dokuKumesi = new Set(dokular);
      scene.traverse((nesne) => {
        nesne.geometry?.dispose?.();
        if (nesne.isInstancedMesh) nesne.dispose();
        if (nesne.material) {
          const mList = Array.isArray(nesne.material) ? nesne.material : [nesne.material];
          for (const m of mList) {
            for (const v of Object.values(m)) if (v?.isTexture) dokuKumesi.add(v);
            m.dispose();
          }
        }
      });
      for (const t of dokuKumesi) t?.dispose?.();
      scene.environment?.dispose?.();
      renderer.dispose();
      renderer.forceContextLoss?.();
      renderer.domElement.remove();
    };
  }, [gunlukOlayHazir, aktifOlayTuru]);

  // ---------- MOBİL SANAL JOYSTICK OLAY İŞLEYİCİLERİ ----------
  const joystickMerkezGuncelle = (e, tabanEl) => {
    const rect = tabanEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maksR = rect.width * 0.36;

    let vx = e.clientX - cx;
    let vy = e.clientY - cy;
    const uz = Math.hypot(vx, vy);
    if (uz > maksR) {
      vx = (vx / uz) * maksR;
      vy = (vy / uz) * maksR;
    }

    joystickRef.current.dx = vx / maksR;
    joystickRef.current.dy = vy / maksR;
    setJoyTopuz({ x: vx, y: vy, aktif: true });
  };

  const joyBaslat = (e) => {
    e.stopPropagation();
    const tabanEl = e.currentTarget;
    joystickRef.current.aktif = true;
    joystickRef.current.pointerId = e.pointerId;
    tabanEl.setPointerCapture?.(e.pointerId);
    joystickMerkezGuncelle(e, tabanEl);
  };

  const joyHareket = (e) => {
    if (!joystickRef.current.aktif || e.pointerId !== joystickRef.current.pointerId) return;
    e.stopPropagation();
    joystickMerkezGuncelle(e, e.currentTarget);
  };

  const joyBirak = (e) => {
    if (!joystickRef.current.aktif || e.pointerId !== joystickRef.current.pointerId) return;
    e.stopPropagation();
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    joystickRef.current = { aktif: false, pointerId: null, dx: 0, dy: 0 };
    setJoyTopuz({ x: 0, y: 0, aktif: false });
  };

  return (
    <div className="relative h-[64vh] min-h-[420px] max-h-[680px] kisa:h-[calc(100dvh-4.5rem)]! kisa:min-h-0! w-full overflow-hidden rounded-3xl bg-stone-950 shadow-2xl ring-2 ring-amber-500/40 select-none">
      {/* Three.js WebGL 3D Birinci Şahıs Sahnesi */}
      <div ref={tuvalKapsayiciRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Üst Bilgi Şeridi (Görüş Alanını Kapatmayan İnce HUD) */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <div
          className={`ust-levha max-w-[34rem] rounded-xl px-3 py-1.5 text-[11px] font-semibold text-amber-100 transition-opacity duration-700 ${
            ipucuAcik ? "opacity-100" : "opacity-0"
          }`}
        >
          👁️ <b>Köy Meydanı:</b> Sol alttaki çubukla yürü, ekranı sürükleyerek etrafa bak, kişilere dokunup yanlarına git.
        </div>

        {otoYuruyusBilgi && (
          <div className="varak-dugme rounded-xl px-3 py-1 text-[11px] font-black">👣 {otoYuruyusBilgi}</div>
        )}
      </div>

      {/* 3D Sahne Üzeri Yüzen Karakter / Mekan Etiketleri (Tıklanınca Doğrudan Yanlarına Yürütür) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {/* Meydan Misafirleri Etiketi */}
        <button
          ref={misafirEtiketRef}
          type="button"
          onClick={misafirlereYuru}
          style={{ left: 0, top: 0, opacity: 0 }}
          className="absolute flex flex-col items-center text-center transition-opacity duration-150"
        >
          {gunlukOlayHazir ? (
            <>
              <span className="ust-levha max-w-[220px] rounded-2xl px-3 py-1.5 text-[11px] font-bold text-amber-100">
                {diyalogAcik ? "💬 Seni dinliyorlar…" : misafirBaslik}
              </span>
              <span className="varak-dugme mt-1 max-w-[210px] truncate rounded-lg px-2.5 py-0.5 text-[10px]">
                👣 {misafirAltYazi}
              </span>
            </>
          ) : (
            <span className="ust-levha max-w-[220px] rounded-2xl px-3 py-1.5 text-[11px] font-semibold text-emerald-200">
              🔒 Bugünkü meydan görevi tamamlandı ({kalanSaat} sa sonra yeni görev açılır)
            </span>
          )}
        </button>

        {/* Ulu Çınar & Sohbet Sediri Etiketi */}
        <button
          ref={cinarEtiketRef}
          type="button"
          onClick={cinaraYuru}
          style={{ left: 0, top: 0, opacity: 0 }}
          className="ust-levha absolute rounded-xl px-3 py-1.5 text-[11px] font-black text-amber-200 hover:brightness-125"
        >
          🌳 Ulu Çınar &amp; Sohbet Sediri (Yanına Yürü)
        </button>

        {/* Meydan Şadırvanı Etiketi */}
        <button
          ref={cesmeEtiketRef}
          type="button"
          onClick={cesmeyeYuru}
          style={{ left: 0, top: 0, opacity: 0 }}
          className="ust-levha absolute rounded-xl px-2.5 py-1 text-[11px] font-bold text-sky-200 hover:brightness-125"
        >
          ⛲ Meydan Şadırvanı
        </button>
      </div>

      {/* SOL ALT: MOBİL SANAL JOYSTICK (Dokunmatik & Fare Destekli) */}
      <div className="absolute bottom-4 left-4 z-30 flex items-center gap-3">
        <div
          role="slider"
          aria-label="Yürüme Joystick Kontrolü"
          aria-valuenow={Math.round(joyTopuz.y)}
          tabIndex={0}
          onPointerDown={joyBaslat}
          onPointerMove={joyHareket}
          onPointerUp={joyBirak}
          onPointerCancel={joyBirak}
          style={{ touchAction: "none" }}
          className="ust-levha relative grid h-28 w-28 cursor-pointer place-items-center rounded-full ring-2 ring-amber-400/60"
        >
          <span className="pointer-events-none absolute top-1.5 text-[10px] font-black text-amber-300/75">▲</span>
          <span className="pointer-events-none absolute bottom-1.5 text-[10px] font-black text-amber-300/75">▼</span>
          <span className="pointer-events-none absolute left-2 text-[10px] font-black text-amber-300/75">◀</span>
          <span className="pointer-events-none absolute right-2 text-[10px] font-black text-amber-300/75">▶</span>

          <div className="pointer-events-none absolute h-14 w-14 rounded-full border border-amber-400/25 bg-stone-900/60" />

          <div
            style={{
              transform: `translate3d(${joyTopuz.x.toFixed(1)}px, ${joyTopuz.y.toFixed(1)}px, 0)`,
            }}
            className={`pointer-events-none grid h-11 w-11 place-items-center rounded-full shadow-lg ring-2 transition-colors ${
              joyTopuz.aktif
                ? "bg-amber-400 text-stone-950 ring-white"
                : "bg-amber-500/90 text-stone-950 ring-amber-200"
            }`}
          >
            <span className="text-xs font-black">👣</span>
          </div>
        </div>
      </div>

      {/* SAĞ ALT: YAKINLIK ETKİLEŞİM VE HIZLI ULAŞIM DÜĞMELERİ */}
      <div className="absolute right-4 bottom-4 z-30 flex flex-col items-end gap-2">
        {yakinHedef === "misafir" && gunlukOlayHazir && !diyalogAcik && (
          <button
            type="button"
            onClick={onMisafirEtkilesim}
            className="varak-dugme rounded-2xl px-4 py-2.5 text-xs sm:text-sm"
          >
            💬 Misafirlerle Konuş
          </button>
        )}

        {yakinHedef === "cinar" && (
          <button
            type="button"
            onClick={onCinarSohbetAc}
            className="varak-dugme rounded-2xl px-4 py-2.5 text-xs sm:text-sm"
          >
            🌳 Çınar Altı Nerede?
          </button>
        )}

        <div className="flex flex-wrap justify-end gap-1.5">
          {gunlukOlayHazir && (
            <button
              type="button"
              onClick={misafirlereYuru}
              className="ust-levha rounded-xl px-3 py-2 text-xs font-bold text-amber-200 hover:brightness-125"
            >
              👣 Misafirlerin Yanına Git
            </button>
          )}
          <button
            type="button"
            onClick={cinaraYuru}
            className="ust-levha rounded-xl px-3 py-2 text-xs font-bold text-emerald-200 hover:brightness-125"
          >
            🌳 Çınar&apos;a Yürü
          </button>
        </div>
      </div>

      {/* 3D OYUN EKRANI İÇİ POP-UP / DİYALOG KATMANI (Yukarıda veya aşağıda kalmaz, doğrudan ekran içinde açılır!) */}
      {children}
    </div>
  );
}
