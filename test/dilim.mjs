// Okulun saatleri bilgisayarın saat diliminden bağımsız mı: bütün sayfalar İstanbul'da ve başka bir dilimde aynı an için birebir aynı yazmalı. node test/dilim.mjs America/New_York
import { ac, bekle, de, esit } from "./surucu.mjs"; import { sahteOkul } from "./sahte.mjs"; import { gun, uydurmaCevap, uydurmaOkul } from "./uydurma.mjs";
const DILIM = process.argv[2] ?? "America/New_York", o = uydurmaOkul(), giris = { learn: true, webmail: true, panopto: true, obs: true }, okul = await sahteOkul(uydurmaCevap(o, giris, new Set())), AN = Date.now();
o.olaylar.push({ type: "exam", etiket: "Test", ad: "Quiz 3", an: gun(2, "00:30"), ders: "9101", href: "/student/courses/9101#exams/view/61" }); o.odevler[0].son = gun(1, "02:15"); // gece yarısına yakın saatler gün kaymasını gösterir
const t = await ac({ okul }), J = (e) => t.js(e), sakin = () => t.olsun("!yenileniyor && !okunuyor.size && !kuruluyor", 15000), ana = t.oturum(), OBS = "https://obs.izmirekonomi.edu.tr/oibs/std/";
// Aynı an için: hesapların saati ve okuma anları sabitlenir, okuyucular yeniden okur.
const dilimde = async (d) => {
  await t.cdp("Emulation.setTimezoneOverride", { timezoneId: d }); await t.git(okul.adres); await sakin(); await J(`Date.now = () => ${AN}; for (const x of Object.values(sistem)) x.deneme = ""; await yenile(true); for (const x of Object.values(sistem)) if (x.son) x.son = new Date(${AN}).toISOString(); if (okul.takvim) okul.takvim.son = new Date(${AN}).toISOString(); listeleriKur(); ciz(); 1`); await sakin();
  return J("[new Date().getTimezoneOffset(), isoAn(SIMDI)]");
};
try {
  await t.git(okul.adres); await sakin(); await t.sekmeAc(); await t.cdp("Page.navigate", { url: "https://learn.ieu.edu.tr/student" }); await bekle(300);
  await t.sekmeAc(); await t.cdp("Page.navigate", { url: `${OBS}index.aspx?curOp=0`, referrer: `${OBS}login.aspx` }); await bekle(300);
  await t.sekmeSec(ana); await bekle(50); await sakin(); await J("document.getElementById('ilk-okuma').click(); 1"); await t.olsun("kurulu", 15000); await sakin();
  const evde = await dilimde("Europe/Istanbul"), sira = ["#bugun", "#mesajlar/hepsi", "#ai", "#dersler", "#ayarlar"], yazan = new Map(sira.map((y) => [y, ""]));
  const bak = async (y) => { await J(`location.hash = ${JSON.stringify(y)}; await new Promise((r) => setTimeout(r, 15)); for (const e of kok.querySelectorAll("details")) e.open = true; 1`); await t.olsun(`!document.getElementById("mz-bekle")`, 5000); return JSON.parse(await J(`JSON.stringify([kok.textContent + [...kok.querySelectorAll("time")].map((e) => e.dateTime) + [...kok.querySelectorAll("textarea")].map((e) => e.value), [...kok.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href")).filter((h) => h !== "#dis" && h !== "#baslik")])`)); };
  while (sira.length) for (const h of (await bak(sira.shift()))[1]) if (!yazan.has(h)) { yazan.set(h, ""); sira.push(h); }
  for (const y of yazan.keys()) yazan.set(y, (await bak(y))[0]); // ikinci gezide açılan mesajlar artık okunmuş
  const uzakta = await dilimde(DILIM); de(`${DILIM} gerçekten başka dilim`, evde[0] === -180 && uzakta[0] !== -180, [evde, uzakta]); esit("okulda aynı saat", uzakta[1], evde[1]);
  const fark = []; for (const [y, m] of yazan) { const [n] = await bak(y); if (n !== m) { let i = 0; while (n[i] === m[i]) i++; fark.push(`${y}: "${m.slice(Math.max(0, i - 40), i + 40)}" → "${n.slice(Math.max(0, i - 40), i + 40)}"`); } }
  esit(`${yazan.size} sayfa iki dilimde aynı`, [fark.length, ...fark.slice(0, 12)], [0]); esit("konsolda hata yok", t.hatalar().filter((x) => !/Failed to load resource/.test(x)), []);
} finally { await t.kapat(); okul.kapat(); }
