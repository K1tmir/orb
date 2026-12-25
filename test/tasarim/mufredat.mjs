// Notlar: Müfredat sekmesi ve transkriptte açılıp kapanan dönemler. node mufredat.mjs
import { ac, adres } from "./surucu.mjs"; const t = await ac({ w: 1440, h: 1000 }), J = (e) => t.js(e);
const esit = (ad, v, bek) => { const ok = JSON.stringify(v) === JSON.stringify(bek); if (!ok) process.exitCode = 1; console.log(ok ? "ok " : "HATA", ad, ok ? "" : `${JSON.stringify(v)} ≠ ${JSON.stringify(bek)}`); };
const aciklar = () => J(`[...kok.querySelectorAll(".donem > details[open] :is(h2, h3)")].map((e) => e.id)`), kutuyu = (id, acik) => J(`document.getElementById("${id}").closest("details").open = ${acik}; new Promise((r) => setTimeout(r, 60))`);
const satir = (kod, pr = 0) => J(`[...kok.querySelectorAll('.donem:has([id^="mufredat-${pr}-"]) li')].find((e) => e.querySelector("small").textContent.split(",")[0] === "${kod}")?.textContent`);

// Müfredat
await t.git(adres("#notlar/mufredat"));
esit("yalnızca bu dönem açık, iki programda da", await aciklar(), ["mufredat-0-2", "mufredat-1-2"]);
esit("programlar ve dönemler sırayla, AKTS'leriyle", await J(`[...kok.querySelectorAll("main h2, main h3")].map((e) => e.tagName + " " + e.textContent + (e.nextElementSibling?.matches(".donem-ozet") ? ", " + e.nextElementSibling.textContent : ""))`),
  ["H2 Bilgisayar Mühendisliği", "H3 1. yıl güz, 30 AKTS", "H3 1. yıl bahar, 30 AKTS", "H3 2. yıl güz bu dönem, 30 AKTS", "H3 2. yıl bahar, 30 AKTS", "H3 3. yıl güz, 30 AKTS", "H3 3. yıl bahar, 30 AKTS", "H3 4. yıl güz, 30 AKTS", "H3 4. yıl bahar, 30 AKTS",
    "H2 İktisat, çift ana dal", "H3 1. yıl güz, 20 AKTS", "H3 1. yıl bahar, 20 AKTS", "H3 2. yıl güz bu dönem, 25 AKTS", "H3 2. yıl bahar, 19 AKTS", "H3 3. yıl güz, 18 AKTS", "H3 4. yıl güz, 6 AKTS", "H3 4. yıl bahar, 12 AKTS"]);
esit("her ders bir kez", await J(`[0, 1].map((pr) => [...kok.querySelectorAll('.donem:has([id^="mufredat-' + pr + '-"]) li')].length === MUFREDAT.filter((d) => d.program === pr).length)`), [true, true]);
esit("geçilen, süren, ikisi birden, hiç alınmayan, boş seçmeli", [await satir("SE 116"), await satir("CE 221"), await satir("PHYS 102"), await satir("CE 216"), await satir("ELEC 001"), await satir("MATH 101", 1)],
  ["Programlamaya Giriş IISE 116, geçildiÖnkoşul: SE 1156 AKTS", "Veri Yapıları ve AlgoritmalarCE 221Önkoşul: SE 116 (FD yeter)7 AKTSsürüyor", "Fizik IIPHYS 102, geçildi6 AKTSsürüyor", "Programlamada Temel KonularCE 216Önkoşul: SE 116 (FD yeter)6 AKTS", "Seçmeli Ders IELEC 001Önkoşul: Seçeceğin derse bağlı5 AKTS", "Genel Matematik IMATH 101, ana dalda MATH 153, geçildi6 AKTS"]);
esit("işaret yalnızca geçilende", await J(`[...kok.querySelectorAll(".donem li")].every((e) => !!e.querySelector(".gecti svg") === e.textContent.includes("geçildi")) && kok.querySelectorAll(".gecti svg").length > 0`), true);
esit("not, ortalama ve senaryo yok", await J(`/ortalama|senaryo|\\b(AA|BB|CB|DD)\\b/i.test(document.getElementById("icerik").textContent) || kok.querySelectorAll("main select, main input").length > 0`), false);
await kutuyu("mufredat-0-0", true); await J(`document.getElementById("ac-mufredat-0-0").focus(); ciz(); 1`); esit("yeniden çizilince açık kalır, odak başlıkta", [(await aciklar())[0], await J("document.activeElement.id")], ["mufredat-0-0", "ac-mufredat-0-0"]);
await J(`Object.assign(MUFREDAT.find((d) => d.kod === "ELEC 001"), { kod: "GEET 101", ad: "Uydurma Seçmeli", secmeli: true }); MUFREDAT.push({ program: 0, sira: 1, kod: "XA 101", ad: "Yersiz", akts: null, yersiz: true }); ciz(); 1`);
esit("alınan seçmeli", await satir("GEET 101"), "Uydurma SeçmeliGEET 101, seçmeli5 AKTS"); esit("yeri yazmayan en sonda, AKTS'si uydurulmaz", [await J(`[...kok.querySelectorAll(".donem")].filter((e) => e.querySelector('[id^="mufredat-0-"]')).at(-1).querySelector("h3").textContent`), await satir("XA 101")], ["Müfredatta yeri yazmayanlar", "YersizXA 101"]);
await J(`globalThis.eski = MUFREDAT.splice(0); MUFREDAT.push(...eski.filter((d) => !d.program)); delete OBS_ORTALAMA[1]; ciz(); 1`); esit("çift ana dalı okunmadıysa söyler, ana dal durur", await J(`[/Bu programın müfredatı okunmadı/.test(kok.innerText), !!document.getElementById("mufredat-0-0")]`), [true, true]);
await J("okuma.cap = false; ciz(); 1"); esit("tek programda program adı yok, dönemler h2", await J(`[...kok.querySelectorAll("main :is(h2, h3)")].slice(0, 2).map((e) => e.tagName + e.textContent)`), ["H21. yıl güz", "H21. yıl bahar"]);
await J("MUFREDAT.length = 0; ciz(); 1"); esit("müfredat yoksa söyler", await J(`/Müfredat okunamadı\\.|müfredatı okunmadı/.test(kok.innerText)`), true);
await t.git(adres("#notlar/mufredat"), "ilk"); esit("ilk açılışta hata yok", t.hatalar(), []);

// Transkript
for (const pr of ["transkript", "cap"]) { await t.git(adres(`#notlar/${pr}`)); esit(`yalın: yalnızca bu dönem açık, ${pr}`, await aciklar(), ["donem-2"]); }
await t.git(adres("#notlar/transkript")); esit("kapalı başlıkta dönem, AKTS ve ortalamalar", (await J(`document.getElementById("ac-donem-0").innerText`)).split(/\s*\n\s*/), ["1. yıl güz", "30 AKTS", "dönem ortalaması 3,40", "genel 3,40"]);
esit("alınacak dersler kapalı, AKTS'si görünür", [await J(`document.getElementById("alinacaklar").closest("details").open`), /\d+ AKTS/.test(await J(`document.getElementById("ac-alinacaklar").innerText`))], [false, true]);
await J(`document.getElementById("ac-donem-0").focus(); 1`); await t.tus("Enter"); esit("klavyeyle açılır", await aciklar(), ["donem-0", "donem-2"]);
await t.cdp("Emulation.setEmulatedMedia", { media: "print" }); const boy = (id) => J(`document.getElementById("${id}").closest("section").getBoundingClientRect().height > 200`); esit("kapalı dönem de basılır", await boy("donem-1"), true); await t.cdp("Emulation.setEmulatedMedia", { media: "" }); esit("ekranda kapalı", await boy("donem-1"), false);
await t.tik("#senaryo-ac"); const ileri = ["donem-2", "donem-3", "donem-4", "donem-5", "donem-6", "donem-7"]; esit("senaryoda bu dönem ve sonrası açık", await aciklar(), ileri);
await t.tik('[data-eylem="plan-donem"][data-donem="0"]'); await t.bekle(80); esit("grafikten kapalı döneme gidince açılır, odak başlıkta", [await aciklar(), await J("document.activeElement.id"), await J(`Math.abs(document.getElementById("ac-donem-0").getBoundingClientRect().top) < 40`)], [["donem-0", ...ileri], "ac-donem-0", true]);
await kutuyu("donem-7", false); await J(`(() => { const e = document.getElementById("donem-CE-216"); e.focus(); e.value = "7"; e.dispatchEvent(new Event("change", { bubbles: true })); })(); 1`); await t.bekle(80);
esit("ders kapalı döneme taşınınca o dönem açılır, odak derste", [(await aciklar()).includes("donem-7"), await J(`document.activeElement.id + " " + document.activeElement.closest("section").querySelector("h2").id`), await J(`(() => { const r = document.activeElement.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()`)], [true, "donem-CE-216 donem-7", true]);
await t.tik("#senaryo-ac"); esit("senaryo kapanınca yalın hali geri gelir", await aciklar(), ["donem-0", "donem-2"]); await J("chrome.storage.local.clear().then(() => 1)");

// Telefon
for (const w of [390, 320]) { await t.boyut(w, 844); for (const sema of w === 390 ? ["light", "dark"] : ["light"]) { await t.sema(sema); for (const y of ["mufredat", "transkript"]) { await t.git(adres(`#notlar/${y}`)); await t.foto(`m-${y}-${w}-${sema}`, true);
  await J(`for (const e of kok.querySelectorAll("details")) e.open = true; new Promise((r) => setTimeout(r, 60))`); esit(`${w} ${sema} ${y}: yana kayma yok, sekmeler ve başlıklar en az 44 piksel`, await J(`[document.documentElement.scrollWidth - innerWidth, ...[...kok.querySelectorAll("main *")].filter((e) => !e.closest(".gizli, svg, thead") && getComputedStyle(e).display !== "inline" && e.clientWidth && e.scrollWidth > e.clientWidth + 1).map((e) => e.className || e.tagName), ...[...kok.querySelectorAll(".secici a, .donem summary")].filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent)]`), [0]); await t.foto(`m-${y}-${w}-${sema}-acik`, true); } } }
await J("okuma.cap = false; ciz(); 1"); esit("320, çift ana dal yokken üç sekme sığar", await J(`(() => { const e = kok.querySelector(".secici"); return [e.children.length, e.scrollWidth <= e.clientWidth, [...e.children].every((a) => a.getBoundingClientRect().height >= 44)]; })()`), [3, true, true]);
await t.sema("light"); await t.boyut(1440, 1000); for (const y of ["mufredat", "transkript"]) { await t.git(adres(`#notlar/${y}`)); await t.foto(`m-${y}-genis`, true); }
esit("js hatası yok", t.hatalar(), []); await t.kapat();
