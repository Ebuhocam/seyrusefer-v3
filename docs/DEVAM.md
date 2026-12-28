# Seyrüsefer v3 — Devam Notu (Handoff)

Son güncelleme: 28 Aralık 2026

Proje sahibi: Ebubekir Hoca (ortaokul DKAB öğretmeni). Kod yazmıyor, Türkçe konuşur; değişiklikleri sade Türkçeyle, ne işe yaradığını anlatarak açıkla. Komutları mümkünse sen çalıştır, onun yazması gerekiyorsa tam komutu ver.

## Referans dokümanlar
- [oyun_tasarim_dokumani.md](./oyun_tasarim_dokumani.md): oyun kuralları, 10 level, ekonomi
- [yol_haritasi.md](./yol_haritasi.md) · [kademeli_gelistirme_plani.md](./kademeli_gelistirme_plani.md)

## Yayın durumu (ÖNEMLİ)
- **Canlı:** https://seyrusefer.org ve www.seyrusefer.org → Cloudflare Worker `seyrusefer-v3` (17 Kasım'da eski `seyrusefer-app` Worker'ından devralındı; eski Worker ve eski `seyrusefer-db` silinmedi, dokunma).
- **Gizli ön izleme kapısı:** Worker'da `ONIZLEME_SIFRESI` secret'ı tanımlı → herkes "Köyümüz hazırlanıyor…" sayfasını görür (`src/app/Hazirlaniyor.js`, `src/lib/sunucu/onizleme.js`, `/api/onizleme`). Sağ alttaki soluk 🔒 ile şifre girilir, 60 günlük imzalı çerez. Siteyi herkese açmak için: `npx wrangler secret delete ONIZLEME_SIFRESI`. Yerelde secret yoksa kapı yoktur.
- **Bağlamalar:** D1 `seyrusefer-v3-db` (id `e23293e1-…`), R2 `seyrusefer-medya` (env.BUCKET, admin ses yüklemeleri), alan adları `wrangler.jsonc` → `routes`.
- **Geçişler:** 0001–0005 canlıda uygulandı. Yeni geçiş eklenirse: `npm run db:uzak`.
- **Derleme Windows'ta BOZUK çıkıyor** (OpenNext Windows'ta paketi yarım üretti → canlıda "Internal Server Error"). `npm run deploy`'u Windows'ta çalıştırma. Çözüm (kurulum aşamasında): GitHub `Ebuhocam/seyrusefer-v3` (dal `master`) → Cloudflare Workers Builds; build `npx opennextjs-cloudflare build`, deploy `npx wrangler deploy`. Hoca 17 Kasım gece `git add -A` yaptı; commit + push ve Cloudflare'de "Connect" adımı henüz doğrulanmadı. İlk iş: bunun çalıştığını kontrol et.
- `bun.lock` → `bun.lock.eski` yapıldı (OpenNext bun'ı seçip "bun bulunamadı" hatası veriyordu). `.gitignore`'da `bun.lock.eski` ve `open-next-paketi.zip` var.
- `public/sw.js` ve `public/service-worker.js`: eski sürümün service worker'ını ve önbelleğini temizleyip kendini kaldıran betik. Eski kullanıcılar temizlenene kadar kalsın.

## Alınan tasarım kararları (17 Kasım)
- **Ekonomi:** Bina bedelleri ~24 birim/gün/kaynak üretime göre yeniden dengelendi; 10 level ≈ 7–11 hafta. **`npm run denge`** (scripts/denge-testi.mjs) 6 öğrenci tipini gerçek kurallarla 10 level oynatır; bedel/görev değişince mutlaka çalıştır, "Tüm senaryolar oynanabilir ✓" bitmeli.
- **👥 İnsan harcanmaz**, "köyde en az N kişi" şartıdır (`SART_KAYNAKLARI`).
- **Taş ocağı her 20 saatte dolar** (`NOKTA_DOLUM_SAAT`); tarla 16 Aralık'tan beri ek-topla-çürü döngüsüyle çalışır (aşağıda). **İşçi hız değil verim verir:** yeni işçi, *bir sonraki ekimden* itibaren +%25; hazır bekleyen ürünü büyütmez (ilk gün Kıraathane'ye ulaşılamasın diye; ilk gün en fazla ~74 mahsul). Ekim anındaki işçi sayısı `sahaDurumu.tarlaIsci / madenIsci` içinde, D1'de `saha_*` satırlarının `envanter` sütununda saklanır.
- Yeni üretim alanı açılınca (ör. Lv2 Taş Ocağı) köye bedava bir usta gelir (tıkanmayı önler).
- **Gün sınırı Türkiye saati** (UTC+3, `trGunNo`, `oyunGunu`). Meydan olayı takvim gününe bağlı (gece yarısı yenilenir).
- Sınav/dava/namaz/meydan görevleri tek dokunuşla "yaptım" denemez (`BEYAN_GOREV_TURLERI`).
- **Haberci her gün mektup getirir** (`mektupGunu`, `mektupNo`, `mektupBugunAlindi`). Levelın ilk mektubu admin'deki aile mektubu, sonrakiler `GUNLUK_MEKTUPLAR` havuzu (12 mektup, her birinde "ailece konuşalım" sorusu). Aile görevi 3 gün (günde bir).
- **Niyet ve İhlas videosu** 2. gün hadisi okunmadan kilitli (`onKosul`). Video: YouTube IFrame API ile gömülür (`YoutubeOynatici.js`), ileri sarma korumalı, süre videodan alınır. Her levelın video bağlantısı ayrı girilir.
- **Rehber:** Tarla ve Orman ayrı adımlar; "Yapılacak İşler"de iş yapılmadan İlerle kilitli; ertesi gün "Tekrar hoş geldin"; "▾ Küçült" ile alt şeride iner, hedefe gidince kendiliğinden küçülür.
- **Aile Sofrası Oyunları** (Kendi Evim, `AileOyunlari.js`): Tabu (40 kart), Sessiz Sinema (30), Bilmece (15). Puan/kaynak vermez. İbadet ve kutsal şahsiyetler canlandırılmaz.
- Metinlerde "büyüklerini yanına çağır" değil "**ailenle bir araya gel**".
- **Oyun dikey oynanır**; yatay zorlama kaldırıldı (YatayMod.js kullanılmıyor, silinebilir). Yatayda `kisa:` Tailwind varyantı ile kompakt düzen var.
- **Harita:** zoom (tekerlek, iki parmak, + / − / Tümünü gör), işaretler `--isaret-olcek` ile küçülür. Köy her zaman gündüz (16 Aralık'ta gece kaldırıldı; `CanliKoySahnesi.js` `GUNDUZ_SAATI`, `?saat=21` demosu hâlâ çalışır). Nehir Kıraathane sağındaki kuru dere yatağında (`VadiDeresiKatmani`). Tarla ürünleri çizili tarlanın üstüne SVG ile (`TarlaUrunleri`), boş/yarı/dolu.
- **Ozan Dede sesi:** Admin → "Binalar, Ozan Dede & Haberci" → türkü başına "🎙️ MP3 yükle" (R2'ye gider, `/api/ses/[anahtar]`). Hoca AI ile seslendirtip yükleyecek. Ses yoksa tarayıcının en doğal Türkçe sesi.
- **Admin:** yalnızca `rol === "admin"` (veritabanına ilk kayıt olan hesap). Sınıf Durumu ve Çınar Altı Moderasyon sekmeleri var.
- **Tasarım dili "Tezhip":** lacivert mürekkep / altın varak / çini turkuazı / parşömen. Tailwind `stone/amber/emerald/red` globals.css'te bu paletle yeniden tanımlı. Yardımcı sınıflar: `tezhip`, `cetvel`, `parsomen`, `varak-dugme`, `ust-levha`, `levha-ac`. Yazı: Alegreya (başlık) + Alegreya Sans, yerel dosya (`src/app/fonts`). Tüm‑büyük harfli etiket kullanma.

## Açık işler / sıradaki adımlar
1. GitHub push + Cloudflare Workers Builds bağlantısını doğrula; ilk otomatik derlemenin başarılı olduğunu ve seyrusefer.org'un açıldığını kontrol et.
2. Gerçek telefonda doğrulanmayanlar: iki parmak zoom, Ozan Dede sesi/MP3, YouTube oynatıcı, 3D sahnelerde joystick + bakış aynı anda.
3. Kurulu evlerden baca dumanı / gece pencere ışığı yok (CanliKoySahnesi bina verisi almıyor; `binalar` prop'u eklenirse yapılabilir).
4. Doğrulanmamış uç durumlar: admin'de hatalı kayıttan sonra hata bandı, 9 kişilik birliğin dolması, bölge saldırısında beraberlik ekranı.

## Çalıştırma
- Yerel: `npm run dev` · yerel DB geçişleri: `npx wrangler d1 migrations apply seyrusefer-v3-db --local`
- Denge testi: `npm run denge` · Lint: `npx eslint src`
- Dev hileleri (yalnızca geliştirmede): POST `/api/oyun` `{eylem:"gelistirici", islem:"levelAyarla"|"kaynakEkle"|"zamanIlerlet"|"gorevleriIsaretle"|"sifirla", ...}`

## Faz 5 — Yeni öğrenci gibi baştan oynama (18 Kasım 2026)
1–3. gün arayüzden oynandı (Level 1 → Level 2 Ferman, Taş Ocağı ustası). Bulunan ve düzeltilenler:
- **Kıraathane 2. günde kurulamıyordu:** 3 günlük aile mektubu görevi bina şartıydı. Artık görevlerde `binaIcinEnAz: 1` var; bina için 1 okuma yeter, level atlamak için 3 gün gerekir (`binaSartiTamamMi`, `gorevler.js` + `Panel.js`).
- **Rehber sona gelince başa (Mektep'i kur) dönüyordu:** Sona "🎉 Level Atlamaya Hazırsın!" ve "🧭 Artık Köyün Sana Emanet!" adımları eklendi.
- **Rehber 3. gün hadisi atlıyordu:** Hadis adımı artık günlük (`tamam || bugunYapildi`). Üst levellarda o türde görev yoksa adım geçilir (`gorevYoksaVeyaTamam`), rehber takılmaz.
- **Haberci her gün Level 1'in ilk mektup başlığını gösteriyordu:** Başlık artık bugünün mektubu (`gununMektubu`).
- **Haberci adımı, mektup alınmadan "elinde" diyordu:** `mektupBugunAlindi` + `simdi`.
- **Üst bar Level 2'de iki satıra taşıyordu:** Sol grup tek satır, başlık kısalır; 320 px'de kaynak çubuğu kaydırılabilir.
- Küçük düzeltmeler: tanıtım-görüldü bayrağı, bildirim konumu, `sureYaz` süre yazımı, Çınar Altı meydan kurulana kadar salt okunur.
- **Açık not:** Level 2'de gelen bedava usta nüfusu 6/5 gösteriyor (Köy Evi 2 kurulunca düzelir).

## 18 Kasım 2026 — Faz A/B/C
- **Faz A:** Taş Ocağı 3 kaya; oynanan günlere göre sırayla kırma günü / Taş Avı (`TasAviOyunu.js`, `tasAvi`, `madenOyunModu`, kaynaklar satırı `maden_mod`). Her yerde "Tahta" → "Odun". Namaz görevi: günde en az bir vakit.
- **Faz B:** Kendi Evim → 📚 Ders Köşem (`DersCalismaKosesi.js`, `/api/ders`, tablo `ders_calisma`, ilk istekte kendiliğinden kurulur). Sayaç sunucu başlangıç saatine göre arka planda işler, öğrenci onaylar. En çok 60 dk. Günün her 30 dakikası +1 Huzur (günde en çok 4).
- **Faz C:** Komşu evleri (ev1–ev5) → 🏘️ Komşuyu Ziyaret Et (`KomsuEviTasarim.js`, `komsuEviGuzellestir`, kaynaklar satırları `komsu_ev1..5`). 3 oda × 3 seviye; her seviye +1 Huzur, ev tamamlanınca +2. Köy Meydanı'na 🕌 Köy Camii (namaz çetelesi).
- Cloudflare Workers Builds bağlı; `package-lock.json` Linux'ta üretilmeli (Windows kilidi `@emnapi` eksik bırakıyordu → `npm ci` hatası).

## 18 Kasım 2026 akşam — Birlik Meydanı (Faz 6 başlangıcı)
- Telefon performansı: `components/koy/grafikProfili.js` (piksel oranı, AA, gölge, 30 fps) tüm 3D sahnelerde.
- Birlik Alanı **Level 3**'te açılır (`BIRLIK_ACILIS_LEVEL = 3`). Çınar Altı köyden çıktı; Birlik Meydanı'nın ortasındaki Ulu Çınar'da, Level 3'teki herkese açık (`secim.tur === "cinarAlti"`).
- Yeni harita `public/assets/harita/birlik_alani.webp`; bina içleri `public/assets/mekanlar/*_ici.webp` + `BirlikMekanSahnesi.js` (tıklanır noktalar, yürüyen karakter).
- Binalar: Otağ (birlik), Ulu Cami (`CamiCemaatKutusu`), Medrese = Ortak Çalışma Salonu (`OrtakCalismaSalonu`, `/api/birlik/calisma`), Takas Merkezi (`TakasMerkezi`, `/api/birlik/takas`, emanetli teklif), Haberleşme Kulesi (birlik sohbeti + kötü söz filtresi `ekTablolar.kotuSozVarMi` + 🚩 şikâyet, 2 şikâyette gizlenir), Talimhane (`SancakTalimi`, `/api/birlik/talim`, `lib/oyun/talim.js`, soru bankası `lib/oyun/soruBankasi.js` 160 soru %50 DKAB).
- Yeni tablolar `lib/sunucu/ekTablolar.js` içinde ilk istekte kurulur (göç dosyası `migrations/0007_birlik_meydani.sql`).
- Eksik görseller: Talimhane ve Haberleşme Kulesi dış görünüşü (şimdilik oyun çadırı resmi / 🕊️ mühür).

## 14 Aralık 2026 — Açılış öncesi: e-posta, bildirim, PWA, harita performansı
- **Kayıt e-postalı:** 6 haneli kod ile doğrulama (`/dogrula`, Resend; günlük 100 / aylık 3000 sınırı — açılış günü çok kayıt gelirse dolabilir). Bir e-postaya en çok 3 hesap. Şifre sıfırlama e-postayla (`/sifremi-unuttum`). Eski hesaplar girişte e-posta ekler (7 gün "sonra" hakkı). Kullanım koşulları ve gizlilik sayfaları taslak (`src/lib/yasal.js`, `destek@seyrusefer.org` yönlendirmesi kontrol edilmeli).
- **Bildirim:** Firebase Cloud Messaging (proje `seyrusefer-afead`), her gün 17.30 hatırlatma (Cloudflare cron `30 14 * * *`, `custom-worker.js` → `/api/bildirim/gunluk`). Admin → "🔔 Bildirim Gönder" ile seçili öğrenciye/herkese. Gizli anahtarlar: `RESEND_API_KEY`, `FIREBASE_SERVICE_ACCOUNT` (Cloudflare secret).
- **PWA:** yükle düğmesi + iPhone yönergesi (`KurulumDavet.js`), simgeler `scripts/pwa-ikon-uret.mjs`.
- **Hafif mod** (`lib/hafifMod.js`, `HafifOlcer.js`): kare hızı düşük cihazda kendiliğinden açılır, üst bardaki ⚡ ile elle açılıp kapanır.
- **Harita kasmasının asıl sebepleri bulundu ve düzeltildi** (başsız Edge + CDP ile ölçüldü, eski/yeni yan yana):
  1. Dolu tarladaki ~280 başak SVG'si tüm haritayı kaplıyordu ve her karede yeniden hesaplanıp boyanıyordu → SVG artık yalnızca tarla kutusu kadar, salınım dış kutuda (ekran kartı yürütür).
  2. Köylüler her karede `left/top/z-index` değiştiriyordu (tüm harita düzeni + katmanlar baştan) → artık yalnızca `transform`; z-index ve yön yalnızca değişince yazılır, yön çevirme tuvalin içinde.
  3. Bütün canlı efektler tek ortak saatte, saniyede en çok 30 (zayıf cihazda 20) kez güncellenir; harita kaydırılırken/yakınlaştırılırken efektler bekler (`canliEfektleriBeklet`).
  4. Gün ışığı karışım katmanları (multiply/soft-light) ve gece ışıkları tuvali etkisizken (öğlen) gizlenir.
  5. Haritanın büyük gölgesi/çerçevesi ayrı öğe (`data-harita-cerceve`): haritanın içi her değiştiğinde 90 px'lik gölge yeniden çizilmiyor. Harita (`data-harita-tuval`) kalıcı ayrı ekran kartı katmanı (`will-change: transform`).
  6. Yakınlaştırma: hareket sürerken yalnızca CSS transform ile önizleme, hareket bitince gerçek boyut tek seferde uygulanır (tekerlek, çimdik, +/−/Tümünü gör).
  - Sonuç (1920×1080, prize takılı dizüstü): boşta 40-48 → 60 kare/sn, ana işlemci yükü ~%97 → ~%17; 4 kat yavaş işlemcide boşta 2-6 → 15-34 kare/sn; yakınlaştırma 13-22 → 27-34 kare/sn.
  - Bilinen: sonsuz CSS animasyonları (`animate-bounce` "Buraya Tıkla", boş arsadaki `animate-pulse`, başak salınımı) ekran kartında çalışsa bile tarayıcıyı her karede haritayı boyamaya zorluyor; gerekirse ortak saate taşınabilir. Rehberin harf harf yazımı da yazarken her harfte yeniden boyatıyor.

## 14 Aralık 2026 (akşam) — Kayıt artık yalnızca Kur'an Ajandam ile

- **Doğrudan kayıt kapalı** (`/api/auth/kayit` 403). Davet kodu ve normal kayıt şimdilik yok; sonra açılacak.
- **Akış:** `/api/ka/basla?amac=kayit|sifre|bagla` → Kur'an Ajandam `/seyrusefer/izin` (öğrenci KA bilgileriyle giriş yapar ya da oturumu varsa "İzin ver" der) → tek kullanımlık kod (5 dk) → `/api/ka/donus` → Seyrüsefer sunucusu kodu `KA_ANAHTAR` ile KA `/seyrusefer-api/dogrula`'ya sorar → ad, okul, sınıf, cinsiyet, danışman gelir (TC no / veli telefonu asla gelmez) → `/kuran-ajandam` formunda kullanıcı adı + Seyrüsefer şifresi + okul (Asfa Eğitim Kurumları / Diğer + okul adı zorunlu) + sınıf.
- **Şifre:** Seyrüsefer kendi şifresini tutar (her girişte KA'ya gitmek gerekmez). Unutan `/sifremi-unuttum` → "Kur'an Ajandam ile şifremi yenile" → yeni şifre; eski oturumlar kapanır. Eski hesaplar için e-postayla sıfırlama duruyor.
- **Eski hesaplar:** okul bilgisi yoksa girişte `/bilgilerim`'e yönlenir (okul, sınıf, danışman listesi KA'dan `/seyrusefer-api/danismanlar`). Oradan "Kur'an Ajandam hesabımı bağla" da yapılabilir. KA'ya bağlı hesaplar e-posta doğrulamasından muaf.
- **Danışman:** KA'da teacher/zumre/admin olan kişi kayıt olunca rolü `danisman` olur; oynar ve üst bardaki "Öğrencilerim" (`/danisman`) sayfasında `danisman_ka_id`'si kendisi olan öğrencilerin ilerlemesini görür. Yönetim panelindeki sınıf tablosu artık okul/sınıf/danışman da gösteriyor; rol listesine "Danışman" eklendi.
- **Veritabanı:** `migrations/0010_kuran_ajandam.sql` (ka_id, okul, sinif, danisman_ka_id, danisman_ad, ka_bekleyen tablosu).
- **Gizli değişkenler:** Seyrüsefer'de `KA_ANAHTAR`, Kur'an Ajandam'da `SEYRUSEFER_ANAHTAR` (ikisi aynı rastgele değer). İsteğe bağlı `KA_URL` (varsayılan https://app.kuranajandam.com) ve KA'da `SEYRUSEFER_URL` (varsayılan https://seyrusefer.org).
- **Kur'an Ajandam tarafı** (`kuran-ajandam-web` deposu): `src/handlers/seyrusefer.js`, `src/index.js` yönlendirmesi, öğrenci ve öğretmen başlığında "Seyrüsefer'e katıl" pusula düğmesi. KA, Workers Builds ile değil `npx wrangler deploy` ile yayınlanıyor.
- **Yerel test:** KA `npx wrangler dev --local --port 8787` (.dev.vars: SEYRUSEFER_ANAHTAR=yerel-test-anahtari, SEYRUSEFER_URL=http://localhost:3200); Seyrüsefer `KA_URL=http://localhost:8787 KA_ANAHTAR=yerel-test-anahtari npx next dev -p 3200`. Yerel KA test kullanıcıları: 101 / 102 / ogretmen1, şifre test1234.
- **Okul bazlı açma:** Kur'an Ajandam > Yönetim > Seyrüsefer Modülü'nde işaretlenen okullar (AppSettings.seyrusefer_schools). Düğme, kayıt izni ve danışman listesi yalnızca bu okullarda; KA sistem yöneticisi her zaman görür. Canlıda başlangıçta hiçbir okul açık değil.

## 16 Aralık 2026 (2) — Günün hikmeti, tek dokunuşla ekim, geçmiş puan

- **Hikmetler** (`src/lib/oyun/hikmetler.js`): Tevbe 105 çıkarıldı. Rastgele seçim yok; `gununHikmeti(trGunNo(simdi))` her gün listedeki sıradakini verir, liste bitince başa döner. Kart günde **bir kez** kendiliğinden açılır (tarayıcıda `seyrusefer_hikmet_gunu` anahtarı); sonra tarla ve orman üst şeridindeki "📖 Günün Hikmeti" düğmesiyle açılır. Diğer işlerde yalnız ödül süzülmesi görünür.
- **Hasattan sonra aynı parselde kalınır**: 3D hasat bitince sahne `mod: "ekim"` ile yeniden açılır, hasat ödülü orada süzülür; ekim bitince iki ödül birlikte gösterilir.
- **Ekim sırası**: "🌰 Tohumları Ek" tek dokunuş → `anim.mod = "ekiliyor"` (tohumlar sırayla karıklara düşer) → kendiliğinden `"sula"` → filizler. Evreler: kuru → ekiliyor → sulaniyor → tamam.
- **Geçmiş Gayret Puanı** (`src/lib/sunucu/gayretPuani.js`, `gecmisPuanEkle`): (level−1)×100 + bina yükseltmeleri (oyundaki gibi 20 × yeni seviye, başlangıç seviyeleri hariç) + bütün levellardaki görev ilerlemesi × 10. Hasat/ağaç/mektup geçmişi tutulmadığı için sayılmaz. Haftalık puana eklenmez. Bir kez yapılır: `kaynaklar.gayret_gecmis` satırı işarettir. Tetikleyiciler: `durumOku` (oyuncu girince, yalnız ona) ve `/api/siralama` (herkese).

## 16 Aralık 2026 — Gece yok, Gayret Puanı, kız/erkek ayrımı, yeni tarla, tek ekran üretim
- **Gece kaldırıldı:** Köy hep öğle aydınlığında (`CanliKoySahnesi.js`: `GERCEK_SAAT = false`, `GUNDUZ_SAATI = 12.5`). Rehber metinlerinde gece geçmiyor.
- **⭐ Gayret Puanı (mahsulden ayrı puan):** `GAYRET_PUANLARI` (sabitler.js): tohum ek 2, hasat 3, ağaç devir 4, kaya kır 3, görev 10 (dava/sınav/namaz/meydan dahil), mektup 3, komşu evi 5, göçmen 5, bina seviyesi başına 20, level atla 100, ders çalışma (huzur başına) 5. `puanEkle()` (eylemler.js) toplam + haftalık puanı yazar. Veritabanı geçişi YOK: `kaynaklar` tablosunda `gayret_puani` (envanter = toplam) ve `gayret_hafta` (envanter = haftalık, son_toplama = hafta no `trHaftaNo`, pazartesi başlar) satırları.
- **🏆 Sıralama:** üst çubukta 🏆 düğmesi → `SiralamaPenceresi.js` (portal ile body'ye açılır). `/api/siralama?kapsam=hafta|genel&grup=sinif|okul|hepsi`. Yalnızca öğrenciler ve aynı cinsiyet; ilk 50 + kendi sırası; adlar "Ahmet Y." diye kısaltılır.
- **Kız/erkek ayrımı (önceden YOKTU):** Cinsiyet karakterden çıkarılır (`oyuncu_karakter` satırındaki `KARAKTER_KODLARI` sırası; elif/bala/zeynep/meryem/defne/gulfem/asiye/erva/hira = kız). Birliğin cinsiyeti liderininki. `src/lib/sunucu/cinsiyet.js` (`cinsiyetSql`, `birlikCinsiyetSql`, `cinsiyetOf`) — SQL'e verilen sütun adı tabloyla nitelenmeli (`meydan_paylasimlari.kullanici_id` gibi). Ayrılanlar: birlik listesi/katılma (403), fetih haritası, birlikler arası çalışma sıralaması, talim haritası (kız hücreleri `kiz:` önekli), Çınar Altı akışı/yorum/beğeni, sıralama. Öğrenci karakterini yalnız kendi cinsiyetinden seçebilir. Eski karışık birlikler olduğu gibi kaldı.
- **Admin → Öğrenciler & Roller:** Cinsiyet ve ⭐ Puan sütunları. Cinsiyet düzeltme (`cinsiyetDegistir`; karakteri Ahmet/Elif yapar, birlikte başkası varsa birlikten çıkarır). **🔄 İlerlemeyi sıfırla** (`ilerlemeSifirla`, `onay: true` şart): köy, kaynaklar, görevler, puan, ders çalışma, talim, açık takaslar, birlik üyeliği silinir (lider ise liderlik devredilir, boş birlik silinir); hesap ve karakter kalır (`src/lib/sunucu/ogrenciYonetimi.js`). Yerelde denendi.
- **Yeni tarla döngüsü (Hay Day havası):** tohum ek → 20 saatte olgun → olgunlaştıktan sonra **36 saat** taze (`TARLA_TAZE_KALMA_SAAT`) → toplanmazsa çürür, hiçbir şey vermez; temizlenip yeniden ekilir. Son 6 saatte kırmızı "çürümek üzere" uyarısı (`TARLA_SOLMA_UYARI_SAAT`). `sahaDurumu.tarla[id]`: > 0 ekim zamanı, -1 boş (hasat sonrası), 0/yok hiç ekilmemiş = olgun (ilk hasat, çürümez). Kurallar `tarlaParselleriDurumu` (kurallar.js), eylemler `tarlaEk`, `tarlaHepsiniEk`, hasat `sahaHasat`/`sahaHepsiniTopla`. 24 saat denendi: bir gün girmeyen öğrencinin oyunu neredeyse iki katına uzuyordu (3 günde 1 girmeyen 76 → 146 gün), "işçi görevlendirmeyen" senaryosu sınırı aştı; 36 saatte tek gün kaçıran kaybetmez, iki gün üst üste girmeyenin mahsulü çürür. Denge testi artık hasattan sonra yeniden ekiyor.
- **Tarla ekranı:** parsel kartları (olgun: zıplayan mahsul + "Topla!", büyüyor: ilerleme çubuğu + süre, boş: "Tohum Ek · yarın +N", çürük: 🥀 "Temizle ve Yeniden Ek"), üstte "Hepsini Topla" ve "Hepsini Ek". Parsele dokununca 3D: `TarlaYakinCekimFPS` `mod="ekim"` (ibrikle sula → filizler çıkar) ya da `mod="hasat"` (olgun mahsulü sepete topla). Ekim/hasattan sonra ödül süzülür ve **Hikmet Kartı** (ayet/hadis) açılır: `src/lib/oyun/hikmetler.js` (`HIKMETLER`, `hikmetSec(baglam)`; bağlam ekim/hasat/curuk/orman/genel) + `src/components/koy/HikmetKarti.js`. **Metinleri ve kaynakları Hoca kontrol etmeli.** Haritadaki tarla ünlemi olgun + boş + çürük parselde yanar.
- **Orman:** "🪓 Hepsini Topla" (`ormanHepsiniTopla`): bekleyen kurumuş ağacı devirir, kalan seferleri rastgele bölgelere harcar, kurumuş çıkanları keser. Ağaç kesilince hikmet kartı (bağlam orman). Kütükten çıkan açık renkli kutu (eski balta çentiği) kaldırıldı; çentik gövdeye gömülü koyu oval, devrilince kütükte ve gövde dibinde yıllık halkalı kesik yüzey (`kesikYuzDokusuUret`).
- **Tek ekran üretim sayfaları:** `Panel.js` üretim alanlarında gövdeyi esnek sütun yapar; `UretimSahnesi` (MekanSahnesi.js) tek satırlık şerit (işçi, "+ Kalıcı İşçi Ata", "ⓘ Nasıl çalışır?" açılır açıklama, kısa besmele); sahneler `SAHNE_KOK`/`SAHNE_KUTU` ile kalan yüksekliği doldurur, bilgi ve düğmeler sahnenin üstünde. Taş Avı (`TasAviOyunu.js`) dokunulmadı.
- **Yerelde tarayıcıda denendi (16 Aralık):** sıralama, tarla hasat/ekim/çürüme (geliştirici `zamanIlerlet` ile), çürük parselin 3D temizle-ek akışı, orman tek ağaç + Hepsini Topla + kütük, telefon boyutu (375×812), admin sıfırlama. Denenmedi: 3D hasat animasyonunun sonu (arka plandaki sekmede çok yavaş aktı), taş ocağı yeni yerleşimi, gerçek telefonda dokunma.
- **Canlıya çıkınca dikkat:** Mevcut oyuncuların eski tarla zaman damgaları ekim zamanı sayılır; uzun süredir girmeyenin parselleri çürük görünebilir (temizle-ek ile düzelir).

## 27 Aralık 2026 — Yeni kız karakterler, 3B Köy Meydanı yenilendi
- **4 yeni kız karakter:** Gülfem, Asiye, Ervâ (çilli, açık saç), Hira. `KARAKTERLER` + `KARAKTER_KODLARI` (sıra veritabanı numarasıdır: **yalnız sona ekle, sıra değiştirme**). Resimler `public/assets/karakterler/*.webp`, 536×528, arka planı şeffaf.
- **Karakter değiştirme** zaten vardı ama fark edilmiyordu: üst barda avatarın köşesine ✏️ rozeti ve bir kez görünen "4 yeni karakter geldi!" balonu eklendi (`localStorage: seyrusefer_yeni_karakter_2026_12`). Öğrenci yalnız kendi cinsiyetindekilerden seçer.
- **Köy Meydanı baştan kuruldu:** `src/components/koy/meydan3d/` → `araclar.js` (parça birleştirme `Toplayici`, eğri gövde, sivri kemer, kırma çatı), `malzemeler.js` (dokular + çizilen çini/kilim/yaprak), `yapilar.js` (cumbalı ev, şadırvan, ulu çınar, sedir, tezgâh, kağnı, cami, insanlar), `meydan.js` (yerleşim + canlı ayrıntılar). `KoyMeydani3DSahnesi.js` yalnız hareket, dokunma, etiket ve ışığı yönetir; etkileşim adları aynı (`misafir`, `cinar`, `cesme`).
- **Kasmama kuralları:** aynı malzemeli her şey tek modelde birleşir (`Toplayici.ekle` → `bitir`); yaprak ve ot `InstancedMesh`; evler dört bölge (arkada kalan çizilmez); gölge bir kez hesaplanır (`shadowMap.autoUpdate = false`, yerinden oynayan büyük cisim eklenirse `needsUpdate` ver); zayıf cihazda Lambert malzeme, kabartma ve gölge yok, yerine leke gölge; cihaz yetişemezse çözünürlük kendiliğinden düşer (`hiziDenetle`).
- **Ölçüm (Intel UHD 620, eski/yeni dönüşümlü):** kare başına çizim emri 431–455 → 90; işlemci süresi ~13 ms → 3–5 ms; toplam kare süresi eskiyle aynı düzeyde (eski 16,4–17,9 ms, yeni 14,7–17,8 ms). Gerçek telefonda henüz ölçülmedi.
- **Dokular:** `public/assets/dokular/` (Poly Haven, CC0; kaynak listesi `KAYNAK.txt`). Toplam ~1,2 MB, yalnız meydan açılınca iner.
- **Yayın:** Hoca'nın onayıyla 27 Aralık'ta `master` dalına gönderildi (veritabanı geçişi yok). Sorun çıkarsa bir önceki canlı sürüm: `a37e129`.

## 27 Aralık 2026 (2) — Kendi Evim 3B oda oldu
- **Ne değişti:** Kendi Evim → "🚪 Ev İçi" artık öğrencinin gözünden gezilen 3B bir oda. Yürüme çubuğu / WASD / yere dokunma; eşyaya dokununca yanına yürür. Mektup sofranın üstünde durur; mektup adımları, Aile Sofrası Oyunları ve Ders Köşem aynen çalışır. 3B açılamayan cihazda eski resimli ev görünür.
- **🛋️ Evini Döşe:** 11 yer × 4 seçenek (ilki bedava): halı, sedir, ocak, perde, kandil, sofra, ders masası, duvar rafı, duvar süsü, pencere köşesi, duvar boyası. Denemek bedava, "Satın Al" deyince ödenir; alınan eşya arasında bedava geçiş yapılır. Level 1–10 arası açılır. **Gayret Puanı ve huzur vermez.** 33 eşyanın toplamı: 378 mahsul, 442 odun, 290 taş.
- **Kurallar:** `src/lib/oyun/evEsyalari.js` (sunucu aynı dosyayla denetler; `/api/oyun` → `evEsyasi`). Kayıt `kaynaklar` tablosunda `ev_esyalari` satırı (envanter = seçilenler, son_toplama = sahip olunanlar); veritabanı geçişi YOK. **Yerlerin ve seçeneklerin sırası kayıt numarasıdır: yalnız sona ekle, sıra değiştirme.**
- **Dosyalar:** `KendiEvimSahnesi.js` (ekran), `EvOdasi3D.js` (hareket, dokunma, çizim), `EsyaSecimPaneli.js` (alt panel), `ev3d/` → `oda.js` (duvar, pencere, ışık), `esyalar.js` (44 eşya modeli), `malzemeler.js`, `yol.js` (eşyaların çevresinden dolaşan yol). Meydanla ortak: `sahneTemeli.js`, `YurumeCubugu.js`, `meydan3d/araclar.js`.
- **Yeni eşya eklerken:** `evEsyalari.js` listesi ile `ESYA_YAPICILARI` aynı sırada olmalı; büyük eşya `ek.engel(...)` ile yer kapladığını bildirmeli. Yalnız Windows 10'da da görünen eski emojiler kullanılmalı.
- **Ölçüm (Hoca'nın bilgisayarı, telefon boyutu taklit edilerek):** oda + eşyalar 0,15–0,2 sn'de kurulur; en dolu oda 50–59 çizim emri, 58–72 bin üçgen; ekran akışı kare başına 1–4 ms. Gerçek telefonda henüz ölçülmedi.
- **Denge:** `npm run denge`e her şeyini eşyaya harcayan iki öğrenci eklendi: düzenli öğrenci 59 → 67 gün, işçi kullanmayan 130 → 149 gün; tıkanma yok.
- **Besmele levhası** (`public/assets/dokular/besmele.webp`) Windows'un Arabic Typesetting yazı tipindeki ﷽ işaretinden üretildi; Hoca'nın gözüyle de kontrol edilmeli.
- **Yayın:** Hoca'nın onayıyla 27 Aralık'ta `master` dalına gönderildi (veritabanı geçişi yok). Sorun çıkarsa bir önceki canlı sürüm: `14cdbee`.
- Her adım önce Hoca'ya gösterilir, onaysız yayınlanmaz.

## 28 Aralık 2026 — Komşu evleri 3B oldu, Duyuru Panosu geldi
- **Ne değişti:** Köy Evi 1–5 → "Komşuyu Ziyaret Et" artık öğrencinin gözünden gezilen 3 oda (yatak odası, mutfak, banyo). Odalar arasında üstteki düğmelerle ya da iç kapıya yürüyerek geçilir. Her oda 4 hâl alır (seviye 0–3); odadaki bütün parçalar seviyeyle birlikte değişir. Tuvalet her seviyede kapısı kapalı bir bölmedir.
- **✨ Odayı Güzelleştir:** "Şimdi / 👀 Güzelleşince" bedava önizleme, "Güzelleştir" ile ödeme. **Kurallar, bedeller, huzur ve kayıt aynı** (`KOMSU_ODALARI`, `komsuEviGuzellestir`, `komsu_ev1..5`); sunucu tarafına dokunulmadı, veritabanı geçişi yok.
- **Her evin kendi renkleri ve ev sahibinin köşesi var** (yatak odasında, dokununca kısa bir söz): Hasan Amca harman, Ayşe Teyze dokuma tezgâhı, Demirci Ali örs, Fatma Nine dönen çıkrık, Çoban Yusuf kepenek ve kuzu. Sözler `ev3d/komsu.js` → `EVLER[..].soz`.
- **Dosyalar:** `KomsuEviTasarim.js` (ekran), `KomsuOdaPaneli.js` (alt panel), `KomsuEviCizimi.js` (3B açılmayan cihaz için eski çizim), `ev3d/komsu.js` (evler, köşeler, `komsuOdasi`), `komsuYatak.js`, `komsuMutfak.js`, `komsuBanyo.js`, `komsuOrtak.js`. Oda motoru artık bir **oda tanımı** alır (`EvOdasi3D` → `tanim`); Kendi Evim'in tanımı `ev3d/kendiEv.js`.
- **Donma bulundu ve düzeltildi (canlıdaki Kendi Evim'de de vardı):** eşya değişince ekran kartı programları baştan derleniyor, oyun Hoca'nın bilgisayarında 2,9 sn, telefon ayarında 0,34 sn donuyordu. Çözüm `ev3d/cizici.js`: tek çizici bütün malzeme çeşitlerini perde kapalıyken ısıtır, odadan odaya devredilir, evden çıkınca 5 sn sonra bırakılır. Sonuç: eşya/seviye değişiminde en uzun kare genelde 0,03–0,2 sn (denemelerde bir kez 3 sn'lik takılma görüldü, tekrarlanmadı).
- **Yeni malzeme eklerken:** renk/doku farkı serbest; yeni bir ÇEŞİT (saydam, çift yüzlü, delikli gibi yeni birleşim) eklenirse `malzemeler.js` → `malzemeCesitleri` listesine de eklenmeli, yoksa donma geri gelir. Odadaki ışık sayısı da değişmemeli.
- **Ölçüm (Hoca'nın bilgisayarı, telefon taklit edilerek):** en dolu oda 39–46 çizim emri, 30–51 bin üçgen; ekran akışı 1,5–5 ms. İlk giriş 2,2–4,2 sn (zayıf telefon ayarında ~1 sn), sonraki oda geçişleri 0,1–0,5 sn. **Gerçek telefonda ölçülmedi.**
- **Denendi:** 5 ev × 3 oda × 4 seviyede yol testi (680 yol, takılma yok), gerçek dokunma/klavye (telefon + bilgisayar), yan tutulan telefon, zayıf telefon ayarı, 3B'siz cihaz, gir-çık, Kendi Evim baştan. Denge testi değişmedi.
- **📢 Duyuru Panosu:** haritanın sağ altındaki 📢 düğmesi (`DuyuruPanosu.js`). Yeni duyuru varsa pano oyuna girişte bir kez kendiliğinden açılır (cihazda hesap başına hatırlanır; ilk tanıtım turunda açılmaz). Hoca **Yönetim → 📢 Duyuru Panosu** sekmesinden yazar, düzeltir, siler (`/api/admin/duyuru`, `oyun_ayarlari` tablosunda `duyurular` satırı; veritabanı geçişi yok).
- **Her yeni sürümde:** `src/lib/duyurular.js` → `GUNCELLEME_DUYURULARI` listesinin en üstüne yeni duyuru eklenir (id bir daha değişmez).
- **Yayın:** Hoca'nın onayıyla 28 Aralık'ta `master` dalına gönderildi. Sorun çıkarsa bir önceki canlı sürüm: `aff996b`.

## 28 Aralık 2026 (2) — 3B köy, köy genişletme, İlim Yolu (YAYINLANMADI, yerel `koy-3b` dalında)
**Durum:** Hepsi yalnızca Hoca'nın bilgisayarında, `koy-3b` dalında kayıtlı. GitHub'a gönderilmedi. Hoca görüp "yayınla" derse `koy-3b` → `master` birleştirilip gönderilir (`master`'a gönderim = canlı yayın).
- **3B köy:** `src/components/koy/koy3d/*` (sahne parçaları), `KoySahnesi3D.js` (kamera, yürüme, dokunma), `KoyEtiketleri.js` (isimler ve bildirim sayıları), `KoyHaritasi.js` (köy katmanı 3B; Birlik alanı ve Genel harita hâlâ resim). "2B/3B" düğmesi (`src/lib/koyGorunum.js`); 3B açılamazsa veya çok yavaşsa resimli harita gelir. Geliştirmede `window.__koy3B`.
- **Donma dersi:** Ekran kartına kare biriktirilirse `setSize` 2 sn donduruyordu. `kareCiz` artık kart geride kalınca yeni kare vermiyor (`fenceSync`); çözünürlük ancak ~30 karenin altında düşüyor.
- **Köy genişletme:** `src/lib/oyun/genisleme.js` — 4 mahalle (level 2/4/6/8), 8 vakıf eseri (ayet/hadis notlu). `kaynaklar` satırları `koy_genislik`, `koy_eserler`; yeni veritabanı geçişi yok. Arayüz `KoyGenislemePaneli.js`.
- **İlim Yolu:** `src/lib/oyun/ilimYolu.js` (120 soru, level başına 12) + `IlimYoluOyunu.js` (Mektep'te 4. sekme). Cevapları sunucu denetler; yıldız ödülü yalnızca yeni yıldız için verilir (en çok 30 yıldız).
- **Denge testi** 9 senaryo; senaryo numarası verilebilir (`node --no-warnings scripts/denge-testi.mjs 1 3`). "Hiç işçi almayan, bütün eşyayı ve genişlemeyi satın alan" uç öğrenci için sınır 150 → 165 gün yapıldı (sonuç 164).
- **Ozan Dede sesleri üretilmedi:** ElevenLabs'te oturum açık değildi. Metinler hazır: `docs/ozan_dede_sesleri.md`.
- **Hoca'nın bakması gerekenler:** 8 eserin ayet/hadis metinleri, 120 soru, gerçek telefonda deneme.
