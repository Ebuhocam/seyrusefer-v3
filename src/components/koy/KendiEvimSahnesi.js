"use client";
import { useCallback, useMemo, useRef, useState } from "react";
import { mektupBugunAlindi } from "@/lib/oyun/kurallar";
import { EV_YERLERI, secilenEsyalar } from "@/lib/oyun/evEsyalari";
import { AileOkumasiKutusu } from "./GorevlerEkrani";
import AileOyunlari from "./AileOyunlari";
import DersCalismaKosesi from "./DersCalismaKosesi";
import EvOdasi3D from "./EvOdasi3D";
import EsyaSecimPaneli from "./EsyaSecimPaneli";

// =============================================================
// KENDİ EVİM (3B oda + Haberci mektubu + eşya seçimi)
// Not: Anne/babası olmayan çocukların üzülmemesi için odaya NPC aile
// karakterleri gelmez; okuma yalnız "Ailemle Birlikteyim" düğmesiyle başlar.
// =============================================================

const asagiKay = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const TEKIR = 3; // "Pencere Köşesi" seçeneklerinden Tekir'in Minderi

export default function KendiEvimSahnesi({ oyun, onSecimDegistir }) {
  const { durum } = oyun;
  const aileGorevi = oyun.gorevler.find((g) => g.tur === "aile" || g.kod === "aile");
  // Haberci her gün yeni mektup getirir: bugünün mektubu alındı mı, bugün okundu mu?
  const mektupAlindi = mektupBugunAlindi(durum, oyun.simdi);
  const bugunOkundu = Boolean(aileGorevi?.bugunYapildi);

  // 1. aşama: "Ailemin yanına gidiyorum" · 2. aşama: "Ailemle birlikteyim"
  const [cagriBasladi, setCagriBasladi] = useState(bugunOkundu);
  const [birlikteyiz, setBirlikteyiz] = useState(bugunOkundu);
  const [mektupAcik, setMektupAcik] = useState(false);

  const odaRef = useRef(null);
  const [ucBoyutYok, setUcBoyutYok] = useState(false);
  const [tasarimYeri, setTasarimYeri] = useState(null);
  const [denenen, setDenenen] = useState(null); // { yer, indeks } satın alınmadan odada bakılan
  const [panelPay, setPanelPay] = useState(null);
  const [yanindaki, setYanindaki] = useState(null);

  const esyalar = useMemo(() => {
    const s = secilenEsyalar(durum.evEsyalari);
    if (denenen) s[denenen.yer] = denenen.indeks;
    return s;
  }, [durum.evEsyalari, denenen]);

  const mektupAdimi = () => {
    if (!mektupAlindi) {
      oyun.setMesaj({ tur: "hata", metin: "Önce Haberci'den okuma mektubunu teslim almalısın!" });
      return;
    }
    if (!cagriBasladi) {
      setCagriBasladi(true);
      return;
    }
    setBirlikteyiz(true);
    setMektupAcik(true);
  };

  // islem: eşyanın üstündeki düğmeye basıp geldi. Yalnız eşyaya dokunduysa yanına gider, düğmeleri çıkar;
  // böylece yanlış dokunuşla sayfa aşağı kaymaz.
  const varinca = (yer, islem) => {
    setYanindaki(yer);
    if (islem && yer === "sofra") mektupAdimi();
    else if (islem && yer === "sedir") asagiKay("aile-oyunlari");
    else if (islem && yer === "masa") asagiKay("ders-calisma");
    else if (yer === "kose" && esyalar.kose === TEKIR) oyun.setMesaj({ tur: "tamam", metin: "🐈 Tekir mırıl mırıl uyuyor. Şşş, uyandırma…" });
  };
  const mektupVar = mektupAlindi && !bugunOkundu;
  const dokununca = (yer) => odaRef.current?.git(yer, yer === "sofra" && mektupVar);

  const tasarimiAc = (yer) => {
    setDenenen(null);
    setTasarimYeri(yer);
  };
  const tasarimiKapat = () => {
    setDenenen(null);
    setTasarimYeri(null);
  };
  const kullan = async (indeks, satinAl) => {
    const yer = tasarimYeri;
    const sonuc = await oyun.evEsyasi(yer, indeks, satinAl);
    if (sonuc) setDenenen((d) => (d?.yer === yer && d.indeks === indeks ? null : d));
  };
  const boyDegisti = useCallback((px) => setPanelPay(px), []);

  const yanindakiTanim = EV_YERLERI.find((y) => y.id === yanindaki);
  const mektupYazi = !mektupAlindi ? "Mektup Haberci'de" : !cagriBasladi ? "Mektup sofrada" : !birlikteyiz ? "Ailemle Birlikteyim" : bugunOkundu ? "Mektubu Tekrar Oku" : "Mektubu Oku";

  const etiketSinif = "flex flex-col items-center rounded-2xl px-2.5 py-1 text-[11px] font-black whitespace-nowrap shadow-xl ring-2";
  const etiketler = {
    sofra: (
      <span className={`${etiketSinif} ${!mektupAlindi ? "bg-stone-900/90 text-stone-300 ring-stone-600" : bugunOkundu ? "bg-emerald-500 text-stone-950 ring-emerald-200" : "bg-amber-500 text-stone-950 ring-amber-200"}`}>
        <span className="text-lg leading-tight" aria-hidden="true">{!mektupAlindi ? "📭" : bugunOkundu ? "📖" : "✉️"}</span>
        {mektupYazi}
      </span>
    ),
    sedir: (
      <span className={`${etiketSinif} bg-stone-900/90 text-amber-100 ring-amber-400/80`}>
        <span className="text-lg leading-tight" aria-hidden="true">🏮</span>
        Aile Oyunları
      </span>
    ),
    masa: (
      <span className={`${etiketSinif} bg-stone-900/90 text-amber-100 ring-sky-400/80`}>
        <span className="text-lg leading-tight" aria-hidden="true">📚</span>
        Ders Köşem
      </span>
    ),
  };

  // ---------- Haberci mektubu şeridi ----------
  const serit = (
    <div
      className={`pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl px-3 py-2 shadow-2xl ring-2 ${
        !mektupAlindi ? "bg-stone-950/90 text-amber-50 ring-amber-400" : !birlikteyiz ? "bg-sky-950/90 text-sky-100 ring-sky-400" : "bg-emerald-950/90 text-emerald-100 ring-emerald-400/80"
      }`}
    >
      <p className="min-w-0 text-[11px] leading-snug font-bold sm:text-xs">
        {!mektupAlindi ? (
          <>📬 <b className="text-amber-200">Bugünün mektubunu almadın.</b> <span className="hidden sm:inline">Köy kapısındaki Haberci&apos;den teslim al, burada ailenle oku.</span></>
        ) : !cagriBasladi ? (
          <>✉️ <b>Mektup sofrada hazır.</b> Birlikte okumak için ailenin ya da büyüklerinin yanına git.</>
        ) : !birlikteyiz ? (
          <>🏠 <b className="text-amber-100">Bir aradaysanız mektubu açalım.</b></>
        ) : (
          <>📖 <b>{bugunOkundu ? "Bugünün mektubu okundu." : "Sofradaki mektubu açıp oku."}</b></>
        )}
      </p>
      <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
        {!mektupAlindi ? (
          <>
            {onSecimDegistir && (
              <button type="button" onClick={() => onSecimDegistir({ tur: "nokta", id: "haberci" })} className="varak-dugme rounded-xl px-3 py-2 text-xs">
                📜 Haberci&apos;ye Git
              </button>
            )}
            <button
              type="button"
              disabled={oyun.bekliyor}
              onClick={() => oyun.mektupAl()}
              className="rounded-xl bg-stone-900 px-3 py-2 text-xs font-bold text-amber-200 ring-1 ring-amber-400/40 hover:bg-stone-800"
            >
              📬 Kapıdan Al
            </button>
          </>
        ) : !cagriBasladi ? (
          <button type="button" onClick={() => setCagriBasladi(true)} className="varak-dugme rounded-xl px-3 py-2.5 text-xs">
            🤝 Ailemin Yanına Gidiyorum
          </button>
        ) : !birlikteyiz ? (
          <button
            type="button"
            onClick={mektupAdimi}
            className="rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-4 py-2.5 text-xs font-black text-stone-950 shadow-xl ring-2 ring-emerald-200 hover:brightness-110"
          >
            ✅ Ailemle Birlikteyim
          </button>
        ) : (
          <button type="button" onClick={() => setMektupAcik(true)} className="varak-dugme rounded-xl px-3 py-2 text-xs">
            📖 Mektubu Aç
          </button>
        )}
      </div>
    </div>
  );

  const mektupPenceresi = mektupAcik && mektupAlindi && (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-stone-950/80 p-3 sm:p-5">
      <div className="relative max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl bg-stone-900/98 p-4 shadow-2xl ring-2 ring-amber-400 sm:p-6">
        <div className="mb-3 flex items-center justify-between border-b border-stone-800 pb-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300 sm:text-sm">✉️ Haberci&apos;nin Mektubu · Aile İçi Okuma</span>
          <button
            type="button"
            onClick={() => setMektupAcik(false)}
            className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-black text-amber-200 ring-1 ring-stone-700 hover:bg-stone-700"
          >
            ✕ Odaya Dön
          </button>
        </div>
        <AileOkumasiKutusu oyun={oyun} />
      </div>
    </div>
  );

  const aileDugmesi = (
    <button type="button" onClick={() => asagiKay("aile-oyunlari")} className="ust-levha rounded-xl px-3 py-2 text-xs font-bold text-amber-200 hover:brightness-125">
      🏮 Aile Oyunları
    </button>
  );
  const dersDugmesi = (
    <button type="button" onClick={() => asagiKay("ders-calisma")} className="ust-levha rounded-xl px-3 py-2 text-xs font-bold text-sky-200 hover:brightness-125">
      📚 Ders Köşem
    </button>
  );

  const boyut = "h-[68vh] min-h-[460px] max-h-[720px] kisa:h-[calc(100dvh-4.5rem)]! kisa:min-h-0!";

  return (
    <div className="space-y-4">
      {ucBoyutYok ? (
        /* Cihaz 3B çizemiyorsa: eski oda resmi, aynı düğmelerle (aile okuması görevi hiç aksamasın) */
        <div className={`relative w-full overflow-hidden rounded-3xl bg-stone-950 shadow-2xl ring-2 ring-amber-500/40 select-none ${boyut}`}>
          <img src="/assets/mekanlar/ev_ici.webp" alt="Ev içi" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-x-3 top-3 z-20 mx-auto max-w-2xl">{serit}</div>
          <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-end gap-1.5">
            <span className="mr-auto rounded-xl bg-stone-950/80 px-3 py-1.5 text-[11px] font-bold text-amber-100/90">Bu cihaz 3B odayı açamadı; görevlerin burada aynen çalışır.</span>
            {aileDugmesi}
            {dersDugmesi}
          </div>
          {mektupPenceresi}
        </div>
      ) : (
        <EvOdasi3D
          ref={odaRef}
          className={boyut}
          esyalar={esyalar}
          tasarimYeri={tasarimYeri}
          panelPay={panelPay}
          mektupVar={mektupVar}
          etiketler={etiketler}
          onVar={varinca}
          onDokun={dokununca}
          onAcilamadi={() => {
            tasarimiKapat();
            setUcBoyutYok(true);
          }}
        >
          {!tasarimYeri && <div className="pointer-events-none absolute inset-x-3 top-3 z-20 mx-auto max-w-2xl">{serit}</div>}

          {!tasarimYeri && (
            <div className="absolute right-3 bottom-4 z-30 flex max-w-[60%] flex-col items-end gap-1.5">
              {yanindakiTanim && (
                <button
                  type="button"
                  onClick={() => tasarimiAc(yanindaki)}
                  className="ust-levha rounded-xl px-3 py-2 text-xs font-bold text-emerald-200 hover:brightness-125"
                >
                  {yanindakiTanim.ikon} {yanindakiTanim.ad} değiştir
                </button>
              )}
              {yanindaki === "sedir" && aileDugmesi}
              {yanindaki === "masa" && dersDugmesi}
              <button type="button" onClick={() => tasarimiAc(yanindaki ?? "hali")} className="varak-dugme rounded-2xl px-4 py-2.5 text-xs sm:text-sm">
                🛋️ Evini Döşe
              </button>
            </div>
          )}

          {tasarimYeri && (
            <EsyaSecimPaneli
              durum={durum}
              yer={tasarimYeri}
              onYer={tasarimiAc}
              denenen={denenen?.yer === tasarimYeri ? denenen.indeks : null}
              onDene={(indeks) => setDenenen({ yer: tasarimYeri, indeks })}
              onKullan={kullan}
              onKapat={tasarimiKapat}
              bekliyor={oyun.bekliyor}
              onBoy={boyDegisti}
            />
          )}

          {mektupPenceresi}
        </EvOdasi3D>
      )}

      {/* Ailecek oyunlar ve ders köşesi: odanın altında */}
      <AileOyunlari />
      <DersCalismaKosesi oyun={oyun} />
    </div>
  );
}
