"use client";
import { useEffect, useRef } from "react";
import { EV_YERLERI, esyaBilgisi, evEsyaSayisi, yerDurumu } from "@/lib/oyun/evEsyalari";
import { KAYNAKLAR } from "@/lib/oyun/sabitler";

// =============================================================
// Kendi Evim — "Evini Döşe" paneli
// Eşyaya dokununca odada bedavaya denenir; kaynak yalnız "Satın Al" ile harcanır.
// =============================================================

function Bedel({ bedel, eksik = {} }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5">
      {Object.entries(bedel ?? {}).map(([k, m]) => (
        <span key={k} className={`whitespace-nowrap ${eksik[k] ? "text-rose-300" : ""}`} title={KAYNAKLAR[k].ad}>
          {m} {KAYNAKLAR[k].ikon}
        </span>
      ))}
    </span>
  );
}

export default function EsyaSecimPaneli({ durum, yer, onYer, denenen, onDene, onKullan, onKapat, bekliyor, onBoy }) {
  const kokRef = useRef(null);
  const cipRef = useRef(null);
  const tanim = EV_YERLERI.find((y) => y.id === yer);
  const secili = yerDurumu(durum.evEsyalari, yer).secili;
  const bakilan = denenen ?? secili;
  const b = esyaBilgisi(durum, yer, bakilan);
  const { alinan, toplam } = evEsyaSayisi(durum.evEsyalari);

  // Kamera, eşyayı panelin üstünde kalan boşluğa ortalasın
  useEffect(() => {
    const el = kokRef.current;
    const gozcu = new ResizeObserver(() => {
      // Yatay telefonda panel sağda durur, diğerlerinde altta
      const yanda = el.offsetHeight > el.parentElement.clientHeight * 0.85;
      onBoy(yanda ? { alt: 0, sag: el.offsetWidth } : { alt: el.offsetHeight, sag: 0 });
    });
    gozcu.observe(el);
    return () => gozcu.disconnect();
  }, [onBoy]);
  useEffect(() => {
    const kutu = cipRef.current;
    const cip = kutu?.querySelector("[aria-pressed=true]");
    if (cip) kutu.scrollTo({ left: cip.offsetLeft - kutu.clientWidth / 2 + cip.offsetWidth / 2, behavior: "smooth" });
  }, [yer]);

  const eksikYazi = b ? Object.entries(b.eksik ?? {}).map(([k, m]) => `${m} ${KAYNAKLAR[k].ad}`).join(", ") : "";

  return (
    <div ref={kokRef} className="ust-levha absolute inset-x-0 bottom-0 z-30 space-y-2 rounded-t-3xl p-2.5 text-amber-50 sm:p-3 kisa:inset-y-0 kisa:left-auto kisa:w-[54%] kisa:overflow-y-auto kisa:rounded-none">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h4 className="truncate text-xs font-black text-amber-200 sm:text-sm">
            🛋️ Evini Döşe <span className="font-bold text-amber-100/70">· {alinan}/{toplam} eşya</span>
          </h4>
          <p className="text-[11px] font-bold text-amber-100/85">
            {["erzak", "kereste", "tas"].map((k) => (
              <span key={k} className="mr-2.5 whitespace-nowrap">
                {KAYNAKLAR[k].ikon} {Math.floor(durum.envanter?.[k] ?? 0)}
              </span>
            ))}
          </p>
        </div>
        <button type="button" onClick={onKapat} className="varak-dugme shrink-0 rounded-xl px-3.5 py-2 text-xs">
          ✓ Bitti
        </button>
      </div>

      {/* Odadaki yerler */}
      <div ref={cipRef} className="relative flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:thin]">
        {EV_YERLERI.map((y) => (
          <button
            key={y.id}
            type="button"
            aria-pressed={y.id === yer}
            onClick={() => onYer(y.id)}
            className={`shrink-0 rounded-xl px-2.5 py-2 text-[11px] font-black whitespace-nowrap transition ${
              y.id === yer ? "varak-dugme" : "bg-stone-900 text-amber-100 ring-1 ring-stone-700 hover:bg-stone-800"
            }`}
          >
            {y.ikon} {y.ad}
          </button>
        ))}
      </div>

      {/* Seçenekler */}
      <div className="grid grid-cols-4 gap-1.5 kisa:grid-cols-2">
        {tanim.secenekler.map((s, i) => {
          const e = esyaBilgisi(durum, yer, i);
          const bakiliyor = i === bakilan;
          return (
            <button
              key={s.ad}
              type="button"
              aria-pressed={bakiliyor}
              onClick={() => onDene(i)}
              className={`flex min-w-0 flex-col gap-1 rounded-xl p-1.5 text-left transition ${
                bakiliyor ? "bg-amber-400/15 ring-2 ring-amber-400" : "bg-stone-900 ring-1 ring-stone-700 hover:bg-stone-800"
              }`}
            >
              <span
                className="relative block h-5 w-full rounded-lg ring-1 ring-black/40 sm:h-6"
                style={{ background: `linear-gradient(115deg, ${s.renk[0]} 0 55%, ${s.renk[1]} 55% 100%)` }}
              >
                {!e.levelYeterli && <span className="absolute inset-0 grid place-items-center rounded-lg bg-stone-950/55 text-[11px]">🔒</span>}
              </span>
              <span className="line-clamp-2 min-h-[2.1em] text-[10px] leading-[1.05] font-black sm:text-xs">{s.ad}</span>
              <span className="text-[10px] leading-tight font-bold text-amber-100/80 sm:text-[11px]">
                {e.kullaniliyor ? (
                  <span className="text-emerald-300">✓ Odanda</span>
                ) : e.benim ? (
                  <span className="text-sky-300">Senin</span>
                ) : !e.levelYeterli ? (
                  `Level ${s.level}`
                ) : (
                  <Bedel bedel={s.bedel} eksik={e.eksik} />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tek düğme: duruma göre ne yapılabileceğini söyler */}
      <div className="flex min-h-11 items-center">
        {b.kullaniliyor ? (
          <p className="w-full text-center text-[11px] font-bold text-amber-100/75">Bir eşyaya dokun, odanda nasıl durduğuna bedava bak.</p>
        ) : b.benim ? (
          <button type="button" disabled={bekliyor} onClick={() => onKullan(bakilan, false)} className="varak-dugme w-full rounded-xl px-3 py-2.5 text-xs sm:text-sm">
            🏠 Odama Koy: {b.ad}
          </button>
        ) : (
          <button
            type="button"
            disabled={bekliyor || !b.alinabilir}
            onClick={() => onKullan(bakilan, true)}
            className="varak-dugme w-full rounded-xl px-3 py-2.5 text-xs sm:text-sm"
          >
            {!b.levelYeterli ? (
              `🔒 Level ${b.level}'de açılır`
            ) : !b.alinabilir ? (
              `${eksikYazi} daha lazım`
            ) : (
              <>
                Satın Al · <Bedel bedel={b.bedel} />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
