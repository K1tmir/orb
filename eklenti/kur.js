// Saklanan okul verisi (baglanti.js) → arayüzün gösterdiği listeler (veri.js). Sayfaya ve depoya dokunmaz, aynı girdiye hep aynı çıktı.
const asciiKimlik = (s) => s.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim().replace(/ /g, "");
// Öğrencinin kendi kayıtları bu kimlikle saklanır: IEULearn'ün numarası değil, dersin kodu ve dönemi.
const dersKimligi = ({ kod, ad, donem }) => [asciiKimlik(kod || ad) || "ders", donem].filter(Boolean).join("-");

// ---------- Ne zaman ilk görüldü ----------
// Bir şeyin yeni olduğunu eklentinin önceki okuması söyler. İlk okumada gelenler "" alır, yeni sayılmaz. Her ders ayrı tutulur: sonradan alınan dersin eski dosyaları yeni sayılmasın.
const notAnahtari = (n) => `${n.odev ? `o${n.odev}` : ozetle(n.oge)}|${n.puan}/${n.tam}`;
const olaylari = (v) => v.olaylar && Object.values(v.olaylar).flat().filter(Boolean);
function gorulmeKur(sis, veri, eski, simdi) {
  const y = {}, gor = (bolum, l) => { if (l) y[bolum] = Object.fromEntries(l.map((k) => [k, eski?.[bolum]?.[k] ?? (eski?.[bolum] ? simdi : "")])); else if (eski?.[bolum]) y[bolum] = eski[bolum]; };
  if (sis === "ieulearn") for (const [no, v] of Object.entries(veri.okunan)) {
    gor(`ileti:${no}`, v.iletiler?.map((m) => m.id)); gor(`odev:${no}`, v.odevler?.filter((o) => !v.dersler.some((d) => d.baslik === o.ders)).map((o) => o.id));
    gor(`olay:${no}`, olaylari(v)?.map((x) => x.id)); gor(`bildirim:${no}`, v.bildirimler?.map((x) => x.id));
    for (const { ie, baslik } of v.dersler) {
      gor(`odev:${ie}`, v.odevler?.filter((o) => o.ders === baslik).map((o) => o.id)); gor(`dosya:${ie}`, v.icerik[ie]?.flatMap((b) => b.dosyalar.map((f) => f.id)));
      gor(`duyuru:${ie}`, v.duyurular[ie]?.map((d) => `${d.id}-${d.surum}`)); gor(`not:${ie}`, v.notlar[ie]?.filter((n) => n.puan != null).map(notAnahtari));
    }
  }
  if (sis === "webmail") gor("mail", veri.liste.map((m) => m.id));
  if (sis === "panopto") for (const a of veri.anahtarlar) gor(`kayit:${a}`, veri.kayitlar.filter((k) => k.ders === a).map((k) => k.id));
  return y;
}

// ---------- Dönem ----------
const tarihDonemi = (t) => { const y = t.getFullYear(), g = isoGun(t).slice(5); return g < "02-15" ? `${y - 1}-1` : g < "09-20" ? `${y - 1}-2` : `${y}-1`; }; // takvim okunmadıysa. shortcut: dersler her yıl birkaç gün kayıyor, tam günü takvim okununca bilinir
// IEULearn güz dönemine "2026-1" yazıyor. Bahar ile yazın numarası görülmedi: derslerin adlarında güzden sonraki bir dönem varsa odur, yoksa 2 ve 3 sayılır.
function donemKodu(ad, kodlar) {
  const [, yil, mevsim] = ad.match(/^(\d{4})–\d{4} (.+)$/) ?? [], i = MEVSIMLER.indexOf(mevsim); if (i < 0) return null;
  return (i && [...new Set(kodlar)].filter((k) => k.startsWith(`${yil}-`) && k > `${yil}-1`).sort()[i - 1]) || `${yil}-${i + 1}`;
}
// Haftalar lisans takvimine göre: başlamış son dönem, hiçbiri başlamadıysa ilki. shortcut: hazırlık, tıp ve lisansüstünün dersleri başka gün başlıyorsa haftaları kayar.
function donemBul(takvim, simdi, kodlar) {
  const l = (takvim?.lisans ?? []).map((d) => ({ kod: donemKodu(d.donem, kodlar), ...donemTarihleri(d) })).filter((d) => d.kod && d.bas).sort((a, b) => a.bas.localeCompare(b.bas)), d = l.findLast((x) => x.bas <= isoGun(simdi)) ?? l[0];
  return d ? { AKTIF_DONEM: d.kod, DERSLERIN_BASI: new Date(`${d.bas}T00:00`), DERSLERIN_SONU: new Date(`${d.son}T00:00`), TATILLER: d.tatiller } : {};
}

// Tarihin dönemi hep 1, 2, 3 ile: IEULearn'ün numarası (AKTIF_DONEM) başka olabilir, mevsim ondan çıkarılmaz.
const mevsimKodu = (takvim, simdi) => donemBul(takvim, simdi, []).AKTIF_DONEM ?? tarihDonemi(simdi);
// Dönem planının dönemleri. Planlanan dönem dersler başlayınca değil iki hafta sonra değişir, ders ekleme-bırakma haftasında plana hâlâ bakılır: iki hafta önceki güne göre sorulur.
const planinDonemleri = (takvim, simdi) => { const t = gunEkle(simdi, -14), d = donemBul(takvim, t, []); return planDonemleri(d.AKTIF_DONEM ?? tarihDonemi(t), d.DERSLERIN_BASI, t); };

// ---------- IEULearn notlarının grubu ----------
// IEULearn yalnızca "ödev" ve "elle girilen" diye ayırıyor, gerisini adındaki sözcük söyler. Sıra önemli: "Final sunumu" sunum, "Lab quiz" lab, "Final report" ödev.
const NOT_SOZLERI = [["a:Sunum", /sunum|presentation/], ["a:Proje", /proje|project/], ["a:Lab", /(?<!\p{L})lab/u], ["t:Test", /quiz|(kısa|küçük) sınav|(?<!\p{L})test(?!\p{L})/u], ["t:Ödev", /ödev|homework|assignment|report|rapor|essay|(?<!\p{L})(hw|paper)(?!\p{L})/u], ["a:Ara sınav", /mid-?\s?term|(?<!\p{L})vize|ara sınav/u], ["a:Final", /(?<!\p{L})final/u], ["a:Katılım", /katılım|participation|attendance|devam/]];
// "MIDTERM" Türkçe küçültülünce "mıdterm" olur, bu yüzden iki türlü de bakılır.
const notGrubu = (ad, odevMi) => {
  const grup = sinavTuru(ad) ?? NOT_SOZLERI.find(([, r]) => r.test(ad.toLocaleLowerCase("tr-TR")) || r.test(ad.toLowerCase()))?.[0];
  if (odevMi) return !grup || (/^a:(Ara sınav|Final)$/.test(grup) && !sinavTuru(ad)) ? "t:Ödev" : grup; // teslim edilen bir şey ancak adı düz sınav adıysa sınavın notudur, yoksa sınavın yüzdesine yazılırdı
  return grup ?? "t:Diğer";
};

// ---------- Listeler ----------
const LEARN_ADRES = "https://learn.ieu.edu.tr/student", WEBMAIL_ADRES = "https://zcstd.izmirekonomi.edu.tr/";
const gunSonu = (t) => (t && t.length === 10 ? `${t}T23:59` : t); // saati yazmayan son gün
const teke = (l) => (l.length === 1 ? l[0] : null);
// İki numara çift ana dal da olabilir, bölüm değiştirenin ya da yüksek lisansa geçenin eski kaydı da: siteler ikisini aynı gösteriyor. Sonraki numaranın kendi dersleri başladıktan sonra da ders alınan eski numara sürüyordur, ana dal odur.
// suren: gösterilen numaralar, ana dal önce. eski: dersi daha önce bitmiş kayıt. İkisinde de yoksa hiç dersi görülmedi: OBS'si okunana kadar bilinmez, çift ana dal sayılmaz.
function numaraHalleri({ ieulearn: learn, obs }) {
  const l = [...new Set([...(learn?.numaralar ?? []).map((n) => n.no), ...Object.keys(learn?.okunan ?? {}), ...Object.keys(obs?.okunan ?? {})])].filter((no) => no !== "tek").sort();
  const alinan = (no) => { const x = learn?.okunan?.[no], o = obs?.okunan?.[no]; return [...[...(o?.transkript?.liste ?? []), ...(o?.mufredat?.dersler ?? []).flatMap((d) => d.alinan ?? [])].filter((a) => a.harf !== "EX").map((a) => ({ kod: a.kod, t: a.yil * 4 + MEVSIMLER.indexOf(a.mevsim) })),
    ...[...(x?.dersler ?? []).map((d) => d.baslik), ...(x?.eski ?? [])].map(dersAdi).filter((d) => d.donem).map((d) => ({ kod: d.kod, t: d.donem.slice(0, 4) * 4 + +d.donem[5] - 1 }))]; };
  const suruyor = (no, sonraki) => { // numara kayıt yılıyla başlıyor. Yeni programa sayılan eski dersler kendi dersi değil
    const a = alinan(no), ilk = sonraki.slice(0, 4) * 4, kendi = alinan(sonraki).filter((x) => x.t >= ilk && !a.some((y) => y.kod === x.kod && y.t === x.t)).map((x) => x.t);
    return no === learn?.ana || learn?.okunan?.[no]?.dersler.length > 0 || a.some((x) => x.t >= (kendi.length ? Math.min(...kendi) : ilk));
  };
  const suren = l.filter((no, i) => i === l.length - 1 || suruyor(no, l[i + 1])); return { suren, eski: l.filter((no) => !suren.includes(no) && alinan(no).length) };
}
function veriyiKur(okul, gorulme, simdi) {
  const kodlar = Object.values(okul.ieulearn?.okunan ?? {}).flatMap((x) => x.dersler.map((d) => d.donem).filter(Boolean));
  const v = { ...donemBul(okul.takvim?.veri, simdi, kodlar), AKADEMIK_OKUL: okul.takvim?.veri ?? null, AKADEMIK_OKUMA: okul.takvim ? isoAn(okulSaati(okul.takvim.son)) : null, ACILAN: okul.acilan, GECMIS: okul.gecmis?.liste, LISTELER: okul.listeler?.liste, KULUPLER: okul.kulup?.kulupler, ETKINLIKLER: okul.kulup?.etkinlikler, KULUP_OKUMA: okul.kulup ? isoAn(okulSaati(okul.kulup.son)) : null, DERSLER: [], ODEVLER: [], TESTLER: [], DUYURULAR: [], ILETILER: [], MAILLER: [], MATERYALLER: [], KAYITLAR: [], NOTLAR_LEARN: [], AGIRLIK_LEARN: {} };
  const ilkler = (sis, bolum) => gorulme[sis]?.[bolum] ?? {}, learn = okul.ieulearn;
  const haller = numaraHalleri(okul), { suren } = haller, nolar = Object.keys(learn?.okunan ?? {}).sort((a, b) => suren.includes(b) - suren.includes(a) || a.localeCompare(b)); // önce ana dal, eski kayıt en sonda
  const programi = (no) => learn?.numaralar.find((n) => n.no === no)?.program ?? ""; v.cap = suren.length > 1; v.PROGRAMLAR = suren.map(programi); v.NUMARALAR = suren; v.eskiKayit = haller.eski.map((no) => programi(no) || no).join(", ");
  nolar.forEach((no) => {
    const program = Math.max(0, suren.indexOf(no)), { dersler, eski, odevler, ayrinti, iletiler, iletiMetni, icerik, duyurular, notlar, egitmenler, bildirimler } = learn.okunan[no], basliklar = new Map(), an = (t) => ({ tarih: t.length === 10 ? `${t}T00:00` : t, saatsiz: t.length === 10 });
    // İki numarada da görünen ders, ödev ve mesaj bir kez yazılır.
    for (const d of dersler) {
      const { ie } = d, once = v.DERSLER.find((x) => x.ie === ie); if (once) { basliklar.set(d.baslik, once.id); continue; }
      const hocalar = egitmenler[ie]?.l ?? []; let id = dersKimligi(d); while (v.DERSLER.some((x) => x.id === id)) id += "x"; // aynı ders iki kez
      basliklar.set(d.baslik, id); const listede = new Set((odevler ?? []).map((o) => o.id));
      v.DERSLER.push({ id, ie, no, kod: d.kod, ad: d.ad, sube: d.sube, donem: d.donem, program, egitmenler: hocalar, hoca: hocalar[0]?.ad ?? "" });
      if (egitmenler[ie]?.agirlik?.length) v.AGIRLIK_LEARN[id] = egitmenler[ie].agirlik;
      const yeniDosya = ilkler("ieulearn", `dosya:${ie}`), yeniDuyuru = ilkler("ieulearn", `duyuru:${ie}`), yeniNot = ilkler("ieulearn", `not:${ie}`);
      // Bölümdeki ödev listesinde varsa zaten Yapılacaklar'da. Yoksa (başka grubunki olabilir) gizlenmez, ders sayfasına gider.
      for (const b of icerik[ie] ?? []) v.MATERYALLER.push({ ders: id, bolum: b.bolum, klasor: b.klasor, tarih: b.tarih, aciklama: b.aciklama, okunamadi: b.okunamadi, dosyalar: b.dosyalar.filter((f) => !listede.has(f.odev)).map((f) => ({ ...f, ilk: yeniDosya[f.id] })) });
      for (const x of duyurular[ie] ?? []) v.DUYURULAR.push({ ...x, id: x.surum > 1 ? `${x.id}-${x.surum}` : x.id, asilId: x.id, ders: id, guncel: x.surum > 1, ilk: yeniDuyuru[`${x.id}-${x.surum}`], baglanti: `${LEARN_ADRES}/courses/${ie}#announcements` });
      const adlar = new Set(); for (const n of notlar[ie] ?? []) { let kimlik = n.odev ? `o${n.odev}` : n.oge; while (adlar.has(kimlik)) kimlik += "'"; adlar.add(kimlik); v.NOTLAR_LEARN.push({ ...n, id: kimlik, ders: id, grup: notGrubu(n.oge, n.odev), ilk: n.puan == null ? "" : yeniNot[notAnahtari(n)] }); }
    }
    for (const o of odevler ?? []) {
      if ((!basliklar.has(o.ders) && eski.includes(o.ders)) || v.ODEVLER.some((x) => x.id === `odev${o.id}`)) continue; // ilki: bitmiş dersin ödevi
      const a = ayrinti[o.id], ie = dersler.find((d) => d.baslik === o.ders)?.ie ?? no;
      v.ODEVLER.push({ id: `odev${o.id}`, ders: basliklar.get(o.ders) ?? "genel", ad: o.ad, son: gunSonu(o.son), teslim: o.teslim, kapali: !o.teslim && (o.grup === "expired" || !!a?.kapali), grupca: o.grupca, metin: a?.metin, ekler: a?.ekler ?? [], baglanti: `${LEARN_ADRES}/assignments/${o.id}`, ilk: ilkler("ieulearn", `odev:${ie}`)[o.id] });
    }
    for (const m of iletiler ?? []) {
      const ders = teke(v.DERSLER.filter((d) => d.program === program && d.egitmenler.some((e) => ayniAd(e.ad, m.kimden)))), once = v.ILETILER.find((x) => x.ie === m.id); if (once) { if (once.ders === "genel" && ders) once.ders = ders.id; continue; }
      v.ILETILER.push({ id: `ileti${m.id}`, ie: m.id, rid: m.rid, no, ders: ders?.id ?? "genel", kimden: m.kimden, baslik: m.baslik, ...an(m.tarih), ozet: m.ozet, okundu: m.okundu, metin: iletiMetni[m.id], ekler: [], baglanti: `${LEARN_ADRES}#messages`, ilk: ilkler("ieulearn", `ileti:${no}`)[m.id] });
    }
    for (const x of olaylari(learn.okunan[no]) ?? []) if (!v.TESTLER.some((y) => y.id === `olay${x.id}`)) v.TESTLER.push({ id: `olay${x.id}`, ders: v.DERSLER.find((d) => d.ie && d.ie === x.ders)?.id ?? "genel", ad: x.ad, test: x.test, etiket: x.tur, son: gunSonu(x.tarih), saat: x.saat, baglanti: x.adres ?? LEARN_ADRES, ilk: ilkler("ieulearn", `olay:${no}`)[x.id] });
    for (const x of bildirimler ?? []) if (!v.ILETILER.some((y) => y.id === `bildirim${x.id}`)) v.ILETILER.push({ id: `bildirim${x.id}`, tur: "Bildirim", ders: "genel", kimden: "IEULearn", baslik: x.baslik, ...an(x.tarih), okundu: x.okundu, metin: x.metin, ekler: [], baglanti: x.adres ?? LEARN_ADRES, ilk: ilkler("ieulearn", `bildirim:${no}`)[x.id] });
  });
  obsKur(v, okul, haller, kodlar, simdi);
  for (const m of [...(okul.webmail?.liste ?? []), ...(okul.webmail?.bulunan ?? [])]) {
    const g = okul.webmail.govde[m.id], ders = mailinDersi(m, v.DERSLER, g?.metin), kaynak = mailinYeri(m, g?.metin);
    v.MAILLER.push({ id: `mail${m.id}`, zimbra: m.id, ders, kimden: m.kimden, adres: m.adres, konu: m.konu, ...kaynak, tarih: m.tarih, ozet: m.ozet, okundu: m.okundu, metin: g?.metin, okunamadi: g?.okunamadi, ekler: (g?.ekler ?? []).map((e) => ({ ad: e.ad, adres: `${WEBMAIL_ADRES}home/~/?id=${m.id}&part=${e.parca}&auth=co&disp=a` })), asil: asilBul(m, ders, v), baglanti: `${WEBMAIL_ADRES}?view=msg&id=${encodeURIComponent(m.id)}`, ilk: ilkler("webmail", "mail")[m.id] });
  }
  for (const k of okul.panopto?.kayitlar ?? []) {
    const ders = v.DERSLER.find((d) => okuPanopto.anahtar(d) === k.ders); if (!ders) continue;
    v.KAYITLAR.push({ ...k, ders: ders.id, ad: k.ad || `${uzunGun(k.tarih)} ${saatYaz(k.tarih)}`, ilk: ilkler("panopto", `kayit:${k.ders}`)[k.id] });
  }
  kataloguKur(v, okul.ects ?? {});
  // OBS yaz okuluna ya da yeni döneme geçmiş, programı boşaltmış olabilir: o zaman saklanan hafta (yenile.js, haftayiSakla). Numara numara, çünkü OBS iki numarayı ayrı ayrı geçiriyor.
  const { simdiki } = planinDonemleri(okul.takvim?.veri, simdi);
  v.SON_HAFTA = Object.fromEntries(Object.entries(okul.obs?.okunan ?? {}).map(([no, o]) => [no, [haftasi(o), okul.hafta?.[no]].find((x) => x?.donem === simdiki && x.liste.length)]).filter(([, x]) => x));
  return v;
}
// ---------- OBS ----------
// OBS aynı sınavı iki sayfada başka yazıyor: "Ara Sınav_1" ile "Ara Sınav_", "Final Sınavı" ile "Fin. Sınav", "Küçük Sınav - Stüdyo Kritiği_1" ile "Küç.Snv.1". Türü ve numarasıyla tanınır, numara yoksa 1 sayılır.
const SINAV_TURU = [["Final", /^fin(al|\.)/], ["Ara sınav", /^(ara\.? ?s|vize)/], ["Kısa sınav", /^((küçük|küç\.|kısa) ?s|quiz)/], ["Ödev", /^öd(ev|\.)/], ["Proje", /^prj|^proje/], ["Lab", /^lab/], ["Sunum", /^sun(um|\.)/], ["Bütünleme", /^büt/], ["Mazeret", /^maz/]];
const sinavCoz = (yazi) => { const ham = yazi.replace(/[_\s]+/g, " ").trim(), [, govde, alt, no] = ham.match(/^(.*?)(?: - (.*?))? ?(\d*)$/); return { ham, alt, no: +no || 1, tur: SINAV_TURU.find(([, r]) => r.test(kucuk(govde)))?.[0] }; };
// Tek adayı varsa ya da numarası iki yanda da tekse eşleşir. Emin olunmayan eşleşmez.
const sinavBul = (x, hepsi, sinavlar) => { const ayni = (l) => l.filter((y) => y.tur === x.tur), nolu = (l) => teke(ayni(l).filter((y) => y.no === x.no)); return !x.tur ? null : ayni(hepsi).length === 1 && ayni(sinavlar).length === 1 ? ayni(sinavlar)[0] : nolu(hepsi) && nolu(sinavlar); };
const LEARN_TURU = { "a:Ara sınav": "Ara sınav", "a:Final": "Final", "a:Proje": "Proje", "a:Sunum": "Sunum", "a:Lab": "Lab", "t:Test": "Kısa sınav", "t:Ödev": "Ödev" };
// Adı düz sınav adıysa türü: "MIDTERM", "VİZE", "Ara Sınav 2", "Final exam". Başka söz varsa null.
const sinavTuru = (ad) => { const m = sade(ad).match(/^(?:(mid-?\s?term|vize|ara sinav)|final)(?: (?:exam|test|sinavi?))?(?: \d+)?$/); return m && (m[1] ? "a:Ara sınav" : "a:Final"); };
const birakti = (n) => n?.harf === "W" || /çekil/.test(kucuk(n?.durum ?? "")); // dersten çekilmiş

// Sınav sitesi hangi sınav olduğunu yazmıyor. Aynı gündeki sınavın saati ve yeridir; öyle biri yoksa dersler bittikten sonraki final, önceki ara sınavdır. Tarihi yazmayan sınavı doldurur, başka tarih yazıyorsa ikisi de durur (sitede), ara sınav ve finalde site geçer (arayuz.js, tarihSorusu).
// Derslik ikisinde başkaysa ikisi de yazar. İptal edilen kaybolmaz, yerinde iptal olduğu yazar; ama başka tarihli bir sınavın önüne geçmez.
function siteyiIsle(sinavlar, satirlar, derslerinSonu) {
  const olan = new Set(), birlesik = [];
  for (const x of satirlar.toSorted((a, b) => a.iptal - b.iptal || a.tarih.localeCompare(b.tarih))) { const once = birlesik.find((y) => y.tarih === x.tarih); if (!once) birlesik.push({ ...x }); else if (!x.iptal) once.yer = [...new Set([once.yer, x.yer])].filter(Boolean).join(", ") || null; }
  const ayniGunde = (x) => { const l = sinavlar.filter((s) => !olan.has(s) && [s, s.programda].some((y) => y?.tarih?.slice(0, 10) === x.tarih.slice(0, 10))); return l.find((s) => s.tarih === x.tarih) ?? l[0]; };
  const eslesen = new Map(birlesik.map((x) => { const s = ayniGunde(x); if (s) olan.add(s); return [x, s]; })); // önce günü tutanlar, kalanlara onlardan artan sınavlar
  for (const x of birlesik) {
    const tur = !derslerinSonu ? "Sınav" : new Date(x.tarih) >= derslerinSonu ? "Final" : "Ara sınav", yer = x.iptal ? "sınav sitesinde “İptal edildi” yazıyor" : x.yer;
    let s = eslesen.get(x); if (!s) { const l = sinavlar.filter((y) => y.tur === tur && !olan.has(y)); s = l.find((y) => !y.tarih) ?? l[0]; if (x.iptal && (s?.tarih || olan.size)) continue; }
    if (!s) sinavlar.push(s = { tur, no: sinavlar.filter((y) => y.tur === tur).length + 1, ham: tur, tarih: null, yer: null, oran: null }); olan.add(s);
    if (!s.tarih) Object.assign(s, { tarih: x.tarih, bitis: x.bitis, yer: yer ?? s.yer, siteden: true });
    else if (s.tarih === x.tarih) Object.assign(s, { bitis: x.bitis ?? s.bitis, yer: !yer || !s.yer || s.yer.split(", ").includes(yer) ? yer ?? s.yer : `${yer} (OBS’de ${s.yer})`, iptal: x.iptal, siteOnayi: !x.iptal });
    else if (s.programda?.tarih === x.tarih) Object.assign(s.programda, { bitis: x.bitis ?? s.programda.bitis, yer, iptal: x.iptal, siteOnayi: !x.iptal }); // site final programını doğruluyor
    else s.sitede = { tarih: x.tarih, bitis: x.bitis, yer, iptal: x.iptal };
  }
}

// Sayfası dönemini yazmayan haftanın dönemi Not Listesi'nden, ama yalnızca bütün dersleri orada da varsa: biri okunamayıp eski kalmış ya da OBS onu daha geçirmemiş olabilir.
const haftasi = ({ haftalik: h, notlar: n }) => (h && !h.donem && h.liste.every((x) => n?.liste.some((y) => y.kod === x.kod)) ? { ...h, donem: n?.donem } : h);
function obsKur(v, okul, { suren, eski: eskiler }, kodlar, simdi) {
  const { okunan = {}, olmadi = {}, kaldi } = okul.obs ?? {}, learn = okul.ieulearn, aktif = v.AKTIF_DONEM; if (!Object.keys(okunan).length && !okul.sinav) return;
  const l = Object.entries(okunan).filter(([no]) => no === "tek" || suren.includes(no)).map(([no, o]) => ({ ...o, no, program: Math.max(0, suren.indexOf(no)) })).sort((a, b) => a.program - b.program);
  Object.assign(v, { HAFTALIK: [], SINAVLAR: [], SINAVLAR_LEARN: [], NOTLAR_OBS: [], OBS_DEVAMSIZLIK: {} });
  // Başka dönemi gösteren liste bu dönemin sayılmaz.
  const donemi = (x) => (x?.donem ? donemKodu(x.donem, kodlar) : null), buDonem = (x) => (x && (!donemi(x) || !aktif || donemi(x) === aktif) ? x.liste : []);
  const dersi = (kod) => v.DERSLER.find((d) => d.kod === kod && (!d.donem || !aktif || d.donem === aktif)), notu = (kod) => l.map((o) => buDonem(o.notlar).find((n) => n.kod === kod)).find(Boolean);
  // Ders IEULearn'de de varsa aynı ders, hangi programın olduğunu OBS söyler. Yoksa eklenir.
  for (const o of l.toReversed()) for (const n of buDonem(o.notlar)) {
    const d = dersi(n.kod); if (d) d.program = o.program; else if (!birakti(n)) v.DERSLER.push({ id: dersKimligi({ ...n, donem: aktif }), kod: n.kod, ad: n.ad, sube: n.sube, donem: aktif, program: o.program, egitmenler: [], hoca: "" });
  }
  // Not Listesi'nin yazmadığı ders de (liste okunamadıysa ya da hâlâ geçen dönemi gösteriyorsa) bu dönemin programında ve sınavlarında duruyor. Adı okulun ders listesinden, bırakıldığı transkriptten.
  const buDonemde = (x) => !!aktif && donemi(x) === aktif, birakilan = (kod) => birakti(notu(kod)) || l.some((o) => o.transkript?.liste?.some((a) => a.kod === kod && a.harf === "W" && buDonemde({ donem: `${a.yil}–${a.yil + 1} ${a.mevsim}` })));
  for (const o of l) for (const { kod } of [o.haftalik, o.sinavlar, o.devamsizlik].filter(buDonemde).flatMap((x) => x.liste)) if (!dersi(kod) && !birakilan(kod))
    v.DERSLER.push({ id: dersKimligi({ kod, donem: aktif }), kod, ad: OKUL_DERSLERI[kod]?.[0] ?? kod, sube: "", donem: aktif, program: o.program, egitmenler: [], hoca: "" });
  const sitede = (okul.sinav?.liste ?? []).filter((x) => !v.DERSLERIN_BASI || new Date(x.tarih) >= v.DERSLERIN_BASI); // site kapanınca geçen dönemin listesi kalıyor
  for (const { kod, ad } of sitede) if (!dersi(kod) && !birakilan(kod)) v.DERSLER.push({ id: dersKimligi({ kod, donem: aktif }), kod, ad: OKUL_DERSLERI[kod]?.[0] ?? (ad || kod), sube: "", donem: aktif, program: 0, egitmenler: [], hoca: "" });
  for (const o of l) {
    for (const { kod, yer, ...x } of buDonem(o.haftalik)) { const d = dersi(kod); if (d && !birakti(notu(kod)) && !v.HAFTALIK.some((y) => y.ders === d.id && y.gun === x.gun && y.bas === x.bas)) v.HAFTALIK.push({ ders: d.id, ...x, yer: yer || "derslik yazmıyor" }); }
    for (const { kod, saat, serbest } of buDonem(o.devamsizlik)) { const d = dersi(kod); if (d) v.OBS_DEVAMSIZLIK[d.id] ??= serbest ? "serbest" : saat; }
  }
  // Haftası bu dönem için tam okunmamış numaraların programı: HAFTALIK onlarsız eksiktir (donem-plani.js, Ortak saatler). Eski dönemde kalan numaranın bu dönem IEULearn'de de dersi yoksa eksiği yok, mezun olunmuştur.
  const haftaTam = (no) => { const x = okunan[no] && haftasi(okunan[no]); return !!x && !x.yarim && (!x.donem || donemKodu(x.donem, []) === mevsimKodu(okul.takvim?.veri, simdi) ? x.liste.every(({ kod }) => dersi(kod) || birakilan(kod)) : learn?.okunan?.[no]?.dersler.length === 0); };
  v.HAFTA_EKSIK = [...new Set([...l.map((o) => o.no), ...(learn?.numaralar.length > 1 ? learn.numaralar.map((n) => n.no).filter((no) => !eskiler.includes(no)) : [])])].filter((no) => !haftaTam(no)).map((no) => learn?.numaralar.find((n) => n.no === no)?.program ?? "");
  // Final programı hangi numaranın açık olduğuna bakmaz, yalnızca IEULearn'de görünen dersin finali de oradan gelir.
  const programda = (okul.obs?.finaller?.listeler ?? []).flatMap((x) => buDonem(x).map((y) => ({ ...y, yayin: x.tarih })));
  for (const d of v.DERSLER) {
    const n = notu(d.kod), sinavlar = []; if (dersi(d.kod) !== d) continue;
    for (const s of birakti(n) ? [] : l.map((o) => buDonem(o.sinavlar).filter((x) => x.kod === d.kod)).find((x) => x.length) ?? []) {
      const once = sinavlar.find((x) => x.asil === s.ad && x.tarih === s.tarih && x.oran === s.oran); if (once) { once.yer = [...new Set([once.yer, s.yer])].filter(Boolean).join(", ") || null; continue; } // aynı sınavın öbür dersliği
      sinavlar.push({ ...sinavCoz(s.ad), asil: s.ad, tarih: s.tarih, yazi: s.yazi, yer: s.yer, oran: s.oran });
    }
    // Sınav Takvimi finalin tarihini "(Açıklanmadı)" bırakıyor, program daha önce çıkıyor. İkisi başka tarih yazıyorsa program geçer, öğrenci değiştirebilir.
    const f = !birakti(n) && programda.find((x) => x.kod === d.kod);
    if (f) {
      const l = sinavlar.filter((x) => x.tur === "Final"); let s = teke(l); if (!s) sinavlar.push(s = { tur: "Final", no: l.length + 1, ham: "Final", tarih: null, yer: null, oran: null });
      if (!s.tarih) Object.assign(s, { tarih: f.tarih ?? null, bitis: f.bitis, yazi: s.yazi ?? f.yazi, yayin: f.yayin }); else if (s.tarih === f.tarih) s.bitis = f.bitis; else if (f.tarih) s.programda = { tarih: f.tarih, bitis: f.bitis };
    }
    if (!birakti(n)) siteyiIsle(sinavlar, sitede.filter((x) => x.kod === d.kod), v.DERSLERIN_SONU);
    for (const s of sinavlar) { const cok = sinavlar.filter((x) => x.tur === s.tur).length > 1; let ad = s.tur ? `${s.tur}${cok ? ` ${s.no}` : ""}${s.alt ? `: ${s.alt}` : ""}` : s.ham; while (sinavlar.some((x) => x.ad === ad)) ad += "’"; s.ad = ad; }
    // IEULearn takvimindeki "Midterm" OBS'deki ara sınavdır: bir kez görünür, tarihleri farklıysa okulun öbür iki kaynağı geçer. Adında başka söz varsa ("Midterm practice") ayrı test olarak kalır.
    const testler = v.TESTLER.filter((x) => x.test && x.ders === d.id && sinavTuru(x.ad)).map((x) => ({ x, tur: LEARN_TURU[sinavTuru(x.ad)], no: +(x.ad.match(/\d+/)?.[0] ?? 1) }));
    for (const g of testler) { const s = sinavBul(g, testler, sinavlar); if (!s || s.yazi || (!s.tarih && !g.x.saat)) continue;
      v.TESTLER.splice(v.TESTLER.indexOf(g.x), 1); s.baglanti = g.x.baglanti; if (!s.tarih) s.tarih = g.x.son; else if (g.x.saat || !s.tarih.startsWith(g.x.son.slice(0, 10))) v.SINAVLAR_LEARN.push({ ders: d.id, ad: s.ad, tarih: g.x.son }); }
    v.SINAVLAR.push(...sinavlar.map(({ ad, tur, tarih, bitis, yazi, yer, oran, baglanti, yayin, programda, siteden, sitede, iptal, siteOnayi }) => ({ ders: d.id, ad, tur, tarih, bitis, yazi, yer, oran, baglanti, yayin, programda, siteden, sitede, iptal, siteOnayi })));
    if (n) { const notlar = n.sinavlar.map((x) => ({ ...x, ...sinavCoz(x.ad) })); v.NOTLAR_OBS.push({ ders: d.id, sinavlar: notlar.map((x) => ({ ad: sinavBul(x, notlar, sinavlar)?.ad ?? x.ham, puan: x.puan, yazi: x.yazi })), ort: n.ort, harf: n.harf, durum: n.durum }); }
    // IEULearn'deki not hangi sınavın? Ara sınav ve final türüyle bulunur, öbürleri yalnızca o türdekilerin hepsinin numarası tutuyorsa. Tutmuyorsa eşleştirilmez, çünkü OBS tek satıra da "_1" yazıyor: hangi ödev olduğu belli değil (arayuz.js, SATIR_GRUBU).
    const learnde = v.NOTLAR_LEARN.filter((x) => x.ders === d.id).map((x) => ({ x, tur: LEARN_TURU[x.grup], no: +(x.oge.match(/^[^:\d]*(\d+)/)?.[1] ?? 1) }));
    const numarali = (x, hepsi) => teke(hepsi.filter((y) => y.tur === x.tur && y.no === x.no));
    for (const g of learnde) if (["Ara sınav", "Final"].includes(g.tur) || learnde.every((y) => y.tur !== g.tur || (numarali(y, learnde) && numarali(y, sinavlar)))) g.x.sinav = sinavBul(g, learnde, sinavlar)?.ad;
  }
  mufredatKur(v, l, donemi, okul.ects ?? {}, simdi);
  v.OBS_ORTALAMA = l.reduce((x, o) => { x[o.program] = o.ortalama?.genel; return x; }, []);
  const eksik = (learn?.numaralar ?? []).filter(({ no }) => learn.numaralar.length > 1 && !eskiler.includes(no) && (!okunan[no] || olmadi[no])), eski = aktif && !eksik.length && !l.some((o) => donemi(o.notlar) === aktif) && l.find((o) => donemi(o.notlar) && donemi(o.notlar) < aktif); // mezun olunan numara eski dönemde kalır
  v.obsNotu = kaldi ? "OBS’de öteki numaran açık kaldı, Geçiş Yap’a basıp geri dön" : [eksik.length && `${eksik.map((x) => x.program || x.no).join(", ")} okunmadı, OBS’de Geçiş Yap’a basıp buraya dön`, eski && `OBS hâlâ ${eski.notlar.donem} dönemini gösteriyor`].filter(Boolean).join(". ");
}

// Müfredat Durum hangi dersin hangi yuvaya sayıldığını, Transkript Senaryosu bütün alınışları verir. Tekrar alınan dersin eski notu yenisi gelene kadar ortalamada sayılıyor ve yalnızca transkriptte yazıyor. Dönemler ilk alınan dersin yılından sayılır: 0 = 1. yıl güz. Yaz okulu ve tek ders sınavı önceki baharın içinde durur ve söylenir (disi).
function mufredatKur(v, l, donemi, ects, simdi) {
  Object.assign(v, { MUFREDAT: [], TRANSKRIPT: [], TRANSKRIPTSIZ: l.some((o) => o.mufredat && !o.transkript) }); if (!l.some((o) => o.mufredat)) return;
  const bugun = [v.AKTIF_DONEM, ...l.map((o) => donemi(o.notlar))].filter(Boolean).sort().at(-1) ?? tarihDonemi(simdi);
  const ilk = Math.min(+bugun.slice(0, 4), ...l.flatMap((o) => [...(o.mufredat?.dersler ?? []).flatMap((d) => d.alinan ?? []), ...(o.transkript?.liste ?? [])]).filter((a) => a.harf !== "EX").map((a) => a.yil)); // muafiyet önceki yıllardan gelebilir
  const kodSirasi = (k) => (k.slice(0, 4) - ilk) * 2 + (k.slice(5) !== "1"), sirasi = (a) => Math.max(0, (a.yil - ilk) * 2 + (a.mevsim !== "Güz")), disi = { Yaz: "yaz okulu", "Tek ders sınavı": "tek ders sınavı" }, simdiki = kodSirasi(bugun);
  const satir = (kod) => v.MUFREDAT.find((d) => !d.es && d.kod === kod), notsuz = (kredi, harfler) => (kredi === 0 || harfler.some((x) => ["S", "U", "P", "NP", "PASS"].includes(x))) && { notsuz: true }; // shortcut: kredisiz ders notsuz sayılıyor, harf notuyla biten kredisiz ders çıkarsa OBS'den ayrıca okunmalı
  const ayni = (a) => (b) => a.kod === b.kod && a.yil === b.yil && a.mevsim === b.mevsim;
  for (const { program, mufredat, transkript, notlar } of l.filter((o) => o.mufredat)) {
    let acikta = transkript?.liste ?? []; // yuvası henüz bulunmamış alınışlar
    const yerlestir = (d) => {
      const yuvada = d.alinan ?? [], butun = acikta.filter((x) => [d, ...yuvada].some((a) => [x.kod, x.asil].includes(a.kod))); acikta = acikta.filter((x) => !butun.includes(x));
      const alinan = [...yuvada, ...butun.filter((x) => !yuvada.some(ayni(x)))].toSorted((a, b) => sirasi(a) - sirasi(b) || MEVSIMLER.indexOf(a.mevsim) - MEVSIMLER.indexOf(b.mevsim)), son = alinan.at(-1), yuva = SECMELI_KOD.test(d.kod);
      // Çift ana dalın dersi ana dalda sayılıyorsa (es) notu ve dönemi oradan gelir. Seçmeli yuvaya alınan ders yuvanın yerine geçer.
      const anaDalda = (kod) => satir(kod)?.program === 0 && kod, ortak = program > 0 && (son ? v.TRANSKRIPT.some((x) => x.kod === son.kod) && anaDalda(son.kod) : !yuva && anaDalda(d.kod)), baska = son && son.kod !== d.kod && !(ortak && !yuva), x = son ?? d;
      let kod = baska ? son.kod : d.kod; for (let i = 2; !ortak && satir(kod); i++) kod = `${baska ? son.kod : d.kod} (${i})`;
      let plan = d.sira; if (plan <= simdiki) { plan = simdiki + 1; if (plan % 2 !== d.sira % 2) plan++; } // sırası geçmiş ders, aynı mevsimin ilk dönemine
      v.MUFREDAT.push({ program, sira: d.sira, kod, ad: baska ? son.ad : d.ad.replace(/ ?\[\d+\]$/, ""), akts: x.akts, kredi: x.kredi, plan, ...(yuva && baska && { secmeli: true }), ...(ortak && { es: ortak }), ...(d.yersiz && { yersiz: true }), ...notsuz(x.kredi, alinan.map((a) => a.harf)), ...(!d.alinan && !son && { okunamadi: true }) });
      const satirlar = alinan.map((a) => ({ kod: ortak || kod, donem: sirasi(a), harf: a.harf, disi: disi[a.mevsim], ...(!ortak && a.akts !== son.akts && { akts: a.akts, kredi: a.kredi }), ...(a.kod !== son.kod && { baska: { kod: a.kod, ad: a.ad } }) }));
      if (!ortak) { v.TRANSKRIPT.push(...satirlar); return; }
      if (!transkript) return;
      // Ortak dersin bitmiş alınışı iki transkriptin yalnızca birinde yazıyorsa ortalamaya da yalnızca orada girer (yalniz). Not öteki numaraya aktarılırken dönemi değişmiş olabilir, harfi aynıysa aynı alınıştır.
      const anadaki = v.TRANSKRIPT.filter((y) => y.kod === ortak), burada = satirlar.filter((a) => { const i = [(y) => y.donem === a.donem && y.disi === a.disi, (y) => y.harf === a.harf].map((f) => anadaki.findIndex(f)).find((n) => n >= 0); return i == null || !anadaki.splice(i, 1); });
      for (const y of anadaki) if (y.harf) y.yalniz = 0;
      v.TRANSKRIPT.push(...burada.map((a) => (a.harf ? { ...a, yalniz: program } : a)));
    };
    mufredat.dersler.forEach(yerlestir);
    // Müfredatta yeri yazmayan ders ayrı satır olur (yersiz).
    while (acikta.length) { const kod = acikta.at(-1).asil ?? acikta.at(-1).kod, a = acikta.findLast((x) => x.kod === kod) ?? acikta.at(-1); yerlestir({ sira: sirasi(a), kod, ad: a.ad, akts: a.akts, kredi: a.kredi, alinan: [], yersiz: true }); }
    // Not Listesi'ndeki harf müfredattan ve transkriptten önce gelebilir, onlar günde bir okunuyor.
    const t = donemi(notlar) ? Math.max(0, kodSirasi(donemi(notlar))) : simdiki;
    for (const { kod, ad, harf } of notlar?.liste ?? []) {
      const once = v.TRANSKRIPT.find((y) => y.kod === kod && y.donem === t && !y.disi); if (once) { once.harf ??= harf; continue; }
      if (!satir(kod)) v.MUFREDAT.push({ program, sira: t, kod, ad, akts: ects[kod]?.akts ?? null, kredi: ects[kod]?.kredi ?? null, plan: t, yersiz: true, ...notsuz(ects[kod]?.kredi, [harf]) });
      v.TRANSKRIPT.push({ kod, donem: t, harf });
    }
  }
  for (const x of v.TRANSKRIPT) if (["I", "P"].includes(x.harf)) Object.assign(x, { gecici: x.harf, harf: null }); // yönetmelik m. 21: I harfe çevrilecek, P ise ders sonraki dönem sürüyor. İkisi de son not değil
  v.TRANSKRIPT.sort((a, b) => a.donem - b.donem || !!a.disi - !!b.disi);
  const kalan = v.MUFREDAT.some((d) => !d.es && !v.TRANSKRIPT.some((x) => x.kod === d.kod)); // son dönemde kalan ders varsa bir yıl daha
  v.DONEMLER = Array.from({ length: 2 * Math.ceil((Math.max(simdiki + kalan, ...v.TRANSKRIPT.map((x) => x.donem), ...v.MUFREDAT.filter((d) => !d.yersiz).map((d) => d.sira)) + 1) / 2) }, (_, i) => { const yil = ilk + (i >> 1), guz = i % 2 === 0; return { ad: `${yil}–${yil + 1} ${guz ? "Güz" : "Bahar"}`, mevsim: guz ? "Güz" : "Bahar", yil: guz ? yil : yil + 1 }; });
  v.SIMDIKI_DONEM = simdiki;
}
// ---------- AKTS kataloğu ----------
const SECMELI_KOD = /^(R?ELEC|TMD|FIELD|POOL) /; // müfredattaki seçmeli yuvası, ders değil
const katalogHali = (x) => (!x ? "henüz okunmadı" : x.okunamadi ? "okunamadı" : ""); // ders sayfaları bir seferde değil, birkaç dakikada okunur
function kataloguKur(v, ects) {
  Object.assign(v, { KONULAR: {}, ON_HAZIRLIK: {}, KAYNAKLAR: {}, ASISTANLAR: {}, ONKOSUL: {}, ONKOSUL_METNI: {}, ONKOSUL_SECENEK: {}, KATALOG_AKTS: Object.fromEntries(Object.entries(ects).map(([kod, x]) => [kod, x?.akts])) });
  for (const d of v.DERSLER) {
    const x = ects[d.kod]; d.konusuz = !d.kod ? "" : katalogHali(x); if (!x || x.okunamadi || x.yok) continue;
    d.izlence = `https://ects.ieu.edu.tr/new/syllabus${x.yeni ? "_v2" : ""}.php?course_code=${encodeURIComponent(d.kod)}&lang=tr`;
    if (x.konular.some(Boolean)) { v.KONULAR[d.id] = x.konular; v.ON_HAZIRLIK[d.id] = x.hazirlik; }
    v.KAYNAKLAR[d.id] = { kitap: x.kitap, onerilen: x.onerilen }; v.ASISTANLAR[d.id] = x.asistanlar;
  }
  const kendi = new Set([...(v.MUFREDAT ?? []), ...(v.TRANSKRIPT ?? [])].map((d) => d.kod));
  for (const { kod } of v.MUFREDAT ?? []) {
    const x = ects[kod]; if (SECMELI_KOD.test(kod)) continue;
    // Koşulun ("CE 303 ya da CE 323") öğrencinin müfredatında ya da transkriptinde tek karşılığı varsa denetlenir. Yoksa yazısı ve seçenekleri kalır, Müfredat onlara tek tek bakar (kosulHali): kodu değişmiş ya da yerine başka ders sayılmış olabilir.
    const l = x?.onkosul?.map((g) => teke(g.filter(([k]) => kendi.has(k))));
    if (!x || x.okunamadi || x.yok || x.onkosulMetni) v.ONKOSUL_METNI[kod] = buyuk(katalogHali(x)) || (x.yok ? "Katalogda yok" : x.onkosulMetni);
    else if (l?.every(Boolean)) v.ONKOSUL[kod] = l; else if (l) v.ONKOSUL_SECENEK[kod] = x.onkosul, v.ONKOSUL_METNI[kod] = x.onkosul.map((g) => g.map(([k]) => k).join(" ya da ")).join(" ve ");
  }
}
// Unvanlar atılır: "Dr. Öğr. Üyesi Ad Soyad" ile "Ad Soyad" aynı kişi.
const UNVAN = /^(?:(?:Prof|Doç|Dr|Öğr|Üyesi|Araş|Arş|Gör|Yrd)(?:\.\s*|\s+))+/i, ayniAd = (a, b) => sade(a.replace(UNVAN, "")) === sade(b.replace(UNVAN, ""));
const learnMaili = (m) => /(^|[@.])(ieu)?learn[@.]/.test(m.adres); // "İEU Learn", learn@izmirekonomi.edu.tr
const kodVar = (d, yazi, once = "") => !!d.kod && new RegExp(`(?<![\\p{L}\\d])${once}${d.kod.replace(" ", "\\s*")}(?![\\p{L}\\d])`, "iu").test(yazi);
// Mail bir derse yalnızca kesinse bağlanır: gönderen tek bir dersin hocası, IEULearn'ün ödev mailinin yazdığı ders ("2026-1 CE 221 … dersi için yeni ödev") ya da konuda tek bir dersin kodu ya da hocanın OBS'den yolladığı mailin "Ders : CE 221(4) …" satırı. Yoksa Genel.
const obsMaili = (m) => /^academicinbox@/.test(m.adres);
const mailinDersi = (m, dersler, metin) => (teke(dersler.filter((d) => d.egitmenler.some((e) => e.mail && ayniAdres(e.mail) === ayniAdres(m.adres)))) ?? teke(dersler.filter((d) => learnMaili(m) && kodVar(d, m.ozet, `${d.donem} `))) ?? teke(dersler.filter((d) => kodVar(d, m.konu))) ?? teke(dersler.filter((d) => obsMaili(m) && satirlari(metin).some((s) => /^Ders\s*:/.test(s) && kodVar(d, s)))))?.id ?? "genel";
// Okul herkese yolladıklarını tek adresten atıyor (ogr-tum@ekoid…), asıl birimi yalnızca metnin sonu söylüyor: birimin adı, altında "4 Kas 2026 12:22:29" ya da "25 Aralık 2026 15:35 | December 25, …". Okunamazsa mail "Diğer okul duyuruları"nda kalır.
// Gerçek maillerde ad mail adresine bağlantılı, çoğunda tarihle arasında okulun resmi var: ikisi de atılır.
const satirlari = (metin) => (metin ?? []).flatMap((p) => p.replace(BAG, "$1").split(/\n| \| /)).map((s) => s.trim()).filter((s) => s && !/^(\[resim[^\]]*\]\s*)+$/.test(s));
function birimiBul(metin) { const l = satirlari(metin).slice(-10), i = l.findLastIndex((s) => /^\d{1,2} \p{L}{3,8} 20\d\d,? \d\d:\d\d/u.test(s)); return i > 0 && l[i - 1].length < 80 ? l[i - 1] : null; }
// Birimin adı Türkçe harfsiz geliyor ("Kutuphane Mudurlugu"). Burada olmayan birim kendi yazdığı adla "Diğer okul duyuruları"na düşer.
const harfsiz = (s) => sade(s).normalize("NFD").replace(/\p{M}/gu, "");
const BIRIMLER = { "ogrenci dekanligi": ["Öğrenci Dekanlığı", "ogrenci"], "sistem ve operasyon mudurlugu": ["Sistem ve Operasyon", "ogrenci"], "genelsekreterlikofisi": ["Genel Sekreterlik", "ogrenci"], "yonetim bilgi sistemleri mudurlugu": ["Yönetim Bilgi Sistemleri", "ogrenci"],
  "saglik, kultur ve spor mudurlugu": ["Sağlık, Kültür ve Spor", "kampus"], "sanat koordinatorlugu": ["Sanat Koordinatörlüğü", "kampus"],
  "kutuphane mudurlugu": ["Kütüphane"], "teknoloji transfer ofisi": ["Teknoloji Transfer Ofisi"], "kurumsal iletisim mudurlugu": ["Kurumsal İletişim"], "uluslararasi iliskiler ofisi": ["Uluslararası İlişkiler"], "puam": ["PUAM"], "ieu yayinevi": ["İEÜ Yayınevi"], "yaratici ekonomi arastirmalari merkezi": ["Yaratıcı Ekonomi Araştırmaları Merkezi"],
  "fen ve edebiyat fakultesi": ["Fen ve Edebiyat Fakültesi"], "guzel sanatlar ve tasarim fakultesi": ["Güzel Sanatlar ve Tasarım Fakültesi"], "iletisim fakultesi": ["İletişim Fakültesi"], "saglik bilimleri fakultesi": ["Sağlık Bilimleri Fakültesi"], "tip fakultesi": ["Tıp Fakültesi"], "isletme fakultesi": ["İşletme Fakültesi"], "hukuk fakultesi": ["Hukuk Fakültesi"], "muhendislik fakultesi": ["Mühendislik Fakültesi"],
  "lisansustu egitim enstitusu": ["Lisansüstü Eğitim Enstitüsü"], "uygulamali yonetim bilimleri yuksekokulu": ["Uygulamalı Yönetim Bilimleri Yüksekokulu"], "meslek yuksekokulu": ["Meslek Yüksekokulu"] };
function mailinYeri(m, metin) {
  if (learnMaili(m)) return { yer: "learn" }; if (obsMaili(m)) return { yer: "obs" };
  if (!/@ekoid\./.test(m.adres)) return { yer: /[@.](ieu|izmirekonomi)\.edu\.tr$/.test(m.adres) ? "kisiler" : "dis" };
  const konu = m.konu.replace(/^(\s*\[[\w-]+\])+\s*/, "") || m.konu, yazi = birimiBul(metin); if (!yazi) return { konu, kimden: "Okul duyurusu", yer: "okul" };
  const birim = harfsiz(yazi), [ad, yer] = Object.hasOwn(BIRIMLER, birim) ? BIRIMLER[birim] : [yazi, UNVAN.test(yazi) ? "ogrenci" : "okul"]; // rektör kendi adıyla yazıyor
  return { konu, kimden: ad, birim, yer: yer ?? "okul" };
}
// IEULearn her duyuru, ödev ve mesaj için bir de mail atıyor. Aslı burada görünüyorsa mail gizlenir, bulunamazsa kalır. "Lab 1" iki derste de olabilir: ödevin dersi de tutmalı, dersi burada yoksa mail kalır. Duyuru maili dersini yazmıyor.
function asilBul(m, ders, v) {
  if (!learnMaili(m)) return null;
  const [, tur, ad] = m.konu.match(/^(Duyuru|Yeni Ödev|Ödev gönderildi|[^:]+):\s*(.+)$/) ?? [], ayni = (x) => sade(x) === sade(ad) || (/(\.\.\.|…)$/.test(ad) && sade(x).startsWith(sade(ad.replace(/(\.\.\.|…)$/, ""))));
  if (!ad) return null;
  if (tur === "Duyuru") return v.DUYURULAR.find((d) => ayni(d.baslik))?.asilId ?? null;
  if (tur === "Yeni Ödev" || tur === "Ödev gönderildi") return v.ODEVLER.find((o) => ders !== "genel" && ayni(o.ad) && o.ders === ders)?.id ?? null;
  return v.ILETILER.find((i) => (i.tur ? sade(i.baslik) === sade(m.konu) : ayniAd(i.kimden, tur) && ayni(i.baslik)))?.id ?? null;
}
