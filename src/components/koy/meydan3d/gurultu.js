// Saf hesap yardımcıları (three.js gerektirmez): hem çizim hem yürüme kuralları kullanır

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

/** a'da 0, b'de 1 (a > b ise tersine): yumuşak geçiş */
export const yumusakAdim = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
