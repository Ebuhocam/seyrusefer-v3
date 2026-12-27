// =============================================================
// İLİM YOLU — Mektep'teki soru oyununun soruları ve kuralları
// Sorular o levelin görevlerinden çıkar: günlük hadisler, video, Haberci'nin mektupları, meydan davaları.
// Yazım: [tür, soru, [DOĞRU, yanlış, yanlış, yanlış], açıklama] — doğru şık hep başta yazılır, ekranda karıştırılır.
// Türler: h = hadisi tamamla · b = bilgi · d = "sen olsan ne yapardın?"
// Soru SIRASI değiştirilmez, silinmez; yeni soru sona eklenir (sorunun numarası sıradan gelir).
// =============================================================

const HAM = {
  1: [
    ["h", "“Ameller ........ göredir. Herkese ancak niyet ettiği şey vardır.”", ["niyetlere", "sonuçlara", "sözlere", "zamana"], "Bir işin Allah katındaki değeri, onu hangi niyetle yaptığımıza bağlıdır."],
    ["h", "“Allah sizin dış görünüşlerinize ve mallarınıza bakmaz; ancak ........ ve amellerinize bakar.”", ["kalplerinize", "evlerinize", "elbiselerinize", "dostlarınıza"], "Kıyafetimiz ya da eşyamız değil, kalbimiz ve yaptıklarımız önemlidir."],
    ["h", "“Kötülüğün peşinden ........ yap ki onu yok etsin.”", ["iyi bir şey", "uzun bir yolculuk", "büyük bir ev", "sert bir uyarı"], "Hata yapınca umutsuzluğa düşmeyiz; hemen ardından bir iyilik yaparız."],
    ["b", "İhlas ne demektir?", ["Bir işi Allah rızası için, içtenlikle yapmak", "Bir işi herkes görsün ve övsün diye yapmak", "Bir işi herkesten hızlı bitirmeye çalışmak", "Bir işi karşılığını bekleyerek yapmak"], "İhlas; samimiyet, içi dışı bir olmaktır."],
    ["d", "Defne, sınıfta yere düşen çöpleri kimse görmeden topladı. Onu bu işe yönelten en güzel niyet hangisidir?", ["Allah'ın hoşnut olacağı bir iş yapmak", "Öğretmeninden bir ödül kazanmak", "Arkadaşlarına kendini övdürmek", "Dersten birkaç dakika kaçmak"], "Kimse görmese de Allah'ın gördüğünü bilerek yapılan iyilik ihlaslıdır."],
    ["b", "Sofra kurmak ya da ders çalışmak gibi günlük bir iş nasıl ibadet değeri kazanır?", ["Allah rızası için, güzel niyetle yapılınca", "Çok uzun sürüp insanı epey yorunca", "Yapıldığı herkese tek tek anlatılınca", "Yalnızca büyükler tarafından yapılınca"], "Aile mektubumuzda da konuşmuştuk: Güzel niyet, sıradan işi değerli kılar."],
    ["b", "“Nerede olursan ol, Allah'a karşı sorumluluğunun bilincinde ol!” sözü bize ne anlatır?", ["Yalnızken de doğru davranmamız gerektiğini", "Yalnızca camide iyi olmanın yettiğini", "Sadece evde dikkatli olmamız gerektiğini", "Yolculuğa hiç çıkmamamız gerektiğini"], "Allah her yerde bizi görür; doğruluk yere ve kişiye göre değişmez."],
    ["d", "Kerem kardeşinin kalbini kırdığını fark etti. Hadise göre şimdi ne yapmalı?", ["Özür dileyip gönlünü alacak bir iyilik yapmalı", "Kardeşinin olanları kendiliğinden unutmasını beklemeli", "Önce onun başlattığını söyleyip suçu ona atmalı", "Bir süre onunla hiç konuşmamalı"], "Kötülüğün ardından yapılan iyilik onu siler."],
    ["d", "İki aile yeni kuyunun kendi adıyla anılmasını istiyor. İyiliği en çok koruyan tutum hangisidir?", ["Kuyunun herkesin faydası için açıldığını hatırlamak", "Kavga bitsin diye kuyuyu tamamen kapatmak", "Kimin adı daha büyük yazılacak diye yarışmak", "Parası daha çok olanın adını vermek"], "İyilikte asıl olan isim değil niyettir."],
    ["b", "Haberci'nin mektubunda sofra nasıl bereketlenir deniyordu?", ["Besmeleyle başlayıp şükürle kalkınca", "Sofrada çok çeşit yemek olunca", "Herkes kendi odasında yiyince", "Yemek çok hızlı bitirilince"], "Birlikte oturmak, besmele, şükür ve israftan kaçınmak sofrayı bereketlendirir."],
    ["d", "Asiye arkadaşına yardım etti ama kimse fark etmedi. Bu iyilik için ne söylenebilir?", ["Niyeti güzelse değerinden hiçbir şey kaybetmez", "Kimse görmediği için boşa gitmiştir", "Ancak anlatırsa değer kazanır", "Karşılığı alınmadıysa yapılmamış sayılır"], "Allah kalplere ve amellere bakar."],
    ["b", "Videomuzda küçük bir iyiliği büyük kılan şeyin ne olduğu söyleniyordu?", ["Halis (temiz) niyet", "Çok para harcamak", "Kalabalık önünde yapmak", "Uzun sürmesi"], "Halis niyet: içine gösteriş karışmamış, tertemiz niyet."],
  ],
  2: [
    ["h", "“Cennetin anahtarı namaz, namazın anahtarı ise ........”", ["abdesttir", "oruçtur", "ezandır", "seccadedir"], "Namaza başlamadan önce abdest alırız."],
    ["h", "“Kulun kıyamet gününde hesaba çekileceği ilk ameli ........”", ["namazdır", "ticarettir", "yolculuktur", "misafirliktir"], "Namaz, kulluğumuzun ilk sorulacak görevidir."],
    ["h", "“Allah'a en sevimli gelen amel, ........ kılınan namazdır.”", ["vaktinde", "acele", "yalnızca bayramda", "yüksek sesle"], "Namazı vaktinde kılmak ona verdiğimiz önemi gösterir."],
    ["b", "Peygamberimiz beş vakit namazı neye benzetmiştir?", ["Kapının önünden akan bir nehre", "Bulutlara değen yüksek bir dağa", "İki yakayı bağlayan bir köprüye", "Gölgesi geniş, ulu bir ağaca"], "Nehir bedeni, namaz kalbi kirlerden arındırır."],
    ["b", "“Gözümün nuru” kılındığı söylenen ibadet hangisidir?", ["Namaz", "Hac", "Kurban", "Zekât"], "Peygamberimiz namazda büyük bir huzur bulurdu."],
    ["b", "Günün ilk ve son farz namazları sırasıyla hangileridir?", ["Sabah ve yatsı", "Öğle ve akşam", "Sabah ve ikindi", "İkindi ve yatsı"], "Beş vakit: sabah, öğle, ikindi, akşam, yatsı."],
    ["d", "Yusuf oyuna dalmışken ezan okundu. En güzel davranış hangisidir?", ["Kısa bir ara verip namazını vaktinde kılmak", "Oyun tamamen bitene kadar hiç düşünmemek", "Yorulduğu için namazı ertesi güne bırakmak", "Ezanı duymamış gibi oyuna devam etmek"], "Vaktinde kılınan namaz Allah'a en sevimli gelen ameldir."],
    ["b", "Videoda namaz için hangi benzetme yapılmıştı?", ["Günün telaşında bir huzur durağı", "Sonu görünmeyen zorlu bir yarış", "Yorgunluğu alan uzun bir uyku", "İnsanla dolu kalabalık bir çarşı"], "Namaz, günün içinde Rabbimizle buluşup dinlendiğimiz vakittir."],
    ["d", "Evde namaz vakitlerini hatırlatmanın en güzel yolu hangisidir?", ["Tatlı dille, nazikçe hatırlatmak", "Kızgın bir sesle odadan çağırmak", "Kılmayanı kardeşleriyle kıyaslamak", "Hiç söz etmeyip surat asmak"], "Mektubumuzda birbirimize tatlı dille hatırlatmaya söz vermiştik."],
    ["d", "Pazarda bir satıcının tartısının eksik olduğundan şüphelenildi. Adaletli davranış hangisidir?", ["Tartıyı herkesin önünde ölçüp gerçeği araştırmak", "Hemen suçlayıp dükkânını kapattırmak", "Satıcı üzülmesin diye konuyu unutturmak", "Köyde herkese satıcının hileci olduğunu anlatmak"], "Araştırmadan suçlamak da, haksızlığı görmezden gelmek de doğru değildir."],
    ["b", "Namaz için abdest almak bizim için nedir?", ["Hem beden temizliği hem ibadete hazırlık", "Sıcak havalarda biraz serinleme", "Namazı daha geç kılmak için zaman", "Camide ön safta yer bulma kolaylığı"], "Abdest namazın anahtarıdır."],
    ["b", "Birkaç kişinin namazı bir imamın arkasında birlikte kılmasına ne denir?", ["Cemaatle namaz", "Kaza namazı", "Teravih", "Mukabele"], "Ailece kılınan namaz evin huzurunu artırır."],
  ],
  3: [
    ["h", "“Kim ilim öğrenmek için bir yola çıkarsa, Allah ona ........ kolaylaştırır.”", ["cennet yolunu", "zengin olmayı", "ünlü olmayı", "ticaret yapmayı"], "Öğrenmek için atılan her adım değerlidir."],
    ["h", "“Hikmet müminin ........; onu nerede bulursa alır.”", ["yitiğidir", "süsüdür", "gölgesidir", "yüküdür"], "Yitik, kaybettiğimiz şeydir: Hikmeti kaybettiğimiz eşya gibi arar, bulunca alırız."],
    ["b", "Hadiste “beşincisi olma” denirken nasıl bir kişi olmaktan sakındırılır?", ["İlimle hiç ilgilenmeyen biri", "Derste çok soru soran biri", "Öğrendiğini anlatan biri", "Kitap okumayı seven biri"], "Öğreten, öğrenen, dinleyen ya da ilmi seven olmalıyız."],
    ["b", "Videoya göre öğrendiklerimiz ne zaman hikmete dönüşür?", ["Davranışımıza yansıdığında", "Deftere düzgünce yazıldığında", "Sınavda soru olarak çıktığında", "Ezberlenip tekrar edildiğinde"], "Bilgi yaşanınca hikmet olur."],
    ["d", "Ömer, bir bilgiyi küçük kardeşinden öğrendi. Hadise göre ne yapmalı?", ["Doğruysa memnuniyetle almalı", "Kendinden küçük diye kabul etmemeli", "Duymamış gibi yapmalı", "Kendi buldu gibi anlatmalı"], "Hikmeti kimden olursa olsun alırız."],
    ["d", "Emanet aldığın kitap yağmurda ıslandı. En doğru davranış hangisidir?", ["Sahibine doğruyu söyleyip zararı karşılamak", "Hiçbir şey söylemeden yerine bırakmak", "Kitabı yolda kaybettiğini söylemek", "Kitabı arkadaşının ıslattığını söylemek"], "Emanete zarar geldiyse dürüstçe söyler, telafi ederiz."],
    ["b", "Aşağıdakilerden hangisi ilim öğrenmek için “yola çıkmak” sayılır?", ["Bilmediğini öğrenmek için kitap okumak", "Bilmediği ortaya çıkmasın diye susmak", "Yalnızca bildiği konuları tekrar etmek", "Soru soran arkadaşıyla dalga geçmek"], "İlim yolu bazen bir kitapla, bazen bir soruyla başlar."],
    ["b", "Haberci'nin “Kitap Saati” mektubunda ailece okunan sayfa için ne deniyordu?", ["Daha çok hatırlanır", "Hemen unutulur", "Zaman kaybıdır", "Yalnızca çocuklar içindir"], "Birlikte okunan sayfa hem bilgi hem hatıra bırakır."],
    ["d", "Derste anlamadığın bir yer oldu. İlmi seven kişi ne yapar?", ["Uygun bir dille sorar", "Anlamış gibi yapar", "Dersi dinlemeyi bırakır", "Anlayanlara kızar"], "Sormak ayıp değil, öğrenmenin kapısıdır."],
    ["b", "Kur'an-ı Kerim'in ilk inen ayeti hangi emirle başlar?", ["Oku!", "Koş!", "Sus!", "Yaz!"], "Alak sûresi “Yaratan Rabbinin adıyla oku!” diye başlar."],
    ["b", "Öğrendiği iyi bir şeyi arkadaşına anlatan kişi, hadisteki hangi gruba girer?", ["Öğretenlere", "Yalnızca dinleyenlere", "İlgilenmeyenlere", "Hiçbirine"], "Öğretmek için öğretmen olmak şart değildir; bildiğini paylaşman yeter."],
    ["h", "“Ya öğreten, ya öğrenen, ya dinleyen ya da ilmi ........ ol.”", ["seven", "satan", "saklayan", "bekleyen"], "İlmi sevmek bile bizi iyi bir yere koyar."],
  ],
  4: [
    ["h", "“Mümin, müminin ........ ve mümin, müminin kardeşidir.”", ["aynasıdır", "gölgesidir", "rakibidir", "misafiridir"], "Ayna gibi: Kardeşinin güzelliğini de eksiğini de kırmadan gösterir."],
    ["h", "“Allah katında arkadaşların en hayırlısı, arkadaşına karşı ........ davranandır.”", ["hayırlı", "mesafeli", "sert", "ilgisiz"], "İyi arkadaş olmak, iyi davranmakla ölçülür."],
    ["h", "“İman etmedikçe cennete giremezsiniz, birbirinizi ........ de iman etmiş olmazsınız.”", ["sevmedikçe", "geçmedikçe", "tanımadıkça", "ziyaret etmedikçe"], "Müminlerin birbirini sevmesi imanın bir parçasıdır."],
    ["b", "Videoda müminler neye benzetiliyordu?", ["Bir binanın birbirini tutan taşlarına", "Dağdan ayrı ayrı akan derelere", "Birbiriyle yarışan hızlı atlara", "Gökyüzünde dağılan bulutlara"], "Taşlar birbirini tutunca bina ayakta kalır."],
    ["b", "Aile mektubunda, sevginin artması için neyi yaymamız öğütleniyordu?", ["Selamı", "Sırları", "Dedikoduyu", "Şakaları"], "Selam vermek kalpleri birbirine yaklaştırır."],
    ["d", "En yakın arkadaşın yanlış bir şey yapıyor. “Ayna” olmak ne demektir?", ["Baş başa, kırmadan doğruyu söylemek", "Herkesin içinde yüzüne vurmak", "Üzülmesin diye hiç söylememek", "Ders alsın diye başkalarına anlatmak"], "Ayna bağırmaz, büyütmez, saklamaz; olduğu gibi gösterir."],
    ["d", "Yağmurlu gecede köye yorgun bir kervan geldi. Kardeşliğe en yakışan davranış hangisidir?", ["Onları ağırlayıp sıcak yemek ikram etmek", "Sabahı dışarıda beklemelerini söylemek", "Kapıları kapatmak", "Önce para istemek"], "Zor durumda olana kapı açmak kardeşliktir."],
    ["d", "Zeynep ile Meryem küstü. Haberci'nin mektubuna göre küslük en çok ne kadar sürmeli?", ["Üç günü geçmemeli", "Bir ay sürmeli", "Karşı taraf özür dileyene kadar", "Okul bitene kadar"], "Küslük üç günü geçmemeli, bir tatlı sözle bitmelidir."],
    ["d", "Sınıfa yeni gelen öğrenci teneffüste yalnız kaldı. Ne yaparsın?", ["Selam verip oyuna davet ederim", "Uzaktan bakarım", "Başkasının ilgilenmesini beklerim", "Neden yalnız diye gülerim"], "Güler yüz ve selam, dostluğun ilk adımıdır."],
    ["b", "Mekke'den hicret edenlere evlerini ve yemeklerini paylaşan Medineli Müslümanlara ne ad verilir?", ["Ensar", "Muhacir", "Havari", "Tâbiîn"], "Ensar “yardım edenler” demektir."],
    ["b", "Selam vermenin en doğru anlamı hangisidir?", ["Karşımızdakine esenlik dilemek", "Konuşmayı kısa kesip gitmek", "Kendimizi ona tanıtıp övmek", "Acelemiz olduğunu göstermek"], "“Selâmün aleyküm”: Allah'ın esenliği üzerinize olsun."],
    ["d", "Arkadaşın oyunda senden iyi yaptı. Kardeşliğe yakışan söz hangisidir?", ["“Tebrik ederim, güzel oynadın!”", "“Bugün yalnızca şansın vardı.”", "“Bir daha seninle oynamam.”", "“Zaten önemli bir oyun değildi.”"], "Kardeşinin sevincini paylaşmak sevgiyi büyütür."],
  ],
  5: [
    ["h", "“Doğruluktan ayrılmayın! Çünkü doğruluk iyiliğe, iyilik de ........ götürür.”", ["cennete", "zenginliğe", "şöhrete", "yolculuğa"], "Doğruluk iyiliklerin kapısını açar."],
    ["h", "“Müslüman, dilinden ve elinden insanların ........ olduğu kişidir.”", ["selâmette", "uzakta", "habersiz", "çekingen"], "Ne sözümüzle ne davranışımızla kimseyi incitiriz."],
    ["h", "“Bizi ........ bizden değildir.”", ["aldatan", "ziyaret eden", "dinleyen", "bekleyen"], "Aldatmak, müminin yapacağı iş değildir."],
    ["b", "Peygamberimize daha peygamber olmadan önce verilen “el-Emin” lakabı ne demektir?", ["Güvenilir kişi", "Cesur kişi", "Çok bilen kişi", "Yolculuk yapan kişi"], "Mekkeliler emanetlerini ona bırakırdı."],
    ["b", "Hadise göre güvenilir ve dürüst tüccar kimlerle beraberdir?", ["Peygamberler ve şehitlerle", "Şehrin en zenginleriyle", "Büyük ordu komutanlarıyla", "Dilden dile gezen şairlerle"], "Dürüst ticaret de büyük bir sevaptır."],
    ["d", "Alp'e fazla para üstü verildi. Ne yapmalı?", ["Hemen geri vermeli", "Kimse fark etmedi diye saklamalı", "Yarısını vermeli", "Arkadaşlarına ısmarlamalı"], "Bizim olmayanı sahibine veririz; kimse görmese de."],
    ["d", "Tutamayacağını bildiğin bir söz istendi. Hadise göre ne yaparsın?", ["Yapamayacağımı nazikçe söylerim", "Söz verir, sonra unutmuş gibi yaparım", "Söz verir, günü gelince bahane bulurum", "Cevap vermeden oradan uzaklaşırım"], "“Yerine getiremeyeceğin sözü verme.”"],
    ["d", "Topla oynarken camı kırdın ve kimse görmedi. Dürüst davranış hangisidir?", ["Gidip söylemek ve zararı karşılamaya çalışmak", "Kimse görmediği için sessizce uzaklaşmak", "Sorulursa rüzgârın kırdığını söylemek", "Aranızdaki en küçüğün yaptığını söylemek"], "Doğruyu söylemek zor olabilir ama kalbi rahatlatır."],
    ["b", "Videoya göre en büyük sermayemiz nedir?", ["Sözümüzün ve özümüzün bir olması", "Evimizde çok eşyamızın olması", "Bizi çok kişinin tanıması", "Her konuda çok konuşabilmemiz"], "Güven kazanmak yıllar, kaybetmek bir an sürer."],
    ["d", "İki kardeş hasadı bölüşemiyor: Biri daha çok çalışmış, öteki tohumu almış. En adaletli yol hangisidir?", ["Tohum parasını ayırıp emeği de hesaba katmak", "Bütün mahsulü yaşı büyük olana vermek", "Anlaşana kadar mahsulü tarlada çürütmek", "Kim daha çok bağırırsa ona hak vermek"], "Adalet, herkesin emeğini ve hakkını hesaba katmaktır."],
    ["b", "Aşağıdakilerden hangisi “diliyle zarar vermeye” örnektir?", ["Arkadaşının arkasından kötü konuşmak", "Bilmediği bir konuyu sormak", "Yapılan iyiliğe teşekkür etmek", "Yolda gördüğüne selam vermek"], "Söz de el gibi incitebilir."],
    ["b", "Kırıcı şaka için hadiste ne söylenir?", ["Ondan uzak durmamız istenir", "Arkadaşlar arasında serbest olduğu", "Karşıdaki gülerse sorun olmadığı", "Yalnızca büyüklere yapılmayacağı"], "Karşımızdakini üzen söz şaka değildir."],
  ],
  6: [
    ["h", "“........ el, alan elden üstündür.”", ["Veren", "Tutan", "Yazan", "Bekleyen"], "Paylaşan olmak daha değerlidir."],
    ["h", "“İnsanların en hayırlısı, insanlara en ........ olandır.”", ["faydalı", "yakın", "uzak", "benzer"], "Hayırlı olmak, işe yarayan bir iyilik yapmaktır."],
    ["h", "“........ sadakadır.”", ["Tebessüm", "Sessizlik", "Uyku", "Acele"], "Para harcamadan da sadaka verilebilir: bir gülümseme yeter."],
    ["b", "Kim bir Müslümanın dünyadaki sıkıntısını giderirse Allah ne yapar?", ["Onun da kıyamette bir sıkıntısını giderir", "Onu bu dünyada çok zengin yapar", "Onun adını herkese duyurur", "Onun bütün işlerini kendisi bitirir"], "Birinin yükünü hafifletmek, kendi yükümüzü de hafifletir."],
    ["b", "Videoya göre paylaştıkça çoğalan tek hazine nedir?", ["İyilik", "Altın", "Buğday", "Kumaş"], "İyilik bölündükçe büyür."],
    ["d", "Meydanda altın dolu bir kese buldun. Ne yaparsın?", ["Sahibi bulunsun diye büyüklere veririm", "Kimse görmediyse kendime saklarım", "Arkadaşlarımla eşit eşit bölüşürüm", "Yerinde bırakıp kimseye söylemem"], "Bulduğumuz eşya emanettir; sahibini ararız."],
    ["d", "Arkadaşın beslenmesini unutmuş. Onu utandırmadan nasıl yardım edersin?", ["Sessizce “birlikte yiyelim mi?” derim", "Yüksek sesle bütün sınıfa duyururum", "Kendi hatası deyip bir şey yapmam", "Veririm ama yarın karşılığını isterim"], "Yardım ederken gönül kırmamak da iyiliğin parçasıdır."],
    ["b", "İhtiyacı olana karşılık beklemeden, Allah rızası için yapılan yardıma ne denir?", ["Sadaka", "Borç", "Kira", "Ganimet"], "Sadaka mal ile olduğu gibi söz ve emekle de olur."],
    ["b", "Durumu iyi olan Müslümanların yılda bir kez, malının belli bir kısmını ihtiyaç sahiplerine vermesine ne denir?", ["Zekât", "Fitre", "Kurban", "Umre"], "Zekât İslam'ın beş şartından biridir."],
    ["d", "Yaşlı bir komşun ağır poşet taşıyor. En güzel davranış hangisidir?", ["Selam verip yardım teklif etmek", "Görmemiş gibi yolu değiştirmek", "Önce bir fotoğrafını çekmek", "Başka birinin gelmesini beklemek"], "Kul kardeşine yardım ettikçe Allah da ona yardım eder."],
    ["b", "Yaptığımız yardımı sürekli başa kakmak neden yanlıştır?", ["Yardım edilen kişiyi incittiği için", "Yardım etmek çok vakit aldığı için", "Yardım etmek pahalı olduğu için", "Yaptığımızı kimse duymadığı için"], "İyilik unutulmak için yapılır."],
    ["b", "Sokaktaki bir kedi için su bırakmak nasıl bir davranıştır?", ["Sevap kazandıran bir merhamet", "Gereksiz bir iş", "Yalnızca yazın yapılacak bir iş", "Çocuk oyunu"], "Allah, yarattıklarına merhamet edenlere merhamet eder."],
  ],
  7: [
    ["b", "Akrabaları arayıp sormaya, ziyaret etmeye ne ad verilir?", ["Sıla-i rahim", "Müsafaha", "İtikâf", "Tavaf"], "Sıla-i rahim: akrabalık bağını canlı tutmak."],
    ["h", "“Rabbin rızası ........ rızasındadır.”", ["anne babanın", "komşunun", "arkadaşın", "misafirin"], "Anne babamızı sevindirmek Allah'ı hoşnut eder."],
    ["h", "“Küçüklerimize merhamet etmeyen, büyüklerimize ........ göstermeyen bizden değildir.”", ["saygı", "yol", "kitap", "oyun"], "Küçüğe merhamet, büyüğe saygı."],
    ["h", "“Sizin en hayırlınız, ........ karşı en hayırlı olanınızdır.”", ["ailesine", "müşterisine", "öğretmenine", "rakibine"], "Güzel ahlak önce evde başlar."],
    ["b", "Hadise göre akrabasını gözeten kişinin nesi genişler ve bereketlenir?", ["Rızkı ve ömrü", "Evi ve bahçesi", "Yolu ve yolculuğu", "Sesi ve sözü"], "Sıla-i rahim hayata bereket katar."],
    ["b", "Hadiste teyze ve amca kimlerin yerinde sayılır?", ["Teyze annenin, amca babanın", "Teyze ablanın, amca ağabeyin", "Teyze komşunun, amca öğretmenin", "Teyze ninenin, amca dedenin"], "Onlara da anne babamıza gösterdiğimiz sevgiyi gösteririz."],
    ["d", "Deden aynı hatırayı üçüncü kez anlatıyor. Ne yaparsın?", ["Güler yüzle dinlerim", "“Bunu biliyorum” diye keserim", "Telefonuma bakarım", "Odadan çıkarım"], "Büyüklerimizin hatıraları ailemizin hazinesidir."],
    ["d", "Anneannen uzak bir şehirde yaşıyor. Sıla-i rahim için bugün ne yapabilirsin?", ["Arayıp hâlini hatırını sorabilirim", "Görüşmek için bayramı beklerim", "Önce onun beni aramasını beklerim", "Uzakta olduğu için bir şey yapamam"], "Uzaklık engel değildir; bir telefon bile gönül köprüsü kurar."],
    ["d", "Annen senden bir iş istedi, sen de oyun oynuyorsun. En güzel cevap hangisidir?", ["“Hemen geliyorum anneciğim.”", "“Neden her işi hep ben yapıyorum?”", "“Oyunum bitsin, belki gelirim.”", "“Kardeşim yapsın, o boş duruyor.”"], "Anne babaya güzel söz söylemek Kur'an'ın da emridir."],
    ["d", "Sulama suyu iki komşuya aynı anda yetmiyor. En adil çözüm hangisidir?", ["Sıra yapıp suyu paylaşmak", "Güçlü olanın kullanması", "Suyu tamamen kapatmak", "Önce gelenin hepsini alması"], "Sırayla kullanmak hem adil hem de komşuluğa uygundur."],
    ["b", "Videoda büyüklerimizi arayıp sormak neyi yaşatır deniyordu?", ["Gönül köprülerini", "Eski evleri", "Uzun yolları", "Kalabalık çarşıları"], "Aranan gönül unutulmadığını bilir."],
    ["d", "Küçük kardeşin oyuncağını istemeden kırdı. Hadise uygun davranış hangisidir?", ["Kızmadan konuşup merhametli davranmak", "Ödeşmek için onun oyuncağını kırmak", "Ders alsın diye günlerce konuşmamak", "Bağırıp bir daha odana sokmamak"], "“Küçüklerimize merhamet etmeyen bizden değildir.”"],
  ],
  8: [
    ["h", "“Müminin durumu ne hoştur! Sevindirici bir şey gelirse şükreder, sıkıntı gelirse ........”", ["sabreder", "şikâyet eder", "vazgeçer", "küser"], "İki durumda da mümin hayır kazanır."],
    ["h", "“İnsanlara ........ etmeyen, Allah'a da şükretmiş olmaz.”", ["teşekkür", "yardım", "misafirlik", "yolculuk"], "Teşekkür, şükrün insanlara dönük yüzüdür."],
    ["h", "“Sabır ........”", ["aydınlıktır", "karanlıktır", "uzaktır", "sessizliktir"], "Sabır, zor zamanda yolumuzu aydınlatır."],
    ["b", "Hadise göre gerçek sabır ne zaman gösterilendir?", ["Sıkıntının ilk anında", "Aradan yıllar geçince", "Herkes sakinleşince", "Sorun çözülünce"], "Zor olan, ilk anda kendini tutabilmektir."],
    ["b", "Videoda sabır ve şükür neye benzetiliyordu?", ["Müminin iki kanadına", "İki ayrı yola", "İki kapıya", "Gece ile gündüze"], "Kuş tek kanatla uçamaz; ikisine de ihtiyacımız var."],
    ["b", "Şükretmenin en doğru anlatımı hangisidir?", ["Nimetin Allah'tan olduğunu bilip iyi kullanmak", "Yalnızca yemekten sonra “şükür” demek", "Nimeti kimse görmesin diye saklamak", "Elindekini beğenmeyip fazlasını istemek"], "Şükür hem dille hem kalple hem de davranışla olur."],
    ["d", "Çok çalıştığın hâlde sınavın iyi geçmedi. Sabırlı davranış hangisidir?", ["Eksiğimi bulup çalışmaya devam ederim", "Bu ders bana göre değil deyip bırakırım", "Soruları zor yazan öğretmeni suçlarım", "Bir daha emek vermeye değmez derim"], "Sabır oturup beklemek değil, vazgeçmeden emek vermektir."],
    ["d", "Kış geliyor, köydeki yetim ve yaşlıların odunu yok. Ne yapılmalı?", ["Herkes gücü yettiğince odun paylaşmalı", "Kendi odunlarını kendileri kesmeli", "Havanın ısınmasını beklemeleri söylenmeli", "Odun onlara biraz daha pahalı satılmalı"], "Elindeki nimeti paylaşmak da şükürdür."],
    ["b", "Haberci'nin “Emek ve Sabır” mektubunda sabır neyle anlatılıyordu?", ["Tohumun yavaş yavaş büyümesiyle", "Gökyüzündeki yıldızların parlamasıyla", "Denizdeki dalgaların kıyıya vurmasıyla", "Dağdaki karın birden erimesiyle"], "Tohum bir günde yetişmez; sulanır, beklenir."],
    ["b", "Hangi peygamber, uzun süren hastalığına gösterdiği sabırla bilinir?", ["Hz. Eyyûb", "Hz. Süleyman", "Hz. Dâvûd", "Hz. Âdem"], "“Eyyûb sabrı” sözü buradan gelir."],
    ["d", "Annen sevdiğin yemeği yaptı. Şükre ve teşekküre en uygun davranış hangisidir?", ["Şükredip “eline sağlık” demek", "Hiçbir şey söylemeden kalkmak", "“Neden bu kadar az yaptın?” demek", "Beğenmediğin yerleri çöpe atmak"], "Önce nimeti verene şükür, sonra emek verene teşekkür."],
    ["b", "Eldekiyle yetinmeye, gözü başkasının malında olmamaya ne denir?", ["Kanaat", "İsraf", "Haset", "Cimrilik"], "Kanaat, tükenmeyen bir hazinedir derler."],
  ],
  9: [
    ["h", "“Hepiniz çobansınız ve hepiniz güttüğünüz sürüden ........”", ["sorumlusunuz", "uzaksınız", "habersizsiniz", "üstünsünüz"], "Herkesin sorumlu olduğu kişiler ve işler vardır."],
    ["h", "“Zulümden sakının; çünkü zulüm kıyamet gününde ........”", ["karanlıklardır", "unutulur", "hafifler", "sessizliktir"], "Haksızlık, sahibini karanlıkta bırakır."],
    ["h", "“Sana emanet bırakan kimseye emanetini ........ geri ver.”", ["tastamam", "yarısını alarak", "istediğin zaman", "karşılığını alınca"], "Emanet eksiksiz, sağlam ve zamanında geri verilir."],
    ["h", "“İnsanlara ........ etmeyene Allah da merhamet etmez.”", ["merhamet", "hizmet", "davet", "itiraz"], "Merhamet eden merhamet görür."],
    ["b", "Hadise göre adaletli davrananlar Allah katında nerededir?", ["Nurdan minberler üzerinde", "Yüksek dağlarda", "Geniş çarşılarda", "Kalabalık meydanlarda"], "Adalet, Allah'ın çok sevdiği bir davranıştır."],
    ["b", "Videoda bize verilmiş emanetler olarak neler sayılıyordu?", ["Bedenimiz, zamanımız ve çevremiz", "Kumbaramızda biriken harçlıklar", "Oyuncaklarımız ve bilgisayarımız", "Evimiz ve odamızdaki eşyalar"], "Emanet yalnızca eşya değildir."],
    ["b", "Adalet ne demektir?", ["Herkese hakkını vermek", "Herkesten istemek", "Güçlüyü korumak", "Yalnızca arkadaşını kayırmak"], "Adalette akraba, arkadaş ya da güçlü ayrımı olmaz."],
    ["d", "Maçta hakem oldun ve yakın arkadaşın faul yaptı. Ne yaparsın?", ["Kim olursa olsun kuralı uygularım", "Görmezden gelirim", "Karşı takıma da haksız bir ceza veririm", "Oyunu bitiririm"], "Adalet, sevdiğimize karşı bile doğruyu söylemektir."],
    ["d", "Arkadaşın sana bir sırrını söyledi. Sır için hangisi doğrudur?", ["Emanettir, kimseye söylemem", "Yalnızca bir kişiye söylerim", "Küsersek anlatırım", "Herkes bilmeli"], "Söz de emanettir. (Birinin zarar görmesi söz konusuysa güvendiğin bir büyüğe danışırsın.)"],
    ["b", "“Çoban” hadisine göre bir öğrenci en çok neden sorumludur?", ["Dersinden, sözünden ve emanetlerinden", "Yaşı küçük olduğu için hiçbir şeyden", "Yalnızca arkadaşlarının hatalarından", "Yalnızca oynadığı oyunun sonucundan"], "Yaşımız küçük de olsa sorumluluğumuz vardır."],
    ["d", "Kütüphaneden aldığın kitabı en doğru nasıl kullanırsın?", ["Temiz tutar, vaktinde geri veririm", "Beğendiğim sayfaları kesip saklarım", "Kenarlarına küçük resimler çizerim", "Kimse istemezse evde bırakırım"], "Ortak eşya, hepimizin birbirimize emanetidir."],
    ["b", "Halifeliği sırasında adaletiyle tanınan ve “el-Fârûk” diye anılan sahabi kimdir?", ["Hz. Ömer", "Hz. Osman", "Hz. Bilâl", "Hz. Hamza"], "el-Fârûk: hak ile bâtılı birbirinden ayıran."],
  ],
  10: [
    ["h", "“İhsan, Allah'ı ........ gibi O'na kulluk etmendir.”", ["görüyormuşsun", "unutmuşsun", "çağırıyormuşsun", "bekliyormuşsun"], "Biz O'nu görmesek de O bizi görmektedir."],
    ["h", "“Allah'a en sevimli gelen amel, az da olsa ........ olanıdır.”", ["devamlı", "gösterişli", "zor", "pahalı"], "Her gün bir sayfa, bir günde yüz sayfadan daha kalıcıdır."],
    ["h", "“Kolaylaştırınız, zorlaştırmayınız; ........, nefret ettirmeyiniz.”", ["müjdeleyiniz", "bekleyiniz", "uzaklaşınız", "susunuz"], "Güzellikleri sevdirerek anlatırız."],
    ["h", "“Ben güzel ........ tamamlamak için gönderildim.”", ["ahlakı", "şehirleri", "sözleri", "binaları"], "Peygamberimiz güzel ahlakın en güzel örneğidir."],
    ["b", "Hadise göre Allah, bir işi nasıl yapmamızdan hoşnut olur?", ["En güzel ve sağlam şekilde", "En hızlı şekilde", "En kolay şekilde", "Yalnızca başkaları bakarken"], "Ödevimizi de odamızı da özenle yapmak ihsandır."],
    ["d", "Her gün 100 sayfa okumaya karar verip ikinci gün bıraktın. Hadise göre daha doğrusu nedir?", ["Az ama her gün okumak", "Yılda bir gün çok okumak", "Hiç başlamamak", "Yalnızca sınavdan önce okumak"], "Az da olsa devamlı olan iş en sevimlisidir."],
    ["d", "Kardeşine namazı öğretiyorsun, yanlış yaptı. “Kolaylaştırınız” hadisine uygun davranış hangisidir?", ["Güler yüzle, sabırla yeniden göstermek", "Kızıp öğretmeyi yarıda bırakmak", "Yaptığı yanlışı herkese anlatmak", "Bir daha denememesini söylemek"], "Güzel şeyler sevdirilerek öğretilir."],
    ["b", "Videoya göre ihsan makamı nedir?", ["Her işi en güzel şekilde yapmak", "Herkesten yüksek yerde oturmak", "Bildiklerini uzun uzun anlatmak", "Her işi herkesten önce bitirmek"], "İhsan, kalitenin ve samimiyetin buluşmasıdır."],
    ["d", "Öğretmen sınıftan çıktı. İhsan bilinci olan öğrenci ne yapar?", ["Öğretmen varmış gibi işine devam eder", "Fırsat bu deyip sohbete başlar", "Yanındakinin defterine bakar", "Öğretmen gelene kadar dersi bırakır"], "Allah'ın gördüğünü bilen, kimse yokken de doğru davranır."],
    ["b", "“Güzel ahlak” sahibi bir insanda hangileri bulunur?", ["Doğruluk, merhamet ve adalet", "Kibir, inat ve öfke", "Haset, acele ve şikâyet", "Gösteriş, israf ve tembellik"], "On level boyunca öğrendiklerimizin özeti budur."],
    ["b", "Yolculuğumuzun ilk hadisi ile son hadislerinden biri aynı şeyi öğütler: Allah'ın bizi gördüğünü bilmek. İlk levelin konusu neydi?", ["Niyet ve ihlas", "Alın teri ve ticaret", "Yolculuk ve misafirlik", "Bayram ve ziyaret"], "Niyetle başladık, ihsanla tamamladık."],
    ["d", "Köyünde kazandığın güzel alışkanlıkları kaybetmemek için ne yaparsın?", ["Küçük de olsa her gün sürdürürüm", "Bir ay ara veririm", "Yalnızca oyunda yaparım", "Birinin hatırlatmasını beklerim"], "Aile mektubumuzdaki söz: hayat boyu sürdürmek."],
  ],
};

export const TUR_ADLARI = { h: "Hadisi tamamla", b: "Bilgi kapısı", d: "Sen olsan?" };

/** level → [{ no, tur, soru, dogru, secenekler, aciklama }] */
export const ILIM_SORULARI = Object.fromEntries(
  Object.entries(HAM).map(([level, liste]) => [
    Number(level),
    liste.map(([tur, soru, secenekler, aciklama], no) => ({ no, tur, soru, secenekler, dogru: secenekler[0], aciklama })),
  ])
);
export const ILIM_DURAKLARI = Object.keys(HAM).map(Number);

// ---------- KURALLAR ----------
export const TUR_SORU_SAYISI = 10;
export const KANDIL_SAYISI = 3; // bir turda en çok 3 yanlış; dördüncüde kervan geri döner
export const YILDIZ_ODULU = { erzak: 3, kereste: 3, tas: 3 }; // her YENİ yıldız için, durağa bir kez

/** 10 soruluk turda doğru sayısı → yıldız (0 = tur tamamlanmadı) */
export const yildizHesapla = (dogru) => (dogru >= TUR_SORU_SAYISI ? 3 : dogru >= TUR_SORU_SAYISI - 2 ? 2 : dogru >= TUR_SORU_SAYISI - KANDIL_SAYISI ? 1 : 0);

/** Durak açık mı? Geçilen levellar hep açıktır; içinde bulunulan level, hadisleri okununca açılır. */
export function durakAcikMi(durum, level, hadisGorevi = null) {
  if (!ILIM_SORULARI[level]) return false;
  if (level < durum.level) return true;
  if (level > durum.level) return false;
  if (!hadisGorevi) return true; // bu levelda hadis görevi yok
  return durum.gorevlerTamam || (durum.gorevIlerlemesi?.[hadisGorevi.kod]?.ilerleme ?? 0) >= hadisGorevi.hedef;
}

/** Sunucuda değerlendirme: cevaplar = [[soruNo, seçilen metin], …]. Geçersizse null, değilse doğru sayısı. */
export function turuDegerlendir(level, cevaplar) {
  const havuz = ILIM_SORULARI[level];
  if (!havuz || !Array.isArray(cevaplar) || cevaplar.length !== TUR_SORU_SAYISI) return null;
  const gorulen = new Set();
  let dogru = 0;
  for (const c of cevaplar) {
    const s = Array.isArray(c) ? havuz[Number(c[0])] : null;
    if (!s || gorulen.has(s.no) || !s.secenekler.includes(c[1])) return null;
    gorulen.add(s.no);
    if (c[1] === s.dogru) dogru++;
  }
  return dogru;
}

// Kayıt: "ilim_yolu" satırı, envanter = on basamak (her durağa 0–3 yıldız), son_toplama = son turun gün numarası
export const yildizPaketle = (y) => ILIM_DURAKLARI.reduce((t, l) => t + Math.min(3, Math.max(0, Number(y?.[l]) || 0)) * 10 ** (l - 1), 0);
export const yildizPaketAc = (n) => {
  const m = Math.max(0, Math.trunc(Number(n) || 0));
  return Object.fromEntries(ILIM_DURAKLARI.map((l) => [l, Math.min(3, Math.floor(m / 10 ** (l - 1)) % 10)]).filter(([, y]) => y > 0));
};
