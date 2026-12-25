// Eklentinin dosyalarından sonra çalışır: uygulamada başka türlü yapılan işler.
dosyaIndir = (ad, icerik, tur, ek = "") => yerliIndir(ad, icerik, tur).then((yer) => bildir(`${yer} İndirilenler klasörüne kaydedildi.${ek}`), () => bildir("Dosya kaydedilemedi."));
// Orb.java, okulun bir sayfası yüklenince. Kurulumda kullanıcı sayfa daha açılırken dönmüş olabilir: girişe yeniden bakılır, yoksa "Giriş bekleniyor"da kalırdı.
function sayfaYuklendi() { if (kurulu || document.hidden) return; if (yenileniyor) return void setTimeout(sayfaYuklendi, 500); sonYoklama = 0; girisYokla(); }
// Panopto oturumu IEULearn'deki bağlantıdan kurulur. Kullanıcı açmasın diye uygulama o sayfayı arkada bir kez açar.
let panoptoDenemesi = 0; const panoptoGirisiAsil = panoptoGirisi;
panoptoGirisi = GIRIS.panopto = async () => {
  try { return await panoptoGirisiAsil(); } catch (h) {
    if (h.hal !== "giris" || !eskidi(panoptoDenemesi && new Date(panoptoDenemesi).toISOString(), 10 * 6e4) || !(await panelOku().then(() => true, () => false))) throw h;
    panoptoDenemesi = Date.now(); await yerliPanopto(); return panoptoGirisiAsil();
  }
};
// Orb.java, oynatıcıdan dönünce: video neden başlamadı sorusunun cevabı teknik rapora yazılır. Adresler ve sayılar maskelenir.
function videoIzi({ hal, hatalar }) {
  if (!RAPOR) return;
  videoOynadi = !!hal?.video?.some((v) => v.an > 0);
  izYaz("video", [videoOynadi ? "oynadı" : "oynamadı", hal ? JSON.stringify(hal).replaceAll('"', "") : "sayfa cevap vermedi", ...hatalar.map((x) => rakamsiz(x.replace(/https?:\/\/\S+/g, (a) => izYeri(a))).replace(/[#a-f]{8}-[#a-f-]{27}/gi, "…").slice(0, 200))]); ciz();
}
