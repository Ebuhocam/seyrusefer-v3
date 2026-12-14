import { hata } from "@/lib/sunucu/api";

// Doğrudan kayıt kapalı: yeni köyler yalnızca Kur'an Ajandam izniyle kurulur (/api/ka/basla?amac=kayit)
export async function POST() {
  return hata("Kayıt yalnızca Kur'an Ajandam ile yapılabilir.", 403);
}
