// Arayüzün gösterdiği veri. Burada yalnızca boş kaplar durur, okuldan okunanlarla veriKur doldurur (yenile.js).
const SAAT_ARASI = 55; // dakika, art arda iki ders saatinin başlangıcı arasında
const SISTEMLER = {
  ieulearn: { ad: "IEULearn", i: "IEULearn’ü", e: "IEULearn’e", de: "IEULearn’de", adres: "https://learn.ieu.edu.tr/student", ne: "Duyurular, ödevler, testler, materyaller, IEULearn notları" },
  obs: { ad: "OBS", i: "OBS’yi", e: "OBS’ye", de: "OBS’de", adres: "https://obs.izmirekonomi.edu.tr/oibs/std/login.aspx", ne: "Ders programı, sınavlar, devamsızlık, OBS notları, transkript, müfredat" },
  panopto: { ad: "Panopto", i: "Panopto’yu", e: "Panopto’ya", de: "Panopto’da", adres: "https://learn.ieu.edu.tr/student/panopto", ne: "Ders kayıtları" },
  webmail: { ad: "Webmail", i: "Webmail’i", e: "Webmail’e", de: "Webmail’de", adres: "https://zcstd.izmirekonomi.edu.tr/", ne: "Mailler" },
  sinav: { ad: "Sınav sitesi", i: "Sınav sitesini", e: "Sınav sitesine", de: "Sınav sitesinde", adres: "https://analytics.ieu.edu.tr/sinav_programi/Ogrenci/Index", ne: "Sınav saatleri ve derslikler. Yalnızca sınav haftalarından önce açılıyor" },
  acilan: { ad: "Ders listesi", i: "Ders listesini", e: "Ders listesine", de: "Ders listesinde", adres: "https://analytics.ieu.edu.tr/students_course_program/Home/Index", ne: "Dönem planı için okulun açtığı dersler, şubeler ve saatler" },
};

let PROGRAMLAR, NUMARALAR, DERSLER, HAFTALIK, HAFTA_EKSIK, ODEVLER, TESTLER, SINAVLAR, SINAVLAR_LEARN, DUYURULAR, ILETILER, MAILLER, MATERYALLER, KAYITLAR, NOTLAR_LEARN, AGIRLIK_LEARN, NOTLAR_OBS, OBS_DEVAMSIZLIK, // bu dönem. NUMARALAR: PROGRAMLAR'ın numaraları. HAFTA_EKSIK: haftası tam okunmamış programlar (kur.js)
  KONULAR, ON_HAZIRLIK, KAYNAKLAR, ASISTANLAR, ONKOSUL, ONKOSUL_METNI, ONKOSUL_SECENEK, KATALOG_AKTS, // AKTS kataloğu
  AKTIF_DONEM, DERSLERIN_BASI, DERSLERIN_SONU, TATILLER, AKADEMIK_OKUL, AKADEMIK_OKUMA, // akademik takvim. AKTIF_DONEM: "2026-1"
  ACILAN, GECMIS, LISTELER, SON_HAFTA, // dönem planı (oku-program.js). ACILAN: { an, dersler, okunamayan: satır sayısı }, okunmadıysa null. GECMIS: [{ donem, bolum, no: okunurken açık olan numara, okunan: { sınıf: an }, okunamayan: { sınıf: satır sayısı }, dersler }]. LISTELER: okulun listesinin dönem dönem saklanan halleri, [{ donem: "2026–2027 Güz", an, okunamayan, dersler }]. SON_HAFTA: her numaranın, dersleri başlamış son güz ya da bahardaki haftası (kur.js, planinDonemleri): { numara: { donem, liste: [{ kod, gun, bas }] } }
  KULUPLER, ETKINLIKLER, KULUP_OKUMA, // kulüp sitesi. ETKINLIKLER okunmadıysa null, okununca bitmemiş olanlar
  MUFREDAT, TRANSKRIPT, TRANSKRIPTSIZ, DONEMLER, SIMDIKI_DONEM, OBS_ORTALAMA; // transkript. TRANSKRIPTSIZ: bir programın müfredatı okundu, transkripti okunamadı. OBS_ORTALAMA: programların OBS'de yazan genel ortalaması
const veriDegisince = []; // veri değişince yeniden kurulması gerekenler
function veriKur(v = {}) {
  ({ PROGRAMLAR = [], NUMARALAR = [], DERSLER = [], HAFTALIK = [], HAFTA_EKSIK = [], ODEVLER = [], TESTLER = [], SINAVLAR = [], SINAVLAR_LEARN = [], DUYURULAR = [], ILETILER = [], MAILLER = [], MATERYALLER = [], KAYITLAR = [], NOTLAR_LEARN = [], AGIRLIK_LEARN = {}, NOTLAR_OBS = [], OBS_DEVAMSIZLIK = {},
    KONULAR = {}, ON_HAZIRLIK = {}, KAYNAKLAR = {}, ASISTANLAR = {}, ONKOSUL = {}, ONKOSUL_METNI = {}, ONKOSUL_SECENEK = {}, KATALOG_AKTS = {},
    AKTIF_DONEM, DERSLERIN_BASI = null, DERSLERIN_SONU = null, TATILLER = [], AKADEMIK_OKUL = null, AKADEMIK_OKUMA = null, ACILAN = null, GECMIS = [], LISTELER = [], SON_HAFTA = {}, KULUPLER = [], ETKINLIKLER = null, KULUP_OKUMA = null,
    MUFREDAT = [], TRANSKRIPT = [], TRANSKRIPTSIZ = false, DONEMLER = [], SIMDIKI_DONEM = -1, OBS_ORTALAMA = [] } = v);
  for (const f of veriDegisince) f();
}
veriKur();
