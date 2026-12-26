// İki cihaz: Chromium'daki eklenti (bilgisayar) ve sahte telefon, aynı sahte Drive üzerinden. node test/senkron.mjs
import { ac, bekle, de, DENETIM, EKLENTI, esit } from "./surucu.mjs"; import { sahteDrive } from "./sahte-drive.mjs"; import { sahteOkul } from "./sahte.mjs"; import { telefon } from "./telefon.mjs"; import { uydurmaCevap, uydurmaOkul } from "./uydurma.mjs";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { gunzipSync, gzipSync } from "node:zlib";
const o = uydurmaOkul(), g = sahteDrive(), okulCevap = uydurmaCevap(o, { learn: true, webmail: true, panopto: true, obs: true }, new Set()), kapali = uydurmaCevap(o, { learn: false, webmail: false, panopto: false, obs: false }, new Set());
const okul = await sahteOkul((host, yol, x) => (/google/.test(host) ? g.cevap(host, yol, x) : okulCevap(host, yol, x))); okul.durum.google = true;
const k = mkdtempSync(join(tmpdir(), "orb-senkron-")), eklenti = join(k, "e"); cpSync(EKLENTI, eklenti, { recursive: true }); const sj = join(eklenti, "senkron.js"); writeFileSync(sj, readFileSync(sj, "utf8").replace(/GOOGLE_KIMLIK = "[^"]*"/, 'GOOGLE_KIMLIK = "uydurma"'));
const [b, T] = await Promise.all([ac({ okul, eklenti }), telefon(kapali, g)]), B = (e) => b.js(e), P = T.J, sakinB = () => b.olsun("!yenileniyor && !okunuyor.size && !kuruluyor && !esitleniyor", 20000), bagla = (t) => t.js("await EYLEMLER['google-bagla'](); 1"), bildirim = (t) => t.js("document.getElementById('bildirim').innerText");
const dosya = (ad) => { const d = [...g.dosyalar.values()].filter((x) => x.name.endsWith(`|${ad}`)); return d.map((x) => JSON.parse(gunzipSync(Buffer.from(x.govde, "latin1")))); }, esitle = async (t) => { await t.olsun("!esitleniyor", 15000); await t.js("await esitle(); 1"); };
try {
  const ana = b.oturum(); await b.sekmeAc(); await b.cdp("Page.navigate", { url: "https://learn.ieu.edu.tr/student" }); await bekle(300); await b.cdp("Page.close"); await b.sekmeSec(ana);
  await b.git(okul.adres); await sakinB(); await b.tik("#ilk-okuma"); await b.olsun("kurulu", 25000); await sakinB();
  await B("degistir((d) => { d.sinir[DERSLER[0].id] = 9; d.biten.push('b1'); }); 1"); esit("bağlanmadan Google'a hiç istek gitmez", [g.istekler.length, g.jetonlar], [0, 0]);
  await b.yol("#ayarlar"); de("Ayarlar'da ne yazılacağı söylenir", (await B("kok.innerText")).includes(await B("SENKRON_SOZU")) && await B(`document.querySelector(".soz").getBoundingClientRect().bottom <= document.getElementById("google-bagla").getBoundingClientRect().top`)); await b.foto("senkron-ayar", true);
  await bagla(b); de("bilgisayar bağlanır", /Bağlandı ve eşitlendi/.test(await bildirim(b)), await bildirim(b)); await sakinB(); await esitle(b);
  esit("kayıtlar, notlar ve mailler Drive'da", [dosya("kendi")[0]?.kayit.biten, dosya("webmail").length, dosya("ieulearn").length, dosya("ieulearn")[0]?.cihaz], [["b1"], 1, 1, "bilgisayar"]);
  de("oturum ve kilit Drive'a gitmez", ![...g.dosyalar.values()].some((d) => /kilit|donus|bekleyen/.test(d.name)) && !/PHPSESSID/.test(JSON.stringify(["ieulearn", "webmail"].map(dosya))));

  // Telefon hiçbir sisteme girmeden bilgisayarın okuduklarını görür
  await T.git(); await T.sakin(); de("telefonun kurulumunda da sorulur", /başka bir cihazında kurulu mu/.test(await P("kok.innerText"))); await bagla(T.t); await T.sakin(); await T.t.olsun("!esitleniyor", 10000);
  esit("telefon girişsiz dolar", await P("[kurulu, location.hash, DERSLER.length > 2, MAILLER.length > 2, durum.sinir[DERSLER[0].id], durum.biten]"), [true, "#bugun", true, true, 9, ["b1"]]);
  esit("dersler iki cihazda aynı", await P("JSON.stringify(DERSLER)"), await B("JSON.stringify(DERSLER)")); esit("telefon başkasının okuduğunu geri yazmaz", dosya("ieulearn").length, 1);
  await T.t.yol("#ayarlar"); de("hangi cihazın okuduğu yazar", /bilgisayardan/.test(await P("kok.innerText")) && /Giriş gerekli/.test(await P("kok.innerText")), await P("kok.innerText")); await T.t.foto("senkron-telefon", true);

  // İki yönde değişiklik ve silme
  await P("degistir((d) => { d.biten = []; d.yildiz = ['t1']; }); 1"); await B("degistir((d) => { d.biten.push('b2'); }); 1"); await esitle(T.t); await esitle(b); await esitle(T.t); const son = `[durum.biten, durum.yildiz, durum.sinir[DERSLER[0].id]]`;
  esit("ikisi de aynı yere varır, silinen geri gelmez", [await B(son), await P(son)], [[["b2"], ["t1"], 9], [["b2"], ["t1"], 9]]);
  await esitle(b); g.istekler.length = 0; await esitle(b); await esitle(T.t); esit("değişiklik yoksa yalnızca liste sorulur", g.istekler, ["GET /drive/v3/files", "GET /drive/v3/files"]);
  await P("degistir((d) => { d.sinir[DERSLER[0].id] = 7; }); 1"); await bekle(200); de("yazınca kendiliğinden gönderir", await T.t.olsun("!senkronSaati && !esitleniyor", 9000) && dosya("kendi").some((x) => x.cihaz === "telefon" && Object.values(x.kayit.sinir)[0] === 7));

  // Kapanıp açılınca bağlı kalır, izin gidince söyler ve veriler durur
  await T.git(); await T.sakin(); esit("telefon yeniden açılınca bağlı", await P("[senkron.acik, senkron.hesap, DERSLER.length > 2]"), [true, "ogrenci@example.com", true]);
  { // Öteki cihaz başka sürümdeyse kaydını bu sürüm açamayabilir. Telefon okula girmemiş: gelen alınsa yerine yenisini okuyamazdı
    const hal = async () => [await P("DERSLER.length"), await P("sistem.ieulearn.son"), await P("sistem.ieulearn.hal"), await P(`await chrome.storage.local.get("okul:ieulearn").then((x) => Object.values(x["okul:ieulearn"].veri.okunan)[0].dersler?.length)`)], once = await hal();
    const d = [...g.dosyalar.values()].find((x) => x.name.endsWith("|ieulearn")), x = JSON.parse(gunzipSync(Buffer.from(d.govde, "latin1"))); for (const v of Object.values(x.veri.okunan)) v.dersler = null;
    d.govde = gzipSync(JSON.stringify({ ...x, son: new Date().toISOString() })).toString("latin1"); d.modifiedTime = new Date(Date.now() + 6e4).toISOString(); await esitle(T.t); esit("öteki cihazın açılamayan kaydı alınmaz, buradaki durur", [once[0] > 2, await hal()], [true, once]); }
  g.izin = false; await B("jeton = null; 1"); await esitle(b); const oncekiJeton = g.jetonlar; await esitle(b); await esitle(b); await b.yol("#ayarlar"); esit("izin gidince söyler, durmadan denemez, veriler durur", [/Yeniden bağla/.test(await B("kok.innerText")), g.jetonlar - oncekiJeton, await B("DERSLER.length > 2")], [true, 0, true]);
  g.izin = true; await bagla(b); await sakinB(); esit("yeniden bağlanınca sürer", [await B("senkron.hal"), await B("durum.sinir[DERSLER[0].id]")], ["guncel", 7]);
  await b.yol("#ayarlar"); for (const w of [320, 390, 1440]) { const l = []; await b.boyut(w, 900); for (const [hal, sor] of [["guncel", false], ["guncel", true], ["ulasilamadi", false], ["giris", false]]) { await B(`senkron.hal = "${hal}"; ayirSoruluyor = ${sor}; ciz(); 1`); l.push(...JSON.parse(await B(DENETIM))[0]); } esit(`${w}: bağlı kart her halinde düzgün`, l, []); } await B("senkron.hal = 'guncel'; ciz(); 1");
  const cihazlar = () => new Set([...g.dosyalar.values()].map((d) => d.name.split("|")[0])).size, once = cihazlar(); const odak = () => B("document.activeElement.id");
  await b.tik("#google-ayir-sor"); esit("kesmeden önce sorar, odak Vazgeç'te", [/Emin misin\?/.test(await B("kok.innerText")), await odak(), await B("senkron.acik")], [true, "google-ayir-vazgec", true]);
  await b.tik("#google-ayir-vazgec"); esit("vazgeçince bağlı kalır", [await odak(), await B("!!document.getElementById('google-ayir')"), await B("senkron.acik"), cihazlar()], ["google-ayir-sor", false, true, once]);
  await b.tik("#google-ayir-sor"); await b.yol("#bugun"); await b.yol("#ayarlar"); esit("sayfadan çıkınca soru kapanır", await B("!!document.getElementById('google-ayir')"), false);
  await b.tik("#google-ayir-sor"); await b.tik("#google-ayir"); await b.olsun("/^Bağlantı kesildi/.test(document.getElementById('bildirim').innerText)", 15000); esit("kesince odak bağlama satırında", await odak(), "google-bagla"); esit("bağlantı kesilince yalnızca kendi kopyası silinir", [once, cihazlar(), dosya("kendi").map((x) => x.cihaz), await B("[senkron.acik, DERSLER.length > 2]")], [2, 1, ["telefon"], [false, true]]);
  esit("betik hatası yok", b.hatalar().filter((x) => !/40[14]|401/.test(x)), []);
} catch (h) { de("test yarıda kaldı", false, h.stack); } finally { await Promise.all([b.kapat(), T.t.kapat()]); okul.kapat(); rmSync(k, { recursive: true }); }
