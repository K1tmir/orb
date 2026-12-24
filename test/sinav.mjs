// Sınav sitesi uçtan uca: saat ve derslik takvime işlenir. Kapalı, boşalan, bozuk, iptal yazan ve başka tarih veren site denenir. node test/sinav.mjs
import { ac, bekle, de, DENETIM, esit } from "./surucu.mjs"; import { sahteOkul } from "./sahte.mjs"; import { finalDuyurusu, finalSatiri, gun, iso, sinavSatiri, uydurmaCevap, uydurmaOkul } from "./uydurma.mjs";
const OBS = "https://obs.izmirekonomi.edu.tr/oibs/std/", o = uydurmaOkul(), giris = { learn: true, webmail: false, panopto: false, obs: false, sinav: false }, bozuk = new Set(), okul = await sahteOkul(uydurmaCevap(o, giris, bozuk));
const t = await ac({ okul }), J = (e) => t.js(e), sakin = () => t.olsun("!yenileniyor && !okunuyor.size && !kuruluyor", 15000), git = async (y) => { await t.yol(y); return J("kok.innerText"); };
const oku = async () => { await bekle(50); await sakin(); await J("await yenile(true); 1"); await sakin(); return J(`[okuma.sistem.sinav, okuma.eksik.sinav ?? ""]`); };
const CE = "ce221-2026-1", MA = "math240-2026-1", an = (n, saat) => `${iso(gun(n))}T${saat}`, finaller = (ders) => J(`sinavlar("${ders}").filter((s) => /Final/.test(s.ad)).map((s) => [s.ad, s.tarih, s.bitis ?? null, s.yer ?? null])`);
try {
  await t.git(okul.adres); const ana = t.oturum(); await sakin(); await J("document.getElementById('ilk-okuma').click(); 1"); await t.olsun("kurulu", 15000); await sakin();
  // Girilmemişken
  let y = await git("#ayarlar"); de("sınav haftası değilken uyarı değildir", (await J(`durumBilgisi("sinav").sorunlu`)) === false && /Sınav sitesi[^]*Şimdi gerekmiyor/.test(y) && /Sınav sitesini aç/.test(y), y);
  // OBS okunmadan da çalışır
  const D = await J("isoGun(DERSLERIN_SONU)"), son = Math.round((new Date(`${D}T00:00`) - gun(0)) / 864e5); giris.sinav = true;
  o.sinavSitesi = [sinavSatiri("CE 221", gun(son + 5, "09:00"), "10:50", "M 502")];
  esit("OBS okunmadan da sınav görünür", [await oku(), await finaller(CE), await J(`okunmus("obs")`)], [["guncel", ""], [["Final", an(son + 5, "09:00"), an(son + 5, "10:50"), "M 502"]], false]);
  giris.obs = true; await t.sekmeAc(); await t.cdp("Page.navigate", { url: `${OBS}index.aspx?curOp=0`, referrer: `${OBS}login.aspx` }); await bekle(300); await t.sekmeSec(ana); await sakin();
  // Sınav Takvimi'nde CE 221 finali gun(20) 13:30, M 101 ve M 102; MATH 240'ınki açıklanmamış
  o.sinavSitesi = [sinavSatiri("CE 221", gun(20, "13:30"), "14:50", "M 102"), sinavSatiri("MATH240", gun(Math.max(23, son + 1), "18:15"), "YEDEK", "MF"), sinavSatiri("CE 221", gun(-200, "09:00"), "10:00", "A 1")];
  const MG = Math.max(23, son + 1); esit("saat ve kendi dersliği tamamlanır", [await oku(), await finaller(CE), await finaller(MA)], [["guncel", ""], [["Final", an(20, "13:30"), an(20, "14:50"), "M 102"]], [["Final", an(MG, "18:15"), null, "yerin Mühendislik Fakültesi sitesinde yazacak"]]]);
  y = await git(await J(`isAdresi(siradakiler("${MA}").find((i) => i.tur === "Sınav"))`)); de("ayrıntıda kaynağı ve bağlantısı", /Kaynak\s+Sınav sitesi/.test(y) && /Sınav sitesinde aç/.test(y) && /%60/.test(y), y.slice(0, 1200));
  de("düz metinde", /Final \| .* 13:30 ile 14:50 arası \| M 102 \| ağırlık %40/.test(await J("duzMetin()")), (await J("duzMetin()")).match(/.*Final.*/g)?.join("\n"));
  for (const w of [360, 1440]) { await t.boyut(w, 900); for (const s of ["#takvim/ay", `#ders/${MA}`, "#bugun", "#ayarlar"]) { await git(s); esit(`${w} genişlikte ${s} taşma ve kontrast`, JSON.parse(await J(DENETIM))[0], []); } } await git(`#takvim/ay/${iso(gun(MG)).slice(0, 7)}`); await t.foto("sinav-ay");
  // Derslik başka
  o.sinavSitesi = [sinavSatiri("CE 221", gun(20, "13:30"), "14:50", "C 501"), sinavSatiri("CE 221", gun(20, "13:30"), "14:50", "C 502")]; await oku(); esit("derslik OBS'dekinden başkaysa ikisi de yazar", (await finaller(CE))[0][3], "C 501, C 502 (OBS’de M 101, M 102)");
  // Tarih başka: sorulmaz, site geçer, öbürü ayrıntıda yazar. Öğrenci değiştirebilir, seçimi okumada durur
  const x = Math.max(24, son + 1), ayrinti = async (ders) => git(await J(`isAdresi(siradakiler("${ders}").find((i) => i.tur === "Sınav" && /Final/.test(i.ad)))`)), SITE = [["Final", an(x, "09:00"), an(x, "10:50"), "M 502"]], OBSTE = [["Final", an(20, "13:30"), null, "M 101, M 102"]];
  o.sinavSitesi = [sinavSatiri("CE 221", gun(x, "09:00"), "10:50", "M 502"), sinavSatiri("CE 221", gun(-30, "09:00"), "10:00", "A 1")]; await oku();
  esit("başka tarihte site geçer, geçen ara sınavın kaydı finale karışmaz", await finaller(CE), SITE); y = await git("#takvim/ay"); de("sorulmaz", !/uyuşmuyor/.test(y) && !(await J("uyusmazlar().length")), y.slice(0, 1200));
  y = await ayrinti(CE); de("ayrıntıda öbür tarih de yazar", /Sınav sitesindeki geçerli\. OBS’de \d+ \S+ 13:30/.test(y) && /OBS’dekini kullan/.test(y), y.slice(0, 1200)); de("düz metinde de", /Final \|.*Sınav sitesindeki geçerli, OBS’de/.test(await J("duzMetin()")));
  for (const w of [1440, 360]) { await t.boyut(w, 900); esit(`${w} genişlikte ayrıntıda taşma ve kontrast`, JSON.parse(await J(DENETIM))[0], []); await t.foto(`sinav-not-${w}`); }
  await t.tik('.okuma button[data-sec="obs"]'); await bekle(200); y = await J("kok.innerText"); esit("öğrencinin seçtiği geçer, ayrıntı açık kalır", [await finaller(CE), /OBS’deki geçerli\. Sınav sitesinde/.test(y), await J("document.activeElement.dataset.sec")], [OBSTE, true, "sinav"]);
  await oku(); esit("seçim okumada durur", await finaller(CE), OBSTE); await t.tik('.okuma button[data-sec="sinav"]'); await bekle(200); esit("geri alınır", await finaller(CE), SITE);
  // Bitiş saatine kadar listede, sonra yok
  const anda = (z) => J(`(() => { const e = saatKaynagi; saatKaynagi = () => new Date("${z}"); SIMDI = saatKaynagi(); const r = [siradakiler("${CE}").some((i) => i.tur === "Sınav"), String(siradakiler("${CE}").filter((i) => i.tur === "Sınav").map((i) => isSatiri(i)))]; saatKaynagi = e; SIMDI = e(); return r; })()`);
  { const [once, sirada, sonra] = [await anda(an(x, "08:59")), await anda(an(x, "10:49")), await anda(an(x, "10:51"))]; esit("sınav bitene kadar durur, bitince gider", [once[0], sirada[0], sonra[0]], [true, true, false]); de("sürerken gecikti demez", await J(`(() => { const e = saatKaynagi; saatKaynagi = () => new Date("${an(x, "09:30")}"); location.hash = "#ders/${CE}"; ciz(); const m = kok.innerText; saatKaynagi = e; ciz(); return /saati geldi/.test(m) && !/Gecikti, 0/.test(m); })()`)); }
  // Sitede yoksa OBS'deki
  await J("globalThis.siteEski = okul.sinav.liste; okul.sinav.liste = []; listeleriKur(); 1"); esit("sitede yoksa OBS'deki geçer", await finaller(CE), OBSTE); await J("okul.sinav.liste = siteEski; listeleriKur(); 1"); o.sinavSitesi.pop();
  // Kaynaklar aynı gündeyse eksik derslik ötekinden, değilse boş
  esit("eksik derslik yalnızca aynı günü yazandan", await J(`(() => { const e = SINAVLAR, dene = (tarih) => { SINAVLAR = [{ ders: "${CE}", ad: "Final", tur: "Final", tarih: "${an(20, "13:30")}", yer: "M 101", sitede: { tarih, bitis: null, yer: null } }]; return sinavlar("${CE}")[0].yer ?? null; }; const r = [dene("${an(20, "15:00")}"), dene("${an(21, "15:00")}")]; SINAVLAR = e; return r; })()`), ["M 101", null]);
  esit("sitenin iptal yazdığı tarih geçerli olana baskın çıkmaz, sitenin doğruladığı programı geçer", await J(`(() => { const e = SINAVLAR, dene = (ek) => { SINAVLAR = [{ ders: "${CE}", ad: "Final", tur: "Final", tarih: "${an(20, "13:30")}", yer: "M 101", ...ek }]; return sinavlar("${CE}")[0].tarih; }; const r = [dene({ sitede: { tarih: "${an(21, "09:00")}", iptal: true } }), dene({ siteOnayi: true, programda: { tarih: "${an(22, "09:00")}" } })]; SINAVLAR = e; return r; })()`), [an(20, "13:30"), an(20, "13:30")]);
  // Üç kaynak: final programı da
  o.obs.duyurular = [finalDuyurusu([finalSatiri("CE 221", "Uydurma", gun(x, "09:00"), "11:00"), finalSatiri("MATH 240", "Uydurma", gun(MG, "18:15"), "20:15")]), ...o.obs.duyurular]; o.sinavSitesi.push(sinavSatiri("MATH 240", gun(MG, "18:15"), "20:00", "M 202")); await oku();
  esit("final programıyla aynıysa birleşir", await finaller(MA), [["Final", an(MG, "18:15"), an(MG, "20:00"), "M 202"]]);
  esit("site programı doğruluyorsa programın dersliği olur", await J(`SINAVLAR.filter((s) => s.ders === "${CE}" && /Final/.test(s.ad)).map((s) => [s.tarih, s.programda?.tarih, s.programda?.bitis, s.programda?.yer, s.sitede ?? null])`), [[an(20, "13:30"), an(x, "09:00"), an(x, "10:50"), "M 502", null]]);
  // İptal
  o.sinavSitesi = [sinavSatiri("MATH 240", gun(MG, "18:15"), "20:00", "M 202", { kontrol2: true })]; await oku(); esit("iptal yazar, kaybolmaz", (await finaller(MA))[0].slice(1), [an(MG, "18:15"), an(MG, "20:00"), "sınav sitesinde “İptal edildi” yazıyor"]);
  o.sinavSitesi.push(sinavSatiri("MATH 240", gun(MG + 2, "10:00"), "12:00", "M 303")); await oku(); esit("iptalin yeni günü de görünür, iptal yeni sınav olmaz", (await finaller(MA)).map((s) => s[1]), [an(MG, "18:15"), an(MG + 2, "10:00")]);
  // Ders listesinde olmayan ders kaybolmaz
  o.sinavSitesi = [sinavSatiri("PHYS 100", gun(MG, "09:00"), "10:00", "M 1")]; await oku(); esit("listede olmayan dersin sınavı da görünür", (await J(`sinavlar("phys100-2026-1").map((s) => [s.ad, s.yer])`)), [["Final", "M 1"]]);
  // Tanınmayan satır, boş liste, bozuk sayfa, biten oturum
  o.sinavSitesi.push(sinavSatiri("CE 221", gun(MG), "??", "", { baslangic_saati: "YEDEK" })); esit("okunamayan satır adıyla söylenir", await oku(), ["okunamadi", "bazı sınavlar (CE 221)"]);
  o.sinavSitesi = []; esit("boşalan site okunmuşu silmez", [await oku(), (await J("okul.sinav.liste")).length], [["guncel", ""], 1]);
  bozuk.add("sinav"); esit("bozuk sayfa okunamadı der, eskisi kalır", [(await oku())[0], (await J("okul.sinav.liste")).length], ["okunamadi", 1]); bozuk.clear();
  giris.sinav = false; esit("oturum bitince eskisi kalır", [(await oku())[0], (await J("okul.sinav.liste")).length], ["giris", 1]);
  await J(`okul.sinav.liste = []; okul.obs.okunan = structuredClone(okul.obs.okunan); 1`); de("dersliği yazmayan sınav yaklaşınca giriş istenir", await J(`(() => { const e = SINAVLAR; SINAVLAR = [{ ders: "${CE}", ad: "Final", tur: "Final", tarih: isoAn(gunEkle(SIMDI, 10)), yer: null }]; const s = durumBilgisi("sinav"); SINAVLAR = [{ ...SINAVLAR[0], yer: "M 1" }]; const z = durumBilgisi("sinav"); SINAVLAR = e; return s.sorunlu && s.etiket === "Giriş gerekli" && !z.sorunlu; })()`));
  de("yalnızca listeyi ister, POST atmaz", okul.istekler.filter((i) => i.host === "analytics.ieu.edu.tr").every((i) => i.yontem === "GET" && i.yol === "/sinav_programi/Ogrenci/GetSinav"));
  esit("konsolda hata yok", t.hatalar().filter((x) => !/Failed to load resource/.test(x)), []);
} catch (h) { de("test yarıda kaldı", false, String(h.stack ?? h)); } finally { await t.kapat(); okul.kapat(); }
process.exit(process.exitCode ?? 0);
