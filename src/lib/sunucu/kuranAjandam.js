import "server-only";
import { cookies } from "next/headers";
import { db } from "./db";
import { ortamOku } from "./eposta";
import { httpsBaglantisiMi } from "./oturum";

// =============================================================
// KUR'AN AJANDAM BAĞLANTISI
// Kayıt ve şifre yenileme Kur'an Ajandam üzerinden yapılır:
//  1) /api/ka/basla  → öğrenci Kur'an Ajandam'daki izin sayfasına gider
//  2) Kur'an Ajandam izin verilince tek kullanımlık bir kodla /api/ka/donus'e geri yollar
//  3) Seyrüsefer sunucusu kodu gizli anahtarla Kur'an Ajandam'a sorar, öğrencinin
//     adını, okulunu, sınıfını ve danışmanını alır (TC no / veli telefonu asla gelmez)
// Gizli değişken: KA_ANAHTAR (Kur'an Ajandam'daki SEYRUSEFER_ANAHTAR ile aynı)
// İsteğe bağlı: KA_URL (varsayılan https://app.kuranajandam.com)
// =============================================================

export const ASFA = "Asfa Eğitim Kurumları";
export const KA_AMACLAR = ["kayit", "sifre", "bagla"];
export const KA_DURUM_CEREZ = "seyrusefer_ka_durum";
export const KA_BEKLEYEN_CEREZ = "seyrusefer_ka";
const BEKLEYEN_MS = 20 * 60 * 1000;

export async function kaAdresi() {
  return ((await ortamOku("KA_URL")) || "https://app.kuranajandam.com").replace(/\/+$/, "");
}

async function kaIstek(yol, secenekler = {}) {
  const anahtar = await ortamOku("KA_ANAHTAR");
  if (!anahtar) throw new Error("KA_ANAHTAR tanımlı değil");
  const r = await fetch(`${await kaAdresi()}${yol}`, {
    ...secenekler,
    headers: { ...(secenekler.headers ?? {}), Authorization: `Bearer ${anahtar}` },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, durum: r.status, ...j };
}

/** Kur'an Ajandam'ın verdiği tek kullanımlık kodu doğrular; öğrencinin bilgilerini döner (yoksa null) */
export async function kaKodunuDogrula(kod) {
  const s = await kaIstek("/seyrusefer-api/dogrula", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kod }),
  });
  if (!s.ok || !s.ka_id) return null;
  return {
    kaId: String(s.ka_id),
    ad: String(s.ad ?? "").trim().replace(/\s+/g, " ").slice(0, 40),
    rol: s.rol === "danisman" ? "danisman" : "ogrenci",
    okul: String(s.okul ?? ""),
    sinif: String(s.sinif ?? "").trim().slice(0, 20),
    cinsiyet: s.cinsiyet === "kiz" ? "kiz" : s.cinsiyet === "erkek" ? "erkek" : "",
    danisman: s.danisman?.ka_id ? { kaId: String(s.danisman.ka_id), ad: String(s.danisman.ad ?? "").slice(0, 60) } : null,
  };
}

/** Kur'an Ajandam'daki danışman öğretmenler (10 dk önbellek). Ulaşılamazsa boş liste. */
export async function kaDanismanlari() {
  const o = globalThis.__kaDanismanOnbellek;
  if (o && Date.now() - o.zaman < 10 * 60 * 1000) return o.liste;
  try {
    const s = await kaIstek("/seyrusefer-api/danismanlar");
    if (!s.ok || !Array.isArray(s.danismanlar)) return o?.liste ?? [];
    const liste = s.danismanlar
      .filter((d) => d?.ka_id && d?.ad)
      .map((d) => ({ kaId: String(d.ka_id), ad: String(d.ad).slice(0, 60) }));
    globalThis.__kaDanismanOnbellek = { zaman: Date.now(), liste };
    return liste;
  } catch {
    return o?.liste ?? [];
  }
}

export function rastgeleDeger(bayt = 24) {
  const b = crypto.getRandomValues(new Uint8Array(bayt));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256(metin) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(metin));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** İzin akışının kısa ömürlü çerezleri (Kur'an Ajandam'dan dönüşte gönderilsin diye SameSite=Lax) */
export async function kaCerezYaz(ad, deger, saniye) {
  const guvenli = await httpsBaglantisiMi();
  (await cookies()).set(ad, deger, { httpOnly: true, sameSite: "lax", secure: guvenli, path: "/", maxAge: saniye });
}

/** Kur'an Ajandam'dan gelen bilgiyi kayıt/şifre formu doldurulana kadar saklar */
export async function bekleyenOlustur(veri) {
  const token = rastgeleDeger(32);
  const simdi = Date.now();
  const d = await db();
  await d
    .prepare("INSERT INTO ka_bekleyen (token_hash, veri, bitis, olusturma) VALUES (?, ?, ?, ?)")
    .bind(await sha256(token), JSON.stringify(veri), simdi + BEKLEYEN_MS, simdi)
    .run();
  if (Math.random() < 0.1) await d.prepare("DELETE FROM ka_bekleyen WHERE bitis < ?").bind(simdi).run();
  await kaCerezYaz(KA_BEKLEYEN_CEREZ, token, BEKLEYEN_MS / 1000);
}

/** Çerezdeki bekleyen Kur'an Ajandam kaydı (yoksa/süresi dolduysa null) */
export async function bekleyenOku() {
  const token = (await cookies()).get(KA_BEKLEYEN_CEREZ)?.value;
  if (!token) return null;
  const d = await db();
  const satir = await d
    .prepare("SELECT token_hash, veri FROM ka_bekleyen WHERE token_hash = ? AND bitis > ?")
    .bind(await sha256(token), Date.now())
    .first();
  if (!satir) return null;
  try {
    return { ...JSON.parse(satir.veri), _hash: satir.token_hash };
  } catch {
    return null;
  }
}

export async function bekleyenSil(b) {
  if (b?._hash) {
    const d = await db();
    await d.prepare("DELETE FROM ka_bekleyen WHERE token_hash = ?").bind(b._hash).run();
  }
  await kaCerezYaz(KA_BEKLEYEN_CEREZ, "", 0);
}

/** Okul alanı: "asfa" ya da "diger" + okul adı → kaydedilecek okul adı (geçersizse hata metni) */
export function okulCoz(okulTur, okulAd) {
  if (okulTur === "asfa") return { okul: ASFA };
  if (okulTur !== "diger") return { hata: "Okulunu seç." };
  const ad = String(okulAd ?? "").replace(/\s+/g, " ").trim();
  if (ad.length < 3 || ad.length > 80) return { hata: "Okulunun adını yaz (3-80 karakter)." };
  if (ad.toLocaleLowerCase("tr").includes("asfa")) return { okul: ASFA };
  return { okul: ad };
}

export const sinifDuzelt = (s) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 20);
