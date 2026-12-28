<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="logo/svg/orb-horizontal-dark.svg">
    <img src="logo/svg/orb-horizontal-light.svg" alt="Orb" height="96">
  </picture>
</p>

Orb, İzmir Ekonomi Üniversitesi öğrencileri için bir tarayıcı eklentisi. IEULearn, OBS, öğrenci webmail'i, Panopto ve sınav sitesindeki bilgilerini tek sayfada gösterir: ders programı, ödevler, sınavlar, mesajlar, notlar, devamsızlık ve transkript. Gelecek dönemin için çakışmayan ders programları çıkarır, ne zaman mezun olabileceğini hesaplar ve arkadaşlarınla ortak boş saatlerini bulur.

Android uygulaması da var, yeni çıktı ve şimdiye kadar tek bir telefonda denendi. İstersen bilgisayarın ile telefonun kendi Google Drive'ın üzerinden eşitlenir. Safari ve App Store planlanıyor.

**Orb resmî değildir.** Bir öğrenci projesidir, üniversiteyle bağlantısı yoktur. Notlarda, tarihlerde ve devamsızlıkta geçerli olan her zaman okulun kendi sistemidir.

*In English: Orb is an unofficial browser extension for students of İzmir University of Economics. It reads the university's student systems with your own signed-in session and shows them on one page. There is no server of our own. Your data stays on your device unless you turn on sync, which also writes it to your own Google Drive. The interface and the code comments are in Turkish.*

## Kurmadan önce bil

- **Önce deneyebilirsin.** Kurulum sayfasındaki "Örnekle gez" okul hesabı istemez, Orb'u uydurma derslerle gösterir. Hiçbir şey saklamaz, okula istek göndermez.
- **Şifreni istemez.** Okulun sitelerine her zamanki gibi kendin girersin, Orb o açık oturumla okur. Yalnızca Android uygulaması, istersen girişini o telefonda şifreli saklar.
- **Senkronu açmazsan verin tarayıcında kalır.** Açarsan kendi Google Drive'ındaki gizli bir klasöre de yazılır. Hesap ya da kullanım takibi yok. Orb'un sayfası GitHub Pages'te duran, içinde veri olmayan bir sayfadır, içini tarayıcındaki eklenti doldurur: GitHub sayfayı açtığını görür, bilgilerini görmez. Okunanlar tarayıcının eklenti deposunda şifrelenmeden durur: bilgisayarını kullanan başkası da görebilir.
- **IEULearn'deki bütün duyurular okunmuş görünür.** Bir duyurunun tam metnini almak onu orada okundu yapıyor. Neyi okumadığını Orb kendisi tutar.
- **İki öğrenci numaran varsa** (çift ana dal), Orb öteki programını okumak için OBS'de ve IEULearn'de açık numarayı kısa süreliğine değiştirir, sonra geri alır.
- IEULearn'deki mesajlar da okunmuş görünebilir: okunmamış bir mesajla denenemedi. Webmail'deki mailler okunmamış kalır.
- Orb ödev teslim etmez, derse kaydolmaz, mesaj ya da mail göndermez, ayar değiştirmez.
- Sayfa açıkken 15 dakikada bir yeniler. OBS yalnızca kendi sekmesi de açıkken okunabilir.
- Sayfayı bir yapay zekaya okutursan notların ve maillerin dahil gördüğü her şey onun şirketine gider.

Ayrıntılar: [gizlilik politikası](GIZLILIK.md) ([English](GIZLILIK.md#privacy-policy-in-english)).

## Kurulum

Adımlar [Orb'un sayfasında](https://k1tmir.github.io/orb/) da var.

**Chrome, Edge ve öteki Chromium tarayıcıları (123 ve üstü)**

[Chrome Web Mağazası'ndan ekle](https://chromewebstore.google.com/detail/orb/boinfjdmdmemfpoiajolehebpkffidfi). Edge önce başka mağazalardan gelen eklentilere izin vermeni isteyebilir.

Yeni sürüm (1.0.0) mağazaya gelene kadar dosyadan kurulur: [orb-chrome.zip](https://github.com/K1tmir/orb/releases/latest/download/orb-chrome.zip) dosyasını bir klasöre çıkar, `chrome://extensions` sayfasında geliştirici modunu açıp "Paketlenmemiş öğe yükle" ile o klasörü seç. Mağazadaki Orb kuruluysa onu kapat. Bu kurulumda Google ile senkron çalışmaz.

**Android (11 ve üstü)**

1. [orb.apk](https://github.com/K1tmir/orb/releases/latest/download/orb.apk) dosyasını telefonda indir ve aç.
2. Telefon sorarsa bu kaynaktan yüklemeye izin ver.

**Firefox ve Waterfox**

İkisi de aynı dosyayı kullanır. Waterfox'ta kalıcı kurulur:

1. [orb.xpi](https://github.com/K1tmir/orb/releases/latest/download/orb.xpi) dosyasını indir.
2. `about:addons` sayfasında dişli simgesine bas, "Dosyadan eklenti kur" de ve dosyayı seç.

Firefox'ta (140 ve üstü) Orb, Mozilla onaylayana kadar yalnızca geçici kurulur, tarayıcı kapanınca kalkar: `about:debugging#/runtime/this-firefox` sayfasında "Geçici eklenti yükle" de ve `orb.xpi` dosyasını seç.

Kurulunca Orb kendiliğinden açılır ve sırayla neye giriş yapacağını söyler. Sonra araç çubuğundaki Orb simgesiyle açarsın, tarayıcı izin sorarsa onayla.

**Güncelleme** Chrome Web Mağazası'ndan kurduysan kendiliğinden gelir. Android'de yeni `orb.apk` dosyasını eskisinin üstüne kur. Waterfox'ta da elle: yeni `orb.xpi` dosyasını eskisinin üstüne kur, sonra bir kez Orb simgesine bas ve izin sorarsa onayla. Kayıtların kalır.

**Chrome'a daha önce klasörden kurduysan** mağazadaki ayrı bir eklenti sayılır, kayıtların ona kendiliğinden geçmez. Önce Ayarlar'dan yedek al, eski Orb'u kaldır, mağazadakini kur, yedeği geri yükle.

**Waterfox'ta 0.2.0 ya da daha eskisinden geçerken** bir kereliğine: eklentinin kimliği değişti, yenisi eskisinin üstüne kurulmaz. Önce Ayarlar'dan yedek al, eski Orb'u kaldır, yenisini kur, yedeği geri yükle.

Orb Chromium, Firefox ve Waterfox'ta uydurma bir okulla denendi. Chrome ve Edge Chromium'la aynı altyapıyı kullanır ama son sürüm onlarda ayrıca denenmedi.

## Nasıl çalışır

| Yer | Ne yapar |
| --- | --- |
| `sayfa/orb/index.html` | Orb'un sayfası. İçinde veri ve betik yok, içini eklenti doldurur. Eklenti yokken kurulum adımlarını gösterir. `main` değişince `.github/workflows/sayfa.yml` onu `https://k1tmir.github.io/orb/` adresine koyar. |
| `eklenti/arkaplan.js` | Okula giden istekler. Yalnızca listedeki adreslere ve sayısal kimliklerle gider. OBS, açık OBS sekmesinin içinden okunur. |
| `eklenti/oku-*.js` | Her sistemin sayfasını veriye çevirir. Site değişirse bakılacak yer. |
| `eklenti/baglanti.js`, `yenile.js` | Neyin ne zaman okunacağı, oturumlar, hatalar. |
| `eklenti/kur.js` | Okunanları birleştirir: aynı dersin, sınavın ve notun farklı sistemlerdeki halleri. |
| `eklenti/ortak.js`, `arayuz.js`, `arayuz.css` | Arayüz. |
| `eklenti/ornek.js` | "Örnekle gez"in uydurma verisi. Tasarım testleri de bunu kullanır. |
| `eklenti/dersler.js` | Okulun herkese açık AKTS kataloğundan ders adları ve derslerin simgeleri. |
| `eklenti/mufredat.js` | Okulun herkese açık müfredat sayfalarından derslerin sınıfı ve dönemi. Dönem planı kullanır. |
| `eklenti/programlar.js` | Güz 2023'ten beri açılan derslerin şubeleri, hocaları ve saatleri. [ieu.timetabler.app](https://ieu.timetabler.app)'ten alındı. Dönem planı kullanır. |
| `eklenti/dusun.js` | Ayarlar'daki sürprizin metni: E. V. İlyenkov, çeviren Siyaveş Azeri, Yordam Kitap. |
| `logo/` | Logo dosyaları ve kullanım kılavuzu. |

Derleme adımı ve bağımlılık yok, dosyalar olduğu gibi çalışır. `sh paketle.sh yayin` eklentinin indirilen iki dosyasını `yayin/` klasöründe yapar. Android uygulamasını aynı içerikle derlemek için `android/` içinde `gradle -Peklenti=../yayin/eklenti assembleRelease`. Projeyi çatallarsan sayfanın adresini `eklenti/arkaplan.js`, `eklenti/manifest.json` ve `test/sahte.mjs` içinde değiştir. Senkron için `eklenti/senkron.js` içindeki `GOOGLE_KIMLIK` yerine kendi Google Cloud kimliğini yaz ya da boş bırak: boşken senkron görünmez.

## Testler

Node.js 22 ya da üstü, `openssl`, `/usr/bin/chromium` ve bazıları için `/usr/bin/waterfox` gerekir. Testler geçici bir tarayıcı profiliyle ve uydurma bir okulla çalışır, kendi tarayıcına dokunmaz.

```bash
node test/oku.mjs
```

```bash
sh test/tasarim/hepsi.sh
```

`test/` içindeki öbür testler de `oku.mjs` gibi tek tek çalışır: `okul`, `obs`, `program`, `plan`, `donem-plani`, `mezuniyet`, `ortak`, `sinav`, `final`, `gecis`, `gez`, `depo`, `birlestir`, `senkron`, `rastgele`, `dilim`, `yenitasarim`, `ornek`, `waterfox`, `senkron-waterfox`. `uygulama` için önce `android/` içinde `gradle assembleDebug` gerekir. `node test/waterfox.mjs firefox` aynısını Firefox'ta dener. Gerçek sitelere giden tek test `test/canli.mjs`: yayımlanan sayfayı açar, giriş yapmadan okulun herkese açık sayfaları hâlâ okunabiliyor mu diye bakar.

**Hata bildirirken ve katkı yaparken gerçek veri paylaşma.** Ekran görüntüsünde ya da kopyaladığın sayfada adın, numaran, notların ve maillerin olabilir. Testlere yalnızca uydurma veri girer.

## Bilinen sınırlar

- Hazırlık öğrencisinin OBS sayfaları okunmaz. Tıp Fakültesi'nin ve hazırlığın dönem tarihleri lisans takviminden farklı olduğu için haftalar tutmayabilir.
- Hesaplanan puan ve ortalama tahmindir. Hocanın sisteme yazmadığı ağırlıkları senin yazman gerekir.
- Dönem planındaki ders programları Orb'un içinde gelir, sonradan değişen saat görünmez. Yeni dönemin programı Orb güncellenince gelir, o zamana kadar geçen yılın saatleri kullanılır. Mezuniyet hesabı da tahmindir, okulun kararı değil.
- Okul bir sayfasının yapısını değiştirirse o bölüm okunamaz. Orb bunu yazar, eski veriyi göstermeyi sürdürür.
- Firefox'ta okula kapsayıcı sekmede ya da gizli pencerede girdiysen Orb o oturumu göremez.
- Sayfa `https://k1tmir.github.io/orb/` adresinden geldiği için internet yokken Orb açılmaz.

## Ders programlarının kaynağı

Orb'un içinde gelen ders programları (`eklenti/programlar.js`), İEÜ öğrencilerinin yaptığı [ieu.timetabler.app](https://ieu.timetabler.app) sitesinden 28 Aralık 2026'da alındı. Orb'un o siteyle bağlantısı yoktur.

*The course timetables bundled with Orb were taken from [ieu.timetabler.app](https://ieu.timetabler.app), a site made by IUE students, on 28 December 2026. Orb is not affiliated with it.*

## Lisans

Kod [MIT lisanslı](LICENSE). Lisans üniversitenin adını, markalarını ve `eklenti/dersler.js`, `eklenti/mufredat.js`, `eklenti/programlar.js` ile testlerdeki takvimde duran okul verilerini ve `eklenti/dusun.js` içindeki yazıyı kapsamaz; yazı çevirmenin ve yayınevinin izniyle duruyor.
