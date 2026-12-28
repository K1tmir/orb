// Okulun gerçek sitelerine giriş yapmadan bakar: herkese açık sayfalar hâlâ okunuyor mu, oturum yokken "giriş gerekli" deniyor mu. Site değişmiş mi diye arada bir çalıştırılır, on kadar istek gider. node test/canli.mjs
import { ac, de, esit } from "./surucu.mjs"; import { sahteOkul } from "./sahte.mjs";
const okul = await sahteOkul(null, true), t = await ac({ okul, programlar: null });
try {
  await t.git(okul.adres); await t.olsun("sonYoklama && !yenileniyor && !okunuyor.size", 45000);
  esit("oturum yokken dördü de giriş ister", await t.js("[...kok.querySelectorAll('.kurulum strong')].map((e) => e.textContent)"), Array(4).fill("Giriş bekleniyor"));
  esit("neden", await t.js("await Promise.all([panelOku, () => kutuOku('kutu'), panoptoGirisi, sinavOku].map((f) => f().then(() => 'açık', (e) => e.hal ?? String(e))))"), ["giris", "giris", "giris", "giris"]);
  const takvim = await t.js("await (async () => { const { veri } = await takvimOku(); return Object.entries(veri).map(([ad, l]) => [ad, ...l.map((d) => [d.donem, d.satirlar.length, d.satirlar.filter((x) => x[2]).length, donemTarihleri(d)])]); })()");
  de("akademik takvim: dört takvim, satırların çoğu tarihli", takvim.length === 4 && takvim.every(([, ...l]) => l.length > 1 && l.every(([, n, tarihli]) => tarihli > n / 2)), takvim); console.log("  ", JSON.stringify(takvim));
  const ects = await t.js("await (async () => { const x = await ectsOku({}, ['CE 221', 'ECON 202']); return [x.hal, x.eksik, Object.entries(x.veri).map(([kod, d]) => [kod, d.konular?.filter(Boolean).length, d.kredi, d.akts, d.onkosul?.length ?? null, d.kaynaklar?.length ?? null])]; })()");
  de("AKTS kataloğu: iki dersin konuları, kredisi", ects[0] === "guncel" && ects[2].length === 2 && ects[2].every(([, konu, kredi, akts]) => konu > 9 && kredi > 0 && akts > 0), ects); console.log("  ", JSON.stringify(ects));
  const kulup = await t.js("await (async () => { const { veri: v } = await kulupOku(); return [v.kulupler.length, v.etkinlikler.length, v.etkinlikler.filter((e) => !(e.ad && e.bas && e.bit >= e.bas && v.kulupler.includes(e.kulup))).length]; })()");
  de("kulüpler: liste ve etkinlikler", kulup[0] > 60 && kulup[2] === 0, kulup); console.log("  ", JSON.stringify(kulup));
  const afis = await t.js("await (async () => { const e = ETKINLIKLER ?? (await kulupOku()).veri.etkinlikler, a = e.find((x) => x.afis); return a ? (await iste('afis', { yol: a.afis })).resim : ''; })()"); de("etkinlik afişi", afis === "" || afis.startsWith("data:image/jpeg"), afis?.slice(0, 40)); console.log("  ", afis?.length);
  de("yalnızca okulun adresleri", okul.istekler.every((i) => /(ieu|izmirekonomi)\.edu\.tr$/.test(i.host))); console.log("  ", [...new Set(okul.istekler.map((i) => i.host))].join(", "));
} finally { await t.kapat(); okul.kapat(); }
