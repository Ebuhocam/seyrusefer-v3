import * as THREE from "three";
import { tohumluRastgele, tuvalYap } from "./araclar";

// =============================================================
// Doku ve malzeme kütüphanesi
// - Taş, kiremit, sıva, ahşap… gerçek fotoğraf dokusu (public/assets/dokular, CC0)
// - Çini, kilim, yaprak, sancak… burada çizilir (dosya inmez)
// - Doku inene kadar yerinde ortalama rengi durur: sahne hemen açılır, siyah kare görünmez
// =============================================================

const KOK = "/assets/dokular/";
const ORTALAMA = {
  kaldirim: "#8d867b", kiremit: "#b8693f", siva: "#e0dedb", tas_duvar: "#b39f7c",
  ahsap: "#bfad9f", kabuk: "#a08a74", cimen: "#7d7a4c", kesme_tas: "#cbc5ba",
};

export function dokuKutuphanesi({ kabartma, anizotropi, bitince }) {
  let bekleyen = 0;
  let birakildi = false;
  const hepsi = [];

  const yukle = (dosya, yedekRenk, renkli) => {
    const [c, ctx] = tuvalYap(4, 4);
    ctx.fillStyle = yedekRenk;
    ctx.fillRect(0, 0, 4, 4);
    const t = new THREE.Texture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = anizotropi;
    if (renkli) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    hepsi.push(t);
    bekleyen++;
    const img = new Image();
    img.decoding = "async";
    const tamam = () => {
      bekleyen--;
      if (bekleyen === 0 && !birakildi) bitince?.();
    };
    img.onload = () => {
      if (!birakildi) {
        t.dispose(); // boyut değişiyor: eski yer tutucu bırakılır, gerçek doku yüklenir
        t.image = img;
        t.needsUpdate = true;
      }
      tamam();
    };
    img.onerror = tamam; // İnternet koparsa yedek renkle devam
    img.src = KOK + dosya;
    return t;
  };

  return {
    al(ad, yedekRenk = ORTALAMA[ad], { renkVar = true, kabartmaVar = true } = {}) {
      return {
        map: renkVar ? yukle(`${ad}.webp`, yedekRenk, true) : null,
        normalMap: kabartma && kabartmaVar ? yukle(`${ad}_n.webp`, "#8080ff", false) : null,
      };
    },
    ekle(t) {
      hepsi.push(t);
      return t;
    },
    hazirMi: () => bekleyen === 0,
    birak() {
      birakildi = true;
      for (const t of hepsi) t.dispose();
    },
  };
}

export function tuvalDokusu(c, { tekrar = false, anizotropi = 4 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anizotropi;
  if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function yildizYolu(ctx, x, y, r, uc = 8, ic = 0.765, don = 0) {
  ctx.beginPath();
  for (let i = 0; i < uc * 2; i++) {
    const a = don + (i / (uc * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * ic : r;
    ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

/** Haç-yıldız Selçuklu çinisi (Kubadabad düzeni), tekrar eder */
export function ciniDokusu() {
  const [c, ctx] = tuvalYap(256, 256);
  ctx.fillStyle = "#0f8f96";
  ctx.fillRect(0, 0, 256, 256);
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 180);
  g.addColorStop(0, "rgba(120,220,215,.35)");
  g.addColorStop(1, "rgba(0,50,70,.35)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) {
    yildizYolu(ctx, x, y, 86);
    ctx.fillStyle = "#efe7d3";
    ctx.fill();
    yildizYolu(ctx, x, y, 78);
    ctx.fillStyle = "#15356f";
    ctx.fill();
    yildizYolu(ctx, x, y, 52, 8, 0.6, Math.PI / 8);
    ctx.fillStyle = "#e9dcc0";
    ctx.fill();
    yildizYolu(ctx, x, y, 32, 8, 0.55);
    ctx.fillStyle = "#c8932f";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, 7);
    ctx.fillStyle = "#15356f";
    ctx.fill();
  }
  return tuvalDokusu(c, { tekrar: true });
}

/** Meydanın ortasındaki taş ve çini madalyon */
export function madalyonDokusu() {
  const B = 1024;
  const [c, ctx] = tuvalYap(B, B);
  const r = tohumluRastgele(5);
  const o = B / 2;
  ctx.fillStyle = "#b9a988";
  ctx.fillRect(0, 0, B, B);
  const halka = (d, i, renk) => {
    ctx.beginPath();
    ctx.arc(o, o, d, 0, 7);
    ctx.arc(o, o, i, 0, 7, true);
    ctx.fillStyle = renk;
    ctx.fill();
  };
  halka(512, 452, "#8f7f63");
  halka(446, 436, "#15356f");
  halka(430, 352, "#cbbd9d");
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    yildizYolu(ctx, o + Math.cos(a) * 391, o + Math.sin(a) * 391, 27, 8, 0.6, a);
    ctx.fillStyle = i % 2 ? "#0f8f96" : "#a5432b";
    ctx.fill();
  }
  halka(348, 338, "#c8932f");
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.save();
    ctx.translate(o, o);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(332, 0);
    ctx.lineTo(262, 48);
    ctx.lineTo(196, 0);
    ctx.lineTo(262, -48);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "#e6dabd" : "#0f8f96";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#5c4d38";
    ctx.stroke();
    ctx.restore();
  }
  yildizYolu(ctx, o, o, 246);
  ctx.fillStyle = "#15356f";
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#e6dabd";
  ctx.stroke();
  yildizYolu(ctx, o, o, 186, 8, 0.72, Math.PI / 8);
  ctx.fillStyle = "#e6dabd";
  ctx.fill();
  yildizYolu(ctx, o, o, 140, 8, 0.6);
  ctx.fillStyle = "#0f8f96";
  ctx.fill();
  yildizYolu(ctx, o, o, 78, 8, 0.6, Math.PI / 8);
  ctx.fillStyle = "#c8932f";
  ctx.fill();
  // Yılların aşındırması: çatlak, leke, toz
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = r() < 0.5 ? `rgba(60,48,32,${r() * 0.16})` : `rgba(240,228,200,${r() * 0.16})`;
    const b = 2 + r() * 9;
    ctx.fillRect(r() * B, r() * B, b, b * (0.4 + r()));
  }
  ctx.strokeStyle = "rgba(50,38,26,.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(o + Math.cos(a) * 350, o + Math.sin(a) * 350);
    ctx.lineTo(o + Math.cos(a) * 512, o + Math.sin(a) * 512);
    ctx.stroke();
  }
  return tuvalDokusu(c, { anizotropi: 8 });
}

/** Dokuma kilim: zikzak, göbek ve koçboynuzu motifleri */
export function kilimDokusu(zemin = "#8e1f22", ikinci = "#1d3a63", acik = "#ecdcb8", altin = "#d39a3a") {
  const [c, ctx] = tuvalYap(512, 320);
  ctx.fillStyle = zemin;
  ctx.fillRect(0, 0, 512, 320);
  const bant = (x, w, renk) => {
    ctx.fillStyle = renk;
    ctx.fillRect(x, 0, w, 320);
    ctx.fillRect(512 - x - w, 0, w, 320);
  };
  bant(0, 14, acik);
  bant(20, 40, ikinci);
  bant(66, 8, altin);
  for (let y = 0; y < 320; y += 32) {
    for (const x of [40, 472]) {
      ctx.fillStyle = acik;
      ctx.beginPath();
      ctx.moveTo(x - 16, y + 16);
      ctx.lineTo(x, y + 2);
      ctx.lineTo(x + 16, y + 16);
      ctx.lineTo(x, y + 30);
      ctx.fill();
      ctx.fillStyle = zemin;
      ctx.fillRect(x - 5, y + 11, 10, 10);
    }
  }
  const baklava = (x, y, w, h, renk) => {
    const adim = 8;
    ctx.fillStyle = renk;
    for (let i = 0; i < h; i += adim) {
      const en = w * (1 - Math.abs(i + adim / 2 - h / 2) / (h / 2));
      const e = Math.max(adim, Math.round(en / adim) * adim);
      ctx.fillRect(x - e / 2, y - h / 2 + i, e, adim);
    }
  };
  for (const [x, y] of [[160, 160], [256, 160], [352, 160]]) {
    baklava(x, y, 116, 260, acik);
    baklava(x, y, 98, 220, ikinci);
    baklava(x, y, 70, 160, altin);
    baklava(x, y, 48, 110, zemin);
    baklava(x, y, 22, 48, acik);
  }
  for (let x = 208; x <= 304; x += 96) for (const y of [40, 280]) baklava(x, y, 46, 60, altin);
  // Dokuma izi
  for (let y = 0; y < 320; y += 2) {
    ctx.fillStyle = y % 4 ? "rgba(0,0,0,.10)" : "rgba(255,240,210,.05)";
    ctx.fillRect(0, y, 512, 1);
  }
  return tuvalDokusu(c, { anizotropi: 8 });
}

/** Tezgâh gölgeliği: çizgili bez */
export function cizgiliBezDokusu() {
  const [c, ctx] = tuvalYap(256, 64);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? "#efe3c8" : "#ffffff";
    ctx.fillRect(i * 32, 0, 32, 64);
    if (i % 2 === 0) {
      ctx.fillStyle = "#a8322a";
      ctx.fillRect(i * 32, 0, 32, 64);
    }
  }
  for (let y = 0; y < 64; y += 2) {
    ctx.fillStyle = "rgba(60,40,20,.07)";
    ctx.fillRect(0, y, 256, 1);
  }
  return tuvalDokusu(c, { tekrar: true });
}

export function sancakDokusu(zemin, motif) {
  const [c, ctx] = tuvalYap(256, 384);
  ctx.fillStyle = zemin;
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = motif;
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 228, 356);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(26, 26, 204, 332);
  yildizYolu(ctx, 128, 176, 74);
  ctx.lineWidth = 8;
  ctx.stroke();
  yildizYolu(ctx, 128, 176, 48, 8, 0.6, Math.PI / 8);
  ctx.fillStyle = motif;
  ctx.fill();
  yildizYolu(ctx, 128, 176, 20, 8, 0.6);
  ctx.fillStyle = zemin;
  ctx.fill();
  for (const y of [62, 292, 330]) {
    for (let x = 48; x <= 208; x += 32) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = motif;
      ctx.fillRect(-6, -6, 12, 12);
      ctx.restore();
    }
  }
  return tuvalDokusu(c);
}

function cinarYapragi(ctx, x, y, r, aci, renk, damar) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(aci);
  const uclar = [[-2.35, 0.62], [-1.35, 0.92], [0, 1.05], [1.35, 0.92], [2.35, 0.62]];
  ctx.beginPath();
  ctx.moveTo(0, r * 0.42);
  for (let i = 0; i < uclar.length; i++) {
    const [a, u] = uclar[i];
    ctx.lineTo(Math.sin(a - 0.24) * r * u * 0.72, -Math.cos(a - 0.24) * r * u * 0.72);
    ctx.lineTo(Math.sin(a) * r * u, -Math.cos(a) * r * u);
    ctx.lineTo(Math.sin(a + 0.24) * r * u * 0.72, -Math.cos(a + 0.24) * r * u * 0.72);
    if (i < uclar.length - 1) {
      const o = (a + uclar[i + 1][0]) / 2;
      ctx.lineTo(Math.sin(o) * r * 0.42, -Math.cos(o) * r * 0.42);
    }
  }
  ctx.closePath();
  ctx.fillStyle = renk;
  ctx.fill();
  ctx.strokeStyle = damar;
  ctx.lineWidth = Math.max(1, r * 0.05);
  ctx.beginPath();
  for (const [a, u] of uclar) {
    ctx.moveTo(0, r * 0.35);
    ctx.lineTo(Math.sin(a) * r * u * 0.82, -Math.cos(a) * r * u * 0.82);
  }
  ctx.stroke();
  ctx.restore();
}

/** Bir dal ucu dolusu çınar yaprağı (kenarları şeffaf kart) */
export function yaprakDokusu() {
  const [c, ctx] = tuvalYap(512, 512);
  const r = tohumluRastgele(21);
  const renkler = ["#5d8a33", "#6f9c3c", "#84ad48", "#4c7a2c", "#97b954"];
  ctx.strokeStyle = "#6b5238";
  ctx.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.quadraticCurveTo(256 + Math.cos(a) * 90 + 20, 256 + Math.sin(a) * 90, 256 + Math.cos(a) * 185, 256 + Math.sin(a) * 185);
    ctx.stroke();
  }
  for (let kat = 0; kat < 3; kat++) {
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.28;
      const u = Math.sqrt(r()) * 200;
      const koyu = kat === 0 ? 0.72 : kat === 1 ? 0.9 : 1.06;
      const renk = new THREE.Color(renkler[Math.floor(r() * 5)]).multiplyScalar(koyu);
      cinarYapragi(ctx, 256 + Math.cos(a) * u, 256 + Math.sin(a) * u, 34 + r() * 18, r() * 6.28, `#${renk.getHexString()}`, "rgba(214,226,150,.5)");
    }
  }
  return tuvalDokusu(c);
}

/** Çim ve kır çiçeği kartları */
export function otDokusu(cicekli) {
  const [c, ctx] = tuvalYap(256, 256);
  const r = tohumluRastgele(cicekli ? 9 : 4);
  const yaprak = (x, boy, egim, w, renk) => {
    ctx.fillStyle = renk;
    ctx.beginPath();
    ctx.moveTo(x - w, 256);
    ctx.quadraticCurveTo(x - w * 0.4 + egim * 0.4, 256 - boy * 0.6, x + egim, 256 - boy);
    ctx.quadraticCurveTo(x + w + egim * 0.4, 256 - boy * 0.55, x + w, 256);
    ctx.fill();
  };
  const renkler = ["#5f8a34", "#7ba044", "#93b356", "#4d7a2c", "#b0b765"];
  for (let i = 0; i < (cicekli ? 20 : 34); i++) {
    yaprak(22 + r() * 212, (cicekli ? 60 : 90) + r() * (cicekli ? 90 : 140), (r() - 0.5) * 80, 4 + r() * 4, renkler[Math.floor(r() * 5)]);
  }
  if (cicekli) {
    for (let i = 0; i < 8; i++) {
      const x = 30 + r() * 196;
      const y = 34 + r() * 110;
      ctx.strokeStyle = "#5d8436";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + (r() - 0.5) * 20, 256);
      ctx.quadraticCurveTo(x + 8, y + 70, x, y);
      ctx.stroke();
      if (i % 3 === 2) {
        ctx.fillStyle = "#fbf7ea";
        for (let k = 0; k < 9; k++) {
          const a = (k / 9) * 6.28;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 9, 5, a, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = "#e9b52f";
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, 7);
        ctx.fill();
      } else {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * 6.28;
          ctx.fillStyle = k % 2 ? "#d8301f" : "#ee4a2e";
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * 10, y + Math.sin(a) * 9, 13, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = "#2b1714";
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 7);
        ctx.fill();
      }
    }
  }
  return tuvalDokusu(c);
}

/** Su kabartması: birbirine geçen dalgalar, dikişsiz tekrar eder */
export function suKabartmaDokusu() {
  const B = 128;
  const [c, ctx] = tuvalYap(B, B);
  const veri = ctx.createImageData(B, B);
  const dalga = [[1, 2, 0.4, 1], [3, -1, 1.7, 0.6], [-2, 3, 2.9, 0.5], [4, 3, 0.9, 0.35], [-5, 2, 4.1, 0.28]];
  const T = (Math.PI * 2) / B;
  for (let y = 0; y < B; y++) {
    for (let x = 0; x < B; x++) {
      let dx = 0;
      let dy = 0;
      for (const [a, b, f, g] of dalga) {
        const k = Math.cos((a * x + b * y) * T + f) * g;
        dx += k * a;
        dy += k * b;
      }
      const i = (y * B + x) * 4;
      veri.data[i] = 128 + dx * 9;
      veri.data[i + 1] = 128 + dy * 9;
      veri.data[i + 2] = 235;
      veri.data[i + 3] = 255;
    }
  }
  ctx.putImageData(veri, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Akan su şeridi: boyunca kayan parlak iplikler */
export function suAkisDokusu() {
  const [c, ctx] = tuvalYap(128, 32);
  const r = tohumluRastgele(3);
  ctx.fillStyle = "rgba(205,238,245,.42)";
  ctx.fillRect(0, 0, 128, 32);
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.55})`;
    ctx.fillRect(r() * 128, r() * 32, 14 + r() * 34, 1.5 + r() * 2);
  }
  return tuvalDokusu(c, { tekrar: true });
}

/** Cisimlerin yere oturması için yumuşak temas gölgesi */
export function temasGolgeDokusu() {
  const [c, ctx] = tuvalYap(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(28,18,8,.8)");
  g.addColorStop(0.5, "rgba(28,18,8,.42)");
  g.addColorStop(1, "rgba(28,18,8,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return tuvalDokusu(c);
}

/** Güneş sızan yaprak + rüzgâr. Yalnız InstancedMesh ile kullanılır. */
function ruzgarEkle(mat, { zaman, gunesYon, siddet, gecirgen, koktenSallan, anahtar }) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uZaman = zaman;
    s.uniforms.uGunesYon = { value: gunesYon };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\nuniform float uZaman;\nattribute vec3 aNormal;`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\nobjectNormal = aNormal;`)
      // Işık yönü kartın değil ağacın tamamının yuvarlaklığından gelsin
      .replace("#include <defaultnormal_vertex>", `vec3 transformedNormal = normalMatrix * objectNormal;`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float faz = uZaman * 1.5 + instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.55;
        float pay = ${koktenSallan ? "uv.y * uv.y" : "1.0"};
        transformed.x += (sin(faz) + 0.5 * sin(faz * 2.3 + 1.0)) * ${siddet.toFixed(3)} * pay;
        transformed.y += cos(faz * 1.3) * ${(siddet * 0.4).toFixed(3)} * pay;`
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uGunesYon;`)
      .replace(
        "#include <normal_fragment_begin>",
        `vec3 normal = normalize(vNormal);
        vec3 nonPerturbedNormal = normal;
        float faceDirection = 1.0;`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        vec3 gunesV = normalize((viewMatrix * vec4(uGunesYon, 0.0)).xyz);
        float karsi = pow(max(dot(-normalize(vViewPosition), gunesV), 0.0), 3.0);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.95, 0.55) * (${gecirgen.toFixed(2)} * karsi + 0.05);`
      );
  };
  mat.customProgramCacheKey = () => `meydan-ruzgar-${anahtar}`;
  return mat;
}

/** Zayıf cihazda ucuz ışık modeli (Lambert); diğerlerinde yansımalı gerçekçi malzeme */
export function malzemeYapici(hafif) {
  return ({ map = null, normalMap = null, kabart = 1, roughness = 0.85, metalness = 0, ...diger }) => {
    if (hafif) {
      delete diger.envMapIntensity;
      return new THREE.MeshLambertMaterial({ map, vertexColors: true, ...diger });
    }
    const m = new THREE.MeshStandardMaterial({ map, normalMap, roughness, metalness, vertexColors: true, ...diger });
    if (normalMap) m.normalScale.set(kabart, kabart);
    return m;
  };
}

export function malzemeKutuphanesi({ dokular, profilAd, zaman, gunesYon }) {
  const hafif = profilAd === "dusuk";
  const yap = malzemeYapici(hafif);
  const E = (t) => dokular.ekle(t);
  const yaprakMap = E(yaprakDokusu());
  const otMap = E(otDokusu(false));
  const cicekMap = E(otDokusu(true));
  const suKabartma = E(suKabartmaDokusu());
  const suAkis = E(suAkisDokusu());

  const M = {
    kaldirim: yap({ ...dokular.al("kaldirim"), kabart: 1.1, roughness: 0.78 }),
    kiremit: yap({ ...dokular.al("kiremit"), kabart: 1.1, roughness: 0.95, envMapIntensity: 0.6 }),
    siva: yap({ ...dokular.al("siva"), kabart: 0.7, roughness: 0.92 }),
    tas: yap({ ...dokular.al("tas_duvar"), kabart: 1, roughness: 0.92 }),
    kesmeTas: yap({ ...dokular.al("kesme_tas"), kabart: 0.7, roughness: 0.82 }),
    ahsap: yap({ ...dokular.al("ahsap"), kabart: 0.8, roughness: 0.78 }),
    kabuk: yap({ ...dokular.al("kabuk"), kabart: 1.2, roughness: 0.95 }),
    cimen: yap({ ...dokular.al("cimen"), kabart: 0.8, roughness: 1 }),
    cini: yap({ map: E(ciniDokusu()), roughness: 0.22 }),
    kilim: yap({ map: E(kilimDokusu()), roughness: 0.95 }),
    bez: yap({ map: E(cizgiliBezDokusu()), roughness: 0.9, side: THREE.DoubleSide }),
    madalyon: yap({ map: E(madalyonDokusu()), roughness: 0.55 }),
    duz: yap({ roughness: 0.82 }), // köşe renkli: kumaş, çiçek, meyve, saksı
    kursun: yap({ roughness: 0.48, metalness: 0.55 }),
    pirinc: yap({ roughness: 0.28, metalness: 0.9 }),
    cam: yap({ roughness: 0.18, metalness: 0, emissive: 0xffa040, emissiveIntensity: 0.05, envMapIntensity: 0.7 }),
    fener: yap({ emissive: 0xffa53a, emissiveIntensity: 1.6, roughness: 0.4 }),
    su: hafif
      ? new THREE.MeshLambertMaterial({ color: 0x3f9fa8, transparent: true, opacity: 0.88 })
      : new THREE.MeshStandardMaterial({
          color: 0x2f8f98, normalMap: suKabartma, roughness: 0.06, metalness: 0.15,
          transparent: true, opacity: 0.86, envMapIntensity: 1.8,
        }),
    akis: new THREE.MeshBasicMaterial({ map: suAkis, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.9 }),
    yaprak: ruzgarEkle(yap({ map: yaprakMap, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75, vertexColors: false }), {
      zaman, gunesYon, siddet: 0.045, gecirgen: 0.9, koktenSallan: false, anahtar: `yaprak-${profilAd}`,
    }),
    ot: ruzgarEkle(yap({ map: otMap, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1, vertexColors: false }), {
      zaman, gunesYon, siddet: 0.09, gecirgen: 0.6, koktenSallan: true, anahtar: `ot-${profilAd}`,
    }),
    cicek: ruzgarEkle(yap({ map: cicekMap, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1, vertexColors: false }), {
      zaman, gunesYon, siddet: 0.09, gecirgen: 0.5, koktenSallan: true, anahtar: `ot-${profilAd}`,
    }),
  };
  M.su.userData.golgeAtmaz = true;
  M.akis.userData.golgeAtmaz = true;
  M.hafif = hafif;
  M.suKabartma = suKabartma;
  M.suAkis = suAkis;
  return M;
}
