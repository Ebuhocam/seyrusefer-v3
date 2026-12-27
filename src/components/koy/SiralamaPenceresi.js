"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { GAYRET_PUANLARI, KARAKTERLER } from "@/lib/oyun/sabitler";

const MADALYA = { 1: "🥇", 2: "🥈", 3: "🥉" };

const PUAN_REHBERI = [
  { ikon: "🌱", metin: "Tarlaya tohum ekmek", puan: `${GAYRET_PUANLARI.tohumEk} / parsel` },
  { ikon: "🌾", metin: "Mahsulü vaktinde toplamak", puan: `${GAYRET_PUANLARI.hasat} / parsel` },
  { ikon: "🪓", metin: "Kurumuş ağaç devirmek", puan: `${GAYRET_PUANLARI.agacKes} / ağaç` },
  { ikon: "⛏️", metin: "Taş Ocağı'nda kaya kırmak", puan: `${GAYRET_PUANLARI.kayaKir} / kaya` },
  { ikon: "📜", metin: "Görev (hadis, video, sınav, dava, namaz, aile)", puan: `${GAYRET_PUANLARI.gorev}` },
  { ikon: "🏮", metin: "İlim Yolu'nda yeni yıldız kazanmak", puan: `${GAYRET_PUANLARI.ilimYildizi} / yıldız` },
  { ikon: "🏮", metin: "İlim Yolu'nda günün ilk turunu bitirmek", puan: `${GAYRET_PUANLARI.ilimTuru}` },
  { ikon: "📚", metin: "Ders Köşesi'nde 30 dk çalışmak", puan: `${GAYRET_PUANLARI.ders}` },
  { ikon: "📬", metin: "Haberci'den mektubu almak", puan: `${GAYRET_PUANLARI.mektup}` },
  { ikon: "🏡", metin: "Komşu evini güzelleştirmek", puan: `${GAYRET_PUANLARI.komsu}` },
  { ikon: "🗺️", metin: "Köyü genişletip yeni mahalle açmak", puan: `${GAYRET_PUANLARI.bolge}` },
  { ikon: "🕌", metin: "Vakıf eseri kurmak", puan: `${GAYRET_PUANLARI.eser}` },
  { ikon: "👥", metin: "Köye yeni ahali yerleşmesi", puan: `${GAYRET_PUANLARI.misafir}` },
  { ikon: "🏛️", metin: "Bina kurmak / yükseltmek", puan: `${GAYRET_PUANLARI.binaSeviye} × seviye` },
  { ikon: "📈", metin: "Level atlamak", puan: `${GAYRET_PUANLARI.levelAtla}` },
];

/** Sıralamada tek satır (madalya, karakter, ad, level, puan) */
function Satir({ r, seciliGrup }) {
  const k = KARAKTERLER[r.karakter];
  return (
    <li
      className={`flex items-center gap-2.5 rounded-2xl px-2.5 py-2 ring-1 ${
        r.ben ? "bg-amber-500/20 ring-amber-400" : r.sira <= 3 ? "bg-stone-900/95 ring-amber-500/40" : "bg-stone-950/80 ring-stone-800"
      }`}
    >
      <span className="w-8 shrink-0 text-center text-lg font-black tabular-nums text-amber-200">
        {MADALYA[r.sira] ?? r.sira}
      </span>
      <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-stone-800 ring-1 ring-amber-500/30">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {k ? <img src={k.gorsel} alt="" className="h-full w-full object-contain" /> : "🙂"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-black text-amber-50">
          {r.ad} {r.ben && <span className="text-[11px] font-bold text-amber-300">(sen)</span>}
        </span>
        <span className="block text-[11px] text-amber-200/70">
          Level {r.level}
          {r.sinif && seciliGrup !== "sinif" ? ` · ${r.sinif}` : ""}
        </span>
      </span>
      <span className="shrink-0 rounded-xl bg-stone-800 px-2.5 py-1 text-sm font-black tabular-nums text-amber-200 ring-1 ring-amber-500/30">
        ⭐ {r.puan}
      </span>
    </li>
  );
}

export default function SiralamaPenceresi({ oyun, kapat }) {
  const [kapsam, setKapsam] = useState("hafta");
  const [grup, setGrup] = useState(null);
  const [veri, setVeri] = useState(null);
  const [hata, setHata] = useState(null);
  const [rehber, setRehber] = useState(false);
  const durum = oyun.durum;

  useEffect(() => {
    let iptal = false;
    const p = new URLSearchParams({ kapsam });
    if (grup) p.set("grup", grup);
    fetch(`/api/siralama?${p}`)
      .then((r) => r.json().then((j) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (iptal) return;
        if (!ok) setHata(j.hata ?? "Sıralama yüklenemedi");
        else {
          setHata(null);
          setVeri(j);
        }
      })
      .catch(() => !iptal && setHata("Sunucuya ulaşılamadı"));
    return () => {
      iptal = true;
    };
  }, [kapsam, grup]);

  const seciliGrup = grup ?? veri?.grup;
  // Kayıtlı haftalık puan geçen haftaya aitse bu hafta henüz 0'dır
  const buHafta = veri && Number(durum.puanHafta?.hafta) !== veri.hafta ? 0 : durum.puanHafta?.puan ?? 0;
  const benListede = veri?.liste?.some((r) => r.ben);

  const sekme = (aktif, onClick, etiket, kilitli = false) => (
    <button
      type="button"
      disabled={kilitli}
      onClick={onClick}
      className={`rounded-xl px-3 py-1.5 text-xs font-black transition disabled:opacity-35 ${
        aktif ? "varak-dugme" : "bg-stone-900 text-amber-100 ring-1 ring-stone-700 hover:bg-stone-800"
      }`}
    >
      {etiket}
    </button>
  );

  // Üst çubuğun kendi katmanına hapsolmasın, rehber kutusunun da üstünde görünsün diye body'ye taşınır
  return createPortal(
    <div
      className="pointer-events-auto fixed inset-0 z-[500] flex items-center justify-center bg-stone-950/85 p-3 backdrop-blur-sm sm:p-5"
      onClick={(e) => e.target === e.currentTarget && kapat()}
    >
      <div className="tezhip levha-ac flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-[1.75rem] text-amber-50">
        <div className="flex items-start justify-between gap-3 border-b border-stone-800 p-4 pb-3 sm:p-5 sm:pb-3">
          <div>
            <h3 className="font-display text-xl font-black text-amber-100 sm:text-2xl">🏆 Gayret Sıralaması</h3>
            <p className="text-xs text-amber-200/75">
              Senin puanın: <b className="text-amber-200">⭐ {durum.puan ?? 0}</b> · Bu hafta:{" "}
              <b className="text-amber-200">⭐ {buHafta}</b>
            </p>
          </div>
          <button
            type="button"
            onClick={kapat}
            className="shrink-0 rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-stone-700"
          >
            ✕ Kapat
          </button>
        </div>

        <div className="space-y-2 px-4 pt-3 sm:px-5">
          <div className="flex flex-wrap gap-1.5">
            {sekme(kapsam === "hafta", () => setKapsam("hafta"), "📅 Bu Hafta")}
            {sekme(kapsam === "genel", () => setKapsam("genel"), "🏅 Tüm Zamanlar")}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sekme(seciliGrup === "sinif", () => setGrup("sinif"), "🧑‍🎓 Sınıfım", veri && !veri.sinifVar)}
            {sekme(seciliGrup === "okul", () => setGrup("okul"), "🏫 Okulum", veri && !veri.okulVar)}
            {sekme(seciliGrup === "hepsi", () => setGrup("hepsi"), "🌍 Tüm Seyrüsefer")}
          </div>
          <p className="text-[11px] text-amber-200/65">
            {durum.cinsiyet === "kiz" ? "Kız öğrenciler" : "Erkek öğrenciler"} kendi aralarında sıralanır.
            {kapsam === "hafta" ? " Haftalık sıralama her pazartesi yeniden başlar." : ""}
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5">
          {hata ? (
            <p className="rounded-2xl bg-red-950/70 p-3 text-center text-xs text-red-100">{hata}</p>
          ) : !veri ? (
            <p className="p-6 text-center text-sm text-amber-200/70">Sıralama yükleniyor…</p>
          ) : veri.liste.length === 0 ? (
            <p className="p-6 text-center text-sm text-amber-200/70">Henüz puan toplayan yok. İlk sen ol!</p>
          ) : (
            <ol className="space-y-1.5">
              {veri.liste.map((r) => (
                <Satir key={`${r.sira}-${r.ad}-${r.puan}`} r={r} seciliGrup={seciliGrup} />
              ))}
              {!benListede && veri.ben && (
                <>
                  <li className="py-1 text-center text-xs text-amber-200/50">⋯</li>
                  <Satir r={veri.ben} seciliGrup={seciliGrup} />
                </>
              )}
            </ol>
          )}
        </div>

        <div className="border-t border-stone-800 px-4 py-2.5 sm:px-5">
          <button
            type="button"
            onClick={() => setRehber((v) => !v)}
            className="text-xs font-black text-amber-300 hover:text-amber-200"
          >
            {rehber ? "▾" : "▸"} ⭐ Gayret Puanı nasıl kazanılır?
          </button>
          {rehber && (
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {PUAN_REHBERI.map((p) => (
                <li key={p.metin} className="flex items-center justify-between gap-2 rounded-xl bg-stone-950/80 px-2.5 py-1.5 text-[11px] ring-1 ring-stone-800">
                  <span className="min-w-0">
                    {p.ikon} {p.metin}
                  </span>
                  <b className="shrink-0 text-amber-200">+{p.puan}</b>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
