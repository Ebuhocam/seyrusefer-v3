"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { KOMSU_EV_IDLERI, KOMSU_MAMUR_HUZUR, KOMSU_ODALARI, KOMSU_ODA_MAKS, BINALAR } from "@/lib/oyun/sabitler";
import { komsuOdasi, komsuSozu } from "./ev3d/komsu";
import EvOdasi3D from "./EvOdasi3D";
import { EvCizimi, KomsuOdaKartlari } from "./KomsuEviCizimi";
import KomsuOdaPaneli, { ODA_SIRASI, SeviyeNoktalari } from "./KomsuOdaPaneli";

// =============================================================
// KOMŞU ZİYARETİ (3B): öğrenci komşunun üç odasını kendi gözünden gezer ve güzelleştirir
// - Odadaki bütün parçalar odanın seviyesine göre kurulur (ev3d/komsu.js)
// - 3B açılmayan cihazda kesit resmi ve oda kartları gelir (KomsuEviCizimi.js)
// =============================================================

const KOMSU_ADLARI = ["Hasan Amca", "Ayşe Teyze", "Demirci Ali", "Fatma Nine", "Çoban Yusuf"];
const HANE_EKI = ["nın", "nin", "nin", "nin", "un"];
/** Odaya "geç" derken: Mutfağa geç, Banyoya geç… */
const ODAYA = { yatak: "Yatak Odasına", mutfak: "Mutfağa", banyo: "Banyoya" };

export default function KomsuEviTasarim({ binaId, oyun }) {
  const [oda, setOda] = useState("yatak");
  const [panelAcik, setPanelAcik] = useState(false);
  const [onizle, setOnizle] = useState(false); // bir sonraki seviye odada bedava görünür
  const [panelPay, setPanelPay] = useState(null);
  const [parlayan, setParlayan] = useState(null);
  const [chip, setChip] = useState(null);
  const [ucBoyutYok, setUcBoyutYok] = useState(false);
  const odaRef = useRef(null);
  const zamanlayicilar = useRef([]);
  const sayac = useRef(0);

  useEffect(() => {
    const liste = zamanlayicilar.current;
    return () => liste.forEach((t) => clearTimeout(t));
  }, []);

  const evSirasi = Math.max(0, KOMSU_EV_IDLERI.indexOf(binaId));
  const komsu = KOMSU_ADLARI[evSirasi];
  const evAdi = BINALAR?.[binaId]?.ad ?? "Komşu Evi";
  const ham = oyun?.durum?.komsuEvleri?.[binaId] ?? {};
  const seviyeler = {};
  for (const k of ODA_SIRASI) seviyeler[k] = Math.max(0, Math.min(KOMSU_ODA_MAKS, Number(ham[k]) || 0));
  const toplam = ODA_SIRASI.reduce((t, k) => t + seviyeler[k], 0);
  const toplamMaks = ODA_SIRASI.length * KOMSU_ODA_MAKS;
  const mamur = toplam >= toplamMaks;
  const envanter = oyun?.durum?.envanter ?? {};
  const bekliyor = Boolean(oyun?.bekliyor);

  const tanim = useMemo(() => komsuOdasi(binaId, oda, `🚪 ${KOMSU_ODALARI[oda].ikon} ${ODAYA[oda]} giriyorsun…`), [binaId, oda]);
  const gosterilenSeviye = Math.min(KOMSU_ODA_MAKS, seviyeler[oda] + (panelAcik && onizle ? 1 : 0));
  // Odadaki bütün parçalar aynı seviyede; ev sahibinin köşesi (imza) hep yerinde
  const esyalar = useMemo(() => Object.fromEntries(tanim.sira.map((yer) => [yer, yer === "imza" ? 0 : gosterilenSeviye])), [tanim, gosterilenSeviye]);

  const odayaGec = (k) => {
    setOnizle(false);
    setOda(k);
  };
  const siradaki = ODA_SIRASI[(ODA_SIRASI.indexOf(oda) + 1) % ODA_SIRASI.length];

  const guzellestir = async (kod) => {
    const sonuc = await oyun.komsuEviGuzellestir(binaId, kod);
    if (!sonuc) return;
    setOnizle(false);
    setParlayan(kod);
    setChip({ n: sonuc.huzur ?? 1, mamur: Boolean(sonuc.mamur), id: ++sayac.current });
    zamanlayicilar.current.push(setTimeout(() => setParlayan(null), 1300), setTimeout(() => setChip(null), 2600));
  };

  const panelAc = () => {
    setOnizle(false);
    setPanelAcik(true);
  };
  const panelKapat = () => {
    setOnizle(false);
    setPanelAcik(false);
  };
  const varinca = (yer) => {
    if (yer === "kapi") odayaGec(siradaki);
    else if (yer === "imza") oyun.setMesaj({ tur: "tamam", metin: komsuSozu(binaId) });
  };
  const boyDegisti = useCallback((px) => setPanelPay(px), []);

  const etiketler = {
    kapi: (
      <span className="flex flex-col items-center rounded-2xl bg-stone-900/90 px-2.5 py-1 text-[11px] font-black whitespace-nowrap text-amber-100 shadow-xl ring-2 ring-amber-400/80">
        <span className="text-lg leading-tight" aria-hidden="true">🚪</span>
        {KOMSU_ODALARI[siradaki].ikon} {ODAYA[siradaki]} geç
      </span>
    ),
  };

  const chipYazi = chip && (
    <div
      key={chip.id}
      className="pointer-events-none absolute top-16 left-1/2 z-40 -translate-x-1/2 rounded-full bg-amber-300 px-4 py-1.5 text-sm font-bold whitespace-nowrap text-stone-900 shadow-lg motion-safe:animate-bounce"
      role="status"
    >
      +{chip.n} 😊 Huzur{chip.mamur ? " · 🏡 Mamur Ev!" : ""}
    </div>
  );

  return (
    <section className="relative space-y-4">
      <div className="tezhip rounded-3xl p-4 sm:p-5">
        <h2 className="font-display text-xl text-amber-100 sm:text-2xl">🏘️ {evAdi} · Komşu Ziyareti</h2>
        <p className="mt-1 text-sm font-semibold text-amber-200">
          {komsu}&apos;{HANE_EKI[evSirasi]} Hanesi
        </p>
        <p className="mt-2 text-sm leading-relaxed text-amber-100/90">
          Komşun evini güzelleştirmek için senden yardım istiyor. Her iyileştirme köye +1 😊 Huzur getirir; üç oda da
          tamamlanınca +{KOMSU_MAMUR_HUZUR} Huzur daha!
        </p>
        {typeof oyun?.durum?.mutluluk === "number" && (
          <p className="mt-2 text-xs text-amber-200/80">Köyün huzuru: %{Math.round(oyun.durum.mutluluk)} 😊</p>
        )}
      </div>

      {ucBoyutYok ? (
        <>
          <div className="tezhip relative rounded-3xl p-4 sm:p-5">
            {chipYazi}
            <EvCizimi seviyeler={seviyeler} secili={oda} onSec={setOda} parlayan={parlayan} binaId={binaId} />
          </div>
          <KomsuOdaKartlari
            seviyeler={seviyeler}
            envanter={envanter}
            bekliyor={bekliyor}
            secili={oda}
            onSec={setOda}
            onGuzellestir={(kod) => {
              setOda(kod);
              guzellestir(kod);
            }}
          />
        </>
      ) : (
        <EvOdasi3D
          key={tanim.kod}
          ref={odaRef}
          tanim={tanim}
          className="h-[68vh] min-h-[460px] max-h-[720px] kisa:h-[calc(100dvh-4.5rem)]! kisa:min-h-0!"
          esyalar={esyalar}
          tasarimYeri={panelAcik ? "oda" : null}
          panelPay={panelPay}
          etiketler={etiketler}
          onVar={varinca}
          onAcilamadi={() => {
            panelKapat();
            setUcBoyutYok(true);
          }}
        >
          {!panelAcik && (
            <>
              {/* Odalar arasında geçiş */}
              <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex justify-center gap-1.5">
                {ODA_SIRASI.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={k === oda}
                    onClick={() => k !== oda && odayaGec(k)}
                    className={`pointer-events-auto min-w-0 rounded-xl px-2.5 py-1.5 text-center text-[11px] leading-tight font-black shadow-xl sm:px-4 sm:text-xs ${
                      k === oda ? "varak-dugme" : "ust-levha text-amber-100 hover:brightness-125"
                    }`}
                  >
                    <span className="block truncate">
                      {KOMSU_ODALARI[k].ikon} {KOMSU_ODALARI[k].ad}
                    </span>
                    <SeviyeNoktalari seviye={seviyeler[k]} />
                  </button>
                ))}
              </div>
              <div className="absolute right-3 bottom-4 z-30 flex max-w-[62%] flex-col items-end gap-1.5">
                <span className="ust-levha pointer-events-none rounded-xl px-3 py-1.5 text-right text-[11px] leading-snug font-bold text-amber-100/90">
                  {KOMSU_ODALARI[oda].seviyeler[seviyeler[oda]]}
                </span>
                <button type="button" onClick={panelAc} className="varak-dugme rounded-2xl px-4 py-2.5 text-xs sm:text-sm">
                  {seviyeler[oda] >= KOMSU_ODA_MAKS ? "🌟 Bu Oda Tamam" : "✨ Odayı Güzelleştir"}
                </button>
              </div>
            </>
          )}

          {parlayan && (
            <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_50%_40%,rgba(253,224,130,.75),rgba(251,191,36,.18)_60%,transparent)] motion-safe:animate-pulse" aria-hidden="true" />
          )}
          {chipYazi}

          {panelAcik && (
            <KomsuOdaPaneli
              seviyeler={seviyeler}
              oda={oda}
              onOda={(k) => k !== oda && odayaGec(k)}
              envanter={envanter}
              onizle={onizle}
              onOnizle={setOnizle}
              onGuzellestir={() => guzellestir(oda)}
              onKapat={panelKapat}
              bekliyor={bekliyor}
              onBoy={boyDegisti}
            />
          )}
        </EvOdasi3D>
      )}

      <div className="tezhip rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between text-sm text-amber-100">
          <span className="font-display">Ev güzelliği: {toplam} / {toplamMaks}</span>
          <span aria-hidden="true">{mamur ? "🌟" : "🏠"}</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-stone-800" role="progressbar" aria-valuemin={0} aria-valuemax={toplamMaks} aria-valuenow={toplam}>
          <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-[width] duration-700" style={{ width: `${(toplam / toplamMaks) * 100}%` }} />
        </div>
        {mamur && (
          <div className="mt-3 rounded-2xl bg-amber-300/15 p-3 text-center text-sm font-semibold text-amber-100 ring-1 ring-amber-300/60">
            🏡 Mamur Ev! Komşun sana dua ediyor.
          </div>
        )}
      </div>
    </section>
  );
}
