import { db } from "@/lib/sunucu/db";
import { sifreOzetle } from "@/lib/sunucu/sifre";
import { oturumAc } from "@/lib/sunucu/oturum";
import { durumGetir } from "@/lib/sunucu/oyunDeposu";
import { govde, hata, onizlemeKontrol } from "@/lib/sunucu/api";
import { bekleyenOku, bekleyenSil, okulCoz, sinifDuzelt } from "@/lib/sunucu/kuranAjandam";
import { KARAKTERLER } from "@/lib/oyun/sabitler";

const AD_DESENI = /^[a-z0-9_.]{3,20}$/;
const sifreGecerli = (s) => typeof s === "string" && s.length >= 6 && s.length <= 100;

// Kur'an Ajandam izninden sonra: yeni köy kaydı ya da şifre yenileme
export async function POST(request) {
  const kapali = await onizlemeKontrol();
  if (kapali) return kapali;
  const b = await bekleyenOku();
  if (!b) return hata("Sürenin dolduğu görünüyor. Kur'an Ajandam ile yeniden başla.", 410);
  const g = await govde(request);
  const d = await db();

  if (b.mevcutId) {
    // ŞİFRE YENİLEME: yalnızca bu Kur'an Ajandam hesabına bağlı köyün şifresi
    if (g.islem !== "sifre") return hata("Geçersiz işlem.");
    if (!sifreGecerli(g.sifre)) return hata("Şifre en az 6 karakter olmalı.");
    const k = await d.prepare("SELECT id FROM kullanicilar WHERE id = ? AND ka_id = ?").bind(b.mevcutId, b.kaId).first();
    if (!k) return hata("Hesap bulunamadı. Kur'an Ajandam ile yeniden başla.", 404);
    await d.batch([
      d
        .prepare(
          `UPDATE kullanicilar SET sifre_hash = ?, sinif = COALESCE(NULLIF(?, ''), sinif),
                  danisman_ka_id = COALESCE(?, danisman_ka_id), danisman_ad = COALESCE(?, danisman_ad) WHERE id = ?`
        )
        .bind(await sifreOzetle(g.sifre), sinifDuzelt(b.sinif), b.danisman?.kaId ?? null, b.danisman?.ad ?? null, k.id),
      // Eski şifreyle açık kalmış bütün oturumlar kapanır
      d.prepare("DELETE FROM oturumlar WHERE kullanici_id = ?").bind(k.id),
    ]);
    await bekleyenSil(b);
    await oturumAc(k.id);
    return Response.json({ tamam: true });
  }

  // YENİ KÖY
  if (g.islem !== "kayit") return hata("Geçersiz işlem.");
  const kAdi = String(g.kullaniciAdi ?? "").trim().toLowerCase();
  if (!AD_DESENI.test(kAdi)) return hata("Kullanıcı adı 3-20 karakter olmalı; sadece İngilizce harf, rakam, _ ve . kullanılabilir.");
  if (!sifreGecerli(g.sifre)) return hata("Şifre en az 6 karakter olmalı.");
  if (g.kosulKabul !== true) return hata("Devam etmek için Kullanım Koşulları ve Gizlilik Bildirimi'ni kabul etmelisin.");
  const okul = okulCoz(g.okulTur, g.okulAd);
  if (okul.hata) return hata(okul.hata);
  const cinsiyet = g.cinsiyet === "kiz" ? "kiz" : "erkek";
  const karakter = KARAKTERLER[g.karakter]?.cinsiyet === cinsiyet ? g.karakter : cinsiyet === "kiz" ? "elif" : "ahmet";
  const ad = b.ad.length >= 2 ? b.ad : kAdi;

  if (await d.prepare("SELECT 1 FROM kullanicilar WHERE ka_id = ?").bind(b.kaId).first()) {
    return hata("Bu Kur'an Ajandam hesabıyla zaten bir köy kurulmuş. Giriş yap ya da şifreni yenile.", 409);
  }
  if (await d.prepare("SELECT 1 FROM kullanicilar WHERE kullanici_adi = ?").bind(kAdi).first()) {
    return hata("Bu kullanıcı adı alınmış.", 409);
  }

  const simdi = Date.now();
  let kayit;
  try {
    kayit = await d
      .prepare(
        `INSERT INTO kullanicilar (kullanici_adi, sifre_hash, ad, rol, olusturma, eposta_dogrulandi, kosul_onay,
                                   ka_id, okul, sinif, danisman_ka_id, danisman_ad)
         VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?) RETURNING id`
      )
      .bind(
        kAdi,
        await sifreOzetle(g.sifre),
        ad,
        b.rol === "danisman" ? "danisman" : "ogrenci",
        simdi,
        simdi,
        b.kaId,
        okul.okul,
        sinifDuzelt(g.sinif),
        b.danisman?.kaId ?? null,
        b.danisman?.ad ?? null
      )
      .first();
  } catch {
    // Aynı anda iki kez gönderilirse benzersizlik kuralı yakalar
    return hata("Bu kullanıcı adı ya da Kur'an Ajandam hesabı zaten kullanılıyor.", 409);
  }

  await durumGetir(kayit.id, cinsiyet, karakter);
  await bekleyenSil(b);
  await oturumAc(kayit.id);
  return Response.json({ tamam: true });
}
