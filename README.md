<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="logo/svg/orb-horizontal-dark.svg">
    <img src="logo/svg/orb-horizontal-light.svg" alt="Orb" height="96">
  </picture>
</p>

Orb, İzmir Ekonomi Üniversitesi öğrencileri için bir tarayıcı eklentisi. IEULearn, OBS, öğrenci webmail'i, Panopto ve sınav sitesindeki bilgilerini tek sayfada gösterir: ders programı, ödevler, sınavlar, mesajlar, notlar, devamsızlık ve transkript.

**Orb resmî değildir.** Bir öğrenci projesidir, üniversiteyle bağlantısı yoktur. Notlarda, tarihlerde ve devamsızlıkta geçerli olan her zaman okulun kendi sistemidir.

*In English: Orb is an unofficial browser extension for students of İzmir University of Economics. It reads the university's student systems with your own signed-in session and shows them on one page. There is no server, and your data stays in your browser. The interface and the code comments are in Turkish.*

## Kurmadan önce bil

- **Şifreni istemez.** Okulun sitelerine her zamanki gibi kendin girersin, Orb o açık oturumla okur.
- **Verin tarayıcında kalır.** Sunucu, hesap ya da kullanım takibi yok. Okunanlar tarayıcının eklenti deposunda şifrelenmeden durur: bilgisayarını kullanan başkası da görebilir.
- **IEULearn'deki bütün duyurular okunmuş görünür.** Bir duyurunun tam metnini almak onu orada okundu yapıyor. Neyi okumadığını Orb kendisi tutar.
- **İki öğrenci numaran varsa** (çift ana dal), Orb öteki programını okumak için OBS'de ve IEULearn'de açık numarayı kısa süreliğine değiştirir, sonra geri alır.
- IEULearn'deki mesajlar da okunmuş görünebilir: okunmamış bir mesajla denenemedi. Webmail'deki mailler okunmamış kalır.
- Orb ödev teslim etmez, mesaj ya da mail göndermez, ayar değiştirmez.
- Sayfa açıkken 15 dakikada bir yeniler. OBS yalnızca kendi sekmesi de açıkken okunabilir.
- Sayfayı bir yapay zekaya okutursan notların ve maillerin dahil gördüğü her şey onun şirketine gider.

## Kurulum

Şimdilik mağazalarda yok ve arayüz sayfasını kendi bilgisayarından açman gerekiyor. Python 3 yeterli.

1. Bu depoyu indir.
2. İndirdiğin klasörde arayüz sayfasını başlat. Orb'u kullandığın sürece açık kalmalı:

   ```bash
   python3 -m http.server 8790 --bind 127.0.0.1 --directory sayfa
   ```

3. Eklentiyi tarayıcına yükle:
   - **Chrome, Edge ve öteki Chromium tarayıcıları (123 ve üstü):** `chrome://extensions` sayfasında "Geliştirici modu"nu aç, "Paketlenmemiş öğe yükle" de, `eklenti` klasörünü seç.
   - **Firefox (128 ve üstü):** `about:debugging#/runtime/this-firefox` sayfasında "Geçici eklenti yükle" de, `eklenti/manifest.json` dosyasını seç. İmzası olmadığı için tarayıcı kapanınca kalkar.
   - **Waterfox:** `sh paketle.sh` komutu `orb.xpi` dosyasını yapar. Eklentiler sayfasında "Dosyadan eklenti kur" ile seçersen kalıcı kurulur.
4. Araç çubuğundaki Orb simgesine bas. Açılan sayfa sırayla neye giriş yapacağını söyler.

Orb Chromium ve Waterfox'ta denendi. Chrome ve Edge aynı altyapıyı kullanır ama son sürüm onlarda ayrıca denenmedi. Asıl Firefox'ta hiç denenmedi.

## Nasıl çalışır

| Yer | Ne yapar |
| --- | --- |
| `sayfa/orb/index.html` | Boş sayfa. İçinde veri ve betik yok, içini eklenti doldurur. |
| `eklenti/arkaplan.js` | Okula giden istekler. Yalnızca listedeki adreslere ve sayısal kimliklerle gider. OBS, açık OBS sekmesinin içinden okunur. |
| `eklenti/oku-*.js` | Her sistemin sayfasını veriye çevirir. Site değişirse bakılacak yer. |
| `eklenti/baglanti.js`, `yenile.js` | Neyin ne zaman okunacağı, oturumlar, hatalar. |
| `eklenti/kur.js` | Okunanları birleştirir: aynı dersin, sınavın ve notun farklı sistemlerdeki halleri. |
| `eklenti/ortak.js`, `arayuz.js`, `arayuz.css` | Arayüz. |
| `eklenti/dersler.js` | Okulun herkese açık AKTS kataloğundan ders adları ve derslerin simgeleri. |
| `logo/` | Logo dosyaları ve kullanım kılavuzu. |

Derleme adımı ve bağımlılık yok, dosyalar olduğu gibi çalışır.

## Testler

Node.js 22 ya da üstü, `openssl`, `/usr/bin/chromium` ve bazıları için `/usr/bin/waterfox` gerekir. Testler geçici bir tarayıcı profiliyle ve uydurma bir okulla çalışır, kendi tarayıcına dokunmaz.

```bash
node test/oku.mjs
```

```bash
sh test/tasarim/hepsi.sh
```

`test/` içindeki öbür testler de `oku.mjs` gibi tek tek çalışır: `okul`, `obs`, `sinav`, `final`, `gecis`, `gez`, `rastgele`, `dilim`, `yenitasarim`, `waterfox`. Okulun gerçek sitelerine giden tek test `test/canli.mjs`: giriş yapmadan, herkese açık sayfalar hâlâ okunabiliyor mu diye bakar.

**Hata bildirirken ve katkı yaparken gerçek veri paylaşma.** Ekran görüntüsünde ya da kopyaladığın sayfada adın, numaran, notların ve maillerin olabilir. Testlere yalnızca uydurma veri girer.

## Bilinen sınırlar

- Hazırlık öğrencisinin OBS sayfaları okunmaz. Tıp Fakültesi'nin ve hazırlığın dönem tarihleri lisans takviminden farklı olduğu için haftalar tutmayabilir.
- Hesaplanan puan ve ortalama tahmindir. Hocanın sisteme yazmadığı ağırlıkları senin yazman gerekir.
- Okul bir sayfasının yapısını değiştirirse o bölüm okunamaz. Orb bunu yazar, eski veriyi göstermeyi sürdürür.
- Firefox'ta okula kapsayıcı sekmede ya da gizli pencerede girdiysen Orb o oturumu göremez.
- Eklenti `http://localhost` üzerinde `/orb/` adresini sunan her sayfada çalışır, yalnızca 8790'da değil. Bilgisayarında bu adresi güvenmediğin bir programa açma.

## Lisans

Kod [MIT lisanslı](LICENSE). Lisans üniversitenin adını, markalarını ve `eklenti/dersler.js` ile testlerdeki takvimde duran okul verilerini kapsamaz.
