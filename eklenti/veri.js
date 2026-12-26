// Arayüzün gösterdiği veri. Burada yalnızca boş kaplar durur, okuldan okunanlarla veriKur doldurur (yenile.js).
const SAAT_ARASI = 55; // dakika, art arda iki ders saatinin başlangıcı arasında
const SISTEMLER = {
  ieulearn: { ad: "IEULearn", i: "IEULearn’ü", e: "IEULearn’e", de: "IEULearn’de", adres: "https://learn.ieu.edu.tr/student", ne: "Duyurular, ödevler, testler, materyaller, IEULearn notları" },
  obs: { ad: "OBS", i: "OBS’yi", e: "OBS’ye", de: "OBS’de", adres: "https://obs.izmirekonomi.edu.tr/oibs/std/login.aspx", ne: "Ders programı, sınavlar, devamsızlık, OBS notları, transkript, müfredat" },
  panopto: { ad: "Panopto", i: "Panopto’yu", e: "Panopto’ya", de: "Panopto’da", adres: "https://learn.ieu.edu.tr/student/panopto", ne: "Ders kayıtları" },
  webmail: { ad: "Webmail", i: "Webmail’i", e: "Webmail’e", de: "Webmail’de", adres: "https://zcstd.izmirekonomi.edu.tr/", ne: "Mailler" },
  sinav: { ad: "Sınav sitesi", i: "Sınav sitesini", e: "Sınav sitesine", de: "Sınav sitesinde", adres: "https://analytics.ieu.edu.tr/sinav_programi/Ogrenci/Index", ne: "Sınav saatleri ve derslikler. Yalnızca sınav haftalarından önce açılıyor" },
};

let PROGRAMLAR, DERSLER, HAFTALIK, ODEVLER, TESTLER, SINAVLAR, SINAVLAR_LEARN, DUYURULAR, ILETILER, MAILLER, MATERYALLER, KAYITLAR, NOTLAR_LEARN, AGIRLIK_LEARN, NOTLAR_OBS, OBS_DEVAMSIZLIK, // bu dönem
  KONULAR, ON_HAZIRLIK, KAYNAKLAR, ASISTANLAR, ONKOSUL, ONKOSUL_METNI, ONKOSUL_SECENEK, // AKTS kataloğu
  AKTIF_DONEM, DERSLERIN_BASI, DERSLERIN_SONU, TATILLER, AKADEMIK_OKUL, AKADEMIK_OKUMA, // akademik takvim. AKTIF_DONEM: "2026-1"
  KULUPLER, ETKINLIKLER, KULUP_OKUMA, // kulüp sitesi. ETKINLIKLER okunmadıysa null, okununca bitmemiş olanlar
  MUFREDAT, TRANSKRIPT, DONEMLER, SIMDIKI_DONEM, OBS_ORTALAMA; // transkript. OBS_ORTALAMA: programların OBS'de yazan genel ortalaması
const veriDegisince = []; // veri değişince yeniden kurulması gerekenler
function veriKur(v = {}) {
  ({ PROGRAMLAR = [], DERSLER = [], HAFTALIK = [], ODEVLER = [], TESTLER = [], SINAVLAR = [], SINAVLAR_LEARN = [], DUYURULAR = [], ILETILER = [], MAILLER = [], MATERYALLER = [], KAYITLAR = [], NOTLAR_LEARN = [], AGIRLIK_LEARN = {}, NOTLAR_OBS = [], OBS_DEVAMSIZLIK = {},
    KONULAR = {}, ON_HAZIRLIK = {}, KAYNAKLAR = {}, ASISTANLAR = {}, ONKOSUL = {}, ONKOSUL_METNI = {}, ONKOSUL_SECENEK = {},
    AKTIF_DONEM, DERSLERIN_BASI = null, DERSLERIN_SONU = null, TATILLER = [], AKADEMIK_OKUL = null, AKADEMIK_OKUMA = null, KULUPLER = [], ETKINLIKLER = null, KULUP_OKUMA = null,
    MUFREDAT = [], TRANSKRIPT = [], DONEMLER = [], SIMDIKI_DONEM = -1, OBS_ORTALAMA = [] } = v);
  for (const f of veriDegisince) f();
}
veriKur();
