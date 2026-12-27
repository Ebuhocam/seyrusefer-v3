import * as THREE from "three";
import { gurultu, tohumluRastgele, tuvalYap } from "../meydan3d/araclar";
import { ciniDokusu, kilimDokusu, malzemeYapici, otDokusu, temasGolgeDokusu, tuvalDokusu, yildizYolu } from "../meydan3d/malzemeler";

// =============================================================
// Kendi Evim — oda malzemeleri
// - Halı, basma, sedef, manzara burada çizilir; ahşap, sıva ve taş gerçek fotoğraf dokusudur.
// - Eşyaya özel dokular ilk kullanıldığında çizilir (almayan öğrencinin cihazı uğraşmaz).
// =============================================================

const onaltilik = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/**
 * El dokuması halı: önce düğüm düğüm (küçük) çizilir, sonra büyütülür; ilmekler böylece gerçekten görünür.
 * renkBul(x, y, kenar) → palet sırası; x ve y halının merkezine uzaklık (düğüm), kenar en yakın kenara uzaklık.
 */
function dugumluHali(en, boy, palet, renkBul, tohum) {
  const [k, kc] = tuvalYap(en, boy);
  const veri = kc.createImageData(en, boy);
  const r = tohumluRastgele(tohum);
  const renkler = palet.map(onaltilik);
  for (let y = 0; y < boy; y++) {
    // Abraş: el boyaması ipte satır satır hafif ton farkı
    const abras = 0.93 + gurultu(tohum * 7, y * 0.09) * 0.14;
    for (let x = 0; x < en; x++) {
      const dx = Math.abs(x + 0.5 - en / 2);
      const dy = Math.abs(y + 0.5 - boy / 2);
      const c = renkler[renkBul(dx, dy, Math.min(en / 2 - dx, boy / 2 - dy))];
      const t = abras * (0.9 + r() * 0.18);
      const i = (y * en + x) * 4;
      veri.data[i] = c[0] * t;
      veri.data[i + 1] = c[1] * t;
      veri.data[i + 2] = c[2] * t;
      veri.data[i + 3] = 255;
    }
  }
  kc.putImageData(veri, 0, 0);
  const o = 4;
  const [c, ctx] = tuvalYap(en * o, boy * o);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(k, 0, 0, en * o, boy * o);
  ctx.fillStyle = "rgba(20,8,4,.16)";
  for (let y = 0; y < boy; y++) ctx.fillRect(0, y * o + o - 1, en * o, 1);
  ctx.fillStyle = "rgba(255,240,215,.05)";
  for (let x = 0; x < en; x++) ctx.fillRect(x * o, 0, 1, boy * o);
  return tuvalDokusu(c, { anizotropi: 8 });
}

const yildizUzakligi = (x, y) => Math.min(Math.max(Math.abs(x), Math.abs(y)), (Math.abs(x) + Math.abs(y)) * 0.707);

/** Selçuklu yıldızları: lacivert zemin, sekiz köşeli yıldız dizileri, kûfî havalı bordür */
function selcukluHalisi() {
  // 0 lacivert 1 krem 2 kırmızı 3 altın 4 turkuaz 5 koyu
  return dugumluHali(256, 176, ["#1c3b6e", "#e8dab4", "#a5312a", "#d09a35", "#2f8a8c", "#122544"], (x, y, e) => {
    if (e < 2) return 5;
    if (e < 4) return 1;
    if (e < 6) return 2;
    if (e < 23) {
      const boyunca = Math.abs(((e === 88 - y ? x : y) + 9) % 18) - 9;
      const d = yildizUzakligi(boyunca, e - 14.5);
      if (d < 2) return 3;
      if (d < 5) return 2;
      if (d < 7) return 1;
      return e > 20 || e < 8 ? 1 : 2;
    }
    if (e < 25) return 5;
    if (e < 27) return 3;
    const h = 34;
    const cx = ((x + h / 2) % h) - h / 2;
    const cy = ((y + h / 2) % h) - h / 2;
    const d = yildizUzakligi(cx, cy);
    if (d < 2.4) return 1;
    if (d < 5) return 2;
    if (d < 7.4) return 3;
    if (d < 11) return 4;
    if (d < 13) return 1;
    // Yıldızların arasındaki baklavalar
    const b = Math.abs(Math.abs(cx) - h / 2) + Math.abs(Math.abs(cy) - h / 2);
    if (b < 2.4) return 1;
    if (b < 5) return 2;
    if (b < 6.4) return 1;
    return 0;
  }, 11);
}

/** Uşak madalyonu: kırmızı zemin, dilimli yeşil göbek, köşe madalyonları, serpme çiçek */
function usakHalisi() {
  // 0 kırmızı 1 yeşil 2 krem 3 altın 4 lacivert 5 koyu kırmızı
  return dugumluHali(256, 176, ["#7f1d23", "#1f5a50", "#ecdcb6", "#cf9b3b", "#20365f", "#551016"], (x, y, e) => {
    if (e < 2) return 4;
    if (e < 4) return 3;
    if (e < 24) {
      const u = e === 88 - y ? x : y;
      const s = Math.sin(u * 0.35) * 5;
      const g = Math.abs(e - 13.5 - s);
      if (g < 1.2) return 3;
      const cic = Math.hypot(((u + 9) % 18) - 9, e - 13.5 + (Math.floor((u + 9) / 18) % 2 ? 5 : -5));
      if (cic < 1.6) return 3;
      if (cic < 3.6) return 2;
      return e < 6 || e > 21 ? 2 : 1;
    }
    if (e < 26) return 3;
    const lob = (px, py, a, b) => {
      const t = Math.atan2(py / b, px / a);
      return Math.hypot(px / a, py / b) / (1 + 0.07 * Math.cos(t * 12));
    };
    const m = lob(x, y, 66, 47);
    const kose = lob(102 - x, 62 - y, 44, 34);
    const d = Math.min(m, kose);
    if (d < 1) {
      if (d > 0.93) return 3;
      if (d > 0.86) return 2;
      const ic = Math.hypot(((x + 7) % 14) - 7, ((y + 7) % 14) - 7);
      if (d < 0.2) return d < 0.09 ? 0 : 2;
      if (d < 0.27) return 3;
      if (d > 0.52 && d < 0.58) return 3;
      return ic < 1.7 ? 2 : ic < 3 ? 0 : 1;
    }
    // Madalyonun iki ucundaki salbekler
    const salbek = Math.abs(x - 74) + y * 1.6;
    if (salbek < 7) return salbek < 3.4 ? 2 : 3;
    const c = Math.hypot(((x + 6) % 13) - 6.5, ((y + 6) % 13) - 6.5);
    if (c < 1.2) return 3;
    if (c < 2.6) return (Math.floor((x + 6) / 13) + Math.floor((y + 6) / 13)) % 2 ? 2 : 1;
    return 0;
  }, 23);
}

/** Kireç badana: neredeyse beyaz, fırça izi ve çok hafif dalga */
function badanaDokusu() {
  const [c, ctx] = tuvalYap(256, 256);
  const r = tohumluRastgele(19);
  ctx.fillStyle = "#fbf9f5";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = r() * 256;
    const y = r() * 256;
    const a = (r() - 0.5) * 1.4;
    ctx.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.1 + r() * 0.2})` : `rgba(196,186,170,${0.03 + r() * 0.07})`;
    ctx.lineWidth = 3 + r() * 9;
    for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) {
      ctx.beginPath();
      ctx.moveTo(x + ox, y + oy);
      ctx.lineTo(x + ox + Math.cos(a) * 46, y + oy + Math.sin(a) * 46);
      ctx.stroke();
    }
  }
  return tuvalDokusu(c, { tekrar: true, anizotropi: 8 });
}

/** Hasır: birbirinin altından üstünden geçen saz demetleri */
function hasirDokusu() {
  const [c, ctx] = tuvalYap(256, 256);
  const r = tohumluRastgele(8);
  ctx.fillStyle = "#7d6233";
  ctx.fillRect(0, 0, 256, 256);
  const h = 32;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const yatay = (x + y) % 2 === 0;
      for (let i = 0; i < 5; i++) {
        const t = 0.82 + r() * 0.3;
        ctx.fillStyle = `rgb(${212 * t},${180 * t},${118 * t})`;
        if (yatay) ctx.fillRect(x * h + 1, y * h + 2 + i * 6, h - 2, 5);
        else ctx.fillRect(x * h + 2 + i * 6, y * h + 1, 5, h - 2);
      }
      const g = yatay ? ctx.createLinearGradient(x * h, 0, x * h + h, 0) : ctx.createLinearGradient(0, y * h, 0, y * h + h);
      g.addColorStop(0, "rgba(50,30,8,.42)");
      g.addColorStop(0.3, "rgba(50,30,8,0)");
      g.addColorStop(0.7, "rgba(50,30,8,0)");
      g.addColorStop(1, "rgba(50,30,8,.42)");
      ctx.fillStyle = g;
      ctx.fillRect(x * h, y * h, h, h);
    }
  }
  return tuvalDokusu(c, { tekrar: true, anizotropi: 8 });
}

/** Basma kumaş: krem üstüne serpme gül dalları */
function basmaDokusu() {
  const [c, ctx] = tuvalYap(256, 256);
  ctx.fillStyle = "#faf0e2";
  ctx.fillRect(0, 0, 256, 256);
  const cicek = (x, y, b, renk, don) => {
    for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) {
      ctx.save();
      ctx.translate(x + ox, y + oy);
      ctx.rotate(don);
      ctx.strokeStyle = "#6d8f4e";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(b * 0.9, b * 0.9, b * 0.4, b * 2.1);
      ctx.stroke();
      ctx.fillStyle = "#7fa35a";
      for (const [lx, ly, a] of [[b * 0.95, b * 1.1, 0.6], [b * 0.05, b * 1.5, -0.9]]) {
        ctx.beginPath();
        ctx.ellipse(lx, ly, b * 0.52, b * 0.22, a, 0, 7);
        ctx.fill();
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283;
        ctx.fillStyle = renk;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * b * 0.5, Math.sin(a) * b * 0.5, b * 0.42, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = "#f2c14e";
      ctx.beginPath();
      ctx.arc(0, 0, b * 0.3, 0, 7);
      ctx.fill();
      ctx.restore();
    }
  };
  cicek(56, 48, 20, "#c8455c", 0.2);
  cicek(184, 104, 17, "#d8707f", 1.9);
  cicek(84, 172, 18, "#4f7fae", -0.8);
  cicek(210, 214, 20, "#c8455c", 2.8);
  return tuvalDokusu(c, { tekrar: true });
}

/** Sedef kakma: ceviz üstünde sedef yıldızlar ve ince filetolar */
function sedefDokusu() {
  const [c, ctx] = tuvalYap(256, 256);
  const r = tohumluRastgele(6);
  ctx.fillStyle = "#3d2316";
  ctx.fillRect(0, 0, 256, 256);
  const sedef = (alfa = 1) => {
    const t = r();
    return t < 0.4 ? `rgba(240,244,242,${alfa})` : t < 0.7 ? `rgba(214,232,232,${alfa})` : `rgba(246,228,226,${alfa})`;
  };
  for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) {
    yildizYolu(ctx, x, y, 78, 8, 0.765);
    ctx.lineWidth = 5;
    ctx.strokeStyle = sedef();
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      ctx.save();
      ctx.translate(x + Math.cos(a) * 42, y + Math.sin(a) * 42);
      ctx.rotate(a);
      ctx.fillStyle = sedef();
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(-18, 0);
      ctx.lineTo(0, -9);
      ctx.fill();
      ctx.restore();
    }
    yildizYolu(ctx, x, y, 19, 8, 0.6);
    ctx.fillStyle = "#f3f6f2";
    ctx.fill();
  }
  for (const [x, y] of [[128, 0], [0, 128], [128, 256], [256, 128]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#c08a3a";
    ctx.fillRect(-13, -13, 26, 26);
    ctx.fillStyle = sedef();
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
  return tuvalDokusu(c, { tekrar: true });
}

/** Mozaik cam kandil: kurşun çerçeveli renkli camlar (ışığı içinden gelir) */
function mozaikDokusu(renkler) {
  const [c, ctx] = tuvalYap(256, 128);
  const r = tohumluRastgele(renkler.length * 13 + renkler[0].charCodeAt(2));
  ctx.fillStyle = "#3a2410";
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 16; x++) {
      const kx = x * 16 + (y % 2 ? 8 : 0) + 8;
      ctx.save();
      ctx.translate(kx, y * 26 + 12);
      ctx.fillStyle = renkler[Math.floor(r() * renkler.length)];
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 13);
      ctx.lineTo(-7, 0);
      ctx.fill();
      ctx.fillStyle = "#ffe9b0";
      ctx.fillRect(6, -2, 4, 4);
      ctx.restore();
    }
  }
  return tuvalDokusu(c, { tekrar: true });
}

/** Kalem işi kuşak: duvarın üstünde dolanan lale ve rumi dizisi */
function kalemIsiDokusu() {
  const [c, ctx] = tuvalYap(256, 128);
  ctx.fillStyle = "#f3ead2";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#1f5a6e";
  ctx.fillRect(0, 0, 256, 9);
  ctx.fillRect(0, 119, 256, 9);
  ctx.fillStyle = "#c8932f";
  ctx.fillRect(0, 13, 256, 4);
  ctx.fillRect(0, 111, 256, 4);
  ctx.strokeStyle = "#2f7a62";
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = -8; x <= 264; x += 4) ctx[x === -8 ? "moveTo" : "lineTo"](x, 64 + Math.sin((x / 256) * Math.PI * 4) * 20);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const x = 32 + i * 64;
    const yon = i % 2 ? 1 : -1;
    ctx.save();
    ctx.translate(x, 64 - yon * 6);
    ctx.scale(1, yon);
    ctx.fillStyle = i % 2 ? "#a5432b" : "#1f5a6e";
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.bezierCurveTo(-24, 24, -17, -2, -14, -14);
    ctx.lineTo(-5, 3);
    ctx.lineTo(0, -18);
    ctx.lineTo(5, 3);
    ctx.lineTo(14, -14);
    ctx.bezierCurveTo(17, -2, 24, 24, 0, 32);
    ctx.fill();
    ctx.fillStyle = "#c8932f";
    ctx.beginPath();
    ctx.ellipse(0, 13, 4, 9, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  return tuvalDokusu(c, { tekrar: true, anizotropi: 8 });
}

/** Duvar panosu: vazodan çıkan hayat ağacı, lale ve karanfiller */
function ciniPanoDokusu() {
  const [c, ctx] = tuvalYap(768, 512);
  ctx.fillStyle = "#f4efe0";
  ctx.fillRect(0, 0, 768, 512);
  ctx.fillStyle = "#15356f";
  ctx.fillRect(0, 0, 768, 58);
  ctx.fillRect(0, 454, 768, 58);
  ctx.fillRect(0, 0, 58, 512);
  ctx.fillRect(710, 0, 58, 512);
  for (let x = 29; x < 768; x += 47.3) for (const y of [29, 483]) {
    yildizYolu(ctx, x, y, 18, 8, 0.6);
    ctx.fillStyle = "#16a0a2";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 7);
    ctx.fillStyle = "#f4efe0";
    ctx.fill();
  }
  for (let y = 74; y < 450; y += 45.4) for (const x of [29, 739]) {
    yildizYolu(ctx, x, y, 18, 8, 0.6);
    ctx.fillStyle = "#16a0a2";
    ctx.fill();
  }
  const dal = (x0, y0, cx, cy, x1, y1) => {
    ctx.strokeStyle = "#1f6a55";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    for (const t of [0.35, 0.6, 0.82]) {
      const px = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const py = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      const a = Math.atan2(y1 - y0, x1 - x0);
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#2b8a6c";
        ctx.beginPath();
        ctx.ellipse(px + Math.cos(a + s * 0.9) * 16, py + Math.sin(a + s * 0.9) * 16, 17, 6, a + s * 0.9, 0, 7);
        ctx.fill();
      }
    }
  };
  const lale = (x, y, a, renk) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = renk;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.bezierCurveTo(-34, 12, -22, -26, -20, -46);
    ctx.lineTo(-7, -18);
    ctx.lineTo(0, -54);
    ctx.lineTo(7, -18);
    ctx.lineTo(20, -46);
    ctx.bezierCurveTo(22, -26, 34, 12, 0, 20);
    ctx.fill();
    ctx.restore();
  };
  const karanfil = (x, y, renk) => {
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + (i / 8) * Math.PI;
      ctx.fillStyle = renk;
      ctx.beginPath();
      ctx.moveTo(x, y + 10);
      ctx.lineTo(x + Math.cos(a - 0.16) * 40, y + Math.sin(a - 0.16) * 40);
      ctx.lineTo(x + Math.cos(a) * 31, y + Math.sin(a) * 31);
      ctx.lineTo(x + Math.cos(a + 0.16) * 40, y + Math.sin(a + 0.16) * 40);
      ctx.fill();
    }
    ctx.fillStyle = "#1f6a55";
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 11, 15, 0, 0, 7);
    ctx.fill();
  };
  dal(384, 370, 384, 220, 384, 150);
  for (const s of [-1, 1]) {
    dal(384, 366, 384 + s * 40, 230, 384 + s * 140, 172);
    dal(384, 372, 384 + s * 120, 330, 384 + s * 218, 250);
    dal(384, 378, 384 + s * 130, 400, 384 + s * 262, 366);
  }
  lale(384, 150, 0, "#b8322a");
  for (const s of [-1, 1]) {
    lale(384 + s * 146, 166, s * 0.5, "#15459a");
    karanfil(384 + s * 226, 244, "#b8322a");
    lale(384 + s * 270, 362, s * 1.1, "#16a0a2");
  }
  ctx.fillStyle = "#15459a";
  ctx.beginPath();
  ctx.moveTo(350, 350);
  ctx.bezierCurveTo(352, 372, 318, 384, 322, 416);
  ctx.bezierCurveTo(326, 440, 356, 440, 360, 448);
  ctx.lineTo(408, 448);
  ctx.bezierCurveTo(412, 440, 442, 440, 446, 416);
  ctx.bezierCurveTo(450, 384, 416, 372, 418, 350);
  ctx.fill();
  yildizYolu(ctx, 384, 412, 22, 8, 0.6);
  ctx.fillStyle = "#f4efe0";
  ctx.fill();
  // 6 × 4 karo derzi
  ctx.strokeStyle = "rgba(70,60,45,.55)";
  ctx.lineWidth = 2.5;
  for (let x = 128; x < 768; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 128; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }
  return tuvalDokusu(c);
}

/** Pencereden görünen köy: gökyüzü, tepeler, evler, ağaçlar (yarım tur geniş resim) */
function manzaraDokusu() {
  const W = 2048;
  const H = 512;
  const [c, ctx] = tuvalYap(W, H);
  const r = tohumluRastgele(31);
  const gok = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  gok.addColorStop(0, "#7fb4e2");
  gok.addColorStop(1, "#f3ead6");
  ctx.fillStyle = gok;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) {
    const x = r() * W;
    const y = 30 + r() * 120;
    for (let k = 0; k < 6; k++) {
      const b = 18 + r() * 34;
      const px = x + (k - 3) * 26;
      const g = ctx.createRadialGradient(px, y + r() * 14, 0, px, y, b);
      g.addColorStop(0, "rgba(255,252,246,.6)");
      g.addColorStop(1, "rgba(255,252,246,0)");
      ctx.fillStyle = g;
      ctx.fillRect(px - b, y - b, b * 2, b * 2);
    }
  }
  const tepe = (taban, genlik, sik, renk, faz) => {
    ctx.fillStyle = renk;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) ctx.lineTo(x, taban - gurultu(x * sik + faz, faz) * genlik - Math.sin(x * sik * 1.7 + faz) * genlik * 0.25);
    ctx.lineTo(W, H);
    ctx.fill();
  };
  tepe(300, 130, 0.006, "#a9bccb", 3);
  tepe(312, 90, 0.008, "#93ab93", 9);
  tepe(330, 60, 0.01, "#8aa765", 17);
  const agac = (x, y, b) => {
    ctx.fillStyle = "#6b5238";
    ctx.fillRect(x - b * 0.06, y - b * 0.4, b * 0.12, b * 0.4);
    // Yaprak kümeleri: altta koyu, güneş alan sağ üstte açık
    for (let k = 0; k < 60; k++) {
      const a = r() * 6.283;
      const u = Math.sqrt(r());
      const px = Math.cos(a) * u * 0.42;
      const py = Math.sin(a) * u * 0.4;
      const t = 0.7 + k * 0.004 + px * 0.35 - py * 0.45 + r() * 0.16;
      ctx.fillStyle = `rgb(${100 * t},${132 * t},${70 * t})`;
      ctx.beginPath();
      ctx.arc(x + px * b, y - b * 0.72 + py * b, b * (0.05 + r() * 0.07), 0, 7);
      ctx.fill();
    }
  };
  const ev = (x, y, w) => {
    const h = w * 0.62;
    ctx.fillStyle = "#b7a486";
    ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = r() < 0.5 ? "#f7eeda" : "#f0d9b0";
    ctx.fillRect(x, y - h, w, h * 0.6);
    ctx.fillStyle = "#6e4a30";
    for (let k = 0; k < 3; k++) ctx.fillRect(x + w * (0.14 + k * 0.29), y - h * 0.88, w * 0.14, h * 0.34);
    ctx.fillRect(x + w * 0.42, y - h * 0.36, w * 0.17, h * 0.36);
    ctx.fillStyle = "#b35f3a";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.12, y - h);
    ctx.lineTo(x + w * 0.22, y - h * 1.5);
    ctx.lineTo(x + w * 0.78, y - h * 1.5);
    ctx.lineTo(x + w * 1.12, y - h);
    ctx.fill();
  };
  for (let i = 0; i < 26; i++) agac(r() * W, 330 + r() * 14, 46 + r() * 34);
  for (let i = 0; i < 13; i++) ev(40 + i * 156 + r() * 50, 372 + r() * 12, 62 + r() * 26);
  tepe(384, 16, 0.02, "#88a552", 5);
  for (let i = 0; i < 22; i++) agac(r() * W, 398 + r() * 22, 84 + r() * 56);
  tepe(440, 22, 0.014, "#7d9d49", 12);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = ["#e0523c", "#f6d65a", "#ffffff", "#a8c168"][Math.floor(r() * 4)];
    ctx.fillRect(r() * W, 430 + r() * 82, 3, 3);
  }
  return tuvalDokusu(c);
}

/** Pencereden süzülen ışık demeti: pencere önünde belirgin, yere ve kenarlara doğru kaybolur */
function huzmeDokusu() {
  const [c, ctx] = tuvalYap(64, 64);
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, "rgba(255,238,200,.0)");
  g.addColorStop(0.35, "rgba(255,238,200,.35)");
  g.addColorStop(1, "rgba(255,240,205,.95)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  // Alt ve üst kenar yumuşar: dilimler basamak basamak görünmez
  const k = ctx.createLinearGradient(0, 0, 64, 0);
  for (let i = 0; i <= 8; i++) k.addColorStop(i / 8, `rgba(0,0,0,${Math.sin((i / 8) * Math.PI) ** 1.5})`);
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = k;
  ctx.fillRect(0, 0, 64, 64);
  return tuvalDokusu(c);
}

/** Ocaktaki ateş: her karede yeniden hesaplanan küçük alev (yalnız birkaç yüz piksel) */
function alevMalzemesi(zaman) {
  return new THREE.ShaderMaterial({
    uniforms: { uZaman: zaman },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true, // toplanan ışıkta ön/arka sırası fark etmez: iki kez çizilmesin
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uZaman; varying vec2 vUv;
      float karma(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float gurultu(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(karma(i), karma(i+vec2(1,0)), f.x), mix(karma(i+vec2(0,1)), karma(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec2 u = vUv;
        float t = uZaman * 1.7;
        float n = gurultu(vec2(u.x*5.0, u.y*3.2 - t*1.6)) * 0.65 + gurultu(vec2(u.x*11.0 + 4.0, u.y*7.0 - t*2.7)) * 0.35;
        float x = abs(u.x - 0.5 + (n - 0.5) * 0.22 * u.y) * 2.0;
        float dil = 0.72 + 0.28 * gurultu(vec2(u.x*4.0 + 9.0, t*0.8));
        float g = 1.0 - smoothstep(0.0, 1.0, x * (0.85 + u.y * 1.5) + u.y / dil * 0.86 - n * 0.34);
        g *= smoothstep(0.0, 0.07, u.y);
        vec3 renk = mix(vec3(1.0, 0.20, 0.03), vec3(1.0, 0.62, 0.14), smoothstep(0.12, 0.5, g));
        renk = mix(renk, vec3(1.0, 0.93, 0.62), smoothstep(0.5, 0.95, g));
        gl_FragColor = vec4(renk * g * 1.7, g);
        #include <colorspace_fragment>
      }`,
  });
}

/**
 * Odaya sonradan girebilecek malzeme çeşitlerinin küçük örnekleri. Ekran kartı her çeşidi ilk
 * görüşünde derler ve o sırada oyun donar (bilgisayarda 1-3 sn); oda.js bunları açılışta,
 * arka planda derletir. Aşağıya yeni bir ÇEŞİT (yeni ışık/saydamlık/kabartma birleşimi) eklenirse
 * buraya da eklenmeli; renk, doku ve parlaklık farkı yeni çeşit sayılmaz.
 */
export function malzemeCesitleri(profilAd, zaman) {
  const hafif = profilAd === "dusuk";
  const yap = malzemeYapici(hafif);
  const nokta = (r, g, b) => {
    const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1);
    t.needsUpdate = true;
    return t;
  };
  const map = nokta(255, 255, 255);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = hafif ? null : nokta(128, 128, 255);
  const cift = { side: THREE.DoubleSide };
  const basit = (ayar) => new THREE.MeshBasicMaterial({ transparent: true, ...ayar });
  return [
    basit({}), // dokunulan yeri gösteren halka
    yap({}),
    yap({ map }),
    yap(cift),
    yap({ map, ...cift }),
    yap({ transparent: true, opacity: 0.5 }),
    yap({ map, normalMap }),
    yap({ map, alphaTest: 0.4, ...cift }),
    yap({ map, emissive: 0xffffff, emissiveMap: map }),
    basit({ transparent: false, vertexColors: true }),
    basit({ vertexColors: true, blending: THREE.AdditiveBlending }),
    basit({ map, vertexColors: true }),
    basit({ map, vertexColors: true, ...cift, forceSinglePass: true, blending: THREE.AdditiveBlending }),
    basit({ map, vertexColors: true, transparent: false, side: THREE.BackSide }),
    alevMalzemesi(zaman),
  ];
}

export function odaMalzemeleri({ dokular, profilAd, zaman }) {
  const hafif = profilAd === "dusuk";
  const yap = malzemeYapici(hafif);
  const E = (t) => dokular.ekle(t);
  // Sıvanın yalnız kabartması iner; rengi (badana) burada çizilir ki duvar boyası temiz görünsün
  const siva = { ...dokular.al("siva", null, { renkVar: false }), map: E(badanaDokusu()) };
  const cift = { side: THREE.DoubleSide };

  const tarifler = {
    duvar: () => yap({ ...siva, kabart: 0.28, roughness: 0.95 }),
    siva: () => yap({ ...siva, kabart: 0.3, roughness: 0.93 }),
    ahsap: () => yap({ ...dokular.al("ahsap"), kabart: 0.55, roughness: 0.62 }),
    tas: () => yap({ ...dokular.al("kesme_tas"), kabart: 0.7, roughness: 0.85 }),
    duz: () => yap({ roughness: 0.72 }),
    kumas: () => yap({ roughness: 1, envMapIntensity: 0.7 }),
    bez: () => yap({ roughness: 1, envMapIntensity: 0.7, ...cift }),
    kadife: () => yap({ roughness: 0.62, envMapIntensity: 0.55, ...cift }),
    mermer: () => yap({ map: E(mermerDokusu()), roughness: 0.32 }),
    pirinc: () => yap({ roughness: 0.27, metalness: 0.92 }),
    bakir: () => yap({ roughness: 0.34, metalness: 0.88 }),
    demir: () => yap({ roughness: 0.55, metalness: 0.6 }),
    fener: () => yap({ emissive: 0xffb04a, emissiveIntensity: 1.9, roughness: 0.4 }),
    koz: () => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.5, 1.5, 1.5) }),
    cam: () => yap({ roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false }),
    cini: () => yap({ map: E(ciniDokusu()), roughness: 0.2 }),
    kilim: () => yap({ map: E(kilimDokusu()), roughness: 1, ...cift }),
    duvarKilimi: () => yap({ map: E(kilimDokusu("#1d5a63", "#7d2320", "#ecdcb8", "#d39a3a")), roughness: 1, ...cift }),
    selcuklu: () => yap({ map: E(selcukluHalisi()), roughness: 1, ...cift }),
    usak: () => yap({ map: E(usakHalisi()), roughness: 1, ...cift }),
    hasir: () => yap({ map: E(hasirDokusu()), roughness: 0.9, ...cift }),
    basma: () => yap({ map: E(basmaDokusu()), roughness: 1, ...cift }),
    sedef: () => yap({ map: E(sedefDokusu()), roughness: 0.25 }),
    kalemIsi: () => yap({ map: E(kalemIsiDokusu()), roughness: 0.9 }),
    karo: () => yap({ map: E(karoDokusu()), roughness: 0.22 }),
    dantel: () => yap({ map: E(dantelDokusu()), alphaTest: 0.45, roughness: 1, ...cift }),
    ayna: () => yap({ roughness: 0.05, metalness: hafif ? 0 : 1 }),
    su: () => yap({ roughness: 0.04, transparent: true, opacity: 0.78, depthWrite: false }),
    ciniPano: () => yap({ map: E(ciniPanoDokusu()), roughness: 0.18 }),
    levha: () => yap({ map: dokular.al("besmele", "#123a2c", { kabartmaVar: false }).map, roughness: 0.4 }),
    mozaikMavi: () => mozaik(["#1b6fd0", "#19a7c9", "#e8f4ff", "#1747a0"]),
    mozaikKirmizi: () => mozaik(["#d8362b", "#f2a12e", "#ffe08a", "#a81f3a"]),
    mozaikYesil: () => mozaik(["#1f9a62", "#8fc940", "#f7e27a", "#157a7a"]),
    yabanOt: () => yap({ map: E(otDokusu(false)), alphaTest: 0.4, roughness: 1, ...cift }),
    ot: () => yap({ map: E(otDokusu(true)), alphaTest: 0.4, roughness: 1, ...cift }),
    alev: () => alevMalzemesi(zaman),
    golge: () => new THREE.MeshBasicMaterial({ map: E(temasGolgeDokusu()), transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 }),
    huzme: () => new THREE.MeshBasicMaterial({ map: E(huzmeDokusu()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.085, vertexColors: true, forceSinglePass: true, ...cift }),
    leke: () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x5e4a2c, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3 }),
    manzara: () => new THREE.MeshBasicMaterial({ map: E(manzaraDokusu()), side: THREE.BackSide, vertexColors: true, color: new THREE.Color(1.35, 1.35, 1.3) }),
  };
  const mozaik = (renkler) => {
    const map = E(mozaikDokusu(renkler));
    return yap({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 1.25, roughness: 0.25 });
  };

  const hazir = {};
  const M = { hafif, hepsi: () => Object.values(hazir) };
  for (const [ad, tarif] of Object.entries(tarifler)) {
    Object.defineProperty(M, ad, {
      get() {
        if (!hazir[ad]) {
          hazir[ad] = tarif();
          hazir[ad].name = ad;
          if (["golge", "huzme", "leke", "alev", "manzara", "cam", "su"].includes(ad)) hazir[ad].userData.golgeAtmaz = true;
        }
        return hazir[ad];
      },
    });
  }
  return M;
}

/** Kütahya işi duvar karosu: krem zemin, kobalt baklava, ortada yıldız göbek (dört karo) */
function karoDokusu() {
  const [c, ctx] = tuvalYap(256, 256);
  for (let k = 0; k < 4; k++) {
    const x = (k % 2) * 128 + 64;
    const y = Math.floor(k / 2) * 128 + 64;
    ctx.fillStyle = k === 0 || k === 3 ? "#f8f3e6" : "#f4eedd";
    ctx.fillRect(x - 64, y - 64, 128, 128);
    const baklava = (r, renk) => {
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x + r * 0.42, y - r * 0.42, x + r, y);
      ctx.quadraticCurveTo(x + r * 0.42, y + r * 0.42, x, y + r);
      ctx.quadraticCurveTo(x - r * 0.42, y + r * 0.42, x - r, y);
      ctx.quadraticCurveTo(x - r * 0.42, y - r * 0.42, x, y - r);
      ctx.fillStyle = renk;
      ctx.fill();
    };
    baklava(60, "#2a5fa8");
    baklava(51, "#f8f3e6");
    baklava(38, "#2f93a8");
    yildizYolu(ctx, x, y, 19);
    ctx.fillStyle = "#f8f3e6";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, 7);
    ctx.fillStyle = "#c2452f";
    ctx.fill();
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x + sx * 64, y + sy * 64, 21, 0, 7);
      ctx.fillStyle = "#2a5fa8";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + sx * 64, y + sy * 64, 12, 0, 7);
      ctx.fillStyle = "#e9c25c";
      ctx.fill();
    }
  }
  // Derz
  ctx.strokeStyle = "rgba(150,140,120,.85)";
  ctx.lineWidth = 3;
  for (const n of [0, 128, 256]) {
    ctx.beginPath();
    ctx.moveTo(n, 0);
    ctx.lineTo(n, 256);
    ctx.moveTo(0, n);
    ctx.lineTo(256, n);
    ctx.stroke();
  }
  return tuvalDokusu(c, { tekrar: true });
}

/** El işi dantel: beyaz iplik, arası boş (yatak örtüsü, dolap örtüsü) */
function dantelDokusu() {
  const [c, ctx] = tuvalYap(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = "#fffaf0";
  ctx.fillStyle = "#fffaf0";
  for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192]]) {
    ctx.lineWidth = 8;
    for (const r of [56, 34]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, 7);
    ctx.fill();
    ctx.lineWidth = 6;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12);
      ctx.lineTo(x + Math.cos(a) * 58, y + Math.sin(a) * 58);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + Math.cos(a + 0.39) * 45, y + Math.sin(a + 0.39) * 45, 7, 0, 7);
      ctx.fill();
    }
  }
  for (const x of [0, 128, 256]) for (const y of [0, 128, 256]) {
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, 7);
    ctx.fill();
  }
  return tuvalDokusu(c, { tekrar: true });
}

/** Mermer: süt beyazı üstünde ince gri ve altın damarlar */
function mermerDokusu() {
  const [c, ctx] = tuvalYap(512, 512);
  const r = tohumluRastgele(44);
  ctx.fillStyle = "#f3efe7";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 60 + r() * 80);
    g.addColorStop(0, `rgba(${200 + r() * 30},${196 + r() * 26},${190 + r() * 20},.22)`);
    g.addColorStop(1, "rgba(220,215,208,0)");
    ctx.save();
    ctx.translate(r() * 512, r() * 512);
    ctx.scale(1.8, 0.6);
    ctx.fillStyle = g;
    ctx.fillRect(-150, -150, 300, 300);
    ctx.restore();
  }
  for (let i = 0; i < 16; i++) {
    let x = r() * 512;
    let y = r() * 512;
    let a = 0.6 + r() * 0.5;
    ctx.strokeStyle = i % 4 ? `rgba(120,116,112,${0.16 + r() * 0.2})` : "rgba(190,150,80,.35)";
    ctx.lineWidth = 0.8 + r() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 26; k++) {
      a += (r() - 0.5) * 0.7;
      x += Math.cos(a) * 18;
      y += Math.sin(a) * 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return tuvalDokusu(c, { tekrar: true });
}
