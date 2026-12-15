import Link from "next/link";
import KartKabugu from "./KartKabugu";

// Kök düzen çerez okuduğu için dinamik üretim (statik üretim Cloudflare'de 500 verebiliyor)
export const dynamic = "force-dynamic";

export default function SayfaBulunamadi() {
  return (
    <KartKabugu baslik="Sayfa Bulunamadı">
      <div className="space-y-4 text-center">
        <p className="text-sm leading-relaxed text-amber-100/85">
          Açmaya çalıştığın eski bir bağlantı olabilir. Seyrüsefer yenilendi — ana sayfadan devam edebilirsin.
        </p>
        <Link href="/" className="varak-dugme inline-block w-full rounded-2xl py-3 text-center text-base">
          🏠 Ana Sayfaya Git
        </Link>
      </div>
    </KartKabugu>
  );
}
