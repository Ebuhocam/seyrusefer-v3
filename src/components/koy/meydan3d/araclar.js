import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// =============================================================
// 3B sahne araçları (meydan; ileride ev içi de kullanacak)
// Ana fikir: aynı malzemeyi kullanan yüzlerce parça TEK modelde birleştirilir.
// Ekran kartına giden çizim emri sayısı böylece yüzlerden onlara iner.
// =============================================================

/** Aynı tohumla hep aynı diziyi veren rastgele (sahne her açılışta aynı görünsün) */
export function tohumluRastgele(tohum = 1) {
  let s = tohum >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function karma(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Yumuşak gürültü (0..1): arazi, renk dalgalanması, eğri gövde */
export function gurultu(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = karma(xi, yi) + (karma(xi + 1, yi) - karma(xi, yi)) * u;
  const b = karma(xi, yi + 1) + (karma(xi + 1, yi + 1) - karma(xi, yi + 1)) * u;
  return a + (b - a) * v;
}

export const yumusakAdim = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function tuvalYap(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

/**
 * Kutu izdüşümü: doku her parçada gerçek ölçüyle (metre) oturur, büyük duvarda sünmez.
 * damar=true: dokunun yatay yönü parçanın en uzun kenarını izler (ahşap damarı).
 */
function kutuUV(geo, metre, damar, kayma) {
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  const boy = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z];
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i));
    const ny = Math.abs(n.getY(i));
    const nz = Math.abs(n.getZ(i));
    let e1 = 0;
    let e2 = 1;
    if (ny >= nx && ny >= nz) e2 = 2;
    else if (nx >= nz) e1 = 2;
    if (damar && boy[e2] > boy[e1]) [e1, e2] = [e2, e1];
    uv[i * 2] = p.getComponent(i, e1) / metre + kayma;
    uv[i * 2 + 1] = p.getComponent(i, e2) / metre + kayma * 1.7;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _k = new THREE.Vector3();
const _o = new THREE.Vector3();
const _renk = new THREE.Color();

/** Parçaları malzemeye göre biriktirir, sonunda malzeme başına tek model üretir. */
export class Toplayici {
  constructor() {
    this.kovalar = new Map();
    this.ust = null; // Yapının dünyadaki yeri (Matrix4)
    this.sayac = 0;
  }

  yerles(x, y, z, donusY = 0, olcek = 1) {
    this.ust = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), donusY),
      new THREE.Vector3(olcek, olcek, olcek)
    );
    return this;
  }

  /**
   * @param uv sayı: kutu izdüşümü (kaç metrede bir tekrar) · [u, v]: modelin kendi uv'si çarpılır · yok: aynen
   * @param golge (x, y, z) => 0..1 : köşe ve saçak altı karartması (yapının kendi ölçüsünde)
   */
  ekle(malzeme, geo, { k = [0, 0, 0], d = [0, 0, 0], o = 1, renk = 0xffffff, uv = null, damar = false, golge = null, boya = null, yuzBoya = false } = {}) {
    if (o !== 1) {
      if (typeof o === "number") geo.scale(o, o, o);
      else geo.scale(o[0], o[1], o[2]);
    }
    this.sayac++;
    if (typeof uv === "number") kutuUV(geo, uv, damar, (this.sayac * 0.37) % 1);
    else if (uv) {
      const a = geo.attributes.uv;
      for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * uv[0], a.getY(i) * uv[1]);
    }
    _m.compose(_k.set(...k), _q.setFromEuler(_e.set(...d)), _o.set(1, 1, 1));
    geo.applyMatrix4(_m);

    // yuzBoya: renk köşeden köşeye karışmaz, şeritlerin kenarı keskin kalır
    if (yuzBoya && geo.index) {
      const ham = geo;
      geo = ham.toNonIndexed();
      ham.dispose();
    }
    const p = geo.attributes.position;
    const r = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      if (boya && yuzBoya) {
        const u = i - (i % 3);
        boya(_renk, (p.getX(u) + p.getX(u + 1) + p.getX(u + 2)) / 3, (p.getY(u) + p.getY(u + 1) + p.getY(u + 2)) / 3, (p.getZ(u) + p.getZ(u + 1) + p.getZ(u + 2)) / 3, i);
      } else if (boya) boya(_renk, p.getX(i), p.getY(i), p.getZ(i), i);
      else _renk.set(renk);
      const g = golge ? golge(p.getX(i), p.getY(i), p.getZ(i)) : 1;
      r[i * 3] = _renk.r * g;
      r[i * 3 + 1] = _renk.g * g;
      r[i * 3 + 2] = _renk.b * g;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(r, 3));
    if (this.ust) geo.applyMatrix4(this.ust);

    // Köşeler paylaşılır (indeksli): ekran kartı aynı köşeyi defalarca hesaplamaz
    const son = geo;
    if (!son.index) {
      const sira = new Uint32Array(son.attributes.position.count);
      for (let i = 0; i < sira.length; i++) sira[i] = i;
      son.setIndex(new THREE.BufferAttribute(sira, 1));
    }
    for (const ad of Object.keys(son.attributes)) {
      if (!["position", "normal", "uv", "color"].includes(ad)) son.deleteAttribute(ad);
    }
    son.morphAttributes = {};
    son.clearGroups?.();
    if (!this.kovalar.has(malzeme)) this.kovalar.set(malzeme, []);
    this.kovalar.get(malzeme).push(son);
    return this;
  }

  /** Kutu kısayolu */
  kutu(malzeme, w, h, dp, ayar = {}, bolme = 1) {
    return this.ekle(malzeme, new THREE.BoxGeometry(w, h, dp, 1, bolme, 1), ayar);
  }

  /** İki nokta arasına kare kesitli kiriş */
  kiris(malzeme, a, b, kalin, ayar = {}, en = kalin) {
    const va = new THREE.Vector3(...a);
    const yon = new THREE.Vector3(...b).sub(va);
    const boy = yon.length();
    const geo = new THREE.BoxGeometry(en, boy, kalin);
    if (typeof ayar.uv === "number") {
      kutuUV(geo, ayar.uv, true, (this.sayac * 0.37) % 1);
      ayar = { ...ayar, uv: null };
    }
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), yon.normalize()));
    const orta = va.addScaledVector(yon, boy / 2);
    return this.ekle(malzeme, geo, { ...ayar, k: [orta.x, orta.y, orta.z] });
  }

  /** İki nokta arasına silindir (mahya kiremidi, boru, ip) */
  boru(malzeme, a, b, r, ayar = {}, dilim = 6) {
    const va = new THREE.Vector3(...a);
    const yon = new THREE.Vector3(...b).sub(va);
    const boy = yon.length();
    const geo = new THREE.CylinderGeometry(r, r, boy, dilim, 1);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), yon.normalize()));
    const orta = va.addScaledVector(yon, boy / 2);
    return this.ekle(malzeme, geo, { ...ayar, k: [orta.x, orta.y, orta.z] });
  }

  bitir(hedef, { golgeAt = true, golgeAl = true } = {}) {
    const modeller = [];
    for (const [malzeme, liste] of this.kovalar) {
      const geo = mergeGeometries(liste, false);
      for (const g of liste) g.dispose();
      const m = new THREE.Mesh(geo, malzeme);
      m.castShadow = golgeAt && malzeme.userData.golgeAtmaz !== true;
      m.receiveShadow = golgeAl;
      m.matrixAutoUpdate = false;
      hedef.add(m);
      modeller.push(m);
    }
    this.kovalar.clear();
    return modeller;
  }
}

/** Eğri boyunca kalınlığı değişen, hafif yamru yumru gövde/dal */
export function govdeGeo(noktalar, yaricaplar, { dilim = 10, boyDilim = 10, kokler = 0, tohum = 1, metre = 1.4 } = {}) {
  const egri = new THREE.CatmullRomCurve3(noktalar.map((n) => new THREE.Vector3(...n)));
  const cerceve = egri.computeFrenetFrames(boyDilim, false);
  const uzunluk = egri.getLength();
  const konum = [];
  const uv = [];
  const sira = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= boyDilim; i++) {
    const t = i / boyDilim;
    egri.getPointAt(t, p);
    const ri = t * (yaricaplar.length - 1);
    const r0 = yaricaplar[Math.floor(ri)];
    const r1 = yaricaplar[Math.min(yaricaplar.length - 1, Math.floor(ri) + 1)];
    const r = r0 + (r1 - r0) * (ri % 1);
    for (let j = 0; j <= dilim; j++) {
      const a = (j / dilim) * Math.PI * 2;
      const ja = j % dilim;
      let rr = r * (0.9 + gurultu(ja * 1.7 + tohum * 13, t * uzunluk * 1.2) * 0.22);
      if (kokler) rr *= 1 + Math.exp(-t * uzunluk * 2.1) * (0.32 + 0.62 * Math.max(0, Math.cos(a * kokler + tohum)));
      const ca = Math.cos(a) * rr;
      const sa = Math.sin(a) * rr;
      const N = cerceve.normals[i];
      const B = cerceve.binormals[i];
      konum.push(p.x + N.x * ca + B.x * sa, p.y + N.y * ca + B.y * sa, p.z + N.z * ca + B.z * sa);
      uv.push((j / dilim) * Math.max(1, Math.round((yaricaplar[0] * 6.28) / metre)), (t * uzunluk) / metre);
    }
  }
  const s = dilim + 1;
  for (let i = 0; i < boyDilim; i++) {
    for (let j = 0; j < dilim; j++) {
      const a = i * s + j;
      sira.push(a, a + 1, a + s, a + 1, a + s + 1, a + s);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(sira);
  geo.computeVertexNormals();
  return geo;
}

/** Selçuklu sivri kemer çizgisi: alttan sola, tepeye, sağa */
export function sivriKemer(yol, w, h, taban = 0) {
  const y = w / 2;
  const omuz = Math.max(taban + 0.02, h - w * 0.62);
  yol.moveTo(-y, taban);
  yol.lineTo(-y, omuz);
  yol.quadraticCurveTo(-y, h - w * 0.2, 0, h);
  yol.quadraticCurveTo(y, h - w * 0.2, y, omuz);
  yol.lineTo(y, taban);
  yol.closePath();
  return yol;
}

/** Dört yüzü eğimli kırma çatı; kiremit dizileri her yüzde saçaktan mahyaya akar */
export function kirmaCatiGeo(w, d, h, metre) {
  const x = w / 2;
  const z = d / 2;
  const mx = Math.max(0.01, x - z * 0.92); // mahya yarı boyu
  const A = [-x, 0, z];
  const B = [x, 0, z];
  const C = [x, 0, -z];
  const D = [-x, 0, -z];
  const M1 = [-mx, h, 0];
  const M2 = [mx, h, 0];
  const konum = [];
  const uv = [];
  const yuz = (alt1, alt2, ust) => {
    const a = new THREE.Vector3(...alt1);
    const u = new THREE.Vector3(...alt2).sub(a).normalize();
    const n = u.clone().cross(new THREE.Vector3(...ust[0]).sub(a)).normalize();
    const v = n.clone().cross(u).normalize();
    const noktalar = [alt1, alt2, ...ust];
    const ucgen = noktalar.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
    for (const i of ucgen) {
      const p = new THREE.Vector3(...noktalar[i]);
      konum.push(p.x, p.y, p.z);
      p.sub(a);
      uv.push(p.dot(u) / metre, p.dot(v) / metre);
    }
  };
  yuz(A, B, [M2, M1]);
  yuz(C, D, [M1, M2]);
  yuz(B, C, [M2]);
  yuz(D, A, [M1]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return { geo, kose: { A, B, C, D, M1, M2 } };
}

/** Yatay halka zemin: taş dizileri merkezin çevresinde döner */
export function halkaGeo(r0, r1, aciDilim, rDilim, metre) {
  const orta = (r0 + r1) / 2;
  const tekrar = Math.max(1, Math.round((Math.PI * 2 * orta) / metre));
  const konum = [];
  const uv = [];
  const sira = [];
  for (let i = 0; i <= rDilim; i++) {
    const r = r0 + ((r1 - r0) * i) / rDilim;
    for (let j = 0; j <= aciDilim; j++) {
      const a = (j / aciDilim) * Math.PI * 2;
      konum.push(Math.sin(a) * r, 0, Math.cos(a) * r);
      uv.push((j / aciDilim) * tekrar, r / metre);
    }
  }
  const s = aciDilim + 1;
  for (let i = 0; i < rDilim; i++) {
    for (let j = 0; j < aciDilim; j++) {
      const a = i * s + j;
      sira.push(a, a + s, a + 1, a + 1, a + s, a + s + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(sira);
  geo.computeVertexNormals();
  return geo;
}
