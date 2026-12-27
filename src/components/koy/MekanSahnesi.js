"use client";
import { useEffect, useState } from "react";
import { BINALAR, BIRLIK_ACILIS_LEVEL, KAYNAKLAR, NOKTALAR, toplamKonutKapasitesi } from "@/lib/oyun/sabitler";
import { kaynakAcikMi, saatlikUretim, meydanOlayDurumu, madenOyunModu } from "@/lib/oyun/kurallar";
import { koyDavalariListesi, gocmenDurumu } from "@/lib/oyun/hikayeler";
import { NamazCetelesiKutusu, ObaDavaKutusu, SosyalMeydanKutusu } from "./GorevlerEkrani";
import {
  TasOcagi3DSahnesi,
  OrmanKesifVeKesimSahnesi,
  TarlaFPS3DSahnesi,
} from "./UretimOyunlari3D";
import KoyMeydani3DSahnesi from "./KoyMeydani3DSahnesi";
import TasAviOyunu from "./TasAviOyunu";


// =============================================================
// 2. KÖY MEYDANI 3D BİRİNCİ ŞAHIS (KENDİ GÖZÜNDEN) SAHNESİ
// - Three.js 3D Anadolu Köy Meydanı: Taş Şadırvan, Ulu Çınar & Sohbet Sediri,
//   cumbalı köy evleri ve ortada bekleyen günlük misafirler.
// - Birinci şahıs (FPS) kamerası: Mobil sanal joystick ile yürüme, ekranı
//   sürükleyerek 360° etrafa bakma ve dokununca (tap-to-walk) yanlarına gitme.
// - Tüm konuşmalar ve dava/göçmen karar pencereleri 3D oyun ekranı içinde pop-up olarak açılır!
// =============================================================
export function KoyMeydaniSahnesi({ oyun }) {
  const { durum, ayarlar, simdi } = oyun;
  const davalar = koyDavalariListesi(ayarlar);
  const cozulenler = Array.isArray(durum.cozulenDavalar) ? durum.cozulenDavalar : [];
  const siradakiDava = davalar.find((d) => !cozulenler.includes(d.id)) ?? null;
  const gocmen = gocmenDurumu(simdi, 0);

  // Görünüm modu: "meydan" | "cinar_sohbet" | "karar_ekrani"
  const [gorunum, setGorunum] = useState("meydan");

  // Günde 1 Meydan Olayı Kontrolü: Son olaydan bu yana 24 saat geçmediyse meydanda kimse beklemez
  const { hazir: gunlukOlayHazir, kalanSaat } = meydanOlayDurumu(durum, simdi);
  // Köy meydanında ilk görev kesinlikle Dava çözmek olur; ilk dava çözüldükten sonra sırayla köye yerleşmek isteyen yeni insanlar (2+ kişi) gelir!
  const davaGoreviEksik = oyun.gorevler.some((g) => g.tur === "dava" && !g.tamam);
  const ilkDavaZorunlu = (cozulenler.length === 0 || davaGoreviEksik) && Boolean(siradakiDava);
  const varsayilanOlayTuru =
    ilkDavaZorunlu
      ? "dava"
      : !siradakiDava
      ? "gocmen"
      : cozulenler.length % 2 === 1
      ? "gocmen"
      : "dava";

  const [seciliOlayTuru, setSeciliOlayTuru] = useState(null);
  const aktifOlayTuru = ilkDavaZorunlu ? "dava" : seciliOlayTuru ?? varsayilanOlayTuru;

  // Oyuncu meydandaki misafirlerin yanına gitti mi? (Diyalog kutusu açık mı?)
  const [diyalogAcik, setDiyalogAcik] = useState(false);
  const [harfSayisi, setHarfSayisi] = useState(0);
  // Göçmen daveti tam ekran sonucu
  const [gocmenSonuc, setGocmenSonuc] = useState(null);
  // Karar ekranı açıldığı andaki olay türü sabitlenir: dava çözülünce durum değişse bile
  // ekran misafir davetine atlamaz, öğrenci önce kararının sonucunu görür
  const [kararTuru, setKararTuru] = useState(null);
  const kararEkraniniAc = () => {
    setKararTuru(aktifOlayTuru);
    setGorunum("karar_ekrani");
  };
  const ekranOlayTuru = gorunum === "karar_ekrani" && kararTuru ? kararTuru : aktifOlayTuru;

  const diyalogMetni =
    aktifOlayTuru === "dava" && siradakiDava
      ? `${siradakiDava.kisi}: “${siradakiDava.hikaye}”`
      : `Köye Yeni Gelen ${gocmen.aday.ad} (${gocmen.aday.meslek} · +${gocmen.aday.kisiSayisi} 👥 İnsan): “${gocmen.aday.soz} Köyünüzde boş eviniz varsa yerleşmek isteriz!”`;

  useEffect(() => {
    if (!diyalogAcik) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHarfSayisi(0);
  }, [diyalogAcik, diyalogMetni]);

  useEffect(() => {
    if (!diyalogAcik || harfSayisi >= diyalogMetni.length) return;
    const t = setInterval(() => {
      setHarfSayisi((s) => Math.min(diyalogMetni.length, s + 1));
    }, 22);
    return () => clearInterval(t);
  }, [diyalogAcik, harfSayisi, diyalogMetni.length]);

  // KÖY CAMİİ: meydanın kenarındaki camide günün namazları işaretlenir
  if (gorunum === "cami") {
    return (
      <div className="space-y-4">
        <div className="tezhip overflow-hidden rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setGorunum("meydan")}
              className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-black text-amber-200 ring-1 ring-amber-400/40 hover:bg-stone-700"
            >
              ← Meydana Dön
            </button>
            <span className="text-xs font-bold text-emerald-300">Köy Meydanı · Köy Camii</span>
          </div>
          <CamiCizimi />
          <p className="mx-auto max-w-xl text-center text-sm leading-relaxed text-amber-100/90">
            Ezan sesi meydana yayılıyor. Bugün kıldığın vakitleri işaretle; her gün en az bir vakit namaz, görevini bir gün
            ilerletir. Hedefimiz beş vakti de kılabilmek!
          </p>
        </div>
        <div className="rounded-3xl bg-stone-950/85 p-4 ring-1 ring-emerald-500/30 sm:p-5">
          <NamazCetelesiKutusu oyun={oyun} />
        </div>
      </div>
    );
  }

  // ÇINAR ALTI SOSYAL MEDYA GÖRÜNÜMÜ
  if (gorunum === "cinar_sohbet") {
    return <SosyalMeydanKutusu oyun={oyun} onGeriDon={() => setGorunum("meydan")} />;
  }

  const kapasite = toplamKonutKapasitesi(durum.binalar);
  const mevcutInsan = durum.envanter?.insan ?? 5;
  const bosYer = Math.max(0, kapasite - mevcutInsan);
  const mutluluk = durum.mutluluk ?? 60;
  const olasilik = Math.min(95, Math.max(15, mutluluk));

  const yaziliyor = diyalogAcik && harfSayisi < diyalogMetni.length;

  const misafirBaslik =
    aktifOlayTuru === "dava" && siradakiDava
      ? "⚖️ “Beyim bir anlaşmazlığımız var, yanımıza gelir misin?”"
      : "🏡 “Selamünaleyküm! Köyünüze yerleşmek isteriz, yanımıza gel!”";

  const misafirAltYazi =
    aktifOlayTuru === "dava" && siradakiDava
      ? siradakiDava.kisi
      : `Yeni İnsanlar: ${gocmen.aday.ad}`;

  return (
    <div className="space-y-4">
      {/* Üst Meydan Durum Çubuğu */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-stone-950/85 p-4 ring-1 ring-amber-500/30">
        <div>
          <h3 className="text-sm font-black text-amber-100 sm:text-base">
            ⚖️ 3D Köy Meydanı (Kendi Gözünden · Birinci Şahıs)
          </h3>
          <p className="text-xs text-amber-200/80">
            Mobil joystick ile meydanda gez, ekranı sürükleyip etrafa bak veya karakterlere dokunarak yanlarına yürü!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {gunlukOlayHazir && siradakiDava && !ilkDavaZorunlu && (
            <button
              type="button"
              onClick={() => {
                setSeciliOlayTuru(aktifOlayTuru === "dava" ? "gocmen" : "dava");
                setDiyalogAcik(false);
                setGorunum("meydan");
              }}
              className="rounded-2xl bg-stone-800 px-3 py-2 text-xs font-bold text-amber-200 ring-1 ring-stone-700 hover:bg-stone-700"
            >
              🔄 {aktifOlayTuru === "dava" ? "Yeni İnsan Davetine Bak" : "Köylü Davasına Bak"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setGorunum("cami")}
            className="rounded-2xl bg-emerald-600 px-4 py-2 text-xs font-black text-emerald-50 shadow-lg ring-1 ring-emerald-300/60 hover:bg-emerald-500"
          >
            🕌 Köy Camii (Namaz Çetelesi)
          </button>

        </div>
      </div>

      {/* THREE.JS 3D BİRİNCİ ŞAHIS KÖY MEYDANI (Tüm konuşmalar ve karar ekranları bu 3D ekranın içinde pop-up olarak açılır) */}
      <KoyMeydani3DSahnesi
        gunlukOlayHazir={gunlukOlayHazir}
        aktifOlayTuru={aktifOlayTuru}
        misafirBaslik={misafirBaslik}
        misafirAltYazi={misafirAltYazi}
        kalanSaat={kalanSaat}
        diyalogAcik={diyalogAcik || gorunum === "karar_ekrani"}
        onMisafirEtkilesim={() => setDiyalogAcik(true)}
        onCinarSohbetAc={() =>
          oyun.setMesaj({
            tur: "bilgi",
            metin: `🌳 Çınar Altı sohbeti Birlik Meydanı'nda! Level ${BIRLIK_ACILIS_LEVEL}'te üstteki Birlik Alanı düğmesinden git.`,
          })
        }
        onBilgiMesaji={(metin) => oyun.setMesaj({ tur: "bilgi", metin })}
      >
        {/* 1. 3D EKRAN İÇİ KONUŞMA POP-UP KUTUSU */}
        {diyalogAcik && gunlukOlayHazir && gorunum !== "karar_ekrani" && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto absolute inset-x-2 bottom-2 z-40 mx-auto max-w-2xl rounded-2xl bg-stone-950/92 p-2.5 shadow-2xl ring-1 ring-amber-400/80 backdrop-blur-md sm:bottom-4 sm:p-4"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 text-2xl ring-2 ring-amber-400 sm:flex">
                {aktifOlayTuru === "dava" ? "⚖️" : "🏡"}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-xs font-black text-amber-300">
                    {aktifOlayTuru === "dava" && siradakiDava
                      ? `📢 Köylülerin Anlaşmazlığı: ${siradakiDava.baslik}`
                      : `📢 Köye Yerleşmek İsteyen Misafirler: ${gocmen.aday.ad}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDiyalogAcik(false)}
                    aria-label="Konuşmayı kapat"
                    className="shrink-0 rounded-lg bg-stone-800 px-2 py-0.5 text-xs font-bold text-stone-300 hover:bg-stone-700 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div
                  onClick={() => setHarfSayisi(diyalogMetni.length)}
                  className="max-h-[5.4rem] cursor-pointer overflow-y-auto rounded-xl bg-stone-900/95 px-3 py-2 text-[13px] leading-relaxed text-amber-50 ring-1 ring-stone-700 sm:max-h-32 sm:text-sm"
                >
                  {diyalogMetni.slice(0, harfSayisi)}
                  {yaziliyor && (
                    <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-amber-400 align-middle" />
                  )}
                </div>

                <div className="flex justify-end gap-2">
                  {yaziliyor ? (
                    <button
                      type="button"
                      onClick={() => setHarfSayisi(diyalogMetni.length)}
                      className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-black text-amber-200 hover:bg-stone-700"
                    >
                      ⏩ Tamamla
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => kararEkraniniAc()}
                      className="varak-dugme varak-isilti rounded-xl px-4 py-2 text-xs sm:text-sm"
                    >
                      {aktifOlayTuru === "dava" ? "⚖️ Karar ver →" : "🏡 Davet kararını ver →"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. 3D EKRAN İÇİ KARAR VERME VE SONUÇ POP-UP PENCERESİ */}
        {gorunum === "karar_ekrani" && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-3 backdrop-blur-xs sm:p-5"
          >
            <div className="max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl bg-stone-950/98 p-4 shadow-2xl ring-2 ring-amber-400 sm:p-5">
              <div className="mb-3 flex items-center justify-between border-b border-stone-800 pb-2.5">
                <span className="text-xs font-black text-amber-300 sm:text-sm">
                  {ekranOlayTuru === "dava" ? "⚖️ Köy Meydanı · Adalet ve Hüküm" : "🏡 Köy Meydanı · Misafir Daveti"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGocmenSonuc(null);
                    setGorunum("meydan");
                  }}
                  className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-black text-amber-200 ring-1 ring-amber-400/40 hover:bg-stone-700"
                >
                  ✕ 3D Meydana Dön
                </button>
              </div>

              {ekranOlayTuru === "dava" ? (
                <ObaDavaKutusu
                  oyun={oyun}
                  onTamamKapat={() => {
                    setDiyalogAcik(false);
                    setGorunum("meydan");
                  }}
                />
              ) : gocmenSonuc ? (
                <div
                  className={`space-y-4 rounded-3xl p-5 text-center shadow-2xl ring-2 sm:p-6 ${
                    gocmenSonuc.kabul
                      ? "bg-gradient-to-b from-emerald-950/95 to-stone-950 text-emerald-50 ring-emerald-400"
                      : "bg-gradient-to-b from-amber-950/95 to-stone-950 text-amber-50 ring-amber-400"
                  }`}
                >
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-stone-900/90 text-4xl shadow-xl ring-2 ring-amber-400">
                    {gocmenSonuc.kabul ? "🏡" : "🐪"}
                  </div>
                  <span
                    className={`inline-block rounded-full px-4 py-1 text-xs font-black shadow sm:text-sm ${
                      gocmenSonuc.kabul ? "bg-emerald-400 text-stone-950" : "bg-amber-400 text-stone-950"
                    }`}
                  >
                    {gocmenSonuc.kabul
                      ? `+${gocmenSonuc.kazanilanInsan} 👥 Yeni İnsan Köyümüze Yerleşti!`
                      : "Misafirler Şimdilik Yola Devam Etti"}
                  </span>
                  <h3 className="text-lg font-black text-amber-100 sm:text-xl">
                    {gocmenSonuc.kabul ? `${gocmenSonuc.aday} Köyümüze Hoş Geldi!` : `${gocmenSonuc.aday} Teşekkür Ederek Ayrıldı`}
                  </h3>
                  <div className="mx-auto max-w-xl rounded-2xl bg-stone-900/90 p-4 text-xs leading-relaxed text-amber-50 ring-1 ring-stone-700 sm:text-sm">
                    “{gocmenSonuc.mesaj}”
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGocmenSonuc(null);
                      setDiyalogAcik(false);
                      setGorunum("meydan");
                    }}
                    className="w-full max-w-md rounded-2xl varak-dugme py-3.5 text-sm font-black text-stone-950 shadow-xl ring-2 ring-amber-200 transition hover:brightness-110"
                  >
                    ✅ Tamam
                  </button>
                </div>
              ) : (
                <div className="space-y-4 rounded-2xl bg-stone-900/90 p-4 ring-1 ring-stone-800">
                  <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black text-emerald-300 ring-1 ring-emerald-400/40">
                    🏡 Köye Yerleşmek İsteyen Yeni İnsanlar
                  </span>
                  <h3 className="text-lg font-black text-amber-100">
                    {gocmen.aday.ad} ({gocmen.aday.meslek} · +{gocmen.aday.kisiSayisi} 👥 İnsan)
                  </h3>
                  <p className="rounded-2xl bg-stone-950 p-3.5 text-xs leading-relaxed text-amber-50 ring-1 ring-stone-800 sm:text-sm">
                    “{gocmen.aday.soz}”
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-stone-950/90 p-3 text-xs ring-1 ring-stone-800">
                      <span className="font-bold text-amber-300">🏠 Köy Evlerinde Boş Yatak:</span>
                      <div className="mt-1 text-sm font-black text-amber-100">
                        {bosYer} Kişilik Boş Yer ({mevcutInsan}/{kapasite} 👥)
                      </div>
                    </div>
                    <div className="rounded-2xl bg-stone-950/90 p-3 text-xs ring-1 ring-stone-800">
                      <span className="font-bold text-amber-300">😊 Köy Huzuruna Göre Kabul Şansı:</span>
                      <div className="mt-1 text-sm font-black text-emerald-300">%{olasilik}</div>
                    </div>
                  </div>

                  {bosYer <= 0 && (
                    <div className="rounded-2xl bg-red-950/80 p-3 text-xs text-red-100 ring-1 ring-red-400/50">
                      ⚠️ Köydeki evlerde boş yatak kalmadı ({mevcutInsan}/{kapasite})! Yeni insanları davet edebilmek için önce 5+1 Konut Mahallesinde yeni ev inşa etmeli veya kat çıkmalısın.
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={oyun.bekliyor || bosYer <= 0}
                    onClick={async () => {
                      const sonuc = await oyun.gocmenTeklifEt(true);
                      if (sonuc) setGocmenSonuc(sonuc);
                    }}
                    className="w-full rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 py-3.5 text-sm font-black text-stone-950 shadow-xl ring-2 ring-emerald-200 disabled:from-stone-800 disabled:to-stone-800 disabled:text-stone-500"
                  >
                    {bosYer <= 0
                      ? "🔒 Önce Köyde Yeni Ev Kur veya Kat Çık"
                      : `🏡 Köyümüzde Ev Kurmaya Davet Et (+${Math.min(gocmen.aday.kisiSayisi, bosYer)} 👥 İnsan)`}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </KoyMeydani3DSahnesi>
    </div>
  );
}

// =============================================================
// 3. ÜRETİM ALANLARI 3D & İNTERAKTİF MİNİ OYUN SAHNELERİ
// - Tarla: 6 Bağımsız Sebze/Meyve Parseli + Birinci Şahıs (FPS) Bakır İbrikle Sulama & Elle Toplama
// - Orman: Keşif Haritası (İşçi Sayısı × 2 Sefer Hakkı) + Kurumuş Ağaç Çıkarsa 3D Baltayla Devirme
// - Taş Ocağı: 6 Bağımsız 3D Kaya Kütlesi + Kazma Darbeleriyle Çatlama & Taş Bloklarına Parçalanma
// - Kalıcı İşçi Kuralı: Bir üretim alanına atanan işçi oradan geri çıkarılamaz.
// =============================================================
export function UretimSahnesi({ id, oyun }) {
  const n = NOKTALAR[id];
  const k = n.kaynak; // "erzak" | "kereste" | "tas"
  const t = KAYNAKLAR[k];
  const { durum } = oyun;
  const acik = kaynakAcikMi(k, durum.level);
  const dBilgi = oyun.dolum(k);
  const [bilgiAcik, setBilgiAcik] = useState(false);

  // Kalıcı işçi görevlendirme hesapları
  const isciler = durum.isciler ?? { erzak: 1, kereste: 1, tas: 0 };
  const buradakiIsci = isciler[k] ?? 0;
  const toplamAtanan = (isciler.erzak ?? 0) + (isciler.kereste ?? 0) + (isciler.tas ?? 0);
  const toplamInsan = durum.envanter.insan ?? 5;
  const bostakiInsan = Math.max(0, toplamInsan - toplamAtanan);
  const gunlukHiz = Math.round(saatlikUretim(k, buradakiIsci) * 24);
  const madenModu = id === "maden" ? madenOyunModu(oyun.durum, oyun.simdi) : null;

  if (!acik) {
    return (
      <div className="rounded-3xl bg-stone-950/90 p-6 text-center ring-1 ring-amber-500/30">
        <div className="text-4xl">🔒</div>
        <h3 className="mt-2 text-lg font-black text-amber-100">
          {n.ikon} {n.ad} · Level {t.acilisLevel}&apos;de Açılır
        </h3>
      </div>
    );
  }

  const ekipAdi = k === "erzak" ? "🌾 Çiftçiler" : k === "kereste" ? "🌲 Oduncular" : "⛏️ Taş Ustaları";
  const verimEtiketi =
    k === "kereste"
      ? `Günde ${buradakiIsci * 2} keşif seferi`
      : k === "erzak"
      ? `3 parsel · hasatta +${dBilgi.kapasite ?? gunlukHiz} 🌾`
      : `Her dolumda +${dBilgi.kapasite ?? gunlukHiz} ${t.ikon}`;
  const aciklama =
    buradakiIsci === 0
      ? "⚠️ Burada hiç görevli işçi yok! Çalışmayı başlatmak için en az 1 kalıcı işçi görevlendir."
      : k === "erzak"
      ? "Tarlada her parsel ayrı çalışır: tohum ek → yaklaşık 20 saatte olgunlaşır → olgunlaştıktan sonra 36 saat (bir buçuk gün) içinde gelip topla, yoksa mahsul çürür! Toplayınca boşalan parsele yeniden tohum ek. Görevlendirilen işçi kalıcıdır; her yeni işçi bir sonraki ekimden itibaren parsel başına %25 daha fazla ürün getirir."
      : k === "kereste"
      ? `Görevlendirilen işçi kalıcıdır. Ormandaki her işçi günde 2 keşif seferi kazandırır (${buradakiIsci} × 2 = ${buradakiIsci * 2}). Haritada bir bölgeye dokun: kurumuş ağaç çıkarsa baltayla devir. Vaktin azsa "Hepsini Topla" oduncuları bütün seferlere gönderir.`
      : madenModu === "yakalama"
      ? "Taş Ocağı'nda oyun her gün değişir: bugün kancayla Taş Avı günü! Büyük taş çok taş kazandırır ama yavaş çekilir. Yarın yine kazma günü. Görevlendirilen işçi kalıcıdır."
      : "Taş Ocağı'nda oyun her gün değişir: bugün kayalara dokunup kazmayla parçala ya da hazır kayaları tek tıkla topla. Yarın kancayla Taş Avı günü! Görevlendirilen işçi kalıcıdır; her yeni işçi %25 daha fazla taş getirir.";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {/* Tek satırlık üst şerit: kalıcı işçiler, besmele hatırlatması, (taş ocağında) Hepsini Topla */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-stone-950/85 px-2.5 py-1.5 ring-1 ring-amber-500/30 sm:gap-2 sm:px-3">
        <span className="text-xs font-black text-amber-100">{ekipAdi}</span>
        <span
          title="Görevlendirilen işçi kalıcıdır, geri çıkarılamaz"
          className="rounded-lg bg-stone-800 px-2 py-1 text-[11px] font-black tabular-nums text-amber-200 ring-1 ring-stone-700"
        >
          🔒 {buradakiIsci} kalıcı işçi
        </span>
        <span className="text-[11px] font-bold text-amber-300/80">Boşta: {bostakiInsan} 👥</span>
        <button
          type="button"
          disabled={oyun.bekliyor || bostakiInsan <= 0}
          onClick={() => oyun.isciAta(k, 1)}
          className="varak-dugme rounded-xl px-3 py-1.5 text-xs"
        >
          + Kalıcı İşçi Ata
        </button>
        <span className="hidden rounded-lg bg-emerald-500/15 px-2 py-1 text-[11px] font-black text-emerald-300 ring-1 ring-emerald-500/30 sm:inline">
          {verimEtiketi}
        </span>
        {madenModu && (
          <span className="rounded-lg bg-stone-800 px-2 py-1 text-[11px] font-black text-amber-200 ring-1 ring-stone-700">
            {madenModu === "yakalama" ? "🪝 Bugün Taş Avı" : "⛏️ Bugün Kaya Kırma"}
          </span>
        )}
        {madenModu === "kirma" && (dBilgi.hazirAdet ?? 0) > 0 && (
          <button
            type="button"
            disabled={oyun.bekliyor}
            onClick={() => oyun.sahaHepsiniTopla(k)}
            className="rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-black text-stone-950 shadow ring-1 ring-emerald-200 hover:bg-emerald-400 disabled:opacity-40"
          >
            {t.ikon} Hepsini Topla (+{dBilgi.biriken ?? 0})
          </button>
        )}
        <button
          type="button"
          onClick={() => setBilgiAcik((v) => !v)}
          aria-expanded={bilgiAcik}
          className="rounded-lg px-2 py-1 text-[11px] font-black text-sky-300 ring-1 ring-sky-400/40 hover:bg-sky-400/10"
        >
          {buradakiIsci === 0 ? "⚠️" : "ⓘ"} Nasıl çalışır?
        </button>
        <span
          title="Çalışmaya başlamadan önce besmele çekmeyi unutma: Bismillahirrahmanirrahim. Besmeleyle başlanan iş bereketli olur."
          className="ml-auto text-[11px] font-black text-amber-200"
        >
          ﷽ Besmeleyle başla, iş bereketli olsun!
        </span>
      </div>

      {(bilgiAcik || buradakiIsci === 0) && (
        <p className="levha-ac rounded-2xl bg-stone-950/85 px-3 py-2 text-xs leading-relaxed text-amber-100/90 ring-1 ring-amber-500/30">
          {aciklama}
        </p>
      )}

      {/* THREE.JS 3D ÜRETİM MİNİ OYUN SAHNESİ: kalan yüksekliğin tamamını doldurur */}
      {id === "tarla" && <TarlaFPS3DSahnesi oyun={oyun} />}
      {id === "orman" && <OrmanKesifVeKesimSahnesi oyun={oyun} />}
      {id === "maden" && (madenModu === "yakalama" ? <TasAviOyunu oyun={oyun} /> : <TasOcagi3DSahnesi oyun={oyun} />)}
    </div>
  );
}

/** Köy Camii: kubbe, iki minare ve akşam göğü (sade SVG çizim) */
function CamiCizimi() {
  return (
    <svg viewBox="0 0 400 190" className="mx-auto my-3 h-40 w-full max-w-lg sm:h-48" role="img" aria-label="Köy Camii">
      <defs>
        <linearGradient id="camiGok" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#7c4a2a" />
        </linearGradient>
        <linearGradient id="camiKubbe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="400" height="190" rx="18" fill="url(#camiGok)" />
      <circle cx="330" cy="38" r="14" fill="#fde68a" opacity="0.9" />
      <circle cx="336" cy="34" r="12" fill="#1e1b4b" />
      {[[40, 30], [90, 18], [150, 40], [250, 22], [370, 70]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#fef3c7" />
      ))}
      {/* Minareler */}
      {[92, 308].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="52" width="12" height="118" fill="#e7e5e4" />
          <rect x={x - 9} y="88" width="18" height="5" fill="#d6d3d1" />
          <polygon points={`${x - 7},52 ${x + 7},52 ${x},22`} fill="url(#camiKubbe)" />
          <line x1={x} y1="22" x2={x} y2="14" stroke="#fbbf24" strokeWidth="2" />
        </g>
      ))}
      {/* Ana gövde ve kubbe */}
      <path d="M140 118 Q200 40 260 118 Z" fill="url(#camiKubbe)" />
      <line x1="200" y1="62" x2="200" y2="50" stroke="#fbbf24" strokeWidth="2.5" />
      <circle cx="200" cy="47" r="3" fill="#fbbf24" />
      <path d="M112 118 Q130 96 148 118 Z M252 118 Q270 96 288 118 Z" fill="#14b8a6" />
      <rect x="110" y="118" width="180" height="52" fill="#f5f5f4" />
      <rect x="110" y="118" width="180" height="6" fill="#d6d3d1" />
      {[132, 160, 240, 268].map((x) => (
        <path key={x} d={`M${x - 7} 160 V140 Q${x} 130 ${x + 7} 140 V160 Z`} fill="#fbbf24" opacity="0.85" />
      ))}
      <path d="M186 170 V142 Q200 126 214 142 V170 Z" fill="#78350f" />
      <rect x="0" y="168" width="400" height="22" fill="#57534e" />
    </svg>
  );
}
