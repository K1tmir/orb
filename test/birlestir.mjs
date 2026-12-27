// Kayıtların birleşmesi: senkron.js'in saf kısmı, tarayıcısız. node test/birlestir.mjs
import { readFileSync } from "node:fs"; import { de, esit } from "./surucu.mjs";
const kod = readFileSync(new URL("../eklenti/senkron.js", import.meta.url), "utf8").split("// ---------- Drive ----------")[0];
const cihaz = () => new Function(`const yeniDurum = () => ({ tema: "otomatik", okunan: [], biten: [], yoklama: {}, sinir: {} }), ILK_PLANLAR = [{ id: "p1", ad: "Senaryo 1", kalan: "", ders: {}, tekrar: {} }]; let durum = yeniDurum(), saat = 1000; const Date = { now: () => saat }; ${kod}
  return { yaz(f, an) { if (an) saat = an; const once = yaprak(durum); f(durum); damgala(once); }, eski(f) { f(durum); }, al(x) { durum = birlestir(durum, structuredClone(x)); }, get durum() { return durum; }, iz: () => JSON.stringify([...yaprak(durum)].sort()) };`)();
const esle = (a, b) => { const x = structuredClone(a.durum), y = structuredClone(b.durum); a.al(y); b.al(x); };
{ const a = cihaz(), b = cihaz(); a.yaz((d) => { d.yoklama.ce = { gun: { "2026-12-01T10:20": 1 }, elle: 0 }; }, 10); b.yaz((d) => { d.yildiz = ["x"]; }, 11); esle(a, b); esit("ikisinde ayrı eklenen kalır", [a.durum.yildiz, a.durum.yoklama, a.iz() === b.iz()], [["x"], { ce: { gun: { "2026-12-01T10:20": 1 }, elle: 0 } }, true]);
  a.yaz((d) => { delete d.yoklama.ce.gun["2026-12-01T10:20"]; }, 20); esle(a, b); esle(b, a); esit("silinen geri gelmez", b.durum.yoklama, {}); b.yaz((d) => { d.yoklama.ce = { gun: { "2026-12-01T10:20": 1 }, elle: 0 }; }, 30); esle(a, b); esit("yeniden eklenen gelir", a.durum.yoklama.ce.gun, { "2026-12-01T10:20": 1 }); }
{ const a = cihaz(), b = cihaz(), k = (ad, ek) => ({ ad, gun: "2026-12-28", saat: "", ders: "", ...ek }); a.yaz((d) => { d.tarihler = { t1: k("Sunum") }; }, 10); b.yaz((d) => { d.tarihler = { t2: k("Sunum") }; }, 11); esle(a, b); esit("takvime iki cihazda eklenen ikisi de kalır", [Object.keys(a.durum.tarihler).sort(), a.iz() === b.iz()], [["t1", "t2"], true]);
  a.yaz((d) => { d.tarihler.t1 = k("Sunum", { saat: "14:00" }); }, 20); b.yaz((d) => { delete d.tarihler.t2; }, 21); esle(a, b); esle(b, a); esit("düzenlenen geçer, silinen geri gelmez", [a.durum.tarihler, a.iz() === b.iz()], [{ t1: k("Sunum", { saat: "14:00" }) }, true]);
  b.yaz((d) => { delete d.tarihler.t1; }, 30); esle(a, b); esle(b, a); esit("sonuncusu da silinir", [a.durum.tarihler ?? {}, b.durum.tarihler ?? {}], [{}, {}]); }
{ const a = cihaz(), b = cihaz(); a.yaz((d) => { d.sinir.ce = 9; }, 10); b.yaz((d) => { d.sinir.ce = 5; }, 12); esle(a, b); esit("aynı kayıtta son yazan", [a.durum.sinir, b.durum.sinir], [{ ce: 5 }, { ce: 5 }]); }
{ const a = cihaz(), b = cihaz(); a.eski((d) => { d.tema = "koyu"; d.biten = ["m1"]; d.yoklama.ce = { gun: { g1: 1 }, elle: 3 }; d.planlar = [{ id: "p1", ad: "Benim", kalan: "BA", ders: { x: "AA" }, tekrar: {} }]; });
  b.yaz((d) => { d.yoklama.ce = { gun: { g2: 1 }, elle: 0 }; d.planlar = [{ id: "p1", ad: "Senaryo 1", kalan: "", ders: {}, tekrar: {} }, { id: "p2", ad: "Senaryo 2", kalan: "", ders: {}, tekrar: {} }]; }, 50); esle(a, b);
  esit("senkrondan önceki kayıtları yeni cihazın boşları ezmez", [b.durum.tema, b.durum.biten, b.durum.yoklama.ce, b.durum.planlar.map((p) => p.ad).sort(), a.iz() === b.iz()], ["koyu", ["m1"], { gun: { g2: 1, g1: 1 }, elle: 3 }, ["Benim", "Senaryo 2"], true]); }
{ const a = cihaz(), b = cihaz(); a.yaz((d) => { d.biten = ["m1"]; }, 90); esle(a, b); b.yaz((d) => { d.biten = []; }, 5); esle(a, b); esit("saati geri kalan cihazda silinen de silinir", a.durum.biten, []); }
{ const a = cihaz(), b = cihaz(); a.yaz((d) => { d.defter = { ce: "eski", math: "a" }; }, 10); esle(a, b); b.yaz((d) => { d.defter.ce = "yeni\nsatır"; }, 20); a.yaz((d) => { delete d.defter.math; d.defter.eng = "e"; }, 21); esle(a, b);
  esit("ders defteri ders ders birleşir, son yazan geçer, silinen gelmez", [a.durum.defter, b.durum.defter], Array(2).fill({ ce: "yeni\nsatır", eng: "e" })); }
{ // Orb güncellenince öteki cihazın kaydı bir kez daha okunur (senkron.js, esitle): ikinci kez birleşince ne yazılan ne silinen değişir. İlk değişiklikler damgasız, senkrondan önceki gibi
  const YAZ = [(d, n) => { d.biten = d.biten.includes(`m${n}`) ? d.biten.filter((x) => x !== `m${n}`) : [...d.biten, `m${n}`]; }, (d, n) => { d.sinir[`ce${n}`] = Math.random(); }, (d, n) => { delete d.sinir[`ce${n}`]; }, (d, n) => { (d.donemPlani ??= {})[`2026–2027 Bahar|CE ${n}`] = { sube: `${n}`, saatler: [], an: Math.random() }; }, (d, n) => { delete d.donemPlani?.[`2026–2027 Bahar|CE ${n}`]; }, (d) => { d.tema = d.tema === "koyu" ? "acik" : "koyu"; }];
  const R = (n) => Math.floor(Math.random() * n), hal = (c) => JSON.stringify([c.iz(), Object.entries(c.durum.damga ?? {}).sort()]); let hata = 0;
  for (let tur = 0; tur < 300; tur++) {
    const a = cihaz(), b = cihaz(); let an = 100; const yaz = (c, i) => { const f = YAZ[R(YAZ.length)], n = R(3); if (i < 2) c.eski((d) => f(d, n)); else c.yaz((d) => f(d, n), an += R(3)); };
    for (let i = 0; i < 8; i++) { yaz(a, i); yaz(b, i); } const gelen = structuredClone(b.durum); a.al(gelen); const bir = hal(a); a.al(gelen); if (hal(a) !== bir) hata++;
    for (let i = 2; i < 8; i++) yaz(a, i); const iki = hal(a); a.al(gelen); if (hal(a) !== iki) hata++;
  }
  esit("aynı kayıt ikinci kez gelince hiçbir şey değişmez, arada yazılan ve silinen de durur", hata, 0); }
{ // Rastgele: üç cihaz gelişigüzel yazar ve eşitlenir. Sonunda hepsi aynı ve her işaret en son yazılan gibi olmalı.
  let hata = 0; for (let tur = 0; tur < 300; tur++) { const c = [cihaz(), cihaz(), cihaz()], son = new Map(); let an = 1000; const R = (n) => Math.floor(Math.random() * n);
    for (let i = 0; i < 40; i++) { const x = c[R(3)], k = `m${R(5)}`, var_ = x.durum.biten.includes(k); if (R(4) === 0) { x.al(c[R(3)].durum); continue; } x.yaz((d) => { d.biten = var_ ? d.biten.filter((y) => y !== k) : [...d.biten, k]; }, ++an); son.set(k, !var_); }
    for (let i = 0; i < 2; i++) for (const x of c) for (const y of c) x.al(y.durum); if (new Set(c.map((x) => x.iz())).size !== 1 || [...son].some(([k, v]) => c[0].durum.biten.includes(k) !== v)) hata++; }
  esit("300 rastgele sıra aynı sonuca varır", hata, 0); }
de("bitti", true);
