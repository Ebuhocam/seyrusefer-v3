import { redirect } from "next/navigation";
import Link from "next/link";
import { aktifKullanici } from "@/lib/sunucu/oturum";
import { oyunAyarlariniGetir } from "@/lib/sunucu/ayarlarDeposu";
import { sinifDurumu } from "@/lib/sunucu/sinifDurumu";
import SinifDurumu from "../admin/SinifDurumu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Öğrencilerim — Seyrüsefer" };

async function danismanVerisi(kaId) {
  if (!kaId) return { sinif: [], simdi: 0 };
  return { sinif: await sinifDurumu(await oyunAyarlariniGetir(), { danismanKaId: kaId }), simdi: Date.now() };
}

// Danışman öğretmen: Kur'an Ajandam'da kendisine bağlı öğrencilerin Seyrüsefer'deki ilerlemesi
export default async function DanismanSayfasi() {
  const k = await aktifKullanici();
  if (!k) redirect("/giris");
  if (k.rol !== "danisman" && k.rol !== "admin") redirect("/");

  const veri = await danismanVerisi(k.ka_id);

  return (
    <main className="min-h-dvh bg-stone-950 p-4 text-amber-50 sm:p-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black text-amber-300">🧑‍🏫 Öğrencilerim</h1>
            <p className="text-xs text-amber-200/70">{k.ad} · Kur&apos;an Ajandam&apos;daki danışman öğrencilerin</p>
          </div>
          <Link href="/" className="varak-dugme rounded-2xl px-4 py-2 text-sm font-black">
            🏕️ Köyüme dön
          </Link>
        </header>

        {!k.ka_id ? (
          <section className="space-y-3 rounded-3xl bg-stone-900/90 p-5 text-sm ring-1 ring-stone-800">
            <p>Öğrencilerini görebilmen için Seyrüsefer hesabının Kur&apos;an Ajandam hesabına bağlı olması gerekiyor.</p>
            <a href="/api/ka/basla?amac=bagla" className="inline-block rounded-xl bg-emerald-800 px-4 py-2.5 font-black text-emerald-50 hover:bg-emerald-700">
              📖 Kur&apos;an Ajandam hesabımı bağla
            </a>
          </section>
        ) : (
          <>
            <SinifDurumu veri={veri} baslik="🧑‍🎓 Danışman öğrencilerim" />
            <p className="text-[11px] text-amber-200/60">
              Kur&apos;an Ajandam&apos;da sana bağlı olup Seyrüsefer&apos;de henüz köy kurmamış öğrenciler bu listede görünmez.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
