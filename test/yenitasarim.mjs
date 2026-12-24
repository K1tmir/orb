// Okulun sitesi değişirse: her sayfada her sınıf, öznitelik ve kimlik sırayla başka bir ad alır. Bir bilgi kaybolduysa okuyucu ya null dönmeli ya da okunamadi yazmalı, "boş" dememeli. node test/yenitasarim.mjs
import { ac, de, esit } from "./surucu.mjs"; import { obsSayfasi, sayfa, uydurmaOkul } from "./uydurma.mjs";
const t = await ac(), o = uydurmaOkul(); o.numaralar.push({ no: "20260000025", program: "Fen Edebiyat Fakültesi · Matematik" });
await t.betik("temel.js", "oku-ortak.js", "oku-akademik.js", "oku-ieulearn.js", "oku-obs.js", "oku-ects.js");
// Sitede de olmayabilen alanlar: yokluğu bir şey söylemez, kaybolduğu anlaşılamaz. Adresi kaybolan dosya ders sayfasına gider, anahtarsız numara geçişi zaten "okunamadı" verir.
const OLMAYABILIR = new Set("adres akts anahtar elle govde grupca indir klasor kredi mail odev okunmamis onkosul ozet program tam tarih verildi".split(" "));
// Klasörü tanınmayan dosya bölümünün altında görünür, iki kitap tek satırda birleşebilir: kaybolmadıkları için toplu karşılaştırılırlar.
const icerik = (ie) => [`icerik ${ie}`, "(b) => { const l = okuIeulearn.icerik(b); return l && { bolumler: [...new Set(l.map((g) => g.bolum))], dosyalar: l.flatMap((g) => g.dosyalar), metin: l.flatMap((g) => g.aciklama), okunamadi: l.some((g) => g.okunamadi) }; }", sayfa.icerik(o, ie)];
const learn = (ad, ...ek) => [[ad, ...ek].join(" "), `okuIeulearn.${ad}`, sayfa[ad](o, ...ek)], sayfalar = [learn("panel"), ["egitmenler", "okuIeulearn.egitmenler", sayfa.ders(o, "9102")], icerik("9101"), icerik("9102"), learn("odevler"), learn("odev", "8001"), learn("odev", "8003"), learn("testler"), learn("zil"), learn("duyurular", "9101"), learn("notlar", "9101"), learn("iletiler"), learn("ileti", "3001"),
  ["takvim", "okuAkademik", sayfa.takvim(o)], ...["notlar", "sinavlar", "devamsizlik", "haftalik", "mufredat", "transkript", "ortalama"].map((ad) => [`obs ${ad}`, `okuObs.${ad}`, obsSayfasi(o, ad)]), ...[["CE 221", "yeni"], ["MATH 240", "eski"], ["HIST 105", "eski"]].map(([kod, tur]) => [`katalog ${kod}`, "(b) => { const x = okuEcts(b); return x && { ...x, onerilen: x.onerilen?.join() }; }", sayfa.izlence(o.katalog[kod][tur], tur === "yeni")])];
await t.js(`globalThis.yeniTasarim = (html, okuyucu) => {
  const ac = () => new DOMParser().parseFromString(html, "text/html"), oku = (b) => { try { return okuyucu(b) ?? null; } catch { return null; } }, asil = oku(ac()), l = [...ac().querySelectorAll("*")], J = JSON.stringify;
  const kayip = (a, b, ad) => Array.isArray(a) ? (!Array.isArray(b) || b.length < a.length ? [ad] : a.flatMap((x, i) => kayip(x, b[i], ad))) : a && typeof a === "object" ? (b ? Object.keys(a).flatMap((k) => kayip(a[k], b[k], k)) : [ad]) : (a || a === 0) && b !== 0 && !b ? [ad] : [];
  const dene = (ad, f) => { const b = ac(); f(b); const s = oku(b); return s === null || J(s).includes('"okunamadi":true') ? [ad, null] : [ad, [...new Set(kayip(asil, s, "liste"))]]; };
  const sinif = new Set(l.flatMap((e) => [...e.classList])), oznitelik = new Set(l.flatMap((e) => e.getAttributeNames()).filter((a) => a !== "class")), kimlik = new Set(l.map((e) => e.id).filter(Boolean));
  return J([asil !== null && !J(asil).includes('"okunamadi":true'), [...[...sinif].map((c) => dene("." + c, (b) => { for (const e of b.querySelectorAll("." + CSS.escape(c))) e.classList.replace(c, "yeni"); })),
    ...[...oznitelik].map((a) => dene("[" + a + "]", (b) => { for (const e of b.querySelectorAll("[" + CSS.escape(a) + "]")) { e.setAttribute("yeni-" + a, e.getAttribute(a)); e.removeAttribute(a); } })), ...[...kimlik].map((k) => dene("#" + k, (b) => { b.getElementById(k).id = "yeni"; }))]]);
}; 1`);
let deneme = 0, soylenen = 0;
for (const [ad, okuyucu, html] of sayfalar) {
  const [okundu, l] = JSON.parse(await t.js(`yeniTasarim(${JSON.stringify(html)}, ${okuyucu})`)); deneme += l.length; soylenen += l.filter(([, k]) => !k).length;
  esit(`${ad}: kaybolan söylenir`, [okundu, l.map(([ne, k]) => [ne, (k ?? []).filter((x) => !OLMAYABILIR.has(x)).join()]).filter(([, k]) => k)], [true, []]);
}
de(`${deneme} değişiklik, ${soylenen} kez “okunamadı”`, soylenen > 60); await t.kapat();
