// Ders programı planlayıcısının hesapları: plan.js, tarayıcısız. Dersler, saatler ve hocalar uydurma. node test/plan.mjs
import { readFileSync } from "node:fs"; import { de, esit } from "./surucu.mjs";
const kod = ["veri.js", "plan.js"].map((ad) => readFileSync(new URL(`../eklenti/${ad}`, import.meta.url), "utf8")).join("\n");
const ADLAR = "listeDonemi, planDonemleri, planiCoz, maskesi, carpisir, subeGruplari, programOlcusu, programKur, enAzCakisan, cikinca, bosMaske, CEZA, mezunHesabi, SAAT_SAYISI, saatYeri, programMaskesi, ortakBos, programKodu, programCoz, temizMetin, KOD_BOYU", { listeDonemi, planDonemleri, planiCoz, maskesi, carpisir, subeGruplari, programOlcusu, programKur, enAzCakisan, cikinca, bosMaske, CEZA, mezunHesabi, SAAT_SAYISI, saatYeri, programMaskesi, ortakBos, programKodu, programCoz, temizMetin, KOD_BOYU } = new Function(`${kod}\nreturn { ${ADLAR} };`)();
// "4 08:30 11:05 E 101" → blok
const blok = (s) => { const [gun, bas, bit, ...yer] = s.split(" "); return { gun: +gun, bas, bit, ...(yer.length && { yer: yer.join(" ") }) }; };
const ders = (subeler) => ({ ad: "Uydurma Ders", subeler: Object.fromEntries(Object.entries(subeler).map(([no, l]) => [no, { hoca: "Uydurma Hoca", bloklar: l.map(blok) }])) });

// Listenin dönemi. OBS'nin haftasında pazar 0 ve derslik değişince aynı günün dersi iki satır; listede pazar 7 ve tek blok
const haftalik = (...l) => l.map(([kod, x]) => ({ kod, ...blok(x) }));
const H = haftalik(["CE 221", "4 08:30 10:10 M 102"], ["CE 221", "4 10:20 11:05 M 201"], ["MATH 240", "1 08:30 10:10 C 304"], ["MATH 240", "3 08:30 10:10 C 304"], ["PHYS 102", "2 13:05 14:45 C 118"], ["ART 200", "0 13:05 14:45 E 105"], ["ENG 101", "5 10:20 12:00 A 210"]);
const eng = ders(Object.fromEntries(Array.from({ length: 75 }, (_, i) => [i + 1, [`${1 + (i % 5)} ${["08:30 10:10", "10:20 12:00", "13:05 14:45"][i % 3]}`]])));
const suren = { "CE 221": ders({ 1: ["1 13:05 14:45"], 2: ["4 08:30 11:05"] }), "MATH 240": ders({ 1: ["1 08:30 10:10", "3 08:30 10:10"] }), "PHYS 102": ders({ 1: ["2 13:05 14:45"] }), "ART 200": ders({ 1: ["7 13:05 14:45"] }), "ENG 101": eng };
const HIST = haftalik(["HIST 100", "5 13:05 14:45"]), histli = { "HIST 100": ders({ 1: ["5 13:05 14:45"] }) }, { "PHYS 102": _, ...physsiz } = suren, saatiDegisen = ders({ 1: ["1 08:30 10:10", "5 08:30 10:10"], 2: ["2 08:30 10:10", "3 08:30 10:10"] }); // iki saat ayrı şubelerde: tutmaz
esit("bütün dersler tutuyor: simdiki", listeDonemi(suren, H), "simdiki");
esit("bir dersin saati değişmiş: simdiki", listeDonemi({ ...suren, "MATH 240": saatiDegisen }, H), "simdiki");
esit("bir dersin saati değişmiş, biri de listede yok: simdiki", listeDonemi({ ...physsiz, ...histli, "MATH 240": saatiDegisen }, [...H, ...HIST]), "simdiki");
esit("saatleri iki ayrı şubeye dağılan ders tutmaz", listeDonemi({ ...suren, "MATH 240": saatiDegisen }, H.slice(0, 4)), "belirsiz");
const yeni = { "CE 221": ders({ 1: ["2 08:30 11:05"] }), "ART 200": ders({ 1: ["3 13:05 14:45"] }), "ENG 101": eng };
esit("saatler başka, iki ders açılmamış, 75 şubeli ders rastgele tutuyor: yeni", listeDonemi(yeni, H), "yeni");
const yarisi = { ...yeni, "PHYS 102": suren["PHYS 102"] };
esit("yarısı tutuyor, iki ders ya da üç: belirsiz", [listeDonemi({ ...yarisi, ...histli }, [...H.filter((x) => x.kod !== "MATH 240"), ...HIST]), listeDonemi({ ...yarisi, ...histli, "MATH 240": suren["MATH 240"] }, [...H, ...HIST, ...haftalik(["SOC 100", "3 10:20 12:00"])])], ["belirsiz", "belirsiz"]);
esit("yabancı dil yuvası (SFL) listede hiç olmaz, olmaması sonucu değiştirmez", [suren, yeni].map((l) => listeDonemi(l, [...H, ...haftalik(["SFL 201", "5 15:50 17:30"], ["SFL 202", "2 15:50 17:30"], ["SFL 1024", "3 15:50 17:30"])])), ["simdiki", "yeni"]);
esit("tek ders iki yönde de kanıt değil", [suren, yeni].map((l) => listeDonemi(l, haftalik(["CE 221", "4 08:30 11:05"]))), ["belirsiz", "belirsiz"]);
esit("derslerin yalnızca rastgele tutanı listede: bölüm listede olmayabilir, belirsiz", listeDonemi({ "ENG 101": eng }, H), "belirsiz");
esit("program ya da liste yoksa belirsiz", [listeDonemi(suren, []), listeDonemi({}, H), listeDonemi(undefined, H)], Array(3).fill("belirsiz"));
const kalabalik = { "ENG 101": eng, "MATH 100": eng, "PHYS 100": eng }, kalabalikta = (...saatler) => haftalik(...Object.keys(kalabalik).map((kod, i) => [kod, saatler[i]]));
esit("kalabalık dersin tutması kanıt değil, hiçbir şubesine tutmaması kanıt", [listeDonemi(kalabalik, kalabalikta("5 10:20 12:00", "1 08:30 10:10", "3 13:05 14:45")), listeDonemi(kalabalik, kalabalikta("6 10:20 12:00", "6 08:30 10:10", "6 13:05 14:45"))], ["belirsiz", "yeni"]);
// Okunamayan her satır, tutan bir dersi tutmuyor göstermiş olabilir
const okunamayan = (dersler, hafta, ...l) => l.map((n) => listeDonemi(dersler, hafta, n)), basladi = { ...yeni, "MATH 240": ders({ 1: ["4 13:05 14:45"] }), "PHYS 102": ders({ 1: ["1 13:05 14:45"] }) };
esit("bir iki satır okunamadıysa yeni liste yine tanınır, çoğu ya da kaçı okunamadığı bilinmiyorsa belirsiz", okunamayan({ ...basladi, "HIST 100": ders({ 1: ["2 08:30 10:10"] }) }, [...H, ...HIST], 0, 1, 2, 3, Infinity), ["yeni", "yeni", "yeni", "belirsiz", "belirsiz"]);
esit("okunamayan satır süren listeyi yeni göstermez", [okunamayan({ ...physsiz, "CE 221": ders({ 2: ["4 08:30 10:10"] }), "MATH 240": ders({ 1: ["1 08:30 10:10"] }) }, H, 3), okunamayan({ "CE 221": ders({ 1: ["1 13:05 14:45"] }) }, H, 1)], [["belirsiz"], ["belirsiz"]]);

// Planlanan dönem. Takvim derslerin başladığı günü verir, AKTIF_DONEM başlamış son dönemdir; hiçbiri başlamadıysa ilki.
const donemi = (aktif, basi, gun) => Object.values(planDonemleri(aktif, basi && new Date(`${basi}T00:00`), new Date(`${gun}T12:00`)));
esit("güzde ve bahar kayıtlarında planlanan bahar", ["2026-12-22", "2027-02-09", "2027-02-14"].map((g) => donemi("2026-1", "2026-09-21", g)), Array(3).fill(["2026–2027 Güz", "2026–2027 Bahar"]));
esit("bahar başlayınca, yazın da, sonraki güz", [donemi("2026-2", "2027-02-15", "2027-02-15"), donemi("2026-3", "2027-07-05", "2027-07-15")], Array(2).fill(["2026–2027 Bahar", "2027–2028 Güz"]));
esit("eylülde elde yalnızca yeni yılın takvimi varsa planlanan o güz, takvim yoksa eldeki dönemin sonrası", [donemi("2027-1", "2027-09-20", "2027-09-10"), donemi("2026-2", null, "2027-03-01")], [["2026–2027 Bahar", "2027–2028 Güz"], ["2026–2027 Bahar", "2027–2028 Güz"]]);

// ---- Hangi saat kullanılır ----
const GUZ = "2026–2027 Güz", BAHAR = "2026–2027 Bahar", GECEN = "2025–2026 Bahar", okunmus = (donem, dersler, bolum = "A") => ({ donem: donem.replace("–", "-"), bolum, okunan: { 1: 1 }, dersler });
const LISTE = { "CE 216": ders({ 1: ["4 08:30 11:05"], 2: ["3 08:30 10:10"] }), "MATH 207": ders({ 1: ["1 08:30 10:10"], 2: ["1 10:20 12:00"] }) }, ESKI = { "CE 216": ders({ 1: ["4 08:30 10:10 M 101", "4 10:20 11:05 M 203"], 2: ["2 08:30 10:10 M 101"], 3: ["5 13:05 14:45 M 101"] }), "GER 202": ders({ 1: ["1 13:05 15:40 E 105"] }) };
const K = (hal, ek) => ({ liste: LISTE, eksik: false, hal, gecmis: [okunmus(GECEN, ESKI)], simdiki: GUZ, siradaki: BAHAR, ...ek });
const planda = (kod, sube = null, donem = null, ...saatler) => ({ kod, sube, donem, saatler: saatler.map(blok), hoca: "Saklanan Hoca" }), coz = (k, p) => { const { dersler, gecerli: [g] } = planiCoz(k, [p]), d = dersler[p.kod]; return [d ? d.donem : "yok", d ? Object.keys(d.subeler).join("") : "", g.sube]; };
esit("bu dönemin listesinden saat gelmez: geçen baharınki, o da yoksa saati belli değil", ["CE 216", "MATH 207"].map((x) => coz(K("simdiki"), planda(x))), [[GECEN, "123", null], ["yok", "", null]]);
esit("liste yeniyse yalnızca o: listede olmayan dersin saati yok", ["CE 216", "GER 202"].map((x) => coz(K("yeni"), planda(x))), [[null, "12", null], ["yok", "", null]]);
esit("liste belirsizse ya da yarım okunduysa listede olmayanın saati geçen bahardan", [K("belirsiz"), K("yeni", { eksik: true })].map((k) => ["CE 216", "GER 202"].map((x) => coz(k, planda(x)))), Array(2).fill([[null, "12", null], [GECEN, "1", null]]));
esit("OBS'de gelecek dönem de okunduysa aynı mevsimin en yenisi odur, sırası fark etmez", coz(K("simdiki", { gecmis: [okunmus(BAHAR, { "CE 216": ders({ 7: ["3 13:05 14:45"] }) }), okunmus(GECEN, ESKI)] }), planda("CE 216")), [BAHAR, "7", null]);
esit("başka mevsimin programından saat gelmez", coz(K("simdiki", { liste: {}, gecmis: [okunmus("2025–2026 Güz", ESKI)] }), planda("CE 216")), ["yok", "", null]);
esit("okulun saklanan listesi de eski dönem kaynağı", coz(K("simdiki", { gecmis: [{ donem: GECEN, an: 1, dersler: ESKI }] }), planda("CE 216")), [GECEN, "123", null]);
const ESKIDEN = planda("CE 216", "3", GECEN, "5 13:05 14:45");
esit("seçilmiş şube, yeni liste yokken seçildiği kaynakta kalır", ["simdiki", "belirsiz"].map((hal) => coz(K(hal), ESKIDEN)), Array(2).fill([GECEN, "123", "3"]));
esit("OBS'nin gelecek dönemi gelince geçmiş saatle duran ona geçer", [["5 13:05 14:45", "3"], ["5 14:55 16:35", null]].map(([saat]) => coz(K("simdiki", { gecmis: [okunmus(GECEN, ESKI), okunmus(BAHAR, { "CE 216": ders({ 3: [saat] }) })] }), ESKIDEN)), [[BAHAR, "3", "3"], [BAHAR, "3", null]]);
esit("yeni liste: aynı saatteki şube kalır, saati değişen ve kalkan düşer", [planda("CE 216", "1", GECEN, "4 08:30 11:05"), planda("CE 216", "2", GECEN, "2 08:30 10:10"), ESKIDEN, planda("CE 216", "2", null, "3 08:30 10:10")].map((p) => coz(K("yeni"), p)), [[null, "12", "1"], [null, "12", null], [null, "12", null], [null, "12", "2"]]);
esit("yeni listede olmayan ders, şubesi seçilmiş olsa da yok", [coz(K("yeni"), planda("GER 202", "1", GECEN, "1 13:05 15:40")), coz(K("yeni"), planda("XX 100", "1", null, "1 13:05 15:40"))], Array(2).fill(["yok", "", null]));
esit("kaynağı bu cihazda olmayan şube planda duran saatiyle, hocasıyla", [coz(K("simdiki", { gecmis: [] }), ESKIDEN), planiCoz(K("simdiki", { gecmis: [] }), [ESKIDEN]).dersler["CE 216"].subeler[3].hoca, coz(K("belirsiz", { liste: undefined }), planda("MATH 207", "1", null, "1 08:30 10:10"))], [[GECEN, "3", "3"], "Saklanan Hoca", [null, "1", "1"]]);
esit("bazı satırları okunamayan listede olmayan ya da saati eksik şubeye kalktı denmez, başka saate alınana denir", [planda("CE 216", "9", null, "1 08:30 10:10"), planda("XX 100", "1", null, "1 08:30 10:10"), planda("CE 216", "2", null, "3 08:30 11:05"), planda("CE 216", "2", null, "5 08:30 10:10")].map((p) => coz(K("yeni", { eksik: true }), p)), [[null, "129", "9"], [null, "1", "1"], [null, "12", "2"], [null, "12", null]]);
esit("çift ana dalda iki bölümün programındaki ders tek ders, şubeleri birleşir", coz(K("simdiki", { gecmis: [okunmus(GECEN, ESKI), okunmus(GECEN, { "GER 202": ders({ 4: ["2 13:05 15:40"] }) }, "B")] }), planda("GER 202", "4", GECEN, "2 13:05 15:40")), [GECEN, "14", "4"]);

// ---- Çakışmayan programlar ----
const gr = (kod, subeler, ek) => ({ kod, gruplar: subeGruplari(ders(subeler).subeler), ...ek }), sec = (p) => Object.entries(p.sec).map(([k, g]) => `${k}/${g.subeler.join("+")}`).sort().join(" ");
esit("saat maskesi: 08:30 ilk, 20:25–23:55 son dört saat, cumartesi altıncı gün", [maskesi([blok("1 08:30 10:10")])[0], maskesi([blok("6 20:25 23:55")])[5]], [0b11, 0b1111 << 13]);
esit("biri biterken öbürü başlarsa çakışma değil, başka gün de", [["4 08:30 11:05", "4 11:15 12:00"], ["4 08:30 11:05", "5 08:30 11:05"], ["4 08:30 11:05", "4 10:20 12:00"]].map(([a, b]) => carpisir(maskesi([blok(a)]), maskesi([blok(b)]))), [false, false, true]);
esit("aynı saatteki şubeler tek seçenek, elenen girmez, seçilen tek kalır", [subeGruplari(eng.subeler).length, subeGruplari(eng.subeler, null, ["1", "16"])[0].subeler, subeGruplari(eng.subeler, "7").map((g) => g.subeler)], [15, ["2", "17", "32", "47", "62"], [["7"]]]);
esit("ölçü: gün, boşluk, erken, geç, molasız, tek", programOlcusu(maskesi(["1 08:30 09:15", "1 11:15 12:00", "2 08:30 12:55", "3 16:45 18:25"].map(blok))), { gun: 3, bosluk: 2, erken: 3, gec: 2, molasiz: 1, tek: 2, ceza: 3 * CEZA.gun + 2 * CEZA.bosluk + 3 * CEZA.erken + 2 * CEZA.gec + CEZA.molasiz + 2 * CEZA.tek });
{ // Uydurma dersler: sonuç bütün olasılıkların kaba sayımıyla aynı mı
  let n = 7; const rast = (k) => (n = (n * 1103515245 + 12345) & 0x7fffffff) % k, SAAT = ["08:30", "10:20", "12:10", "14:00", "15:50"], BIT = ["10:10", "12:00", "13:50", "15:40", "17:30"]; let tutan = 0;
  for (let i = 0; i < 40; i++) {
    const l = Array.from({ length: 5 }, (_, j) => gr(`D ${j}`, Object.fromEntries(Array.from({ length: 1 + rast(5) }, (_, s) => [s + 1, [0, 1].map(() => { const x = rast(5); return `${1 + rast(6)} ${SAAT[x]} ${BIT[x]}`; })])))), kaba = [];
    (function dal(j, dolu, s) { if (j === l.length) return void kaba.push(Object.values(s).reduce((m, g) => m.map((x, q) => x | g.maske[q]), bosMaske())); for (const g of l[j].gruplar) if (!carpisir(dolu, g.maske)) dal(j + 1, dolu.map((x, q) => x | g.maske[q]), { ...s, [l[j].kod]: g }); })(0, bosMaske(), {});
    const r = programKur(l), c = kaba.map((m) => programOlcusu(m).ceza).sort((a, b) => a - b); tutan += r.liste.length === c.length && r.liste.every((p, q) => p.ceza === c[q]) && !r.tasti;
  }
  esit("40 rastgele planda sayı ve puan sırası kaba sayımla aynı", tutan, 40);
}
const A = gr("A", { 1: ["1 08:30 10:10"], 2: ["2 13:05 14:45"] }), B = gr("B", { 1: ["1 10:20 12:00"], 2: ["3 13:05 14:45"] });
esit("sıralama seçilene göre", [programKur([A, B]), programKur([A, B], { sirala: "erken" })].map((r) => sec(r.liste[0])), ["A/1 B/1", "A/2 B/1"]);
esit("kapalı saate ders konmaz", programKur([A, B], { kapali: [2 ** 17 - 1, 0, 0, 0, 0, 0, 0] }).liste.map(sec), ["A/2 B/2"]);
const F = gr("FENG 497", { 1: ["6 20:25 23:55"] }), CUMARTESI = gr("C", { 1: ["6 20:25 21:10"], 2: ["1 13:05 14:45"] });
esit("bitirme dersi de her ders gibi ölçüye girer ve çakışır", [programKur([A, F]).liste.map((p) => p.gun), programKur([CUMARTESI, F]).liste.map(sec)], [[2, 2], ["C/2 FENG 497/1"]]);
esit("sığmayınca hangisi çıkınca sığdığı ve en az çakışan hâli", (({ liste }, c, y) => [liste.length, c, sec(y)])(programKur([F, gr("C", { 1: ["6 20:25 21:10"] }), A]), cikinca([F, gr("C", { 1: ["6 20:25 21:10"] }), A]), enAzCakisan([F, gr("C", { 1: ["6 20:25 21:10"] }), A], bosMaske())), [0, [{ kod: "FENG 497", n: 2, tasti: false }, { kod: "C", n: 2, tasti: false }], "A/1 C/1 FENG 497/1"]);
esit("boş planda program yok", programKur([]), { liste: [], tasti: false });
{ // 75'er şubeli sekiz ders: sayfa donmaz. Sonuncusu hiçbir yere sığmayınca da
  const genis = Array.from({ length: 8 }, (_, j) => gr(`G ${j}`, Object.fromEntries(Array.from({ length: 75 }, (_, i) => [i + 1, [`${1 + ((i + j) % 6)} ${["08:30 09:15", "09:25 10:10", "10:20 11:05", "11:15 12:00", "13:05 13:50", "14:00 14:45", "14:55 15:40", "15:50 16:35"][(i * 5 + j) % 8]}`]])))), kac = (f) => { const t = performance.now(), r = f(); return [r, performance.now() - t]; };
  const [r, ms] = kac(() => programKur(genis)); de("kalabalık planda sınırla durur, süresi makul", r.tasti && r.liste.length === 5000 && ms < 3000, `${r.liste.length} program, ${Math.round(ms)} ms`); console.log(`    ${Math.round(ms)} ms`);
  const dar = [...genis, ...Array.from({ length: 4 }, (_, j) => gr(`H ${j}`, Object.fromEntries(Array.from({ length: 48 }, (_, i) => [i + 1, [`${1 + (i % 6)} ${["08:30 09:15", "09:25 10:10", "10:20 11:05", "11:15 12:00", "13:05 13:50", "14:00 14:45", "14:55 15:40", "15:50 16:35"][i >> 3]}`]]))))], [y, sure] = kac(() => [programKur(dar), enAzCakisan(dar, bosMaske())]);
  console.log(`    ${Math.round(sure)} ms`); de("on iki derste arama da sınırlı", sure < 6000 && !!y, `${Math.round(sure)} ms`);
}

// ---- Mezuniyet: dönemler sayıyla, çift güz, tek bahar, buçuklu yaz ----
{
  const M = mezunHesabi, d = (kod, ek) => ({ kod, akts: 6, sira: 0, enErken: 0, acik: [true, true, false], ilk: null, once: [], ...ek }), O = (dersler, ek) => ({ dersler, bas: 0, sinir: 12, son: null, alinan: 0, yaz: 0, ...ek }), GUZDE = [true, false, false], BAHARDA = [false, true, false];
  const zaman = (...x) => (({ t, plan, kesin }) => [t, plan, kesin])(M.bul(O(...x)));
  esit("zincir: güz dersi, sonra onu isteyen bahar dersi; kaçan güz bir yıl bekler", [zaman([d("A", { acik: GUZDE }), d("B", { acik: BAHARDA, once: [["A"]] })]), zaman([d("A", { acik: GUZDE }), d("B", { acik: BAHARDA, once: [["A"]] })], { bas: 1 })], [[1, { A: 0, B: 1 }, true], [3, { A: 2, B: 3 }, true]]);
  esit("biri yeten koşulda biri geçilince olur, iki koşulun ikisi de beklenir", [zaman([d("A", { acik: BAHARDA }), d("B", { acik: GUZDE }), d("C", { once: [["A", "B"]] })])[0], zaman([d("A", { acik: BAHARDA }), d("B", { acik: GUZDE }), d("C", { once: [["A"], ["B"]] })])[0]], [1, 2]);
  esit("ilk dönemin listesi tahmini geçer, sonraki yıllarda geçmez", [zaman([d("A", { acik: BAHARDA, ilk: true })], { ilkDonem: 0 })[0], zaman([d("A", { acik: GUZDE, ilk: false })], { ilkDonem: 0 })[0]], [0, 2]);
  esit("mezun olunacak dönemin sınırı ancak yeterli AKTS alınmışsa", [0, 200].map((alinan) => zaman(["A", "B", "C"].map((k) => d(k)), { son: { alinan: 200, akts: 48 }, alinan })[0]), [1, 0]);
  esit("yaz okulu: açıksa ve ders sayısı kadar", [0, 1, 2].map((yaz) => zaman(["A", "B"].map((k) => d(k, { acik: [true, true, true] })), { bas: 1, sinir: 5, yaz })[0]), [Infinity, 2.5 + 1, 1.5]);
  esit("saatleri çakışan iki ders aynı döneme konmaz", zaman(["A", "B"].map((k) => d(k, { saat: [[maskesi([blok("1 08:30 10:10")])], null, null] })))[0], 1);
  esit("alt sınırın nedeni: zincir ya da AKTS", [M.altSinir(O([d("A", { acik: GUZDE, enErken: 6 }), d("B", { acik: BAHARDA, once: [["A"]] })])), M.altSinir(O(["A", "B", "C"].map((k) => d(k))))], [{ t: 7, tur: "zincir", zincir: [{ kod: "A", t: 6 }, { kod: "B", t: 7 }] }, { t: 1, kalan: 18, basi: 0, tur: "yuk", zincir: [] }]);
  esit("birbirini isteyen dersler bulunur, onları bekleyen sayılmaz", M.donguler([d("A", { once: [["B"]] }), d("B", { once: [["A"]] }), d("C", { once: [["A"]] })]), ["A", "B"]);
  { const o = O([d("A", { acik: GUZDE }), d("B", { acik: BAHARDA, once: [["A"]] }), d("C", { acik: BAHARDA, once: [["A"]], devam: ["A"] })]); esit("kalınca: öğrencinin planı bir yıl kayar; devamı yeten koşul beklemez", [M.kalinca(o, { A: 0, B: 1, C: 1 }, "A"), M.kalinca({ ...o, dersler: o.dersler.filter((x) => x.kod !== "B") }, { A: 0, C: 1 }, "A"), M.kalinca(o, { A: 0, B: 1, C: 1 }, "B")], [3, 2, 3]); }
  esit("dengeli plan son döneme kadar yayılır", Object.values(Object.groupBy(Object.values(M.dengeli(O(["A", "B", "C", "D"].map((k) => d(k)), { sinir: 24 }), 3)), (t) => t)).map((l) => l.length), [1, 1, 1, 1]);
  esit("ders kalmamış", zaman([], { bas: 3 }), [2, {}, true]);
  // Kaba arama: her dönem alınabilecek bütün ders kümeleri denenir. Alt sınır gerçeği geçmez, bulunan ondan erken olmaz.
  const kaba = (o) => {
    let l = new Set([0]); const n = o.dersler.length, no = Object.fromEntries(o.dersler.map((x, i) => [x.kod, i])), hepsi = 2 ** n - 1, akts = (m) => o.dersler.reduce((t, x, i) => t + (m >> i & 1 ? x.akts : 0), 0);
    for (const t of M.donemleri(o)) {
      const y = new Set(l), mv = t % 1 ? 2 : t % 2;
      for (const s of l) for (let m = 1; m <= hepsi; m++) {
        if (m & s) continue; const sec = o.dersler.filter((_, i) => m >> i & 1), son = (s | m) === hepsi && o.son && o.alinan + akts(s) >= o.son.alinan ? Math.max(o.sinir, o.son.akts) : o.sinir;
        if (t % 1 ? sec.length > o.yaz : akts(m) > son) continue;
        if (sec.every((x) => t >= x.enErken && (t === o.ilkDonem && x.ilk != null ? x.ilk : x.acik[mv]) && x.once.every((g) => g.some((k) => s >> no[k] & 1))) && M.sigarMi(sec, mv)) y.add(s | m);
      }
      if (y.has(hepsi)) return t; l = y;
    }
    return Infinity;
  };
  let n = 11; const rast = (k) => (n = (Math.imul(n, 1103515245) + 12345) & 0x7fffffff) % 1009 % k, SAAT = ["1 08:30 10:10", "1 10:20 12:00", "2 08:30 10:10"].map((x) => maskesi([blok(x)])); let bozuk = [], ayni = 0, kesin = 0, kac = 0;
  for (let i = 0; i < 400; i++) {
    const say = 2 + rast(5), dersler = Array.from({ length: say }, (_, j) => d(`D ${j}`, { akts: 3 + rast(6), sira: rast(8), enErken: rast(4) ? 0 : rast(5), acik: [GUZDE, BAHARDA, [true, true, false], [true, false, true]][rast(4)], ilk: [null, null, true, false][rast(4)], once: Array.from({ length: j && rast(2) ? 1 + rast(2) : 0 }, () => [...new Set(Array.from({ length: 1 + rast(2) }, () => `D ${rast(j)}`))]), saat: rast(2) ? null : [0, 1, 2].map(() => [SAAT[rast(3)]]) }));
    const bas = rast(2), o = O(dersler, { bas: bas + (bas && rast(2) ? 0.5 : 0), ilkDonem: bas ? 2 : 0, sinir: 8 + rast(12), yaz: rast(3), alinan: rast(30), son: rast(2) ? { alinan: 20, akts: 24 } : null }), g = kaba(o), r = M.bul(o); kac++; ayni += r.t === g; kesin += r.kesin;
    if (r.alt.t > g || r.t < g || (r.kesin && r.t !== g)) bozuk.push([i, r.alt.t, g, r.t]);
  }
  esit(`${kac} rastgele küçük durumda alt sınır ≤ gerçek ≤ bulunan, kesin denen gerçek`, bozuk, []); de("bulunan çoğunda gerçeğin kendisi", ayni >= kac * 0.97, `${ayni} / ${kac}`); console.log(`    aynı ${ayni}, kesin ${kesin} / ${kac}`);
}

// ---- Ortak saatler: herkesin boş olduğu saat ve arkadaş kodu ----
{ const x = (kod, yer, gun, bas, boy) => ({ kod, yer, gun, bas, boy }), P = [x("CE 221", "M 102", 1, 0, 2), x("ÇİĞ 100", "", 7, 16, 1), x("Dolu", "", 3, 5, 4)], dolu = (p) => p.map((m) => [...Array(SAAT_SAYISI).keys()].filter((i) => m & (1 << i)));
  esit("OBS'nin saati ızgaraya: pazar 0, ders saatinin ortasından başlayan, ızgaranın dışı", ["0 13:05 14:45", "4 18:00 20:30", "1 07:00 08:00", "1 23:55 23:59"].map((s) => saatYeri(blok(s))), [{ gun: 7, bas: 5, boy: 2 }, { gun: 4, bas: 10, boy: 4 }, null, null]);
  esit("program maskesi", dolu(programMaskesi(P)), [[0, 1], [], [5, 6, 7, 8], [], [], [], [16]]);
  const bos = dolu(ortakBos([P, [x("A 1", "", 1, 1, 2), x("A 2", "", 2, 0, 17)]])); esit("ortak boş saat: birinin dolusu yeter, çakışan iki ders bozmaz", [bos[0].slice(0, 2), bos[1], bos[2].slice(4, 6), bos[6].length, bos[3].length], [[3, 4], [], [4, 9], 16, 17]);
  esit("kod gidip gelir: Türkçe harf, sınıfsız ders, pazar", programCoz(programKodu("2026-1", P)), { donem: "2026-1", program: P, kod: programKodu("2026-1", P) }); esit("mesajın içinden bulunur", programCoz(`Kodum:\n ${programKodu("2026-3", P)} selam`)?.donem, "2026-3");
  const uzun = programKodu("2026-1", Array.from({ length: 119 }, (_, i) => x(i < 40 ? "Ğ".repeat(60) : "Dolu", i < 40 ? "Ş\t\n\u202e".repeat(30) : "", 1 + (i % 7), Math.floor(i / 7), 1))); de("en uzun alanlar kısalır, sınıra sığar ve açılır", uzun.length < KOD_BOYU && programCoz(uzun)?.program.length === 119 && programCoz(uzun).program[0].kod.length === 24, uzun.length);
  esit("temiz metin: denetim karakteri, yazı yönü, birleşen harf", [temizMetin("  a\u0000\u202eb \n c "), temizMetin("I\u0307"), temizMetin("\u200b")], ["a b c", "İ", ""]); { const s = temizMetin("a".repeat(23) + "😀x"); esit("temiz metin ikinci kez değişmez (emoji sınırda)", [temizMetin(s) === s, [...s].length], [true, 24]); }
  // Elle yapılmış kod: sağlaması doğru, içi bozuk
  const saglama = (s) => { let n = 7; for (let i = 0; i < s.length; i++) n = Math.imul(n, 31) + s.charCodeAt(i); return (n >>> 0).toString(36); }, elle = (s, on = "ORB1-") => on + Buffer.from(`${saglama(s)}\n${s}`).toString("base64url"), IYI = "2026-1\nCE 221\tM 102\t1\t2\t3"; de("elle yapılan sağlamı açılır", !!programCoz(elle(IYI)));
  const iyi = elle(IYI), kotu = { boş: "", sayı: 5, null: null, nesne: { length: 1 }, düz: "merhaba", önek: "ORB1-", eksik: iyi.slice(0, -4), "başka sürüm": elle(IYI, "ORB2-"), değişmiş: iyi.replace(/.$/, (c) => (c === "A" ? "Q" : "A")).replace("ORB1-M", "ORB1-N"), "base64 değil": "ORB1-a", "utf-8 değil": "ORB1-" + Buffer.from([255, 254, 10]).toString("base64url"), uzun: iyi + " ".repeat(KOD_BOYU), derssiz: elle("2026-1"), "boş satır": elle("2026-1\n"), dönem: elle(IYI.replace("2026-1", "2026-4")), "dönem anahtarı": elle(IYI.replace("2026-1", "__proto__")), "çok ders": elle("2026-1" + "\nA\t\t1\t0\t1".repeat(151)),
    ...Object.fromEntries(["\tM\t1\t2\t3", "CE\tM\t0\t2\t3", "CE\tM\t8\t2\t3", "CE\tM\t1\t15\t3", "CE\tM\t1\t-1\t3", "CE\tM\t1\t2\t0", "CE\tM\t1\t\t3", "CE\tM\t1\t1e1\t3", "CE\tM\t1\t2.5\t3", "CE\tM\t1\t2\t99", "CE\tM\t1\t2", "CE\tM\t1\t2\t3\tnot", `${"A".repeat(25)}\tM\t1\t2\t3`, `CE\t${"A".repeat(25)}\t1\t2\t3`, "CE\u202e\tM\t1\t2\t3", "CE\u0000\tM\t1\t2\t3", " CE\tM\t1\t2\t3"].map((s) => [JSON.stringify(s), elle(`2026-1\n${s}`)])) };
  esit("bozuk ve kötü niyetli kod düşmeden reddedilir", Object.entries(kotu).filter(([, k]) => { try { return programCoz(k) !== null; } catch { return true; } }).map(([ad]) => ad), []);
  const zor = programCoz(elle("2026-1\n__proto__\t<img src=x onerror=1>\t1\t2\t3\nconstructor\t\t1\t2\t3")); esit("__proto__ yalnızca yazı", [zor.program.map((p) => p.kod), {}.yer, Object.getPrototypeOf(zor.program[0]) === Object.prototype], [["__proto__", "constructor"], undefined, true]);
  let n = 3, atan = 0; const rast = (k) => (n = (Math.imul(n, 1103515245) + 12345) & 0x7fffffff) % 1009 % k; for (let i = 0; i < 3000; i++) { const k = [...iyi]; for (let j = 0; j <= rast(4); j++) k[rast(k.length)] = String.fromCharCode(33 + rast(90)); try { const c = programCoz(k.join("")); if (c && c.program.some((p) => p.bas + p.boy > SAAT_SAYISI)) atan++; } catch { atan++; } } esit("3000 rastgele bozulmuş kod", atan, 0); }

// Senkron: plan senkron.js'in birleştirmesinden geçer (test/birlestir.mjs'teki kurulum)
const saf = readFileSync(new URL("../eklenti/senkron.js", import.meta.url), "utf8").split("// ---------- Drive ----------")[0];
const cihaz = () => new Function(`const yeniDurum = () => ({}), ILK_PLANLAR = [{ id: "p1" }]; let durum = {}, saat = 0; const Date = { now: () => saat }; ${saf}
  return { yaz(an, f) { saat = an; const once = yaprak(durum); f((durum.donemPlani ??= {})); damgala(once); }, orb(f) { f(durum.donemPlani); }, al(x) { durum = birlestir(durum, structuredClone(x)); }, get durum() { return durum; }, get plan() { return Object.fromEntries(Object.entries(durum.donemPlani ?? {}).sort()); } };`)();
const esle = (a, b) => { const x = structuredClone(a.durum); a.al(b.durum); b.al(x); }, y = (kod) => `${BAHAR}|${kod}`, kayit = (sube, an, ek) => ({ sube, donem: null, saatler: sube ? [blok("1 08:30 10:10")] : [], hoca: "", renk: 0, an, ...ek });
{ const a = cihaz(), b = cihaz(); a.yaz(10, (p) => { p[y("CE 216")] = kayit("1", 10); }); b.yaz(11, (p) => { p[y("MATH 207")] = kayit("2", 11); }); esle(a, b);
  esit("iki cihazda ayrı eklenen dersler ikisinde de kalır", [a.plan, b.plan], Array(2).fill({ [y("CE 216")]: kayit("1", 10), [y("MATH 207")]: kayit("2", 11) }));
  a.yaz(20, (p) => { p[y("CE 216")] = kayit("3", 10); }); b.yaz(21, (p) => { p[y("CE 216")] = kayit("4", 10); }); esle(a, b); esit("aynı derste son seçilen şube geçer", [a, b].map((x) => x.plan[y("CE 216")].sube), ["4", "4"]);
  const eski = structuredClone(b.durum); a.yaz(30, (p) => { delete p[y("CE 216")]; }); a.al(eski); b.al(a.durum); esit("çıkarılan ders öteki cihazdaki eskisiyle geri gelmez", [a, b].map((x) => Object.keys(x.plan)), Array(2).fill([y("MATH 207")]));
  b.yaz(40, (p) => { p[y("CE 216")] = kayit("5", 40); }); esle(a, b); esit("yeniden eklenen gelir", a.plan[y("CE 216")], kayit("5", 40)); }
de("bitti", true);
