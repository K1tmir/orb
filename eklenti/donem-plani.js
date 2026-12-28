// Takvim › Dönem planı. Planım: gelecek dönemin dersleri, çakışmayan programları ve haftası; eski dönemlere bakmak da burada. Mezuniyet: ne zaman biter, dönem dönem. Ortak saatler: bu dönemin haftası, arkadaşlarınkiyle. Hesapları plan.js'te. Orb derse kaydolmaz.
// Saklanan durum.donemPlani: { "2026–2027 Bahar|CE 216": { sube, donem, saatler, hoca, renk, an, elenen, gizli, yuva, gorulen } }, ikinci plandan sonrası "2026–2027 Bahar|CE 216|2". Her ders ayrı anahtarda: iki cihazda eklenenler birleşir (senkron.js, yaprak), dönem değişince eski plan yeni dönemin planı görünmez.
// sube: öğrencinin seçtiği, null "fark etmez". donem, saatler, hoca: seçerkenki hali (plan.js). renk: DERS_RENKLERI'ndeki yeri. an: eklendiği an, sıra bundan. elenen: { şube: elenirkenki saati }, saati değişince düşer. yuva: doldurduğu seçmeli yuvası. gorulen: kaynağın son görülen izi, listenin yenilendiği bundan anlaşılır.
// durum.planAyari: { "2026–2027 Bahar|1": { kapali, erken, gec, sirala, no } }. no: bakılan program.
// durum.arkadaslar: { rastgele kimlik: { ad, kod, an } }. ad: öğrencinin yazdığı, anahtarda durmaz: silinenin anahtarı damgada kalıyor (senkron.js). Aynı ad yeniden eklenince eskisinin yerini alır, iki cihazda ayrı ayrı eklendiyse sonuncusu görünür. an: son yazıldığı an. kod: arkadaşın gönderdiği (plan.js, programCoz).
// durum.doluSaat: { "2026-1|3|5": { ad, yer, boy } }, öğrencinin boş saate kendi yazdığı: dönem, gün, kaçıncı ders saati. Her hafta tekrarlar.
const donemPlani = (() => { // adları öteki dosyalarınkiyle çakışmasın
const GUN = ["", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"], KISA_GUN = ["", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"], MEVSIM = { Güz: ["güz", "güzün"], Bahar: ["bahar", "baharın"], Yaz: ["yaz", "yazın"] }, TAM_GUN = 2 ** SAAT_SAYISI - 1;
const mevsimi = (d, ek = 0) => MEVSIM[d.slice(10)][ek], donemYaz = (d) => `${d.slice(10)} ${+d.slice(0, 4) + (d.slice(10) !== "Güz")}`; // "Bahar 2027": iki yıllı akademik yıl hangi baharın olduğunu düşündürüyordu
const dersSaati = (i, ek = 0) => { const dk = ILK_SAAT + i * SAAT_ARASI + ek; return `${iki(Math.floor(dk / 60))}:${iki(dk % 60)}`; };
const saatSozu = (bloklar) => KISA_GUN.flatMap((ad, g) => { const l = bloklar.filter((b) => b.gun === g); return l.length ? `${ad}\u00a0${l.map((b) => `${b.bas}–\u2060${b.bit}`).join(" ve ")}` : []; }).join(", ") || "Asenkron, saati yok";
const dogalSira = (a, b) => a.localeCompare(b, "tr", { numeric: true }), kacProgram = (n, tasti) => `${sayi(n)}${tasti ? "+" : ""}`, yaziyla = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} ve ${l.at(-1)}`);

// ---------- Dersin türü ve yeri ----------
const TURLER = {
  dil: ["Yabancı dil", DERS_SIMGELERI.dil], secmeli: ["Seçmeli ders", DERS_SIMGELERI.secmeli], bitirme: ["Bitirme", DERS_SIMGELERI.bitirme],
  tamamlayici: ["Tamamlayıcı ders", '<path class="d" d="M4 8h4.200a2.300 2.300 0 1 1 4.600 0H17v4.200a2.300 2.300 0 1 1 0 4.600V20H4z"/>'],
  havuz: ["Havuz dersi", '<path class="d" d="M3 13.500c2 0 2.500-1.500 4.500-1.500S10 13.500 12 13.500s2.500-1.500 4.500-1.500 2.500 1.500 4.500 1.500V20H3z"/><path d="M3 8.500C5 8.500 5.500 7 7.500 7S10 8.500 12 8.500 14.500 7 16.500 7 19 8.500 21 8.500M3 13.500c2 0 2.500-1.500 4.500-1.500S10 13.500 12 13.500s2.500-1.500 4.500-1.500 2.500 1.500 4.500 1.500"/>'],
};
const SIMGE = { goz: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', kapali: '<path d="M4 9.500c2 2.700 4.700 4 8 4s6-1.300 8-4M12 13.500V17M6.500 12.300 4.800 15M17.500 12.300l1.700 2.700"/>', cop: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10.200 10.800v5M13.800 10.800v5"/>' };
const adi = (kod) => MUFREDAT.find((x) => x.kod === kod && !x.es)?.ad ?? OKUL_DERSLERI[kod]?.[0] ?? k.arsiv.find((x) => x.dersler[kod])?.dersler[kod].ad ?? kod;
const stajMi = (kod) => /ST \d/.test(kod) && sade(adi(kod)).includes("staj"); // staj seçilen bir ders değil: listede, haftada, AKTS'de yok
const bitirmeMi = (kod) => /^FENG 49[78]$/.test(kod) || sade(adi(kod)).includes("bitirme");
// SFL okulun listesinde yok: müfredattaki yabancı dil yuvası, yerine bu kodlardan biri alınır ve yuvanın AKTS'sini taşır.
const DIL = /^(GER|FR|ITL|SPN|RUS|JPN|CHN) /;
const yuvaTuru = (kod) => (!kod ? null : /^SFL /.test(kod) ? "dil" : /^POOL /.test(kod) ? "havuz" : /^TMD /.test(kod) ? "tamamlayici" : SECMELI_KOD.test(kod) ? "secmeli" : null); // ders değil, yerine ders seçilen yuva
const dersTuru = (kod, yuva) => yuvaTuru(yuva) ?? yuvaTuru(kod) ?? (DIL.test(kod) ? "dil" : bitirmeMi(kod) ? "bitirme" : MUFREDAT.find((x) => x.kod === kod)?.secmeli ? "secmeli" : null);
const aktsi = (kod, yuva) => { const x = yuvaTuru(yuva) === "dil" ? yuva : kod; return MUFREDAT.find((d) => d.kod === x && !d.es)?.akts ?? KATALOG_AKTS[x] ?? null; };
const bolumu = (kod) => kod.split(" ")[0], bolumRengi = (kod) => DERS_RENKLERI[[...bolumu(kod)].reduce((n, c) => n * 5 + c.charCodeAt(0), 0) % DERS_RENKLERI.length];
const simge = (kod, renk = bolumRengi(kod)) => h`<span class="rozet kucuk" style="--d:${renk}">${yuvaTuru(kod) || DIL.test(kod) || bitirmeMi(kod) ? svg(TURLER[dersTuru(kod)][1]) : dersSimgesi({ kod })}</span>`;
// Sınıf koddan çıkarılmaz (753 dersin 30'unda tutmuyor): önce öğrencinin bölümünün yayımladığı müfredat, orada yoksa OBS'deki yeri, müfredatında olmayan derste dersin kendi bölümü (mufredat.js). 90: seçmeli, 91: hiçbirinde yok.
// OBS'nin yazdığı dönem okulunkiyle aynı olmayabiliyor: PHYS 102 bir çift ana dalda 4. sınıfta görüldü, müfredatta 1. sınıfta.
const BOLUM_YERLERI = Object.values(OKUL_MUFREDATI.bolum).map((l) => Object.fromEntries(l.flatMap((x, i) => (x ? x.split(",").map((kod) => [kod, i]) : []))));
let bolumYeri = []; // program → { kod: dönem }. Bölüm, dersleri en çok tutan; yarısı bile tutmuyorsa yok (eski ya da tanınmayan müfredat)
function bolumleriTani() {
  bolumYeri = [0, 1].map((pr) => {
    const l = MUFREDAT.filter((d) => d.program === pr && !d.secmeli && !d.yersiz && !yuvaTuru(d.kod)), puan = (y) => l.reduce((n, d) => n + (d.kod in y) + (y[d.kod] === d.sira) / 1000, 0);
    const [en, n] = BOLUM_YERLERI.map((y) => [y, puan(y)]).reduce((a, b) => (b[1] > a[1] ? b : a)); return 2 * n > l.length ? en : {};
  });
}
const kendiYeri = (d) => bolumYeri[d.program]?.[d.kod] ?? d.sira;
const dersYeri = (kod) => { const d = MUFREDAT.find((x) => x.kod === kod && !x.secmeli && !x.yersiz); return d ? kendiYeri(d) : OKUL_MUFREDATI.yer[kod] ?? 91; }, yerAdi = (t) => (t > 89 ? ["Seçmeli", "Diğer"][t - 90] : `${(t >> 1) + 1}. sınıf, ${t % 2 ? "bahar" : "güz"}`);

// ---------- Durum ----------
const BOS_AYAR = () => ({ kapali: bosMaske(), erken: 0, gec: SAAT_SAYISI, sirala: "uygun", no: 0 });
let k, plan = [], coz, ayar, nolar = [1], secilen = 1; // k: saatlerin kaynakları (plan.js). coz: planın kaynaklarıyla çözülmüş hali
let bakilan = null, ekliyor = false, suzAcik = false, tumu = false, aranan = "", yuva = null, bolumSec = null; // bakilan: eski dönemin adı, null ise planlanan dönem
const bakislar = {}, subeSoz = new Map(), suren = new Set(), kacSinif = new Map(), sorunlu = new Map(); // bakislar: eski dönemde denenenler, saklanmaz. suren, sorunlu: eski dönemlerin okunması. kacSinif: başlarken okunacak sınıf sayısı
const planYolu = (kod, no = secilen) => `${k.siradaki}|${kod}${no > 1 ? `|${no}` : ""}`, ayarYolu = (no = secilen) => `${k.siradaki}|${no}`;
// Her çizimde ve her işte yeniden kurulur: plan başka sekmeden değişmiş olabilir. Bozuk kayıt atlanır ama silinmez: senkronla, belki Orb'un yeni bir sürümünden gelmiştir.
function kur() {
  bolumleriTani();
  const d = planinDonemleri(AKADEMIK_OKUL, SIMDI), yarim = Object.groupBy(GECMIS, (x) => (Object.values(x.okunamayan ?? {}).some(Boolean) ? 1 : 0));
  // Aynı şube iki yerde de varsa sonraki geçer: OBS'ninki dersliği ve gömülüde eksik olan hocayı da yazıyor, seçilen şubenin saati de ondandı. Bazı satırları okunamayanda saat eksik olabilir, o gömülünün önünde durur.
  k = { ...d, liste: LISTELER.find((x) => x.donem === d.siradaki)?.dersler, arsiv: [...(yarim[1] ?? []), ...LISTELER, ...(yarim[0] ?? [])] };
  k.gecmis = k.arsiv.filter((x) => donemSirasi(gecmisDonem(x)) >= donemSirasi(yakinDonemler().at(-1))); // tahmin geçen yıldan eskisine dayanmaz: yıllardır açılmayan ders açılacak görünürdü. Eskisi yalnızca bakmak için (arsiv)
  const hepsi = Object.entries(durum.donemPlani ?? {}).map(([yol, p]) => [yol, p, ...yol.split("|")]).filter(([yol, p, donem]) => donem === k.siradaki && gecerliMi({ [yol]: p }));
  nolar = [...new Set([1, ...hepsi.map((x) => +(x[4] ?? 1)), ...Object.keys(durum.planAyari ?? {}).filter((x) => x.startsWith(`${k.siradaki}|`)).map((x) => +x.split("|")[1])])].filter(Number.isInteger).sort((a, b) => a - b); if (!nolar.includes(secilen)) secilen = 1;
  if (bakilan) {
    const b = (bakislar[bakilan] ??= { dersler: {}, ayar: BOS_AYAR() }); ayar = b.ayar;
    plan = Object.entries(b.dersler).map(([kod, p]) => ({ ...p, kod })); coz = planiCoz({ gecmis: k.arsiv.filter((x) => gecmisDonem(x) === bakilan), siradaki: bakilan }, plan);
  } else {
    const a = durum.planAyari?.[ayarYolu()]; ayar = a && ayarGecerliMi({ [ayarYolu()]: a }) ? a : BOS_AYAR();
    plan = hepsi.filter((x) => +(x[4] ?? 1) === secilen).map(([, p, , kod]) => ({ ...p, kod, ...(p.donem && mevsimi(p.donem) !== mevsimi(k.siradaki) && { sube: null, donem: null, saatler: [], hoca: "" }) })).sort((a, b) => a.an - b.an); // ilk taslakta bu dönemin şubesi de seçilebiliyordu
    coz = planiCoz(k, plan);
  }
}
// Plandaki dersleri ve ayarını değiştirir. f(dersler, ayar): dersler { kod: kayıt }, kayıtlar yerinde değiştirilmez. Dönen, yalnızca değişeni geri alır.
function isle(f) {
  const yer = bakilan && bakislar[bakilan], ayarda = ayarYolu(), yollar = Object.fromEntries(plan.map((p) => [p.kod, planYolu(p.kod)])), eski = yer ? { ...yer.dersler } : Object.fromEntries(plan.map((p) => [p.kod, durum.donemPlani[yollar[p.kod]]])), yeni = { ...eski }, eskiAyar = yer ? yer.ayar : durum.planAyari?.[ayarda], yeniAyar = { ...ayar, no: 0 };
  f(yeni, yeniAyar); const degisen = [...new Set([...Object.keys(eski), ...Object.keys(yeni)])].filter((x) => eski[x] !== yeni[x]), ayarli = JSON.stringify(yeniAyar) !== JSON.stringify(ayar); for (const x of degisen) yollar[x] ??= planYolu(x);
  const yaz = (dersler, a) => {
    if (yer) { for (const x of degisen) if (dersler[x]) yer.dersler[x] = dersler[x]; else delete yer.dersler[x]; yer.ayar = a; return; }
    degistir((d) => { for (const x of degisen) if (dersler[x]) (d.donemPlani ??= {})[yollar[x]] = dersler[x]; else delete d.donemPlani?.[yollar[x]]; if (ayarli) { if (a) (d.planAyari ??= {})[ayarda] = a; else delete d.planAyari[ayarda]; } });
  };
  if (degisen.length || ayarli) yaz(yeni, yeniAyar); kur(); return () => yaz(eski, eskiAyar);
}
const bul = (kod) => plan.find((p) => p.kod === kod), dersi = (p) => (yuvaTuru(p.kod) ? undefined : coz.dersler[p.kod]), secimi = (p) => coz.gecerli.find((x) => x.kod === p.kod)?.sube ?? null;
const elenenler = (p) => { const s = dersi(p)?.subeler ?? {}; return Object.entries(p.elenen ?? {}).filter(([no, iz]) => s[no] && saatIzi(s[no].bloklar) === iz).map(([no]) => no); }; // saati değişen şubenin elenmesi düşer
const yenidenSec = (p) => !!dersi(p) && p.sube != null && secimi(p) == null, yokMu = (p) => !bakilan && !!k.liste && !dersi(p) && !yuvaTuru(p.kod);
// Kaynağın izi: "L" planlanan dönemin listesi ve o listedeki saatler, "T" tahmin.
const kaynakIzi = (kod) => (!k.liste ? "T" : `L${Object.entries(k.liste[kod]?.subeler ?? {}).map(([no, s]) => `${no}:${saatIzi(s.bloklar)}`).sort().join(";").split("").reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7).toString(36)}`);
const haber = () => { if (bakilan || !k.liste) return null; const l = plan.filter((p) => p.gorulen && p.gorulen !== kaynakIzi(p.kod)); return l.some((p) => p.gorulen[0] === "T") ? "çıktı" : l.length ? "değişti" : null; };

// ---------- Programlar ----------
let sonHesap = {}; // { iz, sonuc }: aynı girdiyle her çizimde yeniden aranmasın
function hesapla() {
  const kapali = ayar.kapali.map((m) => m | ((1 << ayar.erken) - 1) | (TAM_GUN & ~((1 << ayar.gec) - 1))), girdi = plan.filter((p) => !p.gizli && dersi(p)).map((p) => ({ kod: p.kod, gruplar: subeGruplari(dersi(p).subeler, secimi(p), elenenler(p)) })), iz = JSON.stringify([girdi, kapali, ayar.sirala]);
  if (sonHesap.iz !== iz) {
    const r = programKur(girdi, { kapali, sirala: ayar.sirala }), yok = girdi.length > 0 && !r.liste.length, elenmis = girdi.filter((d) => !d.gruplar.length).map((d) => d.kod), acik = yok && !elenmis.length && kapali.some(Boolean) ? programKur(girdi, { tavan: 1000 }) : null;
    sonHesap = { iz, sonuc: { ...r, girdi, kapali, elenmis, acikken: acik?.liste.length ? acik : null, cikan: yok && !elenmis.length && !acik?.liste.length && !r.tasti ? cikinca(girdi) : [], yedek: yok && !elenmis.length ? enAzCakisan(girdi, kapali) : null } };
  }
  const { sonuc } = sonHesap, no = Math.max(0, Math.min(ayar.no, sonuc.liste.length - 1)); return { ...sonuc, no, secili: sonuc.liste[no] ?? sonuc.yedek };
}
const gosterilen = (p, r) => r.secili?.sec[p.kod]?.subeler[0] ?? null;
const programSozu = (r) => (!r.girdi.length ? "" : r.liste.length ? `${kacProgram(r.liste.length, r.tasti)} program çıkıyor.` : "Bu hâliyle program çıkmıyor.");

// ---------- Ders ekle ----------
const eslesir = (kod, soz) => { const s = sade(soz.trim()), x = sade(kod); return x.includes(s) || x.replace(" ", "").includes(s.replace(" ", "")) || sade(adi(kod)).includes(s); };
// Eski dönemde o dönemin dersleri. Planda planlanan dönemin listesi; o daha yoksa bu dönemin dersleri (yalnızca adları) ve geçen aynı mevsiminkiler.
const acilanlar = () => [...new Set(bakilan ? k.arsiv.filter((x) => gecmisDonem(x) === bakilan).flatMap((x) => Object.keys(x.dersler)) : k.liste ? Object.keys(k.liste) : k.gecmis.filter((x) => (x.tarih && x.donem === k.simdiki) || mevsimi(gecmisDonem(x)) === mevsimi(k.siradaki)).flatMap((x) => Object.keys(x.dersler)))].filter((x) => !stajMi(x)).sort(dogalSira);
// Dersin açılıp açılmayacağını önce liste, sonra geçen aynı mevsim, en son müfredattaki mevsimi söyler: yalnızca baharda görünen dersler güzde de açılabiliyor.
const acilirMi = (d) => !!dersKaynagi(k, d.kod) || (!k.liste && (OKUL_MUFREDATI.mevsim[d.kod] ?? `${d.sira % 2}`).includes(+(mevsimi(k.siradaki) === "bahar")));
const planNo = () => { const t = DONEMLER.findIndex((d) => d.ad === k.siradaki); return t < 0 ? SIMDIKI_DONEM + 1 : t; };
// Dersin önkoşulu planlanan dönem için, dersHali'nin biçiminde. Seçmeli yuvasında ve eski dönemde yok.
function onHali(kod) {
  if (bakilan || yuvaTuru(kod)) return null;
  const kendi = MUFREDAT.find((x) => x.kod === kod && !x.es) ?? MUFREDAT.find((x) => x.kod === kod), d = kendi ?? { kod, program: 0 }, hal = dersHali(d), bilinmez = (soz) => ({ tur: "bekle", isaret: "–", soz });
  if (hal.tur === "acik" && !kendi && !(kod in KATALOG_AKTS)) return bilinmez(ornek || bul(kod) ? "Önkoşulu henüz okunmadı" : "Önkoşulu ekleyince okunur"); // dersHali okunmamışı önkoşulsuz sanıyor
  if (hal.tur !== "eksik") return hal; if (!MUFREDAT.length || TRANSKRIPTSIZ) return bilinmez("Notların okunmadan önkoşulu denetlenemiyor");
  // Sınıf, ortalama ve AKTS şartı bu dönemin notlarıyla karşılanabilir
  return onkosulEksik(d, { tur: "plan", donem: planNo() }, ILK_PLANLAR[0]).length ? hal : bilinmez(`Bu dönemin notlarıyla karşılanabilir: ${hal.soz.replace("Önkoşulu karşılanmadı: ", "")}`);
}
const onSozu = (hal) => (hal.tur === "gecti" ? `Geçtin, ${hal.isaret}` : hal.soz || "Önkoşulu yok");
function ekSatiri(kod) {
  const ekli = !!bul(kod), akts = aktsi(kod, yuva), hal = !ekli && onHali(kod), ic = h`${simge(kod)}<span class="dp-ad"><span class="ad">${adi(kod)}</span>${hal && h`<small class="${hal.tur === "eksik" ? "kirmizi" : "soluk"}">${onSozu(hal)}</small>`}</span><span class="kod">${ekli ? "✓" : kod}</span>`;
  return h`<li>${ekli ? h`<div class="dp-satir ekli" title="${kod}">${ic}<span class="gizli">Ekli</span></div>` : h`<button type="button" class="dp-satir" id="ekle-${kimlik(kod)}" data-eylem="dp-ekle" data-kod="${kod}" title="${adi(kod)}${akts != null && `, ${akts} AKTS`}">${ic}</button>`}</li>`;
}
const gruplu = (l) => Object.entries(Object.groupBy(l, (x) => x.yer)).sort((a, b) => a[0] - b[0]).map(([yer, x]) => h`<h3 class="dp-grup">${yerAdi(+yer)}</h3><ul>${x.map((y) => y.satir ?? ekSatiri(y.kod))}</ul>`);
const COK_DERS = 80;
function ekListesi() {
  const soz = aranan.trim(), okunmadi = h`<p class="bos">${bakilan ? "OBS bu dönem için ders yazmıyor." : "Geçen aynı dönemin dersleri yok."}</p>`;
  if (!soz && yuvaTuru(yuva) === "dil") { const l = acilanlar().filter((x) => DIL.test(x)); return l.length ? h`<ul>${l.map(ekSatiri)}</ul>` : okunmadi; }
  if (soz || tumu || yuva || bakilan) {
    const kodlar = acilanlar(), bolumler = [...new Set(kodlar.map(bolumu))], benimki = Object.entries(Object.groupBy(kendiDersleri(), (d) => bolumu(d.kod))).sort((a, b) => b[1].length - a[1].length).map(([b]) => b).filter((b) => bolumler.includes(b));
    if (!kodlar.length) return okunmadi; if (!bolumler.includes(bolumSec)) bolumSec = benimki[0] ?? bolumler[0];
    const l = kodlar.filter((x) => (soz ? eslesir(x, soz) : bolumu(x) === bolumSec));
    return h`${!soz && h`<select id="dp-bolum" aria-label="Bölüm">${[["Müfredatındaki bölümler", benimki], ["Diğer bölümler", bolumler.filter((b) => !benimki.includes(b))]].map(([ad, g]) => g.length > 0 && h`<optgroup label="${ad}">${g.map((b) => h`<option value="${b}" ${b === bolumSec && h`selected`}>${b}</option>`)}</optgroup>`)}</select>`}${l.length ? gruplu(l.slice(0, soz ? COK_DERS : Infinity).map((kod) => ({ kod, yer: dersYeri(kod) }))) : h`<p class="bos">Ders bulunamadı.</p>`}${soz && l.length > COK_DERS && h`<p class="soluk">${sayi(l.length - COK_DERS)} ders daha. Aramayı daralt.</p>`}`;
  }
  if (!MUFREDAT.length) return bos(["obs"], "Müfredatta ders yok.");
  const kalan = kendiDersleri().map((d) => ({ d, kod: d.kod, yer: kendiYeri(d), hal: dersHali(d) })).filter(({ d, hal }) => !["gecti", "simdi"].includes(hal.tur) && !stajMi(d.kod)), kisaAd = (d) => d.ad.replace(/ [IVX]+$/, "");
  // Önkoşulu karşılanmayan da çıkar, nedeni satırında yazar (kullanıcı, 28.12.2026)
  const al = kalan.filter(({ d, hal }) => !yuvaTuru(d.kod) && !bul(d.kod) && acilirMi(d) && (["acik", "kaldi", "eksik"].includes(hal.tur) || (hal.tur === "bekle" && hal.isaret === "–")));
  // Seçmeli yuvası müfredattaki döneminde durur ama herhangi bir dönemde doldurulabilir: öteki mevsiminki de çıkar.
  const yuvalar = Object.values(Object.groupBy(kalan.filter(({ d }) => yuvaTuru(d.kod) && !plan.some((p) => p.yuva === d.kod)), ({ d, yer }) => yer + kisaAd(d))).map((l) => { const { d, yer } = l[0]; return { yer, satir: h`<li><button type="button" class="dp-satir" id="yuva-${kimlik(d.kod)}" data-eylem="dp-yuva" data-kod="${d.kod}">${simge(d.kod)}<span class="ad">${l.length > 1 ? kisaAd(d) : d.ad}</span><span class="kod">${l.length > 1 ? `×${l.length}` : d.kod}</span></button></li>` }; });
  return al.length + yuvalar.length ? gruplu([...al, ...yuvalar]) : h`<p class="bos">Müfredatından alabileceğin ders yok.</p>`;
}
const ekleAcik = () => ekliyor || !!bakilan || !plan.length;
function solKart(r) {
  const acik = ekleAcik(), alinan = plan.filter((p) => !p.gizli).map((p) => aktsi(p.kod, p.yuva)), toplam = alinan.reduce((n, x) => n + (x ?? 0), 0), eksik = alinan.includes(null), sinir = DONEMLER.length ? aktsSiniri(planNo()) : null, satirlar = h`<ul>${plan.map((p) => planSatiri(p, r))}</ul>`, yuk = h`<div class="dp-yuk ${sinir != null && toplam > sinir ? "sinirda" : ""}">${sinir != null && cubuk((100 * toplam) / sinir)}<span ${eksik && h`title="Bir dersin AKTS’si bilinmiyor"`}>${toplam}${eksik && "+"}${sinir != null && ` / ${sinir}`} AKTS</span></div>`;
  return h`<section class="kart dp-ekle"><header><h2>${!acik ? "Derslerim" : yuva ? adi(yuva) : bakilan ? "Dersler" : "Ders ekle"}</h2>${!acik ? h`<button type="button" class="dp-cip" id="dp-ac-ekle" data-eylem="dp-ac-ekle">+ Ders ekle</button>` : (yuva || (!bakilan && plan.length > 0)) && h`<button type="button" class="yazi" id="dp-bitti" data-eylem="dp-bitti">${yuva ? "Vazgeç" : "Bitti"}</button>`}</header>
    ${acik ? h`${!bakilan && yuk}<input type="search" id="dp-ara" aria-label="Ders ara" placeholder="Ara" value="${aranan}" autocomplete="off">${!yuva && !bakilan && h`<div class="secenek" role="group" aria-label="Hangi dersler">${[["", "Müfredatım"], ["1", "Bütün dersler"]].map(([id, ad]) => h`<button type="button" id="dp-tumu-${id || 0}" data-eylem="dp-tumu" data-id="${id}" aria-pressed="${String(!!id === tumu)}">${ad}</button>`)}</div>`}<div id="dp-ekler">${ekListesi()}</div>`
    : h`${yuk}${satirlar}`}</section>
    ${bakilan && plan.length > 0 && h`<section class="kart"><header><h2>Baktıkların</h2></header>${satirlar}</section>`}`;
}

// ---------- Derslerim ----------
const COK_SUBE = 8; // bundan kalabalık derste arama çıkar
function subeSecimi(p, haftada) {
  const { subeler, saklanan } = dersi(p), elenen = elenenler(p), secili = secimi(p), nolar = Object.keys(subeler).sort(dogalSira), cok = nolar.length > COK_SUBE, id = kimlik(p.kod), soz = sade(subeSoz.get(p.kod) ?? "").trim();
  const l = nolar.filter((no) => { const s = subeler[no], y = sade(`şube ${no} ${s.hoca} ${s.bloklar.map((b) => GUN[b.gun]).join(" ")} ${saatSozu(s.bloklar)}`); return !soz || soz.split(/\s+/).every((w) => y.includes(w)); });
  const radyo = (deger, isaretli, ic) => h`<label><input type="radio" name="dp-sube:${p.kod}" id="dp-sube-${id}-${deger || 0}" value="${deger}" ${isaretli && h`checked`}><span>${ic}</span></label>`;
  return h`${yenidenSec(p) && h`<p class="dp-yeniden"><strong>Şube ${p.sube} ${subeler[p.sube] ? "saati değişti" : "kalktı"}.</strong> Eskisi: ${saatSozu(p.saatler)}</p>`}${cok && h`<input type="search" id="dp-sube-ara-${id}" data-dp-sube-ara="${p.kod}" aria-label="${p.kod} şubelerinde ara" placeholder="Hoca, gün ya da şube no" value="${subeSoz.get(p.kod) ?? ""}" autocomplete="off">`}<fieldset class="dp-subeler" id="dp-subeler-${id}" data-kaydir="dp-sube:${p.kod}"><legend>${p.kod} şubesi</legend>${!soz && h`<div class="dp-sube">${radyo("", p.sube == null, h`<strong>Fark etmez</strong>`)}</div>`}
    ${l.map((no) => { const s = subeler[no], elendi = elenen.includes(no); return h`<div class="dp-sube ${elendi ? "elendi" : ""}">${radyo(no, secili === no, h`<strong>Şube ${no}</strong>${s.hoca && `, ${s.hoca}`}${no === haftada && h` <em>haftanda</em>`}<small class="soluk">${saatSozu(s.bloklar)}</small>`)}${nolar.length > 1 && h`<button type="button" class="yazi" id="ele-${id}-${no}" data-eylem="dp-ele" data-kod="${p.kod}" data-no="${no}" aria-label="Şube ${no}: ${elendi ? "geri al" : "ele"}">${elendi ? "Geri al" : "Ele"}</button>`}</div>`; })}${!l.length && h`<p class="bos">Aradığın gibi şube yok.</p>`}</fieldset>${saklanan && h`<p class="soluk">Öbür şubeler bu cihazda okunmadı.</p>`}`;
}
function planSatiri(p, r) {
  const ders = dersi(p), haftada = gosterilen(p, r), no = secimi(p) ?? haftada, akts = aktsi(p.kod, p.yuva), tur = dersTuru(p.kod, p.yuva), id = kimlik(p.kod), hal = onHali(p.kod);
  const [soz, kirmizi, ne] = yuvaTuru(p.kod) ? ["Seç", 1, "Alacağın dersi seç"] : yokMu(p) ? ["Yok", 1, "Listede yok"] : !ders ? ["Saat?", 0, "Saati belli değil"] : yenidenSec(p) ? ["Seç", 1, "Şubeni yeniden seç"] : p.gizli ? ["Gizli", 0] : no ? [`Şube ${no}`, 0] : ["Şube yok", 1];
  return h`<li class="dp-ders ${p.gizli ? "gizli-ders" : ""}">${kutu(`dp:${p.kod}`, false, h`${simge(p.kod, DERS_RENKLERI[p.renk])}<span class="dp-ad"><span class="ad">${adi(p.kod)}${p.yuva && tur !== "dil" && h`<span class="tur" title="${TURLER[tur][0]}">${svg(TURLER[tur][1])}<span class="gizli">, ${TURLER[tur][0]}</span></span>`}</span>${hal?.tur === "eksik" && h`<small class="kirmizi">Önkoşulu karşılanmadı</small>`}</span><button type="button" class="dp-ikon" id="gizle-${id}" data-eylem="dp-gizle" data-kod="${p.kod}" title="${p.gizli ? "Göster" : "Gizle"}" aria-label="${p.kod}: ${p.gizli ? "göster" : "gizle"}">${svg(p.gizli ? SIMGE.kapali : SIMGE.goz)}</button><button type="button" class="dp-ikon" data-eylem="dp-cikar" data-kod="${p.kod}" title="Çıkar" aria-label="${p.kod}: çıkar">${svg(SIMGE.cop)}</button><span class="dp-sube-no ${kirmizi ? "kirmizi" : ""}" ${ne && h`title="${ne}"`}>${soz}${secimi(p) != null && !p.gizli && h`<span title="Sen seçtin"> ✓<span class="gizli">sen seçtin</span></span>`}</span>`,
    h`<p class="soluk dp-tam">${[p.yuva && adi(p.kod), p.kod, akts == null ? "AKTS’si bilinmiyor" : `${akts} AKTS`, tur && TURLER[tur][0], !bakilan && ders?.donem && `${donemYaz(ders.donem)} saatleri`].filter(Boolean).join(", ")}</p>${hal?.isaret === "–" && h`<p class="dp-tam ${hal.tur === "eksik" ? "kirmizi" : "soluk"}">${hal.soz}</p>`}${ders ? subeSecimi(p, p.gizli ? null : haftada) : yuvaTuru(p.kod) ? h`<p class="dugmeler"><button type="button" class="dp-cip" data-eylem="dp-yuva" data-kod="${p.kod}">Dersini seç</button></p>` : ""}`, "", `dp-${id}`)}</li>`;
}

// ---------- Hafta ----------
function haftaKarti(r) {
  const n = r.liste.length, s = r.secili, sirasi = (x) => Math.max(0, Math.round((saatDk(x) - ILK_SAAT) / SAAT_ARASI)), dersleri = Object.entries(s?.sec ?? {}).map(([kod, g]) => ({ kod, no: g.subeler[0], renk: DERS_RENKLERI[bul(kod).renk], bloklar: coz.dersler[kod].subeler[g.subeler[0]].bloklar }));
  const l = dersleri.flatMap(({ bloklar, ...d }) => bloklar.map((b) => ({ ...b, ...d, ilk: sirasi(b.bas), son: Math.max(sirasi(b.bas) + 1, Math.ceil((saatDk(b.bit) + 10 - ILK_SAAT) / SAAT_ARASI)) }))); for (const b of l) b.cakisan = l.some((x) => x.kod !== b.kod && x.gun === b.gun && x.ilk < b.son && b.ilk < x.son);
  const saatiYok = bakilan ? [] : plan.filter((p) => !p.gizli && !yuvaTuru(p.kod) && !dersi(p) && !yokMu(p)).map((p) => p.kod);
  const son = Math.max(10, ...l.map((b) => b.son)), saatsiz = dersleri.filter((d) => !d.bloklar.length).map((d) => d.kod), kapaliSayisi = ayar.kapali.filter(Boolean).length + (ayar.erken > 0) + (ayar.gec < SAAT_SAYISI);
  const gunler = [1, 2, 3, 4, 5, 6, 7].map((g) => { const bu = l.filter((b) => b.gun === g).sort((a, b) => a.ilk - b.ilk), dolu = []; for (const b of bu) { let i = dolu.findIndex((x) => x <= b.ilk); if (i < 0) i = dolu.length; dolu[i] = b.son; b.sutun = i; } return { g, bu, yan: Math.max(1, dolu.length) }; });
  const sorun = () => (r.elenmis.length ? h`<strong>${yaziyla(r.elenmis)} için şube kalmadı.</strong> Bütün şubelerini elemişsin.`
    : r.acikken ? h`<strong>Kapattığın saatlerle sığmıyor.</strong> Açarsan ${kacProgram(r.acikken.liste.length, r.acikken.tasti)} program çıkıyor.<div class="dugmeler"><button type="button" class="dp-cip" data-eylem="dp-ac">Kapalı saatleri aç</button></div>`
    : r.tasti ? h`<strong>Program bulunamadı.</strong> Olasılık çok, birkaç şube seçince yeniden denenir.`
    : h`<strong>Bu dersler çakışmadan sığmıyor.</strong> ${r.cikan.length ? "Biri çıkınca sığıyor:" : "Tek ders çıkarmak yetmiyor."}${r.cikan.length > 0 && h`<div class="dugmeler">${r.cikan.map((c) => h`<button type="button" class="dp-cip" data-eylem="dp-gizle" data-kod="${c.kod}">${c.kod} olmadan ${kacProgram(c.n, c.tasti)} program</button>`)}</div>`}`);
  return h`<section class="kart"><header><h2>${bakilan ? "O dönemin haftası" : "Haftam"}</h2>${l.length > 0 && h`<button type="button" class="yazi" id="dp-resim" data-eylem="dp-resim">Resim indir</button>`}</header>
    ${n > 0 && h`<div class="dp-gez"><div><button type="button" class="dp-ok" id="dp-geri" data-eylem="dp-gez" data-yon="-1" aria-label="Önceki program" ${r.no === 0 && h`disabled`}>‹</button><b aria-live="polite">${sayi(r.no + 1)} / ${kacProgram(n, r.tasti)}</b><button type="button" class="dp-ok" id="dp-ileri" data-eylem="dp-gez" data-yon="1" aria-label="Sonraki program" ${r.no >= n - 1 && h`disabled`}>›</button></div>
      <select id="dp-sirala" aria-label="Programların sırası">${[["uygun", "En uygun"], ["gun", "Önce az gün"], ["bosluk", "Önce az boşluk"], ["erken", "Önce geç başlayan"]].map(([id, ad]) => h`<option value="${id}" ${id === ayar.sirala && h`selected`}>${ad}</option>`)}</select><button type="button" class="dp-cip" id="dp-suz" data-eylem="dp-suz" aria-expanded="${String(suzAcik)}">Boş kalsın${kapaliSayisi > 0 && ` · ${kapaliSayisi}`}</button><span class="dp-olcu">${[`${s.gun} gün`, s.bosluk && `${s.bosluk} saat boşluk`, s.erken && `${s.erken} erken saat`, s.gec && `${s.gec} geç saat`].filter(Boolean).join(" · ")}</span></div>`}
    ${r.girdi.length > 0 && !n && h`<ul class="uyarilar"><li class="gecikti">${sorun()}</li></ul>`}
    ${suzAcik && n > 0 && h`<div class="dp-bos" role="group" aria-label="Boş kalsın">${KISA_GUN.slice(1).map((ad, i) => h`<button type="button" class="dp-cip" id="bos-${i}" data-eylem="dp-gun" data-gun="${i}" aria-label="${GUN[i + 1]} boş kalsın" aria-pressed="${String(ayar.kapali[i] === TAM_GUN)}">${ad}</button>`)}<select id="dp-erken" aria-label="En erken ders">${Array.from({ length: 7 }, (_, i) => h`<option value="${i}" ${i === ayar.erken && h`selected`}>${i ? `${dersSaati(i)} öncesi boş` : "Sabah açık"}</option>`)}</select><select id="dp-gec" aria-label="En geç ders">${[SAAT_SAYISI, 12, 10, 9, 8, 6].map((i) => h`<option value="${i}" ${i === ayar.gec && h`selected`}>${i < SAAT_SAYISI ? `${dersSaati(i - 1, SAAT_ARASI - 10)} sonrası boş` : "Akşam açık"}</option>`)}</select></div>`}
    ${plan.length > 0 && h`<div class="dp-hafta-yeri"><div class="dp-hafta" style="--son:${son};--sutun:${gunler.map(({ g, bu, yan }) => (g > 5 && !bu.length ? "minmax(0,.82fr)" : `minmax(0,${0.4 + yan * 0.6}fr)`)).join(" ")}"><div class="saat-izi" aria-hidden="true">${Array.from({ length: son }, (_, i) => h`<span style="grid-row:${i + 2}">${dersSaati(i)}</span>`)}</div>
      ${gunler.map(({ g, bu, yan }) => h`<section class="gun${bu.length ? " dolu" : ""}" style="--g:${g};--yan:${yan}"><h3><span class="uzun">${GUN[g]}</span><span class="kisa" aria-hidden="true">${KISA_GUN[g]}</span></h3>${!bu.length && h`<span class="soluk">${r.kapali[g - 1] === TAM_GUN ? "kapalı" : "boş"}</span>`}<ul>
        ${Array.from({ length: son }, (_, i) => { const kapali = r.kapali[g - 1] & (1 << i); return !bu.some((b) => b.ilk <= i && i < b.son) && h`<li class="hucre" style="grid-row:${i + 1}"><button type="button" id="hucre-${g}-${i}" ${!suzAcik && h`tabindex="-1"`} class="${kapali ? "kapali" : ""}" data-eylem="dp-hucre" data-gun="${g - 1}" data-saat="${i}" aria-label="${GUN[g]} ${dersSaati(i)}: ${kapali ? "aç" : "boş kalsın"}"></button></li>`; })}
        ${bu.map((b) => h`<li class="ders" style="grid-row:${b.ilk + 1}/${b.son + 1};grid-column:${b.cakisan ? b.sutun + 1 : "1/-1"}"><button type="button" class="ders-kutu ${b.cakisan ? "cakisan" : ""}" style="--d:${b.renk}" data-eylem="dp-goster" data-kod="${b.kod}" title="${adi(b.kod)}, ${b.bas}–${b.bit}"><strong>${b.kod}</strong><small>Şube ${b.no}</small><small class="saat">${b.bas}–${b.bit}</small>${b.cakisan && h`<span class="gizli">Çakışıyor</span>`}</button></li>`)}</ul></section>`)}</div></div>`}
    ${!plan.length && h`<p class="bos">Ders ekleyince haftan burada görünür.</p>`}${saatsiz.length > 0 && h`<p class="dp-bilgi">Saatsiz: ${saatsiz.join(", ")}</p>`}${saatiYok.length > 0 && h`<div class="dp-bilgi"><p><strong>Saati bilinmiyor:</strong> ${saatiYok.join(", ")}</p>${okunmayanlar(sonAyni()).length > 0 && okuDugmesi(sonAyni(), "dp-cip", "hafta-getir")}</div>`}${!bakilan && h`<p class="dp-bilgi">Orb yalnızca planlar, kayıt OBS’den yapılır.</p>`}</section>`;
}

// ---------- Eski dönemler ----------
const donemSirasi = (d) => d.slice(0, 4) * 3 + ["Güz", "Bahar", "Yaz"].indexOf(d.slice(10));
// Bu yıl ve geçen yıl, yeniden eskiye: tahminin ve Mezuniyet'in baktığı dönemler.
const yakinDonemler = () => { const y = +k.simdiki.slice(0, 4), yil = (n) => `${n}–${n + 1}`; return [`${yil(y)} Bahar`, `${yil(y)} Güz`, `${yil(y - 1)} Yaz`, `${yil(y - 1)} Bahar`, `${yil(y - 1)} Güz`].filter((d) => donemSirasi(d) <= donemSirasi(k.simdiki)); };
// Bakılabilecekler: gömülü dönemler ve bu yılla geçen yıl. OBS bölüm programını yalnızca bu yıl ve geçen yıl için sunuyor (gerçek sayfada, 2022 girişli numarada, 28.12.2026). Daha eskisi ancak vaktiyle okunup saklandıysa var.
const eskiDonemler = () => [...new Set([...k.arsiv.map(gecmisDonem), ...yakinDonemler()])].filter((d) => donemSirasi(d) <= donemSirasi(k.simdiki)).sort((a, b) => donemSirasi(b) - donemSirasi(a));
const okunanVar = (donem) => k.arsiv.some((x) => gecmisDonem(x) === donem), sonAyni = () => yakinDonemler().find((d) => mevsimi(d) === mevsimi(k.siradaki));
// OBS'de yalnızca açık numaranın bölümü var, sınıf sınıf okunuyor: çift ana dalda iki programınki ayrı sayılır. Gömülü dönem zaten tamam.
const programNo = (no) => (!no ? -1 : NUMARALAR.length && no !== "tek" ? NUMARALAR.indexOf(no) : 0); // numarası yazmayan (ilk taslağın okuduğu) kayıt kimseninki sayılmaz, yeniden okunur
const okunacakSiniflar = (donem, program) => (LISTELER.some((x) => x.donem === donem) ? [] : ["1", "2", "3", "4", ...(MUFREDAT.some((d) => d.program === program && d.sira > 7 && d.sira < 90) ? ["5", "6"] : [])].filter((s) => !GECMIS.some((x) => gecmisDonem(x) === donem && programNo(x.no) === program && x.okunan?.[s])));
const okunmayanlar = (donem, cap = okuma.cap) => (cap ? [0, 1] : [0]).filter((p) => okunacakSiniflar(donem, p).length), yazOkundu = () => k.gecmis.some((x) => gecmisDonem(x).slice(10) === "Yaz" && (!x.okunan || programNo(x.no) === 0));
const kalanSinif = (donem) => okunmayanlar(donem).reduce((n, p) => n + okunacakSiniflar(donem, p).length, 0);
const okuDugmesi = (donem, sinif = "dp-cip", id = "eski-getir") => h`<button type="button" class="${sinif}" id="${id}" data-eylem="dp-eski" data-donem="${donem}" ${suren.has(donem) && h`aria-disabled="true"`}>${suren.has(donem) ? "Okunuyor…" : okunanVar(donem) ? "Kalanı oku" : `${donemYaz(donem)} dönemini oku`}</button>`;
const okumaSorunu = (donem) => { const s = !suren.has(donem) && sorunlu.get(donem), soz = s && halSozu("obs", s.hal, s.eksik); return s && h` <span class="kirmizi">OBS: ${kucuk(soz.etiket)}.</span> ${soz.neden}${s.hal !== "ulasilamadi" && soz.is && dis(SISTEMLER.obs.adres, soz.is)}`; };
function kaynakSozu() {
  const satir = (ic) => h`<ul class="uyarilar"><li>${ic}</li></ul>`, ad = mevsimi(k.siradaki), tarihi = (d) => { const x = LISTELER.find((y) => y.donem === d); return x && `Ders listesi ${gunYaz(x.tarih)} tarihli, sonra değişmiş olabilir.${bakilan ? "" : " Kaydolmadan OBS’den bak."}`; };
  if (bakilan) { const oku = okunanVar(bakilan) && okunmayanlar(bakilan).length > 0; return satir(h`<strong>${bakilan === k.simdiki ? "Bu dönem" : "Geçmiş dönem"}.</strong> ${tarihi(bakilan) ?? "Gelecekte aynı olmayabilir."}${oku && h`${okumaSorunu(bakilan)}<div class="dugmeler">${okuDugmesi(bakilan)}</div>`}`); }
  if (k.liste) return satir(tarihi(k.siradaki));
  const donem = sonAyni(), var_ = okunanVar(donem), dersli = k.gecmis.some((x) => gecmisDonem(x) === donem && Object.keys(x.dersler).length);
  return satir(h`<strong>Tahmini.</strong> ${var_ && !dersli ? `OBS geçen ${mevsimi(k.siradaki, 1)} derslerini yazmıyor.` : var_ ? `Geçen ${mevsimi(k.siradaki, 1)} saatleri, bu yıl değişebilir.` : `${buyuk(ad)} listesi çıkmadı, geçen ${mevsimi(k.siradaki, 1)} saatleri okunmadı.`}${okunmayanlar(donem).length > 0 && h`${okumaSorunu(donem)}<div class="dugmeler">${okuDugmesi(donem)}</div>`}`);
}

// ---------- Sayfa ----------
// oran yoksa ne kadar süreceği bilinmiyor: çubuk akar.
const yukleme = (soz, oran) => h`<div class="dp-yukleme" role="status"><span class="soluk">${soz}</span><span class="cubuk ${oran == null && "akan"}" aria-hidden="true"><i ${oran != null && h`style="width:${Math.max(4, 100 * oran)}%"`}></i></span></div>`;
const eskiGeliyor = () => [...suren].map((donem) => { const n = kacSinif.get(donem); return yukleme(`${donemYaz(donem)} okunuyor…`, n ? 1 - kalanSinif(donem) / n : null); });
const SAYFALAR = [["", "Planım"], ["mezuniyet", "Mezuniyet"], ["ortak", "Ortak saatler"]], sayfalar = (acik) => h`<nav class="dp-cipler dp-sayfalar" aria-label="Dönem planı">${SAYFALAR.map(([id, ad]) => h`<a class="dp-cip" href="#takvim/plan${id && `/${id}`}" ${id === acik && h`aria-current="page"`}>${ad}</a>`)}</nav>`;
function haberKarti(ne) {
  const yok = plan.filter(yokMu), sec = plan.filter(yenidenSec);
  return h`<ul class="uyarilar dp-haber" role="status"><li><strong>${buyuk(mevsimi(k.siradaki))} listesi ${ne}.</strong> Programların yeni saatlerle dizildi.<div class="dugmeler">${sec.map((p) => h`<button type="button" class="dp-cip" data-eylem="dp-goster" data-kod="${p.kod}">${p.kod}: şubeni yeniden seç</button>`)}${yok.map((p) => h`<button type="button" class="dp-cip" data-eylem="dp-cikar" data-kod="${p.kod}">${p.kod} listede yok, çıkar</button>`)}<button type="button" class="yazi" id="dp-haber" data-eylem="dp-haber">Tamam</button></div></li></ul>`;
}
function planSayfasi() {
  const okunmamis = bakilan && !okunanVar(bakilan), r = !okunmamis && hesapla(), ne = haber(); // shortcut: iki cihazda aynı anda açılan yeni plan aynı numarayı alır, dersleri birleşir
  return h`<div class="dp">${sayfalar("")}<div class="dp-ust"><select id="dp-donem" aria-label="Dönem"><option value="" ${!bakilan && h`selected`}>${donemYaz(k.siradaki)}, planım</option>${[["Bu dönem", (d) => d === k.simdiki], ["Geçmiş dönemler", (d) => d !== k.simdiki]].map(([ad, f]) => h`<optgroup label="${ad}">${eskiDonemler().filter(f).map((d) => h`<option value="${d}" ${d === bakilan && h`selected`}>${donemYaz(d)}</option>`)}</optgroup>`)}</select>
      ${bakilan ? h`<button type="button" class="yazi" data-eylem="dp-don">Planıma dön</button>` : h`<div class="dp-cipler" role="group" aria-label="Planlarım">${nolar.map((no) => h`<button type="button" class="dp-cip" id="plan-no-${no}" data-eylem="dp-plan" data-no="${no}" aria-pressed="${String(no === secilen)}">Plan ${no}</button>`)}${plan.length > 0 && h`<button type="button" class="dp-cip" id="plan-yeni" data-eylem="dp-yeni" aria-label="Bu planı kopyala, yeni plan aç">+ Yeni</button>`}</div>${secilen > 1 && h`<button type="button" class="yazi" data-eylem="dp-sil">Plan ${secilen} silinsin</button>`}`}</div>
    ${eskiGeliyor()}${!okunmamis && kaynakSozu()}${ne && haberKarti(ne)}
    ${okunmamis ? h`<section class="kart"><header><h2>${donemYaz(bakilan)} okunmadı</h2></header><p class="soluk">Bölümünün programı OBS’den okunur, biraz sürebilir.${okumaSorunu(bakilan)}</p><p class="dugmeler">${okuDugmesi(bakilan, "dugme")}</p></section>` : h`<div class="dp-duzen"><div class="dp-sol">${solKart(r)}</div>${haftaKarti(r)}</div>`}</div>`;
}

// ---------- Mezuniyet ----------
// Seçimler saklanmaz. hedef: bu dönemden kaç dönem sonra. enCok 0: okulun kuralı.
let mz = { hedef: 4, yaz: 0, enCok: 0, cap: true }, mzDers = null, mzVeri = new Map(); const mzBellek = new Map();
const MEVSIMLERI = ["Güz", "Bahar", "Yaz"], YALNIZ = { "FENG 497": [true, false, false], "FENG 498": [false, true, false] }; // ders sayfaları ve bütün mühendislik müfredatları aynı
const kisaAd = (t) => `${MEVSIMLERI[t % 1 ? 2 : t % 2]} ${DONEMLER[0].yil + Math.ceil(t / 2)}`, planlananNo = () => (k.siradaki.slice(0, 4) - DONEMLER[0].yil) * 2 + MEVSIMLERI.indexOf(k.siradaki.slice(10));
const ilkBos = () => { const t = Math.max(planlananNo(), SIMDIKI_DONEM); return TRANSKRIPT.some((x) => x.donem >= t && !x.harf) ? t + 1 : t; }; // dersi alınmış dönem planlanmaz
const secmeliMi = (d) => !!yuvaTuru(d.kod) || !!d.secmeli || DIL.test(d.kod), yuvaAdi = (d) => ({ havuz: "Havuz", tamamlayici: "Tamamlayıcı", dil: "Yabancı dil" })[dersTuru(d.kod)] ?? "Seçmeli", dersEtiketi = (d) => (secmeliMi(d) ? yuvaAdi(d) : d.kod);
const surerMi = (d) => { const { tur, isaret } = dersHali(d); return tur === "simdi" || isaret === "I"; }, gectiMi = (d) => dersHali(d).tur === "gecti"; // I harfe çevrilecek, bu dönemki dersler gibi geçilecek sayılır
// Mevsim mevsim: önce gömülü ve okunan dönemler. Orada görünmemesi ancak o dönem tam okunduysa kanıttır; okunmadıysa müfredattaki mevsimi. Planlanan dönemin listesi yalnızca kendi dönemi için kanıt.
function acildigi(d) {
  const mufredatta = (OKUL_MUFREDATI.mevsim[d.kod] ?? "") + (d.sira % 2), donemleri = MEVSIMLERI.map((m) => k.gecmis.filter((x) => gecmisDonem(x).slice(10) === m && x.dersler !== k.liste)), gorulen = donemleri.map((l, m) => l.some((x) => x.dersler[d.kod]) || (MEVSIMLERI[m] === k.siradaki.slice(10) && !!k.liste?.[d.kod]));
  const tam = donemleri.map((l) => l.some((x) => (x.okunan ? programNo(x.no) === d.program && !okunacakSiniflar(gecmisDonem(x), d.program).length && !Object.values(x.okunamayan ?? {}).some(Boolean) : !x.okunamayan))), hic = !gorulen.some(Boolean);
  return { acik: YALNIZ[d.kod] ?? gorulen.map((x, m) => x || (m < 2 && (hic || !tam[m]) && mufredatta.includes(m))), gorulmedi: hic && !YALNIZ[d.kod] && tam.some((x, m) => x && mufredatta.includes(m)) };
}
const mevsimKaynagi = (kod, m) => dersKaynagi(m === k.siradaki.slice(10) ? k : { ...k, siradaki: `0000–0000 ${m}`, liste: undefined }, kod);
// once: [{ kodlar, kesin }], kesin değilse yerine sayılan ya da notu yükseltilecek başka bir ders olabilir. eksik: karşılanmadığı bilinen ama kalan derslerle karşılanmayan koşul (geçilmiş, notu yetmeyen ders; staj), sonuç o zaman "Belki". Çözülemeyen koşul hesaba girmez, adı ekranda yazar.
function kosullari(d, kalan, suren, kaldi, ilki) {
  const y = { once: [], devam: [], sinif: 0 }, metin = ONKOSUL_METNI[d.kod], secenek = ONKOSUL_SECENEK[d.kod]; if (secmeliMi(d) && !ONKOSUL[d.kod]) return y;
  if (/^(Henüz okunmadı|Okunamadı)$/.test(metin)) return { ...y, okunmadi: true };
  if (metin && !secenek && kosulHali(d)?.sonuc !== "tamam") for (const s of metin.split(" ve ")) {
    const m = s.match(/^(\d)\. (?:(?:ya da|veya) (\d)\. )?sınıf olmak$/i); if (!m) { y.bilinmeyen = true; continue; }
    const n = Math.min(m[1], m[2] ?? 9), { sonuc } = yaziKosulu(`${n}. sınıf olmak`, d.program); if (sonuc !== "tamam") y.sinif = Math.max(y.sinif, n); if (kural() && (sonuc === "belirsiz" || hesap(0).akts >= 60 * (1 + ((SIMDIKI_DONEM - ilki) >> 1)))) y.gecis = true; // yatay geçişle gelen, dönem sayısından ileride olabilir
  }
  for (const g of secenek ?? (ONKOSUL[d.kod] ?? []).map((x) => [x])) {
    const l = g.map((x) => { const kod = asilKod(x[0]); return { kod, en: x[1], ...(kod === kaldi ? { sonuc: x[1] === "devam" ? "tamam" : "eksik" } : suren.has(kod) ? { sonuc: "tamam" } : dersKosulu(x)) }; }); if (l.some((x) => ["tamam", "suruyor"].includes(x.sonuc))) continue;
    const kalanlar = l.filter((x) => kalan.has(x.kod)); if (!kalanlar.length) { if (l.some((x) => x.sonuc === "belirsiz")) y.bilinmeyen = true; else (y.eksik ??= []).push(l.map((x) => x.soz).filter(Boolean).join(" ya da ")); continue; }
    y.once.push({ kodlar: kalanlar.map((x) => x.kod), kesin: kalanlar.length === l.length }); y.devam.push(...kalanlar.filter((x) => x.en === "devam").map((x) => x.kod));
  }
  return y;
}
// Kalan dersler: müfredatta olup geçilmemiş ve bu dönem alınmayanlar. kaldi: bu dönem alınıp kalınan sayılacak ders.
function mezunVerisi(cap, kaldi) {
  const iz = `${cap}|${kaldi}`; if (mzVeri.has(iz)) return mzVeri.get(iz);
  const hepsi = kendiDersleri().filter((d) => cap || !d.program), suren = new Set(hepsi.filter((d) => d.kod !== kaldi && surerMi(d)).map((d) => d.kod)), biten = new Set(hepsi.filter((d) => d.kod !== kaldi && gectiMi(d)).map((d) => d.kod)), acik = hepsi.filter((d) => !d.yersiz && !biten.has(d.kod) && !suren.has(d.kod)), staj = acik.filter((d) => stajMi(d.kod)), l = acik.filter((d) => !stajMi(d.kod)), kalan = new Set(l.map((d) => d.kod));
  const ilki = Math.min(...hepsi.filter((d) => !d.yersiz).flatMap((d) => alinislar(d.kod)).filter((a) => a.harf !== "EX").map((a) => a.donem));
  const dersler = l.map((d) => { const yuva = secmeliMi(d), akts = d.akts ?? KATALOG_AKTS[d.kod]; return { d, kod: d.kod, akts: akts ?? 0, aktssiz: akts == null, yuva, sira: d.sira, ...(yuva ? { acik: [true, true, false], ilk: null } : { ...acildigi(d), ilk: k.liste ? !!k.liste[d.kod] : null }), ...kosullari(d, kalan, suren, kaldi, ilki), saat: yuva ? null : MEVSIMLERI.map((m) => { const x = mevsimKaynagi(d.kod, m); return x ? subeGruplari(x.subeler).map((g) => g.maske) : null; }) }; });
  for (const kod of mezunHesabi.donguler(dersler.map((x) => ({ kod: x.kod, once: x.once.map((g) => g.kodlar) })))) Object.assign(dersler.find((x) => x.kod === kod), { once: [], bilinmeyen: true });
  const ana = hepsi.filter((d) => !d.program && !kalan.has(d.kod) && (biten.has(d.kod) || suren.has(d.kod))), akts = (y) => y.reduce((n, d) => n + (d.akts ?? 0), 0);
  // yersiz: bu dönem alınan ya da geçilen, müfredatta yeri yazmayan ders. Bir seçmeli yuvasını dolduruyor olabilir.
  const v = { dersler, staj, suren: hepsi.filter((d) => suren.has(d.kod)), eksikNotlu: hepsi.filter((d) => dersHali(d).isaret === "I").map((d) => d.kod), yersiz: hepsi.filter((d) => d.yersiz && (biten.has(d.kod) || suren.has(d.kod))), alinan: akts(ana), toplam: akts([...ana, ...l.filter((d) => !d.program), ...staj.filter((d) => !d.program)]), ilki: Number.isFinite(ilki) ? 2 * (ilki >> 1) : null };
  mzVeri.set(iz, v); return v;
}
const kuralSiniri = (cap, ort = yuvarla(hesap(0).ort)) => (!kural() ? null : cap ? 48 : ort >= 2.5 ? 44 : ort >= 2 ? 38 : 32);
// a: { cap, yaz, enCok, kaldi, ort }. gevsek: kesin bilinmeyenlerden hangileri öğrencinin lehine sayılsın { saat, acilis: true ya da [kod], ort, yuva, kosul }. Hepsi lehine sayılınca da yetişmeyen "olmaz"dır.
const HEPSI = { saat: true, acilis: true, ort: true, yuva: true, kosul: true };
function girdi(a, gevsek = {}) {
  const v = mezunVerisi(a.cap, a.kaldi), T0 = ilkBos(), basi = v.ilki ?? (gevsek.kosul ? T0 : T0 + (T0 % 2)), bas = Math.max(T0, basi), acilir = (kod) => (Array.isArray(gevsek.acilis) ? gevsek.acilis.includes(kod) : gevsek.acilis) && !YALNIZ[kod], atilan = new Set();
  if (gevsek.yuva) for (const x of v.yersiz) { const y = v.dersler.filter((d) => d.yuva && d.d.program === x.program && !atilan.has(d.kod)).sort((p, q) => q.akts - p.akts)[0]; if (y) atilan.add(y.kod); }
  const dersler = v.dersler.filter((d) => !atilan.has(d.kod)).map((d) => ({ kod: d.kod, akts: d.akts, sira: d.sira, enErken: d.sinif && !(gevsek.kosul && d.gecis) ? basi + 2 * (d.sinif - 1) : 0, acik: acilir(d.kod) ? [true, true, true] : d.acik, ilk: d.ilk, once: d.once.filter((g) => g.kesin || !gevsek.kosul).map((g) => g.kodlar).filter((g) => !g.some((x) => atilan.has(x))), devam: d.devam, saat: gevsek.saat ? null : d.saat }));
  const yazVar = a.yaz && T0 % 2 === 0 && T0 - 0.5 > SIMDIKI_DONEM && v.ilki != null && haftaDonemi()[5] < 3; // önümüzdeki yaz, bahar sürerken
  return { dersler, bas: yazVar ? T0 - 0.5 : bas, ilkDonem: T0 === planlananNo() ? T0 : null, sinir: a.enCok || kuralSiniri(a.cap, a.ort ?? (gevsek.ort ? 4 : undefined)), son: kural() && { alinan: kural().son, akts: Math.min(48, a.enCok || 48) }, alinan: v.alinan, yaz: a.yaz };
}
const hazir = (ne, x, f) => { const iz = ne + JSON.stringify(x); if (!mzBellek.has(iz)) { if (mzBellek.size > 80) mzBellek.clear(); mzBellek.set(iz, f()); } return mzBellek.get(iz); };
const enErken = (a, gevsek, hedef) => { const o = girdi(a, gevsek); return hazir(`en${hedef}`, o, () => mezunHesabi.bul(o, { hedef })); };
// "II" "I"den sonra gelsin. Önkoşul değilse yalnızca tercih: sığmazsa bozulur.
const ROMA = ["I", "II", "III", "IV", "V", "VI"], romali = (kod) => adi(kod).match(/^(.*) ([IV]+)$/);
const sirali = (o) => { const l = o.dersler.map((d) => [d.kod, yuvaTuru(d.kod) && yuvaTuru(d.kod) !== "dil" ? null : romali(d.kod)]); return { ...o, dersler: o.dersler.map((d, i) => { const m = l[i][1]; return !m ? d : { ...d, once: [...d.once, ...l.filter(([, y]) => y && y[1] === m[1] && ROMA.indexOf(y[2]) < ROMA.indexOf(m[2])).map(([kod]) => [kod])] }; }) }; };
const yolPlani = (a, r, bitis) => { const o = girdi(a); return hazir(`yol${bitis}`, o, () => mezunHesabi.dengeli(sirali(o), bitis) ?? mezunHesabi.dengeli(o, bitis) ?? r.plan); };
// Kalan stajların yazı: müfredattaki dönemlerinden önceki yaz, geçtiyse sonraki. İki staj aynı yaza konmaz.
function stajYazlari(v) { const l = [], T0 = ilkBos(); for (const d of v.staj.toSorted((x, y) => x.sira - y.sira)) { let t = (v.ilki ?? T0 + (T0 % 2)) + d.sira - (d.sira % 2 ? 1.5 : 0.5); while (t < T0 - 0.5 || t < SIMDIKI_DONEM || l.includes(t)) t += 2; l.push(t); } return l; }
const adlari = (l, n = 4) => (l.length > n + 1 ? `${l.slice(0, n).join(", ")} ve ${l.length - n} ders daha` : yaziyla(l));
const uzamaSozu = (t, son) => (t === Infinity ? "bitiren sıra bulunamadı" : Math.floor(t) === Math.floor(son) ? "yaz okuluna uzar" : `${Math.ceil(t - son)} dönem uzar`);
// Neden olmaz: alt sınırın kendisi.
function olmazSozu(a, h, alt) {
  const o = girdi(a, HEPSI), dersler = mezunVerisi(a.cap).dersler, ad = (kod, sinifli) => { const d = dersler.find((x) => x.kod === kod); return `${dersEtiketi(d.d)}${sinifli && d.sinif && o.dersler.find((x) => x.kod === kod).enErken ? ` (${d.sinif}. sınıf)` : ""}`; };
  if (alt.tur === "zincir") return alt.zincir.length > 1 ? `${alt.zincir.map((x) => ad(x.kod, true)).join(" → ")} sırayla alınmalı.` : `${ad(alt.zincir[0].kod, true)} en erken ${kisaAd(alt.zincir[0].t)} döneminde alınabiliyor.`;
  const kac = Math.floor(h) - Math.ceil(alt.basi) + 1; if (a.yaz || kac < 1) return "Kalan dersler bu süreye sığmıyor.";
  return `${alt.kalan} AKTS ${alt.basi > o.bas ? `${kisaAd(alt.basi)} öncesinde alınamıyor` : "kaldı"}, ${kac} döneme en çok ${(kac - 1) * o.sinir + Math.max(o.sinir, o.son?.akts ?? 0)} sığar.`;
}
// Neden belki: tek başına yeten ilk bilinmeyen.
function belkiSozu(a, h) {
  const olur = (g) => enErken(a, g, h).t <= h, v = mezunVerisi(a.cap);
  if (olur({ saat: true })) return "Yalnızca ders saatleri çakışıyor, değişirse olur.";
  if (!a.enCok && !a.cap && kuralSiniri(false) < 44 && olur({ ort: true })) return "Ortalaman 2,50’ye çıkarsa dönemde 44 AKTS alabilirsin, o zaman olur.";
  if (v.yersiz.length && olur({ yuva: true })) return `${adlari(v.yersiz.map((d) => d.kod))} bir seçmeli yerine sayılırsa olur.`;
  if (olur({ kosul: true })) return "Sınıfın ya da bir önkoşulun kesin bilinmiyor, sayılırsa olur.";
  const tek = mezunHesabi.altSinir(girdi(a, { saat: true })).zincir.map((x) => x.kod).filter((kod) => !YALNIZ[kod] && !v.dersler.find((d) => d.kod === kod).acik.slice(0, 2).every(Boolean));
  if (tek.length && olur({ acilis: tek })) return `${yaziyla(tek)} başka dönemde de açılırsa olur.`;
  return olur({ acilis: true }) ? "Bazı dersler başka dönemde de açılırsa olur." : "Yetişen bir sıra bulunamadı, ama olmayacağı da kesin değil.";
}
function mezuniyetSayfasi() {
  const sayfa = (ic) => h`<div class="dp dp-sira">${sayfalar("mezuniyet")}${not(["obs"])}${ic}</div>`, kart = (baslik, ic) => sayfa(h`<section class="kart"><header><h2>${baslik}</h2></header>${ic}</section>`); mzVeri = new Map();
  if (!okunmus("obs")) return sayfa(bos(["obs"], "Müfredatta ders yok.")); const yok = programYok(0, "Müfredat okunamadı.", "Müfredatın okunmadı."); if (yok) return sayfa(yok);
  const capVar = okuma.cap, a = { cap: capVar && mz.cap, yaz: mz.yaz, enCok: mz.enCok }, v = mezunVerisi(a.cap), sinir = kuralSiniri(a.cap), capSecimi = capVar && h`<label class="kutucuk"><input type="checkbox" id="mz-cap" ${mz.cap && h`checked`}>Çift ana dal</label>`;
  const ayarlar = h`<div class="mz-ayar"><label>Dönemde en çok<select id="mz-encok">${[0, 30, 32, 36, 38, 42, 44, 48].map((n) => h`<option value="${n}" ${n === mz.enCok && h`selected`}>${n ? `${n} AKTS` : sinir ? `Kural: ${sinir} AKTS` : "Seç"}</option>`)}</select></label><label>Yaz okulu<select id="mz-yaz">${[0, 1, 2, 3].map((n) => h`<option value="${n}" ${n === mz.yaz && h`selected`}>${n ? `${n} ders` : "Yok"}</option>`)}</select></label>${capSecimi}</div>${sinir && mz.enCok > sinir && h`<p class="dp-bilgi">Kurala göre sınırın ${sinir} AKTS.</p>`}`;
  // Eksik veriyle sonuç yazılmaz
  const okunmayan = kendiDersleri().filter((d) => (a.cap || !d.program) && d.okunamadi && dersHali(d).isaret === "?").map((d) => d.kod);
  const eksik = [a.cap && !MUFREDAT.some((d) => d.program === 1) && "Çift ana dalının müfredatı okunmadı.", TRANSKRIPTSIZ && "Transkriptin okunamadı.", okunmayan.length > 0 && `Notu okunamadı: ${adlari(okunmayan)}.`].filter(Boolean);
  if (eksik.length) return kart("Şimdilik hesaplanamıyor", h`<p>${eksik.join(" ")}</p><p>${dis(SISTEMLER.obs.adres, "OBS’yi aç")}</p>${capVar && h`<div class="mz-ayar">${capSecimi}</div>`}`);
  // Hesaba giren ama kesin olmayanlar adıyla
  const okunmadi = v.dersler.filter((d) => d.okunmadi).map((d) => d.kod), aktssiz = v.dersler.filter((d) => d.aktssiz).map((d) => d.kod), acikAkts = kural() && v.toplam < kural().mezuniyet, ort = yuvarla(hesap(0).ort), gereken = a.cap ? CAP_ORT : 2, stajlar = stajYazlari(v);
  const engel = [...[...Map.groupBy(v.dersler.filter((d) => d.eksik), (d) => d.eksik.join("; "))].map(([soz, l]) => `${adlari(l.map((d) => d.kod))}: ${soz}.`), okunmadi.length > 0 && `Önkoşulu okunmadı: ${adlari(okunmadi)}.`, aktssiz.length > 0 && `AKTS’si bilinmiyor: ${adlari(aktssiz)}.`, acikAkts && `Müfredatındaki dersler ${v.toplam} AKTS, mezuniyet ${kural().mezuniyet} istiyor.`].filter(Boolean);
  const bilgi = [v.ilki == null && ilkBos() > SIMDIKI_DONEM && `Bölüm dersine başlamamışsın, ilk dönemin ${kisaAd(ilkBos() + (ilkBos() % 2))} sayıldı.`, v.eksikNotlu.length > 0 && `Notu eksik (I), geçeceğin sayıldı: ${adlari(v.eksikNotlu)}.`, v.yersiz.length > 0 && v.dersler.some((d) => d.yuva) && `Hangi seçmeliye sayıldığı bilinmiyor: ${adlari(v.yersiz.map((d) => d.kod))}.`, ort != null && kural() && ort < gereken && `Mezuniyet için ortalaman en az ${ortYaz(gereken)} olmalı, şimdi ${ortYaz(ort)}.`].filter(Boolean), satirlar = (l) => l.map((s) => h`<p class="dp-bilgi">${s}</p>`);
  const stajSatiri = (t) => stajlar.includes(t) && h`<span class="mz-staj"><span class="rozet kucuk" style="--d:var(--soluk)">${svg(DERS_SIMGELERI.staj)}</span>Staj${v.staj.length > 1 && `: ${v.staj[stajlar.indexOf(t)]?.kod}`}</span>`;
  if (!v.dersler.length) return kart(v.suren.length ? "Bu dönemkileri geçersen dersin kalmıyor" : "Alınacak dersin kalmadı", h`${stajlar.length > 0 && h`<ol class="mz-yol">${stajlar.map((t) => h`<li><h3>${kisaAd(t)}</h3><div>${stajSatiri(t)}</div></li>`)}</ol>`}${satirlar([...engel, ...bilgi])}<p class="dp-bilgi">Orb’un hesabı, okulun kararı değil.</p>${capVar && h`<div class="mz-ayar">${capSecimi}</div>`}`);
  if (!sinir && !a.enCok) return kart("Ne zaman mezun olmak istiyorsun?", h`<p>Bu programın dönemlik AKTS sınırı bilinmiyor. Kaç AKTS alacağını seç.</p>${ayarlar}`);

  const r = enErken(a), alt = mezunHesabi.altSinir(girdi(a, HEPSI)), S = SIMDIKI_DONEM, hal = (t) => (r.t <= t ? (engel.length ? ["belirsiz", "Belki"] : ["olur", "Olur"]) : alt.t > t ? ["olmaz", "Olmaz"] : ["belirsiz", "Belki"]);
  const n = Math.ceil(Number.isFinite(r.t) ? r.t : Number.isFinite(alt.t) ? alt.t : S + 6) - S, ilk = Math.max(1, n - 4), hedef = S + Math.min(Math.max(mz.hedef, ilk), ilk + 5), bitis = r.t <= hedef ? hedef : r.t, [renk, soz] = hal(hedef), plan = r.t < Infinity ? yolPlani(a, r, bitis) : {}, son = Math.max(S, ...Object.values(plan)), stajGec = Math.max(-1, ...stajlar) > son;
  const neden = renk === "olur" ? "" : renk === "olmaz" ? olmazSozu(a, hedef, alt) : r.t <= hedef ? "" : belkiSozu(a, hedef);
  const ust = h`<section class="kart"><header><h2>Ne zaman mezun olmak istiyorsun?</h2></header><div class="mz-ufuk" role="group" aria-label="Hedef">${Array.from({ length: 6 }, (_, i) => ilk + i).map((x) => h`<button type="button" id="ufuk-${x}" data-eylem="mz-hedef" data-n="${x}" title="${kisaAd(S + x)} sonu" aria-pressed="${String(S + x === hedef)}"><b>${sayi(x / 2)} yıl</b><em class="${hal(S + x)[0]}">${hal(S + x)[1]}</em></button>`)}</div>
      <div class="mz-sonuc" aria-live="polite"><h3><span class="${renk}">${soz}.</span> ${r.t === Infinity ? "Bitiren bir sıra bulunamadı." : r.t <= hedef ? `${kisaAd(son)} sonunda ${stajGec ? "derslerin bitiyor" : "mezunsun"}.` : `${r.t <= alt.t ? "En" : "Eldeki bilgiyle en"} erken ${kisaAd(r.t)}.`}</h3>${neden && h`<p class="soluk">${neden}</p>`}${stajGec && h`<p class="soluk">Staj ${kisaAd(Math.max(...stajlar))} sonuna kalıyor.</p>`}${[...engel, ...bilgi].map((s) => h`<p class="soluk">${s}</p>`)}</div>${ayarlar}</section>`;
  const gecmisYok = ["Güz", "Bahar", ...(a.yaz ? ["Yaz"] : [])].map((m) => yakinDonemler().find((d) => d.slice(10) === m)).filter((d) => d && !k.gecmis.some((x) => gecmisDonem(x) === d && !x.okunan) && okunmayanlar(d, a.cap).length), yazYok = a.yaz > 0 && !yazOkundu(), okunacak = yazYok ? gecmisYok.at(-1) : gecmisYok[0];
  const kaynak = h`<p class="dp-bilgi">${yazYok ? "Yaz okulunda hangi derslerin açıldığı okunmadı, hesapta yok." : gecmisYok.length ? `Tahmin: ${yaziyla(gecmisYok.map(donemYaz))} tam okunmadı, müfredata göre. Değişebilir.` : "Tahmin: eski dönemlere göre, değişebilir."}${okunacak && okumaSorunu(okunacak)}</p>${okunacak && h`<p class="dugmeler">${okuDugmesi(okunacak)}</p>`}`;
  const gorulmedi = v.dersler.filter((d) => d.gorulmedi).map((d) => d.kod), bilinmeyen = v.dersler.filter((d) => d.bilinmeyen).map((d) => d.kod), sinirda = v.dersler.filter((d) => d.gecis).map((d) => d.kod);
  const alt_ = h`<section class="kart">${r.t < Infinity && h`<details class="yalin" data-kutu="mz-olasi" ${acikKutular.get("mz-olasi") && h`open`}><summary id="mz-olasi-ac">Ya şöyle olursa?</summary>${acikKutular.get("mz-olasi") ? olasilar(a, r) : h`<p class="soluk" id="mz-bekle">Hesaplanıyor…</p>`}</details>`}
    <details class="yalin" data-kutu="mz-neye" ${acikKutular.get("mz-neye") && h`open`}><summary>Hesabın sınırları</summary><ul class="mz-sinir"><li>Orb’un hesabı, okulun kararı değil.</li><li>Bu dönemki dersleri geçeceğin varsayılıyor.</li><li>Sınıfın geçen dönem sayısından. Ortalama şartlarına bakılmıyor.</li><li>Seçmeli, havuz, tamamlayıcı ve dil dersleri her dönem alınabilir sayılıyor.</li><li>Staj ders sayılmıyor, AKTS’si dönem sınırına girmiyor. Yaz okuluyla çakışması hesapta yok.</li><li>Yaz okulunun AKTS sınırı bilinmiyor.</li>${kural() && h`<li>32 AKTS üstü danışman onayı ister.</li>`}${gorulmedi.length > 0 && h`<li>Eski dönemlerde görülmeyen, müfredattaki döneminde sayılan: ${yaziyla(gorulmedi)}</li>`}${bilinmeyen.length > 0 && h`<li>Koşulu hesaba giremeyen: ${yaziyla(bilinmeyen)}</li>`}${okunmadi.length > 0 && h`<li>Önkoşulu okunmayan: ${yaziyla(okunmadi)}</li>`}${sinirda.length > 0 && h`<li>Sınıf şartında sınıfın kesin bilinmeyen: ${yaziyla(sinirda)}</li>`}</ul></details></section>`;
  if (r.t === Infinity) return sayfa(h`${ust}${alt_}`);

  const o = girdi(a), risk = hazir(`risk${JSON.stringify(plan)}`, o, () => Object.fromEntries(v.dersler.map((d) => [d.kod, mezunHesabi.kalinca(o, plan, d.kod, son)]).filter(([, t]) => t > son)));
  const donemi = (t) => {
    const l = v.dersler.filter((d) => plan[d.kod] === t), gruplar = [...Map.groupBy(l, (d) => (d.yuva ? yuvaAdi(d.d) : d.kod)).entries()].sort((x, y) => x[1][0].yuva - y[1][0].yuva), sec = gruplar.find(([, g]) => g.some((d) => d.kod === mzDers))?.[1], riski = (g) => Math.max(...g.map((d) => risk[d.kod] ?? -1));
    return h`<li><h3>${kisaAd(t)}${l.length > 0 && h` <span>${l.reduce((x, d) => x + d.akts, 0)} AKTS</span>`}</h3><div>${stajSatiri(t)}${l.length > 0 && h`<ul>${gruplar.map(([ad, g]) => { const [{ kod, yuva: y }] = g, kritik = riski(g) > 0; return h`<li><button type="button" class="mz-cip ${kritik ? "kritik" : ""}" id="mz-${kimlik(kod)}" data-eylem="mz-ders" data-kod="${kod}" aria-expanded="${String(g === sec)}" title="${g.map((d) => adi(d.kod)).join(", ")}">${simge(kod)}${y ? `${ad}${g.length > 1 ? ` ×${g.length}` : ""}` : bitirmeMi(kod) ? `Bitirme · ${kod}` : kod}${kritik && h`<span class="gizli">, kalırsan uzar</span>`}</button></li>`; })}</ul>`}${sec && h`<p class="mz-ders" role="status"><strong>${sec.map((d) => adi(d.kod)).join(", ")}</strong>, ${sec.reduce((x, d) => x + d.akts, 0)} AKTS${riski(sec) > 0 && h`, <span class="olmaz">kalırsan ${uzamaSozu(riski(sec), son)}</span>`}</p>`}</div></li>`;
  };
  return sayfa(h`${ust}<section class="kart"><header><h2>Yol haritan</h2>${Object.keys(risk).length > 0 && h`<span class="mz-aciklama">Kalırsan uzar</span>`}</header><ol class="mz-yol">${[...new Set([...Object.values(plan), ...stajlar])].sort((x, y) => x - y).map(donemi)}</ol>
      <p class="dugmeler">${ilkBos() === planlananNo() && Object.values(plan).includes(ilkBos()) && h`<button type="button" class="dugme" id="mz-ekle" data-eylem="mz-ekle">${kisaAd(ilkBos())} derslerini planıma ekle</button>`}${son < DONEMLER.length && Object.values(plan).every((t) => !(t % 1)) && h`<button type="button" class="yazi" data-eylem="mz-senaryo">Senaryo yap</button>`}</p>${kaynak}</section>${alt_}`);
}
function olasilar(a, r) {
  const v = mezunVerisi(a.cap), t = (ek) => enErken({ ...a, ...ek }).t, sinir = girdi(a).sinir, capOkundu = okuma.cap && MUFREDAT.some((d) => d.program === 1), yazVar = yazOkundu();
  const l = [...v.suren.filter((d) => !d.yersiz && !stajMi(d.kod)).map((d) => [`${d.kod} kalırsa`, t({ kaldi: d.kod })]).filter(([, x]) => x > r.t), ...[30, 48].filter((n) => n !== sinir).map((n) => [`Dönemde ${n} AKTS`, t({ enCok: n })]), a.yaz ? ["Yaz okulu yok", t({ yaz: 0 })] : ["Yaz okulunda 2 ders", yazVar ? t({ yaz: 2 }) : null],
    capOkundu && (a.cap ? ["Çift ana dalsız", t({ cap: false })] : ["Çift ana dalla", t({ cap: true })]), ...(a.cap || a.enCok || !kural() ? [] : [["Ortalama 2,50 ve üstü", 2.5, 44], ["Ortalama 2,50 altı", 2, 38], ["Ortalama 2,00 altı", 0, 32]].filter(([, , n]) => n !== sinir).map(([ad, ort]) => [ad, t({ ort })]))].filter(Boolean);
  return h`<dl class="mz-olasi">${l.map(([ad, x]) => h`<div><dt>${ad}</dt><dd class="${x == null || x === r.t ? "soluk" : x > r.t ? "olmaz" : "olur"}">${x == null ? "Yaz dönemi okunmadı" : x === Infinity ? "Bitiren sıra yok" : kisaAd(x)}</dd></div>`)}</dl>`;
}
// Kapalı gelen hesap ancak açılınca yapılır.
document.addEventListener("toggle", ({ target: e }) => { if (e.dataset?.kutu === "mz-olasi" && e.open && document.getElementById("mz-bekle")) setTimeout(() => { acikKutular.set("mz-olasi", true); git(document.activeElement?.id); }, 30); }, true);

// ---------- Ortak saatler ----------
let kisi = null, orAcik = null, orHata = "", orKod = "", orGiris = { ad: "", kod: "", ne: "", yer: "", boy: 1 }; // kisi: bakılan arkadaşın anahtarı, null ben. orAcik: "kisi" ya da { gun, bas }. orKod: panoya yazılamayan kod
const haftaDonemi = () => mevsimKodu(AKADEMIK_OKUL, SIMDI); // HAFTALIK'ın dönemi, k.simdiki iki hafta geriden gelir. AKTIF_DONEM değil: IEULearn'ün numarası başka olabilir, kod iki öğrencide de aynı olmalı
const kodDonemi = (d) => donemYaz(`${d.slice(0, 4)}–${+d.slice(0, 4) + 1} ${MEVSIMLERI[d[5] - 1]}`), doluYolu = (gun, bas) => `${haftaDonemi()}|${gun}|${bas}`;
function arkadaslar() {
  const l = new Map();
  for (const [yol, a] of Object.entries(durum.arkadaslar ?? {}).filter(([yol, a]) => arkadasGecerliMi({ [yol]: a })).sort(([x, a], [y, b]) => a.an - b.an || (x < y ? -1 : 1))) { const c = programCoz(a.kod), ad = sade(a.ad); l.delete(ad); l.set(ad, { yol, ad: a.ad, donem: c.donem, eski: c.donem !== haftaDonemi(), program: c.program }); }
  return [...l.values()];
}
const adindakiler = (ad) => Object.fromEntries(Object.entries(durum.arkadaslar ?? {}).filter(([, a]) => typeof a?.ad === "string" && sade(a.ad) === sade(ad)));
const dolular = () => Object.entries(durum.doluSaat ?? {}).filter(([yol, x]) => yol.startsWith(`${haftaDonemi()}|`) && doluGecerliMi({ [yol]: x })).map(([yol, x]) => { const [, gun, bas] = yol.split("|").map(Number); return { kod: x.ad, yer: x.yer, gun, bas, boy: x.boy, benim: true }; });
// dersler boşsa program bilinmiyor demektir: OBS okunmadı ya da bu dönemi göstermiyor. O zaman kimse için "boş" denmez.
function haftam() {
  const l = (okunmus("obs") ? HAFTALIK.filter(dersin()) : []).map((x) => ({ kod: dersBul(x.ders).kod, yer: x.yer === "derslik yazmıyor" ? "" : x.yer, saat: `${x.bas}–${x.bit}`, x, ...saatYeri(x) })), dersler = l.filter((x) => x.boy);
  return { dersler, disarida: l.filter((x) => !x.boy), hepsi: [...dersler, ...dolular()] };
}
function ortakIzgara(l, bos, son, ben) {
  const sonu = (x) => dersSaati(x.bas + x.boy - 1, SAAT_ARASI - 10), kutusu = (x) => {
    const saat = x.saat ?? `${dersSaati(x.bas)}–${sonu(x)}`, ic = h`<strong>${x.kod}</strong>${x.yer && h`<small>${x.yer}</small>`}<span class="gizli">${saat}</span>`, ek = h`class="ders-kutu" style="--d:${x.benim || x.kod === "Dolu" ? "var(--soluk)" : bolumRengi(x.kod)}" title="${x.kod}, ${saat}"`;
    return x.benim ? h`<button type="button" id="or-${x.gun}-${x.bas}" data-eylem="or-saat" data-gun="${x.gun}" data-bas="${x.bas}" ${ek}>${ic}</button>` : h`<div ${ek}>${ic}</div>`;
  };
  return h`<div class="or-kaydir" role="region" aria-labelledby="or-baslik" tabindex="0"><div class="or-hafta" style="--son:${son};--sutun:${[1, 2, 3, 4, 5, 6, 7].map((g) => (g < 6 || l.some((x) => x.gun === g) ? "minmax(0,1fr)" : "minmax(0,var(--hs))")).join(" ")}">${Array.from({ length: son }, (_, i) => h`<span class="saat" aria-hidden="true" style="grid-row:${i + 2}">${dersSaati(i)}</span>`)}
    ${GUN.slice(1).map((ad, n) => {
      const g = n + 1, kumeler = []; for (const x of l.filter((y) => y.gun === g).sort((a, b) => a.bas - b.bas)) { const o = kumeler.at(-1); if (o && x.bas < o.son) { o.l.push(x); o.son = Math.max(o.son, x.bas + x.boy); } else kumeler.push({ bas: x.bas, son: x.bas + x.boy, l: [x] }); } // çakışanlar aynı kutuda alt alta
      return h`<section class="or-gun" style="grid-column:${g + 1}"><h3><span aria-hidden="true">${KISA_GUN[g]}</span><span class="gizli">${ad}</span></h3><ul>${Array.from({ length: son }, (_, i) => {
        const o = kumeler.find((x) => x.bas <= i && i < x.son), ortak = bos[n] & (1 << i), saat = dersSaati(i); if (o) return o.bas === i && h`<li class="dolu" style="grid-row:${i + 1}/${o.son + 1}">${o.l.map(kutusu)}</li>`;
        return h`<li class="${ortak ? "ortak" : "bosluk"}" style="grid-row:${i + 1}">${ben ? h`<button type="button" id="or-${g}-${i}" data-eylem="or-saat" data-gun="${g}" data-bas="${i}" aria-label="${ad} ${saat}${ortak ? ", hepiniz boş" : ""}: ekle"></button>` : ortak ? h`<span class="gizli">${saat} hepiniz boş</span>` : ""}</li>`;
      })}</ul></section>`;
    })}</div></div>`;
}
function saatFormu(hepsi) {
  const { gun, bas } = orAcik, eski = hepsi.find((x) => x.benim && x.gun === gun && x.bas === bas), dolu = programMaskesi(hepsi.filter((x) => x !== eski))[gun - 1], boylar = [1, 2, 3, 4].filter((n) => bas + n <= SAAT_SAYISI && (n === 1 || n === eski?.boy || !(dolu & (((1 << n) - 1) << bas))));
  return h`<form class="or-form" id="or-form" aria-label="${GUN[gun]} ${dersSaati(bas)}"><strong>${KISA_GUN[gun]} ${dersSaati(bas)}</strong><input type="text" id="or-ne" aria-label="Ne" placeholder="Ne? Spor, kütüphane…" value="${orGiris.ne}" maxlength="${METIN_BOYU}" autocomplete="off"><input type="text" id="or-yer" aria-label="Yer" placeholder="Yer" value="${orGiris.yer}" maxlength="${METIN_BOYU}" autocomplete="off"><select id="or-boy" aria-label="Kaç ders saati">${boylar.map((n) => h`<option value="${n}" ${n === +orGiris.boy && h`selected`}>${n} saat</option>`)}</select><button class="dugme">${eski ? "Kaydet" : "Ekle"}</button>${eski && h`<button type="button" class="yazi kirmizi" id="or-cikar" data-eylem="or-cikar">Sil</button>`}<button type="button" class="yazi" id="or-kapat" data-eylem="or-kapat">Vazgeç</button></form>`;
}
function ortakSayfasi() {
  const kisiler = arkadaslar(), acik = kisiler.find((x) => x.yol === kisi), { dersler, disarida, hepsi } = haftam(), tam = dersler.length > 0 && !HAFTA_EKSIK.length, guncel = kisiler.filter((x) => !x.eski), eskiler = kisiler.filter((x) => x.eski), programlar = [hepsi, ...guncel.map((x) => x.program)]; if (!acik) kisi = null;
  const bos_ = tam && guncel.length ? ortakBos(programlar) : bosMaske(), son = Math.max(10, ...programlar.flat().map((x) => x.bas + x.boy)), eklenen = hepsi.length > dersler.length;
  const cip = (yol, ad, i) => h`<button type="button" class="dp-cip" id="kisi-${i}" data-eylem="or-kisi" data-kisi="${yol}" aria-pressed="${String(yol === (kisi ?? ""))}">${ad}</button>`;
  return h`<div class="dp dp-sira">${sayfalar("ortak")}${not(["obs"])}<section class="kart"><h2 class="gizli" id="or-baslik">${acik ? `${acik.ad}, program` : "Programım"}</h2>
    <div class="or-ust"><div class="dp-cipler" role="group" aria-label="Kimin programı">${cip("", "Ben", 0)}${kisiler.map((x, i) => cip(x.yol, x.ad, i + 1))}<button type="button" class="dp-cip" id="or-ac" data-eylem="or-ac" aria-expanded="${String(orAcik === "kisi")}" aria-label="Arkadaş ekle">+</button></div>
      ${acik ? h`<button type="button" class="yazi" id="or-sil" data-eylem="or-sil" aria-label="${acik.ad}: sil">Sil</button>` : tam && h`<div class="or-kopya"><button type="button" class="yazi" id="or-kopyala" data-eylem="or-kopyala" aria-describedby="or-icerik">Kodumu kopyala</button><small id="or-icerik">Kodda: dersler, sınıflar, saatler${eklenen && ". Eklediklerin “Dolu” yazar"}</small></div>`}</div>
    ${orKod && tam && !acik && h`<input type="text" class="or-kodum" id="or-kodum" aria-label="Kodum" value="${orKod}" readonly>`}
    ${orAcik === "kisi" && h`<form class="or-form" id="or-form" aria-label="Arkadaş ekle"><input type="text" id="or-ad" aria-label="Arkadaşının adı" placeholder="Adı" value="${orGiris.ad}" maxlength="${METIN_BOYU}" autocomplete="off"><input type="text" id="or-kod" aria-label="Gönderdiği kod" placeholder="Gönderdiği kod" value="${orGiris.kod}" autocomplete="off" spellcheck="false"><button class="dugme">Ekle</button><button type="button" class="yazi" id="or-kapat" data-eylem="or-kapat">Vazgeç</button></form>`}
    ${orAcik?.gun && !acik && dersler.length > 0 && saatFormu(hepsi)}${orHata && h`<p class="or-hata" role="alert">${orHata}</p>`}
    ${acik?.eski ? h`<p class="bos">Bu kod ${kodDonemi(acik.donem)} döneminin. Yenisini isteyip aynı adla ekle.</p>` : !acik && !dersler.length ? bos(["obs"], "OBS’de bu dönemin ders programı yok.") : ortakIzgara(acik ? acik.program : hepsi, bos_, son, !acik)}
    ${bos_.some(Boolean) && !acik?.eski && h`<p class="or-aciklama">Hepiniz boş</p>`}${acik && !acik.eski && !dersler.length && h`<p class="dp-bilgi">Ders programın okunmadan ortak saatler görünmez.</p>`}${dersler.length > 0 && !tam && h`<p class="dp-bilgi">${yaziyla(HAFTA_EKSIK.filter(Boolean)) || "Ders"} programın tam okunmadan ortak saatler ve kodun çıkmaz.</p>`}
    ${!acik && disarida.length > 0 && h`<p class="dp-bilgi">Tabloya sığmayan: ${disarida.map(({ kod, x }) => `${kod} ${saatSozu([{ ...x, gun: x.gun || 7 }])}`).join(", ")}</p>`}${!acik?.eski && eskiler.length > 0 && h`<p class="dp-bilgi">Kodu eski, hesapta yok: ${eskiler.map((x) => x.ad).join(", ")}</p>`}</section></div>`;
}

// ---------- Eylemler ----------
const git = (id) => { if (id) odakIste = id; ciz(); }, bosRenk = () => { const i = DERS_RENKLERI.findIndex((_, r) => !plan.some((p) => p.renk === r)); return i < 0 ? plan.length % DERS_RENKLERI.length : i; }, secimsiz = { sube: null, donem: null, saatler: [], hoca: "" };
const eylem = (ad, f) => { EYLEMLER[ad] = (veri, e) => { kur(); return f(veri, e); }; }; // başka sekme ya da yeni liste planı değiştirmiş olabilir
const degistirAyar = (f, odak) => { isle((_, a) => f(a)); git(odak); soyle.textContent = programSozu(hesapla()); };
eylem("dp-ekle", ({ kod }, e) => {
  if (bul(kod)) return ciz(); const sonraki = e.closest("li").nextElementSibling?.querySelector("button")?.id, y = yuva;
  const geri = isle((l) => { delete l[y]; l[kod] = { ...secimsiz, renk: bosRenk(), an: Date.now(), ...(y && { yuva: y }), gorulen: kaynakIzi(kod) }; }); // yuvanın kendisi plandaysa (ilk taslak) yerini ders alır
  if (y) { yuva = null; aranan = ""; } if (!bakilan) ekliyor = true; const on = onHali(kod); git(y ? "dp-ara" : sonraki ?? "dp-ara"); bildir(`${kod} eklendi. ${on?.tur === "eksik" ? `${on.soz}. ` : ""}${dersi({ kod }) ? programSozu(hesapla()) : "Saati belli değil."}`, geri);
  if (!bakilan && !(kod in KATALOG_AKTS)) yenile().then(() => { if (document.activeElement?.id === "dp-ara") tazele(); }); // AKTS'si ve önkoşulu katalogdan. Odak arama kutusundayken kendiliğinden çizim bekliyor
});
eylem("dp-cikar", ({ kod }, e) => { if (!bul(kod)) return ciz(); const li = e.closest(".dp-ders"), geri = isle((l) => { delete l[kod]; }); git((li?.nextElementSibling ?? li?.previousElementSibling)?.querySelector("summary").id ?? "dp-donem"); bildir(`${kod} çıkarıldı.`, geri); }); // odak arama kutusuna geçse telefonda klavye açılırdı
eylem("dp-gizle", ({ kod }) => { if (bul(kod)) isle((l) => { l[kod] = { ...l[kod], gizli: !l[kod].gizli }; }); git(`gizle-${kimlik(kod)}`); soyle.textContent = programSozu(hesapla()); });
eylem("dp-ele", ({ kod, no }, e) => {
  const p = bul(kod), s = p && dersi(p)?.subeler[no]; if (!s) return ciz(); const elendi = elenenler(p).includes(no);
  isle((l) => { const { [no]: _, ...elenen } = l[kod].elenen ?? {}; l[kod] = { ...l[kod], ...(!elendi && p.sube === no && secimsiz), elenen: elendi ? elenen : { ...elenen, [no]: saatIzi(s.bloklar) } }; }); git(e.id); soyle.textContent = programSozu(hesapla());
});
eylem("dp-goster", ({ kod }) => { ekliyor = false; acikKutular.set(`dp:${kod}`, true); git(`dp-${kimlik(kod)}`); document.getElementById(`dp-${kimlik(kod)}`)?.scrollIntoView({ block: "center" }); });
eylem("dp-tumu", ({ id }, e) => { tumu = !!id; git(e.id); });
eylem("dp-yuva", ({ kod }) => { yuva = kod; ekliyor = true; aranan = ""; git("dp-ara"); });
eylem("dp-gez", ({ yon }, e) => { const n = hesapla(), no = Math.max(0, Math.min(n.liste.length - 1, n.no + +yon)); isle((_, a) => { a.no = no; }); git(no === 0 ? "dp-ileri" : no === n.liste.length - 1 ? "dp-geri" : e.id); });
eylem("dp-gun", ({ gun }, e) => degistirAyar((a) => { a.kapali = a.kapali.with(gun, a.kapali[gun] === TAM_GUN ? 0 : TAM_GUN); }, e.id));
eylem("dp-hucre", ({ gun, saat }, e) => degistirAyar((a) => { if (+saat < a.erken) a.erken = 0; else if (+saat >= a.gec) a.gec = SAAT_SAYISI; else a.kapali = a.kapali.with(gun, a.kapali[gun] ^ (1 << saat)); }, e.id));
eylem("dp-ac", () => { suzAcik = true; degistirAyar((a) => Object.assign(a, BOS_AYAR(), { sirala: a.sirala }), "dp-suz"); });
eylem("dp-suz", (_, e) => { suzAcik = !suzAcik; git(e.id); });
eylem("dp-plan", ({ no }, e) => { secilen = +no; yuva = null; git(e.id); });
eylem("dp-yeni", () => { const no = nolar.at(-1) + 1, once = secilen; if (no > 99) return; degistir((d) => { for (const p of plan) (d.donemPlani ??= {})[planYolu(p.kod, no)] = structuredClone(d.donemPlani[planYolu(p.kod)]); (d.planAyari ??= {})[ayarYolu(no)] = structuredClone(ayar); }); secilen = no; git(`plan-no-${no}`); bildir(`Plan ${no} açıldı, Plan ${once} kopyalandı.`); });
eylem("dp-sil", () => {
  const no = secilen, dersler = Object.fromEntries(plan.map((p) => [planYolu(p.kod), durum.donemPlani[planYolu(p.kod)]])), yol = ayarYolu(), a = ayar;
  degistir((d) => { for (const y in dersler) delete d.donemPlani[y]; delete d.planAyari?.[yol]; }); secilen = nolar[nolar.indexOf(no) - 1] ?? 1; git(`plan-no-${secilen}`); bildir(`Plan ${no} silindi.`, () => { degistir((d) => { Object.assign((d.donemPlani ??= {}), dersler); (d.planAyari ??= {})[yol] = a; }); secilen = no; });
});
eylem("dp-haber", () => { isle((l, a) => { a.no = ayar.no; for (const kod in l) if (l[kod].gorulen) l[kod] = { ...l[kod], gorulen: kaynakIzi(kod) }; }); git("dp-donem"); });
eylem("dp-ac-ekle", () => { ekliyor = true; git("dp-ara"); });
eylem("dp-bitti", () => { if (yuva) yuva = null; else ekliyor = false; aranan = ""; git(ekleAcik() ? "dp-ara" : "dp-ac-ekle"); });
eylem("dp-don", () => { bakilan = yuva = null; aranan = ""; git("dp-donem"); });
eylem("dp-eski", async ({ donem }) => {
  if (ornek) return bildir("Örnekte okul sistemleri okunmaz."); if (eklentiEski) return bildir("Eklenti güncellendi. Devam etmek için sayfayı yenile."); if (suren.has(donem)) return;
  const eski = sorunlu.get(donem); suren.add(donem); kacSinif.delete(donem); sorunlu.delete(donem); git(document.activeElement?.id || "eski-getir");
  // Önce OBS'de açık olan numara, sonra öteki: Orb kendisi geçer ve döner (baglanti.js, gecmisOku). Geçemezse öğrenciden istenir.
  let r = { hal: "guncel" }; try { const no = await obsNumarasi().catch(() => null), p = no ? programNo(no) : okunmayanlar(donem)[0], l = p < 0 ? [] : okunacakSiniflar(donem, p); kacSinif.set(donem, kalanSinif(donem)); if (l.length) r = await gecmisiGetir(donem.replace("–", "-"), l);
    if (no && p >= 0) for (const q of okunmayanlar(donem).filter((q) => q !== p && NUMARALAR[q])) { if (!["guncel", "okunamadi"].includes(r.hal)) break; const y = await gecmisiGetir(donem.replace("–", "-"), okunacakSiniflar(donem, q), NUMARALAR[q]); if (y.hal !== "guncel") r = y.hal === "numara" ? { ...y, eksik: PROGRAMLAR[q] } : y; } } finally { suren.delete(donem); }
  const [kalan] = okunmayanlar(donem); if (r.hal === "guncel" && kalan != null) r = { hal: "numara", eksik: PROGRAMLAR[kalan] };
  if (["mesgul", "eklenti"].includes(r.hal)) { if (eski) sorunlu.set(donem, eski); if (r.hal === "mesgul") bildir(MESGUL); return ciz(); }
  if (r.hal !== "guncel") sorunlu.set(donem, r); kur(); if (planAcik()) ciz();
  bildir(r.hal === "guncel" ? `${donemYaz(donem)} okundu.` : `${donemYaz(donem)} ${okunanVar(donem) ? "tam okunamadı" : "okunamadı"}. OBS: ${kucuk(halSozu("obs", r.hal, r.eksik).etiket)}.`);
});
eylem("mz-hedef", ({ n }, e) => { mz.hedef = +n; git(e.id); });
eylem("mz-ders", ({ kod }, e) => { mzDers = mzDers === kod ? null : kod; git(e.id); });
const sonYol = () => { mzVeri = new Map(); const a = { cap: okuma.cap && mz.cap, yaz: mz.yaz, enCok: mz.enCok }, r = enErken(a), hedef = SIMDIKI_DONEM + +kok.querySelector('.mz-ufuk [aria-pressed="true"]').dataset.n, bitis = Math.max(r.t, hedef); return { bitis, plan: yolPlani(a, r, bitis), dersler: mezunVerisi(a.cap).dersler }; };
eylem("mz-ekle", () => {
  bakilan = null; kur(); const { plan: yol, dersler } = sonYol(), l = dersler.filter((d) => yol[d.kod] === planlananNo()), yeni = l.filter((d) => !d.yuva && !bul(d.kod)), sec = l.filter((d) => d.yuva && !plan.some((p) => p.yuva === d.kod)).length, renkler = plan.map((p) => p.renk);
  const geri = isle((x) => { yeni.forEach((d, i) => { const bosta = DERS_RENKLERI.findIndex((_, r) => !renkler.includes(r)), renk = bosta < 0 ? renkler.length % DERS_RENKLERI.length : bosta; renkler.push(renk); x[d.kod] = { ...secimsiz, renk, an: Date.now() + i, gorulen: kaynakIzi(d.kod) }; }); });
  ekliyor = false; yuva = null; location.hash = "#takvim/plan"; bildir(`${yeni.length ? `${yeni.length} ders planına eklendi.` : "Dersler zaten planında."}${sec ? ` Seçmeli ${sec} dersi sen seç.` : ""}`, yeni.length ? geri : undefined);
});
eylem("mz-senaryo", () => { const { plan: yol, bitis } = sonYol(); planYaz((_, d) => { const n = 1 + Math.max(0, ...d.planlar.map((p) => +p.id.slice(1))); d.planlar.push({ id: `p${n}`, ad: `Mezuniyet, ${kisaAd(bitis)}`, kalan: "", ders: Object.fromEntries(Object.entries(yol).map(([kod, donem]) => [kod, { donem }])), tekrar: {} }); d.plan = `p${n}`; }); senaryoAcik = true; location.hash = "#notlar/mufredat"; });
eylem("dp-resim", () => {
  const s = hesapla().secili, c = document.createElement("canvas"), b = c.getContext("2d"), G = 170, Y = 54, son = Math.max(9, ...Object.values(s.sec).flatMap((g) => g.maske.map((m) => 32 - Math.clz32(m)))), yaz = (metin, x, y, renk, yazi) => { b.fillStyle = renk; b.font = `${yazi} Inter, sans-serif`; b.fillText(metin, x, y); };
  c.width = 90 + 7 * G; c.height = 120 + son * Y; b.fillStyle = "#fff"; b.fillRect(0, 0, c.width, c.height); yaz(bakilan ? donemYaz(bakilan) : `${donemYaz(k.siradaki)} planı`, 20, 38, "#1d1d1b", "600 24px"); KISA_GUN.slice(1).forEach((ad, g) => yaz(ad, 78 + g * G, 82, "#1d1d1b", "600 16px"));
  for (let i = 0; i < son; i++) { b.fillStyle = "#e6e6ea"; b.fillRect(20, 94 + i * Y, c.width - 40, 1); yaz(dersSaati(i), 20, 112 + i * Y, "#62626a", "14px"); }
  for (const [kod, g] of Object.entries(s.sec)) for (const o of coz.dersler[kod].subeler[g.subeler[0]].bloklar) { const x = 74 + (o.gun - 1) * G, y = 96 + ((saatDk(o.bas) - ILK_SAAT) / SAAT_ARASI) * Y; b.fillStyle = DERS_RENKLERI[bul(kod).renk]; b.fillRect(x, y, G - 8, ((saatDk(o.bit) + 10 - saatDk(o.bas)) / SAAT_ARASI) * Y - 4); yaz(kod, x + 10, y + 21, "#fff", "600 16px"); yaz(`Şube ${g.subeler[0]}, ${o.bas}`, x + 10, y + 40, "#fff", "13px"); }
  c.toBlob((r) => dosyaIndir("ders-programim.png", r, "image/png"));
});
const orKapat = () => { orAcik = null; orHata = orKod = ""; };
eylem("or-kisi", ({ kisi: yol }, e) => { kisi = yol || null; orKapat(); git(e.id); });
eylem("or-ac", () => { const ac = orAcik !== "kisi"; orKapat(); if (ac) orAcik = "kisi"; git(ac ? "or-ad" : "or-ac"); });
eylem("or-kapat", () => { const odak = orAcik?.gun ? `or-${orAcik.gun}-${orAcik.bas}` : "or-ac"; orKapat(); git(odak); });
eylem("or-saat", ({ gun, bas }) => { const x = durum.doluSaat?.[doluYolu(gun, bas)]; orKapat(); orAcik = { gun: +gun, bas: +bas }; Object.assign(orGiris, { ne: x?.ad ?? "", yer: x?.yer ?? "", boy: x?.boy ?? 1 }); git("or-ne"); });
const doluYaz = (yol, x) => degistir((d) => { if (x) (d.doluSaat ??= {})[yol] = x; else delete d.doluSaat?.[yol]; }), arkadasYaz = (ad, kayitlar) => degistir((d) => { for (const yol in adindakiler(ad)) delete d.arkadaslar[yol]; Object.assign((d.arkadaslar ??= {}), kayitlar); }); // o addakilerin hepsinin yerine
eylem("or-cikar", () => { if (!orAcik?.gun) return ciz(); const { gun, bas } = orAcik, yol = doluYolu(gun, bas), eski = durum.doluSaat?.[yol]; orKapat(); if (eski) doluYaz(yol); git(`or-${gun}-${bas}`); if (eski) bildir(`${eski.ad} silindi.`, () => doluYaz(yol, eski)); });
eylem("or-sil", () => { const ad = durum.arkadaslar?.[kisi]?.ad, eski = ad && adindakiler(ad); kisi = null; orKapat(); if (ad) arkadasYaz(ad); git("kisi-0"); if (ad) bildir(`${ad} silindi.`, () => arkadasYaz(ad, eski)); });
eylem("or-kopyala", async () => {
  const { dersler, hepsi } = haftam(); if (!dersler.length || HAFTA_EKSIK.length) return ciz(); const kod = programKodu(haftaDonemi(), hepsi.map((x) => (x.benim ? { ...x, kod: "Dolu", yer: "" } : x)));
  try { await navigator.clipboard.writeText(kod); orKod = ""; bildir("Kod kopyalandı. Arkadaşına gönder."); } catch { orKod = kod; git("or-kodum"); document.getElementById("or-kodum")?.select(); bildir("Kopyalanamadı. Kod seçildi, elle kopyala."); }
});
document.addEventListener("submit", ({ target: f }) => {
  if (f.id !== "or-form") return; kur(); const hata = (soz, odak) => { orHata = soz; git(odak); };
  if (orAcik === "kisi") {
    const ad = temizMetin(orGiris.ad), c = programCoz(orGiris.kod); if (!ad) return hata("Adını yaz.", "or-ad"); if (!c) return hata("Kod eksik ya da yanlış.", "or-kod"); if (c.donem !== haftaDonemi()) return hata(`Bu kod ${kodDonemi(c.donem)} döneminin.`, "or-kod");
    const eski = adindakiler(ad), [once] = Object.keys(eski), yol = KIMLIK.test(once) ? once : crypto.randomUUID(); arkadasYaz(ad, { [yol]: { ad, kod: c.kod, an: Date.now() } }); kisi = yol; orGiris.ad = orGiris.kod = ""; orKapat();
    git(`kisi-${arkadaslar().findIndex((x) => x.yol === yol) + 1}`); return bildir(once ? `${ad} yenilendi.` : `${ad} eklendi.`, once && (() => arkadasYaz(ad, eski)));
  }
  if (!orAcik) return ciz(); const { gun, bas } = orAcik, eski = durum.doluSaat?.[doluYolu(gun, bas)], ad = temizMetin(orGiris.ne); if (!ad) return hata("Ne olduğunu yaz.", "or-ne");
  doluYaz(doluYolu(gun, bas), { ad, yer: temizMetin(orGiris.yer), boy: +document.getElementById("or-boy").value }); orKapat(); git(`or-${gun}-${bas}`); bildir(`${ad} ${eski ? "kaydedildi" : "eklendi"}.`);
});
document.addEventListener("input", ({ target: e }) => {
  if (e.closest("#or-form")) orGiris[e.id.slice(3)] = e.value;
  if (e.id === "dp-ara") { kur(); aranan = e.value; document.getElementById("dp-ekler").innerHTML = ekListesi(); }
  const kod = e.dataset.dpSubeAra; if (kod) { kur(); subeSoz.set(kod, e.value); const p = bul(kod); if (!p || !dersi(p)) return ciz(); const yer = document.createElement("div"); yer.innerHTML = subeSecimi(p, p.gizli ? null : gosterilen(p, hesapla())); document.getElementById(`dp-subeler-${kimlik(kod)}`).replaceWith(yer.querySelector("fieldset")); }
});
document.addEventListener("change", ({ target: e }) => {
  if (e.name?.startsWith("dp-sube:")) {
    kur(); const kod = e.name.slice(8), p = bul(kod), ders = p && dersi(p), s = ders?.subeler[e.value];
    if (p && (s || !e.value)) isle((l) => { const { [e.value]: _, ...elenen } = l[kod].elenen ?? {}; l[kod] = { ...l[kod], ...(s ? { sube: e.value, donem: ders.donem, saatler: s.bloklar.map(({ gun, bas, bit }) => ({ gun, bas, bit })), hoca: s.hoca } : secimsiz), elenen }; }); // bu arada ders çıkarılmış ya da liste değişmiş olabilir
    git(e.id); soyle.textContent = programSozu(hesapla()); return;
  }
  const f = { "dp-donem": () => { bakilan = e.value || null; yuva = null; aranan = ""; }, "dp-bolum": () => { bolumSec = e.value; }, "dp-sirala": () => isle((_, a) => { a.sirala = e.value; }), "dp-erken": () => isle((_, a) => { a.erken = +e.value; }), "dp-gec": () => isle((_, a) => { a.gec = +e.value; }), "mz-encok": () => { mz.enCok = +e.value; }, "mz-yaz": () => { mz.yaz = +e.value; }, "mz-cap": () => { mz.cap = e.checked; } }[e.id];
  if (f) { kur(); f(); git(e.id); }
});

// ---------- Dönem bitince Bugün ----------
// Derslerin bittiği günden yeni dönemin dersleri başlayana kadar "Ders programı" kartında (arayuz.js, programKarti). Tarihler akademik takvimden, geçmiş olan yazılmaz.
function davet() {
  kur(); const gunu = (ad) => { const a = akademikSatir(akademikTur()).find((x) => x.donem === k.siradaki && ad.test(x.ad) && x.bas >= isoGun(SIMDI)); return a && `${gunAy(a.bas).replace(" ", "\u00a0")} ${gunAdi(a.bas)}`; }, kayit = gunu(/^ders kayıt/i), ders = gunu(/^derslerin başlaması/i), ad = k.siradaki.slice(10);
  return h`<p>${k.simdiki.slice(10)} dersleri bitti.${kayit ? ` ${ad} ders kayıtları ${kayit}${ders ? `, dersler ${ders}` : ""} başlıyor.` : ders ? ` ${ad} dersleri ${ders} başlıyor.` : ""}</p><p class="dugmeler"><a class="dugme" href="#takvim/plan">Gelecek dönemi planla</a></p>`;
}

// Anahtarı ve alanları tutmayan kayıt: yedekteyse dosya yüklenmez (arayuz.js, yedekOku), depodaysa atlanır (kur). elenen ve sonrası ilk taslağın kayıtlarında yok.
const SAAT = /^([01]\d|2[0-3]):[0-5]\d$/, DONEM_ADI = /^\d{4}–\d{4} (Güz|Bahar|Yaz)$/, yazili = (x, re) => typeof x === "string" && re.test(x), KIMLIK = /^[\da-f-]{36}$/, yoksa = (x, f) => x === undefined || f(x);
const gecerliMi = (x) => Object.entries(x).every(([yol, p]) => /^\d{4}–\d{4} (Güz|Bahar)\|[\p{Lu}\d][^|]{1,39}(\|([2-9]|[1-9]\d))?$/u.test(yol) && turu(p) === "object" && (p.sube === null || yazili(p.sube, /^\d+$/)) && (p.donem === null || yazili(p.donem, DONEM_ADI)) && typeof p.hoca === "string" && Number.isInteger(p.renk) && p.renk in DERS_RENKLERI && Number.isFinite(p.an)
  && Array.isArray(p.saatler) && p.saatler.every((b) => Number.isInteger(b?.gun) && b.gun > 0 && b.gun < 8 && yazili(b.bas, SAAT) && yazili(b.bit, SAAT) && b.bas < b.bit)
  && yoksa(p.elenen, (e) => turu(e) === "object" && Object.entries(e).every(([no, iz]) => /^\d+$/.test(no) && typeof iz === "string")) && yoksa(p.gizli, (g) => typeof g === "boolean") && yoksa(p.yuva, (y) => typeof y === "string" && !!yuvaTuru(y)) && yoksa(p.gorulen, (g) => yazili(g, /^[LT]/)));
const arada = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const ayarGecerliMi = (x) => Object.entries(x).every(([yol, a]) => /^\d{4}–\d{4} (Güz|Bahar)\|[1-9]\d?$/.test(yol) && turu(a) === "object" && Array.isArray(a.kapali) && a.kapali.length === 7 && a.kapali.every((m) => arada(m, 0, TAM_GUN)) && arada(a.erken, 0, SAAT_SAYISI) && arada(a.gec, 0, SAAT_SAYISI) && Object.hasOwn(SIRALAR, a.sirala) && arada(a.no, 0, 1e6));
const arkadasGecerliMi = (x) => Object.entries(x).every(([yol, a]) => turu(a) === "object" && typeof a.ad === "string" && !!a.ad && temizMetin(a.ad) === a.ad && KIMLIK.test(yol) && Number.isFinite(a.an) && !!programCoz(a.kod));
const doluGecerliMi = (x) => Object.entries(x).every(([yol, a]) => /^20\d\d-[123]\|[1-7]\|\d{1,2}$/.test(yol) && turu(a) === "object" && [a.ad, a.yer].every((s) => typeof s === "string" && temizMetin(s) === s) && !!a.ad && arada(a.boy, 1, 4) && +yol.split("|")[2] + a.boy <= SAAT_SAYISI);

return { sayfa: (alt) => { kur(); return alt === "mezuniyet" ? mezuniyetSayfasi() : alt === "ortak" ? ortakSayfasi() : planSayfasi(); }, davet, gecerliMi, ayarGecerliMi, arkadasGecerliMi, doluGecerliMi };
})();
