// =============================================================
// Kendi Evim — yürüme kuralları (three.js'siz, saf hesap)
// Engeller [x0, z0, x1, z1] dikdörtgenleridir. Dokunulan yere eşyaların çevresinden dolaşarak gidilir.
// =============================================================

export const OYUNCU_YARICAP = 0.2;
const ADIM = 0.14;

const icerde = (x, z, e, r) => x > e[0] - r && x < e[2] + r && z > e[1] - r && z < e[3] + r;

export function bosMu(x, z, engeller, sinir, r = OYUNCU_YARICAP) {
  if (Math.abs(x) > sinir.x - r || Math.abs(z) > sinir.z - r) return false;
  for (const e of engeller) if (icerde(x, z, e, r)) return false;
  return true;
}

/** Oyuncu eşyanın içine girdiyse en yakın kenardan dışarı iter (p yerinde değişir) */
export function engeldenCikar(p, engeller, sinir, r = OYUNCU_YARICAP) {
  for (let tur = 0; tur < 3; tur++) {
    for (const e of engeller) {
      if (!icerde(p.x, p.z, e, r)) continue;
      const itmeler = [
        [e[0] - r - p.x, 0],
        [e[2] + r - p.x, 0],
        [0, e[1] - r - p.z],
        [0, e[3] + r - p.z],
      ].filter(([dx, dz]) => Math.abs(p.x + dx) <= sinir.x - r + 1e-6 && Math.abs(p.z + dz) <= sinir.z - r + 1e-6);
      if (!itmeler.length) continue;
      const [dx, dz] = itmeler.reduce((a, b) => (Math.abs(a[0] + a[1]) <= Math.abs(b[0] + b[1]) ? a : b));
      p.x += dx;
      p.z += dz;
    }
    p.x = Math.min(sinir.x - r, Math.max(-sinir.x + r, p.x));
    p.z = Math.min(sinir.z - r, Math.max(-sinir.z + r, p.z));
  }
  // İki eşya arasındaki dar aralıkta kaldıysa (büyük eşya alınca olabilir) en yakın boş yere çık
  if (!bosMu(p.x, p.z, engeller, sinir, r - 0.01)) {
    for (let u = 0.05; u < 4; u += 0.05) {
      for (let k = 0; k < 16; k++) {
        const x = p.x + Math.cos((k / 8) * Math.PI) * u;
        const z = p.z + Math.sin((k / 8) * Math.PI) * u;
        if (bosMu(x, z, engeller, sinir, r)) return Object.assign(p, { x, z });
      }
    }
  }
  return p;
}

function duzGidilir(a, b, engeller, sinir) {
  const uz = Math.hypot(b.x - a.x, b.z - a.z);
  const n = Math.max(1, Math.ceil(uz / 0.05));
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    // Kenara sürtünmeye izin var: yarıçap payı biraz küçük tutulur
    if (!bosMu(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, engeller, sinir, OYUNCU_YARICAP - 0.02)) return false;
  }
  return true;
}

/** Başlangıçtan hedefe ara noktalar. Hedef eşyanın altındaysa en yakın boş yere gider. */
export function yolBul(bas, hedef, engeller, sinir) {
  const nx = Math.floor((sinir.x * 2) / ADIM) + 1;
  const nz = Math.floor((sinir.z * 2) / ADIM) + 1;
  const kx = (i) => -sinir.x + i * ADIM;
  const kz = (j) => -sinir.z + j * ADIM;
  const bos = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) bos[j * nx + i] = bosMu(kx(i), kz(j), engeller, sinir) ? 1 : 0;
  const yakin = (p) => {
    let en = -1;
    let enUz = Infinity;
    for (let k = 0; k < bos.length; k++) {
      if (!bos[k]) continue;
      const u = Math.hypot(kx(k % nx) - p.x, kz(Math.floor(k / nx)) - p.z);
      if (u < enUz) {
        enUz = u;
        en = k;
      }
    }
    return en;
  };
  const a = yakin(bas);
  if (a < 0) return [];

  // Başlangıçtan her yere uzaklık (oda küçük: ~1.800 kare)
  const uzaklik = new Float32Array(nx * nz).fill(Infinity);
  const onceki = new Int32Array(nx * nz).fill(-1);
  uzaklik[a] = 0;
  let sira = [a];
  while (sira.length) {
    const yeni = [];
    for (const k of sira) {
      const i = k % nx;
      const j = Math.floor(k / nx);
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const i2 = i + di;
          const j2 = j + dj;
          if (i2 < 0 || j2 < 0 || i2 >= nx || j2 >= nz) continue;
          const k2 = j2 * nx + i2;
          if (!bos[k2] || (di && dj && (!bos[j * nx + i2] || !bos[j2 * nx + i]))) continue;
          const u = uzaklik[k] + (di && dj ? 1.4142 : 1);
          if (u < uzaklik[k2] - 1e-4) {
            uzaklik[k2] = u;
            onceki[k2] = k;
            yeni.push(k2);
          }
        }
      }
    }
    sira = yeni;
  }

  // Hedefe en yakın, ulaşılabilen kare
  let son = a;
  let enIyi = Infinity;
  for (let k = 0; k < bos.length; k++) {
    if (uzaklik[k] === Infinity) continue;
    const u = Math.hypot(kx(k % nx) - hedef.x, kz(Math.floor(k / nx)) - hedef.z);
    if (u < enIyi) {
      enIyi = u;
      son = k;
    }
  }
  const kareler = [];
  for (let k = son; k !== -1; k = onceki[k]) kareler.push({ x: kx(k % nx), z: kz(Math.floor(k / nx)) });
  kareler.reverse();
  // Hedefin kendisi boşsa ve son kareden görünüyorsa tam oraya git
  if (bosMu(hedef.x, hedef.z, engeller, sinir) && duzGidilir(kareler[kareler.length - 1], hedef, engeller, sinir)) kareler.push({ x: hedef.x, z: hedef.z });

  // Gereksiz ara noktaları at
  const yol = [];
  let simdi = bas;
  let i = 0;
  while (i < kareler.length) {
    let j = kareler.length - 1;
    while (j > i && !duzGidilir(simdi, kareler[j], engeller, sinir)) j--;
    yol.push(kareler[j]);
    simdi = kareler[j];
    i = j + 1;
  }
  return yol;
}
