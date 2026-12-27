// =============================================================
// 3B KÖY — YERLEŞİM PLANI (three.js'siz, saf hesap)
// Ölçü metredir. Kuzey -z, güney +z, doğu +x. Meydanın ortası (0, 0).
// Yerler, eski resimli haritadaki yerlerle aynı düzendedir (öğrenci binasını aynı yerde bulsun).
// don: yapının yüzü (0 güneye, +45° güneydoğuya, -45° güneybatıya bakar)
// =============================================================
import { gurultu, yumusakAdim } from "../meydan3d/gurultu";

const D45 = Math.PI / 4;
const K2 = Math.SQRT1_2;

/** Oba'nın taş sekisi: 45° dönük kare, güney köşesi kesik */
export const SEKI = { x: 0, z: -32, yari: 10.5, y: 2.4 };

/** Binalar. yari: tıklanan kutunun yarı ölçüsü, boy: kutu yüksekliği, etiket: isim levhasının yüksekliği */
export const BINA_YERLERI = {
  otag: { x: 0, z: -32, y: SEKI.y, don: -D45, yari: [5.6, 5.6], boy: 7, etiket: 7.6 },
  mektep: { x: -15.5, z: -9.6, y: 0.16, don: D45, yari: [4.3, 4], boy: 6.4, etiket: 7.4 },
  kiraathane: { x: 15.5, z: -9.6, y: 0.16, don: -D45, yari: [4.3, 4], boy: 6, etiket: 7 },
  sosyalmeydan: { x: 0, z: 0, y: 0.02, don: 0, yari: [2.6, 2.6], boy: 3.6, etiket: 4.9 },
  kendi_evim: { x: -13.3, z: 7.2, y: 0.12, don: D45, yari: [3, 2.7], boy: 5, etiket: 6 },
  ev1: { x: 14, z: 7.4, y: 0.12, don: -D45, yari: [3, 2.7], boy: 5, etiket: 6 },
  ev2: { x: -4.6, z: 15.4, y: 0.12, don: D45, yari: [3, 2.7], boy: 5, etiket: 6 },
  ev3: { x: -21.5, z: 14.7, y: 0.12, don: D45, yari: [3, 2.7], boy: 5, etiket: 6 },
  ev4: { x: -11.9, z: 22.7, y: 0.12, don: D45, yari: [3, 2.7], boy: 5, etiket: 6 },
  ev5: { x: 12, z: 22.6, y: 0.12, don: -D45, yari: [3, 2.7], boy: 5, etiket: 6 },
};

/** Sabit noktalar. dur: karakterin gidip durduğu yer */
export const NOKTA_YERLERI = {
  pano: { x: 0, z: -14.2, y: 0, etiket: 3.4, yari: [1.6, 0.7], boy: 3, dur: [0, -11.8] },
  tarla: { x: -34, z: 3, y: 0, etiket: 2.6, yari: [5.2, 7.6], don: -D45, boy: 1.6, dur: [-26.6, 4.9] },
  orman: { x: -28, z: -24, y: 0, etiket: 2.8, yari: [4, 4], boy: 2, dur: [-24.6, -21.6] },
  maden: { x: 29.6, z: 24.4, y: 0, etiket: 4.6, yari: [3.6, 3.6], boy: 4, dur: [26, 26.6] },
  haberci: { x: -5.4, z: 31.6, y: 0, etiket: 3.6, yari: [1.5, 1.5], boy: 3, dur: [-3, 30.4] },
};

/** Tarla: 45° dönük dikdörtgen; üç parsel uzun kenar boyunca dizilir */
export const TARLA = { x: -34, z: 3, don: -D45, en: 9.6, boy: 15 };

/** Dere: kuzeybatı tepelerinden gelir, tarlanın yanından geçip güneybatıya akar */
export const DERE = [[-88, -34], [-60, -21], [-45, -13], [-33, -10.5], [-24.5, -7], [-20.6, -2], [-21.6, 1.6], [-26, 5.9], [-31.5, 11.2], [-37.6, 15.8], [-46, 17.4], [-58, 13.5], [-88, 12]];
export const DERE_YARI = 1.15;
/** Köprüler: [x, z, yön]; yön köprünün üstünden geçilen doğrultu */
export const KOPRULER = [
  { x: -23.9, z: 3.8, don: D45 },
  { x: -35.6, z: 14.3, don: 0.646 },
];

/** Taş döşeli yollar (orta çizgi) ve yarı enleri */
export const TAS_YOLLAR = [
  { ad: "bati", yari: 1.5, n: [[-11.8, -23.6], [-11.3, -20.4], [-8.6, -14.4], [-5.2, -8.6], [-3.4, -5.6]] },
  { ad: "dogu", yari: 1.5, n: [[11.8, -23.6], [11.3, -20.4], [8.6, -14.4], [5.2, -8.6], [3.4, -5.6]] },
  { ad: "gbati", yari: 1.7, n: [[-4.2, 6], [-10, 12], [-16, 18], [-21, 23.2], [-24, 26]] },
  { ad: "gdogu", yari: 1.7, n: [[4.2, 6], [10, 12], [16, 18], [20.5, 22.6]] },
];
/** Toprak yollar: zeminin renginde görünür, engel değildir */
export const TOPRAK_YOLLAR = [
  { yari: 1.7, n: [[1.6, 6.6], [3.5, 12.6], [3.7, 19], [1.2, 25.4], [-2.6, 31], [-6.4, 40], [-11, 52], [-13, 70]] },
  { yari: 1.5, n: [[20.5, 22.6], [24, 25.4], [28, 27.6]] },
  { yari: 1.2, n: [[-11.3, -20.4], [-17, -21.6], [-23, -22.6], [-28, -24]] },
  { yari: 1.1, n: [[-5.4, 1], [-11, 0.6], [-17, 1.6], [-22, 3], [-26.6, 5]] },
  { yari: 1.2, n: [[6, 1], [13, 0.8], [20, -0.4], [24, -2]] },
];

// ---------- KÖY GENİŞLETME ----------
// Her bölge köyün bir yanında; açılana kadar sisle örtülüdür. parsel: vakıf eseri yerleri
export const GENISLEME_YERLERI = {
  guney: {
    x: 14, z: 43, r: 11.5, y: 0, yol: [[1.2, 25.4], [5, 33], [10, 38], [14, 41]],
    parseller: [{ x: 9.4, z: 43.6, don: -0.5 }, { x: 18.8, z: 40.6, don: -0.2 }],
    evler: [{ x: 14.8, z: 50.4, don: -0.15 }, { x: 5.4, z: 50.8, don: 0.35 }, { x: 23, z: 48, don: -0.6 }],
  },
  dogu: {
    x: 38, z: -3, r: 11, y: 1.1, yol: [[24, -2], [29, -3], [34, -3], [38, -3]],
    parseller: [{ x: 37.6, z: -8.6, don: -0.1 }, { x: 38.6, z: 2.6, don: -0.5 }],
    evler: [{ x: 45.4, z: -8, don: -0.7 }, { x: 46, z: 0.4, don: -0.9 }, { x: 31.4, z: -10.6, don: 0.2 }],
  },
  bati: {
    x: -45, z: 30, r: 11.5, y: 0, yol: [[-24, 26], [-32, 28.4], [-39, 29.4], [-45, 29.6]],
    parseller: [{ x: -41, z: 25.2, don: 0.2 }, { x: -48.6, z: 34.6, don: 0.6 }],
    evler: [{ x: -40, z: 37.6, don: 0.5 }, { x: -53, z: 27.4, don: 0.9 }, { x: -48.6, z: 23.4, don: 0.5 }],
  },
  kuzey: {
    x: 36, z: -37, r: 11.5, y: 3.2, yol: [[11.3, -20.4], [18, -21.6], [25, -25.4], [31, -31], [36, -35.6]],
    parseller: [{ x: 31.4, z: -37.6, don: -0.1 }, { x: 40.2, z: -34, don: -0.5 }],
    evler: [{ x: 36.8, z: -44.4, don: -0.2 }, { x: 46, z: -40, don: -0.7 }, { x: 27.6, z: -44.6, don: 0.3 }],
  },
};

// ---------- ÇİZGİ HESAPLARI ----------
/** Noktanın kırık çizgiye uzaklığı (metre) */
export function cizgiUzakligi(x, z, n) {
  let en = Infinity;
  for (let i = 1; i < n.length; i++) {
    const ax = n[i - 1][0];
    const az = n[i - 1][1];
    const dx = n[i][0] - ax;
    const dz = n[i][1] - az;
    let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = x - ax - dx * t;
    const ez = z - az - dz * t;
    const u = ex * ex + ez * ez;
    if (u < en) en = u;
  }
  return Math.sqrt(en);
}

/** 45° dönük (ya da herhangi açılı) dikdörtgenin içindeki yer: [yan, ileri] */
export function yerele(x, z, m, don = 0) {
  const c = Math.cos(don);
  const s = Math.sin(don);
  const dx = x - m.x;
  const dz = z - m.z;
  return [dx * c - dz * s, dx * s + dz * c];
}
export function dunyaya(u, v, m, don = 0) {
  const c = Math.cos(don);
  const s = Math.sin(don);
  return [m.x + u * c + v * s, m.z - u * s + v * c];
}

// ---------- SEKİ VE MERDİVENLER ----------
const SEKI_KESIK = 5.2; // güney köşesinden kesilen pay (köşegen boyunca)
/** Merdivenler: sekinin GB ve GD duvarlarında, dışa doğru iner */
export const MERDIVENLER = [
  { x: SEKI.x - 9.2, z: SEKI.z + 5.6, don: -D45, yari: 1.7, boy: 3.9 },
  { x: SEKI.x + 9.2, z: SEKI.z + 5.6, don: D45, yari: 1.7, boy: 3.9 },
];
export const sekideMi = (x, z, pay = 0) => {
  const [u, v] = yerele(x, z, SEKI, D45);
  return Math.abs(u) < SEKI.yari + pay && Math.abs(v) < SEKI.yari + pay && z - SEKI.z < SEKI.yari * Math.SQRT2 - SEKI_KESIK + pay;
};
/** Merdivenin neresinde: 0 tepe, 1 dip; dışındaysa -1 */
function merdivende(x, z, m, pay = 0) {
  const [u, v] = yerele(x, z, m, m.don);
  if (Math.abs(u) > m.yari + pay || v < -1.4 || v > m.boy) return -1;
  return Math.max(0, v / m.boy);
}

// ---------- ZEMİN YÜKSEKLİĞİ ----------
const BOLGELER = Object.values(GENISLEME_YERLERI);
/** Doğal arazi (seki ve merdiven hariç) */
export function araziY(x, z) {
  const u = Math.hypot(x / 1.12, (z - 2) / 1.08);
  // Köyün içi düzdür: hesaba gerek yok
  if (u < 30 && x < 17 && x > -15) return 0;
  // Çevresinde tepeler
  let y = yumusakAdim(44, 86, u) * (3 + gurultu(x * 0.05 + 3, z * 0.05 + 8) * 15);
  y += (gurultu(x * 0.16 + 40, z * 0.16) - 0.5) * 0.9 * yumusakAdim(30, 46, u);
  // Kuzeydoğu yaylası ve ormanın arkası yüksektir
  const kd = yumusakAdim(17, 30, x) * yumusakAdim(-15, -31, z);
  y = Math.max(y, y * (1 - kd) + 3.2 * kd);
  y += yumusakAdim(-36, -56, x) * yumusakAdim(-14, -34, z) * 3.4;
  // Doğu yamacı hafif yüksek
  y += yumusakAdim(24, 31, x) * yumusakAdim(-17, -11, z) * (1 - yumusakAdim(8, 15, z)) * 1.1 * (1 - yumusakAdim(44, 60, u) * 0.7);
  // Genişleme bölgelerinin tabanı düzdür (tepelerin arasında kalmaz)
  for (const b of BOLGELER) {
    const d = Math.hypot(x - b.x, z - b.z);
    if (d < b.r + 11) {
      const k = 1 - yumusakAdim(b.r + 0.5, b.r + 11, d);
      y = y * (1 - k) + b.y * k;
    }
  }
  // Dere yatağı
  const dd = cizgiUzakligi(x, z, DERE);
  if (dd < DERE_YARI + 3) {
    const k = 1 - yumusakAdim(DERE_YARI * 0.6, DERE_YARI + 1.1, dd);
    y = y * (1 - yumusakAdim(DERE_YARI + 3, DERE_YARI, dd) * 0.85) - k * 0.75;
  }
  return y;
}

/** Karakterin bastığı yükseklik */
export function yerY(x, z) {
  for (const m of MERDIVENLER) {
    const t = merdivende(x, z, m, 0.2);
    if (t >= 0) return SEKI.y * (1 - t);
  }
  if (sekideMi(x, z)) return SEKI.y;
  for (const k of KOPRULER) {
    const [u, v] = yerele(x, z, k, k.don);
    if (Math.abs(u) < 1.15 && Math.abs(v) < 2.5) return 0.28 + 0.26 * Math.cos((v / 2.5) * (Math.PI / 2));
  }
  return Math.max(-0.1, araziY(x, z)) + 0.02;
}

// ---------- YÜRÜME IZGARASI ----------
const HUCRE = 0.8;
const X0 = -60;
const Z0 = -54;
const NX = Math.round(116 / HUCRE);
const NZ = Math.round(112 / HUCRE);
export const DUNYA = { x0: X0, x1: X0 + NX * HUCRE, z0: Z0, z1: Z0 + NZ * HUCRE };

// Hiç değişmeyen engeller (seki duvarı, dere, dik yamaç) bir kez hesaplanır
let sabitIzgara = null;
function sabitEngeller() {
  if (sabitIzgara) return sabitIzgara;
  const y = new Float32Array((NX + 1) * (NZ + 1));
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) y[j * (NX + 1) + i] = araziY(X0 + (i + 0.5) * HUCRE, Z0 + (j + 0.5) * HUCRE);
  const bos = new Uint8Array(NX * NZ);
  for (let j = 0; j < NZ; j++) {
    const z = Z0 + (j + 0.5) * HUCRE;
    for (let i = 0; i < NX; i++) {
      const x = X0 + (i + 0.5) * HUCRE;
      let a = 1;
      if (Math.abs(x) < 18 && z < -14) {
        const merdiven = MERDIVENLER.some((m) => merdivende(x, z, m, -0.35) >= 0);
        if (!merdiven && sekideMi(x, z, 0.5) && !sekideMi(x, z, -0.9)) a = 0;
        // Merdivenin iki yanı duvardır
        if (!merdiven && MERDIVENLER.some((m) => merdivende(x, z, m, 0.7) > 0.06)) a = 0;
      }
      if (a && x < -18 && cizgiUzakligi(x, z, DERE) < DERE_YARI + 0.35) {
        a = KOPRULER.some((k) => {
          const [u, v] = yerele(x, z, k, k.don);
          return Math.abs(u) < 0.95 && Math.abs(v) < 3;
        })
          ? 1
          : 0;
      } else if (a) {
        const k = j * (NX + 1) + i;
        if (Math.abs(y[k] - y[k + 1]) + Math.abs(y[k] - y[k + NX + 1]) > 0.95) a = 0;
      }
      bos[j * NX + i] = a;
    }
  }
  return (sabitIzgara = bos);
}

/**
 * Yürünebilir hücreleri işaretler.
 * @param kutular  [{x, z, don, yari:[a,b]}] yapılar
 * @param daireler [[x, z, r]] ağaç, kaya, kuyu
 * @param kapaliBolgeler henüz açılmamış genişleme bölgeleri (içine girilmez)
 */
export function izgaraKur({ kutular = [], daireler = [], kapaliBolgeler = [] }) {
  const bos = sabitEngeller().slice();
  // Her engel yalnızca kendi çevresindeki hücrelere bakar
  const kapat = (x, z, menzil, icerde) => {
    const i0 = Math.max(0, Math.floor((x - menzil - X0) / HUCRE));
    const i1 = Math.min(NX - 1, Math.ceil((x + menzil - X0) / HUCRE));
    const j0 = Math.max(0, Math.floor((z - menzil - Z0) / HUCRE));
    const j1 = Math.min(NZ - 1, Math.ceil((z + menzil - Z0) / HUCRE));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (icerde(X0 + (i + 0.5) * HUCRE, Z0 + (j + 0.5) * HUCRE)) bos[j * NX + i] = 0;
  };
  const r = 0.42;
  for (const b of kapaliBolgeler) kapat(b.x, b.z, b.r + 1, (x, z) => Math.hypot(x - b.x, z - b.z) < b.r + 1);
  for (const d of daireler) kapat(d[0], d[1], d[2] + r, (x, z) => Math.hypot(x - d[0], z - d[1]) < d[2] + r);
  for (const k of kutular) {
    kapat(k.x, k.z, k.yari[0] + k.yari[1] + 1, (x, z) => {
      const [u, v] = yerele(x, z, k, k.don ?? 0);
      return Math.abs(u) < k.yari[0] + r && Math.abs(v) < k.yari[1] + r;
    });
  }
  return bos;
}

const hucre = (x, z) => [Math.min(NX - 1, Math.max(0, Math.floor((x - X0) / HUCRE))), Math.min(NZ - 1, Math.max(0, Math.floor((z - Z0) / HUCRE)))];
const orta = (i, j) => ({ x: X0 + (i + 0.5) * HUCRE, z: Z0 + (j + 0.5) * HUCRE });

function enYakinBos(bos, x, z) {
  const [ci, cj] = hucre(x, z);
  if (bos[cj * NX + ci]) return cj * NX + ci;
  for (let r = 1; r < 40; r++) {
    let en = -1;
    let enUz = Infinity;
    for (let dj = -r; dj <= r; dj++) {
      for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const i = ci + di;
        const j = cj + dj;
        if (i < 0 || j < 0 || i >= NX || j >= NZ || !bos[j * NX + i]) continue;
        const o = orta(i, j);
        const u = Math.hypot(o.x - x, o.z - z);
        if (u < enUz) {
          enUz = u;
          en = j * NX + i;
        }
      }
    }
    if (en >= 0) return en;
  }
  return -1;
}

function gorusVar(bos, a, b) {
  const uz = Math.hypot(b.x - a.x, b.z - a.z);
  const n = Math.max(1, Math.ceil(uz / (HUCRE * 0.45)));
  for (let k = 1; k < n; k++) {
    const [i, j] = hucre(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n);
    if (!bos[j * NX + i]) return false;
  }
  return true;
}

export const bosMu = (bos, x, z) => {
  const [i, j] = hucre(x, z);
  return bos[j * NX + i] === 1;
};

/** A*: başlangıçtan hedefe kısa yol; hedefe varılamıyorsa en yakın boş yere gider. [] = gidilemez */
export function yolBul(bos, bas, hedef) {
  const a = enYakinBos(bos, bas.x, bas.z);
  const b = enYakinBos(bos, hedef.x, hedef.z);
  if (a < 0 || b < 0) return [];
  const g = new Float32Array(NX * NZ).fill(Infinity);
  const onceki = new Int32Array(NX * NZ).fill(-1);
  const kapali = new Uint8Array(NX * NZ);
  const bi = b % NX;
  const bj = (b / NX) | 0;
  const h = (k) => {
    const dx = Math.abs((k % NX) - bi);
    const dz = Math.abs(((k / NX) | 0) - bj);
    return Math.max(dx, dz) + 0.414 * Math.min(dx, dz);
  };
  // İkili yığın
  const yigin = [a];
  const f = new Float32Array(NX * NZ);
  g[a] = 0;
  f[a] = h(a);
  let enIyi = a;
  let enIyiH = h(a);
  while (yigin.length) {
    const k = yigin[0];
    const son = yigin.pop();
    if (yigin.length) {
      yigin[0] = son;
      let i = 0;
      for (;;) {
        let e = i;
        const l = 2 * i + 1;
        if (l < yigin.length && f[yigin[l]] < f[yigin[e]]) e = l;
        if (l + 1 < yigin.length && f[yigin[l + 1]] < f[yigin[e]]) e = l + 1;
        if (e === i) break;
        [yigin[i], yigin[e]] = [yigin[e], yigin[i]];
        i = e;
      }
    }
    if (kapali[k]) continue;
    kapali[k] = 1;
    const hk = h(k);
    if (hk < enIyiH) {
      enIyiH = hk;
      enIyi = k;
    }
    if (k === b) break;
    const i = k % NX;
    const j = (k / NX) | 0;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di;
        const nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ) continue;
        const n = nj * NX + ni;
        if (!bos[n] || kapali[n]) continue;
        if (di && dj && (!bos[j * NX + ni] || !bos[nj * NX + i])) continue; // köşeden kesme yok
        const yeni = g[k] + (di && dj ? 1.414 : 1);
        if (yeni >= g[n]) continue;
        g[n] = yeni;
        f[n] = yeni + h(n);
        onceki[n] = k;
        yigin.push(n);
        let c = yigin.length - 1;
        while (c > 0) {
          const p = (c - 1) >> 1;
          if (f[yigin[p]] <= f[yigin[c]]) break;
          [yigin[p], yigin[c]] = [yigin[c], yigin[p]];
          c = p;
        }
      }
    }
  }
  const ham = [];
  for (let k = kapali[b] ? b : enIyi; k >= 0; k = onceki[k]) ham.push(orta(k % NX, (k / NX) | 0));
  ham.reverse();
  if (kapali[b] && bosMu(bos, hedef.x, hedef.z)) ham[ham.length - 1] = { x: hedef.x, z: hedef.z };
  // Köşeleri düzleştir: görüş varsa aradaki noktalar atılır
  const yol = [];
  let i = 0;
  let su = { x: bas.x, z: bas.z };
  while (i < ham.length) {
    let e = i;
    for (let j = Math.min(ham.length - 1, i + 46); j > i; j--) {
      if (gorusVar(bos, su, ham[j])) {
        e = j;
        break;
      }
    }
    yol.push(ham[e]);
    su = ham[e];
    i = e + 1;
  }
  return yol;
}

/** Binanın kapısının önü: karakter tıklanan binaya buradan gelir */
export function kapiOnu(id) {
  const b = BINA_YERLERI[id];
  if (id === "sosyalmeydan") return { x: 0, z: 4.6 };
  const ileri = b.yari[1] + (id === "otag" ? 1.8 : 1.7);
  return { x: b.x + Math.sin(b.don) * ileri, z: b.z + Math.cos(b.don) * ileri };
}
export { D45, K2 };
