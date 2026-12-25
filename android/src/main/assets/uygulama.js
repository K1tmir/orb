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
// Kayıtlı girişler (Sifre.java). Kaydetmeyi girişten sonra uygulama sorar, burada yalnızca hangilerinin kayıtlı olduğu görünür ve silinir.
let girisler = []; const girisleriOku = async () => { girisler = await yerliGirisler(); ciz(); };
const girisKarti = () => ayarGrubu("Kayıtlı girişler", girisler.length ? girisler.map((id) => h`<li>${ayarIci(SISTEM_IKON[id], SISTEMLER[id].ad)}<span class="tuslar"><button type="button" class="dugme ikincil" id="giris-sil-${id}" data-eylem="giris-sil" data-id="${id}">Sil<span class="gizli"> ${SISTEMLER[id].ad} girişini</span></button></span></li>`) : h`<li class="soz"><p>Kayıtlı giriş yok. Bir sisteme girince Orb kaydetmek ister misin diye sorar.</p></li>`, h`<p>Yalnızca bu telefonda, şifrelenmiş durur. OBS’nin güvenlik kodunu yine sen yazarsın.</p>`);
EYLEMLER["giris-sil"] = async ({ id }) => { await yerliGirisSil(id); await girisleriOku(); bildir(`${SISTEMLER[id].ad} girişi silindi.`); };
girisleriOku();
// Seçilen tema (temaUygula, ortak.js) telefonun çubuklarına ve okul sayfalarının üstündeki şeride de geçer: açılışta, Ayarlar'da ve senkronla değişince.
let gidenTema; const temaGonder = () => { const { tema } = document.documentElement.dataset; if (tema && tema !== gidenTema) { gidenTema = tema; yerliTema(tema).catch(() => {}); } };
new MutationObserver(temaGonder).observe(document.documentElement, { attributeFilter: ["data-tema"] }); temaGonder();
