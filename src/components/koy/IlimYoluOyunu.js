"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { KAYNAKLAR, LEVELLAR } from "@/lib/oyun/sabitler";
import { levelGorevTanimlari } from "@/lib/oyun/gorevler";
import { ILIM_DURAKLARI, ILIM_SORULARI, KANDIL_SAYISI, TUR_ADLARI, TUR_SORU_SAYISI, durakAcikMi, yildizHesapla } from "@/lib/oyun/ilimYolu";
import { sesCal } from "./ses";

// =============================================================
// İLİM YOLU — Mektep'teki soru oyunu
// Kervan on kandilli yolda ilerler: doğru cevap bir kandil yakar, yanlış cevap eldeki üç fenerden birini söndürür.
// Turu bitiren 1–3 yıldız alır. Puanı ve ödülü sunucu hesaplar.
// =============================================================

const karistir = (liste) => {
  const d = [...liste];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
};
const levelAdi = (l) => LEVELLAR.find((x) => x.no === l)?.gundem ?? "";

function Yildizlar({ adet, boy = "text-base" }) {
  return (
    <span className={`${boy} leading-none tracking-tight`} aria-label={`${adet} yıldız`}>
      {[1, 2, 3].map((i) => (
        <span key={i} aria-hidden="true" className={i <= adet ? "text-amber-300" : "text-stone-600"}>
          ★
        </span>
      ))}
    </span>
  );
}

/** Yol kenarındaki kandil / eldeki fener */
function Kandil({ yanik, boy = 22, renk = "#ffcf5a" }) {
  return (
    <svg width={boy} height={boy * 1.35} viewBox="0 0 20 27" aria-hidden="true" className="overflow-visible">
      {yanik && <circle cx="10" cy="15" r="12" fill={renk} opacity="0.28" />}
      <circle cx="10" cy="2.6" r="1.9" fill="none" stroke={yanik ? "#f7dd8a" : "#6b7591"} strokeWidth="1.1" />
      <path d="M10 4.5 14 9H6z" fill={yanik ? "#c98f2c" : "#4b5570"} stroke={yanik ? "#f7dd8a" : "#6b7591"} strokeWidth="1" strokeLinejoin="round" />
      <path d="M5.5 9h9l3 6-3 6.5h-9l-3-6.5z" fill={yanik ? renk : "#26314d"} stroke={yanik ? "#f7dd8a" : "#6b7591"} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M10 9v12.5M5.5 9l1.5 6-1.5 6.5M14.5 9 13 15l1.5 6.5" fill="none" stroke={yanik ? "#c98f2c" : "#4b5570"} strokeWidth="0.8" />
      {yanik && <path d="M10 11.5c2 2.4 2.2 4.2 0 6.2-2.2-2-2-3.8 0-6.2z" fill="#fff6d6" />}
      <path d="M7 21.5h6l-1.5 3h-3z" fill={yanik ? "#c98f2c" : "#4b5570"} />
    </svg>
  );
}

// Kervanın geçtiği yolun noktaları (viewBox 0 0 100 34)
const yolNoktasi = (i) => ({ x: 6 + (i / TUR_SORU_SAYISI) * 88, y: 23 - Math.sin((i / TUR_SORU_SAYISI) * Math.PI * 2.1) * 5.5 });

function KervanYolu({ ilerleme, yananlar }) {
  const n = Array.from({ length: TUR_SORU_SAYISI + 1 }, (_, i) => yolNoktasi(i));
  const cizgi = n.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  const k = yolNoktasi(ilerleme);
  return (
    <div className="relative aspect-[100/34] w-full overflow-hidden rounded-3xl ring-1 ring-amber-500/40" style={{ background: "linear-gradient(180deg,#0b1430 0%,#1d2b58 48%,#6b4a5e 78%,#c98a4e 100%)" }}>
      <svg viewBox="0 0 100 34" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {[[12, 5], [24, 9], [38, 4], [51, 8], [63, 3], [73, 9], [93, 6]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="0.35" fill="#fff3c9" />
        ))}
        <circle cx="85" cy="7" r="3" fill="#fbeab8" />
        <circle cx="86.3" cy="6.3" r="2.6" fill="#16224a" />
        <path d="M0 20 14 13l10 5 13-8 14 9 12-6 15 7 10-5 12 6v20H0z" fill="#2a2f52" />
        <path d="M0 24c14-6 24-4 37-1s26 0 38-3 18-1 25 1v14H0z" fill="#5a3f4a" />
        <path d="M0 29c18-4 34 1 52-1s32-5 48-2v9H0z" fill="#8a5a3f" />
        <path d={cizgi} fill="none" stroke="#e9c98c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
        <path d={cizgi} fill="none" stroke="#fff0c4" strokeWidth="0.35" strokeDasharray="1.2 1.2" opacity="0.8" />
      </svg>
      {n.slice(1).map((p, i) => (
        <span key={i} className="absolute -translate-x-1/2 -translate-y-full transition-transform duration-500" style={{ left: `${p.x}%`, top: `${((p.y - 1.5) / 34) * 100}%` }}>
          <Kandil yanik={yananlar[i]} boy={14} />
        </span>
      ))}
      <img
        src="/assets/binalar/seyyaherkek.webp"
        alt=""
        className="absolute w-[13%] -translate-x-1/2 -translate-y-[88%] object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)] transition-[left,top] duration-700 ease-out"
        style={{ left: `${k.x}%`, top: `${((k.y + 1.5) / 34) * 100}%` }}
      />
    </div>
  );
}

function Tur({ level, oyun, bitir }) {
  // Soru sırası ve şıkların yeri her turda değişir
  const [sorular, setSorular] = useState(() => karistir(ILIM_SORULARI[level]).map((s) => ({ ...s, secenekler: karistir(s.secenekler) })));
  const [sira, setSira] = useState(0);
  const [cevaplar, setCevaplar] = useState([]); // [{ no, secilen, dogruMu }]
  const [secilen, setSecilen] = useState(null);
  const [gizli, setGizli] = useState([]); // yarı yarıya ile kalkan şıklar
  const [joker, setJoker] = useState({ yari: 1, degistir: 1 });
  const [sonuc, setSonuc] = useState(null);
  const devamRef = useRef(null);
  const soruRef = useRef(null);

  const s = sorular[sira];
  const dogruSayisi = cevaplar.filter((c) => c.dogruMu).length;
  const yanlis = cevaplar.length - dogruSayisi;
  const fener = KANDIL_SAYISI - yanlis;
  let seri = 0;
  for (let i = cevaplar.length - 1; i >= 0 && cevaplar[i].dogruMu; i--) seri++;

  const sec = (metin) => {
    if (secilen) return;
    const dogruMu = metin === s.dogru;
    setSecilen(metin);
    setCevaplar((c) => [...c, { no: s.no, secilen: metin, dogruMu }]);
    sesCal(dogruMu ? "toplama" : "hata");
  };
  useEffect(() => {
    if (secilen) devamRef.current?.focus({ preventScroll: true });
  }, [secilen]);

  const devam = async () => {
    if (fener < 0) return setSonuc({ tamam: false });
    if (cevaplar.length >= TUR_SORU_SAYISI) {
      const r = await oyun.ilimTuru(level, cevaplar.map((c) => [c.no, c.secilen]));
      setSonuc({ tamam: true, yildiz: yildizHesapla(dogruSayisi), ...(r ?? { hata: true }) });
      if (r) sesCal("insa");
      return;
    }
    setSira((i) => i + 1);
    setSecilen(null);
    setGizli([]);
    soruRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const yariYariya = () => {
    setGizli(karistir(s.secenekler.filter((x) => x !== s.dogru)).slice(0, 2));
    setJoker((j) => ({ ...j, yari: j.yari - 1 }));
  };
  const soruDegistir = () => {
    // Sıradaki soru, listenin sonundaki yedekle yer değiştirir
    setSorular((l) => {
      const y = [...l];
      const son = y.length - 1;
      [y[sira], y[son]] = [y[son], y[sira]];
      return y;
    });
    setGizli([]);
    setJoker((j) => ({ ...j, degistir: j.degistir - 1 }));
  };

  if (sonuc) {
    const yanlislar = cevaplar.filter((c) => !c.dogruMu).map((c) => ({ ...c, s: ILIM_SORULARI[level][c.no] }));
    return (
      <div className="space-y-4">
        <div className="levha-ac rounded-3xl bg-stone-950/85 p-5 text-center ring-1 ring-amber-400/50">
          {sonuc.tamam ? (
            <>
              <Yildizlar adet={sonuc.yildiz} boy="text-5xl" />
              <h3 className="font-display mt-2 text-2xl font-bold text-amber-100">{sonuc.yildiz === 3 ? "Maşallah, hepsi doğru!" : "Kervan durağa ulaştı!"}</h3>
              <p className="mt-1 text-sm text-amber-100/90">
                {TUR_SORU_SAYISI} sorudan <b>{dogruSayisi}</b> doğru.
              </p>
              {sonuc.hata ? (
                <p className="mt-2 text-sm font-bold text-red-300">Sonuç kaydedilemedi; internetini kontrol edip turu yeniden dene.</p>
              ) : (
                <p className="mt-3 flex flex-wrap justify-center gap-2 text-sm font-black text-emerald-200">
                  {sonuc.puan > 0 && <span className="rounded-xl bg-emerald-900/50 px-3 py-1 ring-1 ring-emerald-400/40">+{sonuc.puan} ⭐ Gayret</span>}
                  {Object.entries(sonuc.odul ?? {}).map(([k, m]) => (
                    <span key={k} className="rounded-xl bg-emerald-900/50 px-3 py-1 ring-1 ring-emerald-400/40">
                      +{m} {KAYNAKLAR[k].ikon}
                    </span>
                  ))}
                  {!sonuc.yeniYildiz && <span className="text-xs font-bold text-amber-200/80">Bu durakta en iyi sonucun duruyor; yıldızını artırırsan yeni ödül gelir.</span>}
                </p>
              )}
            </>
          ) : (
            <>
              <span className="inline-flex gap-2">
                {[1, 2, 3].map((i) => (
                  <Kandil key={i} yanik={false} boy={30} />
                ))}
              </span>
              <h3 className="font-display mt-2 text-2xl font-bold text-amber-100">Fenerler söndü</h3>
              <p className="mt-1 text-sm text-amber-100/90">Kervan mola verdi. Aşağıdaki cevaplara bir bak, sonra yeniden yola çık.</p>
            </>
          )}
        </div>
        {yanlislar.length > 0 && (
          <section className="space-y-2">
            <h4 className="text-sm font-black text-amber-200">Bunları bir daha okuyalım</h4>
            {yanlislar.map((c) => (
              <div key={c.no} className="rounded-2xl bg-stone-900/80 p-3 text-sm leading-relaxed ring-1 ring-amber-500/25">
                <p className="font-bold text-amber-100">{c.s.soru}</p>
                <p className="mt-1 font-black text-emerald-300">✓ {c.s.dogru}</p>
                <p className="mt-1 text-amber-100/80">{c.s.aciklama}</p>
              </div>
            ))}
          </section>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => bitir(false)} className="rounded-2xl bg-stone-800 py-3 text-sm font-black text-amber-100 ring-1 ring-amber-500/40">
            Duraklara dön
          </button>
          <button type="button" onClick={() => bitir(true)} className="varak-dugme rounded-2xl py-3 text-sm font-black text-stone-950">
            Yeniden yola çık
          </button>
        </div>
      </div>
    );
  }

  const cevaplandi = Boolean(secilen);
  const dogruMu = secilen === s.dogru;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => bitir(false)} className="rounded-xl bg-stone-900/80 px-3 py-1.5 text-xs font-bold text-amber-100 ring-1 ring-amber-500/30">
          ← Duraklar
        </button>
        <span className="text-xs font-black text-amber-200">
          {Math.min(sira + 1, TUR_SORU_SAYISI)} / {TUR_SORU_SAYISI}
          {seri >= 3 && <span className="ml-2 rounded-full bg-amber-500/25 px-2 py-0.5 text-amber-200 ring-1 ring-amber-400/50">{seri} doğru üst üste!</span>}
        </span>
        <span className="flex items-center gap-1" aria-label={`${Math.max(0, fener)} fener kaldı`}>
          {Array.from({ length: KANDIL_SAYISI }, (_, i) => (
            <Kandil key={i} yanik={i < fener} boy={17} renk="#7be0c8" />
          ))}
        </span>
      </div>
      <KervanYolu ilerleme={cevaplar.length} yananlar={cevaplar.map((c) => c.dogruMu)} />

      <div ref={soruRef} key={`${s.no}`} className="levha-ac space-y-3 rounded-3xl bg-stone-950/80 p-4 ring-1 ring-amber-500/40 sm:p-5">
        <span className="rounded-full bg-teal-900/70 px-3 py-1 text-xs font-black text-teal-100 ring-1 ring-teal-300/40">{TUR_ADLARI[s.tur]}</span>
        <p className="text-base leading-relaxed font-bold text-amber-50 sm:text-lg">{s.soru}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {s.secenekler.map((m, i) => {
            const buDogru = cevaplandi && m === s.dogru;
            const buYanlis = cevaplandi && m === secilen && !dogruMu;
            const kalkti = gizli.includes(m);
            return (
              <li key={m}>
                <button
                  type="button"
                  disabled={cevaplandi || kalkti}
                  onClick={() => sec(m)}
                  className={`flex h-full w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm leading-snug font-bold ring-1 transition ${
                    buDogru
                      ? "bg-emerald-700 text-white ring-2 ring-emerald-200"
                      : buYanlis
                      ? "bg-red-800 text-white ring-2 ring-red-300"
                      : kalkti
                      ? "bg-stone-900/40 text-transparent ring-stone-800"
                      : cevaplandi
                      ? "bg-stone-900/60 text-amber-100/60 ring-stone-700"
                      : "bg-stone-900 text-amber-50 ring-amber-500/35 hover:bg-stone-800 active:scale-[0.99]"
                  }`}
                >
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-black ${kalkti ? "bg-stone-800/40" : "bg-amber-500/20 text-amber-200"}`}>{"ABCD"[i]}</span>
                  <span>{m}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {cevaplandi ? (
          <div role="status" className={`space-y-3 rounded-2xl p-3 ring-1 ${dogruMu ? "bg-emerald-950/60 ring-emerald-400/40" : "bg-red-950/40 ring-red-400/40"}`}>
            <p className="text-sm leading-relaxed text-amber-50">
              <b className={dogruMu ? "text-emerald-300" : "text-red-200"}>{dogruMu ? "Doğru! " : fener >= 0 ? "Bir fener söndü. " : "Son fener de söndü. "}</b>
              {s.aciklama}
            </p>
            <button ref={devamRef} type="button" disabled={oyun.bekliyor} onClick={devam} className="varak-dugme w-full rounded-2xl py-3 text-sm font-black text-stone-950 disabled:opacity-60">
              {fener < 0 || cevaplar.length >= TUR_SORU_SAYISI ? "Turu bitir" : "Yola devam"}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!joker.yari} onClick={yariYariya} className="rounded-xl bg-stone-900 px-3 py-2 text-xs font-black text-amber-100 ring-1 ring-amber-500/40 disabled:opacity-40">
              ✂️ İki şıkkı kaldır
            </button>
            <button type="button" disabled={!joker.degistir || sorular.length <= TUR_SORU_SAYISI} onClick={soruDegistir} className="rounded-xl bg-stone-900 px-3 py-2 text-xs font-black text-amber-100 ring-1 ring-amber-500/40 disabled:opacity-40">
              🔄 Soruyu değiştir
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function IlimYoluOyunu({ oyun }) {
  const { durum } = oyun;
  const [tur, setTur] = useState(null); // { level, kez }
  const yildizlar = durum.ilimYolu?.yildizlar ?? {};
  const duraklar = useMemo(
    () =>
      ILIM_DURAKLARI.map((l) => {
        const hadis = levelGorevTanimlari(l, oyun.ayarlar).find((t) => t.kod === "hadis") ?? null;
        return { level: l, acik: durakAcikMi(durum, l, hadis), hadisBekliyor: l === durum.level && Boolean(hadis) };
      }),
    [durum, oyun.ayarlar]
  );
  const toplam = Object.values(yildizlar).reduce((a, b) => a + b, 0);
  const siradaki = duraklar.findLast((d) => d.acik && (yildizlar[d.level] ?? 0) < 3)?.level;

  if (tur) return <Tur key={`${tur.level}-${tur.kez}`} level={tur.level} oyun={oyun} bitir={(tekrar) => setTur(tekrar ? { level: tur.level, kez: tur.kez + 1 } : null)} />;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-stone-950/75 p-4 ring-1 ring-amber-500/30">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-amber-100">İlim Yolu</h3>
          <span className="rounded-full bg-amber-500/20 px-3 py-1 text-sm font-black text-amber-200 ring-1 ring-amber-400/40">
            ★ {toplam} / {ILIM_DURAKLARI.length * 3}
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-amber-100/90">
          Okuduğun hadislerden, mektuplardan ve videolardan on soru. Her doğru cevap yolda bir kandil yakar. Üç fenerin var; dördüncü yanlışta kervan mola verir.
        </p>
      </div>
      <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {duraklar.map((d) => {
          const y = yildizlar[d.level] ?? 0;
          return (
            <li key={d.level}>
              <button
                type="button"
                disabled={!d.acik}
                onClick={() => setTur({ level: d.level, kez: 0 })}
                className={`flex h-full w-full flex-col items-center gap-1.5 rounded-3xl px-2 py-3 text-center ring-1 transition ${
                  d.level === siradaki ? "bg-teal-900/70 ring-2 ring-amber-300" : d.acik ? "bg-stone-900/85 ring-amber-500/35 hover:bg-stone-800" : "bg-stone-950/60 ring-stone-700"
                }`}
              >
                <Kandil yanik={y > 0} boy={26} renk={y === 3 ? "#ffcf5a" : "#7be0c8"} />
                <span className="text-xs font-black text-amber-300">{d.level}. durak</span>
                <span className={`text-sm leading-tight font-bold ${d.acik ? "text-amber-50" : "text-stone-400"}`}>{levelAdi(d.level)}</span>
                {d.acik ? <Yildizlar adet={y} /> : <span className="text-xs font-bold text-stone-400">{d.hadisBekliyor ? "Önce hadisleri oku" : `🔒 Level ${d.level}`}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
