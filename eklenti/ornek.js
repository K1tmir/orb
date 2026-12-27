// ÖRNEK: Orb'u okul hesabı olmadan gösteren uydurma veri. Hocalar, dersler, mailler, notlar ve tarihler gerçek değildir, yalnızca sondaki akademik takvim okulun herkese açık sayfasındandır.
// Kurulum sayfasındaki "Örnekle gez" açar, tasarım testleri de bunu kullanır. Örnekte hiçbir şey saklanmaz, okula istek gitmez (ortak.js, baglanti.js ve yenile.js'deki "ornek").
// Alanlar okul sayfalarında görülenleri izler. Görülmeyen alanların yanında "varsayım" yazar.
function ornekVeri() {
// Örnek hep aynı andaymış gibi çalışır.
const SIMDI = new Date("2026-12-22T14:20");
const SON_BAKIS = new Date("2026-12-21T21:40");
const DERSLERIN_BASI = new Date("2026-09-28T00:00");
const DERSLERIN_SONU = new Date("2027-01-01T00:00");
const TATILLER = ["2026-10-29"];

const PROGRAMLAR = ["Bilgisayar Mühendisliği", "İktisat"]; // ikincisi çift ana dal

// simge: adı uydurma, kodu okulda başka bir dersin olanlarda elle yazılır.
const DERSLER = [
  { id: "ce221", kod: "CE 221", ad: "Veri Yapıları ve Algoritmalar", kisa: "Veri Yapıları", hoca: "Dr. Nehir Uçarsu", sube: 2, program: 0 },
  { id: "ce223", kod: "CE 223", ad: "Veritabanı Sistemleri", kisa: "Veritabanı", hoca: "Dr. Kaan Değirmenci", sube: 1, program: 0 },
  { id: "math240", kod: "MATH 240", ad: "Mühendisler için Olasılık ve İstatistik", kisa: "Olasılık", hoca: "Dr. Bora Işıldak", sube: 3, program: 0 },
  { id: "phys102", kod: "PHYS 102", ad: "Fizik II", kisa: "Fizik", hoca: "Dr. İdil Şenyuva", sube: 4, program: 0 },
  { id: "eng310", kod: "ENG 310", ad: "Akademik Yazım", kisa: "Akademik Yazım", hoca: "Öğr. Gör. Gülce Dağdelen", sube: 5, program: 0, simge: "kalem" },
  { id: "econ203", kod: "ECON 203", ad: "Mikroekonomi", kisa: "Mikroekonomi", hoca: "Dr. Çağla Öztepe", sube: 1, program: 1, simge: "arz-talep" },
];

// OBS: Ders Programı. gun: 1 pazartesi. saat: art arda ders saati. Bir saat 45 dakika, başlangıçlar 55 dakika arayla (08:30, 09:25, 10:20 ...).
const HAFTALIK = [
  { ders: "math240", gun: 1, bas: "08:30", bit: "10:10", saat: 2, yer: "C 304" },
  { ders: "ce221", gun: 1, bas: "10:20", bit: "12:55", saat: 3, yer: "M 102" },
  { ders: "phys102", gun: 1, bas: "13:05", bit: "14:45", saat: 2, yer: "C 118" },
  { ders: "econ203", gun: 1, bas: "14:55", bit: "16:35", saat: 2, yer: "E 105" },
  { ders: "eng310", gun: 2, bas: "09:25", bit: "11:05", saat: 2, yer: "A 210" },
  { ders: "ce223", gun: 2, bas: "13:05", bit: "14:45", saat: 2, yer: "M 104" },
  { ders: "phys102", gun: 2, bas: "14:55", bit: "16:35", saat: 2, yer: "C 118" },
  { ders: "math240", gun: 3, bas: "08:30", bit: "10:10", saat: 2, yer: "C 304" },
  { ders: "ce221", gun: 3, bas: "13:05", bit: "14:45", saat: 2, yer: "M 102" },
  { ders: "eng310", gun: 4, bas: "10:20", bit: "12:00", saat: 2, yer: "A 210" },
  { ders: "econ203", gun: 4, bas: "13:05", bit: "15:40", saat: 3, yer: "E 105" },
  { ders: "phys102", gun: 5, bas: "08:30", bit: "10:10", saat: 2, yer: "C 118" },
  { ders: "ce223", gun: 5, bas: "11:15", bit: "12:55", saat: 2, yer: "M 201" },
];

// IEULearn: Ödevler. Denemede başlık, son teslim ve durum görüldü. Açıklama ve ekler varsayım.
const ODEVLER = [
  { id: "odev4", ders: "ce221", ad: "Ödev 4: Ağaç yapıları", verildi: "2026-12-10T10:00", son: "2026-12-22T23:59", teslim: false,
    metin: ["İkili arama ağacı için ekleme, silme ve üç dolaşma yöntemini yazın.", "Kodu ve kısa raporu tek bir zip dosyası olarak yükleyin. Raporda her işlemin karmaşıklığını birer cümleyle açıklayın."],
    ekler: ["odev4.pdf", "baslangic-kodu.zip"] },
  { id: "sunum", ders: "eng310", ad: "Sunum taslağı", verildi: "2026-12-11T09:00", son: "2026-12-24T17:00", teslim: false,
    metin: ["Final sunumunuzun ana fikrini, üç alt başlığını ve en az iki kaynağını yazın.", "Bir sayfayı geçmesin."], ekler: ["taslak-sablonu.docx"] },
  { id: "lab5", ders: "phys102", ad: "Lab raporu 5: İndüksiyon", verildi: "2026-12-15T11:00", son: "2026-12-25T23:59", teslim: true,
    metin: ["Ölçüm tablosunu ve hata hesabını ekleyin."], ekler: ["lab-foyu-5.pdf"] },
  { id: "odev6", ders: "math240", ad: "Ödev 6: Merkezî limit teoremi", verildi: "2026-12-22T10:18", son: "2026-12-28T23:59", teslim: false,
    metin: ["1, 3, 4 ve 7. soruları çözün. Adımları gösterin.", "Elle yazıp tarayabilirsiniz."], ekler: ["odev6.pdf"] },
  { id: "vaka2", ders: "econ203", ad: "Vaka analizi 2", verildi: "2026-12-17T16:00", son: "2026-12-29T12:00", teslim: false,
    metin: ["Veri dosyasındaki fiyat değişiminin talebe etkisini iki sayfada yorumlayın."], ekler: ["vaka2.pdf", "vaka2-veri.xlsx"] },
  { id: "proje", ders: "ce223", ad: "Proje teslimi: Kütüphane veritabanı", verildi: "2026-11-24T14:00", son: "2026-12-30T18:00", teslim: false,
    metin: ["Şema, örnek veri ve en az on sorgu teslim edin.", "Grup adına bir kişi yüklesin."], ekler: ["proje-tanimi.pdf", "proje-sablonu.docx"] },
  { id: "lab4", ders: "phys102", ad: "Lab raporu 4: Manyetik alan", verildi: "2026-12-01T11:00", son: "2026-12-11T23:59", teslim: false,
    metin: ["Ölçüm tablosunu ve grafikleri ekleyin."], ekler: ["lab-foyu-4.pdf"] },
  { id: "odev3", ders: "ce221", ad: "Ödev 3: Yığın ve kuyruk", verildi: "2026-11-26T10:00", son: "2026-12-08T23:59", teslim: true,
    metin: ["Yığın ve kuyruğu bağlı liste ile yazın."], ekler: ["odev3.pdf"] },
  { id: "odev5", ders: "math240", ad: "Ödev 5: Sürekli dağılımlar", verildi: "2026-12-04T10:00", son: "2026-12-14T23:59", teslim: true,
    metin: ["2, 5 ve 6. soruları çözün."], ekler: ["odev5.pdf"] },
];

// IEULearn: Testler. Denemede yalnızca boş hali görüldü, bütün alanlar varsayım.
const TESTLER = [
  { id: "quiz2", ders: "econ203", ad: "Kısa sınav 2: Tüketici teorisi", acilis: "2026-12-20T09:00", son: "2026-12-27T23:59", dakika: 20, bitti: false },
  { id: "quiz3", ders: "ce223", ad: "Kısa sınav 3: Normalizasyon", verildi: "2026-12-22T09:30", acilis: "2026-12-23T20:00", son: "2026-12-23T23:00", dakika: 30, bitti: false },
  { id: "quizce", ders: "ce221", ad: "Kısa sınav 2: Karmaşıklık", acilis: "2026-12-09T18:00", son: "2026-12-09T21:00", dakika: 25, bitti: true },
];

// OBS: Sınav Takvimi
const SINAVLAR = [
  { ders: "ce221", ad: "Ara sınav", tarih: "2026-11-09T10:00", yer: "M 101", oran: 30 },
  { ders: "math240", ad: "Ara sınav", tarih: "2026-11-10T13:00", yer: "C 304", oran: 30 },
  { ders: "phys102", ad: "Ara sınav", tarih: "2026-11-12T10:00", yer: "C 118", oran: 30 },
  { ders: "ce223", ad: "Ara sınav", tarih: "2026-11-13T14:00", yer: "M 101", oran: 25 },
  { ders: "econ203", ad: "Ara sınav", tarih: "2026-11-14T10:00", yer: "E 105", oran: 35 },
  { ders: "ce221", ad: "Final", tarih: "2027-01-04T10:00", yer: "M 101", oran: 40 },
  { ders: "math240", ad: "Final", tarih: "2027-01-06T13:00", yer: "C 304", oran: 45 },
  { ders: "phys102", ad: "Final", tarih: "2027-01-08T10:00", yer: "C 118", oran: 40 },
  { ders: "ce223", ad: "Final", tarih: "2027-01-11T14:00", yer: "M 101", oran: 35 },
  { ders: "econ203", ad: "Final", tarih: "2027-01-13T10:00", yer: "E 105", oran: 50 },
  { ders: "eng310", ad: "Final sunumu", tarih: "2027-01-14T10:00", yer: null, oran: 30 },
];

// IEULearn takvimindeki sınavlar. Alanlar varsayım: orada sınav olup olmadığı görülmedi. OBS'yle bilerek uyuşmuyor.
const SINAVLAR_LEARN = [
  { ders: "eng310", ad: "Final sunumu", tarih: "2027-01-13T14:00" },
];

// IEULearn: Duyurular. degisti: hoca duyuruyu sonradan değiştirdiyse yeni metni ve zamanı; IEULearn bunu ikinci bir bildirimle haber veriyor.
const DUYURULAR = [
  { id: "d1", ders: "ce221", baslik: "Ödev 4 için teslim saati 23:59 oldu", tarih: "2026-12-22T11:05",
    metin: ["Merhaba,", "Dünkü bağlantı sorunu yüzünden Ödev 4 için teslim saatini bugün 17:00 yerine 23:59 yaptım. Bundan sonra gelen teslimleri kabul etmeyeceğim.", "Kodunuzu tek bir zip dosyası olarak yükleyin."], ekler: [] },
  { id: "d2", ders: "ce221", baslik: "Final konuları ve örnek sorular", tarih: "2026-12-22T09:12",
    metin: ["Final, ilk haftadan 13. haftaya kadar bütün konuları kapsıyor. Ağırlık ağaçlarda, öncelik kuyruklarında ve çizgelerde.", "Örnek sorular ekte. Çözümleri 28 Aralık dersinde birlikte yapacağız."], ekler: ["final-konulari.pdf", "ornek-sorular.pdf"] },
  { id: "d3", ders: "ce223", baslik: "Kısa sınav 3 çarşamba akşamı", tarih: "2026-12-21T22:30",
    metin: ["Normalizasyon konulu kısa sınav 23 Aralık Çarşamba günü 20:00 ile 23:00 arasında açık olacak.", "Süre 30 dakika. Tek hakkınız var, bağlantınızı önceden kontrol edin."], ekler: [] },
  { id: "d4", ders: "math240", baslik: "Ödev 6 yayında", tarih: "2026-12-22T10:20",
    metin: ["Merkezî limit teoremi ödevini yükledim. Son teslim 28 Aralık Pazartesi 23:59.", "Çözümlü soruları da materyallere ekledim, önce onlara bakın."], ekler: ["odev6.pdf"] },
  { id: "d5", ders: "phys102", baslik: "Cuma günkü ders C 120’de", tarih: "2026-12-21T16:45", okundu: true,
    metin: ["25 Aralık Cuma dersini bir seferliğine C 120’de yapacağız. C 118’in projeksiyonu arızalı."], ekler: [],
    degisti: { tarih: "2026-12-22T12:40", metin: ["25 Aralık Cuma dersini bir seferliğine C 120’de yapacağız. C 118’in projeksiyonu arızalı.", "Ders 08:30 yerine 09:25’te başlayacak."] } },
  { id: "d6", ders: "eng310", baslik: "Sunum sıralaması", tarih: "2026-12-20T13:30", okundu: true,
    metin: ["Final sunumlarının sırası ekte. Değişiklik istiyorsanız 24 Aralık’a kadar aranızda anlaşıp bana yazın."], ekler: ["sunum-sirasi.xlsx"] },
  { id: "d7", ders: "econ203", baslik: "Perşembe dersi çevrim içi", tarih: "2026-12-22T08:40",
    metin: ["24 Aralık dersini çevrim içi yapacağız. Bağlantıyı ders sabahı buradan paylaşacağım.", "Kaydı aynı gün Panopto’ya yükleyeceğim."], ekler: [] },
  { id: "d8", ders: "ce221", baslik: "Ödev 3 çözümleri", tarih: "2026-12-15T17:20", okundu: true,
    metin: ["Ödev 3 çözümleri ekte. Üçüncü soruda iki farklı yol var, ikisine de bakın."], ekler: ["odev3-cozum.pdf"] },
  { id: "d9", ders: "phys102", baslik: "Lab raporu 4 için son hatırlatma", tarih: "2026-12-09T12:00", okundu: true,
    metin: ["Lab raporu 4 için son teslim 11 Aralık Cuma 23:59."], ekler: [] },
];

// IEULearn: Mesajlar. Hocanın sistemden yazdığı mesaj, duyurudan ayrı bir kutu. Derse nasıl bağlanacağı denenmedi, varsayım.
const ILETILER = [
  { id: "i1", ders: "ce223", kimden: "Kaan Değirmenci", baslik: "Ders anketi", tarih: "2026-12-22T13:05", metin: ["Dersle ilgili kısa bir anket hazırladım. Beş dakikanızı ayırırsanız sevinirim."], ekler: [] },
];

// Webmail. asil: mailin haber verdiği IEULearn duyurusu ya da ödevi; o zaten görünüyorsa mail ayrıca gösterilmez.
// yer: derse bağlı olmayanın grubu (kur.js, mailinYeri). kisiler dışındakiler okulun herkese yolladıkları.
const MAILLER = [
  { id: "m1", ders: "ce221", kimden: "Nehir Uçarsu", adres: "nehir.ucarsu@example.edu", konu: "Yarınki derse dizüstü bilgisayar getirin", tarih: "2026-12-22T13:41",
    metin: ["Yarın AVL ağaçlarını birlikte kodlayacağız. Bilgisayarınızda bir derleyici kurulu olsun.", "Getiremeyenler yanındakiyle çalışabilir."], ekler: [] },
  { id: "m2", ders: "ce221", kimden: "Nehir Uçarsu", adres: "nehir.ucarsu@example.edu", konu: "Ynt: Ödev 4, üçüncü soru", tarih: "2026-12-21T19:02", okundu: true,
    metin: ["Evet, iki çocuklu düğümü silerken ardılını kullanabilirsin. Öncülünü kullanmak da doğru kabul edilecek."], ekler: [] },
  { id: "m3", ders: "ce223", kimden: "Kaan Değirmenci", adres: "kaan.degirmenci@example.edu", konu: "Proje gruplarının son hali", tarih: "2026-12-22T12:15",
    metin: ["Grupların son hali ekte. Grubu olmayan iki kişiyi 4. gruba ekledim.", "Yanlışlık varsa cuma dersine kadar yazın."], ekler: ["gruplar.xlsx"] },
  { id: "m4", ders: "ce223", kimden: "Kaan Değirmenci", adres: "kaan.degirmenci@example.edu", konu: "Proje şablonu güncellendi", tarih: "2026-12-21T10:30", okundu: true,
    metin: ["Şablona sorgu listesi bölümü eklendi. Eski şablonla başlayanlar yalnızca bu bölümü kopyalasın."], ekler: ["proje-sablonu.docx"] },
  { id: "m5", ders: "math240", kimden: "Bora Işıldak", adres: "bora.isildak@example.edu", konu: "Bu haftaki ofis saati perşembe", tarih: "2026-12-22T07:55",
    metin: ["Bu haftaki ofis saatini çarşambadan perşembeye aldım: 24 Aralık, 14:00 ile 16:00 arası, C 211."], ekler: [] },
  { id: "m6", ders: "math240", kimden: "Bora Işıldak", adres: "bora.isildak@example.edu", konu: "Ders notlarında düzeltme", tarih: "2026-12-18T18:10", okundu: true,
    metin: ["12. hafta notlarının 4. sayfasındaki formülde bir işaret hatası vardı, düzelttim. Yeni dosya materyallerde."], ekler: [] },
  { id: "m7", ders: "phys102", kimden: "İdil Şenyuva", adres: "idil.senyuva@example.edu", konu: "Eksik lab raporları", tarih: "2026-12-22T09:50",
    metin: ["Lab raporu 4 bazı öğrencilerde eksik görünüyor.", "Yüklemeyenler 4 Ocak’a kadar mail ile gönderebilir."], ekler: [] },
  { id: "m8", ders: "eng310", kimden: "Gülce Dağdelen", adres: "gulce.dagdelen@example.edu", konu: "Taslağı yüklerken dikkat edin", tarih: "2026-12-21T23:15",
    metin: ["Sunum taslağını Word dosyası olarak yükleyin, PDF üzerinde yorum bırakamıyorum.", "Kaynakları APA biçiminde yazın."], ekler: [] },
  { id: "m9", ders: "eng310", kimden: "Gülce Dağdelen", adres: "gulce.dagdelen@example.edu", konu: "Kaynak gösterme rehberi", tarih: "2026-12-17T10:05", okundu: true,
    metin: ["Rehberin kısa hali ekte. Sunumdan önce okumanız yeterli."], ekler: ["kaynak-rehberi.pdf"] },
  { id: "m10", ders: "econ203", kimden: "Çağla Öztepe", adres: "cagla.oztepe@example.edu", konu: "Vaka analizi 2 için veri dosyası", tarih: "2026-12-21T15:20",
    metin: ["Vaka analizinde kullanacağınız veri dosyası ekte. İkinci sayfadaki açıklamaları okumadan başlamayın."], ekler: ["vaka2-veri.xlsx"] },
  { id: "m11", ders: null, yer: "kisiler", kimden: "Ekin Yörük", adres: "ekin.yoruk@example.edu", konu: "Lab grubu değişikliği", tarih: "2026-12-22T11:48",
    metin: ["Bu haftaki laboratuvarda 2. ve 3. gruplar yer değiştirecek. Grubunuzu kapıdaki listeden kontrol edin."], ekler: [] },
  { id: "m12", ders: null, yer: "ogrenci", kimden: "Öğrenci İşleri", adres: "ogrenciisleri@example.edu", konu: "Final programı OBS’de yayında", tarih: "2026-12-22T10:00",
    metin: ["Final sınavlarının tarihleri ve derslikleri OBS’de yayımlandı.", "Aynı saatte iki sınavı olanlar 25 Aralık’a kadar bölüm sekreterliğine başvursun."], ekler: [] },
  { id: "m13", ders: null, yer: "okul", kimden: "Kütüphane", adres: "kutuphane@example.edu", konu: "Final döneminde 24 saat açığız", tarih: "2026-12-22T09:00",
    metin: ["Kütüphane 28 Aralık ile 16 Ocak arasında 24 saat açık. Grup çalışma odaları için yer ayırtmanız gerekiyor."], ekler: [] },
  { id: "m14", ders: null, yer: "okul", kimden: "Kariyer Merkezi", adres: "kariyer@example.edu", konu: "Yaz stajı bilgilendirme toplantısı", tarih: "2026-12-21T14:00",
    metin: ["Toplantı 29 Aralık Salı 12:30’da konferans salonunda. Katılmak için kayıt gerekmiyor."], ekler: ["staj-takvimi.pdf"] },
  { id: "m15", ders: null, yer: "kampus", kimden: "Sağlık, Kültür ve Spor", adres: "spor@example.edu", konu: "Yılbaşı konseri 28 Aralık’ta", tarih: "2026-12-21T12:00", okundu: true,
    metin: ["Konser 19:00’da başlıyor. Giriş ücretsiz."], ekler: [] },
  { id: "m16", ders: null, yer: "ogrenci", kimden: "Bilgi İşlem", adres: "bilgiislem@example.edu", konu: "Planlı bakım: 26 Aralık gecesi", tarih: "2026-12-20T17:20",
    metin: ["26 Aralık 02:00 ile 06:00 arasında mail ve ders sistemlerine erişim olmayacak."], ekler: [] },
  { id: "m17", ders: null, yer: "okul", kimden: "Erasmus Ofisi", adres: "erasmus@example.edu", konu: "Bahar başvuru takvimi", tarih: "2026-12-16T11:00", okundu: true,
    metin: ["Başvurular 11 Ocak’ta açılıyor. Gerekli belgelerin listesi ekte."], ekler: ["belgeler.pdf"] },
  { id: "m18", ders: null, yer: "kampus", kimden: "Spor Merkezi", adres: "spor@example.edu", konu: "Final haftası salon saatleri", tarih: "2026-12-15T09:30", okundu: true,
    metin: ["Salon final haftasında 08:00 ile 20:00 arasında açık."], ekler: [] },

  // IEULearn'ün kendi bildirim mailleri
  { id: "b1", asil: "d1", ders: "ce221", kimden: "IEULearn", adres: "bildirim@example.edu", konu: "Yeni duyuru: Ödev 4 için teslim saati 23:59 oldu", tarih: "2026-12-22T11:06", metin: ["Veri Yapıları ve Algoritmalar dersinde yeni bir duyuru var."], ekler: [] },
  { id: "b2", asil: "d4", ders: "math240", kimden: "IEULearn", adres: "bildirim@example.edu", konu: "Yeni duyuru: Ödev 6 yayında", tarih: "2026-12-22T10:21", metin: ["Mühendisler için Olasılık ve İstatistik dersinde yeni bir duyuru var."], ekler: [] },
  { id: "b3", asil: "d7", ders: "econ203", kimden: "IEULearn", adres: "bildirim@example.edu", konu: "Yeni duyuru: Perşembe dersi çevrim içi", tarih: "2026-12-22T08:41", metin: ["Mikroekonomi dersinde yeni bir duyuru var."], ekler: [] },
  { id: "b4", asil: "odev6", ders: "math240", kimden: "IEULearn", adres: "bildirim@example.edu", konu: "Yeni ödev: Ödev 6: Merkezî limit teoremi", tarih: "2026-12-22T10:19", metin: ["Mühendisler için Olasılık ve İstatistik dersinde yeni bir ödev var."], ekler: [] },

  // 30 günden eski: listede yok, yalnızca aramada çıkar
  { id: "e1", ders: null, yer: "ogrenci", kimden: "Öğrenci İşleri", adres: "ogrenciisleri@example.edu", konu: "Ara sınav yer listesi", tarih: "2026-11-06T10:00", okundu: true, metin: ["Ara sınav derslikleri OBS’de yayımlandı."], ekler: [] },
  { id: "e2", ders: null, yer: "ogrenci", kimden: "Burs Ofisi", adres: "burs@example.edu", konu: "Burs yenileme sonucu", tarih: "2026-10-20T15:40", okundu: true, metin: ["Bursun bu yıl için yenilendi. Yapman gereken bir şey yok."], ekler: [] },
  { id: "e3", ders: "ce221", kimden: "Nehir Uçarsu", adres: "nehir.ucarsu@example.edu", konu: "Veri Yapıları: ilk hafta", tarih: "2026-09-28T17:00", okundu: true, metin: ["Ders izlencesi IEULearn’de. Ödevler dönem notunun %30’u, devam sınırı 14 saat."], ekler: ["izlence.pdf"] },
  { id: "e4", ders: null, yer: "ogrenci", kimden: "Öğrenci İşleri", adres: "ogrenciisleri@example.edu", konu: "Ders kaydın onaylandı", tarih: "2026-09-25T09:15", okundu: true, metin: ["Güz dönemi ders kaydın danışmanın tarafından onaylandı."], ekler: [] },
];

// IEULearn: Materyaller. Dosya boyutu ve yüklenme tarihi sistemden gelmiyor.
// eklendi: eklentinin dosyayı ilk gördüğü an, yalnızca son bakıştan beri gelenlerde yazar.
// Her hoca başka düzen kuruyor: bolum = üst bölüm, klasor = içindeki klasör, tarih = bölümün altında yazan aralık.
const MATERYALLER = [
  // Hafta hafta bölümler, içinde LECTURE ve LAB
  { ders: "ce221", bolum: "13. hafta: Çizgeler", klasor: "LECTURE", dosyalar: [{ ad: "Çizgeler sunumu", tur: "PDF", eklendi: "2026-12-22T09:10" }, { ad: "Okuma: En kısa yol", tur: "PDF", eklendi: "2026-12-22T09:10" }] },
  { ders: "ce221", bolum: "12. hafta: AVL ağaçları", klasor: "LECTURE", dosyalar: [{ ad: "AVL sunumu", tur: "PDF" }] },
  { ders: "ce221", bolum: "12. hafta: AVL ağaçları", klasor: "LAB", dosyalar: [{ ad: "Dengeleme alıştırması", tur: "PDF" }, { ad: "Kod örnekleri", tur: "ZIP" }] },
  { ders: "ce221", bolum: "11. hafta: Öncelik kuyrukları", klasor: "LECTURE", dosyalar: [{ ad: "Öncelik kuyrukları sunumu", tur: "PDF" }] },
  { ders: "ce221", bolum: "11. hafta: Öncelik kuyrukları", klasor: "LAB", dosyalar: [{ ad: "Kod örnekleri", tur: "ZIP" }] },
  ...["İkili arama ağaçları", "Ağaçlar", "Kuyruklar", null, "Yığınlar", "Bağlı listeler", "Özyineleme", "Karmaşıklık", "Diziler", "Giriş"].flatMap((ad, i) => (ad ? [
    { ders: "ce221", bolum: `${10 - i}. hafta: ${ad}`, klasor: "LECTURE", dosyalar: [{ ad: `${ad} sunumu`, tur: "PDF" }] },
    ...(i < 8 ? [{ ders: "ce221", bolum: `${10 - i}. hafta: ${ad}`, klasor: "LAB", dosyalar: [{ ad: `Lab ${8 - i}`, tur: "PDF" }] }] : [])] : [])),
  // Türe göre bölümler, haftalar içeride; ara sınav haftası boş
  { ders: "ce223", bolum: "Lecture Materials", klasor: "Week12", dosyalar: [{ ad: "Normalizasyon sunumu", tur: "PPTX" }, { ad: "Örnek tablolar", tur: "XLSX" }] },
  ...[11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => ({ ders: "ce223", bolum: "Lecture Materials", klasor: n === 7 ? "Week7 (Midterm Exam Week)" : `Week${n}`, dosyalar: n === 7 ? [] : [{ ad: `Lecture ${n}`, tur: "PPTX" }] })),
  { ders: "ce223", bolum: "Project Materials", dosyalar: [{ ad: "Proje tanımı", tur: "PDF" }, { ad: "Proje şablonu", tur: "DOCX" }] },
  { ders: "ce223", bolum: "Introduction to CE 223 & Ground Rules", dosyalar: [{ ad: "Öğrenci davranış kuralları", tur: "PDF" }] },
  // Konu adları; hafta yalnızca dosyanın adında ya da hiç yok
  { ders: "math240", bolum: "Merkezî limit teoremi", dosyalar: [{ ad: "Ders notu, 13. hafta", tur: "PDF" }, { ad: "Çözümlü sorular", tur: "PDF", eklendi: "2026-12-22T10:18" }] },
  { ders: "math240", bolum: "Sürekli dağılımlar", dosyalar: [{ ad: "Ders notu, 12. hafta", tur: "PDF" }, { ad: "Z tablosu", tur: "PDF" }] },
  { ders: "phys102", bolum: "Elektromanyetik indüksiyon", dosyalar: [{ ad: "Ders notu", tur: "PDF" }, { ad: "Lab föyü 5", tur: "PDF" }] },
  { ders: "eng310", bolum: "Sunum hazırlama", dosyalar: [{ ad: "Sunum rehberi", tur: "PDF" }, { ad: "Değerlendirme ölçütleri", tur: "PDF" }] },
  // Hafta numarası okulunkinden bir ileride, doğrusunu yazan tarih söylüyor
  { ders: "econ203", bolum: "Hafta 14", tarih: "21 Ara - 27 Ara", dosyalar: [{ ad: "Üretici teorisine giriş", tur: "PDF" }] },
  { ders: "econ203", bolum: "Tüketici teorisi", dosyalar: [{ ad: "Ders notu, 11 ve 12. hafta", tur: "PDF" }] },
  { ders: "econ203", bolum: "Vaka analizleri", dosyalar: [{ ad: "Vaka 2 metni", tur: "PDF" }, { ad: "Vaka 2 verisi", tur: "XLSX" }] },
];

// Üniversitenin herkese açık ders sayfası (ce.ieu.edu.tr/tr/syllabus_v2/...): Hafta, Konular, Ön Hazırlık, 16 satır. Buradaki konular uydurma. ENG 310'unki bilerek yok.
const KONULAR = {
  ce221: ["Giriş", "Diziler", "Karmaşıklık", "Özyineleme", "Bağlı listeler", "Yığınlar", "Ara sınav", "Kuyruklar", "Ağaçlar", "İkili arama ağaçları", "Öncelik kuyrukları", "AVL ağaçları", "Çizgeler", "En kısa yol", "Genel tekrar", "Final"],
  ce223: ["Giriş", "İlişkisel model", "İlişkisel cebir", "SQL: Sorgular", "SQL: Birleştirme", "SQL: Gruplama", "Ara sınav", "Varlık ilişki çizimi", "Şemaya çevirme", "Kısıtlar", "Fonksiyonel bağımlılık", "Normalizasyon", "Dizinler", "Hareket yönetimi", "Genel tekrar", "Final"],
  math240: ["Olasılığa giriş", "Koşullu olasılık", "Bayes kuralı", "Rastgele değişkenler", "Beklenen değer", "Kesikli dağılımlar", "Ara sınav", "Binom ve Poisson", "Ortak dağılımlar", "Sürekli değişkenler", "Üstel dağılım", "Normal dağılım", "Merkezî limit teoremi", "Güven aralıkları", "Genel tekrar", "Final"],
  phys102: ["Elektrik yükü", "Elektrik alan", "Gauss yasası", "Elektrik potansiyel", "Sığa", "Akım ve direnç", "Ara sınav", "Devreler", "Manyetik alan", "Biot-Savart yasası", "Ampère yasası", "Elektromanyetik indüksiyon", "İndüktans", "Alternatif akım", "Genel tekrar", "Final"],
  econ203: ["Giriş", "Arz ve talep", "Esneklik", "Tercihler", "Fayda", "Bütçe kısıtı", "Ara sınav", "Seçim", "Talep", "Gelir ve ikame etkisi", "Tüketici teorisi", "Tüketici dengesi", "Üretim", "Maliyet", "Genel tekrar", "Final"],
};
// "Ders Kitabı" ve "Önerilen Okumalar/Materyaller" alanları, düz yazı. Kitaplar uydurma.
const KAYNAKLAR = {
  ce221: { kitap: ["N. Akçay, Veri Yapıları ve Çözümleme, 3. baskı, Uydurma Yayınevi, 2021"], onerilen: ["S. Tuna, Algoritmalar, 4. baskı, Uydurma Yayınevi, 2019"] },
  ce223: { kitap: ["D. Soylu, Veritabanı Tasarımı, 6. baskı, Uydurma Yayınevi, 2020"], onerilen: ["E. Tekin, SQL Alıştırmaları, 2. baskı, Uydurma Yayınevi, 2022"] },
  math240: { kitap: ["R. Işıltan, Olasılık ve İstatistik, 9. baskı, Uydurma Yayınevi, 2018"], onerilen: [] },
  econ203: { kitap: ["T. Varlık (TV), Mikroekonomi, 8. baskı, Uydurma Yayınevi, 2021", "Ders Notları ve Alıştırmalar (DN&A)"], onerilen: [] },
};
// "Ön Hazırlık" hücreleri, 1. haftadan başlar. Gerçek sayfalardaki gibi her dersinki başka: künyeyi her hafta yineleyen, kısa ad yazan, kısaltma kullanan, boş ya da "-".
const ON_HAZIRLIK = {
  ce221: ["1.1, 1.2", "2.1", "2.2 – 2.4", "1.3", "3.1 – 3.3", "3.6", null, "3.7", "4.1, 4.2", "4.3", "6.1 – 6.4", "4.4", "9.1, 9.2", "9.3", null, null].map((b) => (b ? `N. Akçay, Veri Yapıları ve Çözümleme, 3. baskı, Uydurma Yayınevi, 2021 (Bölüm ${b})` : "-")),
  ce223: ["Soylu, Bölüm 1", "Soylu, Bölüm 2", "Soylu, Bölüm 2", "Soylu, Bölüm 3; Tekin, Bölüm 1", "Soylu, Bölüm 4; Tekin, Bölüm 2", "Tekin, Bölüm 3", "-", "Soylu, Bölüm 6", "Soylu, Bölüm 7", "", "Soylu, Bölüm 8", "Soylu, Bölüm 8", "Soylu, Bölüm 14", "Soylu, Bölüm 17 ve 18", "-", "-"],
  math240: ["", "", "", "", "", "", "", "", "", "", "", "", "Önceki haftanın çözümlü soruları", "", "-", "-"],
  econ203: ["Bölüm 1 TV ve DN&A", "Bölüm 2 TV ve DN&A", "Bölüm 3 TV ve DN&A", "Bölüm 3 TV ve DN&A", "Bölüm 4 TV ve DN&A", "Bölüm 5 TV ve DN&A", "", "Bölüm 6 TV ve DN&A", "Bölüm 7 TV ve DN&A", "Bölüm 8 TV ve DN&A", "Bölüm 9 TV ve DN&A", "Bölüm 9 TV ve DN&A", "Bölüm 10 TV ve DN&A", "Bölüm 11 TV ve DN&A", "", ""],
};
// Dersin hocasından başka eğitmenler, aynı sayfadan. Sayfada e-posta yok; adres, gelen maillerden bulunur.
const ASISTANLAR = { ce221: ["Araş. Gör. Toprak Seçkiner"], phys102: ["Araş. Gör. Mavi Tunalı"] };

// Panopto. sure ve konum saniye, ilerleme yüzde.
const KAYITLAR = [
  { id: "k1", ders: "ce221", ad: "13. hafta: Çizgeler", tarih: "2026-12-21T10:21", sure: 6120, ilerleme: 0, konum: 0, eklendi: "2026-12-22T08:00" },
  { id: "k2", ders: "ce221", ad: "12. hafta: AVL ağaçları, 2. bölüm", tarih: "2026-12-16T13:07", sure: 5880, ilerleme: 24, konum: 1390 },
  { id: "k3", ders: "ce221", ad: "12. hafta: AVL ağaçları, 1. bölüm", tarih: "2026-12-14T10:22", sure: 6010, ilerleme: 100, konum: 6010 },
  { id: "k8", ders: "ce221", ad: "Öncelik kuyrukları", tarih: "2026-12-07T10:21", sure: 6060, ilerleme: 100, konum: 6060 },
  { id: "k9", ders: "ce221", ad: "CE221 ders kaydı", tarih: "2026-11-30T10:20", sure: 5930, ilerleme: 100, konum: 5930 },
  { id: "k4", ders: "math240", ad: "13. hafta: Merkezî limit teoremi", tarih: "2026-12-21T08:33", sure: 5940, ilerleme: 0, konum: 0, eklendi: "2026-12-22T07:30" },
  { id: "k5", ders: "math240", ad: "12. hafta: Normal dağılım", tarih: "2026-12-16T08:32", sure: 6060, ilerleme: 61, konum: 3700 },
  { id: "k6", ders: "ce223", ad: "12. hafta: Normalizasyon", tarih: "2026-12-18T11:17", sure: 5700, ilerleme: 0, konum: 0 },
  { id: "k7", ders: "econ203", ad: "12. hafta: Tüketici dengesi", tarih: "2026-12-17T13:06", sure: 8640, ilerleme: 45, konum: 3888 },
];

// IEULearn: mygrades
const NOTLAR_LEARN = [
  { ders: "ce221", oge: "Ödev 3: Yığın ve kuyruk", tur: "Ödev", durum: "Notlandı", tarih: "2026-12-15T17:00", puan: 70, tam: 100 },
  { ders: "ce221", oge: "Kısa sınav 2: Karmaşıklık", tur: "Test", durum: "Notlandı", tarih: "2026-12-09T21:00", puan: 9, tam: 10 },
  { ders: "ce221", oge: "Ödev 2: Bağlı listeler", tur: "Ödev", durum: "Notlandı", tarih: "2026-11-17T12:00", puan: 85, tam: 100 },
  { ders: "ce221", oge: "Ödev 4: Ağaç yapıları", tur: "Ödev", durum: "Notlanmadı", tarih: null, puan: null, tam: 100 },
  { ders: "math240", oge: "Ödev 5: Sürekli dağılımlar", tur: "Ödev", durum: "Notlandı", tarih: "2026-12-19T10:00", puan: 18, tam: 20 },
  { ders: "math240", oge: "Ödev 4: Kesikli dağılımlar", tur: "Ödev", durum: "Notlandı", tarih: "2026-12-05T10:00", puan: 14, tam: 20 },
  { ders: "ce223", oge: "Kısa sınav 2: SQL", tur: "Test", durum: "Notlandı", tarih: "2026-12-02T14:00", puan: 8, tam: 10 },
  { ders: "phys102", oge: "Lab raporu 3", tur: "Ödev", durum: "Notlandı", tarih: "2026-12-03T09:00", puan: 88, tam: 100 },
  { ders: "phys102", oge: "Ara sınav", tur: "Test", durum: "Notlandı", tarih: "2026-11-24T10:00", puan: 62, tam: 100 }, // OBS'de 58
  { ders: "econ203", oge: "Vaka analizi 1", tur: "Ödev", durum: "Notlandı", tarih: "2026-11-30T15:00", puan: 42, tam: 50 },
];

// OBS: Not Listesi
const NOTLAR_OBS = [
  { ders: "ce221", sinavlar: "Ara sınav 78", ort: null, harf: null, durum: "Devam ediyor" },
  { ders: "ce223", sinavlar: "Ara sınav 71", ort: null, harf: null, durum: "Devam ediyor" },
  { ders: "math240", sinavlar: "Ara sınav 64", ort: null, harf: null, durum: "Devam ediyor" },
  { ders: "phys102", sinavlar: "Ara sınav 58", ort: null, harf: null, durum: "Devam ediyor" },
  { ders: "eng310", sinavlar: null, ort: null, harf: null, durum: "Devam ediyor" },
  { ders: "econ203", sinavlar: "Ara sınav 82", ort: null, harf: null, durum: "Devam ediyor" },
];

// OBS: Dönem Ortalamaları. Sayılar aşağıdaki TRANSKRIPT'ten çıkıyor, biri değişirse öteki de değişmeli (denetim/notlar.mjs bakıyor).
const ORTALAMALAR = [
  { program: 0, donem: "2025–2026 Güz", ders: 7, kredi: 18, akts: 30, donemOrt: 3.4, genelOrt: 3.4 },
  { program: 0, donem: "2025–2026 Bahar", ders: 7, kredi: 21, akts: 36, donemOrt: 2.83, genelOrt: 3.09 },
  { program: 1, donem: "2025–2026 Güz", ders: 4, kredi: 10, akts: 14, donemOrt: 3.36, genelOrt: 3.36 },
  { program: 1, donem: "2025–2026 Bahar", ders: 3, kredi: 9, akts: 14, donemOrt: 2.93, genelOrt: 3.14 },
];

// Dönemler sırayla: 0 = 1. yıl güz (2025–2026), 7 = 4. yıl bahar.
const DONEMLER = Array.from({ length: 8 }, (_, i) => { const y = 2025 + (i >> 1), guz = i % 2 === 0; return { ad: `${y}–${y + 1} ${guz ? "Güz" : "Bahar"}`, mevsim: guz ? "Güz" : "Bahar", yil: guz ? y : y + 1 }; });
const SIMDIKI_DONEM = 2;

// Öğretim planı. Dersler ve AKTS'ler ce.ieu.edu.tr/tr/curr ve eco.ieu.edu.tr/tr/curr sayfalarından (22.12.2026), iki uydurma ders hariç: ENG 310 (ENG 210'un yerinde) ve ECON 203.
// OBS'deki müfredat sayfası görülmedi, alanlar varsayım. sira: müfredattaki dönem, plan: alınacağı dönem. es: ana daldan sayılan ders. notsuz: S/U ile biter (varsayım).
// Çift ana dal listesini gerçekte koordinatör belirler, buradaki uydurma bir seçim.
const MUFREDAT = [
  ...[[0, "ENG 101", "İngilizcede Akademik Beceriler I", 3, 3], [0, "FENG 101", "Mühendislik Kültürünün Temelleri", 4, 2], [0, "IUE 100", "Oryantasyon ve Kariyer Planlama", 2, 1], [0, "MATH 153", "Genel Matematik I", 6, 3], [0, "PHYS 100", "Genel Fizik I", 6, 3], [0, "SE 115", "Programlamaya Giriş I", 6, 3], [0, "SFL 1013", "İkinci Yabancı Diller I", 3, 3],
    [1, "CE 112", "Bilgisayar Mühendisliğine Giriş", 4, 3], [1, "ENG 102", "İngilizcede Akademik Beceriler II", 4, 3], [1, "MATH 154", "Genel Matematik II", 6, 3], [1, "PHYS 102", "Fizik II", 6, 3], [1, "SE 116", "Programlamaya Giriş II", 6, 3], [1, "SFL 1024", "İkinci Yabancı Diller II", 4, 3],
    [2, "CE 215", "Bilgisayar Bilimleri için Ayrık Matematik", 6, 3], [2, "CE 221", "Veri Yapıları ve Algoritmalar", 7, 4], [2, "EEE 215", "Elektrik Devrelerine ve Elektroniğe Giriş", 7, 4, 3], [2, "MATH 240", "Mühendisler için Olasılık ve İstatistik", 6, 3], [2, "SFL 201", "İkinci Yabancı Diller III", 4, 3, 3],
    [3, "CE 216", "Programlamada Temel Konular", 6, 3], [3, "CE 223", "Veritabanı Sistemleri", 7, 4], [3, "ENG 310", "Akademik Yazım", 4, 3], [3, "MATH 207", "Diferansiyel Denklemlere Giriş I", 5, 3], [3, "SFL 202", "İkinci Yabancı Diller IV", 4, 3], [3, "TURK 100", "Türk Dili", 4, 4],
    [4, "CE 315", "Otomata Kuramı ve Biçimsel Diller", 7, 4, 5], [4, "CE 323", "İşletim Sistemi Kavramları", 7, 4], [4, "EEE 242", "Sayısal Tasarım", 5, 3], [4, "MATH 250", "Mühendisler için Doğrusal Cebir", 6, 3], [4, "SE 302", "Yazılım Mühendisliğinin İlkeleri", 5, 3],
    [5, "CE 316", "Programlama Paradigmaları", 5, 3], [5, "CE 326", "Bilgisayar Ağları", 6, 3], [5, "CE 346", "Bilgisayar Mimarisi ve Organizasyon", 6, 3], [5, "FENG 345", "Mühendisler için Sayısal Yöntemler I", 7, 3], [5, "MATH 236", "Mühendislik İstatistiği", 6, 3],
    [6, "CEST 400", "Mühendislik Stajı", 5, 0, 6, { notsuz: true }], [6, "ELEC 001", "Seçmeli Ders I", 5, 3], [6, "ELEC 002", "Seçmeli Ders II", 5, 3], [6, "ELEC 003", "Seçmeli Ders III", 5, 3], [6, "FENG 497", "Çok Disiplinli Mühendislik Projeleri", 6, 3], [6, "TMD 001", "Tamamlayıcı Mühendislik Dersi I", 4, 3],
    [7, "ELEC 004", "Seçmeli Ders IV", 5, 3], [7, "ELEC 005", "Seçmeli Ders V", 5, 3], [7, "ELEC 006", "Seçmeli Ders VI", 5, 3], [7, "FENG 498", "Mühendislik Bitirme Projesi", 6, 3], [7, "HIST 100", "Atatürk İlkeleri ve İnkılap Tarihi", 4, 4], [7, "TMD 002", "Tamamlayıcı Mühendislik Dersi II", 5, 3],
  ].map(([sira, kod, ad, akts, kredi, plan = sira, ek]) => ({ program: 0, sira, kod, ad, akts, kredi, plan, ...ek })),
  ...[[0, "ECON 101", "Mikroekonominin İlkeleri", 6, 3, 3], [1, "ECON 102", "Makroekonominin İlkeleri", 6, 3, 3], [2, "ECON 203", "Mikroekonomi", 6, 3], [2, "ECON 211", "Mikroekonomi Teorisi I", 6, 3, 6], [2, "ECON 215", "Matematiksel İktisat I", 4, 3, 6], [2, "BA 221", "Finansal Muhasebe", 5, 3, 4],
    [3, "ECON 202", "Makroekonomi Teorisi", 6, 3, 7], [3, "ECON 212", "Mikroekonomi Teorisi II", 5, 3, 5], [4, "ECON 301", "Ekonometri", 6, 3], [4, "ECON 303", "Para ve Banka", 6, 3], [4, "ECON 305", "Uluslararası Ekonomi I", 6, 3], [6, "ECON 401", "Türkiye Ekonomisi", 6, 3], [7, "ECON 496", "Seminer", 8, 3],
    ...[["ENG 101", 3], ["IUE 100", 2, 1], ["MATH 101", 6, 3, "Genel Matematik I", "MATH 153"], ["SFL 1013", 3], ["ENG 102", 4], ["MATH 102", 6, 3, "Genel Matematik II", "MATH 154"], ["SFL 1024", 4], ["SFL 201", 4], ["SFL 202", 4], ["TURK 100", 4, 4], ["HIST 100", 4, 4]].map(([kod, akts, kredi = 3, ad, es = kod]) => [0, kod, ad, akts, kredi, 0, { es }]),
  ].map(([sira, kod, ad, akts, kredi, plan = sira, ek]) => ({ program: 1, sira, kod, ad, akts, kredi, plan, ...ek })),
];

for (const d of MUFREDAT) if (d.es) { const ana = MUFREDAT.find((x) => x.kod === d.es); d.ad ??= ana.ad; d.sira = ana.sira; } // ortak dersin adı ve dönemi ana daldakiyle aynı

// Önkoşullar, ders sayfalarından (22.12.2026): ce.ieu.edu.tr/tr/syllabus_v2/type/read/id/CE+221 ve eco.ieu.edu.tr/tr/syllabus/type/read/id/ECON+202 gibi. [ders, gereken en düşük not]
// "devam": not NA ya da W olmasın yeter. Bölümün çizelgesi: ce.ieu.edu.tr/tr/onkosul-zinciri. ECON 203'ün önkoşulu yok.
const ONKOSUL = {
  "MATH 154": [["MATH 153", "FD"]], "SE 116": [["SE 115", "DD"]], "CE 221": [["SE 116", "FD"]], "EEE 215": [["PHYS 102", "DD"]], "MATH 240": [["MATH 154", "FD"]], "CE 216": [["SE 116", "FD"]], "CE 223": [["CE 215", "DD"]], "MATH 207": [["MATH 154", "FD"]],
  "CE 315": [["CE 215", "DD"]], "CE 323": [["SE 115", "DD"]], "MATH 250": [["MATH 153", "FD"]], "SE 302": [["SE 116", "DD"]], "CE 316": [["SE 116", "DD"]], "CE 326": [["SE 115", "DD"]], "CE 346": [["EEE 242", "DD"]], "FENG 345": [["MATH 154", "devam"]], "MATH 236": [["MATH 154", "devam"]], "FENG 498": [["FENG 497", "DD"]],
  "MATH 102": [["MATH 101", "FD"]], "ECON 211": [["MATH 101", "DD"], ["MATH 102", "DD"], ["ECON 101", "DD"]], "ECON 202": [["ECON 102", "DD"]], "ECON 212": [["ECON 101", "DD"], ["ECON 102", "DD"], ["MATH 101", "DD"], ["MATH 102", "DD"]],
  ...Object.fromEntries(["ECON 301", "ECON 303", "ECON 305", "ECON 401", "ECON 496"].map((k) => [k, [["ECON 101", "DD"], ["ECON 102", "DD"]]])),
};
// Sınıf şartı yazıyla gelir.
const ONKOSUL_METNI = { "ENG 310": "3. ya da 4. sınıf olmak", "FENG 497": "4. sınıf olmak" };

// OBS: Transkript. Sayfası teknik denemede okunmadı, alanlar varsayım. harf: null, dönem sürüyor.
const TRANSKRIPT = [
  ...Object.entries({ "ENG 101": "AA", "FENG 101": "AA", "IUE 100": "AA", "MATH 153": "BB", "PHYS 100": "BB", "SE 115": "BA", "SFL 1013": "BB" }).map(([kod, harf]) => ({ kod, donem: 0, harf })),
  ...Object.entries({ "CE 112": "AA", "ENG 102": "BA", "MATH 154": "CB", "PHYS 102": "DD", "CE 215": "BB", "SE 116": "BA", "SFL 1024": "BB" }).map(([kod, harf]) => ({ kod, donem: 1, harf })),
  ...["CE 221", "CE 223", "MATH 240", "PHYS 102", "ENG 310", "ECON 203"].map((kod) => ({ kod, donem: 2, harf: null })),
];

// Öğrencinin senaryoları, yalnızca tarayıcıda. ders: beklenen not ve taşınan dönem. tekrar: not yükseltme. kalan: not yazılmayan derslere verilen not.
const ILK_PLANLAR = [
  { id: "p1", ad: "Beklediğim", kalan: "", ders: { "CE 221": { harf: "BB" }, "CE 223": { harf: "CB" }, "MATH 240": { harf: "CC" }, "PHYS 102": { harf: "BB" }, "ENG 310": { harf: "AA" }, "ECON 203": { harf: "BA" } }, tekrar: {} },
  { id: "p2", ad: "Matematik yükselirse", kalan: "BB", ders: { "PHYS 102": { harf: "BA" } }, tekrar: { "MATH 154": { harf: "AA", donem: 3 } } },
];

// Öğrencinin not hesabı için yazdıkları, yalnızca tarayıcıda. grup: ağırlık, adet, en iyi kaçı. t: IEULearn'deki tür, g: kendi eklediği. kendi: okulun notu gelmeden yazdıkları. math240 ve econ203'te okuldakiyle bilerek uyuşmuyor.
const ILK_AGIRLIK = {
  ce223: { grup: { "t:Test": { agirlik: 20, adet: 5 }, g1: { ad: "Proje", agirlik: 20, adet: 3, farkli: 1 } }, yuzde: { "b:g1:1": 30, "b:g1:2": 30, "b:g1:3": 40 }, hedef: 70 },
  math240: { grup: { "t:Ödev": { agirlik: 25, adet: 5 } }, kendi: { "b:t:Ödev:5": { puan: 19, tam: 20 } } },
  econ203: { grup: { "a:Final": { agirlik: 45, adet: 1 } } },
};

// OBS: Devamsızlık Durumu, toplam saat. Hocaların çoğu henüz girmemiş.
const OBS_DEVAMSIZLIK = { ce221: 0, ce223: 0, math240: 0, phys102: 0, eng310: 6, econ203: 0 };

// Öğrencinin kendi kaydı: gelmediği her ders saati ayrı durur, bir dersin yalnızca bir saatine gelmemek de yazılabilir. elle: programda olmayan saatler.
const ILK_YOKLAMA = {
  ce221: { gun: { "2026-10-12T11:15": 1, "2026-10-12T12:10": 1, "2026-11-11T13:05": 1, "2026-11-11T14:00": 1, "2026-12-14T11:15": 1, "2026-12-14T12:10": 1 }, elle: 0 },
  math240: { gun: { "2026-11-25T08:30": 1, "2026-11-25T09:25": 1 }, elle: 0 },
  phys102: { gun: { "2026-10-16T08:30": 1, "2026-10-16T09:25": 1, "2026-11-06T08:30": 1, "2026-11-06T09:25": 1, "2026-11-20T08:30": 1, "2026-11-20T09:25": 1, "2026-12-15T14:55": 1, "2026-12-15T15:50": 1 }, elle: 1 },
  eng310: { gun: { "2026-10-22T10:20": 1, "2026-10-22T11:15": 1, "2026-12-03T10:20": 1, "2026-12-03T11:15": 1 }, elle: 0 },
  econ203: { gun: { "2026-11-19T13:05": 1, "2026-11-19T14:00": 1, "2026-11-19T14:55": 1, "2026-12-21T15:50": 1 }, elle: 0 },
};
const ILK_SINIR = { ce221: 14, ce223: 14, math240: 12, phys102: 10, eng310: 12 }; // Mikroekonomi'ninki girilmemiş

// OKULUN GERÇEK AKADEMİK TAKVİMİ, uydurma değil: https://www.ieu.edu.tr/tr/akademik-takvim sayfasının 22.12.2026 tarihli kopyası.
// Eklenti bu sayfayı doğrudan okuyacak. Satır: ad (büyük harfler küçültüldü), sitedeki tarih yazısı, ilk gün, son gün. Okuma saati taslağın sabit saatine göre.
const AKADEMIK_OKUMA = "2026-12-22T14:18";
const AKADEMIK_OKUL = {
  hazirlik: [
    { donem: "2026–2027 Güz", notlar: ["28 Ekim 2026 Çarşamba 08.30-13.00 arası Cumhuriyet Bayramı resmi tatiline dahil edilmiştir."], satirlar: [
      ["30 Ağustos Zafer Bayramı (Resmî Tatil)", "30 Ağustos 2026 Pazar", "2026-08-30", "2026-08-30"],
      ["İngilizce düzey belirleme ve İngilizce yeterlilik sınavları (Yeni kayıtlanacak yüksek lisans öğrencileri için)", "3–4 Eylül 2026", "2026-09-03", "2026-09-04"],
      ["İngilizce düzey belirleme ve İngilizce yeterlilik sınavları (Yeni kayıtlanan ön lisans ve lisans öğrencileri için)", "1–2–3 Eylül 2026", "2026-09-01", "2026-09-03"],
      ["Devam Eden Öğrencilerin Mali Kayıtlarının Tamamlanması için son gün", "11 Eylül 2026", "2026-09-11", "2026-09-11"],
      ["Yabancı Diller Yüksekokulu Hazırlık öğrencileri için oryantasyon", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["Tüm öğrenciler için Welcome Day", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["İngilizce Hazırlık 1. modül Dersleri Öğrencileri için derslerin başlaması", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["Kayıt Dondurma Başvurusu son gün", "9 Ekim 2026", "2026-10-09", "2026-10-09"],
      ["29 Ekim Cumhuriyet Bayramı (Resmî Tatil)", "28 Ekim 2026 Çarşamba tüm gün ve 29 Ekim 2026 Perşembe tüm gün", "2026-10-28", "2026-10-29"],
      ["1. modül derslerinin sona ermesi", "13 Kasım 2026", "2026-11-13", "2026-11-13"],
      ["1. modül sonu sınavı", "16–17 Kasım 2026", "2026-11-16", "2026-11-17"],
      ["2. modül derslerinin başlaması", "23 Kasım 2026", "2026-11-23", "2026-11-23"],
      ["Yılbaşı (Resmî Tatil)", "1 Ocak 2027 Cuma", "2027-01-01", "2027-01-01"],
      ["2. modül derslerin sona ermesi", "15 Ocak 2027", "2027-01-15", "2027-01-15"],
      ["2. modül sonu sınavı", "18–19 Ocak 2027", "2027-01-18", "2027-01-19"],
      ["Devam Eden Öğrenciler için İngilizce yeterlilik sınavı", "21–22 Ocak 2027", "2027-01-21", "2027-01-22"],
    ] },
    { donem: "2026–2027 Bahar", notlar: [], satirlar: [
      ["Devam Eden Öğrencilerin Mali Kayıtlarının Tamamlanması için son gün", "5 Şubat 2027", "2027-02-05", "2027-02-05"],
      ["3. modül derslerin başlaması", "10 Şubat 2027", "2027-02-10", "2027-02-10"],
      ["Kayıt Dondurma Başvurusu son gün", "5 Mart 2027", "2027-03-05", "2027-03-05"],
      ["Ramazan Bayramı (Resmî Tatil)", "8 Mart 2027 Pazartesi saat 12:00'den sonra, 9 Mart 2027 Salı tam gün, 10 Mart 2027 Çarşamba tam gün, 11 Mart 2027 Perşembe tam gün", "2027-03-08", "2027-03-11"],
      ["3. modül derslerinin sona ermesi", "9 Nisan 2027", "2027-04-09", "2027-04-09"],
      ["3. modül sonu sınavı", "12–13 Nisan 2027", "2027-04-12", "2027-04-13"],
      ["3. modül sonu İngilizce yeterlik sınavı", "12–13 Nisan 2027", "2027-04-12", "2027-04-13"],
      ["4. modül derslerinin başlaması", "19 Nisan 2027", "2027-04-19", "2027-04-19"],
      ["23 Nisan Ulusal Egemenlik ve Çocuk Bayramı (Resmî Tatil)", "23 Nisan 2027 Cuma", "2027-04-23", "2027-04-23"],
      ["01 Mayıs Emek ve Dayanışma Günü (Resmî Tatil)", "1 Mayıs 2027 Cumartesi", "2027-05-01", "2027-05-01"],
      ["Bahar Şenlikleri", "4–5–6 Mayıs 2027", "2027-05-04", "2027-05-06"],
      ["Kurban Bayramı (Resmî Tatil)", "15 Mayıs 2027 Cumartesi saat 12:00'den sonra, 16 Mayıs 2027 Pazar tam gün, 17 Mayıs 2027 Pazartesi tam gün, 18 Mayıs 2027 Salı tam gün, 19 Mayıs 2027 Çarşamba tam gün", "2027-05-15", "2027-05-19"],
      ["19 Mayıs Atatürk'ü Anma Gençlik ve Spor Bayramı (Resmî Tatil)", "19 Mayıs 2027 Çarşamba", "2027-05-19", "2027-05-19"],
      ["4. modül derslerinin sona ermesi", "11 Haziran 2027", "2027-06-11", "2027-06-11"],
      ["4. modül sonu sınavı", "14–15 Haziran 2027", "2027-06-14", "2027-06-15"],
      ["Devam Eden Öğrenciler için İngilizce yeterlilik sınavı", "17–18 Haziran 2027", "2027-06-17", "2027-06-18"],
    ] },
    { donem: "2026–2027 Yaz", notlar: ["2027-2028 öğretim yılı için Tüm Ön lisans-lisans Öğrencileri için ve İngilizce Hazırlık 1. Modül derslerinin başlangıcının 20 Eylül 2027 olması planlanmaktadır."], satirlar: [
      ["Ders kayıtları ve Mali Kayıtların Tamamlanması", "23–24 Haziran 2027", "2027-06-23", "2027-06-24"],
      ["Yaz Destek Programı (başlangıç-bitiş)", "28 Haziran–23 Temmuz 2027", "2027-06-28", "2027-07-23"],
      ["15 Temmuz Demokrasi ve Milli Birlik Günü (Resmî Tatil)", "15 Temmuz 2027 Perşembe", "2027-07-15", "2027-07-15"],
      ["Yaz destek programı sınavı", "26–27 Temmuz 2027", "2027-07-26", "2027-07-27"],
      ["Akademik Yılsonu İngilizce yeterlik sınavı", "2–3 Ağustos 2027", "2027-08-02", "2027-08-03"],
      ["15 Temmuz 2027 Perşembe Günü yapılamayan derslerin telafisi", "14 Ağustos 2027", "2027-08-14", "2027-08-14"],
      ["30 Ağustos Zafer Bayramı (Resmî Tatil)", "30 Ağustos 2027 Pazartesi", "2027-08-30", "2027-08-30"],
    ] },
  ],
  lisans: [
    { donem: "2026–2027 Güz", notlar: ["28 Ekim 2026 Çarşamba 08.30-13.00 arası Cumhuriyet Bayramı resmi tatiline dahil edilmiştir."], satirlar: [
      ["30 Ağustos Zafer Bayramı (Resmî Tatil)", "30 Ağustos 2026 Pazar", "2026-08-30", "2026-08-30"],
      ["ENG 101-ING 101 - ING 105 Dersleri Muafiyet Başvuruları", "7–8 Eylül 2026", "2026-09-07", "2026-09-08"],
      ["İkinci Yabancı Dil Dersleri Muafiyet Başvuruları", "9 Eylül 2026", "2026-09-09", "2026-09-09"],
      ["ENG 101-ING 101 - ING 105 Dersleri muafiyet sınavları", "10 Eylül 2026", "2026-09-10", "2026-09-10"],
      ["İkinci Yabancı Dil Dersleri muafiyet sınavları", "11 Eylül 2026", "2026-09-11", "2026-09-11"],
      ["Devam Eden Öğrencilerin Mali Kayıtlarının Tamamlanması için son gün", "11 Eylül 2026", "2026-09-11", "2026-09-11"],
      ["Lisans ve Ön lisans 1.sınıf öğrencileri için oryantasyon", "14 Eylül 2026", "2026-09-14", "2026-09-14"],
      ["Ders kayıtları", "15 Eylül 2026 saat 10.00'dan 17 Eylül 2026 saat 09.00'a kadar", "2026-09-15", "2026-09-17"],
      ["Danışman onayları", "17 Eylül 2026 saat 10.00'dan 18 Eylül 2026 saat 16.00'ya kadar", "2026-09-17", "2026-09-18"],
      ["Ders Muafiyeti Başvurusu için son gün", "19 Eylül 2026", "2026-09-19", "2026-09-19"],
      ["Tüm öğrenciler için Welcome Day", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["Derslerin başlaması", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["Ders ekleme-bırakma", "28 Eylül 2026 saat 10.00'dan 30 Eylül 2026 saat 10.00'a kadar", "2026-09-28", "2026-09-30"],
      ["Ders ekleme-bırakma danışman onayları", "30 Eylül 2026 saat 10.00'dan 2 Ekim 2026 saat 16.00'ya kadar", "2026-09-30", "2026-10-02"],
      ["Kayıt Dondurma Başvurusu son gün", "9 Ekim 2026", "2026-10-09", "2026-10-09"],
      ["29 Ekim Cumhuriyet Bayramı (Resmî Tatil)", "28 Ekim 2026 Çarşamba tüm gün ve 29 Ekim 2026 Perşembe tüm gün", "2026-10-28", "2026-10-29"],
      ["29 Ekim 2026 Perşembe Günü Yapılamayan Derslerin Telafisi", "31 Ekim 2026 Cumartesi", "2026-10-31", "2026-10-31"],
      ["28 Ekim 2026 Çarşamba Yapılamayan Derslerin Telafisi", "Dersin ilgili öğretim elemanı ile öğrencileri için uygun bir gün ve saat diliminde gerçekleştirilecektir.", null, null],
      ["Ara sınavlar", "7–15 Kasım 2026", "2026-11-07", "2026-11-15"],
      ["Dersten çekilme", "23 Kasım–11 Aralık 2026", "2026-11-23", "2026-12-11"],
      ["Ara Sınav Notlarının Açıklanması", "7 Aralık 2026", "2026-12-07", "2026-12-07"],
      ["01 Ocak 2027 Cuma günü Yapılamayan Derslerin Telafisi", "26 Aralık 2026 Cumartesi", "2026-12-26", "2026-12-26"],
      ["Derslerin sona ermesi", "31 Aralık 2026", "2026-12-31", "2026-12-31"],
      ["Yılbaşı (Resmî Tatil)", "1 Ocak 2027 Cuma", "2027-01-01", "2027-01-01"],
      ["Final sınavları", "4–13 Ocak 2027", "2027-01-04", "2027-01-13"],
      ["Dönem Sonu Notlarının Açıklanması", "18 Ocak 2027", "2027-01-18", "2027-01-18"],
      ["Son Dönem sınav başvuruları", "20 Ocak 2027 saat 16:00'ya kadar", "2027-01-20", "2027-01-20"],
      ["Son Dönem sınavları", "25 Ocak 2027", "2027-01-25", "2027-01-25"],
      ["\"I\" (Eksik) Notlarının Açıklanması", "27 Ocak 2027", "2027-01-27", "2027-01-27"],
    ] },
    { donem: "2026–2027 Bahar", notlar: [], satirlar: [
      ["ENG 102-ING 102 - ING 106 Dersleri muafiyet başvuruları", "1–2 Şubat 2027", "2027-02-01", "2027-02-02"],
      ["İkinci Yabancı Dil Dersleri muafiyet başvuruları", "3 Şubat 2027", "2027-02-03", "2027-02-03"],
      ["ENG 102-ING 102 - ING 106 Dersleri muafiyet sınavları", "4 Şubat 2027", "2027-02-04", "2027-02-04"],
      ["İkinci Yabancı Dil Dersleri muafiyet sınavları", "5 Şubat 2027", "2027-02-05", "2027-02-05"],
      ["Devam Eden Öğrencilerin Mali Kayıtlarının Tamamlanması için son gün", "5 Şubat 2027", "2027-02-05", "2027-02-05"],
      ["Ders kayıtları", "9 Şubat 2027 saat 10.00'dan 11 Şubat 2027 saat 09.00'a kadar", "2027-02-09", "2027-02-11"],
      ["Danışman onayları", "11 Şubat 2027 saat 10.00'dan 12 Şubat 2027 saat 16.00'ya kadar", "2027-02-11", "2027-02-12"],
      ["Ders Muafiyeti Başvurusu için son gün", "12 Şubat 2027", "2027-02-12", "2027-02-12"],
      ["Derslerin başlaması", "15 Şubat 2027", "2027-02-15", "2027-02-15"],
      ["Ders ekleme-bırakma", "22 Şubat 2027 saat 10.00'dan 24 Şubat 2027 saat 10.00'a kadar", "2027-02-22", "2027-02-24"],
      ["Ders ekleme-bırakma danışman onayları", "24 Şubat 2027 saat 10.00'dan 26 Şubat 2027 saat 16.00'ya kadar", "2027-02-24", "2027-02-26"],
      ["Kayıt Dondurma Başvurusu son gün", "5 Mart 2027", "2027-03-05", "2027-03-05"],
      ["Ramazan Bayramı (Resmî Tatil)", "8 Mart 2027 Pazartesi saat 12:00'den sonra, 9 Mart 2027 Salı tam gün, 10 Mart 2027 Çarşamba tam gün, 11 Mart 2027 Perşembe tam gün", "2027-03-08", "2027-03-11"],
      ["08 Mart 2027 Pazartesi saat 12:00'den sonra yapılamayan derslerin telafisi", "13 Mart 2027 Cumartesi", "2027-03-13", "2027-03-13"],
      ["09 Mart 2027 Salı tam gün yapılamayan derslerin telafisi", "20 Mart 2027 Cumartesi", "2027-03-20", "2027-03-20"],
      ["10 Mart 2027 Çarşamba tam gün yapılamayan derslerin telafisi", "27 Mart 2027 Cumartesi", "2027-03-27", "2027-03-27"],
      ["Ara sınavlar", "10–18 Nisan 2027", "2027-04-10", "2027-04-18"],
      ["Dersten çekilme", "19 Nisan–7 Mayıs 2027", "2027-04-19", "2027-05-07"],
      ["23 Nisan Ulusal Egemenlik ve Çocuk Bayramı (Resmî Tatil)", "23 Nisan 2027 Cuma", "2027-04-23", "2027-04-23"],
      ["01 Mayıs Emek ve Dayanışma Günü (Resmî Tatil)", "1 Mayıs 2027 Cumartesi", "2027-05-01", "2027-05-01"],
      ["Ara Sınav Notlarının Açıklanması", "3 Mayıs 2027", "2027-05-03", "2027-05-03"],
      ["Bahar Şenlikleri", "4–5–6 Mayıs 2027", "2027-05-04", "2027-05-06"],
      ["Kurban Bayramı (Resmî Tatil)", "15 Mayıs 2027 Cumartesi saat 12:00'den sonra, 16 Mayıs 2027 Pazar tam gün, 17 Mayıs 2027 Pazartesi tam gün, 18 Mayıs 2027 Salı tam gün, 19 Mayıs 2027 Çarşamba tam gün", "2027-05-15", "2027-05-19"],
      ["19 Mayıs Atatürk'ü Anma Gençlik ve Spor Bayramı (Resmî Tatil)", "19 Mayıs 2027 Çarşamba", "2027-05-19", "2027-05-19"],
      ["Derslerin sona ermesi", "4 Haziran 2027", "2027-06-04", "2027-06-04"],
      ["Final sınavları", "5–14 Haziran 2027", "2027-06-05", "2027-06-14"],
      ["Dönem Sonu Notlarının Açıklanması", "17 Haziran 2027", "2027-06-17", "2027-06-17"],
      ["Son Dönem sınav başvuruları", "18 Haziran 2027 saat 16.00'ya kadar", "2027-06-18", "2027-06-18"],
      ["Son Dönem sınavları", "22 Haziran 2027", "2027-06-22", "2027-06-22"],
      ["\"I\" (Eksik) Notların Açıklanması", "24 Haziran 2027", "2027-06-24", "2027-06-24"],
    ] },
    { donem: "2026–2027 Yaz", notlar: ["2027-2028 öğretim yılı için; • Tüm Ön Lisans-Lisans Öğrencilerinin ve İngilizce Hazırlık 1. Modül derslerinin başlangıcının 20 Eylül 2027, • Ders Kayıtlarının 14 Eylül 2027 saat 10.00'dan 16 Eylül 2027 saat 09.00'a kadar, • Danışman Onaylarının 16 Eylül 2027 saat 10.00'dan 17 Eylül 2027 saat 16.00'ya kadar, olması planlanmaktadır."], satirlar: [
      ["Yaz Okulu ders kayıtları ve Mali Kayıtların Tamamlanması", "23 Haziran 2027–28 Haziran 2027 saat 10:00'a kadar", "2027-06-23", "2027-06-28"],
      ["Yaz Okulu Dönemi başlangıç-bitiş tarihi", "5 Temmuz–14 Ağustos 2027", "2027-07-05", "2027-08-14"],
      ["15 Temmuz Demokrasi ve Milli Birlik Günü (Resmî Tatil)", "15 Temmuz 2027 Perşembe", "2027-07-15", "2027-07-15"],
      ["15 Temmuz 2027 Perşembe günü yapılamayan derslerin telafisi", "14 Ağustos 2027", "2027-08-14", "2027-08-14"],
      ["Yaz Okulu Notlarının Açıklanması", "18 Ağustos 2027", "2027-08-18", "2027-08-18"],
      ["Son Dönem sınav başvuruları", "20 Ağustos 2027 saat 16.00'ya kadar", "2027-08-20", "2027-08-20"],
      ["Son Dönem sınavları", "24 Ağustos 2027", "2027-08-24", "2027-08-24"],
      ["Yaz okulu \"I\" (Eksik) Notların Açıklanması", "25 Ağustos 2027", "2027-08-25", "2027-08-25"],
      ["30 Ağustos Zafer Bayramı (Resmî Tatil)", "30 Ağustos 2027 Pazartesi", "2027-08-30", "2027-08-30"],
    ] },
  ],
  tip_donemi: [
    { donem: "2026–2027 Güz", notlar: ["28 Ekim 2026 Çarşamba 08.30-13.00 arası Cumhuriyet Bayramı resmi tatiline dahil edilmiştir."], satirlar: [
      ["Tıp Fakültesi 6. sınıf öğrencilerinin Mali Kayıtlarının Tamamlanması için son gün", "1 Temmuz 2026", "2026-07-01", "2026-07-01"],
      ["Tıp Fakültesi 6. sınıf öğrencileri için ders kayıtları", "2–3 Temmuz 2026", "2026-07-02", "2026-07-03"],
      ["Tıp Fakültesi 6. sınıf öğrencileri için derslerin başlaması", "6 Temmuz 2026", "2026-07-06", "2026-07-06"],
      ["Tıp Fakültesi 6. Sınıf öğrencileri için Kayıt Dondurma Başvurusu son gün", "24 Temmuz 2026", "2026-07-24", "2026-07-24"],
      ["Tıp Fakültesi 4 ve 5. sınıf öğrencilerinin Mali Kayıtlarının Tamamlanması için son gün", "12 Ağustos 2026", "2026-08-12", "2026-08-12"],
      ["Tıp Fakültesi 4 ve 5. sınıf öğrencileri için ders kayıtları", "13–14 Ağustos 2026", "2026-08-13", "2026-08-14"],
      ["Tıp Fakültesi 4 ve 5. sınıf öğrencileri için derslerin başlaması", "17 Ağustos 2026", "2026-08-17", "2026-08-17"],
      ["Tıp Fakültesi 2. ve 3. sınıf öğrencilerinin Mali Kayıtlarının Tamamlanması için son gün", "26 Ağustos 2026", "2026-08-26", "2026-08-26"],
      ["Tıp Fakültesi 2. ve 3. sınıf öğrencilerinin ders kayıtları (Tıp Fakültesi tarafından yürütülen dersler için)", "27–28 Ağustos 2026", "2026-08-27", "2026-08-28"],
      ["30 Ağustos Zafer Bayramı (Resmî Tatil)", "30 Ağustos 2026 Pazar", "2026-08-30", "2026-08-30"],
      ["Tıp Fakültesi 2. ve 3. sınıf öğrencileri için derslerinin başlaması", "31 Ağustos 2026", "2026-08-31", "2026-08-31"],
      ["Tıp Fakültesi 4. ve 5. Sınıf öğrencileri için Kayıt Dondurma Başvurusu son gün", "4 Eylül 2026", "2026-09-04", "2026-09-04"],
      ["ENG 101-ING 101 - ING 105 Dersleri Muafiyet Başvuruları", "7–8 Eylül 2026", "2026-09-07", "2026-09-08"],
      ["Tıp Fakültesi 1.sınıf öğrencilerinin Mali Kayıtlarının Tamamlanması için son gün", "9 Eylül 2026", "2026-09-09", "2026-09-09"],
      ["ENG 101-ING 101 - ING 105 Dersleri muafiyet sınavları", "10 Eylül 2026", "2026-09-10", "2026-09-10"],
      ["Tıp Fakültesi 1. sınıf öğrencileri için ders kayıtları (Tıp Fakültesi tarafından yürütülen dersler için)", "10–11 Eylül 2026", "2026-09-10", "2026-09-11"],
      ["Tıp Fakültesi 1. sınıf öğrencileri için derslerinin başlaması", "14 Eylül 2026", "2026-09-14", "2026-09-14"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için ders kayıtları", "15 Eylül 2026 saat 10.00'dan 17 Eylül 2026 saat 09.00'a kadar", "2026-09-15", "2026-09-17"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için danışman onayları", "17 Eylül 2026 saat 10.00'dan 18 Eylül 2026 saat 16.00'ya kadar", "2026-09-17", "2026-09-18"],
      ["Tıp Fakültesi 2. ve 3. sınıf öğrencileri için Kayıt Dondurma Başvurusu son gün", "18 Eylül 2026", "2026-09-18", "2026-09-18"],
      ["Ders Muafiyeti Başvurusu için son gün", "19 Eylül 2026", "2026-09-19", "2026-09-19"],
      ["Tüm öğrenciler için Welcome Day", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["Öğrencilerin Üniversite ortak dersleri ve seçmeli dersleri için derslerin başlaması", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için ders ekleme-bırakma", "28 Eylül 2026 saat 10.00'dan 30 Eylül 2026 saat 10.00'a kadar", "2026-09-28", "2026-09-30"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için ders ekleme-bırakma danışman onayları", "30 Eylül 2026 saat 10.00'dan 2 Ekim 2026 saat 16.00'ya kadar", "2026-09-30", "2026-10-02"],
      ["Tıp Fakültesi 1.sınıf öğrencileri için Kayıt Dondurma Başvurusu son gün", "2 Ekim 2026", "2026-10-02", "2026-10-02"],
      ["29 Ekim Cumhuriyet Bayramı (Resmî Tatil)", "28 Ekim 2026 Çarşamba tüm gün ve 29 Ekim 2026 Perşembe tüm gün", "2026-10-28", "2026-10-29"],
      ["Tıp Fakültesi öğrencilerinin üniversite ortak dersleri ve seçmeli dersleri için 29 Ekim 2026 Perşembe Günü Yapılamayan Derslerin Telafisi", "31 Ekim 2026 Cumartesi", "2026-10-31", "2026-10-31"],
      ["Tıp Fakültesi öğrencilerinin üniversite ortak dersleri ve seçmeli dersleri için 28 Ekim 2026 Çarşamba Yapılamayan Derslerin Telafisi", "Dersin ilgili öğretim elemanı ile öğrencileri için uygun bir gün ve saat diliminde gerçekleştirilecektir.", null, null],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için ara sınavlar", "7–15 Kasım 2026", "2026-11-07", "2026-11-15"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için dersten çekilme", "23 Kasım–11 Aralık 2026", "2026-11-23", "2026-12-11"],
      ["Tıp Fakültesi öğrencilerinin üniversite ortak dersleri ve seçmeli dersleri için 01 Ocak 2027 Cuma günü Yapılamayan Derslerin Telafisi", "26 Aralık 2026 Cumartesi", "2026-12-26", "2026-12-26"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için derslerin sona ermesi", "31 Aralık 2026", "2026-12-31", "2026-12-31"],
      ["Yılbaşı (Resmî Tatil)", "1 Ocak 2027 Cuma", "2027-01-01", "2027-01-01"],
      ["Tıp Fakültesi tarafından yürütülen 1.,2. ve 3. sınıf dersleri için derslerinin sona ermesi", "2 Ocak 2027", "2027-01-02", "2027-01-02"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için final sınavları", "4–13 Ocak 2027", "2027-01-04", "2027-01-13"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2. ve 3. sınıf dersleri için final sınavları", "11–15 Ocak 2027", "2027-01-11", "2027-01-15"],
      ["Tıp Fakültesi 4. ve 5. sınıf dersleri için derslerin sona ermesi", "16 Ocak 2027", "2027-01-16", "2027-01-16"],
      ["Öğrencilerin Üniversite ortak dersleri ve seçmeli dersleri için Dönem Sonu Notlarının Açıklanması", "18 Ocak 2027", "2027-01-18", "2027-01-18"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2. ve 3. sınıf dersleri için Dönem Sonu Notlarının Açıklanması", "19 Ocak 2027", "2027-01-19", "2027-01-19"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2. ve 3. sınıf dersleri için bütünleme sınavları", "25–29 Ocak 2027", "2027-01-25", "2027-01-29"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2., ve 3. sınıf dersleri için \"I\" (Eksik) Notların Açıklanması", "26 Ocak 2027", "2027-01-26", "2027-01-26"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için \"I\" (Eksik) Notlarının Açıklanması", "27 Ocak 2027", "2027-01-27", "2027-01-27"],
      ["Tıp Fakültesi tarafından yürütülen 1. sınıf dersleri için Bütünleme Sınav Notlarının Açıklanması", "29 Ocak 2027", "2027-01-29", "2027-01-29"],
      ["Tıp Fakültesi tarafından yürütülen 2. ve 3. sınıf dersleri için Bütünleme Sınav Notlarının Açıklanması", "30 Ocak 2027", "2027-01-30", "2027-01-30"],
    ] },
    { donem: "2026–2027 Bahar", notlar: [], satirlar: [
      ["Tıp Fakültesi 4. ve 5. sınıflar için Mali Kayıtların Tamamlanması için son gün", "20 Ocak 2027", "2027-01-20", "2027-01-20"],
      ["Tıp Fakültesi 6. sınıflar için Mali Kayıtların Tamamlanması için son gün", "22 Ocak 2027", "2027-01-22", "2027-01-22"],
      ["Tıp Fakültesi tarafından yürütülen 4. ve 5. sınıf derslerinin başlaması", "25 Ocak 2027", "2027-01-25", "2027-01-25"],
      ["Tıp Fakültesi 1.,2. ve 3.sınıflar için Mali Kayıtların Tamamlanması için son gün", "27 Ocak 2027", "2027-01-27", "2027-01-27"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2. ve 3. sınıf dersleri için ders kayıtları", "28–29 Ocak 2027", "2027-01-28", "2027-01-29"],
      ["Tıp Fakültesi tarafından yürütülen 1. 2. 3. sınıf derslerinin başlaması", "1 Şubat 2027", "2027-02-01", "2027-02-01"],
      ["ENG 102-ING 102 - ING 106 Dersleri muafiyet başvuruları", "1–2 Şubat 2027", "2027-02-01", "2027-02-02"],
      ["ENG 102-ING 102 - ING 106 Dersleri muafiyet sınavları", "4 Şubat 2027", "2027-02-04", "2027-02-04"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için ders kayıtları", "9 Şubat 2027 saat 10.00'dan 11 Şubat 2027 saat 09.00'a kadar", "2027-02-09", "2027-02-11"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için danışman onayları", "11 Şubat 2027 saat 10.00'dan 12 Şubat 2027 saat 16.00'ya kadar", "2027-02-11", "2027-02-12"],
      ["Ders Muafiyeti Başvurusu için son gün", "12 Şubat 2027", "2027-02-12", "2027-02-12"],
      ["Tıp Fakültesi 4. ve 5. sınıf öğrencileri için Kayıt Dondurma Başvurusu son gün", "12 Şubat 2027", "2027-02-12", "2027-02-12"],
      ["Tıp Fakültesi tarafından yürütülen zorunlu dersler dışındaki tüm dersler için derslerin başlaması", "15 Şubat 2027", "2027-02-15", "2027-02-15"],
      ["Tıp Fakültesi 1.,2. ve 3. sınıf öğrencileri için Kayıt Dondurma Başvurusu son gün", "19 Şubat 2027", "2027-02-19", "2027-02-19"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri ders ekleme-bırakma", "22 Şubat 2027 saat 10.00'dan 24 Şubat 2027 saat 10.00'a kadar", "2027-02-22", "2027-02-24"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için ders ekleme-bırakma danışman onayları", "24 Şubat 2027 saat 10.00'dan 26 Şubat 2027 saat 16.00'ya kadar", "2027-02-24", "2027-02-26"],
      ["Ramazan Bayramı (Resmî Tatil)", "8 Mart 2027 Pazartesi saat 12:00'den sonra, 9 Mart 2027 Salı tam gün, 10 Mart 2027 Çarşamba tam gün, 11 Mart 2027 Perşembe tam gün", "2027-03-08", "2027-03-11"],
      ["Tıp Fakültesi öğrencilerinin Üniversite ortak dersleri ve seçmeli dersleri için 08 Mart 2027 Pazartesi saat 12:00'den sonra yapılamayan derslerin telafisi", "13 Mart 2027 Cumartesi", "2027-03-13", "2027-03-13"],
      ["Tıp Fakültesi öğrencilerinin Üniversite ortak dersleri ve seçmeli dersleri için 09 Mart 2027 Salı tam gün yapılamayan derslerin telafisi", "20 Mart 2027 Cumartesi", "2027-03-20", "2027-03-20"],
      ["Tıp Fakültesi öğrencilerinin Üniversite ortak dersleri ve seçmeli dersleri için 10 Mart 2027 Çarşamba tam gün yapılamayan derslerin telafisi", "27 Mart 2027 Cumartesi", "2027-03-27", "2027-03-27"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için ara sınavlar", "10–18 Nisan 2027", "2027-04-10", "2027-04-18"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için dersten çekilme", "19 Nisan–7 Mayıs 2027", "2027-04-19", "2027-05-07"],
      ["23 Nisan Ulusal Egemenlik ve Çocuk Bayramı (Resmî Tatil)", "23 Nisan 2027 Cuma", "2027-04-23", "2027-04-23"],
      ["01 Mayıs Emek ve Dayanışma Günü (Resmî Tatil)", "1 Mayıs 2027 Cumartesi", "2027-05-01", "2027-05-01"],
      ["Bahar Şenlikleri", "4–5–6 Mayıs 2027", "2027-05-04", "2027-05-06"],
      ["Kurban Bayramı (Resmî Tatil)", "15 Mayıs 2027 Cumartesi saat 12:00'den sonra, 16 Mayıs 2027 Pazar tam gün, 17 Mayıs 2027 Pazartesi tam gün, 18 Mayıs 2027 Salı tam gün, 19 Mayıs 2027 Çarşamba tam gün", "2027-05-15", "2027-05-19"],
      ["19 Mayıs Atatürk'ü Anma Gençlik ve Spor Bayramı (Resmî Tatil)", "19 Mayıs 2027 Çarşamba", "2027-05-19", "2027-05-19"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için derslerin sona ermesi", "4 Haziran 2027", "2027-06-04", "2027-06-04"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için final sınavları", "5–14 Haziran 2027", "2027-06-05", "2027-06-14"],
      ["Tıp Fakültesi tarafından yürütülen 4. sınıf derslerinin sona ermesi", "12 Haziran 2027", "2027-06-12", "2027-06-12"],
      ["Tıp Fakültesi tarafından yürütülen 5. sınıf derslerinin sona ermesi", "12 Haziran 2027", "2027-06-12", "2027-06-12"],
      ["Tıp Fakültesi tarafından yürütülen 5.sınıf Dersleri için Dönem Sonu Notlarının Açıklanması", "16 Haziran 2027", "2027-06-16", "2027-06-16"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için Dönem Sonu Notlarının Açıklanması", "17 Haziran 2027", "2027-06-17", "2027-06-17"],
      ["Tıp Fakültesi tarafından yürütülen 4. sınıf Dersleri için Dönem Sonu Notlarının Açıklanması", "18 Haziran 2027", "2027-06-18", "2027-06-18"],
      ["Tıp Fakültesi tarafından yürütülen 1. 2. ve 3. sınıf derslerinin sona ermesi", "19 Haziran 2027", "2027-06-19", "2027-06-19"],
      ["Tıp Fakültesi tarafından yürütülen 4. sınıf öğrencilerinin dersleri için bütünleme sınavları", "22–25 Haziran 2027", "2027-06-22", "2027-06-25"],
      ["Tıp Fakültesi tarafından yürütülen 5. sınıf Dersleri için \"I\" (Eksik) Notların Açıklanması", "23 Haziran 2027", "2027-06-23", "2027-06-23"],
      ["Öğrencilerin Üniversite ortak dersleri ve seçmeli dersleri için \"I\" (Eksik) Notların Açıklanması", "24 Haziran 2027", "2027-06-24", "2027-06-24"],
      ["Tıp Fakültesi tarafından yürütülen 5. sınıf öğrencilerinin dersleri için bütünleme sınavları", "24–25–26–28 Haziran 2027", "2027-06-24", "2027-06-28"],
      ["Tıp Fakültesi tarafından yürütülen 4. sınıf Dersleri için \"I\" (Eksik) Notların Açıklanması", "25 Haziran 2027", "2027-06-25", "2027-06-25"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2. ve 3. sınıf dersleri için final sınavları", "28 Haziran–2 Temmuz 2027", "2027-06-28", "2027-07-02"],
      ["Tıp Fakültesi tarafından yürütülen 4. sınıf dersleri için Bütünleme Notlarının Açıklanması", "28 Haziran 2027", "2027-06-28", "2027-06-28"],
      ["Tıp Fakültesi tarafından yürütülen 5. sınıf dersleri için Bütünleme Notlarının Açıklanması", "28 Haziran 2027", "2027-06-28", "2027-06-28"],
      ["Tıp Fakültesi tarafından yürütülen 6. sınıf derslerinin sona ermesi", "5 Temmuz 2027", "2027-07-05", "2027-07-05"],
      ["Tıp Fakültesi tarafından yürütülen 1.,2. ve 3. sınıf dersleri için Dönem Sonu Notlarının Açıklanması", "6 Temmuz 2027", "2027-07-06", "2027-07-06"],
      ["Tıp Fakültesi tarafından yürütülen 6.sınıf Notlarının Açıklanması", "6 Temmuz 2027", "2027-07-06", "2027-07-06"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2., ve 3. sınıf dersleri için \"I\" (Eksik) Notların Açıklanması", "13 Temmuz 2027", "2027-07-13", "2027-07-13"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2. ve 3. sınıf dersleri için bütünleme sınavları", "19–21 Temmuz 2027", "2027-07-19", "2027-07-21"],
      ["Tıp Fakültesi tarafından yürütülen 1., 2. ve 3. sınıf dersleri için Bütünleme Notlarının Açıklanması", "23 Temmuz 2027", "2027-07-23", "2027-07-23"],
    ] },
    { donem: "2026–2027 Yaz", notlar: ["2027-2028 öğretim yılında; • Tıp Fakültesi öğrencilerinin, üniversite ortak dersleri ve seçmeli Derslerinin Başlangıcının 20 Eylül 2027, • Tıp Fakültesi öğrencilerinin, üniversite ortak dersleri ve seçmeli Derslerinin Ders Kayıtlarının 14 Eylül 2027 saat 10.00'dan 16 Eylül 2027 saat 09.00'a kadar, • Tıp Fakültesi öğrencilerinin, üniversite ortak dersleri ve seçmeli Derslerinin Danışman Onaylarının 16 Eylül 2027 saat 10.00'dan 17 Eylül 2027 saat 16.00'ya kadar, olması planlanmaktadır."], satirlar: [
      ["Öğrencilerin Üniversite ortak dersleri ve seçmeli dersleri için Yaz Okulu ders kayıtları ve Mali Kayıtların Tamamlanması", "23 Haziran 2027–28 Haziran 2027 saat 10:00'a kadar", "2027-06-23", "2027-06-28"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için Yaz Okulu Dönemi başlangıç-bitiş tarihi", "5 Temmuz–14 Ağustos 2027", "2027-07-05", "2027-08-14"],
      ["15 Temmuz Demokrasi ve Milli Birlik Günü (Resmî Tatil)", "15 Temmuz 2027 Perşembe", "2027-07-15", "2027-07-15"],
      ["Akademik Yılsonu İngilizce yeterlik sınavı", "2–3 Ağustos 2027", "2027-08-02", "2027-08-03"],
      ["15 Temmuz 2027 Perşembe günü yapılamayan derslerin telafisi", "14 Ağustos 2027", "2027-08-14", "2027-08-14"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için Yaz Okulu Notlarının Açıklanması", "18 Ağustos 2027", "2027-08-18", "2027-08-18"],
      ["Öğrencilerin üniversite ortak dersleri ve seçmeli dersleri için Yaz okulu \"I\" (Eksik) Notların Açıklanması", "25 Ağustos 2027", "2027-08-25", "2027-08-25"],
      ["30 Ağustos Zafer Bayramı (Resmî Tatil)", "30 Ağustos 2027 Pazartesi", "2027-08-30", "2027-08-30"],
    ] },
  ],
  lisansustu: [
    { donem: "2026–2027 Güz", notlar: ["28 Ekim 2026 Çarşamba 08.30-13.00 arası Cumhuriyet Bayramı resmi tatiline dahil edilmiştir."], satirlar: [
      ["Devam Eden Öğrencilerin Mali Kayıtlarının Tamamlanması için son gün", "11 Eylül 2026", "2026-09-11", "2026-09-11"],
      ["Ders kayıtları", "16 Eylül 2026 saat 11.00'den 17 Eylül 2026 saat 15.00'e kadar", "2026-09-16", "2026-09-17"],
      ["Danışman onayları", "16 Eylül 2026 saat 12.00'den 18 Eylül 2026 saat 16.00'ya kadar", "2026-09-16", "2026-09-18"],
      ["Ders Muafiyeti Başvurusu için son gün", "19 Eylül 2026", "2026-09-19", "2026-09-19"],
      ["Tüm öğrenciler için Welcome Day", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["Derslerin başlaması", "21 Eylül 2026", "2026-09-21", "2026-09-21"],
      ["Ders ekleme-bırakma", "28 Eylül 2026 saat 11.00'den 29 Eylül 2026 saat 17.00'ye kadar", "2026-09-28", "2026-09-29"],
      ["Ders ekleme-bırakma danışman onayları", "28 Eylül 2026 saat 11.00'den 30 Eylül 2026 saat 17.00'ye kadar", "2026-09-28", "2026-09-30"],
      ["Kayıt Dondurma Başvurusu son gün", "9 Ekim 2026", "2026-10-09", "2026-10-09"],
      ["29 Ekim Cumhuriyet Bayramı (Resmî Tatil)", "28 Ekim 2026 Çarşamba tüm gün ve 29 Ekim 2026 Perşembe tüm gün", "2026-10-28", "2026-10-29"],
      ["29 Ekim 2026 Perşembe Günü Yapılamayan Derslerin Telafisi", "31 Ekim 2026 Cumartesi", "2026-10-31", "2026-10-31"],
      ["28 Ekim 2026 Çarşamba 08.30-13.00 arasında Yapılamayan Derslerin Telafisi", "Dersin ilgili öğretim elemanı ile öğrencileri için uygun bir gün ve saat diliminde gerçekleştirilecektir.", null, null],
      ["Dönem içi eğitim arası (Tatil)", "7–15 Kasım 2026", "2026-11-07", "2026-11-15"],
      ["Dersten çekilme", "23 Kasım–11 Aralık 2026", "2026-11-23", "2026-12-11"],
      ["01 Ocak 2027 Cuma günü Yapılamayan Derslerin Telafisi", "26 Aralık 2026 Cumartesi", "2026-12-26", "2026-12-26"],
      ["Derslerin sona ermesi", "31 Aralık 2026", "2026-12-31", "2026-12-31"],
      ["Yılbaşı (Resmî Tatil)", "1 Ocak 2027 Cuma", "2027-01-01", "2027-01-01"],
      ["Final sınavları", "4–13 Ocak 2027", "2027-01-04", "2027-01-13"],
      ["Tez Savunması yapacak olan öğrencilerin Tez Savunma Formları'nın Enstitüye Teslimi için son gün", "8 Ocak 2027", "2027-01-08", "2027-01-08"],
      ["Doktora tez izleme komitesi toplantılarının gerçekleştirmesi için son gün", "8 Ocak 2027", "2027-01-08", "2027-01-08"],
      ["Doktora tez önerisi toplantısının gerçekleştirmesi için son gün", "8 Ocak 2027", "2027-01-08", "2027-01-08"],
      ["Doktora yeterlik sınavının gerçekleştirmesi için son gün", "8 Ocak 2027", "2027-01-08", "2027-01-08"],
      ["Dönem Sonu Notlarının Açıklanması", "18 Ocak 2027", "2027-01-18", "2027-01-18"],
      ["Son Dönem sınav başvuruları", "20 Ocak 2027 saat 16:00'ya kadar", "2027-01-20", "2027-01-20"],
      ["Son Dönem sınavları", "25 Ocak 2027", "2027-01-25", "2027-01-25"],
      ["\"I\" (Eksik) Notlarının Açıklanması", "3 Şubat 2027", "2027-02-03", "2027-02-03"],
      ["\"I\" (Eksik) notu olan Son Dönem Öğrencileri için son dönem sınav başvurusu son gün", "4 Şubat 2027 saat 15:00'a kadar", "2027-02-04", "2027-02-04"],
      ["\"I\" (Eksik) notu olan Son Dönem Öğrencilerin son dönem sınavları", "5 Şubat 2027", "2027-02-05", "2027-02-05"],
    ] },
    { donem: "2026–2027 Bahar", notlar: ["2027-2028 öğretim yılı için; • Tüm Lisansüstü Derslerinin Başlangıcının 20 Eylül 2027 olması, • Tüm Lisansüstü Dersleri Ders Kayıtlarının 15 Eylül 2027 saat 11.00'den 16 Eylül 2027 saat 15.00'e kadar, • Tüm Lisansüstü Dersleri Danışman Onaylarının 15 Eylül 2027 saat 12.00'den 17 Eylül 2027 saat 16.00'ya kadar olması planlanmaktadır."], satirlar: [
      ["Devam Eden Öğrencilerin Mali Kayıtlarının Tamamlanması için son gün", "5 Şubat 2027", "2027-02-05", "2027-02-05"],
      ["Ders kayıtları", "11 Şubat 2027 saat 11.00'den 12 Şubat 2027 saat 15.00'e kadar", "2027-02-11", "2027-02-12"],
      ["Danışman onayları", "11 Şubat 2027 saat 12.00'den 12 Şubat 2027 saat 17.00'ye kadar", "2027-02-11", "2027-02-12"],
      ["Ders Muafiyeti Başvurusu için son gün", "12 Şubat 2027", "2027-02-12", "2027-02-12"],
      ["Derslerin başlaması", "15 Şubat 2027", "2027-02-15", "2027-02-15"],
      ["Ders ekleme-bırakma", "22 Şubat 2027 saat 11.00'den 23 Şubat 2027 saat 17.00'ye kadar", "2027-02-22", "2027-02-23"],
      ["Ders ekleme-bırakma danışman onayları", "22 Şubat 2027 saat 11.00'den 24 Şubat 2027 saat 17.00'ye kadar", "2027-02-22", "2027-02-24"],
      ["Kayıt Dondurma Başvurusu son gün", "5 Mart 2027", "2027-03-05", "2027-03-05"],
      ["Ramazan Bayramı (Resmî Tatil)", "8 Mart 2027 Pazartesi saat 12:00'den sonra, 9 Mart 2027 Salı tam gün, 10 Mart 2027 Çarşamba tam gün, 11 Mart 2027 Perşembe tam gün", "2027-03-08", "2027-03-11"],
      ["08 Mart 2027 Pazartesi saat 12:00'den sonra yapılamayan derslerin telafisi", "13 Mart 2027 Cumartesi", "2027-03-13", "2027-03-13"],
      ["09 Mart 2027 Salı tam gün yapılamayan derslerin telafisi", "20 Mart 2027 Cumartesi", "2027-03-20", "2027-03-20"],
      ["10 Mart 2027 Çarşamba tam gün yapılamayan derslerin telafisi", "27 Mart 2027 Cumartesi", "2027-03-27", "2027-03-27"],
      ["Dönem içi eğitim arası (Tatil)", "10–18 Nisan 2027", "2027-04-10", "2027-04-18"],
      ["Dersten çekilme", "19 Nisan–7 Mayıs 2027", "2027-04-19", "2027-05-07"],
      ["23 Nisan Ulusal Egemenlik ve Çocuk Bayramı (Resmî Tatil)", "23 Nisan 2027 Cuma", "2027-04-23", "2027-04-23"],
      ["01 Mayıs Emek ve Dayanışma Günü (Resmî Tatil)", "1 Mayıs 2027 Cumartesi", "2027-05-01", "2027-05-01"],
      ["Bahar Şenlikleri", "4–5–6 Mayıs 2027", "2027-05-04", "2027-05-06"],
      ["Kurban Bayramı (Resmî Tatil)", "15 Mayıs 2027 Cumartesi saat 12:00'den sonra, 16 Mayıs 2027 Pazar tam gün, 17 Mayıs 2027 Pazartesi tam gün, 18 Mayıs 2027 Salı tam gün, 19 Mayıs 2027 Çarşamba tam gün", "2027-05-15", "2027-05-19"],
      ["19 Mayıs Atatürk'ü Anma Gençlik ve Spor Bayramı (Resmî Tatil)", "19 Mayıs 2027 Çarşamba", "2027-05-19", "2027-05-19"],
      ["Derslerin sona ermesi", "4 Haziran 2027 Cuma", "2027-06-04", "2027-06-04"],
      ["Tez Savunması yapacak olan öğrencilerin Tez Savunma Formları'nın Enstitüye Teslimi için son gün", "4 Haziran 2027", "2027-06-04", "2027-06-04"],
      ["Doktora tez izleme komitesi toplantılarının gerçekleştirmesi için son gün", "4 Haziran 2027", "2027-06-04", "2027-06-04"],
      ["Doktora tez önerisi toplantısının gerçekleştirmesi için son gün", "4 Haziran 2027", "2027-06-04", "2027-06-04"],
      ["Doktora yeterlik sınavının gerçekleştirmesi için son gün", "4 Haziran 2027", "2027-06-04", "2027-06-04"],
      ["Final sınavları", "5–14 Haziran 2027", "2027-06-05", "2027-06-14"],
      ["Dönem Sonu Notlarının Açıklanması", "17 Haziran 2027", "2027-06-17", "2027-06-17"],
      ["\"I\"-Eksik notu olan Lisansüstü öğrencileri hariç Son Dönem sınav başvuruları", "18 Haziran 2027 saat 16.00'ya kadar", "2027-06-18", "2027-06-18"],
      ["\"I\"-Eksik notu olan Lisansüstü öğrencileri hariç Son Dönem sınavları", "22 Haziran 2027", "2027-06-22", "2027-06-22"],
      ["\"I\" (Eksik) Notların Açıklanması", "1 Temmuz 2027", "2027-07-01", "2027-07-01"],
      ["\"I\" (Eksik) notu olan Son Dönem Öğrencileri için son dönem başvurusu", "1 Temmuz 2027", "2027-07-01", "2027-07-01"],
      ["\"I\" (Eksik) notu olan Son Dönem Öğrencilerinin son dönem sınavları", "2 Temmuz 2027", "2027-07-02", "2027-07-02"],
    ] },
  ],
};
return { SIMDI, SON_BAKIS, DERSLERIN_BASI, DERSLERIN_SONU, TATILLER, PROGRAMLAR, DERSLER, HAFTALIK, ODEVLER, TESTLER, SINAVLAR, SINAVLAR_LEARN, DUYURULAR, ILETILER, MAILLER, MATERYALLER, KONULAR, KAYNAKLAR, ON_HAZIRLIK, ASISTANLAR, KAYITLAR, NOTLAR_LEARN, NOTLAR_OBS, ORTALAMALAR, DONEMLER, SIMDIKI_DONEM, MUFREDAT, ONKOSUL, ONKOSUL_METNI, TRANSKRIPT, ILK_PLANLAR, ILK_AGIRLIK, OBS_DEVAMSIZLIK, ILK_YOKLAMA, ILK_SINIR, AKADEMIK_OKUL, AKADEMIK_OKUMA };
}

// Uydurma kulüpler ve etkinlikler. Afişleri elle çizildi, üçüncüsününki bilerek yok.
const ornekAfis = (zemin, sekil, yazi) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="${zemin}"/>${sekil}<g fill="#fff" font-family="Inter, sans-serif" font-weight="800" font-size="120">${yazi.map((s, i) => `<text x="80" y="${580 + i * 125}">${s}</text>`).join("")}</g></svg>`)}`;
const ornekAfisler = () => ({
  ke1: ornekAfis("#0f6b5e", `<g fill="#ffb14a"><circle cx="880" cy="190" r="75"/><path d="M880 230 990 480H770z"/><rect x="745" y="470" width="270" height="60" rx="20"/></g><g transform="rotate(14 560 260)"><rect x="450" y="150" width="220" height="220" rx="42" fill="#fff"/><g fill="#0f6b5e"><circle cx="510" cy="210" r="22"/><circle cx="560" cy="260" r="22"/><circle cx="610" cy="310" r="22"/></g></g>`, ["Yılın son", "oyun gecesi"]),
  ke2: ornekAfis("#14264d", `<circle cx="900" cy="250" r="150" fill="#ffe3a8"/><circle cx="835" cy="205" r="140" fill="#14264d"/><g fill="#fff">${[[120, 130, 7], [260, 260, 10], [410, 110, 6], [560, 300, 8], [640, 90, 9], [1090, 470, 8], [1120, 90, 6], [330, 400, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`, ["Kış gökyüzü", "gözlemi"]),
});
const ornekKulupler = () => ({
  KULUPLER: ["Bisiklet Gezginleri Kulübü", "Gökyüzü Gözlem Kulübü", "Kısa Film Kulübü", "Masa Oyunları Kulübü", "Şehir Bahçeciliği Kulübü"], KULUP_OKUMA: "2026-12-22T14:18",
  ETKINLIKLER: [
    { id: "ke1", kulup: "Masa Oyunları Kulübü", ad: "Yılın son oyun gecesi", bas: "2026-12-23T18:00", bit: "2026-12-23T21:00", yer: "D002", metin: ["18.00 Tanışma ve oyun seçimi", "18.30 Masalar kurulur. Kendi oyununu da getirebilirsin."], afis: "ke1" },
    { id: "ke2", kulup: "Gökyüzü Gözlem Kulübü", ad: "Kış gökyüzü gözlemi", bas: "2026-12-26T20:00", bit: "2026-12-27T01:00", yer: "M Blok terası", metin: ["Hava kapalıysa sunum yapılır."], afis: "ke2" },
    { id: "ke3", kulup: "Kısa Film Kulübü", ad: "Kısa film atölyesi", bas: "2026-12-28T10:00", bit: "2026-12-30T17:00", yer: "C201", metin: [] },
  ],
});
const ORNEK_OKUMA = "2026-12-22T14:18";
// Dönem planı: okulun açılan dersler listesi (gelecek bahar, gerçeği gibi 1.150 kadar ders), OBS'den getirilmiş geçen bahar 2. sınıf ve geçen yaz okulu, bu güzün saklanan listesi beş derslik plan ve Ortak saatler için iki arkadaş. Kodlar ve adlar dersler.js'ten; hangisinin açıldığı, şubeler, saatler, hocalar ve derslikler uydurma.
function ornekProgrami(u) {
  const karma = (s) => { let n = 7; for (const c of s) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; }, dk = (s) => s.slice(0, 2) * 60 + +s.slice(3), saat = (n) => `${iki(Math.floor(n / 60))}:${iki(n % 60)}`;
  const hoca = (n) => `${["Nehir", "Kaan", "Bora", "İdil", "Gülce", "Çağla", "Deniz", "Umut", "Sevgi", "Ozan"][n % 10]} ${["Uydurmagil", "Örneksoy", "Taslakçı", "Denemeci", "Varsayan", "Kurmaca"][(n >>> 4) % 6]}`;
  // [hoca, [gün, başlangıç, kaç saat], …], saati yoksa Asenkron
  const subeler = (l) => Object.fromEntries(l.map(([ad, ...x], i) => [i + 1, { hoca: ad, bloklar: x.map(([gun, bas, kac]) => ({ gun, bas, bit: saat(dk(bas) + kac * SAAT_ARASI - 10) })) }]));
  const BAHAR = {
    "CE 216": [["Nehir Uydurmagil", [4, "08:30", 3], [4, "14:55", 2]], ["Kaan Örneksoy", [3, "08:30", 2], [5, "13:05", 2]]], "MATH 207": [["Bora Taslakçı", [1, "08:30", 2], [3, "08:30", 2]], ["", [1, "10:20", 2], [3, "13:05", 2]]],
    "GER 202": [["Gülce Varsayan", [1, "13:05", 3]], ["İdil Kurmaca", [4, "14:55", 3]], ["Umut Denemeci", [5, "08:30", 3]], ["Çağla Örneksoy", [6, "10:20", 3]]], "CE 316": [["Abdurrahman Fahrettin Uydurmagil Örneksoylu", [3, "13:05", 2], [5, "11:15", 1]]],
    "CE 326": [["Ozan Örneksoy", [4, "08:30", 2], [4, "15:50", 2]], ["Deniz Kurmaca", [2, "10:20", 2], [3, "15:50", 2]]], "MATH 236": [["Sevgi Denemeci", [2, "08:30", 2], [5, "13:05", 2]], ["Çağla Uydurmagil", [3, "10:20", 2], [5, "10:20", 1]]], "FENG 345": [["Umut Varsayan", [1, "10:20", 3], [5, "08:30", 2]]],
    "HIST 100": [["Sevgi Taslakçı"], ["Sevgi Taslakçı"], ["Ozan Denemeci", [2, "16:45", 2]]], "GER 201": [["İdil Kurmaca", [2, "15:50", 3]]], "FR 202": [["Deniz Varsayan", [2, "13:05", 3]]], "ITL 202": [["Ozan Kurmaca", [3, "14:55", 3]]], "SPN 202": [["Nehir Taslakçı", [5, "10:20", 3]]], "ECON 102": [["Çağla Varsayan", [2, "10:20", 3]], ["Deniz Taslakçı", [5, "13:05", 3]]], "ECON 202": [["Kaan Kurmaca", [2, "13:05", 3]], ["Umut Kurmaca", [6, "13:05", 3]]], "ECON 212": [["Bora Varsayan", [3, "10:20", 3]]],
    "PSY 102": [["Nehir Denemeci", [5, "14:55", 2]], ["Gülce Örneksoy", [3, "16:45", 2]]],
  };
  // Geçen bahar iki ders başkaydı: MATH 207'nin saatleri değişmiş, GER 202'nin 5. şubesi bu yıl yok.
  const GECEN_BAHAR = { "MATH 207": [["Bora Taslakçı", [2, "08:30", 2], [4, "11:15", 2]], BAHAR["MATH 207"][1]], "GER 202": [...BAHAR["GER 202"], ["Kaan Varsayan", [2, "13:05", 3]]] };
  const DILLER = { "GER 201": "Almanca III", "GER 202": "Almanca IV", "FR 201": "Fransızca III", "FR 202": "Fransızca IV", "ITL 202": "İtalyanca IV", "SPN 202": "İspanyolca IV" }; // katalogda yalnızca birinci düzeyleri var
  const KALABALIK = { "TURK 100": [75, 2], "ENG 101": [75, 3], "ENG 102": [61, 3] }, ACILMADI = "CE 346", YERLER = ["M 101", "M 203", "E 105", "C 304", "A 210", "D 002"]; // her dönem açılan kalabalık dersler: [şube, saat]
  const uydur = (kod) => { const n = karma(kod), [kac, uzun] = KALABALIK[kod] ?? [1 + ((n >>> 3) % 3)]; return Array.from({ length: kac }, (_, i) => { const a = uzun ? karma(kod + i) : n + i * 7919, p = (i * 7) % 25, g = a % 5, s = (a >>> 4) % 8; return [hoca(a), ...(uzun ? [[(p % 5) + 1, ["08:30", "10:20", "13:05", "14:55", "16:45"][Math.floor(p / 5)], uzun]] : [[g + 1, saat(510 + s * SAAT_ARASI), 2], [((g + 2) % 5) + 1, saat(510 + ((s + 3) % 9) * SAAT_ARASI), 1 + ((a >>> 7) % 2)]])]; }); };
  const dersi = (kod) => u.MUFREDAT.find((d) => d.kod === kod && !d.es), acildi = (kod, mevsim = 1) => { const d = dersi(kod); return !SECMELI_KOD.test(kod) && !/^SFL |ST \d/.test(kod) && kod !== ACILMADI && (BAHAR[kod] || KALABALIK[kod] || (d ? d.sira % 2 === mevsim : karma(kod) % 7 < 2)); }; // yabancı dil yuvası (SFL) ile staj okulun listesinde yok
  const dersler = Object.fromEntries([...new Set([...Object.keys(OKUL_DERSLERI), ...Object.keys(DILLER), ...u.MUFREDAT.map((d) => d.kod)])].filter((x) => acildi(x) || DILLER[x]).map((kod) => [kod, { ad: dersi(kod)?.ad ?? DILLER[kod] ?? OKUL_DERSLERI[kod][0], subeler: subeler(BAHAR[kod] ?? uydur(kod)) }]));
  const guz = Object.fromEntries([...u.MUFREDAT.filter((d) => acildi(d.kod, 0)).map((d) => d.kod), "GER 201", "FR 201"].map((kod) => [kod, { ad: dersi(kod)?.ad ?? DILLER[kod] ?? OKUL_DERSLERI[kod][0], subeler: subeler(uydur(`${kod} güz`)) }]));
  // OBS kalabalık derslerin yalnızca o bölüme ayrılan şubelerini yazıyor.
  const gecen = Object.fromEntries(u.MUFREDAT.filter((d) => !d.program && d.sira === 3 && d.kredi && !SECMELI_KOD.test(d.kod)).map((d) => (d.kod === "SFL 202" ? { kod: "GER 202", ad: DILLER["GER 202"] } : d)).map(({ kod, ad }) => [kod, { ad, siniflar: ["2"], subeler: Object.fromEntries(Object.entries(subeler(GECEN_BAHAR[kod] ?? BAHAR[kod] ?? uydur(kod))).filter(([no]) => !KALABALIK[kod] || (no > 9 && no < 13)).map(([no, s]) => [no, { ...s, bloklar: s.bloklar.map((b, i) => ({ ...b, yer: YERLER[(karma(kod + no) + (i && no % 2 ? 0 : i)) % YERLER.length] })) }])) }]));
  const yazin = Object.fromEntries(["MATH 207", "MATH 236", "EEE 242", "ECON 101"].map((kod) => [kod, { ad: OKUL_DERSLERI[kod]?.[0] ?? dersi(kod).ad, siniflar: ["2"], subeler: subeler(uydur(`${kod} yaz`)) }]));
  const an = Date.parse(`${ORNEK_OKUMA}+03:00`), arkadas = ([ad, l], i) => [`00000000-0000-4000-8000-00000000000${i + 1}`, { ad, an: i + 1, kod: programKodu("2026-1", l.map((x) => { const [kod, yer, ...n] = x.split(","), [gun, bas, boy] = n.map(Number); return { kod, yer, gun, bas, boy }; })) }], plan = ["CE 216", "MATH 207", "GER 202", "TURK 100", "ECON 102"].map((kod, i) => [`2026–2027 Bahar|${kod}`, { sube: null, donem: null, saatler: [], hoca: "", renk: i, an: i + 1, ...(kod === "GER 202" && { yuva: "SFL 202" }) }]);
  return { veri: { ACILAN: { an, dersler }, GECMIS: [{ donem: "2025-2026 Bahar", bolum: u.PROGRAMLAR[0], no: "ornek1", okunan: { 2: an }, dersler: gecen }, { donem: "2025-2026 Yaz", bolum: u.PROGRAMLAR[0], no: "ornek1", okunan: { 1: an, 2: an, 3: an, 4: an }, dersler: yazin }], LISTELER: [{ donem: "2026–2027 Güz", an, okunamayan: 0, dersler: guz }] }, donemPlani: Object.fromEntries(plan), arkadaslar: Object.fromEntries([
    ["Deniz", ["PSY 101,B 204,1,0,3", "PSY 215,B 110,1,5,2", "SOC 120,A 312,2,1,3", "MATH 101,C 201,3,5,3", "PSY 215,B 110,4,2,2", "ENG 201,A 210,4,6,2"]], ["Umut", ["ECON 101,E 105,1,2,3", "LAW 110,D 003,2,3,2", "MATH 101,C 201,2,8,2", "ECON 205,E 210,3,0,3", "LAW 110,D 003,4,0,2", "ENG 201,A 212,5,1,3"]]].map(arkadas)) };
}
// Okuyucuların verdiği biçime çevirir ve saati örneğin anına sabitler.
function ornekKur(u) {
  saatKaynagi = () => new Date(u.SIMDI); SIMDI = saatKaynagi(); sonBakis = new Date(u.SON_BAKIS).toISOString();
  const baglanti = (sis) => (l) => (l ?? []).map((ad) => ({ ad, adres: SISTEMLER[sis].adres }));
  const ilk = (t) => { const s = t ? new Date(t).toISOString() : ""; return s > sonBakis ? s : ""; };
  const ek = (l, sis, tarih) => l.map((x) => ({ ...x, ekler: baglanti(sis)(x.ekler), ilk: ilk(x[tarih]) }));
  const { SIMDI: _s, SON_BAKIS: _b, ILK_YOKLAMA: yoklama, ILK_SINIR: sinir, ILK_AGIRLIK: agirlik, ILK_PLANLAR: planlar, ORTALAMALAR: _o, ...v } = u, program = ornekProgrami(u);
  Object.assign(v, {
    DERSLER: u.DERSLER.map((d) => ({ ...d, egitmenler: [{ ad: d.hoca, mail: d.id === "math240" ? "abdurrahman.uydurmagil@izmirekonomi.example" : null }], izlence: `https://${d.program ? "eco" : "ce"}.ieu.edu.tr/tr/syllabus/type/read/id/${d.kod.replace(" ", "+")}` })),
    ODEVLER: ek(u.ODEVLER, "ieulearn", "verildi"), TESTLER: u.TESTLER.map((t) => ({ ...t, ilk: ilk(t.verildi) })),
    DUYURULAR: ek(u.DUYURULAR, "ieulearn", "tarih").map((d) => (d.degisti ? { ...d, ...d.degisti, id: `${d.id}-2`, asilId: d.id, ilk: ilk(d.degisti.tarih), okundu: false, guncel: true, kimden: u.DERSLER.find((x) => x.id === d.ders).hoca } : { ...d, kimden: u.DERSLER.find((x) => x.id === d.ders)?.hoca ?? "IEULearn" })),
    ILETILER: ek(u.ILETILER, "ieulearn", "tarih"), MAILLER: ek(u.MAILLER, "webmail", "tarih").map((m) => (m.yer && m.yer !== "kisiler" ? { ...m, birim: harfsiz(m.kimden) } : m)),
    MATERYALLER: u.MATERYALLER.map((b) => ({ ...b, dosyalar: b.dosyalar.map((f) => ({ ...f, adres: SISTEMLER.ieulearn.adres, indir: SISTEMLER.ieulearn.adres, ilk: ilk(f.eklendi) })) })),
    SINAVLAR: u.SINAVLAR.map((x) => ({ ...x, tur: x.tur ?? ["Ara sınav", "Final"].find((t) => x.ad === t) })), // kur.js de yazıyor
    KAYITLAR: u.KAYITLAR.map((k) => ({ ...k, ilk: ilk(k.eklendi) })),
    NOTLAR_LEARN: u.NOTLAR_LEARN.map((n) => ({ ...n, id: n.oge, grup: `t:${n.tur}`, ilk: n.puan == null ? "" : ilk(n.tarih) })),
    NOTLAR_OBS: u.NOTLAR_OBS.map((n) => ({ ...n, sinavlar: (n.sinavlar ?? "").split(", ").filter(Boolean).map((s) => { const [, ad, puan] = s.match(/^(.+) (\d+)$/); return { ad, puan: +puan }; }) })),
    AKTIF_DONEM: "2026-1", NUMARALAR: ["ornek1", "ornek2"], SON_HAFTA: { ornek: { donem: "2026–2027 Güz", liste: u.HAFTALIK.map((x) => ({ ...x, kod: u.DERSLER.find((d) => d.id === x.ders).kod })) } }, ...ornekKulupler(), ...program.veri,
  });
  afisler = ornekAfisler(); return { veri: v, kayit: { ...yeniDurum(), yoklama, sinir, agirlik, planlar, donemPlani: program.donemPlani, arkadaslar: program.arkadaslar } };
}
EYLEMLER.ornek = () => {
  const u = ornekVeri(), { tema } = durum;
  // Veride testler için bilerek uyuşmayan beş değer var. Gezene biri yeter: final sunumunun tarihi.
  delete u.ILK_AGIRLIK.math240.kendi; delete u.ILK_AGIRLIK.econ203; u.OBS_DEVAMSIZLIK.eng310 = 4; u.NOTLAR_LEARN.find((n) => n.ders === "phys102" && n.oge === "Ara sınav").puan = 58;
  const { veri, kayit } = ornekKur(u), hepsi = (x) => Object.fromEntries(Object.keys(SISTEMLER).map((id) => [id, x]));
  ornek = true; durum = { ...kayit, tema, kulup: { "Gökyüzü Gözlem Kulübü": 1, "Masa Oyunları Kulübü": 1 } }; okuma = { icerik: "dolu", cap: true, sistem: hepsi("guncel"), son: hepsi(ORNEK_OKUMA), eksik: {} };
  veriKur(veri); location.hash = `#${BASLANGIC}`; ciz();
};
EYLEMLER["ornekten-cik"] = () => { history.replaceState(null, "", location.pathname); location.reload(); }; // her şey yalnızca bu sekmenin belleğindeydi
