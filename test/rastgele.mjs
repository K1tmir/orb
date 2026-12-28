// Uydurma okuldan okunan veri rastgele değiştirilir (yalnızca okuyucuların verebileceği biçimlerde), saat kaydırılır, bütün sayfalar çizilir ve düğmelere basılır.
// Aranan: hata, ekrana sızan "undefined" ya da "NaN", çift kimlik, etikete dönüşen yazı, boş çıkan sayfa, okuldan gelip hiçbir sayfada görünmeyen şey. Aynı tohum hep aynı sırayı verir, bir seferi bir dakikayı geçmez. node test/rastgele.mjs [tohum] [kaç]
import { ac, bekle, de, esit } from "./surucu.mjs"; import { sahteOkul } from "./sahte.mjs"; import { dersSaatleri as S, finalDuyurusu, finalSatiri, gun, uydurmaCevap, uydurmaOkul, uydurmaProgramlar } from "./uydurma.mjs";
const [tohum = 1, kac = 10] = process.argv.slice(2).map(Number), o = uydurmaOkul(), giris = { learn: true, webmail: true, panopto: true, obs: true }, okul = await sahteOkul(uydurmaCevap(o, giris, new Set())), OBS = "https://obs.izmirekonomi.edu.tr/oibs/std/";
o.numaralar.push({ no: "20260000025", program: "Fen Edebiyat Fakültesi · Matematik" }); o.dersler.push({ ie: "9201", no: "20260000025", baslik: `${o.donem} MATH 310 Soyut Cebir 1`, okunmamis: 0, egitmenler: [{ ad: "Lale Kuyucu", mail: "lale.kuyucu@example.edu" }], bolumler: [], duyurular: [], notlar: [] });
o.olaylar.push({ type: "exam", etiket: "Test", ad: "Quiz 3", an: gun(2, "10:00"), ders: "9101", href: "/student/courses/9101#exams/view/61" }, { type: "zoom", etiket: "Zoom", ad: "Soru çözümü", an: gun(1, "14:00"), ders: "9102", href: "/student/courses/9102#zoom" }, { type: "exam", etiket: "Test", ad: "Final Exam", an: gun(21, "10:00"), ders: "9101", href: "/student/courses/9101#exams/view/62" }); o.zil.push({ id: "9900", ad: "Not girildi: Ara sınav", zaman: "3 saat önce", ozet: "Notunuz yayında.", href: "/student/courses/9101#mygrades" });
o.obs.duyurular.unshift(finalDuyurusu([["CE 221", 20, "13:30", "15:30"], ["MATH 240", 23, "18:15", "20:15"], ["HIST 105", 22, "11:00", "12:00"], ["MATH 310", 24, "09:00", "11:00"]].map(([kod, n, bas, bit]) => finalSatiri(kod, `Uydurma ${kod}`, gun(n, bas), bit))));

// Eklentinin kendi dünyasında çalışır. Dönen: sorunların listesi.
const DENE = String(async (tohum) => {
  let s = tohum * 2654435761 >>> 0; const r = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }, sec = (l) => l[Math.floor(r() * l.length)], olur = (p) => r() < p;
  const T = window.__temel ??= { okul: structuredClone(okul), gorulme: structuredClone(gorulme), sistem: structuredClone(sistem) }, sorunlar = new Set(), yapilan = []; let cizilen = 0, basilan = 0, yazilan = "";
  const tur = (yol) => yol.map((k) => (/\d/.test(k) ? "*" : k)).join("."), gez = (x, f, yol = []) => { if (x && typeof x === "object") for (const k of Object.keys(x)) { f(x, k, [...yol, k]); gez(x[k], f, [...yol, k]); } };
  const degerler = window.__degerler ??= (() => { const m = {}; gez(T.okul, (x, k, y) => { (m[tur(y)] ??= []).push(x[k]); }); return m; })();
  // Okuyucuların boş ya da null verebildiği alanlar ve hiç okunamamış olabilen bölümler
  const BOS = { null: /(son|mail|adres|indir|verildi|tam|puan|odev|ders|harf|ort|oran|yer|tarih|alinan|saat|genel|klasor|kredi|akts|kitap)$/, "": /(ozet|sube|kimden|yer|durum|hoca)$/ }, OLMAZ = /(iletiler|duyurular\.\*|bildirimler|liste|olaylar\.\*|kayitlar)\.\*\.tarih$|takvim|haftalik|dersler\.\*\.(ad|kod|akts|kredi)$|transkript|^webmail.*(boyut|adres)/;
  const BOLUM = /^(ieulearn\.okunan\.\*\.(odevler|testler|iletiler|bildirimler|(icerik|duyurular|notlar|egitmenler|ayrinti|olaylar|iletiMetni)\.\*)|obs\.okunan\.\*\.\w+|webmail\.govde\.\*|ects\.\*)$/, YAZI = /(^|\.)(ad|baslik|konu|ozet|metin\.\*|bolum|klasor|oge|kimden|aciklama\.\*|yazi)$/;
  const ZOR = ["<img src=x class=sizdi>", "&lt;b&gt; & \"tırnak\" 'tek'", "x".repeat(300), "Ders ".repeat(60), "😀", "a|b]\n[c](http://x)", "Ödev 4", "constructor", "__proto__", "Final", "0"];
  okul = structuredClone(T.okul); gorulme = structuredClone(T.gorulme); sistem = structuredClone(T.sistem); aramalar.clear(); durum = { ...yeniDurum(), ...(olur(0.7) && window.__durum && structuredClone(window.__durum)) };
  const kayma = olur(0.6) ? 0 : Math.round((r() - 0.5) * 500) * 864e5 + Math.round(r() * 864e5); saatKaynagi = () => new Date(Date.now() + kayma); SIMDI = saatKaynagi(); // önceki okulun gününde kalmasın
  for (let i = 0, n = 1 + Math.floor(r() * 25); i < n; i++) {
    const yerler = []; gez(okul, (x, k, y) => yerler.push([x, k, tur(y)])); const bolumler = yerler.filter(([, , t]) => BOLUM.test(t)), [x, k, t] = sec(olur(0.35) && bolumler.length ? bolumler : yerler), v = x[k], z = r();
    if (/^takvim\.veri\..*\.satirlar\.\*(\.\*)?$|\.(haftalik|bloklar)\..*\.(gun|bas|bit|saat)$|mufredat\.dersler\.\*\.(alinan\.\*\.)?kod$/.test(t)) continue; // sabit satırların içi, ders saatleri ve müfredatın ders kodları bir bütün
    let y; if (BOLUM.test(t) && z < 0.5) y = olur(0.5) ? null : undefined;
    else if (Array.isArray(v)) { y = v.slice(); if (z < 0.15) y = []; else if (z < 0.6) y.splice(Math.floor(r() * y.length), 1 + Math.floor(r() * 3)); else y.reverse(); }
    else if (typeof v === "string" && /^\d{4}-\d\d-\d\d(T|$)/.test(v) && !/donem/.test(t) && z < 0.5) { const d = new Date(v.length === 10 ? `${v}T00:00` : v); d.setTime(+d + sec([-200, -30, -7, -1, 1, 7, 30, 200]) * 864e5 + (v.length > 10 ? Math.round(r() * 1440) * 6e4 : 0)); y = v.endsWith("Z") ? d.toISOString() : v.length === 10 ? isoGun(d) : isoAn(d); }
    else if (typeof v === "string" && YAZI.test(t) && !OLMAZ.test(t) && z < 0.7) y = sec(ZOR);
    else if (typeof v === "number" && /\.(puan|tam|ort|oran|akts|kredi|genel|saat|sure|ilerleme|konum|boyut)$/.test(t) && z < 0.25) y = sec([0, 0.01, 1, 33.3333, 100, 12345]);
    else if (v === null || typeof v !== "object") { const bos = Object.entries(BOS).find(([, re]) => re.test(t))?.[0]; y = bos !== undefined && !OLMAZ.test(t) && z < 0.8 ? (bos === "null" ? null : "") : sec(degerler[t] ?? [v]); if (y && typeof y === "object") continue; }
    else if (/\.(duyurular|icerik)\.\*\.\*$|\.ayrinti\.\*$/.test(t)) { y = { ...v, okunamadi: true }; delete y.metin; } // bir parçası okunamamış kart
    else continue;
    if (/(^|\.)(id|ie|no|asil|rid|DeliveryID|son|gunluk)$/.test(t) && !/odevler\.\*\.son$/.test(t)) continue; // kimlikler tekil, okuma anları tutarlı kalsın
    if (y === undefined) delete x[k]; else x[k] = y; yapilan.push(`${t} = ${JSON.stringify(y)?.slice(0, 60)}`);
  }
  if (olur(0.1)) { for (const v of Object.values(okul.ieulearn?.okunan ?? {})) v.dersler = []; if (olur(0.7)) for (const v of Object.values(okul.obs?.okunan ?? {})) if (v.notlar) v.notlar.liste = []; yapilan.push("derssiz"); } // dönem arası
  for (const id of Object.keys(sistem)) { if (olur(0.15)) sistem[id].hal = sec(["okunamadi", "ulasilamadi", "giris", "izin", "kapali", "dolu", "dil"]); if (olur(0.04)) { delete sistem[id].son; delete okul[id]; } }
  const dene = (ad, f) => { try { return f(); } catch (h) { sorunlar.add(`${ad}: ${h.name}: ${h.message} @ ${(h.stack ?? "").split("\n").slice(1, 4).map((x) => x.trim().replace(/\(?chrome-extension:\/\/\w+\//, "").replace(/^at /, "")).join(" < ")}`); return null; } };
  const bak = (ad) => {
    cizilen++;
    const m = kok.innerHTML, k = [...kok.querySelectorAll("[id]")].map((e) => e.id), c = k.find((x, i) => k.indexOf(x) !== i), kotu = m.match(/.{0,50}(?:undefined|\bNaN\b|\[object|Invalid Date|Infinity|>(?:null|true|false)<).{0,40}/)?.[0];
    if (kotu) sorunlar.add(`${ad}: sızan değer: ${kotu}`); if (c) sorunlar.add(`${ad}: çift kimlik ${c}`); if (kok.querySelector(".sizdi")) sorunlar.add(`${ad}: yazı etikete dönüştü`); if (kok.querySelectorAll("h1").length !== 1 || kok.textContent.trim().length < 40) sorunlar.add(`${ad}: sayfa boş`); if (kok.querySelector("main.ilk")) sorunlar.add(`${ad}: sayfa açılamadı`);
  };
  // Okuldan gelen her şeyin adı bir sayfada ve düz metinde geçmeli. Bilerek gösterilmeyenler dışında: görünenin mail kopyası, 30 günden eski mail, bitmiş dersin ödevi, bırakılan ders, sınavıyla birleşen test, müfredatı okunamayan transkript.
  const kaybolan = () => {
    Object.assign(suzgec, { ders: "", tur: "", bas: "", son: "" }); notAcik = notGrup = notOge = null; // önceki okulda basılan düğmelerden süzgeç ya da açık düzenleme kalmasın
    const tek = (x) => String(x).replace(/\s+/g, " ").trim(), cek = (y) => { const d = new DOMParser().parseFromString(icerigiKur(y).govde.s, "text/html"); return [tek(d.body.textContent), [...d.querySelectorAll('a[href^="#"]')].map((a) => decodeURIComponent(a.getAttribute("href").slice(1)))]; };
    const sira = ["bugun", "mesajlar/hepsi", "mesajlar/biten", "takvim", "devamsizlik", "notlar", "notlar/transkript", "notlar/transkript/cap", "notlar/mufredat", "notlar/mufredat/cap", "dersler"], gor = new Set(sira); let yazi = ""; for (let y; (y = sira.shift());) { const [m, l] = cek(y); yazi += `${m}\n`; for (const h of l) if (gor.size < 160 && !gor.has(h) && /^(ders|takvim\/ay)\//.test(h)) { gor.add(h); sira.push(h); } }
    const l = {}, bak = (tur, id, ad) => (l[`${tur} ${id}`] ??= []).push(ad), kod = (t) => (t ? donemKodu(t, []) : null); // iki numarada da olanın adlarından biri yeter
    if (okunmus("ieulearn")) for (const v of Object.values(okul.ieulearn.okunan)) {
      const odevi = (id) => v.odevler?.some((o) => o.id === id);
      for (const { ie, ad } of v.dersler) { bak("ders", ie, ad); for (const x of v.duyurular[ie] ?? []) bak("duyuru", x.id, x.baslik); for (const f of (v.icerik[ie] ?? []).flatMap((b) => b.dosyalar)) if (!odevi(f.odev)) bak("dosya", f.id, f.ad); for (const [i, n] of (v.notlar[ie] ?? []).entries()) if (!odevi(n.odev)) for (const y of [n.oge.split(":")[0], NOTLAR_LEARN.find((y) => y.oge === n.oge && dersBul(y.ders)?.ie === ie)?.sinav]) if (y) bak("not", `${ie}-${i}`, y); }
      for (const o of v.odevler ?? []) if (v.dersler.some((x) => x.baslik === o.ders) || !v.eski.includes(o.ders)) bak("ödev", o.id, o.ad); for (const x of v.iletiler ?? []) bak("mesaj", x.id, x.baslik); for (const x of v.bildirimler ?? []) bak("bildirim", x.id, x.baslik);
      for (const x of olaylari(v) ?? []) if (!SINAVLAR.some((s) => s.baglanti && s.baglanti === (x.adres ?? LEARN_ADRES))) bak("olay", x.id, x.ad);
    }
    if (okunmus("webmail")) for (const m of butunMesajlar()) if (m.tur === "Mail" && !m.kopya && !m.yenisi && !eskiMail(m)) bak("mail", m.id, okul.webmail.liste.find((x) => `mail${x.id}` === m.id)?.konu.replace("[Ogr-tum] ", ""));
    if (okunmus("obs")) for (const [no, v] of Object.entries(okul.obs.okunan)) if (no === "tek" || numaraHalleri(okul).suren.includes(no)) {
      const cekilen = (k) => Object.values(okul.obs.okunan).some((o) => birakti(o.notlar?.liste.find((n) => n.kod === k)) || o.transkript?.liste?.some((a) => a.kod === k && a.harf === "W")), simdiki = (x) => (x && AKTIF_DONEM && kod(x.donem) === AKTIF_DONEM ? x.liste.filter((y) => !cekilen(y.kod)) : []);
      for (const n of simdiki(v.notlar)) bak("OBS dersi", n.kod, n.kod); for (const [ad, x] of [["sınav", v.sinavlar], ["program", v.haftalik]]) for (const y of simdiki(x)) if (y.tarih !== null) bak(ad, `${y.kod} ${y.yer}`, y.yer);
      for (const x of v.mufredat?.dersler ?? []) bak("müfredat", `${no} ${x.kod}`, x.alinan?.at(-1)?.kod ?? x.kod); if (v.mufredat) for (const a of v.transkript?.liste ?? []) bak("transkript", a.kod, a.kod);
    }
    const duz = cek("ai")[0]; for (const [ne, adlar] of Object.entries(l)) { const x = adlar.map((a) => tek(a ?? "")); if (x.some((a) => a.length < 4 || ZOR.some((z) => tek(z) === a))) continue; for (const [yer, m] of [["hiçbir sayfada", yazi], ["düz metinde", duz]]) if (!/^(sınav|program) /.test(ne) || m === yazi) if (!x.some((a) => m.includes(a))) sorunlar.add(`kayıp ${ne}: ${yer} yok: ${x[0].slice(0, 60)}`); }
  };
  if (dene("kur", () => { listeleriKur(); return true; })) {
    const kendi = durum; durum = yeniDurum(); dene("kayıp", kaybolan); durum = kendi; // öğrenci bir notu listeden kendisi silmiş olabilir
    const sira = ["bugun", "mesajlar/hepsi", "mesajlar/ara/ödev", "takvim", "takvim/akademik", "takvim/kulupler", "takvim/kulupler/__proto__", "takvim/kulupler/tumu", "takvim/kulupler/tumu/x", "takvim/plan", "takvim/plan/mezuniyet", "takvim/plan/ortak", "takvim/plan/x", "devamsizlik", "notlar", "notlar/transkript", "notlar/transkript/cap", "notlar/mufredat", "notlar/mufredat/cap", "dersler", "ders/yok", "ai", "ayarlar", "ders/__proto__", "ders/constructor", "takvim/constructor", "takvim/ay/2026-13", "takvim/ay/9999-01/x", "takvim/ay/2026-12/__proto__", "devamsizlik/2026-02-30", "devamsizlik/0000-00-00", "notlar/__proto__", "mesajlar/constructor", "mesajlar/hepsi/__proto__", "mesajlar/ara/[(*", "mesajlar/ara/%", "mesajlar/ara/ ", "__proto__", "/", "//"], gor = new Set(sira);
    for (let n = 0; sira.length && n < 90; n++) {
      const y = sira.splice(n < 35 ? 0 : Math.floor(r() * sira.length), 1)[0]; history.replaceState("x", "", `#${encodeURI(y)}`);
      if (dene(y, () => { ciz(); return true; })) bak(y); else continue;
      for (const a of kok.querySelectorAll('a[href^="#"]')) { let h; try { h = decodeURIComponent(a.getAttribute("href").slice(1)); } catch { sorunlar.add(`${y}: bozuk adres ${a.getAttribute("href").slice(0, 60)}`); continue; } if (h && h !== "baslik" && h !== "dis" && !gor.has(h)) { gor.add(h); sira.push(h); } }
      for (const d of kok.querySelectorAll("details")) d.open = true;
      for (let j = 0; j < 3; j++) { // birkaç rastgele düğme
        const l = [...kok.querySelectorAll("[data-eylem]:not(:disabled)")].filter((e) => !/^(yedek|ilk-okuma|yenile$|indir|kopyala|tema)/.test(e.dataset.eylem)); if (!l.length) break; const d = sec(l), ad = d.dataset.eylem; basilan++;
        const once = location.hash; dene(`${y} [${ad} ${JSON.stringify(d.dataset).slice(0, 120)}]`, () => EYLEMLER[ad](d.dataset, d)); if (location.hash !== once) history.replaceState("x", "", once); if (dene(`${y} sonra`, () => { ciz(); return true; })) bak(`${y} [${ad}]`);
      }
      for (const e of [...kok.querySelectorAll("select")].slice(0, 2)) if (olur(0.3) && e.options.length) { e.selectedIndex = Math.floor(r() * e.options.length); dene(`${y} seçim ${e.id}`, () => e.dispatchEvent(new Event("change", { bubbles: true }))); if (dene(`${y} seçimden sonra`, () => { ciz(); return true; })) bak(`${y} [seçim ${e.id}]`); }
      const alanlar = [...kok.querySelectorAll("input:not([type=file]):not(:disabled), select")];
      for (let j = 0; j < 2 && alanlar.length; j++) { const e = sec(alanlar); if (!e.isConnected) continue; yazilan = `${y} [${e.id || e.name}]`; if (e.tagName === "SELECT") e.selectedIndex = Math.floor(r() * e.options.length); else e.value = sec(["", "0", "1", "37.5", "100", "999", "-5", "<b>x"]); for (const o of ["input", "change"]) if (e.isConnected) e.dispatchEvent(new Event(o, { bubbles: true })); if (dene(`${y} yazıdan sonra`, () => { ciz(); return true; })) bak(`${y} [yazı ${e.id}]`); }
      if (dene(`${y} tazele`, () => { tazele(); return true; })) bak(`${y} tazele`);
    }
    if (olur(0.5)) window.__durum = structuredClone(durum);
  }
  return JSON.stringify({ sorunlar: [...sorunlar].slice(0, 12), yapilan, cizilen, basilan, yazilan, kayma: Math.round(kayma / 864e5) });
});
const LISTE = [...S("CE 221", "2", 1, 2, 2), ...S("MATH 240", "1", 3, 5, 3), ...S("MATH 154", "1", 1, 0, 3), ...S("MATH 154", "2", 2, 0, 3), ...S("PSY 102", "1", 1, 2, 2), ...S("SE 116", "1", 0), ...Array.from({ length: 12 }, (_, i) => S("ENG 102", `${i + 1}`, 1 + (i % 7), i % 6, 2)).flat()];
const t = await ac({ okul, programlar: uydurmaProgramlar({ "2026–2027 Güz": LISTE, "2026–2027 Bahar": LISTE }) }), J = (e) => t.js(e), sakin = () => t.olsun("!yenileniyor && !okunuyor.size && !kuruluyor", 15000), ana = t.oturum();
try {
  await t.git(okul.adres); await sakin(); await t.sekmeAc(); const obs = async () => { await t.cdp("Page.navigate", { url: "about:blank" }); await t.cdp("Page.navigate", { url: `${OBS}index.aspx?curOp=0`, referrer: `${OBS}login.aspx` }); await bekle(300); }; const sekme = t.oturum(); await obs();
  await t.sekmeSec(ana); await bekle(50); await sakin(); await J("document.getElementById('ilk-okuma').click(); 1"); await t.olsun("kurulu", 15000); await sakin(); o.obs.acik = "20260000025"; await t.sekmeSec(sekme); await obs(); await t.sekmeSec(ana); await bekle(50); await sakin(); await J("await yenile(true); 1"); await sakin(); await J("await yenile(); 1");
  esit("hepsi okundu", await J("[Object.values(okuma.sistem), Object.keys(okul.obs.okunan).length]"), [["guncel", "guncel", "guncel", "guncel", "giris"], 2]);
  await t.yol("#takvim/plan"); await bekle(50); await sakin(); esit("dönem planının iki kaynağı da var", [(await J(`await gecmisiGetir("2025-2026 Bahar", ["1", "2"])`)).hal, await J("Object.keys(LISTELER[1].dersler).length")], ["guncel", 6]);
  await J(`yenileniyor = true; window.__dene = ${DENE}; 1`); // bundan sonra kendiliğinden okumasın
  const bulunan = new Map(), toplam = [0, 0, 0]; let i = 0; for (const son = Date.now() + 55000; i < kac && Date.now() < son; i++) { const once = t.hatalar().length, x = JSON.parse(await J(`await window.__dene(${tohum * 1000 + i})`)); for (const h of t.hatalar().slice(once)) if (!/Failed to load resource/.test(h)) x.sorunlar.push(`olay: ${String(h).slice(0, 400)}`); toplam[0] += x.yapilan.length; toplam[1] += x.cizilen; toplam[2] += x.basilan; for (const s of x.sorunlar) { const iz = s.replace(/^[^:]*: /, "").slice(0, 160); if (!bulunan.has(iz)) bulunan.set(iz, `[${tohum * 1000 + i}] ${s}\n      kayma ${x.kayma} gün; ${x.yapilan.slice(-8).join("; ").slice(0, 600)}`); } }
  de(`${i} rastgele okul, ${toplam[0]} değişiklik, ${toplam[1]} çizim, ${toplam[2]} düğme`, !bulunan.size, `${bulunan.size} ayrı sorun\n   ${[...bulunan.values()].slice(0, 12).join("\n   ")}`); const h = t.hatalar().filter((x) => !/Failed to load resource/.test(x)); de("konsolda hata yok", !h.length, h.slice(0, 5));
} catch (h) { de("test yarıda kaldı", false, String(h.stack ?? h)); } finally { await t.kapat(); okul.kapat(); }
