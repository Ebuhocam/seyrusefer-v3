// =============================================================
// SEYRÜSEFER — ÇALIŞMA, EMEK VE BEREKET ÜZERİNE AYET VE HADİSLER
// Her gün sıradaki bir tanesi "Günün Hikmeti" olur (tarlada ekim/hasattan, ormanda ağaç kesiminden
// sonra günde bir kez kendiliğinden açılır). Liste bitince başa döner. Mealler Diyanet mealine yakın, sade bir dille verilmiştir.
// Öğretmen metinleri buradan düzeltebilir ya da yenisini ekleyebilir.
// =============================================================

/** tur: "ayet" | "hadis" · baglam: hangi anda çıkacağı */
export const HIKMETLER = [
  // ---------- TOHUM EKİNCE ----------
  {
    baglam: "ekim",
    tur: "ayet",
    metin: "Ektiğiniz tohumu hiç düşündünüz mü? Onu siz mi bitiriyorsunuz, yoksa bitiren biz miyiz?",
    kaynak: "Vâkıa Sûresi, 63-64",
    not: "Biz tohumu eker, sular, emek veririz; onu yeşertip bereketlendiren ise Allah'tır.",
  },
  {
    baglam: "ekim",
    tur: "hadis",
    metin:
      "Bir Müslüman bir ağaç diker ya da bir ekin eker de ondan bir kuş, bir insan ya da bir hayvan yerse, bu onun için bir sadaka olur.",
    kaynak: "Buhârî, Hars, 1; Müslim, Müsâkât, 12",
    not: "Ektiğin her tohum, başkalarına da fayda verdikçe sana sevap kazandırır.",
  },
  {
    baglam: "ekim",
    tur: "hadis",
    metin: "Kıyamet kopuyor olsa bile birinizin elinde bir fidan varsa, onu dikmeye gücü yetiyorsa diksin.",
    kaynak: "Ahmed b. Hanbel, Müsned, III, 191",
    not: "Mü'min ümidini kaybetmez; son âna kadar faydalı bir iş yapmaya çalışır.",
  },
  {
    baglam: "ekim",
    tur: "ayet",
    metin:
      "Mallarını Allah yolunda harcayanların durumu, yedi başak bitiren ve her başakta yüz tane bulunan bir tohum gibidir. Allah dilediğine kat kat verir.",
    kaynak: "Bakara Sûresi, 261",
    not: "İyilik de bir tohum gibidir: bir tane ekersin, Allah çoğaltarak geri verir.",
  },
  {
    baglam: "ekim",
    tur: "hadis",
    metin: "Önce deveni bağla, sonra Allah'a tevekkül et.",
    kaynak: "Tirmizî, Kıyâmet, 60",
    not: "Tevekkül, elinden geleni yaptıktan sonra sonucu Allah'a bırakmaktır. Tohumu ektin, gerisi O'na emanet.",
  },
  {
    baglam: "ekim",
    tur: "ayet",
    metin:
      "Ölü toprak onlar için bir delildir. Biz onu dirilttik ve ondan taneler çıkardık da onlardan yiyorlar.",
    kaynak: "Yâsîn Sûresi, 33",
    not: "Kupkuru toprağın yeşermesi, Allah'ın kudretini her bahar yeniden gösterir.",
  },

  // ---------- HASAT EDİNCE ----------
  {
    baglam: "hasat",
    tur: "ayet",
    metin: "İnsan için ancak çalıştığının karşılığı vardır. Şüphesiz onun çalışması ileride görülecektir.",
    kaynak: "Necm Sûresi, 39-40",
    not: "Bugün topladığın mahsul, dün verdiğin emeğin karşılığı.",
  },
  {
    baglam: "hasat",
    tur: "hadis",
    metin:
      "Hiç kimse, kendi elinin emeğinden daha hayırlı bir lokma yememiştir. Allah'ın peygamberi Dâvûd da kendi elinin emeğini yerdi.",
    kaynak: "Buhârî, Büyû', 15",
    not: "Alın teriyle kazanılan rızık en temiz ve en bereketli rızıktır.",
  },
  {
    baglam: "hasat",
    tur: "ayet",
    metin: "Ürün verdiği zaman ürününden yiyin, hasat günü de hakkını verin ve israf etmeyin. Allah israf edenleri sevmez.",
    kaynak: "En'âm Sûresi, 141",
    not: "Bereketin şükrü, ihtiyacı olanla paylaşmak ve israf etmemektir.",
  },
  {
    baglam: "hasat",
    tur: "ayet",
    metin:
      "İnsan yediğine bir baksın! Biz yağmuru bolca yağdırdık. Sonra toprağı yardıkça yardık. Orada taneler, üzümler ve sebzeler bitirdik.",
    kaynak: "Abese Sûresi, 24-28",
    not: "Sofradaki her lokmada yağmurun, toprağın ve emeğin hikâyesi var. Şükredelim.",
  },
  {
    baglam: "hasat",
    tur: "ayet",
    metin: "Eğer şükrederseniz, elbette size nimetimi artırırım.",
    kaynak: "İbrâhîm Sûresi, 7",
    not: "Hasadın şükrü \"Elhamdülillah\" demek ve nimeti yerinde kullanmaktır.",
  },
  {
    baglam: "hasat",
    tur: "hadis",
    metin: "Allah'ım! Ümmetimin sabah erken saatlerde yaptığı işleri bereketli kıl.",
    kaynak: "Ebû Dâvûd, Cihâd, 79; Tirmizî, Büyû', 6",
    not: "İşini vaktinde yapanın emeği bereketlenir.",
  },

  // ---------- MAHSUL ÇÜRÜYÜNCE ----------
  {
    baglam: "curuk",
    tur: "hadis",
    metin:
      "Beş şey gelmeden önce beş şeyin kıymetini bil: ihtiyarlıktan önce gençliğin, hastalıktan önce sağlığın, fakirlikten önce zenginliğin, meşguliyetten önce boş vaktin ve ölümden önce hayatın.",
    kaynak: "Hâkim, el-Müstedrek, IV, 341",
    not: "Fırsatlar beklemez. Bu sefer mahsul çürüdü; bir dahakine vaktinde gel!",
  },
  {
    baglam: "curuk",
    tur: "hadis",
    metin: "İki nimet vardır ki insanların çoğu onlarda aldanmıştır: sağlık ve boş vakit.",
    kaynak: "Buhârî, Rikâk, 1",
    not: "Zamanı değerlendirmek de bir nimeti korumaktır.",
  },
  {
    baglam: "curuk",
    tur: "hadis",
    metin: "Allah katında amellerin en sevimlisi, az da olsa devamlı olanıdır.",
    kaynak: "Buhârî, Rikâk, 18; Müslim, Müsâfirîn, 218",
    not: "Her gün biraz emek, ara sıra çok emekten daha bereketlidir. Tarlana her gün uğra!",
  },
  {
    baglam: "curuk",
    tur: "ayet",
    metin: "Bir toplum kendi durumunu değiştirmedikçe Allah onların durumunu değiştirmez.",
    kaynak: "Ra'd Sûresi, 11",
    not: "Olan oldu; yeniden tohum ek ve bu sefer hasadı kaçırma!",
  },

  // ---------- ORMAN / ODUN ----------
  {
    baglam: "orman",
    tur: "hadis",
    metin:
      "Birinizin ipini alıp sırtında bir bağ odun getirip satması, insanlara el açmasından daha hayırlıdır.",
    kaynak: "Buhârî, Zekât, 50",
    not: "Kendi emeğiyle geçinmek insana onur kazandırır.",
  },
  {
    baglam: "orman",
    tur: "ayet",
    metin:
      "O, yeryüzünü sizin ayaklarınızın altına serendir. Haydi onun üzerinde dolaşın ve Allah'ın rızkından yiyin. Dönüş de ancak O'nadır.",
    kaynak: "Mülk Sûresi, 15",
    not: "Yeryüzünde çalışıp rızık aramak Allah'ın bize açtığı bir kapıdır.",
  },
  {
    baglam: "orman",
    tur: "hadis",
    metin:
      "Güçlü mü'min, zayıf mü'minden daha hayırlı ve Allah'a daha sevimlidir. Sana fayda verecek şeye sarıl, Allah'tan yardım iste ve acizlik gösterme.",
    kaynak: "Müslim, Kader, 34",
    not: "Gayret etmek de Allah'tan yardım istemek de mü'minin işidir.",
  },

  // ---------- GENEL ----------
  {
    baglam: "genel",
    tur: "ayet",
    metin: "Bir işi bitirince başka bir işe koyul ve yalnızca Rabbine yönel.",
    kaynak: "İnşirâh Sûresi, 7-8",
    not: "Mü'minin boş durması yoktur: bir iş biter, hayırlı bir başkası başlar.",
  },
  {
    baglam: "genel",
    tur: "ayet",
    metin: "Namaz kılınınca yeryüzüne dağılın ve Allah'ın lütfundan rızık arayın. Allah'ı çok anın ki kurtuluşa eresiniz.",
    kaynak: "Cuma Sûresi, 10",
    not: "İbadet ve çalışma birbirini tamamlar.",
  },
  {
    baglam: "genel",
    tur: "hadis",
    metin: "Allah, sizden biriniz bir iş yaptığında onu sağlam ve güzel yapmasını sever.",
    kaynak: "Taberânî, el-Mu'cemü'l-evsat, I, 275",
    not: "Yaptığın işi özenle yapmak da bir ibadettir.",
  },
  {
    baglam: "genel",
    tur: "hadis",
    metin: "Allah'ım! Acizlikten ve tembellikten sana sığınırım.",
    kaynak: "Buhârî, Daavât, 38; Müslim, Zikir, 50",
    not: "Peygamberimiz (s.a.s.) tembellikten Allah'a sığınırdı.",
  },
];

/**
 * Günün hikmeti: her gün (Türkiye saatine göre) listedeki sıradaki ayet/hadis çıkar,
 * gün boyu aynısı kalır; liste bitince başa döner. gunNo: kurallar.js trGunNo(simdi).
 */
export function gununHikmeti(gunNo) {
  const n = HIKMETLER.length;
  const i = ((Math.floor(Number(gunNo) || 0) % n) + n) % n;
  return HIKMETLER[i];
}

// Kart günde bir kez kendiliğinden açılır; sonrası "📖 Günün Hikmeti" düğmesiyle açılır.
const GOSTERIM_ANAHTARI = "seyrusefer_hikmet_gunu";
export function hikmetBugunGosterildiMi(gunNo) {
  try {
    return window.localStorage.getItem(GOSTERIM_ANAHTARI) === String(gunNo);
  } catch {
    return false;
  }
}
export function hikmetGosterildiIsaretle(gunNo) {
  try {
    window.localStorage.setItem(GOSTERIM_ANAHTARI, String(gunNo));
  } catch {
    // gizli sekme vb.: her seferinde gösterilir, sorun değil
  }
}
