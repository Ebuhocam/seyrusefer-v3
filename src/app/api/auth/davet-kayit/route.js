import { db } from "@/lib/sunucu/db";
import { sifreOzetle } from "@/lib/sunucu/sifre";
import { oturumAc } from "@/lib/sunucu/oturum";
import { durumGetir } from "@/lib/sunucu/oyunDeposu";
import { govde, hata, onizlemeKontrol } from "@/lib/sunucu/api";
import { okulCoz, sinifDuzelt } from "@/lib/sunucu/kuranAjandam";
import { KOD_HATALARI, kodDurumu, kodDuzelt } from "@/lib/sunucu/davet";
import { KARAKTERLER } from "@/lib/oyun/sabitler";

const AD_DESENI = /^[a-z0-9_.]{3,20}$/;

// Kur'an Ajandam hesabı olmayanlar: öğretmenin verdiği katılım koduyla köy kurma
export async function POST(request) {
  const kapali = await onizlemeKontrol();
  if (kapali) return kapali;
  const g = await govde(request);
  const d = await db();
  const simdi = Date.now();

  const kod = kodDuzelt(g.kod);
  if (!kod) return hata(KOD_HATALARI.yok);
  const satir = await d.prepare("SELECT * FROM davet_kodlari WHERE kod = ?").bind(kod).first();
  const durum = kodDurumu(satir, simdi);
  if (durum !== "gecerli") return hata(KOD_HATALARI[durum], 400);
  // Yalnızca kodu denetle (formun ilk adımı)
  if (g.islem === "denetle") return Response.json({ tamam: true, kod, danisman: satir.danisman_ad ?? null });

  const ad = String(g.ad ?? "").replace(/\s+/g, " ").trim();
  if (ad.length < 2 || ad.length > 40) return hata("Adını ve soyadını yaz (2-40 karakter).");
  const kAdi = String(g.kullaniciAdi ?? "").trim().toLowerCase();
  if (!AD_DESENI.test(kAdi)) return hata("Kullanıcı adı 3-20 karakter olmalı; sadece İngilizce harf, rakam, _ ve . kullanılabilir.");
  if (typeof g.sifre !== "string" || g.sifre.length < 6 || g.sifre.length > 100) return hata("Şifre en az 6 karakter olmalı.");
  if (g.kosulKabul !== true) return hata("Devam etmek için Kullanım Koşulları ve Gizlilik Bildirimi'ni kabul etmelisin.");
  const okul = okulCoz(g.okulTur, g.okulAd);
  if (okul.hata) return hata(okul.hata);
  const cinsiyet = g.cinsiyet === "kiz" ? "kiz" : "erkek";
  const karakter = KARAKTERLER[g.karakter]?.cinsiyet === cinsiyet ? g.karakter : cinsiyet === "kiz" ? "elif" : "ahmet";
  if (await d.prepare("SELECT 1 FROM kullanicilar WHERE kullanici_adi = ?").bind(kAdi).first()) {
    return hata("Bu kullanıcı adı alınmış.", 409);
  }

  // Hakkı tek adımda düş: aynı anda gelen kayıtlar hakkı aşamaz
  const ayrildi = await d
    .prepare("UPDATE davet_kodlari SET kullanilan = kullanilan + 1 WHERE kod = ? AND iptal = 0 AND bitis > ? AND kullanilan < hak")
    .bind(kod, simdi)
    .run();
  if (!ayrildi.meta.changes) return hata(KOD_HATALARI.doldu, 400);

  let kayit;
  try {
    kayit = await d
      .prepare(
        `INSERT INTO kullanicilar (kullanici_adi, sifre_hash, ad, rol, olusturma, eposta_dogrulandi, kosul_onay,
                                   okul, sinif, danisman_ka_id, danisman_ad, davet_kodu)
         VALUES (?, ?, ?, 'ogrenci', ?, 0, ?, ?, ?, ?, ?, ?) RETURNING id`
      )
      .bind(kAdi, await sifreOzetle(g.sifre), ad, simdi, simdi, okul.okul, sinifDuzelt(g.sinif), satir.danisman_ka_id, satir.danisman_ad, kod)
      .first();
  } catch {
    await d.prepare("UPDATE davet_kodlari SET kullanilan = kullanilan - 1 WHERE kod = ? AND kullanilan > 0").bind(kod).run();
    return hata("Bu kullanıcı adı alınmış.", 409);
  }

  await durumGetir(kayit.id, cinsiyet, karakter);
  await oturumAc(kayit.id);
  return Response.json({ tamam: true });
}
