import { db } from "@/lib/sunucu/db";
import { sifreOzetle } from "@/lib/sunucu/sifre";
import { govde, hata, oturumZorunlu } from "@/lib/sunucu/api";
import { kodUretebilirMi, kodDurumu, yeniKod } from "@/lib/sunucu/davet";

const GUN = 24 * 60 * 60 * 1000;

async function yetkili() {
  const { kullanici, yanit } = await oturumZorunlu();
  if (yanit) return { yanit };
  if (!kodUretebilirMi(kullanici)) return { yanit: hata("Bu sayfa yalnızca öğretmenlere açık.", 403) };
  return { kullanici };
}

// Kodlarım + bu kodlarla kayıt olanlar (yönetici hepsini görür)
export async function GET() {
  const { kullanici: k, yanit } = await yetkili();
  if (yanit) return yanit;
  const d = await db();
  const hepsi = k.rol === "admin";
  const kodlar = await d
    .prepare(
      `SELECT dk.kod, dk.aciklama, dk.hak, dk.kullanilan, dk.bitis, dk.iptal, dk.olusturma, dk.danisman_ad,
              u.ad AS olusturan_ad
         FROM davet_kodlari dk LEFT JOIN kullanicilar u ON u.id = dk.olusturan_id
        ${hepsi ? "" : "WHERE dk.olusturan_id = ?"}
        ORDER BY dk.olusturma DESC LIMIT 200`
    )
    .bind(...(hepsi ? [] : [k.id]))
    .all();
  const kayitlar = await d
    .prepare(
      `SELECT u.id, u.ad, u.kullanici_adi, u.okul, u.sinif, u.olusturma, u.davet_kodu
         FROM kullanicilar u JOIN davet_kodlari dk ON dk.kod = u.davet_kodu
        ${hepsi ? "" : "WHERE dk.olusturan_id = ?"}
        ORDER BY u.olusturma DESC LIMIT 500`
    )
    .bind(...(hepsi ? [] : [k.id]))
    .all();
  const simdi = Date.now();
  return Response.json({
    kodlar: kodlar.results.map((r) => ({ ...r, durum: kodDurumu(r, simdi) })),
    kayitlar: kayitlar.results,
  });
}

export async function POST(request) {
  const { kullanici: k, yanit } = await yetkili();
  if (yanit) return yanit;
  const g = await govde(request);
  const d = await db();
  const simdi = Date.now();

  if (g.islem === "olustur") {
    const hak = Math.trunc(Number(g.hak));
    const gun = Math.trunc(Number(g.gun));
    if (!(hak >= 1 && hak <= 200)) return hata("Kişi sayısı 1 ile 200 arasında olmalı.");
    if (!(gun >= 1 && gun <= 90)) return hata("Geçerlilik 1 ile 90 gün arasında olmalı.");
    const aciklama = String(g.aciklama ?? "").replace(/\s+/g, " ").trim().slice(0, 60) || null;
    const sayi = await d.prepare("SELECT COUNT(*) AS n FROM davet_kodlari WHERE olusturan_id = ? AND olusturma > ?").bind(k.id, simdi - GUN).first();
    if (sayi.n >= 30) return hata("Bugün yeterince kod ürettin. Yarın yeniden dene.", 429);
    // Danışman öğretmenin kodu ile gelen öğrenciler "Öğrencilerim" listesine düşer
    const danisman = k.rol === "danisman" && k.ka_id ? { kaId: k.ka_id, ad: k.ad } : null;
    for (let deneme = 0; deneme < 5; deneme++) {
      const kod = yeniKod();
      try {
        await d
          .prepare(
            `INSERT INTO davet_kodlari (kod, olusturan_id, danisman_ka_id, danisman_ad, aciklama, hak, bitis, olusturma)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(kod, k.id, danisman?.kaId ?? null, danisman?.ad ?? null, aciklama, hak, simdi + gun * GUN, simdi)
          .run();
        return Response.json({ kod });
      } catch {
        // Çok düşük ihtimalle aynı kod çıktı; yeniden dene
      }
    }
    return hata("Kod üretilemedi, yeniden dene.", 500);
  }

  if (g.islem === "iptal") {
    const r = await d
      .prepare(`UPDATE davet_kodlari SET iptal = 1 WHERE kod = ? ${k.rol === "admin" ? "" : "AND olusturan_id = ?"}`)
      .bind(...(k.rol === "admin" ? [g.kod] : [g.kod, k.id]))
      .run();
    if (!r.meta.changes) return hata("Kod bulunamadı.", 404);
    return Response.json({ tamam: true });
  }

  // Kodla kayıt olan öğrencinin Kur'an Ajandam'ı yok; şifresini unutursa öğretmeni yeniler
  if (g.islem === "sifreSifirla") {
    const hedef = await d
      .prepare(
        `SELECT u.id FROM kullanicilar u JOIN davet_kodlari dk ON dk.kod = u.davet_kodu
          WHERE u.id = ? AND u.ka_id IS NULL ${k.rol === "admin" ? "" : "AND dk.olusturan_id = ?"}`
      )
      .bind(...(k.rol === "admin" ? [Number(g.kullaniciId)] : [Number(g.kullaniciId), k.id]))
      .first();
    if (!hedef) return hata("Bu öğrencinin şifresini yenileyemezsin.", 404);
    const yeni = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    await d.batch([
      d.prepare("UPDATE kullanicilar SET sifre_hash = ? WHERE id = ?").bind(await sifreOzetle(yeni), hedef.id),
      d.prepare("DELETE FROM oturumlar WHERE kullanici_id = ?").bind(hedef.id),
    ]);
    return Response.json({ sifre: yeni });
  }

  return hata("Geçersiz işlem.");
}
