// Ders programı planlayıcısının hesapları. Sayfaya ve depoya dokunmaz.
// dersler: okulun listesindeki ya da geçmiş bir dönemdeki dersler, { "CE 221": { ad, subeler: { "1": { hoca, bloklar: [{ gun, bas, bit, yer }] } } } }. Okunmadıysa yok. plan: [{ kod, sube }], şubesi seçilmeyende sube null.

// Okulun listesi dönemini yazmıyor, öğrencinin simdiki dönemdeki haftasıyla karşılaştırılır (SON_HAFTA). Bir ders, bütün saatleri tek bir şubede varsa tutar. Saatin bloğun içine düşmesi yeter: OBS derslik değişince dersi ikiye bölüyor. Orada pazar 0, listede 7.
// Süren dönemde bir dersin saati değişmiş, biri de listede olmayabilir: iki dersin tutmaması yeni dönem demek değil. Tek ders rastgele de tutar. Listede olup saati tutmayan ders yoksa liste o bölümü yazmıyor olabilir.
// 8'den çok şubesi olan ders hemen her saatte tutar (ENG 101'in 75 şubesi var): tutması kanıt sayılmaz, hiçbirine tutmaması sayılır.
// okunamayan: listenin okunamayan satırları. Her biri, tutan bir dersi tutmuyor göstermiş olabilir: "yeni" denmeden o kadarı tutuyor sayılır.
// SFL okulun listesinde hiç yok (yabancı dil yuvası), olmaması bir şey göstermez.
function listeDonemi(dersler, haftalik, okunamayan = 0) {
  const l = Object.entries(Object.groupBy(haftalik.filter((x) => !/^SFL /.test(x.kod)), (x) => x.kod)).map(([kod, saatler]) => {
    const subeler = Object.values(dersler?.[kod]?.subeler ?? {}), tutar = subeler.some((s) => saatler.every((x) => s.bloklar.some((b) => b.gun % 7 === x.gun && b.bas <= x.bas && x.bas < b.bit)));
    return !subeler.length ? "yok" : !tutar ? "baska" : subeler.length > 8 ? "" : "tutar";
  }), say = (x) => l.filter((y) => y === x).length, tutan = say("tutar"), baska = say("baska"), tutmayan = baska + say("yok");
  if (tutan > 1 && tutan > tutmayan && tutmayan < 3) return "simdiki";
  return tutmayan - okunamayan > Math.max(2, tutan + okunamayan) && baska > okunamayan ? "yeni" : "belirsiz";
}

// ---------- Plandaki saatlerin kaynağı ----------
// k: { liste, eksik, hal, gecmis, simdiki, siradaki }. liste: okulun listesindeki dersler, okunmadıysa yok. eksik: listenin bazı satırları okunamadı. hal: listeDonemi. gecmis: GECMIS ve LISTELER. simdiki, siradaki: "2026–2027 Bahar".
// Plandaki ders burada { kod, sube, donem, saatler, hoca }: donem ve saatler, şube seçilirken hangi dönemin hangi saatleriydi. Okulun yeni listesindense donem null.

// Planlanan dönem, dersleri başlamış son dönemden sonraki: kayıt haftasında da gelecek dönem odur. aktif: "2026-1". Elde yalnızca yeni yılın takvimi varsa onun dersleri daha başlamamıştır. Yaz okulu sayılmaz, baharın içindedir. Hangi güne göre sorulduğu kur.js'te (planinDonemleri).
function planDonemleri(aktif, derslerinBasi, simdi) {
  const n = aktif.slice(0, 4) * 2 + (aktif[5] !== "1") - (simdi < derslerinBasi), ad = (n) => `${n >> 1}–${(n >> 1) + 1} ${n % 2 ? "Bahar" : "Güz"}`;
  return { simdiki: ad(n), siradaki: ad(n + 1) };
}

const saatDk = (s) => s.slice(0, 2) * 60 + +s.slice(3);
// OBS derslik değişince bloğu bölüyor, okulun listesi bölmüyor: karşılaştırmadan önce art arda gelenler birleşir. Depo alanların sırasını değiştirdiği için karşılaştırılan JSON değil, yazı.
function birlesikSaatler(bloklar) {
  const l = [];
  for (const { gun, bas, bit } of bloklar.toSorted((a, b) => a.gun - b.gun || a.bas.localeCompare(b.bas))) { const son = l.at(-1); if (son?.gun === gun && saatDk(bas) - saatDk(son.bit) <= 10) { if (bit > son.bit) son.bit = bit; } else l.push({ gun, bas, bit }); }
  return l;
}
const saatIzi = (bloklar) => birlesikSaatler(bloklar).map((b) => `${b.gun} ${b.bas} ${b.bit}`).join();

// Bu dönemin listesi gelecek dönemin saati değildir: adlar oradan gelir, saat gelmez.
const listedeki = (k, kod) => (k.liste?.[kod] && k.hal !== "simdiki" ? { ...k.liste[kod], donem: null } : undefined);
const listeKesin = (k) => k.hal === "yeni" && !k.eksik; // ancak o zaman bir derse "yok", bir şubeye "kalktı" denir
const gecmisDonem = (x) => x.donem.replace("-", "–"); // OBS'nin yazdığı "2025-2026 Bahar"
// Ders birden çok bölümün programında olabilir (çift ana dal), şubeleri birleşir.
function donemdeki(k, donem, kod) { const l = k.gecmis.filter((x) => gecmisDonem(x) === donem).flatMap((x) => x.dersler[kod] ?? []); return l.length ? { ad: l[0].ad, donem, subeler: Object.assign({}, ...l.map((d) => d.subeler)) } : undefined; }
const sonAyniMevsim = (k, kod) => [...new Set(k.gecmis.map(gecmisDonem))].filter((d) => d.slice(10) === k.siradaki.slice(10)).sort().reverse().map((d) => donemdeki(k, d, kod)).find(Boolean);
// Şubesi seçilmemiş dersin kaynağı: okulun gelecek dönem listesi, yoksa aynı mevsimin eldeki en yenisi.
const dersKaynagi = (k, kod) => listedeki(k, kod) ?? (listeKesin(k) ? undefined : sonAyniMevsim(k, kod));
// Şubesi seçilmiş ders seçildiği kaynakta kalır. Gelecek dönemin kendisi gelince ona geçer: okulun yeni listesi, geçmiş saatle duranlar için OBS'nin gelecek dönemi de. Kaynağı bu cihazda yoksa planda duran saatiyle gösterilir (GECMIS ve LISTELER senkrona girmiyor).
function planKaynagi(k, p) {
  const l = listedeki(k, p.kod), duran = { [p.sube]: { hoca: p.hoca, bloklar: p.saatler } }, saklanan = { donem: p.donem, subeler: duran, saklanan: true };
  if (p.sube == null || listeKesin(k)) return dersKaynagi(k, p.kod);
  if (p.donem && !(k.hal === "yeni" && l)) return donemdeki(k, k.siradaki, p.kod) ?? donemdeki(k, p.donem, p.kod) ?? saklanan;
  if (!l) return !k.liste || k.eksik ? saklanan : dersKaynagi(k, p.kod);
  // Bazı satırları okunamayan listede şube hiç görünmeyebilir ya da saati eksik kalabilir: "kalktı" ya da "başka saatte" denmez.
  const eksigi = k.eksik && (l.subeler[p.sube]?.bloklar ?? []).every((b) => p.saatler.some((s) => s.gun === b.gun && s.bas <= b.bas && b.bit <= s.bit));
  return eksigi ? { ...l, subeler: { ...l.subeler, ...duran } } : l;
}
// Plandaki her ders kendi kaynağıyla, saatleri birleşik (dersler), ve öteki hesapların okuduğu plan (gecerli). Şube kalktıysa ya da saati değiştiyse gecerli'de sube null: yeniden seçilir, Orb yerine başkasını koymaz.
function planiCoz(k, plan) {
  const dersler = {}; for (const p of plan) { const x = planKaynagi(k, p); if (x) dersler[p.kod] = { ...x, subeler: Object.fromEntries(Object.entries(x.subeler).map(([no, s]) => [no, { ...s, bloklar: birlesikSaatler(s.bloklar) }])) }; }
  return { dersler, gecerli: plan.map(({ kod, sube, saatler }) => { const s = sube != null && dersler[kod]?.subeler[sube]; return { kod, sube: s && saatIzi(s.bloklar) === saatIzi(saatler) ? sube : null }; }) };
}

// ---------- Çakışmayan programlar ----------
// Hafta yedi sayıdır, pazartesiden: her ders saati bir bit, 08:30'dan 23:10'a 17 saat.
const ILK_SAAT = 510, SAAT_SAYISI = 17, bosMaske = () => [0, 0, 0, 0, 0, 0, 0];
function maskesi(bloklar) {
  const m = bosMaske();
  for (const b of bloklar) for (let i = 0; i < SAAT_SAYISI; i++) { const bas = ILK_SAAT + i * SAAT_ARASI; if (bas < saatDk(b.bit) && saatDk(b.bas) < bas + SAAT_ARASI - 10) m[b.gun - 1] |= 1 << i; }
  return m;
}
const carpisir = (a, b) => a.some((x, i) => x & b[i]), maskeEkle = (a, b) => a.map((x, i) => x | b[i]), bitSay = (n) => { let k = 0; for (; n; n &= n - 1) k++; return k; };
// Aynı saatteki şubeler tek seçenek: Türk Dili'nin 75 şubesi 25'e iner. sabit: öğrencinin seçtiği şube. elenen: istemedikleri.
function subeGruplari(subeler, sabit = null, elenen = []) {
  const l = new Map();
  for (const [no, s] of Object.entries(subeler)) { if (sabit != null ? no !== sabit : elenen.includes(no)) continue; const maske = maskesi(s.bloklar), iz = maske.join(); if (l.has(iz)) l.get(iz).subeler.push(no); else l.set(iz, { maske, subeler: [no] }); }
  return [...l.values()];
}
// Programın eksileri tek sayıda toplanır, küçük olan öne geçer. Okula fazladan bir gün, 3 saat boşluk kadar kötü. Ağırlıklar tasarım kararı, ölçülmedi.
const CEZA = { gun: 12, bosluk: 4, erken: 3, gec: 3, molasiz: 6, tek: 4 };
function programOlcusu(hafta) { // erken: 10:20'den önceki, gec: 16:45 ve sonraki saatler. molasiz: aralıksız 5 saatlik gün. tek: en çok 2 saat ders için gelinen gün
  const o = { gun: 0, bosluk: 0, erken: 0, gec: 0, molasiz: 0, tek: 0 };
  for (const g of hafta) if (g) { const ilk = 31 - Math.clz32(g & -g), son = 31 - Math.clz32(g), n = bitSay(g); o.gun++; o.bosluk += son - ilk + 1 - n; o.erken += bitSay(g & 3); o.gec += bitSay(g >> 9); if (g & (g >> 1) & (g >> 2) & (g >> 3) & (g >> 4)) o.molasiz++; if (n < 3) o.tek++; }
  return { ...o, ceza: Object.keys(CEZA).reduce((n, x) => n + CEZA[x] * o[x], 0) };
}
const SIRALAR = { uygun: ["ceza", "gun"], gun: ["gun", "ceza"], bosluk: ["bosluk", "ceza"], erken: ["erken", "ceza"] };
// dersler: [{ kod, gruplar }] → { liste: [{ sec: { kod: grup }, ...ölçü }], tasti }.
// shortcut: her derste en iyi `tavan` yarım program tutulur. Aşılırsa (tasti) liste eksik olabilir, boşsa "sığmıyor" denmez; hepsi gerekirse arama alt sınırla budanmalı.
function programKur(dersler, { kapali = bosMaske(), sirala = "uygun", tavan = 5000 } = {}) {
  const sira = (a, b) => { for (const x of SIRALAR[sirala]) if (a[x] !== b[x]) return a[x] - b[x]; return 0; };
  let l = [{ sec: {}, dolu: kapali, puan: bosMaske() }], tasti = false;
  for (const { kod, gruplar } of dersler.toSorted((a, b) => a.gruplar.length - b.gruplar.length)) {
    l = l.flatMap((p) => gruplar.filter((g) => !carpisir(p.dolu, g.maske)).map((g) => ({ sec: { ...p.sec, [kod]: g }, dolu: maskeEkle(p.dolu, g.maske), puan: maskeEkle(p.puan, g.maske) })));
    if (l.length > tavan) { tasti = true; l = l.map((p) => ({ ...p, ...programOlcusu(p.puan) })).sort(sira).slice(0, tavan); }
  }
  return { liste: dersler.length ? l.map(({ sec, puan }) => ({ sec, ...programOlcusu(puan) })).sort(sira) : [], tasti };
}
// Hiç program yoksa en az saati çakışan, sonra kapalı saatlere en az taşan. shortcut: 20 bin adımda bulduğu, en azı olmayabilir.
function enAzCakisan(dersler, kapali) {
  let en = Infinity, iyi = null, adim = 0; const l = dersler.toSorted((a, b) => a.gruplar.length - b.gruplar.length), ortak = (a, b) => a.reduce((n, x, i) => n + bitSay(x & b[i]), 0);
  (function dal(i, dolu, sec, ceza) {
    if (ceza >= en || ++adim > 2e4) return; if (i === l.length) { en = ceza; iyi = sec; return; }
    for (const [g, c] of l[i].gruplar.map((g) => [g, ortak(g.maske, dolu) * 100 + ortak(g.maske, kapali)]).sort((a, b) => a[1] - b[1])) dal(i + 1, maskeEkle(dolu, g.maske), { ...sec, [l[i].kod]: g }, ceza + c);
  })(0, bosMaske(), {}, 0);
  return iyi && { sec: iyi };
}
// Hiç program yokken hangi dersin çıkması yeter: [{ kod, n, tasti }]
const cikinca = (dersler) => dersler.map((d) => { const { liste, tasti } = programKur(dersler.filter((x) => x !== d), { tavan: 1000 }); return { kod: d.kod, n: liste.length, tasti }; }).filter((x) => x.n);

// ---------- Mezuniyet ----------
// Dönemler sayıyla, DONEMLER'deki sıra: çift güz, tek bahar, buçuklu yaz okulu (baharın arkasından).
// o: { dersler, bas: ilk dönem, ilkDonem: okulun listesi çıkmış dönem, sinir: dönemin AKTS'si, son: { alinan, akts } ya da null (alinan kadarını bitirenin mezun olacağı dönemin sınırı), alinan, yaz: yaz okulunda kaç ders }
// ders: { kod, akts, sira, enErken, acik: [güz, bahar, yaz], ilk: ilkDonem'de açılıyor mu (bilinmiyorsa null), once: [[kod]] (her grupta biri yeter, hepsi dersler'den), devam: [kod] (kalınsa da yeter), saat: [güz, bahar, yaz] şubelerin maskeleri }
const mezunHesabi = (() => {
  const mevsim = (t) => (t % 1 ? 2 : t % 2), UFUK = 24;
  const donemleri = (o) => { const l = []; for (let t = Math.floor(o.bas); t < o.bas + UFUK; t++) { if (t >= o.bas) l.push(t); if (o.yaz && t % 2) l.push(t + 0.5); } return l.filter((t) => t >= o.bas); };
  const acikMi = (o, d, t) => t >= d.enErken && (t === o.ilkDonem && d.ilk != null ? d.ilk : d.acik[mevsim(t)]);
  // AKTS ve saat hiç sınırlamasaydı her ders en erken ne zaman. Hiç alınamayan Infinity.
  function enErkenler(o) {
    const en = Object.fromEntries(o.dersler.map((d) => [d.kod, Infinity]));
    for (const t of donemleri(o)) for (const d of o.dersler) if (en[d.kod] === Infinity && acikMi(o, d, t) && d.once.every((g) => g.some((k) => en[k] < t))) en[d.kod] = t;
    return en;
  }
  // Birbirini isteyen dersler: hiçbiri alınamaz görünür, koşulları yanlış okunmuş demektir.
  function donguler(dersler) {
    const once = new Map(dersler.map((d) => [d.kod, d.once.flat()]));
    return dersler.filter((d) => { const gorulen = new Set(), sira = [...once.get(d.kod)]; while (sira.length) { const k = sira.pop(); if (k === d.kod) return true; if (!gorulen.has(k)) { gorulen.add(k); sira.push(...(once.get(k) ?? [])); } } return false; }).map((d) => d.kod);
  }
  // Hiçbir planın bundan önce bitemeyeceği dönem ve nedeni: önkoşul zinciri ya da AKTS. kalan, basi, sigan: basi'nden önce alınamayan AKTS.
  function altSinir(o) {
    if (!o.dersler.length) return { t: o.bas - 1, tur: "bos", zincir: [] };
    const en = enErkenler(o), yer = donemleri(o), enCok = Math.max(...o.dersler.map((d) => d.akts)), sinir = (t) => (t % 1 ? o.yaz * enCok : o.sinir), sonu = o.dersler.reduce((a, d) => (en[d.kod] > en[a.kod] ? d : a));
    let yuk = { t: o.bas };
    for (const basi of new Set([o.bas, ...Object.values(en).filter(Number.isFinite)])) {
      const kalan = o.dersler.reduce((n, d) => n + (en[d.kod] >= basi ? d.akts : 0), 0); let n = kalan, t;
      for (t of yer.filter((x) => x >= basi)) { if (n <= (t % 1 ? sinir(t) : Math.max(sinir(t), o.son?.akts ?? 0))) break; n -= sinir(t); }
      if (t > yuk.t) yuk = { t, kalan, basi };
    }
    if (en[sonu.kod] < yuk.t) return { ...yuk, tur: "yuk", zincir: [] };
    const zincir = []; for (let d = sonu; d && !zincir.some((x) => x.kod === d.kod);) { zincir.unshift({ kod: d.kod, t: en[d.kod] }); const k = d.once.map((g) => g.reduce((a, x) => (en[x] < en[a] ? x : a))).sort((a, b) => en[b] - en[a])[0]; d = o.dersler.find((x) => x.kod === k); }
    return { t: en[sonu.kod], tur: "zincir", zincir };
  }
  // Bu dersler o mevsimin bilinen saatleriyle çakışmadan alınabiliyor mu? shortcut: 20 bin adımda karar çıkmazsa sığıyor sayılır.
  function sigarMi(dersler, m) {
    const l = dersler.map((d) => d.saat?.[m]).filter((x) => x?.length).sort((a, b) => a.length - b.length); let adim = 0;
    return (function dal(i, dolu) { return i === l.length || ++adim > 2e4 || l[i].some((g) => !carpisir(dolu, g) && dal(i + 1, maskeEkle(dolu, g))); })(0, bosMaske());
  }
  // Dersleri öncelik sırasıyla dönemlere yerleştirir.
  function dene(o, oncelik, sigan) {
    const plan = {}; let kalan = o.dersler.toSorted((a, b) => oncelik[b.kod] - oncelik[a.kod]), alinan = o.alinan;
    for (const t of donemleri(o)) {
      const l = kalan.filter((d) => acikMi(o, d, t) && d.once.every((g) => g.some((k) => plan[k] < t))), toplam = kalan.reduce((n, d) => n + d.akts, 0), sec = [];
      let yer = t % 1 ? Infinity : o.son && l.length === kalan.length && alinan >= o.son.alinan && toplam <= o.son.akts ? Math.max(o.sinir, toplam) : o.sinir;
      for (const d of l) {
        if (d.akts > yer || (t % 1 && sec.length >= o.yaz)) continue;
        const iz = `${mevsim(t)}|${[...sec, d].map((x) => x.kod).sort()}`; if (!sigan.has(iz)) sigan.set(iz, sigarMi([...sec, d], mevsim(t))); if (!sigan.get(iz)) continue;
        sec.push(d); yer -= d.akts;
      }
      for (const d of sec) { plan[d.kod] = t; alinan += d.akts; } kalan = kalan.filter((d) => !sec.includes(d)); if (!kalan.length) return { t, plan };
    }
    return null;
  }
  // En erken bitiren plan; hedef verilirse ona yetişen ilk plan. Aynı girdi hep aynı sonucu verir. kesin: daha erkeni olamaz. shortcut: arama sezgisel, kesin değilse daha erkeni bulunamamış demektir.
  function bul(o, { hedef = -Infinity, kac = 120 } = {}) {
    const alt = altSinir(o), kuyruk = {}, sigan = new Map(); if (!o.dersler.length) return { t: alt.t, plan: {}, alt, kesin: true };
    const boy = (kod, iz = []) => (kuyruk[kod] ??= iz.includes(kod) ? 0 : 1 + Math.max(0, ...o.dersler.filter((d) => d.once.some((g) => g.includes(kod))).map((d) => boy(d.kod, [...iz, kod]))));
    let n = 12345, iyi = null; const rast = () => (n = (Math.imul(n, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < kac && alt.t < Infinity; i++) {
      const x = dene(o, Object.fromEntries(o.dersler.map((d) => [d.kod, boy(d.kod) * 2 + (d.acik[0] && d.acik[1] ? 0 : 1.5) + d.akts / 20 - d.sira * [1, 0.3, 0][i % 3] + (i ? rast() * (i % 7) : 0)])), sigan);
      if (x && (!iyi || x.t < iyi.t)) iyi = x; if (iyi?.t <= Math.max(alt.t, hedef)) break;
    }
    return { ...(iyi ?? { t: Infinity, plan: {} }), alt, kesin: iyi?.t === alt.t };
  }
  // h dönemine yetişen planların en dengelisi: dönemlik yük, yetişen en küçük sayıya iner.
  function dengeli(o, h) {
    const kac = Math.max(1, donemleri(o).filter((t) => t <= h && !(t % 1)).length), toplam = o.dersler.reduce((n, d) => n + d.akts, 0);
    for (let c = Math.min(o.sinir, Math.max(6, Math.floor(toplam / kac))); c <= o.sinir; c++) { const x = bul({ ...o, sinir: c, son: c < o.sinir ? null : o.son }, { hedef: h, kac: 12 }); if (x.t <= h) return x.plan; }
    return null;
  }
  // Plandaki kod'dan kalınırsa en erken ne zaman biter? O döneme kadarki dersler olduğu gibi kalır, sonrası yeniden dizilir.
  function kalinca(o, plan, kod, hedef) {
    const t = plan[kod], l = o.dersler.filter((d) => plan[d.kod] > t || d.kod === kod), kalan = new Set(l.map((d) => d.kod)), sonraki = t % 1 ? t + 0.5 : o.yaz && t % 2 ? t + 0.5 : t + 1;
    return bul({ ...o, bas: sonraki, alinan: o.alinan + o.dersler.reduce((n, d) => n + (kalan.has(d.kod) ? 0 : d.akts), 0), dersler: l.map((d) => ({ ...d, once: d.once.filter((g) => g.every((k) => kalan.has(k)) && !(g.includes(kod) && d.devam?.includes(kod))) })) }, { hedef, kac: 24 }).t;
  }
  return { bul, altSinir, dengeli, kalinca, donguler, donemleri, sigarMi };
})();

// ---------- Ortak saatler ----------
// Program: [{ kod, yer, gun: 1–7, bas: kaçıncı ders saati, boy: kaç ders saati }].
// OBS'nin bloğu (pazar 0) ders saatlerine çevrilir. Izgaranın dışında kalan null.
function saatYeri(b) { const m = maskesi([{ ...b, gun: 1 }])[0], bas = 31 - Math.clz32(m & -m); return m ? { gun: b.gun || 7, bas, boy: 32 - Math.clz32(m) - bas } : null; }
const programMaskesi = (program) => program.reduce((m, x) => m.with(x.gun - 1, m[x.gun - 1] | (((1 << x.boy) - 1) << x.bas)), bosMaske());
const ortakBos = (programlar) => programlar.map(programMaskesi).reduce(maskeEkle).map((m) => ~m & (2 ** SAAT_SAYISI - 1)); // herkesin boş olduğu saatler

// Arkadaş kodu: "ORB1-" ve base64url. İçinde satır satır sağlama, dönem ("2026-1") ve dersler (kod, sınıf, gün, saat, süre), başka hiçbir şey yok. Şifreli değil.
const KOD_BOYU = 9000, EN_COK_SAAT = 150, METIN_BOYU = 24;
const temizMetin = (s) => [...s.normalize("NFC").replace(/[^\p{L}\p{N}\p{P}\p{S}]+/gu, " ").trim()].slice(0, METIN_BOYU).join("").trim(); // denetim karakteri, yazı yönü ve görünmeyen harf kalmaz
const kodSaglamasi = (s) => { let n = 7; for (let i = 0; i < s.length; i++) n = Math.imul(n, 31) + s.charCodeAt(i); return (n >>> 0).toString(36); };
function programKodu(donem, program) {
  const s = [donem, ...program.map((x) => [temizMetin(x.kod), temizMetin(x.yer), x.gun, x.bas, x.boy].join("\t"))].join("\n");
  return `ORB1-${btoa(String.fromCharCode(...new TextEncoder().encode(`${kodSaglamasi(s)}\n${s}`))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "")}`;
}
// Kod başkasından gelir: her alanı denetlenir, biri bile tutmazsa null. Yapıştırılanda ve depoda aynı denetim (donem-plani.js).
function programCoz(yazi) {
  if (typeof yazi !== "string" || yazi.length > KOD_BOYU) return null; const m = yazi.match(/ORB1-([\w-]+)/); if (!m) return null;
  let s; try { s = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(m[1].replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0))); } catch { return null; }
  const [saglama, donem, ...l] = s.split("\n"); if (saglama !== kodSaglamasi(s.slice(saglama.length + 1)) || !/^20\d\d-[123]$/.test(donem) || !l.length || l.length > EN_COK_SAAT) return null;
  const program = l.map((x) => {
    const [, kod, yer, ...n] = x.match(/^([^\t]+)\t([^\t]*)\t([1-7])\t(\d{1,2})\t(\d{1,2})$/) ?? [], [gun, bas, boy] = n.map(Number);
    return gun && boy && bas + boy <= SAAT_SAYISI && temizMetin(kod) === kod && temizMetin(yer) === yer ? { kod, yer, gun, bas, boy } : null;
  });
  return program.includes(null) ? null : { donem, program, kod: m[0] };
}
