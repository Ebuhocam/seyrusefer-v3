"use client";
import { ARSALAR, NOKTALAR, BINALAR, KAYNAKLAR, toplamKonutKapasitesi } from "@/lib/oyun/sabitler";
import { kaynakAcikMi, meydanOlayDurumu, mektupBugunAlindi } from "@/lib/oyun/kurallar";
import { GENISLEME_BOLGELERI, VAKIF_ESERLERI, bolgeBilgisi } from "@/lib/oyun/genisleme";

// =============================================================
// Köydeki yapıların üstündeki işaretler: kırmızı görev rozetleri ve 3B köyün isim levhaları
// =============================================================

/**
 * Bir köy binasında şu an oyuncunun yapabileceği görev veya hazır inşa/yükseltme sayısını döner.
 * Kırmızı yuvarlak bildirim rozeti (1, 2...) için kullanılır.
 */
export function binaBildirimSayisi(id, oyun) {
  const { durum, gorevler, aktifIcerik } = oyun;
  const seviye = durum.binalar?.[id] ?? 0;
  const bilgi = oyun.binaBilgisi(id);
  const mektepKurulu = (durum.binalar?.mektep ?? 0) >= 1;

  // Köy Meydanı Level 1'den itibaren açıktır; Mektep kurulduktan sonra günlük dava / paylaşım görevi varsa "1" rozeti göster
  if (id === "sosyalmeydan" && mektepKurulu) {
    let meydanSayi = 0;
    const gunlukDavaAcik = meydanOlayDurumu(durum, oyun.simdi).hazir;
    for (const g of gorevler) {
      if (g.tamam) continue;
      if (g.tur === "dava" && gunlukDavaAcik) {
        meydanSayi += 1;
      } else if (g.tur === "meydan_paylasim" || g.tur === "meydan_yorum") {
        meydanSayi += 1;
      }
    }
    if (bilgi.yapilabilir) meydanSayi += 1;
    return meydanSayi;
  }

  // Henüz inşa edilmemiş arsa: Tüm inşa şartları ve kaynakları hazırsa kırmızı "1" göster!
  if (seviye === 0) {
    if (BINALAR[id]?.konut) {
      // Ek konutlarda sadece köyde hiç boş yatak kalmadıysa ilk uygun konutu işaretle
      const bosYatak = toplamKonutKapasitesi(durum.binalar) - (durum.envanter?.insan ?? 5);
      if (bosYatak > 0) return 0;
      const ilkBosEv = ["ev1", "ev2", "ev3", "ev4", "ev5"].find((e) => (durum.binalar?.[e] ?? 0) === 0);
      return id === ilkBosEv && bilgi.yapilabilir ? 1 : 0;
    }
    return bilgi.yapilabilir ? 1 : 0;
  }

  let sayi = 0;

  if (id === "mektep") {
    for (const g of gorevler) {
      if (g.tamam) continue;
      if (g.tur === "hadis" && !g.bugunYapildi) sayi += 1;
      else if (g.tur === "video") sayi += 1;
      else if (g.tur === "sinav" && (aktifIcerik?.sinav?.length ?? 0) > 0) sayi += 1;
    }
    if (bilgi.yapilabilir) sayi += 1;
    return sayi;
  }

  if (id === "kiraathane" && mektepKurulu) {
    for (const g of gorevler) {
      if (!g.tamam && g.tur === "turku") sayi += 1;
    }
    if (bilgi.yapilabilir) sayi += 1;
    return sayi;
  }

  if (id === "kendi_evim" && mektepKurulu) {
    const aileEksik = gorevler.some((g) => g.tur === "aile" && !g.tamam && !g.bugunYapildi);
    const mektupEvde = mektupBugunAlindi(durum, oyun.simdi);
    if (aileEksik && mektupEvde) sayi += 1;
    return sayi;
  }

  if (id === "otag") {
    return bilgi.yapilabilir ? 1 : 0;
  }

  return 0;
}

/**
 * Sabit harita noktaları (Haberci, Pano) için sayısal görev rozeti (1, 2...).
 */
export function noktaGorevSayisi(id, oyun) {
  const { durum, gorevler } = oyun;
  const mektepKurulu = (durum.binalar?.mektep ?? 0) >= 1;

  if (id === "pano") {
    const onayGorevi = mektepKurulu ? gorevler.filter((g) => g.tur === "onay" && !g.tamam && !g.bugunYapildi).length : 0;
    return (oyun.levelAtlanabilir ? 1 : 0) + onayGorevi;
  }

  if (id === "haberci") {
    let sayi = 0;
    // Haberci her gün yeni bir mektup getirir
    if (mektepKurulu && !mektupBugunAlindi(durum, oyun.simdi)) {
      sayi += 1;
    }
    if (mektepKurulu) {
      const seyyahHazir = gorevler.some((g) => g.tur === "seyyah" && !g.tamam && !g.bugunYapildi);
      if (seyyahHazir) sayi += 1;
    }
    return sayi;
  }

  return 0;
}

const Rozet = ({ children, baslik }) => (
  <span
    title={baslik}
    className="pointer-events-none absolute -top-3.5 -right-3.5 z-30 grid h-6 min-w-6 place-items-center rounded-full bg-red-600 px-1.5 text-xs font-black text-white shadow-[0_4px_12px_rgba(220,38,38,0.85)] ring-2 ring-white"
  >
    {children}
  </span>
);
const Buraya = () => (
  <span className="mb-1 animate-bounce rounded-full bg-amber-400 px-3 py-1 text-xs font-black whitespace-nowrap text-stone-950 shadow-xl ring-2 ring-white">
    👇 Buraya Tıkla!
  </span>
);
const Ad = ({ children }) => (
  <span className="koy-ad mt-0.5 rounded-full bg-stone-900/90 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-amber-100 shadow-md ring-1 ring-amber-500/60">
    {children}
  </span>
);

function BinaEtiketi({ id, oyun, vurgulu, odakli }) {
  const seviye = oyun.durum.binalar?.[id] ?? 0;
  const bilgi = oyun.binaBilgisi(id);
  const sayi = binaBildirimSayisi(id, oyun);
  if (seviye > 0) {
    return (
      <>
        {vurgulu && <Buraya />}
        <span className="relative">
          {sayi > 0 && <Rozet baslik={`${sayi} yapılacak görev`}>{sayi}</Rozet>}
          <span
            className={`koy-ad block rounded-full bg-stone-900/90 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-amber-100 shadow-md ring-1 transition-transform duration-150 group-hover:scale-105 group-hover:ring-amber-300 ${
              odakli ? "ring-2 ring-amber-300" : "ring-amber-500/60"
            }`}
          >
            {BINALAR[id].ad} · {BINALAR[id].konut ? `${seviye}. Kat` : `Lv.${seviye}`}
            {bilgi.yapilabilir && <span className="ml-1 text-emerald-300">▲</span>}
          </span>
        </span>
      </>
    );
  }
  const meydanMi = id === "sosyalmeydan";
  const insaEdilebilir = bilgi.levelYeterli || meydanMi;
  return (
    <>
      {vurgulu && <Buraya />}
      <span className="relative">
        {sayi > 0 && <Rozet baslik={meydanMi ? `${sayi} yapılacak görev` : "İnşa edilmeye hazır!"}>{sayi}</Rozet>}
        <span
          className={`grid h-9 w-9 place-items-center rounded-full text-base shadow-lg ring-2 ${
            vurgulu || odakli
              ? "scale-110 bg-emerald-500 ring-4 ring-amber-300"
              : bilgi.yapilabilir
              ? "animate-pulse bg-emerald-600 ring-emerald-200"
              : meydanMi
              ? "bg-stone-900/90 ring-amber-400"
              : insaEdilebilir
              ? "bg-amber-600/90 ring-amber-200"
              : "bg-stone-800/70 ring-stone-400"
          }`}
        >
          {meydanMi ? "⚖️" : insaEdilebilir ? "🔨" : "🔒"}
        </span>
      </span>
      <Ad>
        {BINALAR[id].ad}
        {!insaEdilebilir && ` · Lv.${bilgi.gerekenLevel}`}
      </Ad>
    </>
  );
}

function NoktaEtiketi({ id, oyun, vurgulu, odakli }) {
  const { durum } = oyun;
  const n = NOKTALAR[id];
  const acik = n.kaynak ? kaynakAcikMi(n.kaynak, durum.level) : (n.acilisLevel ?? 1) <= durum.level;
  const dolum = n.kaynak ? oyun.dolum(n.kaynak) : null;
  const sayi = noktaGorevSayisi(id, oyun);
  if (id === "haberci") {
    const mektupVar = !mektupBugunAlindi(durum, oyun.simdi);
    return (
      <>
        {vurgulu ? (
          <Buraya />
        ) : (
          mektupVar && <span className="mb-0.5 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black whitespace-nowrap text-stone-950 shadow-lg ring-1 ring-white">✉️ Mektup Var</span>
        )}
        <span className="relative">
          {sayi > 0 && <Rozet baslik={`${sayi} yapılacak görev`}>{sayi}</Rozet>}
          <Ad>{n.ad}</Ad>
        </span>
      </>
    );
  }
  const bekleyen = dolum?.biriken ?? 0;
  const dolu = n.kaynak && acik && bekleyen >= (dolum?.kapasite ?? 24);
  // Tarlada boş ya da çürümüş parsel de iş bekler (tohum ekilecek / temizlenecek)
  const isBekleyen = n.kaynak === "erzak" ? dolum?.isBekleyenAdet ?? 0 : dolum?.hazirAdet ?? 0;
  const unlem = Boolean(n.kaynak && acik && isBekleyen > 0);
  return (
    <>
      {vurgulu && <Buraya />}
      {n.kaynak && acik && (
        <span className="koy-ad mb-1 flex flex-col items-center rounded-xl bg-stone-950/90 px-2.5 py-1 shadow-lg ring-1 ring-amber-400/50">
          <span className={`text-[10px] font-black whitespace-nowrap tabular-nums ${dolu ? "text-emerald-300" : bekleyen > 0 ? "text-amber-200" : "text-stone-400"}`}>
            {n.kaynak === "erzak"
              ? (dolum?.curukAdet ?? 0) > 0
                ? `🥀 ${dolum.curukAdet} Çürük Parsel`
                : (dolum?.bosAdet ?? 0) > 0 && (dolum?.hazirAdet ?? 0) === 0
                ? `🌱 ${dolum.bosAdet} Parsel Boş`
                : `${KAYNAKLAR.erzak.ikon} ${dolum?.hazirAdet ?? 0}/${dolum?.toplamAdet ?? 3} Olgun`
              : n.kaynak === "kereste"
              ? `🧭 ${dolum?.hazirAdet ?? 0}/${dolum?.toplamAdet ?? 2} Sefer`
              : `${KAYNAKLAR.tas.ikon} ${dolum?.hazirAdet ?? 0}/${dolum?.toplamAdet ?? 6} Kaya`}
          </span>
          <span className="mt-0.5 block h-1.5 w-16 overflow-hidden rounded-full bg-stone-800">
            <span className={`block h-full ${dolu ? "bg-emerald-400" : bekleyen > 0 ? "bg-amber-400" : "bg-stone-600"}`} style={{ width: `${dolum?.dolumOrani ?? 0}%` }} />
          </span>
        </span>
      )}
      {id === "pano" && oyun.levelAtlanabilir && <span className="mb-1 animate-bounce rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-black whitespace-nowrap text-white">Level Atla!</span>}
      <span className="relative">
        {(unlem || sayi > 0) && <Rozet baslik={unlem ? "Üretim alanında işlem hazır!" : `${sayi} yapılacak görev`}>{unlem ? "!" : sayi}</Rozet>}
        <span
          className={`grid h-10 w-10 place-items-center rounded-2xl text-xl shadow-[0_8px_12px_rgba(0,0,0,0.45)] ring-2 ${
            vurgulu || odakli ? "scale-110 bg-amber-400 text-stone-950 ring-4 ring-white" : acik ? "bg-stone-900/85 ring-amber-400" : "bg-stone-700/80 ring-stone-500 grayscale"
          }`}
        >
          {acik ? n.ikon : "🔒"}
        </span>
      </span>
      <Ad>{n.ad}</Ad>
    </>
  );
}

/** Sisli (açılmamış) bölge */
function BolgeEtiketi({ bilgi }) {
  return (
    <>
      <span
        className={`grid h-10 w-10 place-items-center rounded-full text-lg shadow-lg ring-2 ${
          bilgi.acilabilir ? "animate-pulse bg-emerald-600 ring-emerald-200" : bilgi.levelYeterli ? "bg-amber-600/90 ring-amber-200" : "bg-stone-800/70 ring-stone-400"
        }`}
      >
        {bilgi.levelYeterli ? "🗺️" : "🔒"}
      </span>
      <Ad>
        {bilgi.ad}
        {!bilgi.levelYeterli && ` · Lv.${bilgi.level}`}
      </Ad>
    </>
  );
}

function ParselEtiketi({ eser }) {
  if (eser) return <Ad>{VAKIF_ESERLERI[eser].ad}</Ad>;
  return (
    <>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-amber-600/90 text-base shadow-lg ring-2 ring-amber-200">🔨</span>
      <Ad>Eser kur</Ad>
    </>
  );
}

/** 3B köyde yapıların üstünde yüzen düğmeler (KoySahnesi3D çizer ve yerine koyar) */
export function koyEtiketleri({ oyun, rehberHedefleri, kameraHedefleri }) {
  const secili = (liste, tur, id) => liste.some((h) => h.tur === tur && h.id === id);
  return [
    ...Object.keys(ARSALAR).map((id) => ({
      anahtar: `bina:${id}`,
      ad: BINALAR[id].ad,
      bos: !(oyun.durum.binalar?.[id] > 0),
      icerik: <BinaEtiketi id={id} oyun={oyun} vurgulu={secili(rehberHedefleri, "bina", id)} odakli={secili(kameraHedefleri, "bina", id)} />,
    })),
    ...Object.keys(NOKTALAR).map((id) => ({
      anahtar: `nokta:${id}`,
      ad: NOKTALAR[id].ad,
      icerik: <NoktaEtiketi id={id} oyun={oyun} vurgulu={secili(rehberHedefleri, "nokta", id)} odakli={secili(kameraHedefleri, "nokta", id)} />,
    })),
    ...GENISLEME_BOLGELERI.flatMap(({ id }) => {
      const bilgi = bolgeBilgisi(oyun.durum, id);
      if (!bilgi.acik) return [{ anahtar: `bolge:${id}`, ad: `${bilgi.ad}: köyü genişlet`, icerik: <BolgeEtiketi bilgi={bilgi} /> }];
      return bilgi.eserler.map((eser, i) => ({
        anahtar: `parsel:${id}:${i}`,
        ad: eser ? VAKIF_ESERLERI[eser].ad : `${bilgi.ad}: boş parsel`,
        bos: !eser,
        icerik: <ParselEtiketi eser={eser} />,
      }));
    }),
  ];
}
