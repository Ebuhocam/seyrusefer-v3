"use client";
import { useState } from "react";
import { GAYRET_PUANLARI, KAYNAKLAR } from "@/lib/oyun/sabitler";
import { ESER_HUZUR, ESER_KODLARI, GENISLEME_BOLGELERI, GENISLEME_HUZUR, bolgeBilgisi, eserBilgisi, kurulanEserSayisi } from "@/lib/oyun/genisleme";

// =============================================================
// KÖYÜ GENİŞLET — sisli bölgeleri açma ve vakıf eseri kurma ekranı
// =============================================================

/** Bedel rozetleri: yetmeyen kaynak kırmızı yazılır */
function Bedel({ bedel, eksik = {} }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {Object.entries(bedel).map(([k, m]) => (
        <span
          key={k}
          title={eksik[k] ? `${eksik[k]} ${KAYNAKLAR[k].ad} daha gerekiyor` : KAYNAKLAR[k].ad}
          className={`rounded-lg px-2 py-0.5 text-xs font-black tabular-nums ring-1 ${eksik[k] ? "bg-red-950/60 text-red-200 ring-red-400/50" : "bg-stone-900 text-amber-100 ring-amber-500/30"}`}
        >
          {KAYNAKLAR[k].ikon} {m}
        </span>
      ))}
    </span>
  );
}

const Odul = ({ huzur, puan }) => (
  <span className="text-xs font-bold text-emerald-300">
    +{huzur} 😊 · +{puan} ⭐
  </span>
);

function EserSecimi({ oyun, bolge, parsel, vazgec }) {
  const [secili, setSecili] = useState(null);
  const eserler = ESER_KODLARI.map((kod) => eserBilgisi(oyun.durum, kod)).filter((e) => !e.yer);
  const kur = async (kod) => {
    if (await oyun.vakifEseriKur(bolge.id, parsel, kod)) vazgec();
  };
  return (
    <div className="space-y-3 rounded-3xl bg-stone-950/85 p-3 ring-1 ring-amber-400/50 sm:p-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-display text-lg font-bold text-amber-100">Buraya ne kuralım?</h4>
        <button type="button" onClick={vazgec} className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-bold text-amber-100 ring-1 ring-amber-500/30">
          Vazgeç
        </button>
      </div>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {eserler.map((e) => {
          const acik = secili === e.kod;
          return (
            <li key={e.kod} className={`rounded-2xl p-3 ring-1 transition-colors ${acik ? "bg-teal-950/70 ring-teal-300/60" : "bg-stone-900/80 ring-amber-500/20"}`}>
              <button type="button" aria-expanded={acik} onClick={() => setSecili(acik ? null : e.kod)} className="flex w-full items-start gap-3 text-left">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-stone-950 text-2xl ring-1 ring-amber-500/40">{e.ikon}</span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block font-black text-amber-100">{e.ad}</span>
                  <span className="block text-xs leading-relaxed text-amber-200/80">{e.aciklama}</span>
                  <Bedel bedel={e.bedel} eksik={e.eksik} />
                </span>
              </button>
              {acik && (
                <div className="mt-3 space-y-3">
                  <blockquote className="rounded-xl bg-stone-950/70 px-3 py-2 text-sm leading-relaxed text-amber-50">
                    {e.not}
                    <footer className="mt-1 text-xs font-bold text-amber-300/80">{e.kaynak}</footer>
                  </blockquote>
                  <div className="flex items-center justify-between gap-2">
                    <Odul huzur={ESER_HUZUR} puan={GAYRET_PUANLARI.eser} />
                    <button
                      type="button"
                      disabled={!e.kurulabilir || oyun.bekliyor}
                      onClick={() => kur(e.kod)}
                      className="varak-dugme rounded-xl px-4 py-2 text-sm font-black text-stone-950 disabled:opacity-45 disabled:grayscale"
                    >
                      {e.kurulabilir ? "Kur" : "Kaynak yetmiyor"}
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function KoyGenislemePaneli({ oyun, bolgeId = null, parselNo = null }) {
  const { durum } = oyun;
  const ilk = bolgeId ?? GENISLEME_BOLGELERI.find((b) => !durum.genisleme?.acik?.includes(b.id))?.id ?? "guney";
  const [secili, setSecili] = useState(ilk);
  const [parsel, setParsel] = useState(parselNo);
  const bolge = bolgeBilgisi(durum, secili);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-stone-950/75 p-4 ring-1 ring-amber-500/30 sm:p-5">
        <p className="text-sm leading-relaxed text-amber-100">
          Köyünün çevresinde sisin altında bekleyen dört bölge var. Her birini açtığında yeni aileler yerleşir ve iki <b>vakıf eseri</b> kuracak yerin olur. Nereye ne
          kuracağına sen karar verirsin.
        </p>
        <p className="mt-2 text-xs font-bold text-amber-300">
          🗺️ {durum.genisleme?.acik?.length ?? 0} / {GENISLEME_BOLGELERI.length} mahalle · 🕌 {kurulanEserSayisi(durum)} / {ESER_KODLARI.length} eser
        </p>
      </div>

      <div role="tablist" aria-label="Bölgeler" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {GENISLEME_BOLGELERI.map((b) => {
          const bilgi = bolgeBilgisi(durum, b.id);
          return (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={secili === b.id}
              onClick={() => {
                setSecili(b.id);
                setParsel(null);
              }}
              className={`rounded-2xl px-3 py-2.5 text-left ring-1 transition-colors ${secili === b.id ? "bg-teal-900/70 ring-2 ring-amber-300" : "bg-stone-900/80 ring-amber-500/25"}`}
            >
              <span className="block text-sm font-black text-amber-100">{b.ad}</span>
              <span className={`text-xs font-bold ${bilgi.acik ? "text-emerald-300" : bilgi.acilabilir ? "text-amber-300" : "text-stone-400"}`}>
                {bilgi.acik ? `✓ Açık · ${bilgi.eserler.filter(Boolean).length}/2 eser` : bilgi.levelYeterli ? (bilgi.acilabilir ? "Açılmaya hazır" : "Kaynak topla") : `🔒 Level ${b.level}`}
              </span>
            </button>
          );
        })}
      </div>

      <section className="space-y-3 rounded-3xl bg-stone-950/75 p-4 ring-1 ring-amber-500/30 sm:p-5">
        <h3 className="font-display text-xl font-bold text-amber-100">{bolge.ad}</h3>
        <p className="text-sm leading-relaxed text-amber-200/85">{bolge.aciklama}</p>
        {!bolge.acik ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-stone-900/80 p-3 ring-1 ring-amber-500/20">
            <div className="space-y-1.5">
              <Bedel bedel={bolge.bedel} eksik={bolge.eksik} />
              <Odul huzur={GENISLEME_HUZUR} puan={GAYRET_PUANLARI.bolge} />
            </div>
            <button
              type="button"
              disabled={!bolge.acilabilir || oyun.bekliyor}
              onClick={() => oyun.koyuGenislet(bolge.id)}
              className="varak-dugme rounded-2xl px-5 py-2.5 text-sm font-black text-stone-950 disabled:opacity-45 disabled:grayscale"
            >
              {!bolge.levelYeterli ? `Level ${bolge.level}'de açılır` : bolge.acilabilir ? "Sisi dağıt, mahalleyi aç" : "Kaynak yetmiyor"}
            </button>
          </div>
        ) : (
          <>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {bolge.eserler.map((kod, i) => {
                const e = kod ? eserBilgisi(durum, kod) : null;
                return (
                  <li key={i} className="rounded-2xl bg-stone-900/80 p-3 ring-1 ring-amber-500/20">
                    {e ? (
                      <div className="flex items-start gap-3">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-stone-950 text-2xl ring-1 ring-amber-500/40">{e.ikon}</span>
                        <div className="min-w-0 space-y-1">
                          <p className="font-black text-amber-100">{e.ad}</p>
                          <p className="text-sm leading-relaxed text-amber-50/90">{e.not}</p>
                          <p className="text-xs font-bold text-amber-300/80">
                            {e.kaynak} · {e.deger}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setParsel(i)}
                        aria-pressed={parsel === i}
                        className={`flex w-full items-center gap-3 rounded-xl p-1 text-left ${parsel === i ? "ring-2 ring-amber-300" : ""}`}
                      >
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-dashed border-amber-400/60 text-2xl">🔨</span>
                        <span>
                          <span className="block font-black text-amber-100">{i + 1}. parsel boş</span>
                          <span className="block text-xs text-amber-200/80">Bir vakıf eseri kurmak için dokun</span>
                        </span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            {parsel !== null && !bolge.eserler[parsel] && <EserSecimi key={`${secili}-${parsel}`} oyun={oyun} bolge={bolge} parsel={parsel} vazgec={() => setParsel(null)} />}
          </>
        )}
      </section>
    </div>
  );
}
