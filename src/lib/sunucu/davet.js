import "server-only";

// Katılım kodu üretebilen roller: yönetici, rehber ve danışman öğretmen
export const KOD_URETEBILEN = ["admin", "rehber", "danisman"];
export const kodUretebilirMi = (k) => Boolean(k && KOD_URETEBILEN.includes(k.rol));

// Karışmayan harf ve rakamlar (0/O, 1/I/L yok)
const ALFABE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** SFR-XXXX-XXXX biçiminde rastgele kod */
export function yeniKod() {
  const b = crypto.getRandomValues(new Uint8Array(8));
  const h = [...b].map((x) => ALFABE[x % ALFABE.length]).join("");
  return `SFR-${h.slice(0, 4)}-${h.slice(4)}`;
}

/** Kullanıcının yazdığı kodu düzeltir: büyük harf, boşluksuz, tireler yerinde */
export function kodDuzelt(ham) {
  const s = String(ham ?? "")
    .toLocaleUpperCase("tr")
    .replace(/İ/g, "I")
    .replace(/[^A-Z0-9]/g, "");
  const govde = s.startsWith("SFR") ? s.slice(3) : s;
  return govde.length === 8 ? `SFR-${govde.slice(0, 4)}-${govde.slice(4)}` : null;
}

/** Kod durumu: kullanılabilir mi, değilse neden */
export function kodDurumu(satir, simdi = Date.now()) {
  if (!satir) return "yok";
  if (satir.iptal) return "iptal";
  if (satir.bitis <= simdi) return "suresi-doldu";
  if (satir.kullanilan >= satir.hak) return "doldu";
  return "gecerli";
}

export const KOD_HATALARI = {
  yok: "Bu kod bulunamadı. Harfleri kontrol et.",
  iptal: "Bu kod iptal edilmiş. Öğretmeninden yeni kod iste.",
  "suresi-doldu": "Bu kodun süresi dolmuş. Öğretmeninden yeni kod iste.",
  doldu: "Bu kodun kullanım hakkı dolmuş. Öğretmeninden yeni kod iste.",
};
