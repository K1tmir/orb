// Taslak D, ders sayfası: haftaya yerleştirme, hiçbir dosyanın kaybolmaması, açık haftanın kapanmaması. node ders.mjs
import { ac, adres } from "./surucu.mjs";
const t = await ac({ w: 1440, h: 900 }), J = (e) => t.js(e), d = (ad, ok, ek = "") => console.log(ok ? "ok " : "HATA", ad, ok ? "" : ek);
const yeni = (y) => t.git(adres(y));
await yeni("#ders/ce221"); await J("chrome.storage.local.clear().then(()=>1)"); await yeni("#ders/ce221");
for (const [yazi, bek] of [["Hafta 4", "4"], ["HAFTA 4", "4"], ["Week1", "1"], ["Week10", "10"], ["Week8 (Midterm Exam Week)", "8"], ["13. hafta: Çizgeler", "13"], ["Ders notu, 11 ve 12. hafta", "11,12"], ["Week 3-5", "3,4,5"], ["Hafta 3 - 12 soru", "3"], ["Ödev 4", ""], ["Lab föyü 5", ""], ["2 hafta süre", ""], ["Week 100", ""], ["Hafta 0", ""], ["Lecture Materials", ""]])
  { const s = await J(`haftaOku(${JSON.stringify(yazi)}).join()`); d(`hafta: ${yazi}`, s === bek, s); }
d("pazar ve pazartesi sınırı", (await J(`["2026-09-27T23:59","2026-09-28T00:00","2026-10-04T23:59","2026-10-05T00:00","2026-12-22T14:20","2027-01-17T23:00","2027-01-18T00:00"].map(haftaNo).join()`)) === ",1,1,2,13,16,");
d("tarih aralığı", (await J(`["12 Eki - 18 Eki","21 Ara - 27 Ara","04 Oca - 10 Oca","bozuk",undefined].map(tarihHaftasi).join()`)) === "3,13,15,,");
const nerede = (ders, ad) => J(`dersIcerigi("${ders}").haftalar.filter(x=>x.dosyalar.some(f=>f.ad===${JSON.stringify(ad)})).map(x=>x.no).join()`);
for (const [ders, ad, bek, ne] of [["ce221", "AVL sunumu", "12", "hafta bölümü"], ["ce223", "Lecture 10", "10", "WeekN klasörü"], ["math240", "Ders notu, 13. hafta", "13", "dosya adı"], ["econ203", "Üretici teorisine giriş", "13", "tarih, hocanın 14’üne rağmen"], ["econ203", "Ders notu, 11 ve 12. hafta", "11,12", "iki hafta"], ["phys102", "Ders notu", "12", "konu adı aynı"], ["econ203", "Vaka 2 metni", "", "belirsiz, tahmin yok"]])
  { const s = await nerede(ders, ad); d(`yer: ${ne}`, s === bek, s); }
for (const id of ["ce221", "ce223", "math240", "phys102", "eng310", "econ203"]) {
  await t.yol(`#ders/${id}`);
  const k = await J(`(()=>{const y=[...kok.querySelectorAll(".icerik .govde > a")].map(a=>a.textContent);return materyaller("${id}").flatMap(b=>b.dosyalar).map(f=>f.ad).filter(a=>!y.includes(a)).join()})()`);
  d(`${id}: Panopto kayıtları sıralanmaz, düğmede yalnızca adı`, await J(`!kok.querySelector('.icerik a[href*="panopto"]')&&kok.querySelector(".ders-ust nav a:last-child").innerText.replace(/\\s*\\(.*\\)/,"").trim()==="Panopto"`), await J(`kok.querySelector(".ders-ust nav a:last-child").innerText`));
  d(`${id}: hepsi sayfada`, k === "", k);
  d(`${id}: yalnızca kendi notu`, (await J(`[...kok.querySelectorAll("[data-not-kart]")].map(e=>e.dataset.notKart).join()`)) === id);
}
await t.yol("#ders/ce221");
d("bu hafta ve gelecek haftanın hazırlığı açık", (await J(`[...kok.querySelectorAll(".hafta-satiri[open]")].map(e=>e.dataset.kutu).join()`)) === "ce221:13,ce221:14");
await t.tik('[data-kutu="ce221:12"] > summary'); await t.tik('[data-kutu="ce221:13"] > summary'); await t.tik("#not-ac-ce221"); await t.bekle(80);
d("not düzenlenince haftalar yerinde", (await J(`[...kok.querySelectorAll(".hafta-satiri[open]")].map(e=>e.dataset.kutu).join()`)) === "ce221:12,ce221:14");
const grup = await J(`kok.querySelector("[data-nt=agirlik]")?.id`); await J(`document.getElementById("${grup}").focus();document.getElementById("${grup}").select();1`); await t.yaz("20"); await t.bekle(80);
d("ağırlık ders sayfasında yazılıyor", (await J(`Object.values(notKaydi("ce221").grup??{}).some(g=>g.agirlik===20)`)) && (await J("document.activeElement.id")) === grup);
d("mail linki doğru adrese", (await J(`kok.querySelector(".ders-duzen .dugme.ikincil").href`)).includes("to=nehir.ucarsu%40example.edu"));
d("bilinmeyen adres uydurulmaz", (await J(`egitmenler("ce221")[1].adres ?? "yok"`)) === "yok");
d("düz metinde konu ve eğitmen", await J(`/CE 221 .*13\\. hafta.*Çizgeler/.test(duzMetin())&&duzMetin().includes("nehir.ucarsu@example.edu")`));
for (const id of ["ce221", "ce223", "phys102", "econ203"]) { await t.yol(`#ders/${id}`); const k = await J(`(()=>{const y=[...kok.querySelectorAll(".isler a")].map(a=>a.textContent);return [...odevler("${id}"),...testler("${id}")].map(o=>o.ad).filter(a=>!y.includes(a)).join()})()`); d(`${id}: hiçbir iş eksik değil`, k === "", k); }
await t.yol("#ders/phys102"); d("geciken en üstte", (await J(`kok.querySelector(".isler h3").textContent`)).startsWith("Gecikti"));
await t.yol("#ders/ce221"); await t.tik('.ders-ust nav a[href^="#mesajlar"]'); await t.bekle(150); d("mesajlar düğmesi", (await J("location.hash")) === "#mesajlar/ce221");
// Olağan liste, dersin grubuna kaymış. econ203 listenin altlarında: kaymadan görünmez.
const SIRA = `[...kok.querySelectorAll(".liste .grup")].map(e=>e.ariaLabel).join()`, GORUNUR = (s) => J(`(()=>{const r=kok.querySelector(${JSON.stringify(s)})?.getBoundingClientRect();return !!r&&r.height>0&&r.top>=0&&r.bottom<=innerHeight})()`), ACIK = (id) => J(`kok.querySelector('[data-kutu="mesajlar:${id}"]').open`);
await t.yol("#mesajlar/hepsi"); const olagan = await J(SIRA);
for (const [w, h] of [[1440, 500], [390, 600]]) { await t.boyut(w, h); await J(`degistir(d=>{d.kapaliGrup=["econ203"]});1`); await t.yol("#mesajlar/hepsi"); d(`${w}: grup kaymadan görünmüyor`, !await GORUNUR("#grup-econ203")); await t.yol("#ders/econ203"); await t.tik('.ders-ust nav a[href^="#mesajlar"]'); await t.bekle(150);
  d(`${w}: olağan sıra, "Diğer mesajlar" yok`, await J(SIRA) === olagan && await J(`!kok.querySelector(".liste .ara-baslik")&&kok.querySelectorAll(".liste [data-mesaj]").length===mesajlar().length`)); d(`${w}: dersin kapalı grubu açık ve görünür, odak başlığında`, await ACIK("econ203") && await GORUNUR("#grup-econ203") && await GORUNUR(`[data-kutu="mesajlar:econ203"] [data-mesaj]`) && await J("scrollY>0&&document.activeElement.id") === "grup-econ203", await J("scrollY+document.activeElement.id")); }
// Başka sayfadan tek mesaja: grubu kapalı olsa da açılır, satırı görünür ve seçili. Dar ekranda dönünce liste onun yerinde.
const son = await J(`mesajlar({ders:"econ203"}).at(-1).id`), SECILI = `#mesaj-${son}[aria-current]`;
await t.boyut(1440, 500); for (const yer of ["hepsi", "econ203"]) { await t.yol("#bugun"); await t.yol(`#mesajlar/${yer}/${son}`); d(`${yer}: mesaj açık, satırı görünür ve seçili`, await ACIK("econ203") && await GORUNUR(SECILI) && await J("scrollY>0&&document.activeElement.id") === "okuma-baslik"); }
await t.yol("#mesajlar/hepsi"); await J("scrollTo(0,0);1"); await t.yol("#ders/econ203"); await J("history.back();1"); await t.bekle(200); d("geri gelince eski yer korunur, kaymaz", await J("scrollY") === 0, await J("scrollY"));
await t.boyut(390, 600); await J("degistir(d=>{d.kapaliGrup=[]});1"); await t.yol("#bugun"); await t.yol(`#mesajlar/econ203/${son}`); d("dar: mesaj açılır", await J(`!kok.querySelector(".liste").checkVisibility()`) && await GORUNUR("#okuma-baslik")); await t.tik(".don a"); await t.bekle(200); d("dar: dönünce liste mesajın yerinde", await GORUNUR(`#mesaj-${son}`) && await J("scrollY>0&&document.activeElement.id") === `mesaj-${son}`);
// Bitmiş mesaj listede yok, sessizdeki en altta kendi kutusunda.
await t.boyut(1440, 500); await J(`degistir(d=>{d.biten.push("${son}")});1`); await t.yol("#bugun"); await t.yol(`#mesajlar/econ203/${son}`); d("bitmiş mesaj da açılır", await J(`!!kok.querySelector(".okuma [data-eylem=geri-koy]")&&!document.getElementById("mesaj-${son}")`));
const ses = await J(`(()=>{const m=mesajlar().find(x=>x.birim&&!x.onemli);degistir(d=>{d.biten=[];d.sessiz={[m.sesAnahtari]:m.kimden}});return m.id})()`); await t.yol("#bugun"); await t.yol(`#mesajlar/hepsi/${ses}`); d("sessizdeki mesaj kutusunda görünür", await GORUNUR(`.sessizde #mesaj-${ses}[aria-current]`)); await J("degistir(d=>{d.sessiz={}});1"); await t.boyut(1440, 900);
await J(`degistir(d=>d.biten.push(...mesajlar({ders:"econ203"}).map(m=>m.id)));1`); await t.yol("#mesajlar/econ203"); d("mesajı olmayan derste olağan liste", await J(`!document.getElementById("grup-econ203")&&scrollY===0&&kok.querySelectorAll(".liste [data-mesaj]").length===mesajlar().length`)); await J("degistir(d=>{d.biten=[]});1");
for (const [id, no, bek] of [["ce221", 13, "Bölüm 9.1, 9.2"], ["ce221", 7, null], ["ce223", 4, "Soylu, Bölüm 3; Tekin, Bölüm 1"], ["ce223", 10, null], ["econ203", 1, "Bölüm 1 TV ve DN&A"], ["math240", 13, "Önceki haftanın çözümlü soruları"], ["eng310", 13, null]]) { const s = await J(`dersIcerigi("${id}").haftalar[${no - 1}].hazirlik`); d(`hazırlık ${id} ${no}`, s === bek, s); }
d("önerilen kitabın adı kalır", (await J(`hazirlikOku("ce221",KAYNAKLAR.ce221.onerilen[0]+" (Bölüm 4)")`)) === "Bölüm 4, Algoritmalar");
await t.yol("#ders/ce221"); await t.tik('.ders-ust nav a[href="#devamsizlik"]'); await t.bekle(150); d("devamsızlık düğmesi", (await J("location.hash")) === "#devamsizlik");
await t.yol("#ders/eng310"); { const s = await J(`[...document.querySelectorAll(".isler .govde")].map(e=>{const k=e.querySelector("small").cloneNode(true);k.querySelectorAll(".gizli").forEach(x=>x.remove());return k.textContent.trim()}).join("|")`); d("saatin başında satır numarası yok, dersin adı yinelenmez", /^\d\d:\d\d\|\d\d:\d\d, .*\|\d\d:\d\d, /.test(s) && !s.includes("Akademik Yazım"), s); }
// Ders defteri: her harfte saklanır, yazarken çizim ve başka yerden gelen metin araya girmez.
{ const kutu = `document.getElementById("defter")`, es = async (ad, ifade, bek) => { const v = JSON.stringify(await J(ifade)); d(`defter: ${ad}`, v === JSON.stringify(bek), v); }, metin = "\n<b>vize</b> & \"9.1\"\nson", CE = "ce221", saklanan = `await chrome.storage.local.get("kendi").then(x=>x.kendi.defter)`;
  const uzak = (x) => J(`(()=>{durum={...durum,defter:{ce221:${JSON.stringify(x)}}}; sessizCiz(); return 1})()`);
  await t.yol(`#ders/${CE}`); await es("geniş ekranda sağ sütunda", `${kutu}.getBoundingClientRect().left>kok.querySelector(".ders-icerik").getBoundingClientRect().right`, true);
  await t.boyut(390, 844); await es("dar ekranda konulardan önce, taşmadan", `[${kutu}.getBoundingClientRect().bottom<kok.querySelector(".ders-icerik").getBoundingClientRect().top,document.documentElement.scrollWidth<=390]`, [true, true]); await t.boyut(1440, 900);
  await t.tik("#defter"); await t.yaz(metin); await es("saklanır", saklanan, { [CE]: metin });
  await J(`${kutu}.setSelectionRange(3,5);window.eskiKutu=${kutu};degistir(d=>{d.biten=["x"]});sessizCiz();1`); await es("arka plandaki çizim alana dokunmaz", `[document.activeElement===eskiKutu,eskiKutu.isConnected,eskiKutu.selectionStart,eskiKutu.selectionEnd]`, [true, true, 3, 5]);
  await J(`odakIste="hepsini-indir";ciz();1`); await es("baştan çizilince odak ve imleç yerinde", `[document.activeElement.id,${kutu}.selectionStart,${kutu}.selectionEnd,${kutu}.value]`, ["defter", 3, 5, metin]);
  await J(`${kutu}.setSelectionRange(99,99);1`); await t.yaz("!"); await uzak("başka"); await es("yazarken gelen metin ezmez", `[${kutu}.value,durum.defter.ce221,(${saklanan}).ce221]`, Array(3).fill(`${metin}!`));
  await J("defterYazildi=0;1"); await uzak("öteki cihaz"); await es("yazılmıyorken gelen metin alana girer", `${kutu}.value`, "öteki cihaz");
  await J("document.activeElement.blur();1"); await uzak("bir daha"); await es("odak yokken de", `${kutu}.value`, "bir daha");
  await t.yol("#ders/ce223"); await es("öteki dersinki boş", `${kutu}.value`, ""); await t.tik("#defter"); await t.yaz("ikinci"); await t.yol(`#ders/${CE}`); await es("dersler karışmaz", `[${kutu}.value,durum.defter]`, ["bir daha", { [CE]: "bir daha", ce223: "ikinci" }]);
  await J(`${kutu}.focus();${kutu}.select();1`); await t.yaz(metin); await yeni(`#ders/${CE}`); await es("yazar yazmaz ayrılınca durur, HTML sayılmaz", `[${kutu}.value,${kutu}.children.length]`, [metin, 0]);
  const yedek = (k) => `yedekOku(JSON.stringify({tur:YEDEK_TURU,surum:1,kayit:${k}}))`; await es("yedekle gider gelir, bozuğu alınmaz", `[${yedek("{defter:durum.defter}")}.defter,${yedek("{defter:{a:1}}")}]`, [{ [CE]: metin, ce223: "ikinci" }, null]);
  await J(`${kutu}.focus();${kutu}.select();1`); await t.tus("Delete", { windowsVirtualKeyCode: 46 }); await es("silinince kaydı kalkar", saklanan, { ce223: "ikinci" }); }
d("js hata yok", t.hatalar().length === 0, t.hatalar().join().slice(0, 300));
await J("chrome.storage.local.clear().then(()=>1)"); await t.kapat();
