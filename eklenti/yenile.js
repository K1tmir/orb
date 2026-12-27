// Ne zaman okunacağı, okunanların saklanması, kurulum sayfası ve başlangıç.
// Depo (chrome.storage.local): kendi (öğrencinin kayıtları), senkron (senkron.js), okul:<sistem> (ayrıca okul:gecmis, okul:listeler ve okul:hafta), gorulme:<sistem>, sistem (haller), bakis, kurulu, afis, bekleyen, donus, donusObs, kilit.
const OKUNANLAR = ["ieulearn", "panopto", "obs", "webmail", "sinav", "acilan", "takvim", "kulup", "ects"]; // okul:gecmis burada yok: yalnızca düğmeyle okunur (gecmisiGetir), senkrona girmez
let okul = {}, gorulme = {}, sistem = {}, yenileniyor = false, kurulu = false, eklentiEski = false;
const okunuyor = new Set();
const isaretle = (veri) => ({ yazan: SEKME, veri });

// ---------- Okuma ----------
const ARALIK = 15 * 6e4, KISA = 5e3; // okunabilen sistem 15 dakikada bir, giriş bekleyen her dönüşte ve dakikada bir yoklanır
let agGeldi = 0; // uykudan uyanan bilgisayarda sayfa ağdan önce okur: o sırada ulaşılamayan, ağ gelince sırasını beklemez
const gerekli = (id) => {
  const { hal, deneme } = sistem[id] ?? {}, agsiz = hal === "ulasilamadi" && Date.parse(deneme) < agGeldi + 3e4;
  if (id === "acilan" && ["guncel", "okunamadi"].includes(hal) && !eskidi(sistem.acilan.son, GUN)) return false; // günde bir
  if (id === "ects") return ectsGereken(okul.ects, dersKodlari()).length > 0 && (agsiz || eskidi(deneme, ["guncel", "okunamadi", undefined].includes(hal) ? KISA : ARALIK));
  return agsiz || eskidi(deneme, id === "takvim" || (id === "kulup" && hal !== "izin") ? (okul[id] ? GUN : ARALIK) : ["guncel", "okunamadi", "ulasilamadi"].includes(hal) ? ARALIK : KISA);
};
const butunDersler = () => Object.values(okul.ieulearn?.okunan ?? {}).flatMap((v) => v.dersler);
const dersKodlari = () => [...DERSLER.map((d) => d.kod), ...Object.keys(durum.donemPlani ?? {}).map((x) => x.split("|")[1]), ...MUFREDAT.map((d) => d.kod)].filter((k) => /^\p{Lu}{2,8} \d{3,4}\p{Lu}?$/u.test(k) && !SECMELI_KOD.test(k)); // önce bu dönemin dersleri, sonra dönem planındakiler (müfredat dışındakinin AKTS'si buradan)
const OKUYUCU = {
  ieulearn: (zorla) => ieulearnOku(okul.ieulearn, zorla), webmail: (zorla) => webmailOku(okul.webmail, zorla), panopto: () => panoptoOku(butunDersler()),
  obs: (zorla) => { const { eski } = numaraHalleri(okul); return obsOku(okul.obs, okul.ieulearn?.numaralar.map((n) => ({ ...n, eski: eski.includes(n.no) })), zorla); },
  sinav: () => sinavOku(okul.sinav), acilan: () => acilanOku(okul.acilan),
  ects: () => ectsOku(okul.ects, dersKodlari()),
  kulup: () => kulupOku(okul.kulup),
  takvim: async () => { const x = await takvimOku(); return { ...x, veri: { son: new Date().toISOString(), veri: x.veri } }; },
};
// Okunan ve hali birlikte yazılır. Yazılamadıysa son okuma eskisi kalır: sonraki açılışta eski veri yeni okunmuş görünmesin.
async function okumayiSakla(id, s, kayit) {
  const once = sistem[id]?.son; sistem[id] = s;
  if (!(await sakla({ ...kayit, sistem: isaretle(sistem) })) && kayit) Object.assign(s, { son: once, ...(!once && { hal: "okunamadi" }) });
}
async function sistemiOku(id, zorla) {
  const s = { ...sistem[id], deneme: new Date().toISOString() }; let kayit; okunuyor.add(id);
  try {
    const { veri, hal, eksik, ek } = await OKUYUCU[id](zorla), bulunan = okul[id]?.bulunan; if (hal === "eklenti") throw new Sorun(hal);
    gorulme[id] = gorulmeKur(id, veri, gorulme[id], s.deneme); okul[id] = bulunan ? { ...veri, bulunan } : veri;
    Object.assign(s, { hal, eksik }); if (["guncel", "okunamadi"].includes(hal) || !s.son) { s.son = s.deneme; delete s.kimden; } // yarısı okunabildiyse son okuma eskisi kalır
    kayit = { [`okul:${id}`]: isaretle(veri), [`gorulme:${id}`]: isaretle(gorulme[id]), ...ek };
  } catch (h) {
    if (!(h instanceof Sorun)) console.error(id, h);
    if (h.hal === "eklenti" || !chrome.runtime?.id) return eklentiEskidi();
    Object.assign(s, { hal: h.hal ?? "okunamadi", eksik: h.eksik ?? "" }); izYaz(`sistem ${id}`, [s.hal, s.eksik, !(h instanceof Sorun) && h.name]);
  } finally { okunuyor.delete(id); }
  await okumayiSakla(id, s, kayit); esitleSonra(); getirilemedi.clear(); for (const [soz, a] of aramalar) if (a.hal === "olmadi") aramalar.delete(soz); // giriş yapılmış olabilir
  veriyiYenile();
}
// Bir seferde tek sekme okur: iki sekme aynı anda numara değiştirmesin. Kilit depoda durur, çünkü navigator.locks Waterfox'ta eklentinin işinin bitmesini beklemiyor. Sekme çökerse kalan kilit 30 saniyede düşer.
const KILIT = 3e4; let kilitBende = false;
async function kilitle(is, istendi) {
  if (yenileniyor || eklentiEski || ornek) return;
  yenileniyor = true; let nabiz;
  try {
    const kimin = async () => { const { kilit: k } = await chrome.storage.local.get("kilit"); return k && Date.now() - k.an < KILIT ? k.yazan : null; }, al = () => sakla({ kilit: { yazan: SEKME, an: Date.now() } });
    const mesgul = () => { if (istendi) bildir(MESGUL); }; // kendiliğinden okuma sessizce vazgeçer
    if (await kimin()) return mesgul();
    if (!(await al())) return; await new Promise((r) => setTimeout(r, 60)); if ((await kimin()) !== SEKME) return mesgul(); // aynı anda iki sekme aldıysa sonuncusununki geçer
    kilitBende = true; nabiz = setInterval(al, KILIT / 3); try { await is(); } finally { clearInterval(nabiz); kilitBende = false; await chrome.storage.local.remove("kilit"); }
  } catch (h) { if (chrome.runtime?.id) console.error(h); else eklentiEskidi(); } finally { yenileniyor = false; }
}
addEventListener("pagehide", () => { if (kilitBende) chrome.storage.local.remove("kilit"); }); // okurken yenilenen sayfa kendi kilidini beklemesin
const MESGUL = "Başka bir Orb sekmesi şu anda okuyor.";
const yenile = (zorla = false) => kilitle(async () => {
  const l = OKUNANLAR.filter((id) => (zorla || gerekli(id)) && (id !== "kulup" || kulupKullaniliyor()) && (id !== "acilan" || planAcik() || (zorla && okul.acilan))); // kulüpleri ya da dönem planını hiç açmayana istek gitmez
  // OBS'de Geçiş Yap'a basıp dönen beklemesin: açık numara değiştiyse o da şimdi okunur. Asıl numaraya dönülemediyse birkaç dakika boyunca yeniden denenir; OBS cevap vermiyorsa deneme sayılmadığı için olağan sırasını bekler.
  if (Math.max(okul.ieulearn?.numaralar.length ?? 0, Object.keys(okul.obs?.okunan ?? {}).length) > 1 && okul.obs && !l.includes("obs") && ((okul.obs.kaldi && okul.obs.kaldi < 5 && sistem.obs?.hal !== "ulasilamadi") || (await obsNumarasi().catch(() => okul.obs.no)) !== okul.obs.no)) l.push("obs");
  if (!l.length) return;
  const oku = (id) => (l.includes(id) ? sistemiOku(id, zorla) : null);
  const hepsi = Promise.all([oku("webmail"), oku("sinav"), oku("acilan"), oku("takvim"), oku("kulup"), Promise.resolve(oku("ieulearn")).then(() => Promise.all([oku("panopto"), Promise.resolve(oku("obs")).then(() => (kuruluyor ? null : oku("ects")))]))]); // hangi derslerin arandığı IEULearn'den, müfredat OBS'den öğrenilir. Kurulum kataloğu beklemez
  sessizCiz(); await hepsi; // neyin okunduğu ekranda yazsın diye başladıktan sonra
}, zorla).then(sessizCiz);
const bosalinca = async () => { while (yenileniyor) await new Promise((r) => setTimeout(r, 100)); }; // süren okuma ya da giriş yoklaması bitsin
addEventListener("hashchange", () => { if (!kurulu || ornek || !planAcik() || !gerekli("acilan") || okunuyor.has("acilan")) return; if (kilitBende) { sistemiOku("acilan"); sessizCiz(); } else bosalinca().then(() => yenile()); }); // dönem planı açılınca. Kilit bu sekmedeyse süren OBS okumasını beklemez, liste ondan bağımsız
// Geçmiş bir dönemin bölüm programı, yalnızca öğrenci düğmeye basınca. donem: "2025-2026 Bahar", siniflar: ["1", "2"], hazırlık "0". Her sınıf okununca saklanır: yarıda kalırsa okunanlar durur.
// Dönen: { hal, eksik }. hal "mesgul": başka bir Orb sekmesi okuyor, hiç başlamadı.
async function gecmisiGetir(donem, siniflar) {
  let sonuc = { hal: "mesgul", eksik: "" }; await bosalinca();
  await kilitle(async () => {
    sonuc.hal = "okunamadi"; okunuyor.add("gecmis"); sessizCiz(); // başladı: beklenmeyen bir hata "başka sekme okuyor" sayılmasın
    try { sonuc = await gecmisOku(donem, siniflar, async (x) => { okul.gecmis = { liste: okuProgram.kat(okul.gecmis?.liste ?? [], x, Date.now()) }; await saklaOkul("gecmis"); veriyiYenile(); }, okul.ieulearn?.numaralar.length > 1); } finally { okunuyor.delete("gecmis"); }
    if (sonuc.hal === "eklenti") eklentiEskidi();
  }, true);
  sessizCiz(); return sonuc;
}
function eklentiEskidi() { if (eklentiEski) return; eklentiEski = true; bildir("Eklenti güncellendi. Devam etmek için sayfayı yenile."); }

// ---------- Ekranı güncel tutma ----------
function sistemleriYaz() {
  okuma.icerik = kurulu ? "dolu" : "ilk";
  for (const id of Object.keys(SISTEMLER)) { okuma.sistem[id] = sistem[id]?.hal ?? "hic"; okuma.son[id] = sistem[id]?.son && isoAn(okulSaati(sistem[id].son)); okuma.eksik[id] = sistem[id]?.eksik; (okuma.kimden ??= {})[id] = sistem[id]?.kimden; }
}
// Kaydı bozuk bir sistem ötekileri götürmesin: yalnızca o bırakılır ve hiç okunmamış gibi yeniden okunur. Depodaki kaydı yenisi gelene kadar durur.
function bozuguBirak() {
  const saglam = {};
  for (const [id, x] of Object.entries(okul)) try { veriyiKur({ ...saglam, [id]: x }, gorulme, saatKaynagi()); saglam[id] = x; } catch (h) { console.error(id, h); sistem[id] = { ...sistem[id], hal: "okunamadi", son: undefined }; }
  okul = saglam; return veriyiKur(okul, gorulme, saatKaynagi());
}
function listeleriKur() { if (ornek) return; let x; try { x = veriyiKur(okul, gorulme, saatKaynagi()); } catch { x = bozuguBirak(); } sistemleriYaz(); const { cap, obsNotu, eskiKayit, ...v } = x; Object.assign(okuma, { cap, obsNotu, obsKaldi: !!okul.obs?.kaldi, eskiKayit }); veriKur(v); haftayiSakla(); listeyiSakla(); }
// Dönem arasında OBS'nin programı boşalıyor: okulun yeni listesi saklanan son haftayla karşılaştırılır (kur.js, SON_HAFTA). Yalnızca bu cihazda durur.
function haftayiSakla() {
  const yazi = (h = {}) => JSON.stringify(Object.keys(h).sort().map((no) => [no, h[no].donem, h[no].liste?.map((x) => [x.kod, x.gun, x.bas])])); // depo anahtarların sırasını değiştiriyor
  if (!Object.keys(SON_HAFTA).length || yazi(okul.hafta) === yazi(SON_HAFTA)) return; okul.hafta = SON_HAFTA; saklaOkul("hafta");
}
// Okulun listesi yeni dönemde eskisinin üstüne yazılıyor: bu dönemin olduğu anlaşılan liste (plan.js, listeDonemi) dönemiyle ayrıca durur. Yalnızca bu cihazda.
// shortcut: son üç dönem, her biri yarım MB kadar; daha eskisi istenirse şubeler sıkıştırılmalı.
function listeyiSakla() {
  const l = okul.listeler?.liste ?? [], a = okul.acilan; if (!a?.dersler || l.some((x) => x.an === a.an)) return;
  const donem = donemPlani.surenListe(), eski = l.find((x) => x.donem === donem); if (!donem || (a.okunamayan && eski && !eski.okunamayan)) return; // yarım okunan, tamamın yerini almaz
  okul.listeler = { liste: [{ donem, an: a.an, okunamayan: a.okunamayan ?? 0, dersler: a.dersler }, ...l.filter((x) => x.donem !== donem)].sort((x, y) => y.donem.slice(0, 4) - x.donem.slice(0, 4) || (x.donem.endsWith("Güz") ? 1 : -1)).slice(0, 3) }; LISTELER = okul.listeler.liste; saklaOkul("listeler");
}
function veriyiYenile() { listeleriKur(); sessizCiz(); }
// Kendiliğinden gelen çizim okuyanı bölmez: yazarken, seçerken ve basılıyken bekler.
let bekleyenCizim = false, basili = false;
const mesgul = () => basili || document.activeElement?.matches("input:not([type=checkbox], [type=radio]), textarea, select") || getSelection()?.type === "Range";
function sessizCiz() { bekleyenCizim = mesgul(); if (!bekleyenCizim) tazele(); defteriEsitle(); }
addEventListener("pointerdown", () => { basili = true; }, true); for (const o of ["pointerup", "pointercancel", "blur"]) addEventListener(o, () => { basili = false; }, true);

// Önceki bakış: sayfa yarım saatten uzun kapalı ya da arkada kaldıysa yeni bir bakış başlar.
let bakis = { son: "", canli: "" };
function bakisGuncelle() {
  if (ornek || !kurulu || document.hidden) return;
  const simdi = new Date().toISOString(); if (bakis.canli && Date.now() - Date.parse(bakis.canli) > 30 * 6e4) bakis.son = bakis.canli;
  bakis.canli = simdi; sonBakis = bakis.son; sakla({ bakis });
}
function dakikada() { if (document.hidden || eklentiEski) return; bakisGuncelle(); if (kurulu) senkron.acik ? esitle().then(() => yenile()) : yenile(); sessizCiz(); }
function donunce() { if (document.hidden || eklentiEski) return; if (!kurulu) return girisYokla(); dakikada(); }

// ---------- Tek mesajın tamamı ve eski mailler ----------
const getirilemedi = new Set(), getiriliyor = new Set();
async function metinGetir(m) {
  if (getiriliyor.has(m.id) || getirilemedi.has(m.id)) return; getiriliyor.add(m.id);
  try {
    if (m.tur === "Mail") { const x = await mailOku(m.zimbra); okul.webmail.govde[m.zimbra] = x; if (okul.webmail.liste.some((y) => y.id === m.zimbra)) saklaOkul("webmail"); }
    else { const l = await iletiOku(m); okul.ieulearn.okunan[m.no].iletiMetni[m.ie] = l; saklaOkul("ieulearn"); }
  } catch (h) { if (!(h instanceof Sorun)) console.error(h); getirilemedi.add(m.id); if (h.hal === "giris") sistem[m.sistem].hal = h.hal; } // oturum bitmiş: hemen söylenir, dönünce beklemeden okunur
  getiriliyor.delete(m.id); veriyiYenile();
}
// Kulüp etkinliğinin afişi bir kez iner. Geçen etkinliklerinki silinir. 10 MB'lık depo kayıtlarla ortak: sınırı aşanlar yalnızca sayfa açıkken durur.
const AFIS_YERI = 4e6;
async function afisGetir(yol) {
  if (ornek || getiriliyor.has(yol) || getirilemedi.has(yol)) return; getiriliyor.add(yol);
  try {
    const { resim } = await iste("afis", { yol }); if (!resim) throw new Sorun("okunamadi");
    const kalan = new Set(ETKINLIKLER?.map((e) => e.afis)); afisler = { ...Object.fromEntries(Object.entries(afisler).filter(([k]) => kalan.has(k))), [yol]: resim }; if (Object.values(afisler).reduce((n, x) => n + x.length, 0) < AFIS_YERI) await sakla({ afis: afisler });
  } catch (h) { if (!(h instanceof Sorun)) console.error(h); getirilemedi.add(yol); }
  getiriliyor.delete(yol); if (kok.querySelector("div.afis")) sessizCiz(); // açık etkinlik afiş bekliyor
}
// Kulüpler açıkken yaklaşanların afişleri sırayla önceden iner. Açılan etkinliğinki sıra beklemez (etkinlikOku).
// shortcut: en yakın 12 etkinlik. Etkinlik çoğalırsa sınırsız depo izni gerekir.
let afisSirasi = false;
async function afisleriGetir() {
  if (afisSirasi) return; afisSirasi = true;
  try { for (const e of (ETKINLIKLER ?? []).filter((x) => x.afis && !gecti(x.bit)).slice(0, 12)) { if (!adres().startsWith("takvim/kulupler")) break; if (!afisler[e.afis]) await afisGetir(e.afis); } } finally { afisSirasi = false; }
}
const saklaOkul = (id) => { const { bulunan, ...veri } = okul[id]; return sakla({ [`okul:${id}`]: isaretle(veri) }); };
// 30 günden eski mailler Webmail'in kendi aramasıyla bulunur ve saklanmaz, sekme kapanınca gider.
const aramalar = new Map(), EN_COK = 200;
function eskiMailAra(soz) {
  const a = aramalar.get(soz) ?? { hal: "yok" };
  if (a.hal === "yok" && okunmus("webmail")) {
    a.hal = "araniyor"; aramalar.set(soz, a);
    kutuOku("mailAra", { soz }).then((l) => { a.hal = "bitti"; a.kesildi = l.length > EN_COK; l = l.slice(0, EN_COK); a.idler = new Set(l.map((m) => `mail${m.id}`)); const var_ = new Set([...okul.webmail.liste, ...(okul.webmail.bulunan ?? [])].map((m) => m.id)); okul.webmail.bulunan = [...(okul.webmail.bulunan ?? []), ...l.filter((m) => !var_.has(m.id))]; }, () => { a.hal = "olmadi"; }).then(veriyiYenile);
  }
  return { araniyor: "Eski mailler Webmail’de aranıyor…", olmadi: "Son 30 günden eskiler Webmail’de aranamadı.", yok: "Son 30 günden eskiler aranmadı, Webmail’e giriş gerekli.", bitti: a.kesildi ? `Eski maillerden en yeni ${EN_COK} tanesi.` : "" }[a.hal];
}
const aramadaBulunan = (soz, id) => !!aramalar.get(soz)?.idler?.has(id);

// ---------- Kurulum ----------
const KURULUM = {
  ieulearn: ["EkoID ile giriş yap.", "IEULearn’ü aç"],
  panopto: [UYGULAMA ? "IEULearn’e girince kendiliğinden bağlanır. Bağlanmazsa bu bağlantıyı aç." : "IEULearn’e girdikten sonra bu bağlantıyı bir kez aç. Panopto oturumu böyle kuruluyor.", "Panopto’yu IEULearn’den aç"],
  obs: [UYGULAMA ? "Giriş yap, sonra Orb’a dön. OBS’den çıkış yapma." : "Giriş yap ve sekmeyi açık bırak. OBS yalnızca sekmesi açıkken okunabiliyor.", "OBS’yi aç"],
  webmail: ["Öğrenci mailine giriş yap.", "Webmail’i aç"],
};
let kuruluyor = false;
const yoklama = {}; // sistem → girişin son görülen hali
const girisSozu = (id) => (kuruluyor && okunuyor.has(id) ? "Okunuyor…" : sistem[id]?.son ? "Okundu" : kuruluyor && yoklama[id] === "guncel" && !sistem[id] ? "Sırada" : { guncel: "Giriş yapıldı", ulasilamadi: "Ulaşılamadı", okunamadi: "Okunamadı", izin: "İzin gerekli", dolu: "Başka sayfa açık", dil: "Başka dilde açık" }[kuruluyor && sistem[id] ? sistem[id].hal : yoklama[id]] ?? "Giriş bekleniyor");
const sayfaIlkAcilis = () => h`<main id="icerik" class="ilk"><h1 id="baslik" tabindex="-1">Orb’u kur</h1>
  <p class="giris">Orb dört okul sistemini senin açık oturumunla okur. ${UYGULAMA ? "Girişini kaydedersen şifren yalnızca bu telefonda, şifrelenmiş durur." : "Şifreni istemez."} Google ile bağlamadıkça veriler yalnızca bu ${UYGULAMA ? "telefonda" : "tarayıcıda"} kalır.</p>
  <h2>1. Sistemlere giriş yap</h2>
  <ul class="kurulum">${Object.entries(KURULUM).map(([id, [ne, is]]) => h`<li><h3>${SISTEMLER[id].ad}</h3><p>${ne}</p><p><strong>${girisSozu(id)}</strong> ${dis(SISTEMLER[id].adres, is, `giris-${id}`)}</p></li>`)}</ul>
  <h2>2. Başlamadan önce bil</h2>
  <ul class="bilgi"><li><strong>IEULearn’deki bütün duyurular okunmuş görünecek.</strong> Duyurunun tam metnini almak onu orada okundu yapıyor. Neyi okumadığını bundan sonra Orb takip eder.</li>
  <li><strong>Yapay zekaya okutursan veri dışarı çıkar.</strong> Bu sayfayı bir yapay zekaya açarsan mailler ve notlar dahil okuduğu her şey onun şirketine gider.</li>
  <li><strong>İki numaran varsa:</strong> Orb öteki programını okumak için OBS’de numaranı kısa süreliğine değiştirip geri alır.</li></ul>
  <p><button type="button" class="dugme" data-eylem="ilk-okuma" id="ilk-okuma" ${kuruluyor && h`disabled`}>${kuruluyor ? "Getiriliyor…" : "Verileri getir"}</button> ${!kuruluyor && h`<button type="button" class="dugme ikincil" data-eylem="ornek" id="ornek">Örnekle gez</button>`}</p>
  <p class="soluk">Giriş yapmadığın sistemi sonra ekleyebilirsin. “Örnekle gez” giriş istemez, Orb’u uydurma derslerle gösterir.</p>
  ${senkronVar() && !kuruluyor && h`<h2>Orb başka bir cihazında kurulu mu?</h2><p>${SENKRON_SOZU}</p><p>${baglaDugmesi("Google ile bağla")}</p>`}</main>`;
// Kurulumda yalnızca oturumun açık olup olmadığına bakılır, içerik okunmaz: duyurular kullanıcı düğmeye basmadan okundu olmasın.
const GIRIS = { ieulearn: panelOku, obs: obsNumarasi, panopto: panoptoGirisi, webmail: () => kutuOku("kutu") };
let sonYoklama = 0;
const girisYokla = () => (Date.now() - sonYoklama < 3000 ? null : kilitle(async () => {
  sonYoklama = Date.now();
  await Promise.all(Object.entries(GIRIS).map(async ([id, f]) => { let hal = "guncel"; try { await f(); } catch (h) { if (h.hal === "eklenti") return eklentiEskidi(); hal = h.hal ?? "okunamadi"; } yoklama[id] = hal; if (!kurulu) sessizCiz(); }));
}));
// Yalnızca uygulamada: telefonda geliştirici araçları yok. sistem[id].eksik rapora girmez, içinde ders kodu ve numara olabiliyor.
const tanilama = () => ["Orb teknik raporu", navigator.userAgent, ...Object.keys(KURULUM).map((id) => `${id}: ${sistem[id]?.hal ?? yoklama[id] ?? "hic"}`), ...[...izler].map(([ad, x]) => `${ad}: ${x}`)].join("\n");
const tanilamaDugmesi = () => RAPOR && Object.keys(KURULUM).some((id) => ["okunamadi", "ulasilamadi", "giris"].includes(sistem[id]?.hal)) && h`<p class="soluk">Sorun sürüyorsa önce “Şimdi yenile”ye bas, sonra raporu kopyalayıp gönder. İçinde adın, numaran, derslerin, notların ve maillerin yok. <button type="button" class="yazi" id="tanilama" data-eylem="tanilama">Teknik raporu kopyala</button></p>`;
Object.assign(EYLEMLER, {
  async tanilama() { const x = tanilama(); try { await navigator.clipboard.writeText(x); bildir("Teknik rapor kopyalandı."); } catch { dosyaIndir("orb-rapor.txt", x, "text/plain"); } },
  yenile: () => (ornek ? bildir("Örnekte okul sistemleri okunmaz.") : yenileniyor ? bildir("Zaten yenileniyor.") : yenile(true)),
  "ilk-okuma"() {
    kuruluyor = true; ciz();
    bosalinca().then(() => yenile(true)).then(() => {
      kuruluyor = false; const l = Object.keys(SISTEMLER).filter((id) => sistem[id]?.son); kurulu = l.length > 0;
      if (!kurulu) { sistemleriYaz(); ciz(); return bildir("Hiçbir sisteme girilemedi. Birine giriş yapıp yeniden dene."); }
      sakla({ kurulu }); bakisGuncelle(); veriyiYenile(); location.hash = `#${BASLANGIC}`; ciz(); bildir(`Okunan: ${l.map((id) => SISTEMLER[id].ad).join(", ")}.`); yenile();
    });
  },
});

// ---------- Başlangıç ----------
async function basla() {
  const d = await chrome.storage.local.get(null), oku = (on) => Object.fromEntries(Object.entries(d).filter(([k]) => k.startsWith(on)).map(([k, x]) => [k.slice(on.length), x.veri]));
  if (d.kendi) { const once = JSON.stringify(d.kendi); durum = { ...yeniDurum(), ...adlariTasi(d.kendi) }; if (JSON.stringify(d.kendi) !== once) sakla({ kendi: kendiKaydi() }); }
  afisler = d.afis ?? {}; okul = oku("okul:"); gorulme = oku("gorulme:"); sistem = d.sistem?.veri ?? {}; kurulu = !!d.kurulu; senkron = d.senkron ?? senkron; bakis = d.bakis ?? bakis; bakisGuncelle();
  chrome.storage.onChanged.addListener((y) => { if (ornek) return; // başka sekmenin yazdıkları
    const k = y.kendi?.newValue; if (k && k.yazan !== SEKME) { durum = { ...yeniDurum(), ...k }; temaUygula(); sessizCiz(); }
    if (y.kurulu?.newValue) kurulu = true; if (y.senkron?.newValue && !esitleniyor) senkron = y.senkron.newValue; if (y.bakis?.newValue) bakis = y.bakis.newValue;
    let degisti = !!y.kurulu; for (const [ad, { newValue: x }] of Object.entries(y)) { const [tur, id] = ad.split(":"); if (!x?.veri || x.yazan === SEKME) continue; degisti = true; if (ad === "sistem") sistem = x.veri; else if (tur === "okul") okul[id] = { ...x.veri, ...(okul[id]?.bulunan && { bulunan: okul[id].bulunan }) }; else if (tur === "gorulme") gorulme[id] = x.veri; }
    if (degisti && !kuruluyor) veriyiYenile();
  });
  temaUygula(); listeleriKur();
  ciz(); ayrintiyaKaydir(); history.replaceState("oasis", "");
  document.addEventListener("visibilitychange", donunce); addEventListener("focus", donunce); addEventListener("online", () => { agGeldi = Date.now(); donunce(); }); setInterval(dakikada, 6e4); setInterval(() => { if (bekleyenCizim) sessizCiz(); }, 1000);
  donunce();
}
