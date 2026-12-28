"use client";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { grafikProfili } from "./grafikProfili";
import { kareZamanlayiciOlustur, zamanOlcerKur } from "./sahneTemeli";
import { cihazaBak } from "./ev3d/cizici";
import { donusYumusat, koyKur } from "./koy3d/koy";
import { KARAKTER_GORUNUMU, KOYLULER, insanKur } from "./koy3d/karakter";
import { BINA_YERLERI, DUNYA, GENISLEME_YERLERI, NOKTA_YERLERI, bosMu, kapiOnu, yerY, yerele, yolBul } from "./koy3d/yerlesim";

// =============================================================
// 3B KÖY — öğrencinin karakteri köyde dolaşır
// - Uzaktan bakınca üstten, yaklaşınca karakterin arkasından görünür (açı uzaklıkla değişir)
// - Tek parmak kaydırır · iki parmak yaklaştırır ve döndürür · yere dokununca yürür
// - Binaya dokununca karakter kapısına koşar, sonra binanın ekranı açılır
// =============================================================

const EN_YAKIN = 6.5;
const VARIS_MS = 1100; // binaya dokunduktan sonra ekranın açılması için en uzun bekleme
const TUSLAR = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyQ", "KeyE"];
const { clamp, damp, smoothstep } = THREE.MathUtils;

const _v = new THREE.Vector3();
const _fare = new THREE.Vector2();
const _isin = new THREE.Ray();

/** Uzaklığa göre bakış açısı: dipteyken omuz hizası, uzakta kuş bakışı */
const egim = (u) => 0.27 + 0.45 * smoothstep(u, EN_YAKIN, 34) + 0.33 * smoothstep(u, 34, 120);

/** Işın ile döndürülmüş kutu: uzaklık ya da Infinity */
function kutuyaDeger(isin, b, y0, boy, yari, don) {
  const [ox, oz] = yerele(isin.origin.x, isin.origin.z, b, don);
  const [dx, dz] = yerele(isin.direction.x + b.x, isin.direction.z + b.z, b, don);
  let a = 0;
  let c = Infinity;
  for (const [o, d, en, ust] of [[ox, dx, -yari[0], yari[0]], [isin.origin.y, isin.direction.y, y0, y0 + boy], [oz, dz, -yari[1], yari[1]]]) {
    if (Math.abs(d) < 1e-6) {
      if (o < en || o > ust) return Infinity;
      continue;
    }
    const t1 = (en - o) / d;
    const t2 = (ust - o) / d;
    a = Math.max(a, Math.min(t1, t2));
    c = Math.min(c, Math.max(t1, t2));
  }
  return a <= c ? a : Infinity;
}

/** Etiketin ve kameranın kullandığı yer: "bina:mektep", "nokta:pano", "bolge:guney", "parsel:guney:0" */
function yerBul(anahtar) {
  const [tur, id, no] = anahtar.split(":");
  if (tur === "bina") return { ...BINA_YERLERI[id], ust: BINA_YERLERI[id].y + BINA_YERLERI[id].etiket };
  if (tur === "nokta") return { ...NOKTA_YERLERI[id], ust: NOKTA_YERLERI[id].etiket };
  const b = GENISLEME_YERLERI[id];
  if (tur === "bolge") return { ...b, ust: b.y + 3.4 };
  const p = b.parseller[Number(no)];
  return { ...p, y: b.y, ust: b.y + 6.4, bosUst: b.y + 3 };
}

/** Karakterin o yere gelince duracağı nokta */
function varisYeri(anahtar) {
  const [tur, id, no] = anahtar.split(":");
  if (tur === "bina") return kapiOnu(id);
  if (tur === "nokta") return { x: NOKTA_YERLERI[id].dur[0], z: NOKTA_YERLERI[id].dur[1] };
  const b = GENISLEME_YERLERI[id];
  if (tur === "bolge") {
    // Kapalı bölgenin eşiği: yolun köye bakan ucu
    const [x, z] = b.yol.findLast(([a, c]) => Math.hypot(a - b.x, c - b.z) > b.r + 1.6) ?? b.yol[0];
    return { x, z };
  }
  const p = b.parseller[Number(no)];
  return { x: p.x + Math.sin(p.don) * 4.4, z: p.z + Math.cos(p.don) * 4.4 };
}

/**
 * @param durum       { binalar, tarla, genisleme } köyün görünen hâli
 * @param karakter    öğrencinin karakter kodu
 * @param etiketler   [{ anahtar, icerik, ad, dolu }] yapıların üstünde yüzen düğmeler
 * @param odak        rehberin gösterdiği yer (anahtar) ya da null
 * @param altPay      ekranın altını kaplayan pencerenin payı (0-1): bakılan yer onun üstünde kalsın
 * @param aktif       panel açıkken false: çizim tamamen durur
 * @param onSec       (anahtar) => yapıya gelindi
 * @param onAcilamadi (sebep) => "yok" 3B açılamadı · "koptu" ekran kartı bağlantısı koptu · "yavas" cihaz yetişemiyor
 * @param onUzaklik   ({ yakin, uzak }) => yakınlaştırma sınırına gelindi mi
 */
export default function KoySahnesi3D({ ref, durum, karakter, etiketler, odak = null, altPay = 0, aktif = true, onSec, onAcilamadi, onUzaklik }) {
  const kapRef = useRef(null);
  const sahneRef = useRef(null);
  const etiketRef = useRef({});
  const [hazir, setHazir] = useState(false);

  const guncel = useRef({});
  useEffect(() => {
    guncel.current = { durum, karakter, odak, altPay, aktif, onSec, onAcilamadi, onUzaklik, etiketler };
    sahneRef.current?.esitle();
  });

  useImperativeHandle(
    ref,
    () => ({
      yakinlastir: (carpan) => sahneRef.current?.yakinlastir(carpan),
      tumunuGor: () => sahneRef.current?.tumunuGor(),
      dondur: (aci) => sahneRef.current?.dondur(aci),
    }),
    []
  );

  useEffect(() => {
    const kap = kapRef.current;
    const { var: acilir, yazilimGl } = cihazaBak();
    const profil = yazilimGl ? { ...grafikProfili(), ad: "dusuk", golge: false, aa: false, dpr: 1 } : grafikProfili();
    let renderer;
    try {
      if (!acilir) throw new Error("webgl2 yok");
      renderer = new THREE.WebGLRenderer({ antialias: profil.ad !== "dusuk", powerPreference: "high-performance" });
    } catch {
      guncel.current.onAcilamadi?.("yok");
      return;
    }
    const basla = performance.now();
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = profil.golge;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false; // yapılar yerinden oynamaz: gölge yalnız köy değişince hesaplanır
    renderer.shadowMap.needsUpdate = true;
    let pikselOrani = yazilimGl ? 0.75 : Math.min(window.devicePixelRatio || 1, profil.ad === "orta" ? 1.4 : profil.ad === "dusuk" ? 1 : 1.75);
    renderer.setPixelRatio(pikselOrani);
    const tuval = renderer.domElement;
    Object.assign(tuval.style, { width: "100%", height: "100%", display: "block", touchAction: "none" });
    kap.prepend(tuval);

    // ---------- Sahne, ışık ----------
    const sahne = new THREE.Scene();
    sahne.background = new THREE.Color(0xeadfc6);
    sahne.fog = new THREE.FogExp2(0xe9e0cc, 0.004);
    const kamera = new THREE.PerspectiveCamera(40, 1, 0.5, 420);
    const gunes = new THREE.DirectionalLight(0xffdca6, 3.3);
    gunes.position.set(26, 62, 44);
    if (profil.golge) {
      gunes.castShadow = true;
      const boy = profil.ad === "yuksek" ? 3072 : 1536;
      gunes.shadow.mapSize.set(boy, boy);
      Object.assign(gunes.shadow.camera, { left: -66, right: 66, top: 62, bottom: -56, near: 1, far: 190 });
      gunes.shadow.bias = -0.0006;
      gunes.shadow.normalBias = 0.09;
      gunes.shadow.radius = profil.yumusakGolge ? 2 : 1.3;
    }
    sahne.add(gunes, new THREE.HemisphereLight(0xc4dcf4, 0x9c8a5c, profil.golge ? 0.95 : 1.55));

    let koy;
    try {
      koy = koyKur({ sahne, renderer, profil, gunesYon: gunes.position.clone().normalize(), durum: guncel.current.durum });
    } catch (hata) {
      console.error("3B köy kurulamadı", hata);
      renderer.dispose();
      tuval.remove();
      guncel.current.onAcilamadi?.("yok");
      return;
    }
    // Yansıma: gök kubbeden bir kez çekilir (zayıf cihazda yansıma yok)
    let yansima = null;
    if (profil.ad !== "dusuk") {
      const p = new THREE.PMREMGenerator(renderer);
      const s = new THREE.Scene();
      s.add(new THREE.Mesh(koy.kubbe.geometry, koy.kubbe.material));
      const zemin = new THREE.Mesh(new THREE.CircleGeometry(150, 16).rotateX(-Math.PI / 2).translate(0, -2, 0), new THREE.MeshBasicMaterial({ color: 0x9a8a5c }));
      s.add(zemin);
      yansima = p.fromScene(s, 0.03, 0.1, 400);
      sahne.environment = yansima.texture;
      sahne.environmentIntensity = 0.55;
      zemin.geometry.dispose();
      zemin.material.dispose();
      p.dispose();
    }

    // ---------- Öğrencinin karakteri ----------
    const hafif = profil.ad === "dusuk";
    let ben = null;
    let benKod = null;
    const karakteriKur = () => {
      const kod = KARAKTER_GORUNUMU[guncel.current.karakter] ? guncel.current.karakter : "ahmet";
      if (kod === benKod) return;
      if (ben) {
        sahne.remove(ben.mesh);
        ben.birak();
      }
      benKod = kod;
      ben = insanKur(KARAKTER_GORUNUMU[kod], hafif);
      sahne.add(ben.mesh);
    };
    karakteriKur();
    const altin = new THREE.MeshBasicMaterial({ color: 0xffc83a, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, fog: false });
    const isaret = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 4).rotateX(Math.PI), altin);
    isaret.renderOrder = 20;
    const halkaMal = new THREE.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, fog: false });
    const halka = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.68, 30).rotateX(-Math.PI / 2), halkaMal);
    halka.renderOrder = 19;
    const hedefHalka = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.5, 26).rotateX(-Math.PI / 2), halkaMal);
    hedefHalka.renderOrder = 19;
    hedefHalka.visible = false;
    sahne.add(isaret, halka, hedefHalka);

    const oyuncu = { x: 0.9, z: 6.4, y: 0, don: Math.PI, yol: null, hiz: 4.4, siddet: 0, faz: 0, varilacak: null, zaman: 0 };

    // ---------- Kamera ----------
    const kam = { x: 0, z: -2, y: 0, yaw: 0, uz: 48, hx: 0, hz: -2, hyaw: 0, huz: 48, ekEgim: 0, hEkEgim: 0, kalk: 0, hKalk: 0, takip: false, pay: 0 };
    let en = 1;
    let boy = 1;
    let enUzak = 120;
    const sinirla = () => {
      kam.huz = clamp(kam.huz, EN_YAKIN, enUzak);
      kam.hx = clamp(kam.hx, -52, 46);
      kam.hz = clamp(kam.hz, -46, 50);
    };
    const boyutla = () => {
      en = Math.max(200, kap.clientWidth);
      boy = Math.max(200, kap.clientHeight);
      const oran = en / boy;
      kamera.aspect = oran;
      kamera.fov = oran < 0.8 ? 50 : 40;
      kamera.updateProjectionMatrix();
      renderer.setSize(en, boy, false);
      // Uzaktan bakışta köyün tamamı sığsın (dik ekranda daha uzağa çekilir)
      const genis = guncel.current.durum?.genisleme?.acik?.length ? (oran < 0.8 ? 1.5 : 1.22) : 1; // açılan mahalleler de sığsın
      enUzak = clamp(96 / (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) * oran), 98, 158) * genis;
      sinirla();
      kirli = true;
    };
    let kirli = true;
    const kamerayiKoy = (dt) => {
      const g = guncel.current;
      if (kam.takip) {
        kam.hx = oyuncu.x;
        kam.hz = oyuncu.z;
      }
      const h = kam.takip ? 7 : 11;
      kam.x = damp(kam.x, kam.hx, h, dt);
      kam.z = damp(kam.z, kam.hz, h, dt);
      kam.uz = damp(kam.uz, kam.huz, 8, dt);
      kam.yaw = damp(kam.yaw, kam.hyaw, 9, dt);
      kam.ekEgim = damp(kam.ekEgim, kam.hEkEgim, 9, dt);
      kam.y = damp(kam.y, kam.takip ? oyuncu.y : Math.max(0, yerY(kam.x, kam.z)) * 0.7, 5, dt);
      // Karakter bir binanın arkasında kaldıysa kamera yukarı kalkar
      if (kam.takip && kam.uz < 40) {
        _isin.origin.set(oyuncu.x, oyuncu.y + 1.2, oyuncu.z);
        const e0 = clamp(egim(kam.uz) + kam.hEkEgim, 0.16, 1.35);
        _isin.direction.set(Math.sin(kam.yaw) * Math.cos(e0), Math.sin(e0), Math.cos(kam.yaw) * Math.cos(e0));
        const kapali = Object.keys(BINA_YERLERI).some((id) => {
          const b = BINA_YERLERI[id];
          return (g.durum.binalar?.[id] ?? 0) > 0 && kutuyaDeger(_isin, b, b.y, b.boy * 0.85, b.yari, b.don) < kam.uz;
        });
        kam.hKalk = kapali ? 0.62 : 0;
      } else kam.hKalk = 0;
      kam.kalk = damp(kam.kalk, kam.hKalk, 3.5, dt);
      const e = clamp(egim(kam.uz) + kam.ekEgim + kam.kalk, 0.16, 1.35);
      const yakin = 1 - smoothstep(kam.uz, EN_YAKIN, 30);
      const c = Math.cos(e) * kam.uz;
      _v.set(kam.x, kam.y + 0.4 + yakin * 1.1, kam.z);
      kamera.position.set(_v.x + Math.sin(kam.yaw) * c, _v.y + Math.sin(e) * kam.uz, _v.z + Math.cos(kam.yaw) * c);
      kamera.position.y = Math.max(kamera.position.y, yerY(kamera.position.x, kamera.position.z) + 0.8);
      kamera.lookAt(_v);
      sahne.fog.density = 0.0042 * (46 / Math.max(46, kam.uz)) ** 1.25;
      const pay = Math.min(g.altPay ?? 0, 0.55) * boy;
      kam.pay = Math.abs(pay - kam.pay) < 0.5 ? pay : damp(kam.pay, pay, 7, dt);
      if (kam.pay) kamera.setViewOffset(en, boy, 0, kam.pay / 2, en, boy);
      else if (kamera.view?.enabled) kamera.clearViewOffset();
    };

    // ---------- Yürüme ve binaya gitme ----------
    const yuru = (x, z, kos = false) => {
      oyuncu.yol = yolBul(koy.izgara, oyuncu, { x, z });
      let uz = 0;
      let o = oyuncu;
      for (const n of oyuncu.yol) {
        uz += Math.hypot(n.x - o.x, n.z - o.z);
        o = n;
      }
      oyuncu.hiz = kos ? clamp(uz / (VARIS_MS / 1000), 5.5, 30) : clamp(uz / 5, 4.4, 8);
      if (!oyuncu.yol.length) oyuncu.yol = null;
      return uz;
    };
    const sec = (anahtar) => {
      if (oyuncu.varilacak === anahtar) return var_(); // ikinci dokunuş beklemeden açar
      const v = varisYeri(anahtar);
      oyuncu.varilacak = anahtar;
      oyuncu.zaman = performance.now();
      yuru(v.x, v.z, true);
      hedefHalka.visible = false;
      kam.takip = false;
      const y = yerBul(anahtar);
      kam.hx = (v.x + y.x) / 2;
      kam.hz = (v.z + y.z) / 2;
      kam.huz = clamp(kam.huz, 24, Math.max(30, enUzak * 0.36));
      sinirla();
      baslat();
    };
    const var_ = () => {
      const anahtar = oyuncu.varilacak;
      oyuncu.varilacak = null;
      const v = varisYeri(anahtar);
      const y = yerBul(anahtar);
      // Yol uzunsa kalan kısmı panel açılırken geçer
      if (bosMu(koy.izgara, v.x, v.z)) Object.assign(oyuncu, { x: v.x, z: v.z });
      else {
        const son = oyuncu.yol?.at(-1);
        if (son) Object.assign(oyuncu, { x: son.x, z: son.z });
      }
      oyuncu.yol = null;
      oyuncu.don = Math.atan2(y.x - oyuncu.x, y.z - oyuncu.z);
      guncel.current.onSec?.(anahtar);
    };
    const tuslar = {};
    const oyuncuyuYurut = (dt) => {
      let ileri = 0;
      let yan = 0;
      if (tuslar.KeyW || tuslar.ArrowUp) ileri += 1;
      if (tuslar.KeyS || tuslar.ArrowDown) ileri -= 1;
      if (tuslar.KeyA || tuslar.ArrowLeft) yan -= 1;
      if (tuslar.KeyD || tuslar.ArrowRight) yan += 1;
      if (tuslar.KeyQ) kam.hyaw -= 1.7 * dt;
      if (tuslar.KeyE) kam.hyaw += 1.7 * dt;
      let hiz = 0;
      if (ileri || yan) {
        oyuncu.yol = null;
        oyuncu.varilacak = null;
        hedefHalka.visible = false;
        kam.takip = true;
        const s = Math.sin(kam.yaw);
        const c = Math.cos(kam.yaw);
        const l = Math.hypot(ileri, yan);
        const dx = (-s * ileri + c * yan) / l;
        const dz = (-c * ileri - s * yan) / l;
        hiz = 5.2;
        const nx = oyuncu.x + dx * hiz * dt;
        const nz = oyuncu.z + dz * hiz * dt;
        // Engele çarpınca duvar boyunca kayar
        if (bosMu(koy.izgara, nx, nz)) Object.assign(oyuncu, { x: nx, z: nz });
        else if (bosMu(koy.izgara, nx, oyuncu.z)) oyuncu.x = nx;
        else if (bosMu(koy.izgara, oyuncu.x, nz)) oyuncu.z = nz;
        oyuncu.don = donusYumusat(oyuncu.don, Math.atan2(dx, dz), 12, dt);
      } else if (oyuncu.yol) {
        let kalan = oyuncu.hiz * dt;
        hiz = oyuncu.hiz;
        while (kalan > 0 && oyuncu.yol?.length) {
          const n = oyuncu.yol[0];
          const uz = Math.hypot(n.x - oyuncu.x, n.z - oyuncu.z);
          if (uz > 0.05) oyuncu.don = donusYumusat(oyuncu.don, Math.atan2(n.x - oyuncu.x, n.z - oyuncu.z), 14, dt);
          if (uz <= kalan) {
            Object.assign(oyuncu, { x: n.x, z: n.z });
            oyuncu.yol.shift();
            kalan -= uz;
          } else {
            oyuncu.x += ((n.x - oyuncu.x) / uz) * kalan;
            oyuncu.z += ((n.z - oyuncu.z) / uz) * kalan;
            kalan = 0;
          }
        }
        if (!oyuncu.yol.length) {
          oyuncu.yol = null;
          hedefHalka.visible = false;
        }
      }
      if (oyuncu.varilacak && (!oyuncu.yol || performance.now() - oyuncu.zaman > VARIS_MS)) var_();
      oyuncu.y = damp(oyuncu.y, yerY(oyuncu.x, oyuncu.z), 16, dt);
      oyuncu.siddet = damp(oyuncu.siddet, hiz ? clamp(hiz / 5, 0.8, 1.25) : 0, 12, dt);
      oyuncu.faz += Math.min(hiz, 9) * 2.15 * dt;
      return hiz;
    };

    // ---------- Dokunma ----------
    const isin = new THREE.Raycaster();
    const isinKur = (e) => {
      const r = tuval.getBoundingClientRect();
      _fare.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      isin.setFromCamera(_fare, kamera);
      return isin.ray;
    };
    const dokunulan = (ray) => {
      let enAnahtar = null;
      let enUz = Infinity;
      const dene = (anahtar, b, y0, h, yari, don) => {
        const u = kutuyaDeger(ray, b, y0, h, yari, don);
        if (u < enUz) {
          enUz = u;
          enAnahtar = anahtar;
        }
      };
      for (const { anahtar } of guncel.current.etiketler ?? []) {
        const [tur] = anahtar.split(":");
        const y = yerBul(anahtar);
        if (tur === "bolge") dene(anahtar, y, y.y - 1, 4, [y.r * 0.8, y.r * 0.8], 0);
        else if (tur === "parsel") dene(anahtar, y, y.y, 4, [3.2, 3], y.don);
        else dene(anahtar, y, y.y, y.boy, y.yari, y.don ?? 0);
      }
      return enAnahtar;
    };
    /** Işının araziye değdiği yer (adım adım yaklaşır) */
    const yereDeger = (ray) => {
      let onceki = 0;
      for (let t = 0; t < 320; t += 1.2) {
        ray.at(t, _v);
        if (_v.y <= yerY(_v.x, _v.z)) {
          let a = onceki;
          let b = t;
          for (let i = 0; i < 9; i++) {
            const o = (a + b) / 2;
            ray.at(o, _v);
            if (_v.y <= yerY(_v.x, _v.z)) b = o;
            else a = o;
          }
          return ray.at(b, _v);
        }
        onceki = t;
      }
      return null;
    };
    const parmaklar = new Map();
    const jest = { yol: 0, cift: null, vx: 0, vz: 0, son: 0, tikEngel: 0 };
    const kaydir = (dx, dy) => {
      // Ekrandaki 1 piksel yerde kaç metre: baktığımız uzaklığa göre
      const m = (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) * kam.uz) / boy;
      const s = Math.sin(kam.yaw);
      const c = Math.cos(kam.yaw);
      const ileri = (dy * m) / Math.max(0.45, Math.sin(egim(kam.uz)));
      const yan = -dx * m;
      const ox = c * yan - s * ileri;
      const oz = -s * yan - c * ileri;
      kam.hx += ox;
      kam.hz += oz;
      kam.x += ox * 0.85;
      kam.z += oz * 0.85;
      jest.vx = ox;
      jest.vz = oz;
      kam.takip = false;
      sinirla();
    };
    const ciftOlc = () => {
      const [a, b] = [...parmaklar.values()];
      return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), a: Math.atan2(b.y - a.y, b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    };
    const basildi = (e) => {
      if (!guncel.current.aktif || parmaklar.size >= 2) return;
      parmaklar.set(e.pointerId, { x: e.clientX, y: e.clientY, sag: e.button === 2 || e.button === 1 });
      if (parmaklar.size === 1) Object.assign(jest, { yol: 0, vx: 0, vz: 0 });
      else {
        jest.cift = { ...ciftOlc(), uz: kam.huz, yaw: kam.hyaw };
        jest.yol = 99;
      }
      baslat();
    };
    const kaydi = (e) => {
      const p = parmaklar.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (parmaklar.size === 1) {
        jest.yol += Math.hypot(dx, dy);
        if (jest.yol < 9) return; // titreyen parmak kaydırma sayılmaz; hareket birikir
        if (!p.tutuldu) {
          p.tutuldu = true;
          kap.setPointerCapture?.(e.pointerId);
        }
        p.x = e.clientX;
        p.y = e.clientY;
        if (p.sag) {
          kam.hyaw -= dx * 0.006;
          kam.hEkEgim = clamp(kam.hEkEgim + dy * 0.004, -0.45, 0.5);
        } else kaydir(dx, dy);
        jest.son = performance.now();
        return;
      }
      p.x = e.clientX;
      p.y = e.clientY;
      const o = ciftOlc();
      const c = jest.cift;
      if (!c) return;
      kam.huz = c.uz * (c.d / o.d);
      let fark = o.a - c.a;
      if (fark > Math.PI) fark -= Math.PI * 2;
      if (fark < -Math.PI) fark += Math.PI * 2;
      // Küçük bilek oynaması köyü döndürmesin
      kam.hyaw = c.yaw + (Math.abs(fark) > 0.14 ? fark - Math.sign(fark) * 0.14 : 0);
      sinirla();
    };
    const birakildi = (e) => {
      const p = parmaklar.get(e.pointerId);
      if (!p) return;
      parmaklar.delete(e.pointerId);
      if (jest.cift) {
        jest.tikEngel = performance.now() + 350;
        if (parmaklar.size < 2) jest.cift = null;
        jest.yol = 99;
        return;
      }
      if (jest.yol >= 9) {
        jest.tikEngel = performance.now() + 250;
        // Parmak hızla kalktıysa biraz daha kayar
        if (!p.sag && performance.now() - jest.son < 70) {
          kam.hx += jest.vx * 5;
          kam.hz += jest.vz * 5;
          sinirla();
        }
        return;
      }
      if (e.type === "pointercancel" || p.sag || e.target !== tuval) return;
      const ray = isinKur(e);
      const anahtar = dokunulan(ray);
      if (anahtar) return sec(anahtar);
      const yer = yereDeger(ray);
      if (!yer || yer.x < DUNYA.x0 || yer.x > DUNYA.x1 || yer.z < DUNYA.z0 || yer.z > DUNYA.z1) return;
      oyuncu.varilacak = null;
      const { x, z } = yer;
      yuru(x, z);
      const son = oyuncu.yol?.at(-1);
      if (!son) return;
      hedefHalka.position.set(son.x, yerY(son.x, son.z) + 0.08, son.z);
      hedefHalka.visible = true;
      kam.takip = true;
    };
    const tikSuz = (e) => {
      if (performance.now() < jest.tikEngel) {
        e.stopPropagation();
        e.preventDefault();
      }
    };
    const tekerlek = (e) => {
      if (!guncel.current.aktif) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      kam.huz *= Math.exp(dy * (e.ctrlKey ? 0.01 : 0.0013));
      sinirla();
      baslat();
    };
    const tusBas = (e) => {
      if (!guncel.current.aktif || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target?.closest?.("input, textarea, select, [contenteditable=true]")) return;
      if (TUSLAR.includes(e.code)) {
        tuslar[e.code] = true;
        baslat();
      }
    };
    const tusBirak = (e) => (tuslar[e.code] = false);
    const tuslariBirak = () => Object.keys(tuslar).forEach((k) => (tuslar[k] = false));
    const menuYok = (e) => e.preventDefault();
    kap.addEventListener("pointerdown", basildi);
    kap.addEventListener("pointermove", kaydi);
    kap.addEventListener("pointerup", birakildi);
    kap.addEventListener("pointercancel", birakildi);
    kap.addEventListener("click", tikSuz, true);
    kap.addEventListener("wheel", tekerlek, { passive: false });
    kap.addEventListener("contextmenu", menuYok);
    window.addEventListener("keydown", tusBas);
    window.addEventListener("keyup", tusBirak);
    window.addEventListener("blur", tuslariBirak);

    // ---------- Oyun durumu ----------
    let sonOdak = null;
    let sonAcik = guncel.current.durum.genisleme?.acik?.length ?? 0;
    const esitle = () => {
      const g = guncel.current;
      karakteriKur();
      if (koy.esitle(g.durum)) renderer.shadowMap.needsUpdate = true;
      const acikSayisi = g.durum.genisleme?.acik?.length ?? 0;
      if (acikSayisi !== sonAcik) {
        sonAcik = acikSayisi;
        boyutla();
      }
      if (g.odak !== sonOdak) {
        sonOdak = g.odak;
        if (g.odak) {
          const y = yerBul(g.odak);
          kam.takip = false;
          kam.hx = y.x;
          kam.hz = y.z + 1;
          kam.huz = clamp(kam.huz, 24, Math.max(46, enUzak * 0.5));
          sinirla();
        }
      }
      if (g.aktif) baslat();
      else tuslariBirak();
    };
    sahneRef.current = {
      esitle,
      sec,
      yakinlastir(c) {
        kam.huz /= c;
        sinirla();
        baslat();
      },
      dondur(a) {
        kam.hyaw += a;
        baslat();
      },
      tumunuGor() {
        const uzakta = kam.huz > enUzak * 0.9;
        kam.hEkEgim = 0;
        if (uzakta) {
          // İkinci basışta öğrencinin karakterine döner
          kam.takip = true;
          kam.huz = 18;
        } else {
          kam.takip = false;
          kam.hx = -2;
          kam.hz = -5;
          kam.hyaw = Math.round(kam.hyaw / (Math.PI * 2)) * Math.PI * 2;
          kam.huz = enUzak;
        }
        baslat();
      },
    };

    // ---------- Isim levhaları ----------
    let sonKamera = "";
    let sonUzak = null;
    let sonSinir = "";
    const etiketleriKoy = () => {
      const p = kamera.position;
      const imza = `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)},${kam.yaw.toFixed(3)},${en},${boy},${kam.pay.toFixed(0)}`;
      if (imza === sonKamera && !kirli) return;
      sonKamera = imza;
      kirli = false;
      const uzak = kam.uz > enUzak * 0.62 ? "2" : kam.uz > enUzak * 0.42 ? "1" : "0";
      if (uzak !== sonUzak) {
        sonUzak = uzak;
        kap.dataset.uzak = uzak;
      }
      const olcek = clamp(1.12 - kam.uz / (enUzak * 1.9), 0.6, 1);
      for (const { anahtar, bos } of guncel.current.etiketler ?? []) {
        const el = etiketRef.current[anahtar];
        if (!el) continue;
        const y = yerBul(anahtar);
        const ust = bos ? y.bosUst ?? (y.y ?? 0) + 2.7 : y.ust;
        _v.set(y.x, ust, y.z).project(kamera);
        const px = (_v.x * 0.5 + 0.5) * en;
        const py = (-_v.y * 0.5 + 0.5) * boy;
        const g = _v.z < 1 && px > -60 && px < en + 60 && py > 20 && py < boy + 60;
        el.style.visibility = g ? "visible" : "hidden";
        if (!g) continue;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%) scale(${olcek.toFixed(3)})`;
        el.style.zIndex = String(Math.round(1000 - _v.z * 900));
      }
      const sinir = kam.huz <= EN_YAKIN + 0.5 ? "yakin" : kam.huz >= enUzak - 0.5 ? "uzak" : "";
      if (sinir !== sonSinir) {
        sonSinir = sinir;
        guncel.current.onUzaklik?.({ yakin: sinir === "yakin", uzak: sinir === "uzak" });
      }
    };

    // ---------- Hız emniyeti ----------
    // Köyde netlik, 60 kareden önemlidir: çözünürlük ancak saniyede ~30 karenin altına inince düşer
    const hedefKareMs = Math.max(24, 1000 / profil.fps);
    const enAzOran = profil.ad === "yuksek" ? 0.75 : 0.65;
    let kareSayisi = 0;
    let kareToplam = 0;
    let yavas = 0;
    const hiziDenetle = (dt) => {
      if (!acildi || dt > 0.6) return;
      kareToplam += dt * 1000;
      if (++kareSayisi < 70) return;
      const ortalama = kareToplam / kareSayisi;
      kareSayisi = kareToplam = 0;
      if (ortalama < hedefKareMs * 1.4) return void (yavas = 0);
      if (pikselOrani > enAzOran) {
        // Tek seferde yeterince iner: her değişiklik ekran kartını bekletir, sık sık yapılmaz
        pikselOrani = Math.max(enAzOran, pikselOrani * clamp(Math.sqrt(hedefKareMs / ortalama), 0.62, 0.85));
        renderer.setPixelRatio(pikselOrani);
        boyutla();
      } else if (ortalama > 115 && ++yavas >= 3) guncel.current.onAcilamadi?.("yavas");
    };

    // ---------- Çizim döngüsü ----------
    const olcer = zamanOlcerKur();
    const zamanlayici = kareZamanlayiciOlustur(renderer.getContext(), yazilimGl);
    let bitti = false;
    let calisiyor = false;
    let acildi = false;
    let acilisMs = 0;
    let sonKare = 0;
    const baslat = () => {
      if (calisiyor || bitti || !derlendi) return;
      calisiyor = true;
      sonKare = 0;
      zamanlayici.sonraki(kareCiz);
    };
    // Ekran kartı geride kaldıysa yeni kare verilmez: birikirse dokunuş gecikir, boyut değişince ekran donar
    const gl = renderer.getContext();
    const isler = [];
    const kartMesgul = () => {
      while (isler.length && gl.getSyncParameter(isler[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(isler.shift());
      return isler.length >= 2;
    };
    function kareCiz() {
      if (bitti) return;
      if (kartMesgul() && performance.now() - sonKare < 1000) return zamanlayici.sonraki(kareCiz);
      const dt = olcer.guncelle();
      const t = olcer.gecen();
      const simdi = performance.now();
      if (sonKare) hiziDenetle((simdi - sonKare) / 1000);
      sonKare = simdi;
      const hiz = oyuncuyuYurut(dt);
      kamerayiKoy(dt);
      ben.mesh.position.set(oyuncu.x, oyuncu.y, oyuncu.z);
      ben.mesh.rotation.y = oyuncu.don;
      ben.yuru.set(oyuncu.faz, oyuncu.siddet, 0, t);
      const uzak = smoothstep(kam.uz, 15, 30);
      isaret.visible = uzak > 0.01;
      const buyuk = 1 + kam.uz / 60;
      isaret.position.set(oyuncu.x, oyuncu.y + 2.35 + buyuk * 0.3 + Math.sin(t * 3.4) * 0.12, oyuncu.z);
      isaret.rotation.y = t * 1.6;
      isaret.scale.setScalar(buyuk);
      altin.opacity = 0.95 * uzak;
      halka.position.set(oyuncu.x, oyuncu.y + 0.07, oyuncu.z);
      halka.scale.setScalar(0.92 + kam.uz / 110 + Math.sin(t * 3.4) * 0.03);
      halka.visible = uzak > 0.3;
      if (hedefHalka.visible) hedefHalka.scale.setScalar((0.95 + Math.sin(t * 6) * 0.14) * (1 + kam.uz / 120));
      koy.guncelle(t, dt, oyuncu);
      renderer.render(sahne, kamera);
      isler.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0));
      gl.flush();
      etiketleriKoy();
      if (!acildi && (koy.hazirMi() || simdi - basla > 6000)) {
        acildi = true;
        acilisMs = simdi - basla;
        // Dokular indi: gölgeyi tazele, perdeyi aç
        renderer.shadowMap.needsUpdate = true;
        setHazir(true);
      }
      // Ekran açıkken (panel) köy durur; kamera yerine oturunca çizim biter
      if (!guncel.current.aktif && acildi && !hiz) {
        calisiyor = false;
        return;
      }
      zamanlayici.sonraki(kareCiz);
    }

    // Bütün malzeme çeşitleri perde kapalıyken derlenir (henüz köyde olmayanlar için yer altında birer örnek durur)
    const ornekGeo = new THREE.PlaneGeometry(0.01, 0.01);
    ornekGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(12).fill(1), 3));
    const ornekler = new THREE.Group();
    for (const [ad, m] of Object.entries(koy.M)) {
      if (!m?.isMaterial || ["yaprak", "ot", "cicek"].includes(ad)) continue;
      const n = new THREE.Mesh(ornekGeo, m);
      n.frustumCulled = false;
      n.castShadow = n.receiveShadow = !m.transparent;
      ornekler.add(n);
    }
    ornekler.position.y = -20;
    sahne.add(ornekler);
    let derlendi = false;
    let boyutGozcu = null;
    boyutla();
    kamerayiKoy(0.001);
    const kurmaMs = performance.now() - basla;
    const derlemeBitti = () => {
      if (bitti || derlendi) return;
      derlendi = true;
      renderer.render(sahne, kamera);
      sahne.remove(ornekler);
      esitle();
      baslat();
    };
    renderer.compileAsync(sahne, kamera).then(derlemeBitti, derlemeBitti);
    const derlemeEmniyeti = window.setTimeout(derlemeBitti, 9000);
    boyutGozcu = new ResizeObserver(() => {
      boyutla();
      if (derlendi && !calisiyor) {
        kamerayiKoy(0.001);
        renderer.render(sahne, kamera);
        etiketleriKoy();
      }
    });
    boyutGozcu.observe(kap);

    const baglamKoptu = (e) => {
      e.preventDefault();
      if (bitti) return;
      zamanlayici.iptal();
      guncel.current.onAcilamadi?.("koptu");
    };
    tuval.addEventListener("webglcontextlost", baglamKoptu);

    if (process.env.NODE_ENV !== "production") {
      window.__koy3B = {
        THREE, renderer, sahne, kamera, kam, oyuncu, koy, profil, sec, yuru, kurmaMs,
        get acilisMs() { return Math.round(acilisMs); },
        get hazir() { return acildi && koy.hazirMi(); },
        get pikselOrani() { return pikselOrani; },
        get calisiyor() { return calisiyor; },
        get enUzak() { return enUzak; },
        durdur() { zamanlayici.iptal(); },
        /** Bütün insanları havada bir sıraya dizer (görüntü denemesi için) */
        vitrin(liste = [...Object.values(KARAKTER_GORUNUMU), ...KOYLULER]) {
          return liste.map((g, i) => {
            const k = insanKur(g, hafif);
            const satir = i < 10 ? 0 : 1;
            k.mesh.position.set(((i % 10) - 4.5) * 1.15, 30 + (satir ? -0.2 : 1.9), 8 - satir * 0.0);
            sahne.add(k.mesh);
            return k.mesh.geometry.index.count / 3;
          });
        },
      };
    }

    return () => {
      bitti = true;
      clearTimeout(derlemeEmniyeti);
      zamanlayici.iptal();
      sahneRef.current = null;
      if (process.env.NODE_ENV !== "production") delete window.__koy3B;
      tuval.removeEventListener("webglcontextlost", baglamKoptu);
      kap.removeEventListener("pointerdown", basildi);
      kap.removeEventListener("pointermove", kaydi);
      kap.removeEventListener("pointerup", birakildi);
      kap.removeEventListener("pointercancel", birakildi);
      kap.removeEventListener("click", tikSuz, true);
      kap.removeEventListener("wheel", tekerlek);
      kap.removeEventListener("contextmenu", menuYok);
      window.removeEventListener("keydown", tusBas);
      window.removeEventListener("keyup", tusBirak);
      window.removeEventListener("blur", tuslariBirak);
      boyutGozcu?.disconnect();
      olcer.birak();
      ben?.birak();
      koy.birak();
      ornekGeo.dispose();
      yansima?.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
      tuval.remove();
    };
  }, []);

  return (
    <div ref={kapRef} data-uzak="0" className="koy3b absolute inset-0 cursor-grab touch-none overflow-hidden bg-stone-900 select-none active:cursor-grabbing">
      {/* Yapıların üstünde yüzen düğmeler */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {etiketler.map(({ anahtar, icerik, ad }) => (
          <button
            key={anahtar}
            type="button"
            aria-label={ad}
            data-yer={anahtar}
            ref={(el) => {
              etiketRef.current[anahtar] = el;
              return () => delete etiketRef.current[anahtar];
            }}
            onClick={() => sahneRef.current?.sec(anahtar)}
            style={{ left: 0, top: 0, visibility: "hidden", transformOrigin: "50% 100%" }}
            className="group pointer-events-auto absolute flex flex-col items-center"
          >
            {icerik}
          </button>
        ))}
      </div>
      {/* Köy kurulurken perde */}
      <div
        className={`pointer-events-none absolute inset-0 z-[1100] grid place-items-center bg-stone-950 text-amber-100 transition-opacity duration-700 ${hazir ? "opacity-0" : "opacity-100"}`}
        style={{ backgroundImage: "var(--orgu)" }}
        aria-hidden={hazir}
      >
        <div className="flex flex-col items-center gap-4">
          <span className="block h-14 w-14 animate-spin" style={{ background: "var(--yildiz) center / contain no-repeat", animationDuration: "3s" }} aria-hidden="true" />
          <p className="font-display text-xl font-bold">Köyün hazırlanıyor…</p>
        </div>
      </div>
    </div>
  );
}
