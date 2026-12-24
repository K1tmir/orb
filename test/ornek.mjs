// Kurulum sayfasındaki "Örnekle gez": okul hesabı olmadan bütün sayfalar gezilir, okula istek gitmez, hiçbir şey saklanmaz. node test/ornek.mjs
import { ac, bekle, de, DENETIM, esit } from "./surucu.mjs"; import { sahteOkul } from "./sahte.mjs"; import { uydurmaCevap, uydurmaOkul } from "./uydurma.mjs";
const okul = await sahteOkul(uydurmaCevap(uydurmaOkul(), { learn: true, webmail: true, panopto: true, obs: true }, new Set())), t = await ac({ okul }), J = (e) => t.js(e);
const depo = () => J("JSON.stringify(await chrome.storage.local.get(null))"), yazi = () => J("kok.innerText");
try {
  await t.git(okul.adres); await t.olsun("sonYoklama > 0 && !yenileniyor"); const once = await depo(); okul.istekler.length = 0;
  await t.tik("#ornek"); esit("düğme Bugün’ü açar", await J("[location.hash, document.title]"), ["#bugun", "Bugün | Orb"]);
  de("uydurma olduğunu yazar", /Örnek veri\. Kişiler, dersler ve notlar uydurma/.test(await yazi()), await yazi()); de("sayfa dolu", /Ödev 4: Ağaç yapıları/.test(await yazi())); esit("tek uyuşmazlık gösterir", await J("(kok.innerText.match(/^Seç$/gm) ?? []).length"), 1);
  for (const [sema, w] of [["light", 1440], ["dark", 360]]) {
    await t.sema(sema); await t.boyut(w, 900); const sira = ["#bugun"], gorulen = new Set(sira), sorunlar = [];
    while (sira.length) { const y = sira.shift(); await t.yol(y); const [s, l] = JSON.parse(await J(DENETIM)); if (!(await J("!!kok.querySelector('.ornek')"))) s.push("uyarı yok"); if (s.length) sorunlar.push([y, s]); for (const x of l) if (!gorulen.has(x) && gorulen.size < 150) { gorulen.add(x); sira.push(x); } }
    de(`gezilen sayfalar düzgün, ${sema} ${w}`, !sorunlar.length && gorulen.size > 50, sorunlar.slice(0, 3)); console.log("  ", gorulen.size, "sayfa");
  }
  await t.boyut(1440, 900); await t.yol("#ai"); de("düz metin de uydurma der", (await J("duzMetin()")).includes("ÖRNEK VERİ"));
  await t.yol("#ayarlar"); await t.tik("#yenile"); esit("yenileme okumaz, nedenini yazar", await J("document.getElementById('bildirim').innerText"), "Örnekte okul sistemleri okunmaz.");
  await t.yol("#mesajlar/ara/uydurma"); await bekle(300); await J("dakikada(); donunce(); degistir((d) => { d.sinir.ce221 = 3; }); 1");
  await J("await chrome.storage.local.set({ kendi: { ...yeniDurum(), sinir: { baska: 1 }, yazan: 'baska' } }); 1"); await bekle(200); esit("başka sekmenin yazdığı örneğe karışmaz", await J("durum.sinir.ce221"), 3); await J("await chrome.storage.local.remove('kendi'); 1");
  esit("okula istek gitmez", okul.istekler.map((i) => i.host + i.yol), []); esit("hiçbir şey saklanmaz", await depo(), once);
  await t.yol("#bugun"); await t.tik("#ornekten-cik"); await t.olsun("!!document.getElementById('ornek')", 8000); de("çıkınca kurulum sayfası gelir", (await yazi()).startsWith("Orb’u kur"), await yazi()); await t.olsun("!yenileniyor");
  await t.tik("#ilk-okuma"); de("örnekten sonra gerçek okuma çalışır", await t.olsun("kurulu && !ornek && DERSLER.length > 0 && !DERSLER.some((d) => d.id === 'ce221')", 20000), await J("DERSLER.map((d) => d.id)"));
  esit("konsolda hata yok", t.hatalar().filter((x) => !/Failed to load resource/.test(x)), []);
} finally { await t.kapat(); okul.kapat(); }
