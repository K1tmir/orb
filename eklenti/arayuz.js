// Arayüz: beş yer ve dersler. Kural: her şeyin tek bir yeri var.
// Mesajlar = okunacaklar, Takvim = tarihi olan her şey (ödev, test, sınav ve ayrıntıları), ders programı = Bugün, dosya ve kayıtlar = kendi dersinde.

const svg = (yol) => new Html(`<svg viewBox="0 0 24 24" aria-hidden="true">${yol}</svg>`);
// Logo: logo/svg/orb-horizontal-light.svg. Renkleri arayuz.css verir, koyu temada değişir. Adı yanındaki gizli yazıdan okunur.
const LOGO = new Html(`<svg class="logo" viewBox="26 4 660.56 250" aria-hidden="true"><circle cx="128" cy="106" r="89.7" class="beyaz"/><path class="top" fill-rule="evenodd" d="M43.67 137.44Q73.37 130.48 97 118.2Q97 94 104.5 78 Q84 80 64 94 Q76 68 100 67.5 Q88 54 71 50.5 Q94 42 110 63.5 Q126 43 149 53.5 Q132 56 120.5 67.5 Q146 69 155 94.5 Q136 82 115.5 78 Q113.5 96 119 119.01Q152.21 136.63 213.88 132.92A90 90 0 1 0 43.67 137.44ZM63.61 191.45A107 107 0 0 0 192.39 191.45L202.88 230.41Q206 242 194 242H62Q50 242 53.12 230.41Z"/><path class="kum" fill-rule="evenodd" d="M49.19 149.46Q83.7 141.29 108 127Q141.33 150.33 207.98 147.28A90 90 0 0 1 200.05 159.93C183.17 160.94 171.19 163.47 156 166C132 170 116 158 84 164C112 172 128 184 156 184C162.75 184 168.96 183.46 175.09 182.7A90 90 0 0 1 49.19 149.46Z"/><path class="kum" fill-rule="evenodd" d="M156 72A20 20 0 1 1 196 72A20 20 0 1 1 156 72Z"/><path class="ad" fill-rule="evenodd" d="M248 125A85 85 0 1 1 418 125A85 85 0 1 1 248 125ZM278 125A55 55 0 1 1 388 125A55 55 0 1 1 278 125ZM438 208V90H468V96.46A61 61 0 0 1 536.56 100.93L518.09 124.57A31 31 0 0 0 468 149V208ZM552.56 208V42H582.56V96.46A61 61 0 1 1 582.56 201.54V208ZM582.56 149A31 31 0 1 1 644.56 149A31 31 0 1 1 582.56 149Z"/></svg>`);
// d: dolu gövde. Ders simgelerinde ayrıca k (rozet renginde kesik çizgi) ve kd (rozet renginde delik) var; onlar yalnız rozetin içinde çalışır.
const IKON = {
  bugun: svg('<circle class="d" cx="12" cy="12" r="3.500"/><path d="M12 2.800v2M12 19.200v2M2.800 12h2M19.200 12h2M5.500 5.500l1.400 1.400M17.100 17.100l1.400 1.400M5.500 18.500l1.400-1.400M17.100 6.900l1.400-1.400"/>'),
  mesajlar: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path class="d" d="M4.500 6.500h15L12 12.500z"/>'),
  takvim: svg('<rect x="3.500" y="5" width="17" height="16" rx="3"/><path class="d" d="M4.500 6.500h15V9h-15z"/><path d="M8 3v3M16 3v3"/>'),
  devamsizlik: svg('<circle class="d" cx="9.500" cy="7.500" r="3"/><path class="d" d="M3.500 20c0-4 2.300-6 6-6 1.500 0 2.800.3 3.800 1v5z"/><path d="M15.500 11.500l2.200 2.200 4-4.500"/>'),
  notlar: svg('<path stroke-width="3.600" d="M5 19v-5M12 19V5M19 19v-9"/>'),
  dersler: svg('<path d="M12 6.500C14 5 17 4.500 21 4.800v13.400c-4-.3-7 .2-9 1.800"/><path class="d" d="M12 6.500C10 5 7 4.500 3 4.800v13.400c4-.3 7 .2 9 1.800z"/>'),
  ayarlar: svg('<path d="M3 7.500h18M3 16.500h18"/><circle class="d" cx="15.500" cy="7.500" r="2.200"/><circle class="d" cx="8.500" cy="16.500" r="2.200"/>'),
  uyari: svg('<path d="M12 4 3 20h18z"/><path d="M12 10v4M12 16.900v.1"/>'),
  yildiz: svg('<path d="m12 3.500 2.650 5.360 5.910.860-4.280 4.170 1.010 5.890L12 17l-5.290 2.780 1.010-5.890-4.280-4.170 5.910-.860z"/>'),
  onay: svg('<path stroke-width="2.400" d="m6 12.500 4 4L18 8"/>'),
  genel: svg('<path d="M3.500 13.500 6.500 5h11l3 8.500"/><path class="d" d="M3.500 13.500H8.500L10 16h4l1.500-2.500h5V19h-17z"/>'),
  kisiler: svg('<circle class="d" cx="12" cy="7.500" r="3.500"/><path class="d" d="M5 20c0-4 2.800-6 7-6s7 2 7 6z"/>'),
  ogrenci: svg('<rect x="2.800" y="5" width="18.400" height="14" rx="3"/><circle class="d" cx="8.500" cy="10" r="1.300"/><path class="d" d="M6.500 15.500c0-1.500.700-2 2-2s2 .5 2 2z"/><path d="M14.500 10h3M14.500 14h3"/>'),
  kampus: svg('<path d="M3 6.500h18v3.200a2.400 2.400 0 0 0 0 4.600v3.200H3v-3.200a2.400 2.400 0 0 0 0-4.600z"/><path class="d" d="m12 9 .9 1.900 2.100.300-1.500 1.500.350 2.100L12 13.800l-1.850 1 .350-2.100L9 11.200l2.100-.300z"/>'),
  okul: svg('<path class="d" d="M4 9.500h4L17 5v13l-9-4.500H4z"/><path d="M8 15l1.200 5M20.500 9.500v4"/>'),
  dis: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/>'),
  sessizde: svg('<path class="d" d="M6.500 11v3L5 17h9.500zM10.500 5.200A5.500 5.500 0 0 1 17.500 10.500v3.500z"/><path d="M10.500 20.500h3M4 4l16 16"/>'),
  zil: svg('<path class="d" d="M6.500 14v-3.500a5.500 5.500 0 0 1 11 0V14l1.500 3H5z"/><path d="M10.500 20.500h3M12 3v1.500"/>'),
  yenile: svg('<path d="M20 12a8 8 0 1 1-2.500-5.800L20 8.500M20 3.500v5h-5"/>'),
  tema: svg('<path class="d" d="M19.800 14.500A8.300 8.300 0 1 1 9.500 4.200a6.700 6.700 0 0 0 10.300 10.300z"/>'),
  bulut: svg('<path d="M7 19a4.500 4.500 0 0 1-.6-8.950 6 6 0 0 1 11.500-.9A5 5 0 0 1 17 19z"/>'),
  kes: svg('<path d="M10 6.500l1.500-1.500a4.250 4.250 0 0 1 6 6L16 12.500M14 17.500 12.500 19a4.250 4.250 0 0 1-6-6L8 11.500M4 4l16 16"/>'),
  yukle: svg('<path d="M12 15.500V4M7 8.800l5-5 5 5M4.500 20.500h15"/>'),
  surpriz: svg('<path fill="currentColor" stroke="none" opacity=".5" d="M9.44 5.31 12.85 3.22 14.36 5.69 10.95 7.78ZM6.85 12.1 8.55 12.1 8.55 15.3 6.85 15.3Z"/><path fill="currentColor" stroke="none" d="M14.5 2H19a3 3 0 0 1 3 3V19a3 3 0 0 1-3 3H6L9.12 14.65A5.8 5.8 0 1 0 12.32 7.13Z"/><path fill="#e2401f" stroke="none" d="M4.8 3 1.2 9.9l13.3 2.6Z"/>'), // logo/easteregg.svg
  metin: svg('<path d="M5.500 3.500H14l4.500 4.500v12.500h-13z"/><path class="d" d="M14 3.500V8h4.500z"/><path d="M9 12.500h6M9 16.500h6"/>'),
};
// Simge dersin kodundan bulunur (dersler.js), renk listedeki sırasından.
const DERS_RENKLERI = ["#167ab6", "#12806f", "#a8467e", "#c23f4f", "#5b7f2b", "#96690a", "#7659b8", "#56697c"];
const dersBicimi = document.head.appendChild(document.createElement("style"));
// Takvimdeki renk açıklamasında sınavın karesi: her ders başka renkte olduğu için üç ders rengi yan yana.
const SINAV_RENGI = `\n.renkler .sinav { background: linear-gradient(90deg, ${DERS_RENKLERI[0]} 33%, ${DERS_RENKLERI[2]} 33% 67%, ${DERS_RENKLERI[4]} 67%); }`;
const renkVer = () => { for (const d of DERSLER) d.kisa = d.ad; dersBicimi.textContent = DERSLER.map((d, i) => `[data-ders="${d.id}"] { --d: ${DERS_RENKLERI[i % DERS_RENKLERI.length]}; }`).join("\n") + SINAV_RENGI; };
veriDegisince.push(renkVer); renkVer();
const dersSimgesi = (d) => svg(DERS_SIMGELERI[d.simge ?? OKUL_DERSLERI[d.kod]?.[2] ?? "kitap"]);
const rozet = (id) => h`<span class="rozet" data-ders="${dersBul(id) ? id : "genel"}">${dersBul(id) ? dersSimgesi(dersBul(id)) : IKON[id] ?? IKON.genel}</span>`;

// ---------- İskelet ----------
const sonGelenler = () => mesajlar().filter((m) => sesli(m) && yeniMi(m));
// IEULearn'ün zili her olay için ayrı bildirim atıyor. Burada bildirim listesi yok: yeni ödev, test, dosya ve not kendi dersinde durur, menüde ders başına tek sayı görünür, ders açılınca söner.
// gorulen[ders]: dersin son açılışı (simdi) ve ondan önceki (once). Bu bakışta açılan derste yeniler bakış bitene kadar işaretli kalır.
const gorulduMu = (ders) => { const g = ders === "genel" ? { simdi: sonBakis } : durum.gorulen?.[ders]; return !g ? "" : g.simdi > sonBakis ? g.once : g.simdi; };
const dersteYeni = (ders, x) => !!x.ilk && x.ilk > gorulduMu(ders);
const yenilikler = (ders) => [
  ...[...bekleyenOdevler(ders), ...bekleyenTestler(ders)].map((o) => [testMi(o) ? kucuk(o.etiket ?? "test") : "ödev", o]), // süresi geçen ya da teslim edilen sayılmaz
  ...materyaller(ders).flatMap((b) => b.dosyalar).map((f) => ["dosya", f]),
  ...(okunmus("ieulearn") ? NOTLAR_LEARN : []).filter((n) => n.ders === ders).map((n) => ["not", n]),
].filter(([, x]) => dersteYeni(ders, x)).map(([tur, x]) => ({ tur, ilk: x.ilk }));
const gorulmemis = (ders) => yenilikler(ders).filter((y) => y.ilk > (durum.gorulen?.[ders]?.simdi ?? "")).length;
const yeniSayisi = (ders) => { const n = gorulmemis(ders); return n > 0 && h`<b>${n}<span class="gizli"> yenilik</span></b>`; };
const yeniSatiri = (ders) => { const l = yenilikler(ders), turler = [...new Set(l.map((y) => y.tur))]; return l.length > 0 && h`<p class="yenilik"><strong>Yeni:</strong> ${turler.map((t) => `${l.filter((y) => y.tur === t).length} ${t}`).join(", ")}</p>`; };
const isYap = (o) => ({ tur: testMi(o) ? "Test" : "Teslim", t: o.son ? new Date(o.son) : null, ders: o.ders, ad: o.ad, oge: o });
const isler = (ders) => [...bekleyenOdevler(ders).map(isYap), ...bekleyenTestler(ders).map(isYap)].sort(zamanSirasi);
const neZaman = (t, yaz = zaman) => (t ? yaz(t) : "son teslim tarihi yazmıyor");
const YERLER = [["bugun", "Bugün"], ["mesajlar", "Mesajlar", () => sonGelenler().length], ["takvim", "Takvim"], ["devamsizlik", "Devamsızlık"], ["notlar", "Notlar"]];

// Menüdeki sistem durumları: Ayarlar'daki sözlerle, son denemeden bilinen hal. Çevrimiçi olmayanın altında son okuması da yazar.
const durumSatiri = (d) => { const hal = okuma.sistem[d.id]; return h`<li data-hal="${hal === "guncel" ? "acik" : d.sorunlu ? "sorun" : ""}"><i aria-hidden="true"></i><span>${d.ad}</span> <strong>${hal === "guncel" && okunuyor.has(d.id) ? "Okunuyor…" : d.etiket}</strong>${hal !== "guncel" && h` <small>${d.son ? h`Son okuma ${zaman(d.son)}` : "Hiç okunmadı"}</small>`}</li>`; };
const durumlar = () => h`<section class="durumlar"><h2><a href="#ayarlar" id="durumlar">Bağlı sistemler</a></h2><ul>${Object.keys(SISTEMLER).map(durumBilgisi).map(durumSatiri)}</ul></section>`;

// Telefonda sağ üstte: her sistemin simgesi. Çevrimiçiyse yeşil noktalı, değilse soluk ve üstü çizili. Dokununca nedeni ve giriş bağlantısıyla Ayarlar.
const SISTEM_IKON = {
  ieulearn: svg('<path class="d" d="M12 5.500 2.800 9.700 12 14l9.200-4.300z"/><path d="M6 14v3.200c1.700 1.500 3.700 2.100 6 2.100s4.300-.6 6-2.100V14"/>'), obs: svg('<path class="d" d="M12 3.800 3.500 8.500h17z"/><path d="M6 12v5.500M12 12v5.500M18 12v5.500M3.500 21h17"/>'),
  panopto: svg('<rect x="2.800" y="5" width="18.400" height="14" rx="3"/><path class="d" d="M10.500 9.700v4.600l3.800-2.300z"/>'), webmail: IKON.mesajlar, sinav: svg('<rect x="4.500" y="3.500" width="15" height="17.500" rx="3"/><path d="M8 9.500l1.500 1.500L12.500 8M8 16h8M15.500 9.500h.500"/>'),
  acilan: svg('<circle class="d" cx="5" cy="6.500" r="1.300"/><circle class="d" cx="5" cy="12" r="1.300"/><circle class="d" cx="5" cy="17.500" r="1.300"/><path d="M9.500 6.500h11M9.500 12h11M9.500 17.500h11"/>'),
};
const sistemSimgeleri = () => { const l = Object.keys(SISTEMLER).map(durumBilgisi).filter((d) => okuma.sistem[d.id] === "guncel" || d.sorunlu); return h`<a href="#ayarlar" id="sistem-simgeleri" title="Bağlı sistemler">${l.map((d) => { const acik = okuma.sistem[d.id] === "guncel"; return h`<span class="sistem" data-acik="${String(acik)}">${SISTEM_IKON[d.id]}<span class="gizli">${d.ad}: ${acik ? "çevrimiçi" : kucuk(d.etiket)}. </span></span>`; })}</a>`; };

function iskelet(yer, ders, icerik) {
  const link = ([id, ad, say]) => h`<li><a href="#${id}" ${id === yer && h`aria-current="page"`}>${IKON[id]}<span>${ad}</span>${say?.() > 0 && h`<b>${say()}</b>`}${uyusmazSay(id)}</a></li>`;
  const ayarda = ["ayarlar", "ai", "dusun"].includes(yer) && h`aria-current="page"`;
  return h`<a class="atla" href="#baslik" data-eylem="atla">İçeriğe geç</a>
    <nav class="yan" aria-label="Bölümler" data-kaydir="yan"><p class="marka"><a href="#bugun">${LOGO}<span class="gizli">Orb</span></a></p><ul>${YERLER.map(link)}</ul>
      ${dersler().length > 0 && h`<h2>Derslerim</h2>`}<ul>${dersler().map((d) => h`<li><a href="#ders/${d.id}" ${d.id === ders && h`aria-current="page"`} title="${d.ad}">${rozet(d.id)}<span class="ders-ad">${d.kisa}</span>${yeniSayisi(d.id)}</a></li>`)}</ul>${durumlar()}<ul class="son"><li><a href="#ayarlar" ${ayarda}>${IKON.ayarlar}<span>Ayarlar</span></a></li></ul></nav>
    <header class="ust">${sistemSimgeleri()}<a href="#ayarlar" id="ayar-ikonu" title="Ayarlar" ${ayarda}>${IKON.ayarlar}<span class="gizli">Ayarlar</span></a></header>
    <nav class="alt-cubuk" aria-label="Bölümler, dar ekran"><ul>${YERLER.map(link)}<li><a href="#dersler" ${["dersler", "ders"].includes(yer) && h`aria-current="page"`}>${IKON.dersler}<span>Dersler</span></a></li></ul></nav>
    <main id="icerik" class="${yer}">${ornek && h`<p class="ornek"><strong>Örnek veri.</strong> Kişiler, dersler ve notlar uydurma, tarih 22 Aralık 2026’da sabit. Değiştirdiklerin saklanmaz. <button type="button" class="yazi" data-eylem="ornekten-cik" id="ornekten-cik">Örnekten çık</button></p>`}${icerik}</main>`;
}
const baslik = (ad, alt) => h`<header class="bas"><h1 id="baslik" tabindex="-1">${ad}</h1>${alt && h`<p>${alt}</p>`}</header>`;
const secici = (etiket, liste, secili) => h`<nav class="secici" aria-label="${etiket}">${liste.map(([id, ad, adres, n]) => h`<a href="${adres}" ${id === secili && h`aria-current="page"`}>${ad}${n > 0 && h` <span>${n}</span>`}</a>`)}</nav>`;
// Kısa uyarı: ne oldu, veri ne zamandan, ne yapılacak. Uzun açıklaması Ayarlar'da.
const not = (sistemler) => { const l = sorunlular(sistemler); return l.length > 0 && h`<ul class="uyarilar">${l.map((d) => h`<li data-durum="${okuma.sistem[d.id]}"><strong>${d.ad}: ${kucuk(d.etiket)}.</strong> ${d.eksik && `${d.eksik}. `}${{ dolu: "Orada Not Listesi’ne geçince okunur. ", dil: "Orada Türkçe’ye geçince okunur. ", izin: "Araç çubuğundaki Orb düğmesine basınca yeniden sorulur. " }[okuma.sistem[d.id]]}${d.son ? h`Son okuma ${zaman(d.son)}.` : "Hiç okunmadı."} ${d.eylem}</li>`)}</ul>`; };
const derssiz = () => dersler().length === 0 && h`<div class="kart toplamlar">${bos(["ieulearn", "obs"], "Bu dönem dersin yok.")}</div>`; // dönem arasında herkes böyle
const kart = (ad, icerik, link, sinif = "") => h`<section class="kart ${sinif}"><header><h2>${ad}</h2>${link}</header>${icerik}</section>`;
const cubuk = (oran) => h`<span class="cubuk" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, oran))}%"></i></span>`;
const tamAn = (t, bitis) => zaman(t, `${uzunGun(t)} ${saatYaz(t)}${bitisi(bitis)}`);
const bitisi = (t) => (t ? `–${saatYaz(t)}` : "");

// ---------- Uyuşmazlık ----------
// Genel kural: öğrencinin yazdığı, IEULearn, OBS ve sınav sitesi birbirini tutmuyorsa Orb birini kendiliğinden seçmez. Değerler kırmızı kutuda durur, kutu kapatılamaz,
// seçilene kadar o değere bağlı sonuç hesaplanmaz. Seçim o günkü değerlerle saklanır, biri değişirse yeniden sorulur. Hiçbir kayıt silinmez.
// u: { id, ad, secenekler: [["kendi" | "ieulearn" | "obs", değer]], secim: seçilen kaynak | null }. veri: düğmelerin eylemi.
const KAYNAK = { ...SISTEMLER, program: { e: "final programına", de: "final programında" } }; // final programı da OBS'de, ama Sınav Takvimi'nden ayrı
const kaynakAdi = (x) => (x === "kendi" ? "Seninki" : buyuk(`${KAYNAK[x].de}ki`)), kaynakDegeri = ([x, deger]) => `${x === "kendi" ? "sende" : KAYNAK[x].de} ${deger}`;
const uyusmazlik = (kayit, key, ad, secenekler) => { const s = kayit?.[key], imza = JSON.stringify(secenekler); return { key, ad, secenekler, imza, secim: s?.imza === imza ? s.sec : null }; };
const uyusmazKutusu = (u, veri) => u.secim ? h`<p class="secildi"><span>${buyuk(u.ad)}: <strong>${kaynakAdi(u.secim).replace("Seninki", "seninki")} geçerli.</strong> ${buyuk(u.secenekler.filter(([x]) => x !== u.secim).map(kaynakDegeri).join(", "))}</span><button type="button" class="yazi" id="${u.id}-degistir" ${veri} aria-label="${u.ad}: seçimi değiştir">Değiştir</button></p>`
  : h`<div class="uyusmaz" role="group" aria-label="${u.ad} uyuşmuyor, birini seç"><p>${IKON.uyari}<span><strong>${buyuk(u.ad)} uyuşmuyor.</strong> Hangisi geçerli olsun?</span></p><div>${u.secenekler.map(([x, deger]) => h`<button type="button" id="${u.id}-${x}" ${veri} data-sec="${x}"><small>${kaynakAdi(x)}</small> <strong>${deger}</strong></button>`)}</div></div>`;
// Seçilince odak "Değiştir"e, geri alınınca ilk seçeneğe gider.
const uyusmazOdak = (u, sec) => { odakIste = `${u.id}-${sec ? "degistir" : u.secenekler[0][0]}`; };
// Sınav tarihi: seçilene kadar iki tarih de takvimde durur, sınav kaçmasın. İkisi de geçtiyse sorulmaz.
// Ara sınav ve finalde sorulmaz: sınav sitesi, final programı, Sınav Takvimi, IEULearn sırasıyla ilki geçer, öbürü ayrıntıda yazar. Öğrencinin seçimi hepsini geçer.
const KAYNAK_SIRASI = ["sinav", "program", "obs", "ieulearn"];
const tarihSorusu = (s) => {
  const i = okunmus("ieulearn") ? SINAVLAR_LEARN.findIndex((l) => l.ders === s.ders && sade(l.ad) === sade(s.ad) && ![s, s.programda, s.sitede].some((x) => x && +new Date(x.tarih) === +new Date(l.tarih))) : -1;
  const l = Object.entries({ ieulearn: SINAVLAR_LEARN[i], [s.siteden ? "sinav" : s.yayin ? "program" : "obs"]: s, ...(s.programda && { program: s.programda }), ...(s.sitede && { sinav: s.sitede }) }).filter(([, x]) => x); if (l.length < 2 || (!donemSinavi(s) && l.every(([, x]) => gecti(x.tarih)))) return null;
  const u = { ...uyusmazlik(durum.sinavSecim, `${s.ders}:${s.ad}`, `${s.ad} tarihi`, l.map(([x, { tarih: t, iptal }]) => [x, `${gunAy(t)} ${saatYaz(t)}${iptal ? ", iptal edildi" : ""}`])), id: `sec-t-${i < 0 ? `p${SINAVLAR.indexOf(s)}` : i}`, ders: s.ders, sinav: s, tarih: Object.fromEntries(l) };
  const sira = (x) => (u.tarih[x].iptal ? 9 : u.tarih[x].siteOnayi ? 0 : KAYNAK_SIRASI.indexOf(x)); if (donemSinavi(s)) u.secim ??= KAYNAK_SIRASI.filter((x) => u.tarih[x]).sort((a, b) => sira(a) - sira(b))[0];
  return u;
};
const tarihUyusmazlari = (ders) => (!sinavOkundu() ? [] : SINAVLAR.filter((s) => s.tarih && !donemSinavi(s) && dersin(ders)(s)).flatMap((s) => tarihSorusu(s) ?? []));
function sinavTarihi(s) {
  const u = tarihSorusu(s); if (!u) return null;
  if (donemSinavi(s)) { const k = u.tarih[u.secim], gun = (x) => x.tarih.slice(0, 10); // dersliği yazmıyorsa ancak aynı günü yazan kaynaktan
    return [{ ...s, tarih: k.tarih, bitis: k.bitis, yer: k.yer ?? Object.values(u.tarih).find((x) => x.yer && !x.iptal && gun(x) === gun(k))?.yer, yayin: k.yayin, siteden: u.secim === "sinav", soru: u }]; }
  const biri = (x) => ({ ...s, tarih: u.tarih[x].tarih, bitis: u.tarih[x].bitis, yer: x === "ieulearn" ? s.yer : u.tarih[x].yer ?? s.yer }); // bitiş saati yalnızca final programında ve sınav sitesinde yazıyor
  return u.secim ? [biri(u.secim)] : Object.keys(u.tarih).map((x) => ({ ...biri(x), ad: `${s.ad}, ${KAYNAK[x].e} göre`, asil: s, kaynak: x }));
}
const tarihKutulari = (ders) => tarihUyusmazlari(ders).map((u) => uyusmazKutusu(ders ? u : { ...u, ad: `${dersBul(u.ders).kisa}, ${u.ad}` }, h`data-eylem="tarih-sec" data-id="${u.id}"`));
const sadeSoru = (u) => `${kaynakAdi(u.secim)} geçerli, ${u.secenekler.filter(([x]) => x !== u.secim).map(kaynakDegeri).join(", ")}`;
const tarihNotu = (u) => h`<div class="secildi"><span><strong>${kaynakAdi(u.secim)} geçerli.</strong> ${buyuk(u.secenekler.filter(([x]) => x !== u.secim).map(kaynakDegeri).join(", "))}</span><span>${u.secenekler.filter(([x]) => x !== u.secim).map(([x]) => h`<button type="button" class="yazi" id="${u.id}-${x}" data-eylem="tarih-gec" data-ders="${u.ders}" data-ad="${u.sinav.ad}" data-sec="${x}">${kaynakAdi(x)}ni kullan</button>`)}</span></div>`;
// Sınavın adresinde günü var: tarih değişince ayrıntı yeni adresinde açık kalır, odak eskisine dönen düğmeye gider.
EYLEMLER["tarih-gec"] = ({ ders, ad, sec }) => {
  const u = tarihSorusu(SINAVLAR.find((s) => s.ders === ders && s.ad === ad)); degistir((d) => { (d.sinavSecim ??= {})[u.key] = { sec, imza: u.imza }; });
  const s = sinavlar(ders).find((x) => x.ad === ad); odakIste = `${u.id}-${u.secim}`; const yeni = isAdresi({ tur: "Sınav", t: new Date(s.tarih), ders, ad, oge: s }); if (location.hash === yeni) ciz(); else location.hash = yeni;
};
EYLEMLER["tarih-sec"] = ({ id, sec }) => { const u = tarihUyusmazlari().find((x) => x.id === id); degistir((d) => { d.sinavSecim ??= {}; if (sec) d.sinavSecim[u.key] = { sec, imza: u.imza }; else delete d.sinavSecim[u.key]; }); uyusmazOdak(u, sec); ciz(); };
const uyusmazlar = () => dersler().flatMap((d) => { const y = yokUyusmazligi(d, devamsizlik(d.id)); return [...tarihUyusmazlari(d.id).map((u) => ({ ...u, yer: "takvim" })), ...(y ? [{ ...y, yer: "devamsizlik" }] : []), ...notGruplari(d.id).gruplar.flatMap((g) => g.uyusmazlar).map((u) => ({ ...u, yer: "notlar" }))].filter((u) => !u.secim).map((u) => ({ ...u, ders: d })); });
const uyusmazSay = (yer) => { const n = uyusmazlar().filter((u) => !yer || u.yer === yer).length; return n > 0 && h` <b class="uyusmaz-say">${n}<span class="gizli"> uyuşmazlık, seçmen gerekiyor</span></b>`; };
// Ana ekranda not görünmez: notlarda yalnızca neyin uyuşmadığı yazar.
const uyusmazListesi = () => { const l = uyusmazlar(); return l.length > 0 && h`<section class="uyusmaz genel" aria-labelledby="uyusmaz-baslik"><h2 id="uyusmaz-baslik">${IKON.uyari}Bilgiler uyuşmuyor, geçerli olanı seç</h2><ul>${l.map((u) => h`<li>${rozet(u.ders.id)}<span><strong>${u.ders.kisa}</strong>, ${u.ad}${u.yer !== "notlar" && `, ${u.secenekler.map(kaynakDegeri).join(", ")}`}</span><a class="dugme" href="#${u.yer}" id="git-${u.id}" data-eylem="uyusmaz-git" data-id="${u.ders.id}" data-odak="${u.id}-${u.secenekler[0][0]}" aria-label="${u.ders.kisa} ${u.ad}: hangisinin geçerli olduğunu seç">Seç</a></li>`)}</ul></section>`; };
EYLEMLER["uyusmaz-git"] = ({ odak, id }, link) => { odakIste = odak; notGosterilen.add(id); location.hash = link.getAttribute("href"); };

// ---------- Bugün ----------
function sayfaBugun() {
  const d = sonrakiDers(), ilk = isler()[0], geciken = gecikenOdevler(), yeni = gruplu(sonGelenler());
  const yaklasan = siradakiler();
  const saatler = dersler().map((x) => [x, devamsizlik(x.id)]).filter(([, y]) => !y.uyusmaz && sinirda(y)).sort(([, a], [, b]) => a.kalan - b.kalan);
  const dk = d && Math.round((d.t - SIMDI) / 6e4);
  return h`${baslik("Bugün", gunEtiketi(SIMDI, uzunGun(SIMDI)))}${uyusmazListesi()}${not(["ieulearn", "obs", "webmail"])}
    <div class="buyukler">
      <section class="buyuk"><h2>Sıradaki ders</h2>${d ? h`${rozet(d.ders)}<p class="iri"><a href="#ders/${d.ders}">${dersBul(d.ders).kisa}</a></p><p>${zaman(d.t)}, ${d.yer}${dk < 60 && h`<br><strong>${dk} dakika sonra</strong>`}</p>` : bos(["obs"], "Yakında ders yok.")}</section>
      <section class="buyuk"><h2>${ilk ? `Sıradaki ${ilk.tur === "Test" ? kucuk(ilk.oge.etiket ?? "test") : "teslim"}` : "Sıradaki teslim"}</h2>${ilk ? h`${rozet(ilk.ders)}<p class="iri"><a href="${isAdresi(ilk)}">${ilk.ad}</a></p><p>${grupBul(ilk.ders).kisa}, ${neZaman(ilk.t)}${ilk.t && h`<br><strong>${kalan(ilk.t)}</strong>`}</p>` : bos(["ieulearn"], "Bekleyen teslim yok.")}
        ${geciken.length > 0 && h`<ul class="gecikmis">${geciken.map((o) => h`<li><strong>Gecikti:</strong> <a href="${isAdresi(isYap(o))}">${o.ad}</a>, ${grupBul(o.ders).kisa}, ${zaman(o.son)}</li>`)}</ul>`}</section>
    </div>
    ${programKarti()}
    <div class="izgara iki">
      ${kart("Yaklaşanlar", yaklasan.length ? h`<ul class="satirlar">${yaklasan.slice(0, 4).map((i) => h`<li>${rozet(i.ders)}<span class="govde"><a href="${isAdresi(i)}">${i.tur === "Sınav" ? grupBul(i.ders).kisa : i.ad}</a><small>${i.tur === "Sınav" && `${i.ad}, `}${neZaman(i.t, (t) => (i.tur === "Kendi" && !i.oge.saat ? gunEtiketi(t, gunSozu(t)) : zaman(t, kisaAn(t))))}</small></span></li>`)}</ul>` : bos(["ieulearn", "obs"], "Yaklaşan bir şey yok."), yaklasan.length > 4 ? h`<a href="#takvim/ay">${yaklasan.length - 4} tarih daha</a>` : h`<a href="#takvim/ay">Takvim</a>`)}
      ${kart("Yeni mesajlar", yeni.length ? h`<ul class="satirlar">${yeni.slice(0, 4).map(({ grup: g, liste: l }) => h`<li>${rozet(g.id)}<span class="govde"><a href="#mesajlar/yeni/${l[0].id}">${l[0].baslik}</a><small>${g.kisa}${l.length > 1 && `, ${l.length - 1} mesaj daha`}</small></span></li>`)}</ul>` : bos(["ieulearn", "webmail"], "Yeni mesaj yok."), h`<a href="#mesajlar">${yeni.length ? `Tümü, ${sonGelenler().length}` : "Mesajlar"}</a>`)}
      ${saatler.length > 0 && kart("Devamsızlık", h`<ul class="olcerler">${saatler.map(([x, y]) => h`<li class="sinirda"><span>${x.kisa}</span><strong>${kalanSaat(y)}</strong>${yokCubugu(y)}${dokum(y)}</li>`)}</ul>`, h`<a href="#devamsizlik">Tümü</a>`, "enli")}
    </div>`;
}

// ---------- Mesajlar ----------
const KLASOR = { yeni: ["Yeni", sonGelenler, "Son bakışından beri yeni mesaj yok."], hepsi: ["Bekleyen", () => mesajlar().filter(sesli), "Bekleyen mesaj yok."], biten: ["Bitenler", () => mesajlar({ biten: true }), "Bitirdiğin mesaj yok."] };
// "#mesajlar/klasör/kimlik" ya da "#mesajlar/ara/söz/kimlik". Sözün içinde "/" olabilir, kimlik sondan okunur.
function mesajAdresi([k = "yeni", ...son]) {
  if (k !== "ara" && !Object.hasOwn(KLASOR, k) && !dersBul(k)) k = "yeni";
  const acik = k !== "ara" || son.length > 1 ? mesajBul(son.at(-1)) : undefined;
  if (acik) son.pop();
  const soz = k === "ara" ? son.join("/") : "";
  return { k, soz, acik, yol: `#mesajlar/${k}${soz && `/${encodeURIComponent(soz)}`}` };
}
// Sessize alma: listede toplu maillerin satırında, okurken ve grubun tamamı için.
const zil = (m) => m.birim && !m.sessiz && !m.onemli && h`<button type="button" class="zil" data-eylem="sessize" data-anahtar="${m.sesAnahtari}" data-ad="${m.kimden}" title="${m.kimden}: sessize al" aria-label="${m.kimden}: sessize al">${IKON.zil}</button>`;
const sesDugmesi = (m) => { const k = m.sessiz ?? (Object.hasOwn(durum.sessiz ?? {}, m.sesAnahtari) ? m.sesAnahtari : null); return k ? h` <button type="button" class="dugme ikincil" id="ses" data-eylem="sesi-ac" data-anahtar="${k}">${durum.sessiz[k]}: sesi aç</button>` : m.sesAnahtari && h` <button type="button" class="dugme ikincil" id="ses" data-eylem="sessize" data-anahtar="${m.sesAnahtari}" data-ad="${m.kimden}">${m.kimden}: sessize al</button>`; };
// Sessize alınanın o an maili olmasa da yazar, yoksa sesi açılamazdı.
function sessizKutusu(satir, acikId) {
  const l = mesajlar().filter((m) => m.sessiz), k = Object.entries(durum.sessiz ?? {}); if (!k.length) return "";
  return h`<section class="kart grup sessizde" aria-label="Sessizde">${kutu(MESAJ_KUTUSU + SESSIZDE.id, l.some((m) => m.id === acikId) || grupAcik(SESSIZDE), h`${rozet(SESSIZDE.id)}<h2>Sessizde</h2><small>${l.length}<span class="gizli"> mesaj</span></small>`, k.map(([anahtar, ad]) => { const b = l.filter((m) => m.sessiz === anahtar); return h`<div class="sessiz-bas"><h3>${ad}</h3><button type="button" class="yazi" data-eylem="sesi-ac" data-anahtar="${anahtar}" aria-label="${ad}: sesi aç">Sesi aç</button></div>${b.length ? h`<ul class="satirlar">${b.map(satir)}</ul>` : h`<p class="soluk">Bekleyen mesajı yok.</p>`}`; }))}</section>`;
}
const mesajDurumu = () => { const [yer, ...son] = adres().split("/"); return yer === "mesajlar" ? mesajAdresi(son) : {}; };
function sayfaMesajlar(...parca) {
  // "#mesajlar/ce221" olağan listedir: o dersin grubu açık gelir ve liste ona kayar (ciz). Yalnızca o ders görünseydi başka mesaj yok sanılıyordu.
  const { k: yer, soz, acik, yol } = mesajAdresi(parca), ders = dersBul(yer), k = ders ? "hepsi" : yer;
  if (acik && okunmadi(acik)) degistir((d) => d.okunan.push(acik.id));
  if (acik && !acik.metin && !acik.okunamadi) metinGetir(acik);
  const liste = k === "ara" ? mesajAra(soz) : KLASOR[k][1](), arama = k === "ara" && soz && eskiMailAra(soz);
  const satir = (m) => h`<li data-mesaj="${m.id}"${okunmadi(m) && h` class="okunmadi"`}><span class="govde"><a id="mesaj-${m.id}" href="${yol}/${m.id}" ${m.id === acik?.id && h`aria-current="true"`}>${okunmadi(m) && h`<span class="gizli">Okunmadı: </span>`}${m.baslik}</a><small>${m.onemli && h`<strong>Önemli olabilir</strong>, `}${m.tur}, ${m.guncel && h`<strong>güncellendi</strong>, `}${m.kimden}, ${mesajAni(m)}</small></span>
    ${k === "hepsi" && zil(m)}${bittiMi(m) ? h`<button type="button" class="yazi" data-eylem="geri-koy" data-id="${m.id}" aria-label="Geri koy: ${m.baslik}">Geri koy</button>` : h`<button type="button" class="tamam" id="bitti-${m.id}" data-eylem="bitti" data-id="${m.id}" title="Bitti" aria-label="Bitti: ${m.baslik}">${IKON.onay}</button>`}</li>`;
  return h`<div class="ikili${acik ? " okurken" : ""}"><div class="liste">${baslik("Mesajlar")}
      <form role="search" data-ara="#mesajlar/ara/"><label class="gizli" for="soz">Mesajlarda ara, eski mailler dahil</label><input type="search" id="soz" name="soz" required placeholder="Ara, eski mailler dahil" value="${soz}"><button type="submit" class="gizli">Ara</button></form>
      ${secici("Mesaj listesi", Object.entries(KLASOR).map(([id, [ad, l]]) => [id, ad, `#mesajlar/${id}`, l().length]), k)}${not(["ieulearn", "webmail"])}
      ${k === "ara" && h`<p class="soluk sonuc">“${soz}” için ${liste.length} sonuç${arama && `. ${arama}`}</p>`}
      ${liste.length ? gruplu(liste).map(({ grup: g, liste: l }) => h`<section class="kart grup" aria-label="${g.ad}"${g === ders && h` data-hedef`}>${kutu(MESAJ_KUTUSU + g.id, k === "ara" || g === ders || l.some((m) => m.id === acik?.id) || grupAcik(g), h`${rozet(g.id)}<h2>${g.kisa}</h2><small>${l.length}<span class="gizli"> mesaj</span></small>`, h`${l.length > 1 && ["yeni", "hepsi"].includes(k) && h`<button type="button" class="yazi" data-eylem="hepsi-bitti" data-ders="${g.id}" data-idler="${l.map((m) => m.id).join()}" aria-label="${g.kisa}: ${l.length} mesajın hepsini bitir">Hepsini bitir</button>`}${g.toplu && k === "hepsi" && !Object.hasOwn(durum.sessiz ?? {}, `grup:${g.id}`) && h`<button type="button" class="yazi" data-eylem="sessize" data-anahtar="grup:${g.id}" data-ad="${g.ad}" aria-label="${g.ad}: hepsini sessize al">Hepsini sessize al</button>`}
        <ul class="satirlar">${l.map(satir)}</ul>`, "", `grup-${g.id}`)}</section>`) : bos(["ieulearn", "webmail"], k === "ara" ? "Eşleşen mesaj yok." : KLASOR[k]?.[2] ?? "Bekleyen mesaj yok.")}${k === "hepsi" && sessizKutusu(satir, acik?.id)}</div>
    ${acik && h`<div class="ayrinti" data-kaydir="${adres()}">${mesajOku(acik, yol)}</div>`}</div>`;
}
// IEULearn mesajının listede yalnızca günü yazıyor.
const mesajAni = ({ tarih: t, saatsiz }, tam) => (saatsiz ? gunEtiketi(t, tam ? uzunGun(t) : gunSozu(t)) : tam ? tamAn(t) : zaman(t));
// Okuldan gelen paragraflar. Bağlantılar metinOku'nun işaretinden, düz yazılmış adresler yazının kendisinden tıklanır olur.
const paragraf = (p) => p.split(/(\ue000[^\ue002]*\ue002|https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?])/).map((x) => { const [, yazi, u] = x.match(/^\ue000([^]*)\ue001([^]*)\ue002$/) ?? []; return u ? dis(u, yazi) : /^https?:\/\//.test(x) && guvenliAdres(x) ? dis(guvenliAdres(x), x) : x; });
const metin = (l, sinif = "metin") => h`<div class="${sinif}">${l.map((p) => h`<p>${paragraf(p)}</p>`)}</div>`;
const ekler = (liste) => liste?.length > 0 && h`<h3>Ekler</h3><ul class="ekler">${liste.map((e) => h`<li>${e.adres ? dis(e.adres, e.ad) : e.ad}</li>`)}</ul>`;
const mesajMetni = (m) => (m.metin?.length ? metin(m.metin) : m.metin ? h`<p class="soluk">Metin yok.</p>` : h`${m.ozet && metin([m.ozet])}<p class="soluk" role="status">${m.okunamadi || getirilemedi.has(m.id) ? `Tamamı alınamadı, ${SISTEMLER[m.sistem].de} açabilirsin.` : "Tamamı getiriliyor…"}</p>`);
const mesajOku = (m, yol) => h`<article class="kart okuma" aria-labelledby="okuma-baslik"><p class="don"><a href="${yol}" data-geri data-odak="mesaj-${m.id}">Listeye dön</a></p>
  <p class="kunye">${rozet(m.grup)} ${m.ders === "genel" ? grupBul(m.grup).ad : h`<a href="#ders/${m.ders}">${dersBul(m.ders).kisa}</a>`}, ${kucuk(m.tur)}${m.sessiz && ", sessizde"}${m.onemli && h`, <strong>önemli olabilir</strong>`}${m.guncel && h`, <strong>hoca sonradan değiştirdi</strong>`}</p><h2 id="okuma-baslik" tabindex="-1">${m.baslik}</h2><p class="soluk">${m.kimden}, ${mesajAni(m, true)}</p>
  ${mesajMetni(m)}${ekler(m.ekler)}${m.oncekiler && h`<h3>Önceki halleri</h3><ul class="ekler">${m.oncekiler.map(mesajBul).map((x) => h`<li><a href="${yol}/${x.id}">${x.baslik}</a>, ${mesajAni(x)}</li>`)}</ul>`}${m.yenisi && h`<p><strong>Bunun yenisi var:</strong> <a href="${yol}/${m.yenisi}">${mesajBul(m.yenisi).baslik}</a></p>`}
  <p class="dugmeler">${bittiMi(m) ? h`<button type="button" class="dugme" data-eylem="geri-koy" data-id="${m.id}">Geri koy</button>` : h`<button type="button" class="dugme" data-eylem="bitti" data-id="${m.id}">Bitti</button>`} ${dis(m.baglanti ?? SISTEMLER[m.sistem].adres, m.tur === "Mail" ? "Webmail’de yanıtla" : "IEULearn’de aç", "dugme ikincil")}${sesDugmesi(m)}</p></article>`;

// ---------- Takvim ----------
// Yedi gün, her gün kendi listesi. Yer varsa CSS bunları saat ızgarasında yan yana dizer, yoksa günler liste olarak durur; yana kaydırma yok.
// Satırlar okulun ders saatleri. Üst üste binen dersler aynı kutuda alt alta durur.
// Telefonda yalnızca bugün açık, öbür günler düğmeyle gelir.
let butunGunler = false;
function programKarti() {
  const prog = okunmus("obs") ? HAFTALIK.filter(dersin()) : [];
  const davet = !!DERSLERIN_SONU && (SIMDI >= DERSLERIN_SONU || SIMDI < DERSLERIN_BASI || (mevsimKodu(AKADEMIK_OKUL, SIMDI)[5] > 2 && !prog.length)) && donemPlani.davet(); // dersler bitti, yenisi başlamadı. Yaz okulunda (3) dersi olmayan için bütün yaz öyle
  if (!prog.length) return kart("Ders programı", h`${(!davet || !okunmus("obs")) && bos(["obs"], "Ders programı yok.")}${davet}`, null, "program");
  const pzt = gunEkle(SIMDI, 1 - (SIMDI.getDay() || 7)), dk = (x) => +x.slice(0, 2) * 60 + +x.slice(3), simdi = SIMDI.getHours() * 60 + SIMDI.getMinutes();
  const hafta = [...prog, ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => ekDersler(isoGun(gunEkle(pzt, i))))], ilk = Math.min(...hafta.map((d) => dk(d.bas))), sira = (d) => Math.round((dk(d.bas) - ilk) / SAAT_ARASI), son = Math.max(...hafta.map((d) => sira(d) + d.saat));
  const gelinmeyen = (d) => kacan(d.ders, dersSaatleri(`${isoGun(SIMDI)}T${d.bas}`, d.saat)).length;
  const gunler = [1, 2, 3, 4, 5, 6, 7].map((g) => {
    const t = gunEkle(pzt, g - 1), l = [], hepsi = gununProgrami(t).sort(sirala("bas")), olan = gununDersleri(t, undefined, true), saat = (l) => l.reduce((n, d) => n + (d.ek ? 0 : d.saat), 0);
    for (const d of hepsi) { const b = l.at(-1); if (b && sira(d) < b.bit) { b.dersler.push(d); b.bit = Math.max(b.bit, sira(d) + d.saat); } else l.push({ bas: sira(d), bit: sira(d) + d.saat, dersler: [d] }); }
    return { t, l, olan, bugun: gunFarki(t) === 0, yok: saat(olan) < saat(hepsi) && (saat(olan) ? "öğleden sonra ders yapılmıyor" : "ders yapılmıyor") };
  });
  return kart("Ders programı", h`<div class="gunler${butunGunler ? " hepsi" : ""}" style="--son:${son};--sutun:${gunler.map(({ l }) => (l.length ? "minmax(0,1fr)" : "minmax(0,.75fr)")).join(" ")}">
    <div class="saat-izi" aria-hidden="true">${Array.from({ length: son }, (_, r) => h`<span style="grid-row:${r + 2}">${iki(Math.floor((ilk + r * SAAT_ARASI) / 60))}:${iki((ilk + r * SAAT_ARASI) % 60)}</span>`)}</div>
    ${gunler.map(({ t, l, olan, bugun, yok }) => h`<section class="gun${bugun ? " bugun" : ""}${l.length ? "" : " bos-gun"}"><h3>${buyuk(gunAdi(t))} <small>${gunEtiketi(t, gunAy(t))}${bugun && ", bugün"}${yok && `, ${yok}`}</small></h3>${l.length ? h`<ul>${l.map((b) => h`<li style="grid-row:${b.bas + 1}/${b.bit + 1}">${b.dersler.map((d) => h`<a class="ders-kutu" data-ders="${d.ders}" href="#ders/${d.ders}" title="${dersBul(d.ders).ad}"><strong>${dersBul(d.ders).kisa}</strong><span>${d.bas}–${d.bit}</span><span>${d.yer}</span>${olan.some((x) => x.iptal && x.ders === d.ders && x.bas === d.bas && !d.ek) && h`<b>Yapılmıyor</b>`}${bugun && olan.some((x) => !x.iptal && x.ders === d.ders && x.bas === d.bas) && h`${dk(d.bas) <= simdi && simdi < dk(d.bit) && h`<b>Şu an</b>`}${gelinmeyen(d) > 0 && h`<b class="kirmizi">${gelinmeyen(d)} saat gelmedin</b>`}`}</a>`)}</li>`)}</ul>` : h`<p class="soluk">Ders yok</p>`}</section>`)}</div>${davet}`, h`<button type="button" class="yazi butun-gunler" id="butun-gunler" data-eylem="butun-gunler" aria-expanded="${String(butunGunler)}">Bütün günler</button><a href="#devamsizlik/${isoGun(SIMDI)}">Gelmedim yaz</a>`, "program");
}
// Okulun sayfasındaki akademik takvim. OBS'ye bağlı değil, giriş istemez.
const AKADEMIK_ADRES = "https://www.ieu.edu.tr/tr/akademik-takvim";
const AKADEMIK_TUR = { hazirlik: "Hazırlık", lisans: "Önlisans – Lisans", tip_donemi: "Tıp Fakültesi", lisansustu: "Lisansüstü" };
const akademikTur = () => (Object.hasOwn(AKADEMIK_TUR, durum.akademikTur) ? durum.akademikTur : "lisans");
// İşaret takvim, dönem ve adla tutulur, tarihle değil: okul tarihi değiştirirse işaret yeni güne taşınır.
const akademikSatir = (tur) => (AKADEMIK_OKUL?.[tur] ?? []).flatMap((d) => d.satirlar.map(([ad, tarih, bas, bit]) => ({ ad, tarih, bas, bit, donem: d.donem, anahtar: `${tur}|${d.donem}|${ad}` })));
const yildizli = (a) => (durum.yildiz ?? []).includes(a.anahtar);
// Seçili takvim değişse de işaretler ay görünümünde kalır. İki takvimde de işaretli aynı gün bir kez yazılır.
// Ara sınav ve final dönemi yıldız istemez: seçili takvimdeki, sınavı olmayan günleriyle birlikte görünür.
const sinavDonemi = (a) => a.anahtar.startsWith(`${akademikTur()}|`) && /(?<!\p{L})(ara sınavlar|final sınavları)$/iu.test(a.ad);
const akademikGun = (gun) => Object.keys(AKADEMIK_TUR).flatMap(akademikSatir).filter((a) => a.bas <= gun && gun <= a.bit && (yildizli(a) || sinavDonemi(a))).filter((a, i, l) => l.findIndex((b) => b.ad === a.ad && b.bas === a.bas) === i);
const akademikMetni = (s) => [`Kaynak: ${AKADEMIK_ADRES}, ${AKADEMIK_TUR[akademikTur()]}, ${AKADEMIK_OKUMA ? `son okuma ${anYaz(AKADEMIK_OKUMA)}` : "okunmadı"}`,
  ...akademikSatir(akademikTur()).filter((a) => (a.bas ? (!s.bas || a.bit >= s.bas) && (!s.son || a.bas <= s.son) : !s.bas && !s.son)).map((a) => `- ${a.donem} | ${a.ad} | ${a.bas ? `${gunYaz(a.bas)} ile ${gunYaz(a.bit)} arası | ` : ""}${a.tarih}${yildizli(a) ? " | işaretli" : ""}`)];
// Okul adını değiştirirse ya da satırı silerse işaret boşta kalır. Tarihi geçene kadar tek satırda sorulur.
let yenidenSec = null;
const kayipYildizlar = () => (!AKADEMIK_OKUL ? [] : (durum.yildiz ?? []).filter((x) => !Object.keys(AKADEMIK_TUR).flatMap(akademikSatir).some((a) => a.anahtar === x)).map((x) => ({ anahtar: x, ad: x.split("|").slice(2).join("|"), ...durum.yildizBilgi?.[x] })).filter((a) => !a.bit || a.bit >= isoGun(SIMDI)));
const kayipYildizSatiri = () => kayipYildizlar().map((a, i) => h`<p class="kayip-yildiz"><span>Yıldızladığın <strong>${a.ad}</strong>${a.tarih && ` (${a.tarih})`} okulun takviminde artık yok.</span> <button type="button" class="yazi" id="yildiz-sec-${i}" data-eylem="yildiz-sec" data-anahtar="${a.anahtar}">Yeniden seç</button> <button type="button" class="yazi" id="yildiz-sil-${i}" data-eylem="yildiz-sil" data-anahtar="${a.anahtar}">Kaldır</button></p>`);
let gecmisAcik = false;
function sayfaAkademik() {
  if (!AKADEMIK_OKUL) return h`<p class="bos">Akademik takvim okunamadı. ${dis(AKADEMIK_ADRES, "Okulun sayfası")} <button type="button" class="yazi" data-eylem="yenile">Tekrar dene</button></p>`;
  const tur = akademikTur(), l = akademikSatir(tur).map((a, i) => ({ ...a, i })), bugun = isoGun(SIMDI), gecen = l.filter((a) => (a.bit ?? "") < bugun);
  const liste = (x) => h`<ul class="satirlar">${x.map((a) => h`<li><span class="govde"><strong>${a.ad}</strong><small>${a.bas ? gunEtiketi(a.bas, a.tarih) : a.tarih}${sinavDonemi(a) && ", ay takviminde kendiliğinden görünür"}</small></span>${a.bas && (!sinavDonemi(a) || yildizli(a)) && h`<button type="button" class="yildiz" id="yildiz-${a.i}" data-eylem="yildiz" data-anahtar="${a.anahtar}" aria-pressed="${String(yildizli(a))}" title="Ay takviminde göster" aria-label="Ay takviminde göster: ${a.ad}">${IKON.yildiz}</button>`}</li>`)}</ul>`;
  return h`<div class="akademik-ust"><label>Takvim <select id="akademik-tur" data-akademik>${Object.entries(AKADEMIK_TUR).map(([id, ad]) => h`<option value="${id}" ${id === tur && h`selected`}>${ad}</option>`)}</select></label><p class="soluk">Sınav dönemleri ve yıldızladıkların ay takviminde görünür. ${dis(AKADEMIK_ADRES, "Okulun sayfası")}, son okuma ${zaman(AKADEMIK_OKUMA)}.</p></div>
    ${gecen.length > 0 && h`<details class="kart gecmis" ${gecmisAcik && h`open`}><summary>Geçen tarihler, ${gecen.length}</summary>${liste(gecen)}</details>`}
    ${AKADEMIK_OKUL[tur].map((d) => { const x = l.filter((a) => a.donem === d.donem && !gecen.includes(a)); return x.length > 0 && kart(d.donem, h`${liste(x)}${d.notlar.map((n) => h`<p class="soluk aciklama">${n}</p>`)}`); })}`;
}
EYLEMLER.yildiz = ({ anahtar }) => {
  const a = akademikSatir(akademikTur()).find((x) => x.anahtar === anahtar), eski = yenidenSec; yenidenSec = null;
  degistir((d) => { const l = (d.yildiz ?? []).filter((x) => x !== eski); if (l.includes(anahtar)) d.yildiz = l.filter((x) => x !== anahtar); else { d.yildiz = [...l, anahtar]; (d.yildizBilgi ??= {})[anahtar] = { tarih: a.tarih, bit: a.bit }; } for (const x in d.yildizBilgi) if (!d.yildiz.includes(x)) delete d.yildizBilgi[x]; }); if (sinavDonemi(a)) odakIste = "baslik"; ciz();
};
EYLEMLER["yildiz-sec"] = ({ anahtar }) => { yenidenSec = anahtar; const tur = anahtar.split("|")[0]; if (Object.hasOwn(AKADEMIK_TUR, tur)) degistir((d) => { d.akademikTur = tur; }); odakIste = "baslik"; if (adres() === "takvim/akademik") ciz(); else location.hash = "#takvim/akademik"; };
EYLEMLER["yildiz-sil"] = ({ anahtar }) => { const bilgi = durum.yildizBilgi?.[anahtar]; degistir((d) => { d.yildiz = d.yildiz.filter((x) => x !== anahtar); delete d.yildizBilgi?.[anahtar]; }); bildir("Yıldız kaldırıldı.", () => degistir((d) => { (d.yildiz ??= []).push(anahtar); if (bilgi) (d.yildizBilgi ??= {})[anahtar] = bilgi; })); odakIste = "baslik"; ciz(); };
document.addEventListener("change", ({ target: e }) => { if ("akademik" in e.dataset) { degistir((d) => { d.akademikTur = e.value; }); ciz(); } });
document.addEventListener("toggle", ({ target: e }) => { if (e.matches?.(".gecmis")) gecmisAcik = e.open; }, true);

// ---------- Kulüpler ----------
const KULUP_ADRES = "https://club.ieu.edu.tr/etkinlikler";
let kulupSozu = "", kulupSecimi = false; // kulüp seçme bölümü açık mı
const kulupUyar = (ad) => asciiKimlik(ad).includes(asciiKimlik(kulupSozu)), kulupKisa = (ad) => kulupAdi(ad).replace(/\s+(öğrenci\s+)?kul[üu]b[üu]$/iu, "") || ad;
const kulupAdi = (ad) => (/^\P{Ll}+ KULÜBÜ$/u.test(ad) ? kucuk(ad).split(" ").map((k) => (k === "ve" ? k : buyuk(k))).join(" ") : ad); // "SOSYAL KAÇIŞ KULÜBÜ" bağırmasın. Kısaltma olabilecek "ECONNECT" gibi adlar kalır
const satirAni = (e) => zaman(e.bas, etkinlikGunleri(e)[1] > isoGun(e.bas) ? `${gunAdi(new Date(e.bas))} ${saatYaz(e.bas)} – ${gunAy(new Date(e.bit))} ${saatYaz(e.bit)}` : `${gunAdi(new Date(e.bas))} ${saatYaz(e.bas)}${bitisi(e.bit)}`); // günü kutuda yazıyor
const etkinlikSatiri = (e, acik, yol) => h`<li>${gunKutusu(e.bas)}<span class="govde"><a id="ac-${e.id}" href="${yol}/${e.id}" ${e === acik && h`aria-current="true"`}>${e.ad}</a><small>${satirAni(e)}, ${kulupKisa(e.kulup)}${e.yok && h`, <strong class="kirmizi">sitede artık yok ya da günü değişti</strong>`}</small></span>${etkinlikIsaretli(e.id) && h`<span class="takvimde" title="Takviminde">${IKON.onay}<span class="gizli">Takviminde</span></span>`}</li>`;
function etkinlikOku(e, yol) {
  const resim = e.afis && afisler[e.afis], isaretli = etkinlikIsaretli(e.id); if (e.afis && !resim) afisGetir(e.afis);
  return h`<article class="kart okuma etkinlik-oku" aria-labelledby="okuma-baslik"><p class="don"><a href="${yol}" data-geri data-odak="ac-${e.id}">Listeye dön</a></p>
    ${resim ? h`<button type="button" class="afis-ac" id="afis-ac" data-eylem="afis-ac" aria-label="${e.ad} afişini büyüt"><img class="afis" src="${resim}" alt="${e.ad} afişi"></button>` : e.afis && !getirilemedi.has(e.afis) && h`<div class="afis"></div>`}
    <h2 id="okuma-baslik" tabindex="-1">${e.ad}</h2><p class="ne-zaman">${etkinlikAni(e)}</p><p>${e.yer || "Yeri yazmıyor"}</p><p class="soluk">${kulupAdi(e.kulup)}</p>
    ${e.yok && h`<p class="kirmizi">Sitede artık yok ya da günü değişti. Takvimden çıkarınca buradan da kalkar.</p>`}
    <p class="dugmeler"><button type="button" class="dugme${isaretli ? " takvimde" : ""}" id="etkinlik-${e.id}" data-eylem="etkinlik" data-id="${e.id}" ${isaretli && h`title="Takvimden çıkar"`}>${isaretli ? h`${IKON.onay}Takvimde<span class="gizli">, çıkar</span>` : "Takvime ekle"}</button>${dis(KULUP_ADRES, "Kulüp sitesini aç", "dugme ikincil")}</p>
    ${e.metin?.length > 0 && h`<h3>Program</h3>${metin(e.metin)}`}</article>`;
}
// "#takvim/kulupler/tumu/<etkinlik>" bütün kulüplerinki, "#takvim/kulupler/<etkinlik>" seçilenlerinki.
function sayfaKulupler(p, q) {
  const tumu = p === "tumu", id = tumu ? q : p, yol = `#takvim/kulupler${tumu ? "/tumu" : ""}`;
  if (!ETKINLIKLER) {
    const hal = okunuyor.has("kulup") ? null : sistem.kulup?.hal;
    return h`<p class="bos" role="status">${!hal ? "Kulüp etkinlikleri okunuyor…" : hal === "izin" ? "Tarayıcı Orb’un kulüp sitesini okumasına izin vermiyor. Araç çubuğundaki Orb düğmesine basınca sorulur." : h`Kulüp etkinlikleri okunamadı. ${dis(KULUP_ADRES, "Kulüp sitesi")} <button type="button" class="yazi" data-eylem="yenile">Tekrar dene</button>`}</p>`;
  }
  afisleriGetir();
  const alfabe = (a, b) => a.localeCompare(b, "tr"), secilen = Object.keys(durum.kulup ?? {}).sort(alfabe), secim = !tumu && (kulupSecimi || !secilen.length), adlar = [...new Set([...KULUPLER, ...secilen])].sort(alfabe); // adı değişen kulübün seçimi kaldırılabilsin
  const benim = gorunenEtkinlikler(), hepsi = ETKINLIKLER.filter((e) => !gecti(e.bit)), l = tumu ? hepsi : benim, bosSozu = tumu ? "Kulüplerin yaklaşan etkinliği yok." : "Seçtiğin kulüplerin yaklaşan etkinliği yok.", acik = l.find((e) => e.id === id) ?? isaretliEtkinlikler().find((e) => e.id === id), gosterilen = acik ?? l[0]; // ay takviminden geçmiş bir etkinlik de açılabilir
  return h`<div class="kulup-gecis">${secici("Hangi kulüpler", [["benim", "Senin kulüplerin", "#takvim/kulupler", benim.length], ["tumu", "Tüm etkinlikler", "#takvim/kulupler/tumu", hepsi.length]], tumu ? "tumu" : "benim")}</div>
    ${!tumu && secilen.length > 0 && h`<div class="kulup-cipler"><button type="button" id="kulup-duzenle" data-eylem="kulup-duzenle" aria-expanded="${String(secim)}">${secim ? "Bitti" : "Kulüpleri düzenle"}</button><ul aria-label="Seçtiğin kulüpler">${secilen.map((ad) => h`<li>${kulupKisa(ad)}</li>`)}</ul></div>`}
    ${secim && h`<section class="kart kulup-kart" aria-labelledby="kulup-baslik"><h2 id="kulup-baslik">Kulüp seç</h2><p class="soluk">Yalnızca seçtiklerinin etkinlikleri görünür.</p><label class="gizli" for="kulup-ara">Kulüp ara</label><input type="search" id="kulup-ara" placeholder="Kulüp ara" value="${kulupSozu}"><ul class="kulup-sec">${adlar.map((ad, i) => h`<li ${!kulupUyar(ad) && h`hidden`}><label><input type="checkbox" id="kulup-${i}" data-kulup="${ad}" ${kulupSecili(ad) && h`checked`}> <span>${kulupAdi(ad)}</span></label></li>`)}</ul></section>`}
    ${gosterilen ? h`<div class="ikili kulup-ikili${acik ? " okurken" : ""}"><div class="liste"><section class="kart" aria-label="Yaklaşan etkinlikler">${l.length ? h`<ul class="satirlar">${l.map((e) => etkinlikSatiri(e, gosterilen, yol))}</ul>` : h`<p class="bos">${bosSozu}</p>`}</section><p class="soluk kulup-okuma">Son okuma ${zaman(KULUP_OKUMA)}</p></div>
      <div class="ayrinti" data-kaydir="${gosterilen.id}">${etkinlikOku(gosterilen, yol)}</div></div>` : (tumu || secilen.length > 0) && h`<section class="kart"><p class="bos">${bosSozu} Son okuma ${zaman(KULUP_OKUMA)}.</p></section>`}`;
}
// Afiş tam ekranda: dokununca o nokta yakınlaşır, yine dokununca sığar. Telefonun geri tuşu da kapatsın diye geçmişe bir adım eklenir.
const afisPenceresi = document.createElement("dialog"); afisPenceresi.id = "afis-pencere"; document.body.append(afisPenceresi);
EYLEMLER["afis-ac"] = (_, e) => {
  const { src, alt } = e.querySelector("img"); afisPenceresi.setAttribute("aria-label", alt);
  afisPenceresi.innerHTML = h`<button type="button" class="dugme ikincil" data-eylem="afis-kapat">Kapat</button><div><button type="button" id="afis-yakin" aria-pressed="false" aria-label="Yakınlaştır"><img src="${src}" alt="${alt}"></button></div>`;
  afisPenceresi.showModal(); history.pushState("afis", "");
};
EYLEMLER["afis-kapat"] = () => afisPenceresi.close();
afisPenceresi.addEventListener("click", ({ target, clientX, clientY, detail }) => {
  const b = target.closest("#afis-yakin"), kutu = afisPenceresi.querySelector("div"); if (!b) return target === kutu && afisPenceresi.close();
  const r = b.getBoundingClientRect(), x = detail ? (clientX - r.x) / r.width : 0.5, y = detail ? (clientY - r.y) / r.height : 0.5; // klavyeyle ortası
  b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); kutu.scrollTo(b.offsetWidth * x - kutu.clientWidth / 2, b.offsetHeight * y - kutu.clientHeight / 2);
});
afisPenceresi.addEventListener("close", () => { if (history.state === "afis") history.back(); document.getElementById("afis-ac")?.focus({ preventScroll: true }); });
addEventListener("popstate", () => { if (afisPenceresi.open) afisPenceresi.close(); });
EYLEMLER["kulup-duzenle"] = (_, e) => { kulupSecimi = e.getAttribute("aria-expanded") !== "true"; kulupSozu = ""; odakIste = e.id; ciz(); };
EYLEMLER.etkinlik = ({ id }, e) => { const x = ETKINLIKLER?.find((y) => y.id === id); degistir((d) => { if (etkinlikIsaretli(id)) delete d.etkinlik[id]; else if (x) (d.etkinlik ??= {})[id] = { ad: x.ad, kulup: x.kulup, bas: x.bas, bit: x.bit, yer: x.yer }; }); odakIste = x ? e.id : "baslik"; ciz(); };
document.addEventListener("change", ({ target: e }) => { if ("kulup" in e.dataset) { const ad = e.dataset.kulup, yer = e.closest("ul").scrollTop; kulupSecimi = true; degistir((d) => { if (e.checked) (d.kulup ??= {})[ad] = 1; else delete d.kulup[ad]; }); odakIste = e.id; ciz(); kok.querySelector(".kulup-sec").scrollTop = yer; } }); // uzun listede yerinde kalsın
document.addEventListener("input", ({ target: e }) => { if (e.id === "kulup-ara") { kulupSozu = e.value; for (const x of kok.querySelectorAll("[data-kulup]")) x.closest("li").hidden = !kulupUyar(x.dataset.kulup); } });
addEventListener("hashchange", () => { if (kurulu && !ornek && !ETKINLIKLER && adres().startsWith("takvim/kulupler")) yenile(); }); // ilk açılışta okunur

// Ay görünümü: tür renkle ve şekille; ödev ve testte önce işin adı, altında dersi. Ayrıntının tamamı gizli metinde ve ipucunda durur.
// Sınav dönemi günleri açık turuncu kutu, sınavın kendisi içinde dersin rozet renginde. Diğer akademik tarihler şerit. Adları yalnızca ilk günde ve satır başında yazar.
const SINAV_DONEMI = /sınav(ı|lar|ları)(?!\p{L})/iu;
const RENKLER = [["Sınav, dersin renginde", "sinav"], ["Sınav dönemi", "sinav-donemi"], ["Teslim", "teslim"], ["Test", "test"], ["Akademik tarih", "akademik"], ["Resmî tatil", "tatil"], ["Kulüp etkinliği", "etkinlik"], ["Senin eklediğin", "kendi"]];
// Ödev ve testin takvimdeki görünüşü: biten gri, süresi geçmişse kapali, hâlâ teslim edilebiliyorsa gec.
const isHali = (i) => (i.oge.teslim || i.oge.bitti ? "biten" : i.tur === "Test" ? (testKapali(i.oge) ? "biten kapali" : "") : i.tur !== "Teslim" ? "" : i.oge.kapali ? "biten kapali" : gecti(i.t) ? "gec" : "");
function ayOlayi(i, g, acik) {
  if (i.tur === "Takvim") {
    const a = i.oge, donem = SINAV_DONEMI.test(a.ad), gizli = h`<span class="gizli">${a.ad}</span>`;
    if (!(a.bas === isoGun(g) || g.getDay() === 1 || g.getDate() === 1)) return donem ? gizli : h`<span class="olay akademik onceden${a.bit > isoGun(g) ? " surer" : ""}" title="${a.ad}, ${a.tarih}">${gizli}</span>`;
    return h`<span class="olay ${donem ? "sinav-donemi" : `akademik${a.bas < isoGun(g) ? " onceden" : ""}${a.bit > isoGun(g) ? " surer" : ""}`}" title="${a.ad}, ${a.tarih}">${a.ad}</span>`;
  }
  if (i.tur === "Etkinlik") return h`<a class="olay etkinlik" href="#takvim/kulupler/${i.oge.id}" data-odak="okuma-baslik" title="${i.ad}, ${i.oge.kulup}, ${saatYaz(i.oge.bas)}, ${i.oge.yer}">${i.ad}<span class="gizli">, kulüp etkinliği, ${i.oge.kulup}, ${saatYaz(i.oge.bas)}${i.oge.yok && ", sitede artık yok ya da günü değişti"}</span></a>`;
  const ders = dersBul(i.ders)?.kisa ?? i.ad, secili = acik && isKimligi(i) === isKimligi(acik) && h`aria-current="true"`;
  if (i.tur === "Kendi") return h`<a class="olay kendi" id="ayda-${i.oge.id}" href="${isAdresi(i)}" ${secili} title="${i.ad}${i.ders && `, ${ders}`}${i.oge.not && `\n${i.oge.not}`}">${i.oge.saat && `${i.oge.saat} `}${i.ad}<span class="gizli">, senin eklediğin${i.ders && `, ${ders}`}</span></a>`;
  const agirligi = i.oge.oran != null && `, ağırlığı %${sayi(i.oge.oran)}`;
  if (i.tur === "Sınav") return h`<a class="olay sinav" data-ders="${i.ders}" href="${isAdresi(i)}" ${secili} title="${ders}${agirligi}"><strong class="ders-ad">${ders}</strong><span>${i.oge.ad}</span><span>${saatYaz(i.t)}${bitisi(i.oge.bitis)}, ${i.oge.yer ?? "derslik belli değil"}</span><span class="gizli">${agirligi}</span></a>`;
  const test = i.tur === "Test", hal = isHali(i), bitti = hal === "biten", kapali = hal === "biten kapali", gec = hal === "gec", dersi = grupBul(i.ders).kisa, tur = i.oge.etiket ?? i.tur, ek = `${i.oge.saat ?? saatYaz(i.t)}${bitti ? (i.oge.teslim ? ", teslim edildi" : ", tamamlandı") : test ? (kapali ? `, ${kucuk(testDurumu(i.oge))}` : "") : gec ? ", teslim edilmedi" : kapali ? ", teslim edilmedi, süresi geçti" : ""}`;
  return h`<a class="olay ${test ? "test" : "teslim"} ${hal}" href="${isAdresi(i)}" ${secili} title="${dersi}, ${tur}: ${i.ad}, ${ek}${gec && ", süresi geçti"}"><strong class="is-ad">${bitti && h`<span aria-hidden="true">✓ </span>`}${gec && "Gecikti: "}${i.ad}</strong><span class="is-dersi">${dersi}</span><span class="gizli">, ${tur}, ${ek}</span></a>`;
}
// Dar ekranda ay küçük: günde sayı ve noktalar, altında seçilen günün listesi. Aynı tablo, hangisinin görüneceğini arayuz.css seçer.
const AY_GUN_KISA = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"], AY_NOKTA = { Sınav: "sinav", Teslim: "teslim", Test: "test", Takvim: "akademik", Tatil: "tatil", Dönem: "sinav-donemi", Etkinlik: "etkinlik", Kendi: "kendi" };
let ayGunu = null; // dokunulan gün; takvimden çıkınca unutulur
function ayGunOgeleri(g) {
  const l = gununIsleri(g, { dersSaatleri: false }).map((i) => (i.tur === "Takvim" && SINAV_DONEMI.test(i.ad) ? { ...i, tur: "Dönem" } : i)), tatil = tatilBasi(isoGun(g)), al = (...t) => l.filter((i) => t.includes(i.tur));
  return [...al("Sınav", "Teslim", "Test"), ...al("Kendi"), ...al("Etkinlik"), ...al("Takvim"), ...(tatil ? [{ tur: "Tatil", ad: "Resmî tatil", oge: { tarih: tatil === "00:00" ? "ders yok" : `${tatil} sonrası ders yok` } }] : []), ...al("Dönem")];
}
const ayNoktalilar = (g) => ayGunOgeleri(g).filter((i) => i.tur !== "Dönem"); // sınav döneminin noktası yok, günün zemini boyalı
const ayNoktasi = (i) => h`<i class="nokta ${AY_NOKTA[i.tur]} ${isHali(i)}" ${i.tur === "Sınav" && h`data-ders="${i.ders}"`} aria-hidden="true"></i>`;
function ayGunDugmesi(g, secili) {
  const iso = isoGun(g), l = ayGunOgeleri(g), noktali = ayNoktalilar(g), n = noktali.filter((i) => i.ders || i.tur === "Kendi").length, varMi = (tur) => l.some((i) => i.tur === tur), bugun = gunFarki(g) === 0;
  return h`<button type="button" class="ay-gun" id="ay-gun-${iso}" data-eylem="ay-gun" data-gun="${iso}" aria-pressed="${String(iso === secili)}" aria-label="${uzunGun(g)}${bugun && ", bugün"}, ${n ? `${n} iş` : "iş yok"}${varMi("Etkinlik") && ", kulüp etkinliği"}${varMi("Takvim") && ", akademik tarih"}${varMi("Dönem") && ", sınav dönemi"}${varMi("Tatil") && ", resmî tatil"}"><span class="gun-no">${g.getDate()}</span><span class="noktalar">${noktali.slice(0, 3).map(ayNoktasi)}${noktali.length > 3 && "+"}</span></button>`;
}
function ayGunSatiri(i) {
  const x = i.oge, hal = isHali(i);
  if (i.tur === "Etkinlik") return h`<li>${ayNoktasi(i)}<span class="govde"><a href="#takvim/kulupler/${x.id}" data-odak="okuma-baslik">${x.ad}</a><small>${x.kulup}, ${etkinlikAni(x)}${x.yer && `, ${x.yer}`}${x.yok && h`, <strong class="kirmizi">sitede artık yok ya da günü değişti</strong>`}</small></span></li>`;
  if (i.tur === "Kendi") return h`<li>${ayNoktasi(i)}<span class="govde"><a href="${isAdresi(i)}" id="gunde-${x.id}">${i.ad}</a><small>Senin eklediğin${i.ders && h`, <strong>${dersBul(i.ders).kisa}</strong>`}${x.saat && `, ${x.saat}`}, ${kendiKalani(i)}</small></span></li>`;
  if (!i.ders) return h`<li>${ayNoktasi(i)}<span class="govde"><strong>${i.ad}</strong><small>${{ Takvim: "Akademik tarih, ", Dönem: "Sınav dönemi, " }[i.tur]}${x.tarih}</small></span></li>`;
  const durumu = i.tur === "Sınav" ? (gecti(x.bitis ?? i.t) ? "bitti" : gecti(i.t) ? "saati geldi" : kalan(i.t)) : i.tur === "Test" ? testDurumu(x).replace(/^./, kucuk) : hal === "gec" ? h`<strong class="kirmizi">gecikti, teslim edilmedi</strong>` : `${kucuk(odevDurumu(x))}${hal ? "" : `, ${kalan(i.t)}`}`;
  return h`<li>${ayNoktasi(i)}<span class="govde"><a href="${isAdresi(i)}" id="gunde-${isKimligi(i)}">${x.ad}</a><small>${x.etiket ?? i.tur}, <strong>${grupBul(i.ders).kisa}</strong>, ${x.saat === "" ? "saati yazmıyor" : h`<span class="tek">${x.saat ?? saatYaz(i.t)}${bitisi(i.tur === "Sınav" && x.bitis)}</span>`}${i.tur === "Sınav" && yerSozu(x.yer)}, ${durumu}</small></span></li>`;
}
// Okunamayan sistem sayfanın üstünde yazıyor, her boş günde yinelenmez.
const ayGunKarti = (iso) => { const l = ayGunOgeleri(iso); return h`<section class="kart gun-isleri" aria-labelledby="gun-isleri-baslik"><header><h2 id="gun-isleri-baslik">${gunEtiketi(iso, uzunGun(iso))}${gunFarki(iso) === 0 && ", bugün"}</h2><a href="#takvim/ay/${iso.slice(0, 7)}/yeni-${iso}" id="gunde-yeni-${iso}" data-odak="kendi-ad">Bu güne ekle</a></header>${l.length ? h`<ul class="satirlar">${l.map(ayGunSatiri)}</ul>` : h`<p class="bos">Bu günde bir şey yok.</p>`}</section>`; };
// Liste ayın altında kalabiliyor, dokununca görünür yap. Odak günde durduğu için sonuç ekran okuyucuya ayrıca söylenir.
EYLEMLER["ay-gun"] = ({ gun }) => {
  const goster = () => { kok.querySelector(".gun-isleri")?.scrollIntoView({ block: "nearest" }); soyle.textContent = `${document.getElementById(`ay-gun-${gun}`)?.ariaLabel} seçildi`; };
  ayGunu = gun; if (isBul(adres().split("/")[3])) { addEventListener("hashchange", goster, { once: true }); location.hash = `#takvim/ay/${gun.slice(0, 7)}`; } else { ciz(); goster(); }
};
addEventListener("hashchange", () => { if (!adres().startsWith("takvim")) ayGunu = null; });
function ayTablosu(ilk, acik, secili) {
  const bas = gunEkle(ilk, -((ilk.getDay() + 6) % 7)), haftalar = [], ad = buyuk(ayYil(ilk));
  for (let g = bas; g <= ilk || g.getMonth() === ilk.getMonth(); g = gunEkle(g, 7)) haftalar.push([0, 1, 2, 3, 4, 5, 6].map((i) => gunEkle(g, i)));
  return h`<ul class="renkler" aria-label="Renkler">${RENKLER.filter(([, s]) => !["etkinlik", "kendi"].includes(s) || Object.keys(durum[s === "kendi" ? "tarihler" : s] ?? {}).length).map(([ad, s]) => h`<li><i class="${s}" aria-hidden="true"></i>${ad}</li>`)}<li class="nokta-rengi">Gri bitti, kırmızı gecikti</li></ul>${tablo(ad, haftalar[0].map((g, n) => h`<span class="ay-uzun">${buyuk(gunAdi(g))}</span><span class="ay-kisa" aria-hidden="true">${AY_GUN_KISA[n]}</span>`), haftalar.map((w) => h`<tr>${w.map((g) => {
    if (g.getMonth() !== ilk.getMonth()) return h`<td></td>`;
    const l = gununIsleri(g, { dersSaatleri: false }), sinif = [gunFarki(g) === 0 && "bugun", l.some((i) => i.tur === "Sınav") && "sinav-gunu", l.some((i) => i.tur === "Takvim" && SINAV_DONEMI.test(i.ad)) ? "donem-gunu" : tatilBasi(isoGun(g)) && "tatil"].filter(Boolean).join(" ");
    return h`<td class="${sinif}"><a class="gun-no" id="is-yeni-${isoGun(g)}" href="#takvim/ay/${isoGun(g).slice(0, 7)}/yeni-${isoGun(g)}" data-odak="kendi-ad" title="Bu güne ekle">${gunEtiketi(g, g.getDate())}<span class="gizli">${gunFarki(g) === 0 && " bugün"}, bu güne ekle</span></a>${tatilBasi(isoGun(g)) && h`<span class="tatil-adi">Resmî tatil</span>`}${l.map((i) => ayOlayi(i, g, acik))}${ayGunDugmesi(g, secili)}</td>`;
  })}</tr>`), "ay")}`;
}

// Sağdaki kart: tarihi olan işlerin listesi ya da seçilenin ayrıntısı. Adres "#takvim/ay/2026-12/kimlik". Sınavın kimliği ders ve gün, aynı gün ikinci sınavı varsa sırası da.
const isKimligi = (i) => {
  if (i.tur !== "Sınav") return i.oge.id;
  const gun = isoGun(i.t), n = sinavlar(i.ders).filter((s) => isoGun(s.tarih) === gun && s.kaynak === i.oge.kaynak).findIndex((s) => s.ad === i.oge.ad);
  return `${i.ders}-${gun}${i.oge.asil ? `-${i.oge.kaynak}` : ""}${n > 0 ? `-${n + 1}` : ""}`;
};
const isAdresi = (i) => `#takvim/ay/${isoGun(i.t ?? SIMDI).slice(0, 7)}/${isKimligi(i)}`;
const isBul = (id) => id && [yeniTarih(id), ...kendiTarihler(), ...[...odevler(), ...testler()].map(isYap), ...sinavlar().map((s) => ({ tur: "Sınav", t: new Date(s.tarih), ders: s.ders, ad: s.ad, oge: s }))].find((i) => i && isKimligi(i) === id);
const SONRA_ILK = 4;
function siradakilerKarti() {
  const hafta = gunEkle(gunBasi(SIMDI), 8 - (SIMDI.getDay() || 7)), l = siradakiler(), tarihsiz = tarihsizSinavlar(), satir = (x) => h`<ul class="satirlar">${x.map((i) => isSatiri(i, true))}</ul>`;
  // Ara sınavlar ve finaller kendi başlığında, hepsi açık; başlıklar en yakın tarihe göre sıralanır.
  const donem = (i) => i.tur === "Sınav" && donemSinavi(i.oge), is = l.filter((i) => !donem(i)), sinav = (tur) => l.filter((i) => donem(i) && i.oge.tur === tur);
  const gruplar = [["Gecikti", gecikenOdevler().map(isYap)], ...[["Bu hafta", is.filter((i) => i.t && i.t < hafta)], ["Sonra", is.filter((i) => !i.t || i.t >= hafta)], ["Ara sınavlar", sinav("Ara sınav")], ["Finaller", sinav("Final")]].sort(([, a], [, b]) => (a[0]?.t ?? Infinity) - (b[0]?.t ?? Infinity) || 0)].filter(([, x]) => x.length);
  return kart("Sıradakiler", h`${gruplar.length ? gruplar.map(([ad, x]) => { if (donem(x[0])) return h`<h3>${ad} <span>${x.length}${!gecti(x[0].t) && !acele(x[0].t) && `, ilkine ${kalan(x[0].t)}`}</span></h3><ul class="satirlar">${x.map(sinavSatiri)}</ul>`; const n = ad === "Sonra" ? SONRA_ILK : x.length; return h`<h3>${ad} <span>${x.length}</span></h3>${satir(x.slice(0, n))}${x.length > n && kutu("takvim:sonra", false, h`<span class="govde">${x.length - n} tarih daha</span>`, satir(x.slice(n)))}`; }) : bos(["ieulearn", "obs"], "Yaklaşan bir şey yok.")}${tarihsiz.length > 0 && kutu("takvim:tarihsiz", tarihsiz.some((s) => s.yazi), h`<span class="govde">Tarihi açıklanmayan sınavlar, ${tarihsiz.length}</span>`, tarihsizListesi(tarihsiz, true))}${bitenKutusu()}`, null, "isler");
}
function isOku(i, yol) {
  // Telefonda geldiği aya döner; günün listesinden açıldıysa o satıra.
  if (matchMedia("(max-width: 68rem)").matches && /^takvim(\/ay(\/\d{4}-\d\d)?)?$/.test(onceki)) yol = `#${onceki}`;
  const gunde = `gunde-${isKimligi(i)}`, satir = konumlar.get(onceki)?.odak === `#${CSS.escape(gunde)}` ? gunde : `is-${isKimligi(i)}`;
  const don = h`<p class="don"><a href="${yol}" data-geri data-odak="${satir}">Listeye dön</a></p>`; if (i.tur === "Kendi") return kendiFormu(i, don);
  const x = i.oge, sinav = i.tur === "Sınav", acikMi = !x.teslim && !x.bitti && !x.kapali && !gecti(i.t);
  const bilgi = sinav ? [["Tarih", tamAn(i.t, x.bitis)], acikMi && ["Kalan", kalan(i.t)], ["Yer", x.yer ?? "Derslik belli değil"], x.oran != null && ["Ağırlığı", `%${sayi(x.oran)}`], x.yayin && !x.asil && ["Kaynak", h`OBS’deki final programı, ${zaman(x.yayin, gunAy(x.yayin))}`], x.siteden && !x.asil && ["Kaynak", "Sınav sitesi"], x.yazi && ["Sınav Takvimi’nde", x.yazi]]
    : testMi(x) ? [...(x.acilis ? [["Açılış", tamAn(x.acilis)], ["Kapanış", tamAn(x.son)], ["Süre", `${x.dakika} dakika`]] : [["IEULearn takviminde", zaman(x.son, `${uzunGun(x.son)}, ${x.saat || "saati yazmıyor"}`)]]), ["Durum", testDurumu(x)]] : [["Son teslim", x.son ? tamAn(x.son) : "Yazmıyor"], acikMi && x.son && ["Kalan", kalan(x.son)], ["Durum", odevDurumu(x)]];
  return h`<article class="kart okuma" aria-labelledby="okuma-baslik">${don}
    <p class="kunye">${rozet(i.ders)} ${i.ders === "genel" ? "Genel" : h`<a href="#ders/${i.ders}">${dersBul(i.ders).kisa}</a>`}, ${sinav ? "sınav" : testMi(x) ? kucuk(x.etiket ?? "test") : x.grupca ? "grup ödevi" : "ödev"}</p><h2 id="okuma-baslik" tabindex="-1">${i.ad}</h2>${sinav && x.asil && tarihKutulari(i.ders)}${x.soru && tarihNotu(x.soru)}
    <dl class="bilgi">${bilgi.filter(Boolean).map(([k, v]) => h`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>${x.metin?.length > 0 && metin(x.metin)}${!sinav && !testMi(x) && !x.metin && h`<p class="soluk">Açıklaması okunamadı.</p>`}${ekler(x.ekler)}
    <p class="dugmeler">${sinav ? h`${dis(SISTEMLER.obs.adres, "OBS’de aç", "dugme ikincil")}${okunmus("sinav") && h` ${dis(SISTEMLER.sinav.adres, "Sınav sitesinde aç", "dugme ikincil")}`}${x.baglanti && h` ${dis(x.baglanti, "IEULearn’de aç", "dugme ikincil")}`}` : dis(x.baglanti ?? SISTEMLER.ieulearn.adres, !testMi(x) && (acikMi || (!x.teslim && !x.kapali)) ? "IEULearn’de teslim et" : "IEULearn’de aç", "dugme")}</p></article>`;
}

// Öğrencinin kendi eklediği tarih: ekleme ve düzenleme aynı form. Gün, basılan gün sayısından gelir: adresteki kimlik "yeni-2026-12-24" ise o güne boş form açılır.
const yeniTarih = (id) => { const gun = id.slice(5); if (!id.startsWith("yeni-") || !gecerliGun(gun)) return; return { tur: "Kendi", t: new Date(`${gun}T23:59`), ad: "Tarih ekle", oge: { id, ad: "", gun, saat: "", ders: "" } }; };
const kendiKalani = (i) => (gecti(i.t) ? "geçti" : i.oge.saat ? kalan(i.t) : gunFarki(i.t) ? `${gunFarki(i.t)} gün kaldı` : "bugün");
function kendiFormu(i, don) {
  const x = i.oge, yeni = !durum.tarihler?.[x.id];
  return h`<article class="kart okuma" aria-labelledby="okuma-baslik">${don}<h2 id="okuma-baslik" tabindex="-1">${i.ad}</h2><p class="soluk">${gunYaz(x.gun)} ${gunAdi(x.gun)}${!yeni && `, senin eklediğin, ${kendiKalani(i)}`}</p>
    <form class="kendi-form" id="kendi-form" data-id="${yeni ? "" : x.id}" data-gun="${x.gun}"><label>Ad <input id="kendi-ad" value="${x.ad}" required maxlength="120" autocomplete="off" placeholder="Örneğin sunum"></label>
      <label>Saat (isteğe bağlı) <input type="time" id="kendi-saat" value="${x.saat}"></label>
      <label>Ders (isteğe bağlı) <select id="kendi-ders"><option value="">Ders yok</option>${dersler().map((d) => h`<option value="${d.id}" ${d.id === x.ders && h`selected`}>${d.kisa}</option>`)}</select></label>
      <label>Not (isteğe bağlı) <textarea id="kendi-not" rows="3" maxlength="2000">
${x.not}</textarea></label>
      <p class="dugmeler"><button class="dugme" id="kendi-kaydet">${yeni ? "Ekle" : "Kaydet"}</button>${!yeni && h` <button type="button" class="dugme ikincil kirmizi" id="kendi-sil" data-eylem="kendi-sil" data-id="${x.id}">Sil</button>`}</p></form></article>`;
}
// Formdan aya dönülür. Formun adresi geçmişte kalmaz, geri tuşu onu yeniden açmasın.
const formdanCik = (gun, genis, dar) => { ayGunu = gun; odakIste = matchMedia("(max-width: 68rem)").matches ? dar : genis; location.replace(`#takvim/ay/${gun.slice(0, 7)}`); };
document.addEventListener("submit", ({ target: f }) => {
  if (f.id !== "kendi-form") return;
  const { gun } = f.dataset, [ad, saat, ders, not] = ["ad", "saat", "ders", "not"].map((x) => document.getElementById(`kendi-${x}`).value.trim()), id = f.dataset.id || crypto.randomUUID(), eski = durum.tarihler?.[id];
  if (!ad) { document.getElementById("kendi-ad").focus(); return bildir("Bir ad yaz."); }
  // Kayıtlı dersi artık listede yoksa seçilemiyor, "Ders yok" onu silmesin.
  degistir((d) => { (d.tarihler ??= {})[id] = { ad, gun, saat, ders: ders || (eski?.ders && !dersBul(eski.ders) ? eski.ders : ""), not }; });
  formdanCik(gun, `ayda-${id}`, `gunde-${id}`); bildir(eski ? "Kaydedildi." : `${gunAy(gun)} gününe eklendi.`);
});
EYLEMLER["kendi-sil"] = ({ id }) => {
  const eski = durum.tarihler?.[id]; if (!eski) return ciz();
  degistir((d) => { delete d.tarihler[id]; }); formdanCik(eski.gun, `is-yeni-${eski.gun}`, `gunde-yeni-${eski.gun}`); bildir(`${eski.ad} silindi.`, () => degistir((d) => { (d.tarihler ??= {})[id] = eski; }));
};

// Ay ay gezinme. Sınırlar okulun yayımladığı takvimin ilk ve son ayı, öğrencinin eklediği dışarıda kalıyorsa onun ayı.
function aySiniri() {
  const l = Object.keys(AKADEMIK_TUR).flatMap(akademikSatir).filter((a) => a.bas), buAy = isoGun(SIMDI).slice(0, 7); if (!l.length) l.push({ bas: buAy, bit: isoGun(gunEkle(SIMDI, 180)) });
  l.push(...kendiTarihler().map((i) => ({ bas: i.oge.gun, bit: i.oge.gun })));
  return [[buAy, ...l.map((a) => a.bas.slice(0, 7))].reduce((a, b) => (a < b ? a : b)), [buAy, ...l.map((a) => a.bit.slice(0, 7))].reduce((a, b) => (a > b ? a : b))];
}
function sayfaAy(p, id) {
  const AY_SINIR = aySiniri();
  const acik = isBul(id), uyari = acik ? [] : tarihKutulari(); // sınavın ayrıntısında kendi kutusu var
  const buAy = isoGun(SIMDI).slice(0, 7), ay = /^\d{4}-(0[1-9]|1[0-2])$/.test(p) && p >= AY_SINIR[0] && p <= AY_SINIR[1] ? p : buAy, ilk = new Date(`${ay}-01T00:00`);
  const gunler = Array.from({ length: new Date(ilk.getFullYear(), ilk.getMonth() + 1, 0).getDate() }, (_, n) => isoGun(gunEkle(ilk, n)));
  const secili = acik ? acik.t && isoGun(acik.t) : gunler.includes(ayGunu) ? ayGunu : ay === buAy ? isoGun(SIMDI) : gunler.find((g) => ayNoktalilar(g).length) ?? gunler[0];
  const ok = (n, ad, id) => { const a = isoGun(new Date(ilk.getFullYear(), ilk.getMonth() + n, 1)).slice(0, 7); return a >= AY_SINIR[0] && a <= AY_SINIR[1] ? h`<a class="yazi" id="${id}" href="#takvim/ay/${a}" aria-label="${ad}: ${ayYil(`${a}-01T00:00`)}">${ad}</a>` : h`<span class="yazi soluk">${ad}</span>`; };
  return h`${not(["ieulearn", "obs"])}<div class="ay-duzen">${uyari.length > 0 && h`<div class="ay-uyari">${uyari}</div>`}<div><nav class="aylar" aria-label="Ay"><h2 aria-live="polite">${buyuk(ayYil(ilk))}</h2>${ay !== buAy && h`<a class="yazi" href="#takvim/ay/${buAy}">Bu ay</a>`}${ok(-1, "Önceki", "ay-onceki")}${ok(1, "Sonraki", "ay-sonraki")}</nav>${ayTablosu(ilk, acik, secili)}${!acik && ayGunKarti(secili)}</div>${acik ? isOku(acik, `#takvim/ay/${ay}`) : siradakilerKarti()}</div>`;
}
const TAKVIM = { ay: ["Ay", sayfaAy],
  akademik: ["Akademik", sayfaAkademik], kulupler: ["Kulüpler", sayfaKulupler], plan: ["Dönem planı", donemPlani.sayfa] };
const sayfaTakvim = (k, ay, id) => { if (!Object.hasOwn(TAKVIM, k)) k = "ay"; return h`${baslik("Takvim")}${secici("Takvim görünümü", Object.entries(TAKVIM).map(([id, [ad]]) => [id, ad, `#takvim/${id}`]), k)}${kayipYildizSatiri()}${TAKVIM[k][1](ay, id)}`; };

// ---------- Devamsızlık ----------
// Takvimde her kare bir ders saati. Gün seçilince dersleri saat saat işaretlenir.
let duzeltAcik = false, yoklamaGeri = null;
// Takvim dışı: telafi gibi programda olmayan, elle eklenen saatler. Sınır aşılınca çubuk toplam saate göre bölünür, iki parça da görünür kalır.
const takvimDisi = (y) => Math.max(0, y.elle);
// fark: öğrenci OBS'dekini seçtiyse kendi kaydıyla arasındaki saat. Uyuşmazlık seçilene kadar çubuk boş.
const yokCubugu = (y) => { const en = (n) => (y.sinir && !y.uyusmaz ? (100 * n) / Math.max(y.sinir, y.sayilan) : 0), disi = Math.min(takvimDisi(y), y.sayilan), fark = Math.max(0, y.fark ?? 0); return h`<span class="cubuk parcali" aria-hidden="true"><i style="width:${en(Math.max(0, y.sayilan - disi - fark))}%"></i>${disi > 0 && h`<i class="disi" style="width:${en(disi)}%"></i>`}${fark > 0 && h`<i class="fark" style="width:${en(fark)}%"></i>`}</span>`; };
// Seçim yapılmış OBS sayısı, sonraki işaretlerle birlikte artar: hocanın yazdığından sonra kaçırılan saat kaybolmasın.
function devamsizlikSecimi(ders, y) {
  const s = durum.yokSecim?.[ders], sifir = s?.sec === "kendi" && s.kendi === 0 && s.okul === y.obs; // sifir: işaretsizken "benimki geçerli" demiş
  if (y.obs > 0 && !y.elle && !Object.keys(y.gun).length && !sifir) return { ...y, obsden: true, sayilan: y.obs, kalan: y.sinir == null ? null : y.sinir - y.obs }; // öğrenci bu derse hiç işaret koymamış: karşılaştırılacak bir kaydı yok
  if (!y.obs && !s) return null; // OBS'de 0: hoca henüz girmemiş, uyuşmazlık değil
  const fark = s && s.sec !== "kendi" ? s.okul - s.kendi : 0, sayilan = Math.max(0, y.saat + fark), uyusmaz = y.obs > 0 && y.obs !== sayilan && s?.okul !== y.obs;
  return uyusmaz ? { ...y, uyusmaz, kalan: y.sinir == null ? null : y.sinir - Math.max(y.saat, y.obs) } : { ...y, fark, sayilan, secim: s?.sec, kalan: y.sinir == null ? null : y.sinir - sayilan };
}
const yokUyusmazligi = (d, y) => (y.uyusmaz || y.secim) && { id: `sec-y-${d.id}`, ad: "devamsızlık", secenekler: [["kendi", `${y.saat} saat`], ["obs", obsSaati(d.id, y)]], secim: y.uyusmaz ? null : y.secim === "kendi" ? "kendi" : "obs" };
const yokUyusmaz = (d, y) => { const u = yokUyusmazligi(d, y); return u && uyusmazKutusu(u, h`data-eylem="yok-sec" data-ders="${d.id}"`); };
EYLEMLER["yok-sec"] = ({ ders, sec }) => { const y = devamsizlik(ders); degistir((d) => { d.yokSecim ??= {}; if (sec) d.yokSecim[ders] = { sec, okul: y.obs, kendi: y.saat }; else delete d.yokSecim[ders]; }); odakIste = `sec-y-${ders}-${sec ? "degistir" : "kendi"}`; ciz(); };
const dokum = (y) => (takvimDisi(y) > 0 || !!y.fark) && h`<small class="dokum"><span>Takvimde ${y.saat - takvimDisi(y)}</span>${takvimDisi(y) > 0 && h` <span class="disi">Takvim dışı ${takvimDisi(y)}</span>`}${!!y.fark && h` <span class="fark">OBS farkı ${y.fark > 0 ? "+" : "−"}${Math.abs(y.fark)}</span>`}</small>`;
const sayac = (y) => h`<span class="deger"><strong>${y.uyusmaz ? `${y.saat} ya da ${y.obs}` : y.sayilan} saat</strong> <span class="kalan">${kalanSaat(y)}</span></span>${yokCubugu(y)}${dokum(y)}`;
EYLEMLER.duzelt = () => { duzeltAcik = !duzeltAcik; ciz(); };
EYLEMLER["yoklama-geri"] = () => { yoklamaGeri(); yoklamaBildir("Geri alındı."); ciz(); (document.getElementById("butun-gun") ?? kok.querySelector(".saatler button"))?.focus({ preventScroll: true }); };
const gunKisa = bicim({ weekday: "short" });
// Dönemin ayları. Akademik takvim okunamadıysa yalnızca bu ay.
function donemAylari() {
  const l = [], buAy = isoGun(SIMDI).slice(0, 7); if (!DERSLERIN_BASI) return [buAy];
  for (let t = new Date(DERSLERIN_BASI.getFullYear(), DERSLERIN_BASI.getMonth(), 1); t < DERSLERIN_SONU; t = new Date(t.getFullYear(), t.getMonth() + 1, 1)) l.push(isoGun(t).slice(0, 7));
  return l;
}
const saatListesi = (l) => l.flatMap((d) => d.saatler.filter(basladi).map((an) => `${d.ders}@${an}`)).join();
function yoklamaTakvimi(ay, secili) {
  const ilk = new Date(`${ay}-01T00:00`), bas = gunEkle(ilk, -((ilk.getDay() + 6) % 7)), haftalar = [];
  for (let g = bas; g <= ilk || g.getMonth() === ilk.getMonth(); g = gunEkle(g, 7)) haftalar.push([0, 1, 2, 3, 4, 5, 6].map((i) => gunEkle(g, i)));
  const ok = (n, ad) => { const l = donemAylari(), a = l.includes(ay) ? l[l.indexOf(ay) + n] : n < 0 ? l.findLast((x) => x < ay) : l.find((x) => x > ay); return a ? h`<a href="#devamsizlik/${a}" aria-label="${ad}: ${ayYil(`${a}-01T00:00`)}">${ad}</a>` : h`<span class="soluk">${ad}</span>`; };
  return h`<section class="kart yoklama"><header><h2>${buyuk(ayYil(ilk))}</h2>${ok(-1, "Önceki")}${ok(1, "Sonraki")}</header>
    <table><caption class="gizli">${buyuk(ayYil(ilk))}, gün gün gelmediğin ders saatleri</caption><thead><tr>${haftalar[0].map((g) => h`<th scope="col"><abbr title="${gunAdi(g)}">${gunKisa(g)}</abbr></th>`)}</tr></thead><tbody>${haftalar.map((w) => h`<tr>${w.map((g) => {
      if (g.getMonth() !== ilk.getMonth()) return h`<td></td>`;
      const l = gunlukYoklama(g), iso = isoGun(g), n = l.reduce((t, d) => t + kacan(d.ders, d.saatler).length, 0), toplam = l.reduce((t, d) => t + d.saatler.length, 0);
      return h`<td><a id="gun-${iso}" href="#devamsizlik/${iso}" class="${gunFarki(g) === 0 ? "bugun" : ""}${g > SIMDI ? " ileri" : ""}${tatilBasi(iso) ? " tatil" : ""}" ${iso === secili && h`aria-current="date"`}>${gunEtiketi(g, g.getDate())}${gunFarki(g) === 0 && h`<span class="gizli"> bugün</span>`}<span class="gizli">, ${toplam ? `${toplam} saat ders` : "ders yok"}${n > 0 && ", gelmediğin:"} </span>
        <span class="kareler" aria-hidden="true">${l.map((d) => d.saatler.map((an) => h`<i data-ders="${d.ders}" ${kacan(d.ders, [an]).length > 0 && h`class="yok"`}></i>`))}</span>${tatilBasi(iso) && h`<small class="tatil-adi"><span class="gizli">Resmî </span>Tatil</small>`}${n > 0 && h`<b>${n} saat</b>`}</a></td>`;
    })}</tr>`)}</tbody></table><p class="soluk">Her kare bir ders saati. Dolu kareler gelmediğin saatler.${TATILLER.some((x) => x.startsWith(ay)) && " Renkli günler resmî tatil."}</p></section>`;
}
function yoklamaGunu(iso) {
  const l = gunlukYoklama(`${iso}T00:00`), gecen = l.filter((d) => basladi(d.saatler[0])), toplam = l.reduce((t, d) => t + d.saatler.length, 0), n = l.reduce((t, d) => t + kacan(d.ders, d.saatler).length, 0);
  const iptal = gununDersleri(`${iso}T00:00`, undefined, true).filter((d) => d.iptal), tatil = tatilBasi(iso), okulun = akademikSatir(akademikTur()).filter((a) => a.bas <= iso && iso <= a.bit && /telafi/i.test(a.ad));
  const hepsi = saatListesi(gecen), say = hepsi ? hepsi.split(",").length : 0;
  return h`<section class="kart gun-karti" aria-labelledby="gun-baslik"><header><h2 id="gun-baslik">${gunEtiketi(iso, uzunGun(`${iso}T00:00`))}</h2>${yoklamaGeri && h`<button type="button" class="yazi" id="yoklama-geri" data-eylem="yoklama-geri">Geri al</button>`}</header>
    ${tatil && (l.length + iptal.length > 0 || tatil !== "00:00") && h`<p class="tatil-adi">Resmî tatil${tatil !== "00:00" && `, saat ${tatil} ve sonrası`}</p>`}${okulun.map((a) => h`<p class="soluk">Okulun takviminde: ${a.ad}</p>`)}
    ${l.length ? h`<p class="soluk">${toplam} saat ders${n > 0 && h`, <strong>${n} saat gelmedin</strong>`}</p>
      <ul>${l.map((d) => { const acik = d.saatler.filter(basladi), yok = kacan(d.ders, d.saatler).length; const y = devamsizlik(d.ders); return h`<li data-sayac="${d.ders}"${sinirda(y) && h` class="sinirda"`}${y.uyusmaz && h` data-uyusmaz`}><div class="ders-adi">${rozet(d.ders)}<span class="govde"><strong>${dersBul(d.ders).kisa}</strong><small>${d.programsiz ? "Şimdiki programında yok" : `${d.bas}–${d.bit}, ${d.yer}`}</small></span>${acik.length > 1 && h`<button type="button" class="yazi" id="tum-${d.saatler[0]}-${d.ders}" data-eylem="saat" data-saatler="${saatListesi([d])}" aria-label="${dersBul(d.ders).kisa}: ${yok === acik.length ? "hepsine geldim" : "hiçbirine gelmedim"}">${yok === acik.length ? "Hepsine geldim" : "Hiç gelmedim"}</button>`}</div>
        <div class="saatler" role="group" aria-label="${dersBul(d.ders).kisa} saatleri">${d.saatler.map((an) => { const k = kacan(d.ders, [an]).length > 0; return h`<button type="button" id="saat-${d.ders}-${an}" data-ders="${d.ders}" data-eylem="saat" data-saatler="${d.ders}@${an}" aria-pressed="${String(k)}" ${!basladi(an) && h`disabled`}><strong>${an.slice(11)}</strong><span>${k ? "Gelmedim" : basladi(an) ? "Geldim" : "Olmadı"}</span></button>`; })}</div>${sayac(y)}${!d.programsiz && h`<button type="button" class="yazi" id="yok-${d.ders}-${d.saatler[0]}" data-eylem="${d.ek ? "telafi-sil" : "ders-yok"}" data-ders="${d.ders}" data-an="${d.saatler[0]}" data-saat="${d.saatler.length}" aria-label="${dersBul(d.ders).kisa} ${d.bas}: ${d.ek ? "telafiyi sil" : "ders yapılmadı"}">${d.ek ? "Telafiyi sil" : "Ders yapılmadı"}</button>`}</li>`; })}</ul>
      ${gecen.length > 1 && h`<p class="dugmeler"><button type="button" class="dugme ikincil" id="butun-gun" data-eylem="saat" data-saatler="${hepsi}">${n >= say ? "Bütün gün geldim" : `Bütün gün gelmedim, ${say} saat`}</button></p>`}` : iptal.length ? "" : okunmus("obs") ? h`<p class="bos">${tatil === "00:00" ? "Resmî tatil, ders yok." : "Bu gün ders yok."}</p>` : bos(["obs"], "")}
    ${iptal.length > 0 && h`<ul>${iptal.map((d) => h`<li><div class="ders-adi">${rozet(d.ders)}<span class="govde"><strong>${dersBul(d.ders).kisa}</strong><small>${d.bas}–${d.bit}, yapılmadı</small></span><button type="button" class="yazi" id="var-${d.ders}-${iso}T${d.bas}" data-eylem="ders-var" data-ders="${d.ders}" data-an="${iso}T${d.bas}" aria-label="${dersBul(d.ders).kisa} ${d.bas}: ders yapıldı">Ders yapıldı</button></div></li>`)}</ul>`}
    ${dersler().length > 0 && h`<details class="telafi"><summary id="telafi-ac">Telafi dersi ekle</summary><div class="ayar"><label>Ders <select id="telafi-ders">${dersler().map((d) => h`<option value="${d.id}">${d.kisa}</option>`)}</select></label><label>Başlangıç <select id="telafi-bas">${TELAFI_SAATLERI.map((x) => h`<option>${x}</option>`)}</select></label><label>Kaç saat <select id="telafi-saat">${[1, 2, 3, 4, 5, 6].map((n) => h`<option>${n}</option>`)}</select></label><button type="button" class="dugme ikincil" id="telafi-koy" data-eylem="telafi-koy" data-gun="${iso}">Ekle</button></div></details>`}</section>`;
}
const TELAFI_SAATLERI = Array.from({ length: 14 }, (_, i) => isoAn(+new Date("2000-01-01T08:30") + i * SAAT_ARASI * 6e4).slice(11)); // okulun ders saatleri
// Telafi ve yapılmayan ders. Dersin o saatlerdeki işaretleri de gider, "Geri al" hepsini getirir.
function programDegis(f, metin) {
  const { yoklama, ekDers, dersYok } = structuredClone(durum);
  degistir(f); yoklamaBildir(metin, () => degistir((d) => Object.assign(d, { yoklama, ekDers: ekDers ?? [], dersYok: dersYok ?? [] }))); ciz();
}
const isaretSil = (d, ders, an, saat) => { const y = d.yoklama[ders]; if (!y) return; for (const x of dersSaatleri(an, +saat)) delete y.gun[x]; y.elle = Math.max(y.elle, -gunSaati(y)); };
Object.assign(EYLEMLER, {
  "ders-yok"({ ders, an, saat }) { odakIste = `var-${ders}-${an}`; programDegis((d) => { (d.dersYok ??= []).push(`${ders}@${an}`); isaretSil(d, ders, an, saat); }, `${dersBul(ders).kisa} ${an.slice(11)}: yapılmadı yazıldı.`); },
  // Saat işaretleri dersin saatine göre tutuluyor: bir dersin iki kaydı aynı saate gelmesin.
  "ders-var"({ ders, an }) {
    const l = gununDersleri(`${an.slice(0, 10)}T00:00`, ders, true), y = l.find((d) => d.iptal && isoAn(d.t) === an);
    if (y && l.some((d) => !d.iptal && d.t < y.son && y.t < d.son)) return bildir(`${dersBul(ders).kisa} için o saatte telafi yazılı. Önce telafiyi sil.`);
    odakIste = `yok-${ders}-${an}`; programDegis((d) => { d.dersYok = d.dersYok.filter((x) => x !== `${ders}@${an}`); }, `${dersBul(ders).kisa} ${an.slice(11)}: yapıldı.`);
  },
  "telafi-sil"({ ders, an, saat }) { odakIste = "telafi-ac"; programDegis((d) => { d.ekDers = d.ekDers.filter((x) => !(x.ders === ders && `${x.gun}T${x.bas}` === an)); isaretSil(d, ders, an, saat); }, `${dersBul(ders).kisa}: telafi silindi.`); },
  "telafi-koy"({ gun }) {
    const [ders, bas, saat] = ["ders", "bas", "saat"].map((x) => document.getElementById(`telafi-${x}`).value), yeni = dersSaatleri(`${gun}T${bas}`, +saat), son = isoAn(+new Date(yeni.at(-1)) + 45 * 6e4);
    if (son.slice(0, 10) !== gun) return bildir("Bu ders gece yarısını geçiyor. Daha erken başlat ya da saatini azalt.");
    const l = gununDersleri(`${gun}T00:00`, ders, true);
    if (l.some((d) => d.iptal && isoAn(d.t) === yeni[0])) return bildir(`${dersBul(ders).kisa} ${bas} dersi “yapılmadı” yazılı. Yapıldıysa “Ders yapıldı”ya bas.`);
    if (l.some((d) => !d.iptal && isoAn(d.t) < son && yeni[0] < isoAn(d.son))) return bildir(`${dersBul(ders).kisa} dersinin o saatte zaten dersi var.`);
    odakIste = `yok-${ders}-${yeni[0]}`; programDegis((d) => { (d.ekDers ??= []).push({ ders, gun, bas, saat: +saat }); }, `${dersBul(ders).kisa}: ${gunAy(gun)} ${bas} telafi eklendi.`);
  },
});
function sayfaDevamsizlik(p = "") {
  const gunMu = /^\d{4}-\d\d-\d\d$/.test(p) && !isNaN(new Date(`${p}T00:00`)) && isoGun(`${p}T00:00`) === p, ay = donemAylari().includes(p.slice(0, 7)) ? p.slice(0, 7) : isoGun(SIMDI).slice(0, 7);
  const secili = gunMu && p.startsWith(ay) ? p : isoGun(SIMDI).startsWith(ay) ? isoGun(SIMDI) : null;
  return h`${baslik("Devamsızlık", "Kendi kaydın. Hocalar OBS’ye genelde son hafta giriyor.")}${not(["obs"])}
    ${derssiz() || h`<section class="kart toplamlar"><header><h2>Toplam</h2><button type="button" class="yazi" id="duzelt-ac" data-eylem="duzelt" aria-expanded="${String(duzeltAcik)}">${duzeltAcik ? "Tamam" : "Düzenle"}</button></header>
      ${duzeltAcik && h`<p class="soluk">Sınırı yaz. Takvimde olmayan saatleri +1 ile ekle. Telafi dersini takvimde gününü seçip yaz.</p>`}
      <ul class="olcerler">${dersler().map((d) => { const y = devamsizlik(d.id); return h`<li data-sayac="${d.id}"${sinirda(y) && h` class="sinirda"`}${y.uyusmaz && h` data-uyusmaz`}><span class="ad">${rozet(d.id)} ${d.kisa}</span>${sayac(y)}<small>OBS’de: ${obsSaati(d.id, y)}</small>${yokUyusmaz(d, y)}${duzeltAcik && h`<div class="ayar">
        <button type="button" id="az-${d.id}" data-eylem="elle" data-ders="${d.id}" data-fark="-1" ${y.elle <= 0 && h`disabled`} aria-label="${d.kisa}: takvim dışı 1 saat azalt">−1</button><button type="button" id="cok-${d.id}" data-eylem="elle" data-ders="${d.id}" data-fark="1" aria-label="${d.kisa}: takvim dışı 1 saat ekle">+1</button>
        <label>Sınır <input type="number" min="0" max="99" inputmode="numeric" id="sinir-${d.id}" data-sinir="${d.id}" value="${y.sinir ?? ""}" aria-label="${d.kisa} devamsızlık sınırı, saat"></label></div>`}</li>`; })}</ul></section>`}
    <div class="yoklama-duzen">${yoklamaTakvimi(ay, secili)}${secili ? yoklamaGunu(secili) : h`<p class="kart soluk">İşaretlemek için takvimden bir gün seç.</p>`}</div>`;
}

// ---------- Notlar, bu dönem ----------
// Okuldan gelen notlar gruplanır, öğrencinin yazdığı ağırlık, adet ve hedef ayrı durur; okuldan yeni not gelince üstüne yazılmaz.
// [grup adı, tek satırın adı]. t: IEULearn'deki tür, a: öğrencinin eklediği. OBS aynı adlı sınavı yazınca a grubu onunla birleşir, ağırlığı farklıysa sorulur.
const GRUP_TURU = { "a:Ara sınav": ["Ara sınav", "Ara sınav"], "t:Ödev": ["Ödevler", "Ödev"], "t:Test": ["Kısa sınavlar", "Kısa sınav"], "a:Proje": ["Proje", "Proje"], "a:Sunum": ["Sunum", "Sunum"], "a:Lab": ["Lab", "Lab"], "a:Katılım": ["Katılım", "Katılım"], "a:Final": ["Final", "Final"], "t:Diğer": ["Diğer notlar", "Not"] };
let notAcik = null, notGrup = null, notOge = null, notGeri = null; // düzenlenen ders, içinde açık olan tek grup ve tek not
const tahminAcik = new Set();
const topla = (l, f) => l.reduce((t, x) => t + f(x), 0);
const puanYaz = (n) => sayi(yuvarla(n));
const notKaydi = (id) => durum.agirlik?.[id] ?? {};
const notYaz = (id, f) => { notGeri = null; degistir((d) => { d.agirlik ??= {}; f(d.agirlik[id] ??= {}); }); };

// Adet yazılınca listede olmayanlar kendiliğinden satır olur. Okulun notu aynı numarayla gelince satırın yerini alır.
const siraNo = (o) => +(o.ad.match(/^[^:\d]*(\d+)/)?.[1] ?? Infinity);
const yerAnahtari = (g, n) => `b:${g.key}:${n}`;
function yerleriDoldur(g, { kendi = {}, gizli = {} }, gizliler) {
  const silinenNo = Object.keys(gizli).filter((x) => x.startsWith(`b:${g.key}:`)).map((x) => +x.split(":").at(-1)), dolu = new Set([...[...g.ogeler, ...gizliler].map(siraNo), ...silinenNo]), numaralar = Array.from({ length: 50 }, (_, i) => i + 1).filter((n) => !dolu.has(n)), notlu = numaralar.filter((n) => kendi[yerAnahtari(g, n)]?.puan != null);
  // Not yazılmış satır adet azalsa da kalır, yazılan kaybolmasın.
  const bos = numaralar.filter((n) => !notlu.includes(n)).slice(0, Math.max(0, (g.adet ?? 0) - g.ogeler.length - notlu.length));
  // Satırın adı listedekilerden: "Lab raporu 3" varsa öncekiler de "Lab raporu".
  const kokler = new Set([...g.ogeler, ...gizliler].map((o) => o.ad.match(/^([^:\d]*?)\s*\d/)?.[1]).filter(Boolean)), ad = g.key.startsWith("t:") && kokler.size === 1 ? [...kokler][0] : GRUP_TURU[g.key]?.[1] ?? (g.ad || "Adsız"), eskiTam = g.ogeler.find((o) => o.tam > 0)?.tam ?? 100; // eskiden not tam puansız saklanıyordu, ekranda gruptaki yazıyordu
  g.silinen = [...gizliler.map((o) => ({ key: o.key, ad: o.ad.split(":")[0] })), ...silinenNo.map((n) => ({ key: yerAnahtari(g, n), ad: `${ad} ${n}` }))];
  g.ogeler = [...g.ogeler, ...[...notlu, ...bos].map((n) => ({ key: yerAnahtari(g, n), ad: g.adet === 1 && !g.key.startsWith("t:") ? ad : `${ad} ${n}`, puan: null, tam: notlu.includes(n) ? eskiTam : 100, yer: true, sira: n }))].sort((a, b) => { const x = a.sira ?? siraNo(a), y = b.sira ?? siraNo(b); return x === y ? 0 : x - y; });
}

const ayniSinav = (a, b) => sade(a) === sade(b);
// OBS o türden tek satır yazıyorsa o tek bir ödevdir (kısa sınav, proje): kendi ağırlığı ve notuyla grubun içinde durur. Ötekilerin ağırlığını öğrenci yazana kadar bilinmez.
const SATIR_GRUBU = { "Ödev": "t:Ödev", "Kısa sınav": "t:Test", "Proje": "a:Proje", "Sunum": "a:Sunum", "Lab": "a:Lab" };
function notGruplari(id) {
  const k = notKaydi(id), obs = okunmus("obs") && NOTLAR_OBS.find((n) => n.ders === id);
  const parcalar = (obs?.sinavlar ?? []).map((p) => ({ ...p })); // [{ ad, puan }]. Sınav takvimindeki bir sınavla eşleşmeyen, notu varsa olduğu gibi gösterilir.
  const obsNotu = (s) => { const p = parcalar.find((x) => ayniSinav(x.ad, s.ad)); if (p) p.bulundu = true; return p?.puan ?? null; };
  const agirligi = (key, kendi, learn, oran) => {
    const l = [["kendi", kendi], ["ieulearn", learn], ["obs", oran]].filter(([, x]) => x != null), u = l.some(([, x]) => x !== l[0][1]) && uyusmazlik(k.secim, `agirlik:${key}`, "ağırlığı", l.map(([x, n]) => [x, `%${sayi(n)}`]));
    return { kaynak: oran ?? null, learnAgirlik: learn, kendiAgirlik: kendi, uyusmaz: u, agirlik: (u ? l.find(([x]) => x === u.secim) : l.at(-1))?.[1] ?? null };
  };
  const sinavGruplari = () => sinavlari.filter((s) => grupta.get(SATIR_GRUBU[s.ad]) !== s).map((s) => {
    const key = `s:${s.ad}`, puan = obsNotu(s), learn = sinavNotu(s);
    return { key, ad: s.ad, sinav: true, gelecek: (puan ?? learn?.puan) == null && !gecti(s.tarih), ...agirligi(key, k.grup?.[key]?.agirlik ?? (yerineGecer(`a:${s.ad}`) ? k.grup[`a:${s.ad}`].agirlik : null), sinavAgirligi(s), s.oran), adet: 1, ogeler: [{ key, ad: s.ad, puan, tam: 100, learn }] };
  });
  // IEULearn grubun tamamının ağırlığını ve adedini yazıyor ("Küçük Sınav, 4 adet, %20"), OBS her sınavınkini ayrı. OBS'nin satır satır yazdığı türde ona bakılmaz; OBS'de hiç yoksa grup buradan kurulur.
  // OBS'dekiler 100 ediyorsa IEULearn'ün fazladan yazdığı hesaba girmez.
  const obsHepsi = obsSinavlari(id), turu = (s) => notGrubu(s.tur ?? s.ad), satirlari = (key) => obsHepsi.filter((s) => turu(s) === key), obsTam = Math.abs(topla(obsHepsi.filter((s) => !k.gizli?.[`s:${s.ad}`]), (s) => s.oran ?? 0) - 100) < 0.05;
  const learnGrup = new Map(); for (const x of okunmus("ieulearn") ? AGIRLIK_LEARN[id] ?? [] : []) { const g = notGrubu(x.ad), key = g === "t:Diğer" ? `a:${x.ad}` : g, once = learnGrup.get(key); learnGrup.set(key, { oran: (once?.oran ?? 0) + x.oran, adet: (once?.adet ?? 0) + (x.adet ?? 1) }); }
  const sinavAgirligi = (s) => { const x = learnGrup.get(turu(s)), l = satirlari(turu(s)); return !x || (l.length !== x.adet && !(obsTam && l.length === 1)) ? null : l.length === 1 ? x.oran : l.every((y) => y.oran == null) ? x.oran / x.adet : null; };
  for (const [key, x] of learnGrup) { const l = satirlari(key); if (obsTam || l.length > 1 || l.some((s) => k.gizli?.[`s:${s.ad}`]) || (l.length === 1 && (x.adet < 2 || !Object.values(SATIR_GRUBU).includes(key)))) x.kurulmaz = true; }
  const learnHepsi = (okunmus("ieulearn") ? NOTLAR_LEARN.filter(dersin(id)) : []).map((n) => ({ key: `l:${n.id}`, ad: n.oge, puan: n.puan, tam: n.tam || null, tamsiz: n.puan != null && !n.tam, grup: n.grup, sinav: n.sinav })); // tamsiz: kaç üzerinden olduğu yazmıyor, öğrenci yazabilir
  // Sınavın notu iki sistemde de olabilir: IEULearn'deki aynı adlı not sınavın içine girer, ayrıca kısa sınav sayılmaz. Öğrenci başka gruba taşıdıysa orada kalır.
  const sira = (ad) => (/^ara sınav/i.test(ad) ? -1 : /^(final|bütünleme)/i.test(ad) ? 1 : 0); // tarihi açıklanmayanlar da sırasında dursun
  const sinavlari = obsSinavlari(id).toSorted((a, b) => sira(a.ad) - sira(b.ad) || sirala("tarih")(a, b)).filter((s) => !k.gizli?.[`s:${s.ad}`]), sinavNotu = (s) => learnHepsi.find((o) => !k.gizli?.[o.key] && !k.yer?.[o.key] && ayniSinav(o.sinav ?? o.ad.split(":")[0].trim(), s.ad)); // sinav: kur.js türünden ve numarasından tanıdıysa
  const sinavda = new Set(sinavlari.map(sinavNotu)), learn = learnHepsi.filter((o) => !sinavda.has(o));
  for (const o of learn) if (k.grup?.[k.yer?.[o.key]]) o.grup = k.yer[o.key];
  const gizli = k.gizli ?? {}, ogeler = [...learn.filter((o) => !gizli[o.key]), ...(k.ek ?? []).filter((o) => o.ad || o.puan != null).map((o) => ({ ...o, key: o.id, ek: true }))];
  // OBS sınavı yazınca öğrencinin aynı adlı, tek satırlı grubu onunla birleşir.
  const yerineGecer = (key) => !!k.grup?.[key] && !((k.grup[key].adet ?? 1) > 1) && !ogeler.some((o) => o.grup === key);
  const grupta = new Map(sinavlari.map((s) => [SATIR_GRUBU[s.ad], s]).filter(([key]) => key && !gizli[key] && (ogeler.some((o) => o.grup === key) || (learnGrup.has(key) && !learnGrup.get(key).kurulmaz) || (k.grup?.[key] && !(key.startsWith("a:") && yerineGecer(key)))))), obsGruplari = sinavGruplari();
  const anahtarlar = new Set([...learn.map((o) => o.grup), ...Object.keys(k.grup ?? {}).filter((x) => !x.startsWith("s:")), ...[...learnGrup].filter(([, x]) => !x.kurulmaz).map(([key]) => key)]);
  const obsVar = (key) => key.startsWith("a:") && obsGruplari.some((g) => g.ad === key.slice(2)) && yerineGecer(key);
  const digerleri = [...anahtarlar].filter((key) => !gizli[key] && !obsVar(key)).sort((a, b) => sira(a.slice(2)) - sira(b.slice(2))).map((key) => { const s = grupta.get(key); return { key, ad: GRUP_TURU[key]?.[0] ?? key.slice(2), agirlik: null, adet: null, enIyi: null, ...k.grup?.[key], satir: s, ogeler: [...(s ? [{ key: `s:${s.ad}`, ad: s.ad, puan: obsNotu(s), tam: 100, learn: sinavNotu(s), obs: true, sabit: s.oran, sira: 0 }] : []), ...ogeler.filter((o) => o.grup === key)] }; });
  const gruplar = [...obsGruplari.filter((g) => !g.gelecek), ...digerleri, ...obsGruplari.filter((g) => g.gelecek)];
  for (const g of digerleri) {
    const x = learnGrup.get(g.key), learnden = x && !(satirlari(g.key).length > 1) && (!obsTam || g.satir) ? x : null, yazan = g.agirlik;
    // Adet yazılmamışsa listeden çıkarılır: en büyük numara ya da not sayısı. Yazılana kadar tahmin olduğu görünür.
    if (g.adet == null && g.ogeler.length) { g.adet = Math.max(g.ogeler.length, ...g.ogeler.map(siraNo).filter((n) => n <= 30)); g.adetTahmin = true; }
    if (learnden && !obsTam && k.grup?.[g.key]?.adet == null && learnden.adet >= (g.adet ?? 0)) { g.adet = learnden.adet; g.adetTahmin = false; }
    yerleriDoldur(g, k, learn.filter((o) => o.grup === g.key && gizli[o.key]));
    // Yazılan ağırlık bütün grubun, OBS'deki yalnızca tek satırın: içine sığıyorsa uyuşmazlık değil. Grupta başka not yoksa ikisi aynı şeyi söyler, tutmalı.
    const butun = agirligi(g.key, yazan, learnden?.oran, null), cok = Math.max(g.adet, g.ogeler.length) > 1;
    if (g.satir) Object.assign(g, cok && ((butun.uyusmaz && !butun.uyusmaz.secim) || (butun.agirlik != null && butun.agirlik >= g.satir.oran)) ? { ...butun, kaynak: g.satir.oran } : agirligi(g.key, yazan, learnden?.oran, g.satir.oran));
    else if (learnden) Object.assign(g, butun);
  }
  // OBS'deki ağırlıklar 100 ediyorsa kalan grubun ağırlığı eksik değildir, hesaba girmez.
  if (obsTam) for (const g of digerleri) { g.disarida = g.agirlik == null && !g.uyusmaz; g.obsTam = true; }
  let no = 0, sira2 = 0;
  for (const g of gruplar) for (const o of g.ogeler) {
    o.no = no++; const sinav = g.sinav || o.obs; o.yuzde = g.farkli && g.adet > 1 && !o.obs ? k.yuzde?.[o.key] ?? null : null; o.pay = o.yuzde == null ? null : (o.yuzde * (g.agirlik ?? 0)) / 100; o.bekliyor = !o.ek && o.puan == null && o.learn?.puan == null;
    const y = o.ek ? null : k.kendi?.[o.key] ?? k.kendi?.[g.sinav ? `b:a:${g.ad}:1` : yerAnahtari(g, siraNo(o))];
    if (o.tam == null && y?.tam == null) { o.tam = 100; o.varsayim = true; } // kaç üzerinden olduğunu ne okul ne öğrenci yazmış
    const yTam = y?.tam ?? o.tam;
    if (!o.bekliyor && !o.ek) {
      const l = [["kendi", y?.puan, yTam], ["ieulearn", sinav ? o.learn?.puan : o.puan, (sinav ? o.learn?.tam : o.tam) ?? y?.tam], ["obs", sinav ? o.puan : null, o.tam]].filter(([, puan, tam]) => puan != null && tam > 0), koy = ([, puan, tam]) => { o.puan = puan; o.tam = tam; };
      if (l.some(([, puan, tam]) => Math.abs(puan / tam - l[0][1] / l[0][2]) > 1e-9)) {
        o.uyusmaz = uyusmazlik(k.secim, `not:${o.key}`, "notu", l.map(([x, puan, tam]) => [x, `${sayi(puan)} / ${sayi(tam)}`]));
        if (o.uyusmaz.secim) koy(l.find(([x]) => x === o.uyusmaz.secim)); else { o.puan = null; o.secilmedi = true; }
      } else if ((o.puan == null || o.tam == null) && l.length) koy(l.at(-1)); // sınav notu yalnızca IEULearn'de ya da kaç üzerinden olduğunu öğrenci yazdı
      else if (o.puan == null && o.learn) { koy(["ieulearn", o.learn.puan, 100]); o.varsayim = true; }
    }
    if (o.bekliyor) { if (o.yer) o.ad = k.adlar?.[o.key] || o.ad; o.tam = y?.tam ?? o.tam; o.puan = y?.puan ?? null; }
    const kisa = !o.ek && o.ad.match(/^([^:]*\d):\s/)?.[1]; // "Ödev 3: Yığın ve kuyruk" yerine "Ödev 3", tamamı not açılınca
    o.kisa = kisa && g.ogeler.filter((x) => x.ad.startsWith(`${kisa}:`)).length === 1 ? kisa : o.ad || "Adsız";
    o.oran = o.puan == null || !(o.tam > 0) ? null : o.puan / o.tam;
  }
  for (const g of gruplar) g.uyusmazlar = [g.uyusmaz && { ...g.uyusmaz, ad: `${g.ad} ağırlığı` }, ...g.ogeler.map((o) => o.uyusmaz && { ...o.uyusmaz, ad: `${o.kisa} notu` })].filter(Boolean).map((u) => ({ ...u, id: `sec-${id}-${sira2++}` }));
  return { obs, gruplar: gruplar.map(grupHesabi), ham: parcalar.filter((x) => x.yazi || (!x.bulundu && x.puan != null)).map((x) => `${x.ad} ${x.yazi ?? sayi(x.puan)}`) };
}
// toplam(x): notlanmayanların hepsi x (0 ile 1 arası) alırsa gruptan gelen puan. Kazanılan toplam(0), en fazla toplam(1).
function grupHesabi(g) {
  // sabit: OBS'nin ağırlığını yazdığı tek ödev. agirliksiz: grubun bilinen ağırlığı yalnızca onunki, ötekiler paylaşmaz ve sıfır da sayılmaz.
  const l = g.ogeler, n = Math.max(g.adet ?? 0, l.length), sabit = n > 1 && l.find((o) => o.sabit != null), agirliksiz = !!sabit && g.agirlik != null && g.agirlik <= sabit.sabit, notlu = l.filter((o) => o.oran != null && (!agirliksiz || o === sabit));
  if (sabit) sabit.pay = Math.min(sabit.sabit, g.agirlik ?? Infinity); if (agirliksiz) for (const o of l) if (o !== sabit) o.pay = null;
  const farkli = !!g.farkli && g.adet > 1 && !agirliksiz, paysiz = farkli ? l.filter((o) => o.pay == null).length : 0, hazir = g.agirlik != null && g.adet != null && !paysiz, enIyi = !farkli && !agirliksiz && g.enIyi > (sabit ? 1 : 0) && g.enIyi < n ? g.enIyi : null, elle = l.filter((o) => (!enIyi || o === sabit) && o.pay != null), elleTop = topla(elle, (o) => o.pay), esit = n - elle.length;
  // En iyiler: OBS'nin satırı her zaman sayılanlardan biridir, seçim ötekilerin arasından yapılır.
  const secmeli = enIyi && sabit ? notlu.filter((o) => o !== sabit) : notlu, kac = enIyi && sabit ? enIyi - 1 : enIyi;
  const birim = !hazir ? 0 : enIyi ? (g.agirlik - elleTop) / kac : esit ? Math.max(0, (g.agirlik - elleTop) / esit) : 0;
  const sayilan = [...notlu.filter((o) => !secmeli.includes(o)), ...secmeli.toSorted((a, b) => b.oran - a.oran).slice(0, kac ?? n)];
  for (const o of l) { o.deger = elle.includes(o) ? o.pay : agirliksiz ? null : birim; o.sayilmaz = o.oran != null && !sayilan.includes(o); }
  const toplam = (x) => (!hazir ? 0 : enIyi ? topla(elle, (o) => (o.oran ?? x) * o.pay) + birim * topla([...secmeli.map((o) => o.oran), ...Array(esit - secmeli.length).fill(x)].sort((a, b) => b - a).slice(0, kac), (o) => o) : topla(l, (o) => (o.oran ?? x) * o.deger) + (n - l.length) * birim * x);
  return { ...g, n, hazir, farkli, sabit, agirliksiz, paysiz, enIyi, birim, toplam, notlu: notlu.length, acik: (agirliksiz ? 1 : n) - notlu.length, notlanan: topla(sayilan, (o) => o.deger), elleTop, bozuk: hazir && (esit ? elleTop > g.agirlik * 1.002 + 1e-9 : Math.abs(elleTop - g.agirlik) > g.agirlik * 0.002 + 1e-9) };
}
function notHesabi(id) {
  const n = notGruplari(id), k = notKaydi(id), hazir = n.gruplar.filter((g) => g.hazir), W = topla(hazir, (g) => g.agirlik), kazanilan = topla(hazir, (g) => g.toplam(0)), tavan = topla(hazir, (g) => g.toplam(1));
  const yazilan = topla(n.gruplar, (g) => g.agirlik ?? 0);
  const eksik = [...n.gruplar.flatMap((g) => (g.disarida || (g.agirliksiz && g.obsTam) ? [] : g.agirlik == null ? [`${g.ad || "Adsız"} ağırlığı`] : g.agirliksiz ? [`${g.ad || "Adsız"} grubunda ötekilerin ağırlığı`] : g.adet == null ? [`${g.ad || "Adsız"} adedi`] : g.paysiz ? [`${g.ad || "Adsız"} payları`] : g.bozuk ? [`${g.ad || "Adsız"} dağılımı`] : [])), ...n.gruplar.flatMap((g) => g.ogeler.filter((o) => o.secilmedi).map((o) => `${o.kisa} notu`)), ...(Math.abs(yazilan - 100) > 0.05 ? [`ağırlıkların toplamı %${puanYaz(yazilan)}, 100 olmalı`] : [])];
  const acik = hazir.filter((g) => g.acik > 0 && g.agirlik > 0), bilinmeyen = acik.filter((g) => k.tahmin?.[g.key] == null);
  return { ...n, k, W, kazanilan, kayip: Math.max(0, W - tavan), kalan: tavan - kazanilan, eksik, acik, bilinmeyen, olasi: (x) => topla(hazir, (g) => g.toplam(k.tahmin?.[g.key] == null ? x : k.tahmin[g.key] / 100)) };
}
// Hedefe yetecek en düşük not, 100 üzerinden tam sayı. null: hepsi 100 olsa da yetmiyor.
function gerekenNot(c, hedef) { for (let x = 0; x <= 100; x++) if (c.olasi(x / 100) >= hedef - 1e-9) return x; return null; }
function hedefSozu(c) {
  const { hedef } = c.k, tahminli = c.acik.length > c.bilinmeyen.length, son = c.olasi(0);
  if (!c.bilinmeyen.length) {
    const fark = hedef == null ? "" : son >= hedef - 1e-9 ? ", hedefin tutuyor" : `, hedefe ${puanYaz(hedef - son)} puan eksik`;
    return h`${tahminli ? "Beklediklerinle dönem sonu" : "Dönem toplamın"} <strong>${puanYaz(son)}</strong>${fark}.`;
  }
  if (hedef == null) return h`En fazla <strong>${puanYaz(c.olasi(1))}</strong> olabilir.`;
  const x = gerekenNot(c, hedef), adlar = c.bilinmeyen.map((g) => g.ad || "Adsız").join(", "), tek = c.bilinmeyen.length === 1 && c.bilinmeyen[0].acik === 1;
  if (x === 0) return h`<strong>Hedefe şimdiden ulaştın</strong>${tahminli && ", beklediklerinle"}.`;
  if (x == null) return h`<strong class="kirmizi">Bu hedef artık tutmuyor.</strong> En fazla ${puanYaz(c.olasi(1))}.`;
  return h`${tek ? adlar : "Kalanlarda ortalama"}: en az <strong>${x}</strong>`;
}
const SECILMEDI = "Önce seç", secilmedi = (g) => g.uyusmazlar.some((u) => !u.secim), HESAPSIZ = "Hesap için önce uyuşmayanı seç.";
const notNo = (o) => (o.secilmedi ? "seçim bekliyor" : o.puan == null ? "Girilmedi" : `${sayi(o.puan)} / ${sayi(o.tam)}`);
const varsayildi = (o) => o.varsayim && o.puan != null, VARSAYIM = "100 üzerinden mi?";
// d: okurken düğme, tam puanın kutusunu açar. Düzenlerken satırın kendisi düğme.
const tamSor = (o, g, d) => varsayildi(o) && (d ? h`<button type="button" class="etiket eksik" id="varsayim-${d.id}-o${o.no}" data-eylem="not-tam" data-ders="${d.id}" data-g="${g.key}" data-o="${o.key}" aria-label="${o.kisa}: ${VARSAYIM} Düzelt">${VARSAYIM}</button>` : h`<span class="etiket eksik">${VARSAYIM}</span>`);
const grupAlt = (g) => (g.uyusmaz && !g.uyusmaz.secim ? "Ağırlık seçilmedi" : g.disarida ? "OBS’deki ağırlıklara girmiyor, hesaba katılmadı" : g.agirlik == null ? "Ağırlık girilmedi" : g.agirliksiz ? `%${sayi(g.agirlik)}, yalnızca OBS’deki satırın ağırlığı, ötekiler ${kucuk(AGIRLIKSIZ(g))}` : g.adet == null ? `%${sayi(g.agirlik)}, kaç tane olduğu girilmedi` : `%${sayi(g.agirlik)}, ${g.sinav ? (g.notlu ? notNo(g.ogeler[0]) : "notlanmadı") : g.n > 1 ? `notlanan ${g.notlu}/${g.n}` : g.notlu ? "notlandı" : "notlanmadı"}${g.enIyi ? `, en iyi ${g.enIyi} sayılıyor` : ""}${g.adetTahmin ? ", adet tahmini" : ""}${g.paysiz ? ", payların bir kısmı girilmedi" : ""}`);
const AGIRLIKSIZ = (g) => (g.obsTam ? "Hesaba girmiyor" : "Ağırlık yok"); // OBS'deki ağırlıklar 100 ediyorsa ötekilere yer kalmıyor
const pay = (al, deger) => h`<strong>${puanYaz(al)}</strong> / ${puanYaz(deger)}<span class="gizli"> puan</span>`;
const grupPuan = (g) => (secilmedi(g) ? SECILMEDI : g.hazir && g.notlu ? pay(g.toplam(0), g.notlanan) : !g.hazir ? "" : `${puanYaz(g.agirlik)} puan bekliyor`);
const ogePuan = (g, o) => (o.secilmedi ? SECILMEDI : g.agirliksiz && o !== g.sabit ? AGIRLIKSIZ(g) : o.oran == null ? (g.hazir ? `${puanYaz(o.deger)} puan bekliyor` : "Bekliyor") : o.sayilmaz ? "Sayılmıyor" : g.hazir ? pay(o.oran * o.deger, o.deger) : "");
const grupEtiket = (g, d) => h`${g.uyusmaz && !g.uyusmaz.secim ? "" : g.disarida ? h`<span class="etiket">Hesaba girmiyor</span>` : g.agirlik == null ? h`<span class="etiket eksik">Ağırlık yok</span>` : h`<span class="etiket">%${sayi(g.agirlik)}</span>`}${g.agirliksiz ? !g.obsTam && h`<span class="etiket eksik">Ağırlık eksik</span>` : g.adet == null ? g.agirlik != null && h`<span class="etiket eksik">Adet yok</span>` : g.sinav ? g.notlu > 0 && h`<small>${notNo(g.ogeler[0])}</small>${tamSor(g.ogeler[0], g, d)}` : g.paysiz ? h`<span class="etiket eksik">Pay eksik</span>` : g.adetTahmin ? g.agirlik != null && h`<span class="etiket eksik">${g.n} tane mi?</span>` : g.n > 1 && h`<small><span class="gizli">notlanan </span>${g.notlu}/${g.n}</small>`}`;
const obsAgirligi = (o) => o.sabit != null && h`<small>OBS’de %${sayi(o.sabit)}</small>`;
const OK = svg('<path d="m9.500 6 6 6-6 6"/>');
function toplamSozu(c, duzen) {
  const n = topla(c.gruplar, (g) => g.agirlik ?? 0), fark = n - 100;
  if (Math.abs(fark) > 0.05) return h`<span>Ağırlıklar %${puanYaz(n)}</span><strong class="${fark > 0 ? "kirmizi" : ""}">${puanYaz(Math.abs(fark))} ${fark > 0 ? "fazla" : "eksik"}</strong>`;
  return c.eksik.length ? h`<span>Eksik: ${c.eksik.join(", ")}</span>` : duzen && h`<span>Ağırlıklar %100</span><strong>Tamam</strong>`;
}

const notUyusmaz = (d, g) => g.uyusmazlar.map((u) => uyusmazKutusu(u, h`data-eylem="not-sec" data-ders="${d.id}" data-u="${u.key}"`));
// data-cikti: yazarken yalnızca bu parçalar yenilenir, yazılan alan yerinde kalır.
const notGosterilen = new Set(); // telefonda açılmış dersler. Geniş ekranda hepsi açık, düğmesi görünmez (arayuz.css)
function dersNotlari(d, ad) { // ad: dersin kendi sayfasında başlık dersin adını yinelemesin
  const c = notHesabi(d.id), { obs, gruplar, k } = c, duzen = notAcik === d.id, katlanir = !ad && !duzen && gruplar.length > 0, kapali = katlanir && !notGosterilen.has(d.id);
  const satirlar = [c.ham.length > 0 && ["OBS notu, hesaba katılmadı", c.ham.join(", ")], obs?.ort != null && ["OBS ortalaması", sayi(obs.ort, 2)], obs?.harf && ["Harf notu", obs.harf]].filter(Boolean);
  return h`<section class="kart notu${kapali ? " kapali" : ""}" data-ders="${d.id}" data-not-kart="${d.id}"><header>${!ad && rozet(d.id)}<h2>${ad ?? d.kisa}</h2><span data-cikti="geri">${notGeri?.id === d.id && h`<button type="button" class="yazi" id="not-geri" data-eylem="not-geri">Geri al</button>`}</span><button type="button" class="yazi" id="not-ac-${d.id}" data-eylem="not-duzenle" data-ders="${d.id}" aria-expanded="${String(duzen)}" aria-label="${d.kisa}: ${duzen ? "düzenlemeyi bitir" : "ağırlıkları ve notları düzenle"}">${duzen ? "Tamam" : "Düzenle"}</button>${katlanir && h`<button type="button" class="not-ac-kapa" id="not-goster-${d.id}" data-eylem="not-goster" data-id="${d.id}" aria-expanded="${String(!kapali)}" aria-label="${d.kisa}: notlar">${OK}</button>`}</header>
    <div data-cikti="ozet">${gruplar.some(secilmedi) ? h`<p class="kirmizi"><strong>${HESAPSIZ}</strong></p>` : c.W > 0 && h`<p class="toplam-puan"><strong>${puanYaz(c.kazanilan)}</strong> puan</p><span class="cubuk paylar" aria-hidden="true"><i style="width:${Math.min(100, c.kazanilan)}%"></i><i class="kayip" style="width:${Math.min(100, c.kayip)}%"></i></span><p class="soluk">${puanYaz(c.kayip)} kayıp, ${puanYaz(c.kalan)} bekliyor</p>`}</div>
    ${gruplar.length ? h`<ul class="gruplar">${gruplar.map((g, i) => (duzen ? grupDuzenle(d, g, i, gruplar) : h`<li><div class="grup-bas"><strong>${g.ad || "Adsız"}</strong>${grupEtiket(g, d)}<span class="puan">${grupPuan(g)}</span></div>${notUyusmaz(d, g)}
      ${!g.sinav && g.ogeler.length > 0 && !(g.n === 1 && g.ogeler[0].yer && g.ogeler[0].puan == null) && h`<ul>${g.ogeler.map((o) => h`<li><span>${o.kisa}</span>${obsAgirligi(o)}${g.farkli && g.hazir && h`<small class="yuzde">%${puanYaz((100 * o.deger) / (g.agirlik || 1))}</small>`}${o.puan != null && h`<small>${notNo(o)}</small>${tamSor(o, g, d)}`}<span class="puan">${ogePuan(g, o)}</span></li>`)}</ul>`}</li>`))}</ul>` : !duzen && bos(["ieulearn", "obs"], "Not girilmemiş.")}
    ${satirlar.length > 0 && h`<dl class="bilgi">${satirlar.map(([a, b]) => h`<div><dt>${a}</dt><dd>${b}</dd></div>`)}</dl>`}
    <p class="agirlik-toplam" data-cikti="eksik">${gruplar.length > 0 && !gruplar.some(secilmedi) && toplamSozu(c, duzen)}</p>
    ${duzen ? h`<div class="not-ekle">${Object.entries(GRUP_TURU).map(([key, [cogul, tek]], x) => key !== "t:Diğer" && !gruplar.some((g) => g.key === key || g.ad === cogul) && !k.gizli?.[`s:${cogul}`] && h`<button type="button" id="grup-ekle-${x}" data-eylem="not-grup-ekle" data-ders="${d.id}" data-g="${key}">+ ${tek}</button>`)}${Object.keys(k.gizli ?? {}).filter((key) => /^[sta]:/.test(key) && (!GRUP_TURU[key] || key === "t:Diğer")).map((key, x) => h`<button type="button" id="grup-geri-${x}" data-eylem="not-grup-ekle" data-ders="${d.id}" data-g="${key}">+ ${GRUP_TURU[key]?.[0] ?? key.slice(2)}</button>`)}<button type="button" id="grup-ekle-yeni" data-eylem="not-grup-ekle" data-ders="${d.id}">+ Başka</button>${Object.keys(k).length > 0 && h`<button type="button" class="yazi" id="not-sifirla" data-eylem="not-sifirla" data-ders="${d.id}" aria-label="${d.kisa}: yazdıklarımın hepsini sil">Sıfırla</button>`}</div>` : gruplar.length > 0 && !c.eksik.length && hedefKutusu(d, c)}</section>`;
}
// Hedefin harf karşılığı, yönetmelik m. 21. Yuvarlanmaz: 84,9 BB'dir. Tıp ve lisansüstü yönetmeliğin dışında, S/U ile biten derste harf yok.
const HARF_SINIRI = [[90, "AA"], [85, "BA"], [80, "BB"], [75, "CB"], [70, "CC"], [65, "DC"], [60, "DD"], [50, "FD"], [0, "FF"]];
const puanHarfi = (n) => HARF_SINIRI.find(([alt]) => n >= alt)[1];
function hedefHarfi(d, c) {
  const { hedef } = c.k; if (hedef == null || !c.acik.length || !kural() || MUFREDAT.find((x) => x.kod === d.kod)?.notsuz) return "";
  const harf = puanHarfi(hedef), kalir = !gecer(harf);
  return h`<p class="hedef-harf"><strong class="${kalir ? "kirmizi" : ""}">${harf}</strong> <span>${kalir ? "dersten kalırsın" : `katsayı ${sayi(KATSAYI[harf], 1)}`}</span></p>${gerekenNot(c, hedef) != null && h`<p class="soluk">Çan uygulanmazsa bu notu alırsın.</p>`}`;
}
function hedefKutusu(d, c) {
  const alan = (id, ad, veri, deger, etiket) => h`<label><span>${ad}</span><input type="number" min="0" max="100" step="any" inputmode="decimal" id="${id}" ${veri} data-ders="${d.id}" value="${deger ?? ""}" aria-label="${d.kisa}: ${etiket}"></label>`;
  return h`<div class="hedef">${c.acik.length > 0 && alan(`hedef-${d.id}`, "Hedef", h`data-nt="hedef"`, c.k.hedef, "hedeflediğin dönem toplamı, 100 üzerinden")}
    <div data-cikti="harf" aria-live="polite">${hedefHarfi(d, c)}</div>
    <p data-cikti="hedef" aria-live="polite">${hedefSozu(c)}</p>
    ${c.acik.length > 0 && h`<details data-tahmin="${d.id}" ${tahminAcik.has(d.id) && h`open`}><summary>Beklediğin notlar</summary>${c.acik.map((g) => alan(`tahmin-${d.id}-${c.gruplar.indexOf(g)}`, `${g.ad || "Adsız"}${g.acik > 1 ? `, kalan ${g.acik}` : ""}`, h`data-nt="tahmin" data-g="${g.key}" placeholder="/ 100"`, c.k.tahmin?.[g.key], `${g.ad} için beklediğin not, 100 üzerinden`))}</details>`}</div>`;
}
// Düzenlerken aynı satırlar düğme olur, bir seferde tek grup ve içinde tek not açılır.
function grupDuzenle(d, g, i, gruplar) {
  const id = `${d.id}-${i}`, ad = g.ad || "Adsız", ozel = /^g\d+$/.test(g.key), acik = notGrup === g.key, veri = h`data-ders="${d.id}" data-g="${g.key}"`;
  const satir = (etiket, icerik, ek) => h`<div class="ayar-satiri" ${ek}><span>${etiket}</span><span>${icerik}</span></div>`;
  const notAlani = (o) => { const oid = `${d.id}-o${o.no}`, x = h`${veri} data-o="${o.key}"`; return satir("Not", h`<input type="number" min="0" max="1000" step="any" inputmode="decimal" id="puan-${oid}" data-nt="puan" ${x} value="${o.puan ?? ""}" aria-label="${o.kisa}: aldığın not"> / <input type="number" min="0.01" max="1000" step="any" inputmode="decimal" id="tam-${oid}" data-nt="tam" ${x} value="${o.tam ?? 100}" aria-label="${o.kisa}: en yüksek not">`); };
  const oge = (o) => {
    const oid = `${d.id}-o${o.no}`, x = h`${veri} data-o="${o.key}"`, ac = notOge === o.key;
    return h`<li class="${ac ? "acik" : ""}${g.farkli ? " farkli" : ""}"><button type="button" class="oge-bas" id="oge-${oid}" data-eylem="not-oge" ${x} aria-expanded="${String(ac)}"><span data-cikti="oad-${o.no}">${o.kisa}</span>${obsAgirligi(o)}<span class="etiketler" data-cikti="onot-${o.no}">${o.puan != null && !g.farkli && h`<small>${notNo(o)}</small>`}${tamSor(o)}</span><span class="puan" data-cikti="oge-${o.no}">${ogePuan(g, o)}</span>${OK}</button>${g.farkli && !o.obs && h`<label class="pay"><input type="number" min="0" max="100" step="any" inputmode="decimal" id="yuzde-${oid}" data-nt="yuzde" ${x} value="${o.yuzde ?? ""}" aria-label="${o.kisa}: ${ad} içindeki payı, yüzde"> %</label>`}
      ${ac && h`<div class="ayarlar-ic">${o.ek ? satir("Adı", h`<input class="ad" id="ead-${oid}" data-nt="ead" ${x} maxlength="60" value="${o.ad}" aria-label="Notun adı">`) : o.kisa !== o.ad && h`<p class="soluk">${o.ad}</p>`}${o.yer && !g.key.startsWith("t:") && satir("Adı", h`<input class="ad" id="yad-${oid}" data-nt="yad" ${x} maxlength="60" value="${notKaydi(d.id).adlar?.[o.key] ?? ""}" placeholder="${o.ad}" aria-label="${o.kisa}: adı">`)}${(o.ek || o.bekliyor || o.tamsiz || o.learn?.tamsiz) && notAlani(o)}
        ${!o.yer && !o.obs && satir("Grubu", h`<select id="yer-${oid}" data-nt="yer" ${x} aria-label="${o.kisa}: grubu">${gruplar.map((y) => !y.sinav && h`<option value="${y.key}" ${y === g && h`selected`}>${y.ad || "Adsız"}</option>`)}</select>`)}
        ${h`<button type="button" class="yazi sil" id="not-sil-${oid}" data-eylem="not-sil" ${x} aria-label="${o.kisa}: notu sil">Notu sil</button>`}</div>`}</li>`;
  };
  return h`<li${acik && h` class="acik"`}><button type="button" class="grup-bas" id="grup-${id}" data-eylem="not-grup" ${veri} aria-expanded="${String(acik)}"><strong data-cikti="gad-${i}">${ad}</strong><span class="etiketler" data-cikti="etiket-${i}">${grupEtiket(g)}</span><span class="puan" data-cikti="grup-${i}">${grupPuan(g)}</span>${OK}</button>${!acik && notUyusmaz(d, g)}
    ${acik && h`<div class="ayarlar-ic">${ozel && satir("Adı", h`<input class="ad" id="ad-${id}" data-nt="ad" ${veri} maxlength="40" value="${g.ad}" aria-label="Grubun adı">`)}
      ${satir("Ağırlık", h`${g.kaynak !== undefined && h`<small class="soluk" data-cikti="kaynak">${[g.kaynak != null && g.agirlik !== g.kaynak && `OBS’de %${sayi(g.kaynak)}`, g.learnAgirlik != null && `IEULearn’de %${sayi(g.learnAgirlik)}`].filter(Boolean).join(", ")}</small>`} <input type="number" inputmode="decimal" min="0" max="100" step="any" id="agirlik-${id}" data-nt="agirlik" ${veri} value="${(g.kaynak !== undefined ? g.kendiAgirlik : g.agirlik) ?? ""}" ${(g.learnAgirlik ?? g.kaynak) != null && h`placeholder="${sayi(g.sinav ? g.kaynak ?? g.learnAgirlik : g.learnAgirlik ?? g.kaynak)}"`} aria-label="${ad}: ağırlığı, yüzde"> %`)}
      ${!g.sinav && h`${satir("Kaç tane", h`<input type="number" inputmode="numeric" min="1" max="50" step="1" id="adet-${id}" data-nt="adet" ${veri} value="${g.adetTahmin ? "" : g.adet ?? ""}" placeholder="${g.adetTahmin ? g.adet : ""}" aria-label="${ad}: dönem boyunca kaç tane olacak">`)}
      ${satir("Dağılım", h`<select id="farkli-${id}" data-nt="farkli" ${veri} aria-label="${ad}: notlar eşit mi sayılıyor"><option value="">Eşit</option><option value="1" ${g.farkli && h`selected`}>Özel</option></select>`, h`data-gizle="dagilim" ${(!(g.adet > 1) || g.agirliksiz) && h`hidden`}`)}
      ${satir("Sayılan", h`<select id="enIyi-${id}" data-nt="enIyi" data-cikti="sayilan" ${veri} aria-label="${ad}: kaçı sayılıyor"><option value="">Hepsi</option>${Array.from({ length: Math.max(0, g.n - (g.sabit ? 2 : 1)) }, (_, x) => g.n - 1 - x).map((x) => h`<option value="${x}" ${x === g.enIyi && h`selected`}>En iyi ${x}</option>`)}</select>`, h`data-gizle="sayilan" ${(!(g.adet > 1) || g.farkli || g.agirliksiz || (g.sabit && g.n < 3)) && h`hidden`}`)}`}
      ${g.sinav && (g.ogeler[0].bekliyor || g.ogeler[0].learn?.tamsiz) && notAlani(g.ogeler[0])}</div><div data-cikti="uyusmaz-${i}">${notUyusmaz(d, g)}</div>
    <p class="not-uyari" data-cikti="uyari">${g.paysiz ? `Her satırın payını yaz, ${g.paysiz} eksik.` : g.bozuk ? `Paylar %${puanYaz((100 * g.elleTop) / (g.agirlik || 1))}, 100 olmalı.` : g.adet != null && g.ogeler.length > g.adet && !g.sinav ? `Listede ${g.ogeler.length} not var, hepsi sayılıyor.` : ""}</p>
    ${!g.sinav && h`<div data-cikti="liste">${g.ogeler.length > 0 && h`<ul>${g.ogeler.map(oge)}</ul>`}</div>`}<div class="not-ekle">${g.silinen?.map((o, x) => h`<button type="button" id="oge-geri-${id}-${x}" data-eylem="not-geri-koy" ${veri} data-o="${o.key}" aria-label="${o.ad}: geri koy">+ ${o.ad}</button>`)}<button type="button" class="yazi sil" id="grup-sil-${id}" data-eylem="not-grup-sil" ${veri} aria-label="${ad}: ${g.sinav ? "sınavı" : "grubu"} sil">${g.sinav ? "Sınavı sil" : "Grubu sil"}</button></div>`}</li>`;
}
function notTazele(id) {
  const eski = kok.querySelector(`[data-not-kart="${id}"]`), yeni = document.createElement("template"); yeni.innerHTML = dersNotlari(dersBul(id)).s;
  for (const e of eski.querySelectorAll("[data-cikti]")) if (!e.contains(document.activeElement)) e.innerHTML = yeni.content.querySelector(`[data-cikti="${e.dataset.cikti}"]`)?.innerHTML ?? "";
  for (const e of eski.querySelectorAll("[data-gizle]")) e.hidden = yeni.content.querySelector(`[data-gizle="${e.dataset.gizle}"]`).hidden;
}
const koy = (o, alan, v) => { if (v == null) delete o[alan]; else o[alan] = v; };
// Alanın izin verdiği aralık. Boş alan null.
const alanDegeri = (e) => (e.tagName === "SELECT" ? +e.value || null : e.type !== "number" ? e.value : e.value === "" ? null : Math.min(+e.max, Math.max(+e.min, e.step === "1" ? Math.round(+e.value) : +e.value)));
const NOT_ALANI = {
  hedef: (k, v) => koy(k, "hedef", v), tahmin: (k, v, { g }) => koy((k.tahmin ??= {}), g, v), yuzde: (k, v, { o }) => koy((k.yuzde ??= {}), o, v), yad: (k, v, { o }) => koy((k.adlar ??= {}), o, v || null),
  ead: (k, v, { o }) => { k.ek.find((x) => x.id === o).ad = v; },
  ...Object.fromEntries(["ad", "agirlik", "adet", "enIyi", "farkli"].map((alan) => [alan, (k, v, { g }) => koy(((k.grup ??= {})[g] ??= {}), alan, v)])),
  // Okulun notu girilmemişse öğrencinin yazdığı kullanılır. Okulunki farklı gelirse uyuşmazlık sorulur.
  ...Object.fromEntries(["puan", "tam"].map((alan) => [alan, (k, v, { o }) => { const x = k.ek?.find((y) => y.id === o); if (x) x[alan] = v; else koy(((k.kendi ??= {})[o] ??= {}), alan, v); }])),
};
document.addEventListener("input", ({ target: e }) => {
  const { nt, ders } = e.dataset;
  if (!nt || nt === "yer" || e.validity.badInput) return;
  notYaz(ders, (k) => { NOT_ALANI[nt](k, alanDegeri(e) ?? (nt === "tam" && e.dataset.o.startsWith("b:") ? 100 : null), e.dataset); if (nt === "puan" && e.value !== "") NOT_ALANI.tam(k, alanDegeri(document.getElementById(e.id.replace("puan-", "tam-"))), e.dataset); }); notTazele(ders); // not, yanında görünen tam puanla saklanır
});
document.addEventListener("change", ({ target: e }) => {
  const { nt, ders, o } = e.dataset;
  if (nt && nt !== "yer" && e.type === "number" && !e.validity.badInput) e.value = alanDegeri(e) ?? (nt === "tam" ? notGruplari(ders).gruplar.flatMap((g) => g.ogeler).find((x) => x.key === o).tam ?? 100 : ""); // 150 yazıldıysa saklanan 100'ü, tam puan silindiyse sayılanı göster
  if (nt !== "yer") return;
  notYaz(ders, (k) => { const x = k.ek?.find((y) => y.id === o); if (x) x.grup = e.value; else (k.yer ??= {})[o] = e.value; (k.grup ??= {})[e.value] ??= {}; delete k.yuzde?.[o]; }); notGrup = e.value;
  const no = notGruplari(ders).gruplar.flatMap((g) => g.ogeler).find((x) => x.key === o).no; odakIste = `yer-${ders}-o${no}`; ciz();
});
document.addEventListener("focusin", ({ target: e }) => { if (e.dataset.nt === "tam") e.select(); }); // hazır gelen 100, yazınca değişsin
document.addEventListener("toggle", ({ target: e }) => { const id = e.dataset?.tahmin; if (id) tahminAcik[e.open ? "add" : "delete"](id); }, true);
const siradakiNo = (l) => 1 + Math.max(0, ...l.map((x) => +x.slice(1)));
// Okuldan gelen silinmez, gizlenir: yazılanlar kalır, "+" düğmesiyle geri gelir. Öğrencinin kendi grubu gerçekten silinir.
function grupSil(k, g, okuldan) {
  if (okuldan || /^[st]:/.test(g)) { (k.gizli ??= {})[g] = 1; if (g.startsWith("s:")) delete k.grup?.[`a:${g.slice(2)}`]; return; }
  delete k.grup?.[g]; delete k.tahmin?.[g];
  for (const alan of [k.kendi, k.yuzde, k.adlar, k.gizli]) for (const x in alan) if (x.startsWith(`b:${g}:`)) delete alan[x];
  for (const o in k.yer) if (k.yer[o] === g) { delete k.yer[o]; delete k.yuzde?.[o]; }
  for (const x of k.ek ?? []) if (x.grup === g) delete k.yuzde?.[x.id];
  k.ek = (k.ek ?? []).filter((x) => x.grup !== g);
}
const okulNotuVar = (id, g) => (AGIRLIK_LEARN[id] ?? []).some((x) => [notGrubu(x.ad), `a:${x.ad}`].includes(g)) || NOTLAR_LEARN.some((n) => n.ders === id && (notKaydi(id).yer?.[`l:${n.id}`] ?? n.grup) === g);
const geriAlinir = (id, f) => { const eski = structuredClone(notKaydi(id)); notYaz(id, f); notGeri = { id, eski }; odakIste = "not-geri"; ciz(); };
Object.assign(EYLEMLER, {
  // Açılınca ilk eksik grup açık gelir.
  "not-goster"({ id }) { if (!notGosterilen.delete(id)) notGosterilen.add(id); ciz(); },
  "not-duzenle"({ ders }) { notGosterilen.add(ders); notAcik = notAcik === ders ? null : ders; notGeri = notOge = null; notGrup = notAcik && (notGruplari(ders).gruplar.find((g) => !g.hazir || (g.agirliksiz && !g.obsTam))?.key ?? null); ciz(); },
  "not-grup"({ g }) { notGrup = notGrup === g ? null : g; notOge = null; ciz(); },
  "not-oge"({ o }, dugme) { notOge = notOge === o ? null : o; if (notOge) odakIste = dugme.id.replace("oge-", dugme.querySelector(".etiket.eksik") ? "tam-" : "puan-"); ciz(); },
  "not-tam"({ ders, g, o }, dugme) { notAcik = ders; notGeri = null; notGrup = g; notOge = o; notGosterilen.add(ders); odakIste = dugme.id.replace("varsayim-", "tam-"); ciz(); },
  "not-grup-ekle"({ ders, g }) {
    let key = g; notYaz(ders, (k) => { if (k.gizli?.[g]) { const y = k.grup?.[k.gizli[g]]; if (y?.adet != null) y.adet++; delete k.gizli[g]; return; } k.grup ??= {}; key ??= `g${siradakiNo(Object.keys(k.grup).filter((x) => /^g\d+$/.test(x)))}`; k.grup[key] = g?.startsWith("t:") ? {} : g ? { adet: 1 } : { ad: "", adet: 1 }; }); notGrup = key; notOge = null;
    odakIste = `${g ? "agirlik" : "ad"}-${ders}-${notGruplari(ders).gruplar.findIndex((x) => x.key === key)}`; ciz();
  },
  "not-grup-sil"({ ders, g }) { const okuldan = okulNotuVar(ders, g); geriAlinir(ders, (k) => grupSil(k, g, okuldan)); },
  // Tek satırı kalan grupta satırı silmek grubu siler.
  "not-sil"({ ders, g, o }) {
    const { n } = notGruplari(ders).gruplar.find((x) => x.key === g), okuldan = okulNotuVar(ders, g);
    geriAlinir(ders, (k) => {
      if (n < 2) return grupSil(k, g, okuldan);
      if (k.ek?.some((x) => x.id === o)) { k.ek = k.ek.filter((x) => x.id !== o); delete k.yuzde?.[o]; } else (k.gizli ??= {})[o] = o.startsWith("s:") ? g : 1; // OBS satırı geri konunca hangi grubun adedi artacak
      ((k.grup ??= {})[g] ??= {}).adet = n - 1;
    });
  },
  "not-geri-koy"({ ders, g, o }) { notYaz(ders, (k) => { delete k.gizli[o]; if (k.grup?.[g]?.adet != null) k.grup[g].adet++; }); odakIste = `oge-${ders}-o${notGruplari(ders).gruplar.flatMap((x) => x.ogeler).find((x) => x.key === o)?.no}`; ciz(); },
  "not-sifirla"({ ders }) { geriAlinir(ders, (k) => { for (const x of Object.keys(k)) delete k[x]; }); },
  "not-sec"({ ders, u, sec }) { const x = notGruplari(ders).gruplar.flatMap((g) => g.uyusmazlar).find((y) => y.key === u); notYaz(ders, (k) => { k.secim ??= {}; if (sec) k.secim[u] = { sec, imza: x.imza }; else delete k.secim[u]; }); uyusmazOdak(x, sec); ciz(); },
  "not-geri"() { const { id, eski } = notGeri; notYaz(id, (k) => { for (const x of Object.keys(k)) delete k[x]; Object.assign(k, eski); }); odakIste = `not-ac-${id}`; ciz(); },
});
const varsayimMetni = (o) => (varsayildi(o) ? " | kaç üzerinden olduğu yazmıyor, 100 sayıldı" : "");
// Düz metne: hesaplanan puanlar. Resmî not değil, ağırlıkların bir kısmını öğrenci yazıyor.
const puanMetni = (ders) => dersler().filter((d) => !ders || d.id === ders).flatMap((d) => {
  const c = notHesabi(d.id); if (!c.gruplar.length) return [];
  return [`- ${d.kod} ${d.ad} | Orb hesabı (resmî not değil) | ${c.gruplar.some(secilmedi) ? "hesaplanmadı, önce uyuşmayan değer seçilmeli" : `kazanılan ${puanYaz(c.kazanilan)} | kaybedilen ${puanYaz(c.kayip)} | notlanmayan ${puanYaz(c.kalan)}`}${c.eksik.length ? ` | eksik: ${c.eksik.join(", ")}` : `${c.k.hedef != null ? ` | hedef ${puanYaz(c.k.hedef)}` : ""} | ${hedefSozu(c).s.replace(/<[^>]+>/g, "")}`}`,
    ...c.gruplar.flatMap((g) => [`  - ${g.ad || "Adsız"} | ${grupAlt(g)}${g.sinav ? varsayimMetni(g.ogeler[0]) : ""}${g.hazir && g.notlu && !secilmedi(g) ? ` | ${puanYaz(g.toplam(0))} / ${puanYaz(g.notlanan)} puan` : ""}${c.k.tahmin?.[g.key] != null && g.acik ? ` | kendi tahmini ${sayi(c.k.tahmin[g.key])}` : ""}`,
      ...g.uyusmazlar.map((u) => `    - UYUŞMAZLIK | ${u.ad} | ${u.secenekler.map(([x, v]) => `${x === "kendi" ? "öğrencinin yazdığı" : SISTEMLER[x].de} ${v}`).join(" | ")} | ${u.secim ? `öğrenci ${u.secim === "kendi" ? "kendininkini" : `${SISTEMLER[u.secim].de}kini`} seçti` : "hangisinin geçerli olduğu seçilmedi"}`),
      ...(g.sinav ? [] : g.ogeler.map((o) => `    - ${o.ad || "Adsız"} | ${notNo(o)}${varsayimMetni(o)}${o.ek || (o.bekliyor && o.puan != null) ? " | kendi yazdığı" : ""}${o.sabit != null ? ` | OBS’de ağırlığı %${sayi(o.sabit)}` : ""}${g.agirliksiz && o !== g.sabit ? ` | ${kucuk(AGIRLIKSIZ(g))}` : o.sayilmaz ? " | sayılmıyor" : g.hazir && o.oran != null ? ` | ${puanYaz(o.oran * o.deger)} / ${puanYaz(o.deger)} puan` : ""}`))])];
});

// Transkript alınan notlar, Müfredat kalan dersler ve senaryo. Kurallar: Ön Lisans ve Lisans Eğitim-Öğretim Yönetmeliği (5.6.2026, 33271), m. 17, 21, 23, 27 ve 30
// ve Çift Anadal Programı Yönergesi, m. 5 ve 11. Ortalama AKTS ile ağırlıklanır, tekrarda son not geçer.
const KATSAYI = { AA: 4, BA: 3.5, BB: 3, CB: 2.5, CC: 2, DC: 1.5, DD: 1, FD: 0.5, FF: 0, NA: 0 };
const CAP_ORT = 2.72, yonetmelik = () => (2026 - DONEMLER[0].yil) * 2; // AKTS sınırlarının başladığı dönem, 2026–2027 Güz
// Sayılar programın süresine göre, süre de müfredattaki son yıl. Tıp Fakültesi (6 yıl) ve lisansüstü (500'lü dersler) yönetmeliğin dışında: onların hedefi ve sınırı yazılmaz.
const KURAL = { onLisans: { mezuniyet: 120, son: 80, cap: 60 }, lisans: { mezuniyet: 240, son: 200, cap: 75 } };
const kural = () => { const l = MUFREDAT.filter((d) => !d.yersiz), son = Math.max(...l.map((d) => d.sira)), no = l.filter((d) => !SECMELI_KOD.test(d.kod)).map((d) => +d.kod.match(/\d+/)?.[0]); return son > 7 || 2 * no.filter((n) => n >= 500).length > no.length ? null : son < 4 ? KURAL.onLisans : KURAL.lisans; };
const NOTSUZ_GECER = ["S", "EX", "PASS"], gecer = (harf) => NOTSUZ_GECER.includes(harf) || KATSAYI[harf] >= 1, sayilir = (a) => !!a.harf && a.harf !== "W"; // çekildiğin ders hiç alınmamış gibi, eski notun yerine geçmez
const yuvarla = (n) => (n == null ? null : Math.round(n * 100 + 1e-9) / 100);
const ortYaz = (n) => (n == null ? "Yok" : sayi(yuvarla(n), 2));
const programlar = () => (okuma.cap ? [0, 1] : [0]);
const kendiDersleri = () => MUFREDAT.filter((d) => !d.es && programlar().includes(d.program)); // ana daldan sayılanlar iki kez çıkmasın
const ILK_PLANLAR = [{ id: "p1", ad: "Senaryo 1", kalan: "", ders: {}, tekrar: {} }];
const planlar = () => durum.planlar ?? ILK_PLANLAR;
const plan = () => planlar().find((p) => p.id === durum.plan) ?? planlar()[0];
// Bir dersin bütün alınışları, sırayla. p yoksa yalnızca transkript.
function alinislar(kod, p) {
  const l = TRANSKRIPT.filter((x) => x.kod === kod).map((x, i, h) => ({ ...x, i, resmi: !!x.harf, tur: x.harf || i < h.length - 1 ? "eski" : "simdi" }));
  if (!p) return l;
  const d = MUFREDAT.find((x) => !x.es && x.kod === kod); if (!d) return l; // önkoşul müfredatta olmayan bir ders olabilir
  const y = p.ders[kod] ?? {}, sonDonem = DONEMLER.length - 1, harf = y.harf || (p.kalan && d.notsuz ? "S" : p.kalan) || null;
  if (!l.length) l.push({ kod, i: 0, donem: Math.min(y.donem > SIMDIKI_DONEM ? y.donem : d.plan, sonDonem), harf, tur: "plan" });
  else if (!l.at(-1).harf) l.at(-1).harf = harf;
  const t = tekrarPlani(p, kod); if (t) l.push({ kod, i: l.length, harf: t.harf, donem: Math.min(t.donem, sonDonem), tur: "tekrar" });
  return l;
}
const alinisAktsi = (d, a) => (d.es ? null : a.akts) ?? d.akts; // eski alınışın AKTS'si başka olabilir
const buradaMi = (pr) => (a) => (a.yalniz ?? pr) === pr, OTEKINDE = "yalnızca öteki transkriptte, bu ortalamaya girmiyor"; // bitmiş alınış bu programın transkriptinde yazıyor mu (kur.js)
const tekrarPlani = (p, kod) => (p?.tekrar[kod]?.donem > SIMDIKI_DONEM ? p.tekrar[kod] : null); // dönemi gelip geçen tahmin düşer
// t döneminin sonundaki ortalama ve kazanılan AKTS. yalniz: yalnızca o dönemin dersleri.
function hesap(program, p, t = DONEMLER.length, yalniz = false) {
  let puan = 0, agirlik = 0, akts = 0, kendi = 0, kredi = 0;
  for (const d of MUFREDAT) {
    if (d.program !== program) continue;
    const a = alinislar(d.es ?? d.kod, p).filter(buradaMi(program)).filter((x) => sayilir(x) && (yalniz ? x.donem === t && !x.disi : x.donem <= t)).at(-1);
    if (!a) continue; const n = alinisAktsi(d, a);
    if (a.harf in KATSAYI) { puan += KATSAYI[a.harf] * n; agirlik += n; }
    if (gecer(a.harf)) { akts += d.akts; kredi += d.kredi; if (!d.es) kendi += d.akts; }
  }
  return { puan, agirlik, ort: agirlik ? puan / agirlik : null, akts, kendi, kredi };
}
// Bir programın transkriptindeki satırlar. Ortak ders iki transkriptte de çıkar, notu ve dönemi ana daldakiyle aynıdır (ana).
const transkriptDersleri = (pr, t, p) => MUFREDAT.filter((d) => d.program === pr).flatMap((d) => { const ana = d.es ? MUFREDAT.find((x) => x.kod === d.es && !x.es) : d; return alinislar(ana.kod, p).filter((a) => a.donem === t).map((a) => ({ d, ana, a })); });
const donemDersleri = (t, p) => kendiDersleri().flatMap((d) => alinislar(d.kod, p).filter((a) => a.donem === t).map((a) => ({ d, a })));
const yuk = (t, p) => donemDersleri(t, p).reduce((n, { d, a }) => n + (a.disi ? 0 : alinisAktsi(d, a)), 0); // yaz okulunun sınırı ayrı
// Dönemde alınabilecek en fazla AKTS. Yaz dönemi yok: sınırını Senato belirliyor, metni bulunamadı.
// Ayar: "oto" kurala göre, "ort" çift ana dal yokmuş gibi ortalamaya göre, sayı ise her dönem o kadar.
const SINIR_AYARI = () => [["oto", !kural() ? "Sınır bilinmiyor" : okuma.cap ? "Kurala göre: çift ana dal, 48" : "Kurala göre: ortalamana bağlı"], ...(okuma.cap ? [["ort", "Çift ana dal olmasaydı: ortalamana bağlı"]] : []), ...[32, 38, 44, 48].map((n) => [`${n}`, `Her dönem ${n}`])];
const sinirAyari = () => SINIR_AYARI().find(([id]) => id === durum.aktsSinir)?.[0] ?? "oto";
function aktsSiniri(t, p) {
  if (t < yonetmelik()) return null;
  const ayar = sinirAyari();
  if (+ayar) return +ayar;
  if (!kural()) return null;
  if (okuma.cap && ayar === "oto") return 48;
  const ana = kendiDersleri().filter((d) => !d.program).map((d) => [d, alinislar(d.kod, p)]), alinan = ana.reduce((n, [d, l]) => n + (l.some((a) => a.donem < t) ? d.akts : 0), 0);
  if (alinan >= kural().son && ana.every(([, l]) => l.at(-1)?.donem <= t)) return 48;
  const ort = yuvarla(hesap(0, p, t - 1).ort);
  return ort >= 2.5 ? 44 : ort >= 2 ? 38 : 32;
}

// ---------- Önkoşullar ----------
// Çift ana dal dersinin önkoşulu ana dalda sayılan bir ders olabilir (MATH 101 yerine MATH 153).
const asilKod = (kod) => MUFREDAT.find((d) => d.kod === kod && !d.es)?.kod ?? MUFREDAT.find((d) => d.kod === kod)?.es ?? kod;
const onkosullar = (d) => (ONKOSUL[d.kod] ?? []).map(([kod, en]) => [asilKod(kod), en, kod]);
const yeter = (harf, en) => (en === "devam" ? harf !== "NA" : NOTSUZ_GECER.includes(harf) || KATSAYI[harf] >= KATSAYI[en]);
const onkosulYazi = (d) => ONKOSUL_METNI[d.kod] ?? (SECMELI_KOD.test(d.kod) ? "Seçeceğin derse bağlı" : null) ?? onkosullar(d).map(([, en, kod]) => (en === "FD" ? `${kod} (FD yeter)` : en === "devam" ? `${kod} (almış olmak yeter)` : kod)).join(", ");
// Senaryonun en iyi olasılığı: not yazılmamış ders AA ile geçilmiş sayılır. Buna rağmen tutmayan şart kesin tutmuyordur.
const enIyi = (p) => ({ ...p, kalan: p.kalan || "AA", tekrar: Object.fromEntries(Object.entries(p.tekrar).map(([kod, t]) => [kod, { ...t, harf: t.harf || "AA" }])) });
// Planlanan dersin, alınacağı dönemin başında kesin karşılanmamış olacak önkoşulları. Kaydı yapılmış derse karışılmaz, belirsiz olan yazılmaz.
const onkosulEksik = (d, a, p) => (a.tur !== "plan" ? [] : kosulParcalari(d, enIyi(p), a.donem).map(biriYeter).filter((k) => k.sonuc === "eksik").map((k) => buyuk(k.once ? `${k.soz.slice(5)} daha önce alınmalı` : k.soz)));
const eksikler = (p) => kendiDersleri().flatMap((d) => alinislar(d.kod, p).flatMap((a) => { const l = onkosulEksik(d, a, p); return l.length ? [{ d, a, l }] : []; }));

// ---------- Senaryo: geçmiş, bu dönem ve plan aynı tabloda ----------
let silinenPlan = null, senaryoAcik = false; // senaryo saklanmaz, Müfredat her zaman yalın açılır
const kimlik = (kod) => kod.replace(/\W/g, "-");
const kisaDonem = (t) => `${(t >> 1) + 1}. yıl ${kucuk(DONEMLER[t].mevsim)}`;
const notSec = (d, deger, alan, bosluk) => h`<select id="${alan}-${kimlik(d.kod)}" data-plan="${alan}" data-kod="${d.kod}" aria-label="${d.ad}: ${alan === "tnot" ? "tekrarda beklenen not" : "beklenen not"}"><option value="">${bosluk}</option>${(d.notsuz ? ["S"] : Object.keys(KATSAYI)).map((n) => h`<option ${n === deger && h`selected`}>${n}</option>`)}</select>`;
const donemSec = (d, deger, alan) => h`<select id="${alan}-${kimlik(d.kod)}" data-plan="${alan}" data-kod="${d.kod}" aria-label="${d.ad}: ${alan === "tdonem" ? "tekrar alınacak dönem" : "alınacak dönem"}">${DONEMLER.map((_, t) => t > SIMDIKI_DONEM && h`<option value="${t}" ${t === deger && h`selected`}>${kisaDonem(t)}</option>`)}</select>`;
const yukSozu = (n, sinir) => (sinir == null ? `${n} AKTS` : n > sinir ? h`<strong class="kirmizi">${n} AKTS, sınırı ${n - sinir} aşıyor</strong>` : `${n} / ${sinir} AKTS`);
// Notun ortalamadaki payı: (not - bugünkü ortalama) x AKTS / toplam AKTS; OBS'de notu olan derste ortalamanın yerine eski not.
// Toplam AKTS senaryonunki olunca etkilerin toplamı olası ortalama ile bugünkünün farkını verir. "mezun": müfredatın notla biten bütün dersleri.
const etkiTuru = () => (durum.etkiTuru === "mezun" ? "mezun" : "senaryo");
const mezunAgirligi = (pr) => MUFREDAT.reduce((n, d) => n + (d.program === pr && !d.notsuz && !d.yersiz ? d.akts : 0), 0);
function etki(d, a, p) {
  const bugun = hesap(d.program).ort;
  if (a.tur === "eski" || !(a.harf in KATSAYI) || bugun == null) return null;
  const eski = KATSAYI[alinislar(d.es ?? d.kod).filter(sayilir).at(-1)?.harf] ?? bugun;
  const n = ((KATSAYI[a.harf] - eski) * d.akts) / (etkiTuru() === "mezun" ? mezunAgirligi(d.program) : hesap(d.program, p).agirlik);
  return Math.sign(n) * yuvarla(Math.abs(n));
}
const etkiYaz = (n) => (n == null ? bosHucre : h`<span class="${n < 0 ? "kirmizi" : ""}">${n ? `${n < 0 ? "−" : "+"}${sayi(Math.abs(n), 2)}` : "0,00"}</span>`);
const bosHucre = h`<span class="cizgi-yok" aria-hidden="true">–</span><span class="gizli">Yok</span>`;
const hucre = (ad, icerik, sinif = "") => h`<td data-ad="${ad}" class="${sinif}">${icerik}</td>`;
// Alınışın kodu ve özel durumu: tekrar, yaz okulu, ortak ders, çekilme.
function alinisNotu({ d, ana, a }) {
  const resmi = TRANSKRIPT.filter((x) => x.kod === ana.kod), alindi = a.tur === "eski" || a.tur === "simdi", eskidi = alindi && a.i < resmi.length - 1, onceki = resmi.at(-2), sonResmi = resmi.at(-1), burada = buradaMi(d.program);
  return [a.baska?.kod ?? d.kod, a.harf === "W" && "dersten çekildin", { I: "notun eksik, harfe çevrilecek", P: "başarılı devam, ders sürüyor" }[a.gecici], a.disi, d.yersiz && "müfredattaki yeri OBS’de yazmıyor", d.okunamadi && "OBS’deki notu okunamadı", d.es && (d.es === d.kod ? "ana dalla ortak" : `ana dalda ${d.es}`), !burada(a) && OTEKINDE, eskidi && `${kisaDonem(sonResmi.donem)} döneminde ${a.baska ? `yerine ${ana.kod} alındı` : "tekrar"}`, a.tur === "tekrar" && "not yükseltme", alindi && resmi.length > 1 && !eskidi && (onceki.baska ? `${onceki.baska.kod} yerine` : "tekrar"), a.tur === "plan" && !d.es && a.donem !== d.sira && `müfredatta ${kisaDonem(d.sira)}`].filter(Boolean).join(", ");
}
const SUTUNLAR = ["Ders", "Önkoşul", "Not", "Katsayı", "AKTS", "Kredi", "Puan", "Ortalamaya etkisi", "Değiştir"];
function senaryoSatiri({ d, ana, a }, p, sorunlu) {
  const id = kimlik(ana.kod), t = tekrarPlani(p, ana.kod), resmi = TRANSKRIPT.filter((x) => x.kod === ana.kod), alindi = a.tur === "eski" || a.tur === "simdi";
  const eskidi = alindi && a.i < resmi.length - 1, tekrarlanir = alindi && !eskidi && !d.notsuz, y = p.ders[ana.kod] ?? {}, notlu = a.harf in KATSAYI;
  const l = alinislar(ana.kod, p), burada = buradaMi(d.program), gecerli = l.filter(burada).filter(sayilir).at(-1), gecersiz = !!a.harf && gecerli?.i !== a.i, tekrari = t && l.at(-1); // notu olan son alınış sayılır
  const eksik = onkosulEksik(d, a, p), bekleyen = sorunlu.filter((x) => onkosullar(x.d).some(([asil, , kod]) => asil === ana.kod && x.l.some((m) => m.startsWith(kod)))).map((x) => x.d.kod);
  return h`<tr class="${gecersiz ? "eskidi" : ""}"><th scope="row">${a.baska?.ad ?? d.ad}<small>${alinisNotu({ d, ana, a })}</small>${bekleyen.length > 0 && a.tur !== "tekrar" && h`<small class="kirmizi">${bekleyen.join(", ")} için önkoşul, sırası uymuyor</small>`}</th>
    ${hucre("Önkoşul", eksik.length ? h`<strong class="kirmizi">${eksik.join(". ")}</strong>` : onkosulYazi(d) || bosHucre, `onkosul${onkosulYazi(d) ? "" : " bos-hucre"}`)}
    ${hucre("Not", a.tur === "eski" ? (a.harf ?? a.gecici ? h`<strong>${a.harf ?? a.gecici}</strong>` : bosHucre) : a.tur === "tekrar" ? a.harf ? h`<strong>${a.harf}</strong>` : "Seçilmedi" : notSec(ana, y.harf, "not", !y.harf && a.harf ? `${a.harf}, toplu` : "Not seç"))}
    ${hucre("Katsayı", notlu ? sayi(KATSAYI[a.harf], 1) : bosHucre, `sayi${notlu ? "" : " bos-hucre"}`)}${hucre("AKTS", alinisAktsi(d, a) ?? bosHucre, "sayi")}${hucre("Kredi", (d.es ? null : a.kredi) ?? d.kredi ?? bosHucre, "sayi")}${hucre("Puan", notlu ? sayi(KATSAYI[a.harf] * alinisAktsi(d, a), 1) : bosHucre, `sayi${notlu ? "" : " bos-hucre"}`)}
    ${hucre("Ortalamaya etkisi", gecersiz ? h`<span class="soluk">Sayılmıyor</span>` : a.tur === "eski" && notlu ? h`<span class="soluk">Ortalamada</span>` : etkiYaz(etki(d, a, p)), "sayi etki")}
    ${hucre("Değiştir", a.tur === "plan" ? donemSec(ana, a.donem, "donem") : tekrarlanir && !t ? h`<button type="button" class="yazi" id="tekrar-${id}" data-eylem="plan-tekrar" data-kod="${ana.kod}" aria-label="${d.ad}: tekrar almayı dene">Tekrar al</button>` : "")}</tr>
    ${tekrarlanir && t && h`<tr class="tekrar"><td colspan="${SUTUNLAR.length}"><div><span>Tekrar</span>${notSec(ana, t.harf, "tnot", "Not seç")}${donemSec(ana, tekrari.donem, "tdonem")}<span>${t.harf ? h`Ortalamaya etkisi <strong>${etkiYaz(etki(d, tekrari, p))}</strong>` : "Etkisini görmek için not seç"}</span><span>${buyuk(kisaDonem(tekrari.donem))} toplamı: ${yukSozu(yuk(tekrari.donem, p), aktsSiniri(tekrari.donem, p))}</span><button type="button" class="yazi" data-eylem="plan-tekrar" data-kod="${ana.kod}" aria-label="${d.ad}: tekrarı kaldır">Kaldır</button></div></td></tr>`}`;
}
// Kapalı başlıkta da adı ve özeti görünen dönem.
const donemAnahtari = (t) => `donem:${t}`, donemAdi = (t) => h`${kisaDonem(t)}${t === SIMDIKI_DONEM && h` <small>bu dönem</small>`}`;
function senaryoDonemi(pr, t, p, sorunlu) {
  const l = transkriptDersleri(pr, t, p), toplam = yukSozu(yuk(t, p), aktsSiniri(t, p)), b = hesap(pr, p, t, true), g = hesap(pr, p, t);
  const ozet = [okuma.cap ? `${l.reduce((n, { d, a }) => n + alinisAktsi(d, a), 0)} AKTS` : toplam, b.ort != null && `dönem ortalaması ${ortYaz(b.ort)}`, b.ort != null && `genel ${ortYaz(g.ort)}`, okuma.cap && t >= yonetmelik() && h`iki transkript birlikte ${toplam}`].filter(Boolean);
  return h`<section class="kart donem" aria-labelledby="donem-${t}">${kutu(donemAnahtari(t), t >= SIMDIKI_DONEM, h`<h2 id="donem-${t}">${donemAdi(t)}</h2><span class="donem-ozet">${ozet.map((x) => h`<span>${x}</span>`)}</span>`,
    l.length ? h`<table><caption class="gizli">${kisaDonem(t)}, ${DONEMLER[t].ad}</caption><thead><tr>${SUTUNLAR.map((x) => h`<th scope="col">${x}</th>`)}</tr></thead><tbody>${l.map((x) => senaryoSatiri(x, p, sorunlu))}</tbody></table>` : h`<p class="bos">Bu dönemde ders yok.</p>`, "", `ac-donem-${t}`)}</section>`;
}
// Sütun: dönemin AKTS'si. Çizgi: o dönemki üst sınır. Sayıların hepsi yazıyla da duruyor.
const SINIR_KURALLARI = () => [["Genel ortalama 2,00’nin altında", 32], ["Genel ortalama 2,00–2,49", 38], ["Genel ortalama 2,50 ve üstü", 44], [`O dönem mezun oluyor, en az ${kural().son} AKTS almış`, 48], ["Çift ana dal ya da yan dal", 48]];
function aktsGrafigi(p) {
  const g = DONEMLER.map((_, t) => ({ t, n: yuk(t, p), sinir: aktsSiniri(t, p) })), tavan = Math.max(52, ...g.map((x) => x.n + 4)), asan = g.filter((x) => x.sinir != null && x.n > x.sinir);
  return kart(okuma.cap ? "Dönem yükü, iki transkript birlikte" : "Dönem yükü", h`<ul class="gosterge" aria-hidden="true"><li><i></i>Alınan</li><li><i class="ileri"></i>Planlanan</li><li><i class="cizgi"></i>En fazla</li></ul>
    <ol class="akts-grafik">${g.map(({ t, n, sinir }) => h`<li class="${t > SIMDIKI_DONEM ? "ileri" : ""}${sinir != null && n > sinir ? " asti" : ""}"><button type="button" data-eylem="plan-donem" data-donem="${t}" aria-label="${kisaDonem(t)}: ${n} AKTS${sinir != null && `, en fazla ${sinir}`}${n > sinir && sinir != null ? `, sınırı ${n - sinir} aşıyor` : ""}. Döneme git">
      <span class="alan">${sinir != null && h`<span class="sinir" style="bottom:${(100 * sinir) / tavan}%">${sinir !== g[t - 1]?.sinir && h`<em>${sinir}</em>`}</span>`}<i style="height:${(100 * n) / tavan}%">${n > 0 && n}</i></span><span class="ad">${(t >> 1) + 1}. yıl<br>${kucuk(DONEMLER[t].mevsim)}</span></button></li>`)}</ol>
    ${asan.length > 0 && h`<p class="aciklama kirmizi"><strong>Sınırı aşan: ${asan.map((x) => `${kisaDonem(x.t)}, ${x.n - x.sinir} AKTS fazla`).join("; ")}.</strong></p>`}
    <div class="sinir-ayar"><label for="akts-sinir">En fazla AKTS</label> <select id="akts-sinir" data-akts-sinir>${SINIR_AYARI().map(([id, ad]) => h`<option value="${id}" ${id === sinirAyari() && h`selected`}>${ad}</option>`)}</select></div>
    ${kural() && h`<details><summary>Okulun kuralı</summary><table><caption class="gizli">Bir dönemde alınabilecek AKTS</caption><thead><tr><th scope="col">Durumun</th><th scope="col">Bir dönemde en fazla</th></tr></thead><tbody>${SINIR_KURALLARI().map(([k, n]) => h`<tr><th scope="row">${k}</th><td>${n} AKTS</td></tr>`)}</tbody></table><p class="soluk aciklama">Tekrar alınan ders de sayılır. ${dis("https://www.ieu.edu.tr/tr/bylaws/type/read/id/72", "Yönetmelik, madde 17")}</p></details>`}`);
}
// Programın müfredatı gelmediyse nedeni ve ne yapılacağı.
const programYok = (pr, okunamadi, okunmadi) => !MUFREDAT.some((d) => d.program === pr) && h`<p class="bos">${pr in OBS_ORTALAMA ? okunamadi : okunmadi} ${/Geçiş Yap/.test(durumBilgisi("obs").eksik) || h`${!(pr in OBS_ORTALAMA) && "OBS’de Geçiş Yap’a basıp buraya dön. "}${dis(SISTEMLER.obs.adres, "OBS’yi aç")}`}</p>`;
// Ortalama ve AKTS. Senaryoda olası sonuç yazar, altında bugünkü.
function ozetListesi(pr, p) {
  const simdi = hesap(pr), sonra = p ? hesap(pr, p) : simdi, ort = yuvarla(sonra.ort), ola = (ad) => (p ? `Olası ${ad}` : buyuk(ad));
  const olcu = (ad, not) => h`<div><dt>${ad}</dt><dd class="iri">${ortYaz(sonra.ort)}</dd>${(p || not) && h`<dd class="soluk">${p && `Şu an ${ortYaz(simdi.ort)}`}${p && not && h`<br>`}${not}</dd>`}</div>`;
  const aktsOlcu = (ad, simdiki, sonraki, hedef) => h`<div><dt>${ad}</dt><dd class="iri">${sonraki}${hedef && h` <span>/ ${hedef}</span>`}</dd><dd class="soluk">${p && `Şu an ${simdiki}`}${hedef && cubuk((100 * sonraki) / hedef)}</dd></div>`;
  return h`<dl class="ozet">${pr ? h`${olcu(ola("çift ana dal ortalaması"), "")}${aktsOlcu("Ortak dersler dışında AKTS", simdi.kendi, sonra.kendi, kural()?.cap)}` : h`${olcu(ola("genel ortalama"), !kural() ? "" : ort < 2 ? h`<strong class="kirmizi">Mezuniyet için 2,00 gerekiyor</strong>` : okuma.cap && ort < CAP_ORT ? h`<strong class="kirmizi">Çift ana dal için 2,72 gerekiyor</strong>` : ort >= 3.5 ? "Yüksek şeref derecesi" : ort >= 3 ? "Şeref derecesi" : "")}${aktsOlcu("Kazanılan AKTS", simdi.akts, sonra.akts, kural()?.mezuniyet)}`}</dl>
      ${OBS_ORTALAMA[pr] != null && !(Math.abs(yuvarla(simdi.ort) - OBS_ORTALAMA[pr]) < 0.011) && h`<p class="soluk">OBS’de yazan ortalama <strong>${ortYaz(OBS_ORTALAMA[pr])}</strong>. Orb’un hesabı farklı çıkıyor, resmî olan OBS’deki.</p>`}`;
}
function senaryo(pr) {
  const p = plan(), simdi = hesap(pr), sonra = hesap(pr, p), sorunlu = eksikler(p);
  return h`<section class="kart plan-ust" aria-labelledby="ozet-baslik"><header><h2 id="ozet-baslik">Senaryo</h2><button type="button" class="yazi" id="senaryo-ac" data-eylem="senaryo-ac" aria-expanded="true">Senaryoyu kapat</button></header><div class="senaryolar"><div role="group" aria-label="Senaryolar">${planlar().map((x) => h`<button type="button" id="plan-${x.id}" data-eylem="plan-sec" data-id="${x.id}" aria-pressed="${String(x === p)}">${x.ad || "Adsız"}</button>`)}</div><button type="button" class="yazi" id="plan-yeni" data-eylem="plan-yeni">Yeni senaryo</button>${silinenPlan && h`<button type="button" class="yazi" id="plan-geri" data-eylem="plan-geri">Silineni geri al</button>`}</div>
      ${ozetListesi(pr, p)}
      <div class="plan-ayar"><label>Not yazmadığın dersler <select id="plan-kalan" data-plan="kalan"><option value="">Hesaba katma</option>${Object.keys(KATSAYI).slice(0, 7).map((n) => h`<option value="${n}" ${n === p.kalan && h`selected`}>Hepsi ${n}</option>`)}</select></label><label>Senaryonun adı <input id="plan-ad" data-plan-ad maxlength="40" value="${p.ad}"></label><button type="button" class="yazi" id="plan-sil" data-eylem="plan-sil">${planlar().length > 1 ? "Senaryoyu sil" : "Senaryoyu temizle"}</button></div></section>
    ${aktsGrafigi(p)}
    ${sorunlu.length > 0 && h`<ul class="uyarilar onkosul-uyari">${sorunlu.map(({ d, a, l }) => h`<li class="gecikti"><strong>${d.kod}, ${kisaDonem(a.donem)}:</strong> ${l.join(". ")}</li>`)}</ul>`}
    ${simdi.ort != null && h`<div class="etki-ayar"><label for="etki-turu">Ortalamaya etkisi</label> <select id="etki-turu" data-etki-turu>${[["senaryo", "Bu senaryoda"], ["mezun", "Mezun olurken"]].map(([id, ad]) => h`<option value="${id}" ${id === etkiTuru() && h`selected`}>${ad}</option>`)}</select><p class="soluk">${etkiTuru() === "mezun" ? `Notun, müfredat bitince (${mezunAgirligi(pr)} notlu AKTS) ortalamandaki payı. Başka derse not yazınca değişmez.` : `Notun, bu senaryonun ${sonra.agirlik} notlu AKTS’sindeki payı. Hepsi toplanınca ${ortYaz(simdi.ort)} ile ${ortYaz(sonra.ort)} arasındaki farkı verir, yuvarlama payıyla.`}</p></div>`}
    ${DONEMLER.map((_, t) => senaryoDonemi(pr, t, p, sorunlu))}
    <p class="soluk aciklama">Puan, katsayı ile AKTS’nin çarpımı. Tekrar alınan derste son not geçerli, daha düşük gelse bile. Dersin o dönem açılıp açılmadığı ve yaz dönemi hesaba katılmıyor.</p>`;
}

// ---------- Transkript: alınan notlar, yeniden eskiye ----------
const dersSatiri = (key, isaret, sinif, ad, alt, akts, ayrinti) => kutu(key, false, h`<span class="harf ${sinif}">${isaret}</span><span class="govde"><strong>${ad}</strong><small>${alt}</small></span><span class="sag">${akts != null && `${akts} AKTS`}</span>`, h`<dl>${ayrinti.map(([b, v]) => h`<div><dt>${b}</dt><dd>${v}</dd></div>`)}</dl>`, "ders-satiri", `ac-${key.replace(/\W/g, "-")}`);
const harfSirasi = (a) => KATSAYI[a.harf] ?? (gecer(a.harf) ? -1 : -2); // muaf ve S notların altında, çekilen ve bekleyen en sonda
function notSatiri({ d, ana, a }) {
  const l = alinislar(ana.kod), gecerli = l.filter(buradaMi(d.program)).filter(sayilir).at(-1), akts = alinisAktsi(d, a), onkosul = !a.baska && onkosulYazi(d), notlu = a.harf in KATSAYI, suruyor = a.tur === "simdi" && !a.gecici;
  return h`<li class="${a.harf && gecerli?.i !== a.i ? "eskidi" : ""}">${dersSatiri(`not:${d.program}:${a.donem}:${ana.kod}:${a.i}`, suruyor ? h`<span aria-hidden="true">…</span><span class="gizli">Sürüyor</span>` : a.harf ?? a.gecici ?? "–", suruyor ? "simdi" : notlu && !gecer(a.harf) && a.i === l.length - 1 ? "kaldi" : "", a.baska?.ad ?? d.ad, alinisNotu({ d, ana, a }), akts,
    [notlu && ["Katsayı", sayi(KATSAYI[a.harf], 1)], ["Kredi", (d.es ? null : a.kredi) ?? d.kredi], notlu && akts != null && ["Puan", sayi(KATSAYI[a.harf] * akts, 1)], ["Önkoşul", onkosul || "yok"]].filter((x) => x && x[1] != null && !(a.baska && x[0] === "Önkoşul")))}</li>`;
}
function transkriptDonemi(pr, t) {
  const l = transkriptDersleri(pr, t).sort((x, y) => harfSirasi(y.a) - harfSirasi(x.a)), { ort } = hesap(pr, null, t, true);
  return l.length > 0 && h`<section class="kart not-donemi" aria-labelledby="donem-${t}"><header><h2 id="donem-${t}">${donemAdi(t)}</h2>${ort != null && h`<span>ortalama <strong>${ortYaz(ort)}</strong></span>`}</header><ul class="ders-listesi">${l.map(notSatiri)}</ul></section>`;
}
function sayfaTranskript(pr) {
  if (!okunmus("obs")) return bos(["obs"], "Transkriptte ders yok.");
  const yok = programYok(pr, "Müfredat okunamadı, bu yüzden transkript gösterilemiyor.", "Bu programın transkripti okunmadı."); if (yok) return yok;
  return h`<section class="kart not-ozeti" aria-label="Şu anki durumun">${ozetListesi(pr)}</section>
    <div class="izgara iki">${DONEMLER.map((_, t) => transkriptDonemi(pr, t)).reverse()}</div>
    <p class="soluk aciklama">Puan, katsayı ile AKTS’nin çarpımı. Tekrar alınan derste son not geçerli, daha düşük gelse bile.</p>`;
}

// ---------- Müfredat: geriye ne kaldı ----------
let mufredatSuz = "hepsi", secilenDers = null; // secilenDers: en son açılan ders, önkoşulları ve onu bekleyenler işaretlenir
const suruyorMu = (l) => l.length > 0 && !l.at(-1).harf && l.at(-1).gecici !== "I";
const ilkKucuk = (s) => (/^\p{Lu}\p{Ll}/u.test(s) ? kucuk(s[0]) + s.slice(1) : s); // "CE 303" olduğu gibi kalır
// Bulunduğu sınıf, yönetmelik m. 25 ve 26: yıl sonunda ortalaması yeten bir üst sınıfa geçer. OBS'de sınıf görülmedi. shortcut: yatay geçişle gelen 1. sınıftan sayılır, OBS'de sınıf bulunursa oradan alınmalı
// p: senaryonun, son döneminin başındaki sınıfı.
function sinifi(p, son = SIMDIKI_DONEM) {
  if (!kural()) return null; let s = 1;
  for (let t = 1; t < son; t += 2) { const { ort } = hesap(0, p, t); if (s < (kural() === KURAL.onLisans ? 2 : 4) && ort != null && (t >= SIMDIKI_DONEM || TRANSKRIPT.some((x) => x.donem >> 1 === t >> 1)) && yuvarla(ort) >= [1.5, 1.7, 1.8][s - 1]) s++; }
  return s;
}
// Tek dersin önkoşulu. Müfredatta da transkriptte de olmayan kod belirsizdir: kodu değişmiş ya da yerine başka ders sayılmış olabilir.
// p yoksa bugün, varsa o senaryoda t döneminin başında.
function dersKosulu([kod, en], p, t) {
  const asil = asilKod(kod), l = alinislar(asil, p).filter((x) => !p || (x.harf !== "W" && x.donem < t)), harf = (p ? l : l.filter(sayilir)).at(-1)?.harf;
  if (harf ? yeter(harf, en) : p && l.length) return { sonuc: "tamam" }; // senaryoda not bekleyen ders geçilecek sayılır
  if (suruyorMu(l)) return { sonuc: "suruyor", soz: kod };
  if (harf) return { sonuc: "eksik", soz: `${kod} ${p ? "notu" : "notun"} ${harf}, en az ${en === "devam" ? "FF" : en} gerekiyor` };
  return l.length || MUFREDAT.some((x) => x.kod === asil) ? { sonuc: "eksik", soz: `önce ${kod}` } : { sonuc: "belirsiz", soz: `${kod} transkriptinde görünmüyor` };
}
// Yazıyla verilen şart: sınıf, ortalama ya da AKTS. Başkası (hocanın onayı gibi) belirsiz. Yılı dolmadan o yılların AKTS'sini tamamlamış olan yatay geçişle gelmiş olabilir, onun sınıfı da belirsiz.
function yaziKosulu(s, pr, p, t = SIMDIKI_DONEM) {
  const b = hesap(pr, p, p && t - 1), sinif = sinifi(p, t), sayisi = (x) => +x.replace(",", "."), sonuc = (oldu, soz) => ({ sonuc: oldu ? "tamam" : "eksik", soz }); let m;
  if ((m = s.match(/^(\d)\. sınıf olmak$/i)) && sinif && !(sinif < +m[1] && (t >> 1) + 1 < +m[1] && b.akts >= 60 * (m[1] - 1))) return sonuc(sinif >= +m[1], `${m[1]}. sınıf olmak gerekiyor, ${p ? `o dönem en çok ${sinif}. sınıfta olursun` : `notlarına göre ${sinif}. sınıftasın`}`);
  if ((m = s.match(/^en az (\d(?:[.,]\d+)?) GNO.{0,3} sahip olmak$/i))) return sonuc(b.ort != null && yuvarla(b.ort) >= sayisi(m[1]), p ? `en az ${ortYaz(sayisi(m[1]))} ortalama gerekiyor, o dönemin başında en çok ${ortYaz(b.ort)} olabilir` : `ortalaman ${ortYaz(b.ort)}, en az ${ortYaz(sayisi(m[1]))} gerekiyor`);
  if ((m = s.match(/^en az (\d+) AKTS dersi tamamlamış olmak$/i))) return sonuc(b.akts >= +m[1], p ? `en az ${m[1]} AKTS gerekiyor, o dönemin başında en çok ${b.akts} olur` : `${b.akts} AKTS tamamladın, en az ${m[1]} gerekiyor`);
  return { sonuc: "belirsiz" };
}
const hepsiGerek = (l) => { const sonuc = ["eksik", "belirsiz", "suruyor", "tamam"].find((x) => l.some((y) => y.sonuc === x)); return { sonuc, soz: l.filter((y) => y.sonuc === sonuc).map((y) => y.soz).filter(Boolean).join(sonuc === "suruyor" ? ", " : "; ") }; };
const biriYeter = (l) => { const sonuc = ["tamam", "suruyor", "belirsiz", "eksik"].find((x) => l.some((y) => y.sonuc === x)), g = l.filter((y) => y.sonuc === sonuc), once = g.every((y) => /^önce /.test(y.soz)); return { sonuc, once, soz: once ? `önce ${g.map((y) => y.soz.slice(5)).join(" ya da ")}` : g.map((y) => y.soz).filter(Boolean).join(" ya da ") }; };
// Önkoşulun parçaları: hepsi gerek, bir parçanın içindekilerden biri yeter. "ve" ile "ya da" karışıksa hangisinin önce geldiği belli değil, denetlenmez.
function kosulParcalari(d, p, t) {
  const ders = (x) => dersKosulu(x, p, t), yazi = (x) => yaziKosulu(x, d.program, p, t), secenek = ONKOSUL_SECENEK[d.kod];
  if (secenek) return secenek.map((g) => g.map(ders));
  const metin = ONKOSUL_METNI[d.kod]?.replace(/(\d)\. (?:ya da|veya) (\d)\. sınıf/i, (_, a, b) => `${Math.min(a, b)}. sınıf`), ve = metin?.split(" ve "), yada = metin?.split(" ya da ");
  if (metin) return ve.length > 1 && yada.length > 1 ? [[{ sonuc: "belirsiz" }]] : ve.length > 1 ? ve.map((x) => [yazi(x)]) : [yada.map(yazi)];
  return SECMELI_KOD.test(d.kod) ? [[{ sonuc: "belirsiz" }]] : (ONKOSUL[d.kod] ?? []).map((x) => [ders(x)]);
}
// Dersin önkoşulu bugün karşılandı mı? null: önkoşulu yok.
function kosulHali(d) {
  const metin = ONKOSUL_METNI[d.kod]; if (/^(Henüz okunmadı|Okunamadı|Katalogda yok)$/.test(metin)) return { sonuc: "belirsiz", soz: `Önkoşulu ${kucuk(metin)}` };
  const l = kosulParcalari(d), k = l.length ? hepsiGerek(l.map(biriYeter)) : null; if (!k || k.sonuc === "tamam") return k;
  return { ...k, soz: k.sonuc === "eksik" ? `Önkoşulu karşılanmadı: ${k.soz}` : k.sonuc === "suruyor" ? `Bu dönem ${k.soz} geçersen karşılanır` : `Şart: ${k.soz || ilkKucuk(onkosulYazi(d))}` };
}
// Okunamayan ya da denetlenemeyen şart "önkoşulu tamam" sayılmaz.
function dersHali(d) {
  const l = alinislar(d.es ?? d.kod), harf = l.filter(sayilir).at(-1)?.harf, suruyor = suruyorMu(l), hal = (tur, isaret, soz) => ({ tur, isaret, soz });
  if (gecer(harf)) return hal("gecti", harf, suruyor ? "Bu dönem tekrar alıyorsun" : "");
  if (suruyor) return hal("simdi", "…", l.at(-1).donem === SIMDIKI_DONEM ? "Bu dönem alıyorsun" : "Sürüyor, not bekleniyor");
  if (d.okunamadi) return hal("bekle", "?", "OBS’deki notu okunamadı");
  if (l.at(-1)?.gecici) return hal("bekle", "I", "Notun eksik, harfe çevrilecek");
  if (harf) return harf in KATSAYI ? hal("kaldi", harf, "Kaldın, yeniden alman gerekiyor") : hal("bekle", harf, "Geçilmiş sayılmıyor");
  const k = kosulHali(d);
  return !k ? hal("acik", "+", "") : k.sonuc === "tamam" ? hal("acik", "+", "Önkoşulu karşılandı") : hal(k.sonuc === "eksik" ? "eksik" : "bekle", "–", k.soz);
}
const SUZGECLER = { hepsi: () => true, acik: (x) => x.hal.tur === "acik", kalan: (x) => !["gecti", "simdi"].includes(x.hal.tur) };
function mufredatSatiri({ d, hal }) {
  const asil = d.es ?? d.kod, gerek = (x) => [...(ONKOSUL[x.kod] ?? []), ...(ONKOSUL_SECENEK[x.kod] ?? []).flat()].map(([k]) => asilKod(k)), once = gerek(d), bekleyen = MUFREDAT.filter((x) => x.program === d.program && gerek(x).includes(asil)).map((x) => x.kod);
  const isaret = "+–…".includes(hal.isaret) ? h`<span aria-hidden="true">${hal.isaret}</span>` : hal.isaret, gizli = { gecti: ", geçildi", acik: hal.soz ? "" : ", önkoşulu yok" }[hal.tur];
  return h`<li data-asil="${asil}" data-kod="${d.kod}" data-once="${once.join("|")}">${dersSatiri(`ders:${d.program}:${d.kod}`, isaret, hal.tur, d.ad, h`${[d.kod, d.secmeli && "seçmeli", d.es && (d.es === d.kod ? "ana dalla ortak" : `ana dalda ${d.es}`)].filter(Boolean).join(", ")}${gizli && h`<span class="gizli">${gizli}</span>`}<span class="hal ${hal.tur}">${hal.soz && ` · ${hal.soz}`}</span><span class="bag"></span>`, d.akts,
    [["Önce", onkosulYazi(d) || "önkoşulu yok"], ["Bunu bekleyenler", bekleyen.join(", ") || "yok"]])}</li>`;
}
function bagliDersler() {
  const l = [...kok.querySelectorAll("[data-asil]")], sec = l.find((e) => e.dataset.kod === secilenDers), once = sec?.dataset.once.split("|") ?? [];
  for (const e of l) {
    const soz = !sec || e === sec ? "" : once.includes(e.dataset.asil) ? `${secilenDers} için gerekli` : e.dataset.once.split("|").includes(sec.dataset.asil) ? `Önce ${secilenDers} ister` : "";
    e.classList.toggle("bagli", !!soz); e.querySelector(".bag").textContent = soz && ` · ${soz}`;
  }
}
document.addEventListener("click", ({ target: e }) => { const s = e.closest("[data-asil] summary"); if (!s) return; const { kod } = s.closest("li").dataset; if (!s.parentElement.open) secilenDers = kod; else if (secilenDers === kod) secilenDers = null; bagliDersler(); }); // tıklama kutu açılmadan önce gelir
function sayfaMufredat(pr) {
  if (!okunmus("obs")) return bos(["obs"], "Müfredatta ders yok.");
  const yok = programYok(pr, "Müfredat okunamadı.", "Bu programın müfredatı okunmadı."); if (yok) return yok;
  if (senaryoAcik) return senaryo(pr);
  const hepsi = MUFREDAT.filter((d) => d.program === pr).map((d) => ({ d, hal: dersHali(d) })), l = hepsi.filter((x) => !x.d.yersiz), akts = (y) => y.reduce((n, { d }) => n + (d.akts ?? 0), 0), turu = (tur) => akts(l.filter((x) => x.hal.tur === tur));
  const n = akts(l), gecti = turu("gecti"), simdi = turu("simdi"), gorunen = hepsi.filter(SUZGECLER[mufredatSuz]), liste = (y) => h`<ul class="ders-listesi">${y.map(mufredatSatiri)}</ul>`, yersiz = gorunen.filter((x) => x.d.yersiz);
  const yil = (y) => {
    const buYil = (x) => !x.d.yersiz && x.d.sira >> 1 === y, butun = hepsi.filter(buYil), g = gorunen.filter(buYil), gecilen = butun.filter((x) => x.hal.tur === "gecti").length, ad = h`<h2>${y + 1}. yıl</h2>`; if (!g.length) return "";
    const govde = h`<div class="izgara iki">${[2 * y, 2 * y + 1].map((t) => { const x = g.filter(({ d }) => d.sira === t); return x.length > 0 && h`<section class="kart not-donemi"><header><h3>${DONEMLER[t].mevsim}</h3><span>${akts(x)} AKTS</span></header>${liste(x)}</section>`; })}</div>`;
    return gecilen === butun.length ? kutu(`yil:${pr}:${y}`, false, h`${ad}<span class="yil-ozet">Tamamlandı, ${butun.length} ders<span class="goster">i göster</span></span>`, govde, "yil", `ac-yil-${y}`) : h`<div class="yil"><div class="yil-bas">${ad}<span class="yil-ozet">${gecilen} / ${butun.length} ders geçildi</span></div>${govde}</div>`;
  };
  return h`<section class="kart mufredat-bar" aria-label="Müfredattaki ilerlemen"><span class="cubuk parcali" aria-hidden="true"><i class="gecilen" style="width:${(100 * gecti) / (n || 1)}%"></i><i class="suren" style="width:${(100 * simdi) / (n || 1)}%"></i></span>
      <ul class="gosterge"><li><i class="gecilen"></i>Geçtiğin <strong>${gecti}</strong></li><li><i class="suren"></i>Bu dönem <strong>${simdi}</strong></li><li><i class="kalan"></i>Kalan <strong>${n - gecti - simdi}</strong> AKTS</li></ul></section>
    <div class="mufredat-ust"><div class="secenek" role="group" aria-label="Dersleri süz">${[["hepsi", "Hepsi"], ["acik", `+ Önkoşulu tamam ${hepsi.filter(SUZGECLER.acik).length}`], ["kalan", "Kalanlar"]].map(([id, ad]) => h`<button type="button" id="suz-${id}" data-eylem="mufredat-suz" data-id="${id}" aria-pressed="${String(id === mufredatSuz)}">${ad}</button>`)}</div><button type="button" class="dugme ikincil" id="senaryo-ac" data-eylem="senaryo-ac" aria-expanded="false">Senaryo aç</button></div>
    ${gorunen.length ? DONEMLER.map((_, t) => t % 2 === 0 && yil(t / 2)) : h`<p class="bos">Bu süzgece uyan ders yok.</p>`}
    ${yersiz.length > 0 && h`<div class="yil"><div class="yil-bas"><h2>Müfredatta yeri yazmayanlar</h2></div><section class="kart not-donemi">${liste(yersiz)}</section></div>`}`;
}
const planYaz = (f) => degistir((d) => { d.planlar ??= structuredClone(ILK_PLANLAR); f(d.planlar.find((p) => p.id === d.plan) ?? d.planlar[0], d); });
Object.assign(EYLEMLER, {
  "mufredat-suz"({ id }) { mufredatSuz = id; ciz(); },
  "senaryo-ac"() { senaryoAcik = !senaryoAcik; silinenPlan = null; ciz(); },
  "plan-sec"({ id }) { planYaz((_, d) => { d.plan = id; }); ciz(); },
  "plan-yeni"() { planYaz((_, d) => { const n = 1 + Math.max(0, ...d.planlar.map((p) => +p.id.slice(1))); d.planlar.push({ id: `p${n}`, ad: `Senaryo ${n}`, kalan: "", ders: {}, tekrar: {} }); d.plan = `p${n}`; }); silinenPlan = null; ciz(); document.getElementById("plan-ad").select(); },
  "plan-sil"() { planYaz((p, d) => { silinenPlan = { p: structuredClone(p), i: d.planlar.indexOf(p) }; if (d.planlar.length > 1) d.planlar = d.planlar.filter((x) => x !== p); else Object.assign(p, { kalan: "", ders: {}, tekrar: {} }); d.plan = d.planlar[0].id; }); odakIste = "plan-geri"; ciz(); },
  "plan-geri"() { planYaz((_, d) => { const { p, i } = silinenPlan, yer = d.planlar.findIndex((x) => x.id === p.id); if (yer < 0) d.planlar.splice(i, 0, p); else d.planlar[yer] = p; d.plan = p.id; }); silinenPlan = null; odakIste = `plan-${durum.plan}`; ciz(); },
  "plan-tekrar"({ kod }) { let vardi; planYaz((p) => { vardi = tekrarPlani(p, kod); if (vardi) delete p.tekrar[kod]; else p.tekrar[kod] = { harf: "", donem: SIMDIKI_DONEM + 1 }; }); odakIste = `${vardi ? "tekrar" : "tnot"}-${kimlik(kod)}`; ciz(); },
  "plan-donem"({ donem }) { const e = document.getElementById(`ac-donem-${donem}`); if (!e) return; e.parentElement.open = true; e.scrollIntoView({ block: "start" }); e.focus({ preventScroll: true }); },
});
document.addEventListener("change", ({ target: e }) => {
  const { plan: alan, kod } = e.dataset;
  if ("programSec" in e.dataset) { secilenDers = null; odakIste = e.id; location.hash = notAdresi(e.dataset.programSec, +e.value); return; }
  if ("etkiTuru" in e.dataset) { degistir((d) => { d.etkiTuru = e.value; }); return ciz(); }
  if ("aktsSinir" in e.dataset) { degistir((d) => { d.aktsSinir = e.value; }); return ciz(); }
  if (!alan) return;
  planYaz((p) => {
    if (alan === "kalan") p.kalan = e.value;
    else if (alan === "tnot") p.tekrar[kod].harf = e.value;
    else if (alan === "tdonem") p.tekrar[kod].donem = +e.value;
    else (p.ders[kod] ??= {})[alan === "not" ? "harf" : "donem"] = alan === "not" ? e.value : +e.value;
  });
  if (alan === "donem") acikKutular.set(donemAnahtari(e.value), true); // kapalı kutudaki alana odak dönemez
  ciz();
  if (alan === "donem") document.getElementById(e.id)?.scrollIntoView({ block: "center" }); // ders başka döneme taşındı, peşinden git
});
document.addEventListener("input", ({ target: e }) => { if ("planAd" in e.dataset) { planYaz((p) => { p.ad = e.value.trim(); }); document.getElementById(`plan-${plan().id}`).textContent = plan().ad || "Adsız"; } });

// Kartların boyu çok farklı: her kart sütununda üsttekinin hemen altına oturur. Sütunu sırasına bağlı, bir kart uzayınca öbürleri sütun değiştirmez.
const yerlestir = () => {
  const g = kok.querySelector(".izgara.sik"); if (!g) return; const l = [...g.children];
  for (const e of l) e.style.gridArea = "";
  const n = getComputedStyle(g).gridTemplateColumns.split(" ").length; g.classList.toggle("tek-sutun", n === 1);
  if (n > 1) { const boy = l.map((e) => e.getBoundingClientRect().height); l.forEach((e, i) => { e.style.gridColumn = i % n + 1; e.style.gridRow = `span ${Math.ceil(boy[i]) + 16}`; }); }
};
// Yandaki liste uzunken ay görünür kalır: pencereye sığıyorsa üstte, sığmıyorsa sonu görününce durur (son haftası listenin sonunu beklemesin).
const ayiTut = () => { const ay = kok.querySelector(".ay-duzen > :has(> .aylar)"); if (ay) ay.style.top = `min(1rem, 100dvh - ${ay.offsetHeight}px - 1rem)`; };
const boyIzle = new ResizeObserver(() => { yerlestir(); ayiTut(); });
const kartlariIzle = () => { yerlestir(); ayiTut(); boyIzle.disconnect(); for (const e of kok.querySelectorAll(".izgara.sik, .izgara.sik > *, .ay-duzen > :has(> .aylar)")) boyIzle.observe(e); };
const NOT_SAYFALARI = { donem: ["Bu dönem", () => h`${not(["ieulearn", "obs"])}${derssiz() || h`<div class="izgara sik">${dersler().map((d) => dersNotlari(d))}</div>`}`], transkript: ["Transkript", (pr) => h`${not(["obs"])}${sayfaTranskript(pr)}`], mufredat: ["Müfredat", (pr) => h`${not(["obs"])}${sayfaMufredat(pr)}`] };
const notAdresi = (k, pr) => (k === "donem" ? "#notlar" : `#notlar/${k}${pr ? "/cap" : ""}`), ESKI_ADRES = { ortalamalar: ["transkript"], cap: ["transkript", "cap"], plan: ["mufredat"] };
function sayfaNotlar(k = "donem", alt) {
  if (Object.hasOwn(ESKI_ADRES, k)) [k, alt] = ESKI_ADRES[k]; if (!Object.hasOwn(NOT_SAYFALARI, k)) k = "donem";
  const pr = alt === "cap" && okuma.cap ? 1 : 0;
  return h`${baslik("Notlar")}<div class="notlar-ust">${secici("Notlar", Object.entries(NOT_SAYFALARI).map(([id, [ad]]) => [id, ad, notAdresi(id, pr)]), k)}${okuma.cap && k !== "donem" && h`<select id="program-sec" data-program-sec="${k}" aria-label="Program">${[0, 1].map((x) => h`<option value="${x}" ${x === pr && h`selected`}>${PROGRAMLAR[x] || (x ? "Çift ana dal" : "Ana dal")}${PROGRAMLAR[x] && x > 0 && ", çift ana dal"}</option>`)}</select>`}</div>${NOT_SAYFALARI[k][1](pr)}`;
}
// Düz metne transkript ve senaryolar.
const notMetni = () => [...programlar().flatMap((pr) => MUFREDAT.filter((d) => d.program === pr).flatMap((d) => alinislar(d.es ?? d.kod).map((a) => `- ${PROGRAMLAR[pr] || (pr ? "Çift ana dal" : "Ana dal")} | transkript | ${DONEMLER[a.donem].ad}${a.disi ? `, ${a.disi}` : ""} | ${a.baska ? `${a.baska.kod} ${a.baska.ad}` : `${d.kod} ${d.ad}`} | ${a.harf ?? (a.gecici ? `${a.gecici}, sürüyor` : "sürüyor")} | ${alinisAktsi(d, a) ?? "?"} AKTS | ${(d.es ? null : a.kredi) ?? d.kredi ?? "?"} kredi${a.baska ? ` | yerine ${d.es ?? d.kod} alındı` : ""}${buradaMi(pr)(a) ? "" : ` | ${OTEKINDE}`}${onkosulYazi(d) ? ` | önkoşul: ${onkosulYazi(d)}` : ""}`))),
  ...planlar().flatMap((p) => [`- Senaryo: ${p.ad || "Adsız"} (kendi tahmini, resmî not değil) | olası genel ortalama ${ortYaz(hesap(0, p).ort)}${okuma.cap ? ` | çift ana dal ${ortYaz(hesap(1, p).ort)}` : ""}`,
    ...DONEMLER.flatMap((dn, t) => donemDersleri(t, p).filter(({ a }) => !a.resmi).map(({ d, a }) => `  - ${dn.ad} | ${d.kod} ${d.ad} | ${d.akts} AKTS | ${a.harf || "not yok"}${onkosulEksik(d, a, p).map((x) => ` | önkoşul eksik: ${x}`).join("")}${a.tur === "tekrar" ? " | tekrar" : ""}`))])];

// ---------- Ders ----------
// Omurga okulun takvimi, hocanın bölümleri değil: her dosya hocası nasıl dizerse dizsin haftasına oturur, haftası anlaşılmayan tahmin edilmez.
const HAFTA_SAYISI = 16;
const ilkPazartesi = () => gunEkle(DERSLERIN_BASI, -((DERSLERIN_BASI.getDay() + 6) % 7)); // dersler hafta ortasında başlasa da haftalar pazartesiden sayılır
const haftaNo = (t) => { if (!DERSLERIN_BASI) return null; const n = 1 + Math.floor(Math.round((gunBasi(t) - ilkPazartesi()) / 864e5) / 7); return n >= 1 && n <= HAFTA_SAYISI ? n : null; };
// "Hafta 4", "Week8 (Midterm)", "13. hafta: ...", "11 ve 12. hafta", "Week 3-4". "Ödev 4", "Lab 5" ve "2 hafta süre" hafta sayılmaz.
function haftaOku(yazi) {
  const m = yazi?.match(/(?<!\d)(\d{1,2})(?:\.?\s*(?:ve|and|&|-|–)\s*(\d{1,2}))?\.\s*hafta/i) ?? yazi?.match(/(?:hafta|week)\s*[-_:#]?\s*(\d{1,2})(?!\d)(?:\s*(?:ve|and|&|-|–)\s*(\d{1,2})(?!\d))?/i);
  if (!m) return [];
  const bas = +m[1], son = m[2] && +m[2] > bas && +m[2] - bas < 4 ? +m[2] : bas;
  return Array.from({ length: son - bas + 1 }, (_, i) => bas + i).filter((n) => n >= 1 && n <= HAFTA_SAYISI);
}
function tarihHaftasi(aralik) { // "12 Eki - 18 Eki" ya da "8 Eki". Yıl yazmıyor: dönemin başına en yakın olanı. Kimi hoca pazardan cumartesiye yazıyor, haftayı aralığın ortası söyler.
  if (!DERSLERIN_BASI) return null;
  const gunler = [...(aralik ?? "").matchAll(/(\d{1,2})\s+(\p{L}{3})/gu)].slice(0, 2).map(([, g, a]) => [AY_KISA.indexOf(kucuk(a)), +g]); if (!gunler.length || gunler.some(([ay]) => ay < 0)) return null;
  const y = DERSLERIN_BASI.getFullYear(), yakin = ([ay, g]) => [y - 1, y, y + 1].map((x) => new Date(x, ay, g)).sort((a, b) => Math.abs(a - DERSLERIN_BASI) - Math.abs(b - DERSLERIN_BASI))[0];
  const [bas, son = bas] = gunler.map(yakin); return haftaNo(new Date((+bas + +(son < bas ? bas : son)) / 2));
}
function dosyaHaftalari(b, f) {
  const t = tarihHaftasi(b.tarih); if (t) return [t]; // hocanın numarası kaymış olabilir, tarih kaymaz
  for (const yazi of [b.klasor, b.bolum, f.ad]) { const l = haftaOku(yazi); if (l.length) return l; }
  const konu = haftaKonulari(b.ders).flatMap((k, i) => (k && sade(k) === sade(b.bolum) ? [i + 1] : []));
  return konu.length === 1 ? konu : [];
}
const haftaKonulari = (id) => KONULAR[id] ?? [];
// "13. hafta: Çizgeler" → "Çizgeler", "Week 7 (Midterm)" → "Midterm". Yalnızca hafta yazıyorsa boş.
const konuAdi = (s) => s.replace(/^(?:\d{1,2}\.\s*hafta|(?:hafta|week)\s*[-_:#]?\s*\d{1,2})(?!\d)\s*[:,–-]?\s*/i, "").replace(/^\((.*)\)$/, "$1").trim();
// Kitaplar bir kez Kaynaklar'da durur. Hücre künyenin tamamını yineliyorsa yalnızca bölümü kalır, başka türlüyse yazıldığı gibi gösterilir.
const kaynaklar = (id) => KAYNAKLAR[id] ?? { kitap: [], onerilen: [] };
function hazirlikOku(id, hucre) {
  let s = (hucre ?? "").replace(/\s+/g, " ").trim(); if (/^[-–—]?$/.test(s)) return null;
  const { kitap, onerilen } = kaynaklar(id), kunye = [...kitap, ...onerilen].find((k) => s.startsWith(k) && s.length > k.length);
  if (kunye) s = `${s.slice(kunye.length).replace(/^[\s,:(]+/, "").replace(/\)$/, "")}${kunye === kitap[0] ? "" : `, ${kunye.split(",")[1]?.trim() ?? kunye}`}`;
  return s;
}
// Başka dönemin dersinde haftalar tutmaz: her şey hocanın kendi başlıklarıyla durur.
const haftali = (id) => !!DERSLERIN_BASI && (dersBul(id).donem ?? AKTIF_DONEM) === AKTIF_DONEM;
function dersIcerigi(id) {
  const haftalar = !haftali(id) ? [] : Array.from({ length: HAFTA_SAYISI }, (_, i) => { const bas = gunEkle(ilkPazartesi(), 7 * i); return { no: i + 1, bas, son: gunEkle(bas, 6), konu: haftaKonulari(id)[i], hazirlik: haftaKonulari(id).length ? hazirlikOku(id, ON_HAZIRLIK[id]?.[i]) : null, dosyalar: [], aciklama: [] }; });
  const diger = new Map(), digeri = (b) => diger.get(b.bolum) ?? diger.set(b.bolum, { dosyalar: [], aciklama: [] }).get(b.bolum);
  for (const b of materyaller(id)) {
    const yer = [b.klasor, b.bolum].find((x) => x && !haftaOku(x).length), bolumHaftasi = haftalar.length ? dosyaHaftalari(b, { ad: "" }) : [], konu = haftaOku(b.bolum).length && konuAdi(b.bolum);
    if (konu) for (const n of bolumHaftasi) haftalar[n - 1].konu ??= konu; // hocanın boş bölümü de haftanın konusunu söyler
    if (b.aciklama?.length || b.okunamadi) { const a = { yer: b.klasor ?? (yer === b.bolum && !bolumHaftasi.length ? null : yer), metin: b.aciklama, eksik: b.okunamadi && dersSayfasi(id) }; if (bolumHaftasi.length) haftalar[bolumHaftasi[0] - 1].aciklama.push(a); else digeri(b).aciklama.push(a); }
    for (const f of b.dosyalar) {
      const l = haftalar.length ? dosyaHaftalari(b, f) : []; for (const n of l) haftalar[n - 1].dosyalar.push({ ...f, yer });
      if (!l.length) digeri(b).dosyalar.push({ ...f, yer: b.klasor });
    }
  }
  return { haftalar, diger: [...diger] };
}

const acikKutular = new Map(); // sayfa yeniden çizilince açılan hafta kapanmasın
const kutu = (key, ilkAcik, bas, govde, sinif = "", id = "") => h`<details class="kutu ${sinif}" data-kutu="${key}" ${(acikKutular.get(key) ?? ilkAcik) && h`open`}><summary ${id && h`id="${id}"`}>${bas}${OK}</summary><div class="kutu-ic">${govde}</div></details>`;
document.addEventListener("toggle", ({ target: e }) => { const key = e.dataset?.kutu; if (key && !key.startsWith(MESAJ_KUTUSU)) acikKutular.set(key, e.open); }, true);
// Mesajlar'da kapatılan ders yenileyince de kapalı. Yalnızca tıklama sayılır: seçili mesaj için açık çizilen kutu da "toggle" veriyor, kapatıldığını unuttururdu.
const MESAJ_KUTUSU = "mesajlar:";
document.addEventListener("click", ({ target }) => {
  const e = target.closest("summary")?.parentElement, key = e?.dataset.kutu; if (!key?.startsWith(MESAJ_KUTUSU)) return;
  const id = key.slice(MESAJ_KUTUSU.length); degistir((d) => { d.kapaliGrup = [...(d.kapaliGrup ?? []).filter((x) => x !== id), ...(e.open !== !!grupBul(id).kapali ? [id] : [])]; });
});
const grupAcik = (g) => !!durum.kapaliGrup?.includes(g.id) === !!g.kapali; // kapaliGrup geldiği halden çevrilenleri tutar: kapalı gelen grup listedeyse açıktır
const DOSYA = svg('<path d="M5.500 3.500H14l4.500 4.500v12.500h-13z"/><path class="d" d="M14 3.500V8h4.500z"/>'), OYNAT = svg('<path class="d" d="M8 5.500v13l10.500-6.500z"/>'), INDIR = svg('<path d="M12 4v11.500M7 10.700l5 5 5-5M4.500 20.500h15"/>');
const dersSayfasi = (id) => (dersBul(id).ie ? `https://learn.ieu.edu.tr/student/courses/${dersBul(id).ie}#unitplan` : SISTEMLER.ieulearn.adres);
const yeniYazisi = (id, x) => dersteYeni(id, x) && h`, <strong>yeni</strong>`;
const notlari = (l) => l.map((a) => h`<div class="hoca-notu">${a.yer && h`<strong>${a.yer}</strong>`}${metin(a.metin)}${a.eksik && h`<small>Bu bölüm okunamadı. ${dis(a.eksik, "IEULearn’de aç")}</small>`}</div>`); // hocanın bölüme ya da klasöre yazdıkları
const dosyaSatiri = (id, f, konu) => h`<li>${DOSYA}<span class="govde">${dis(f.adres ?? dersSayfasi(id), f.ad)}<small>${f.yer && f.yer !== konu && `${f.yer}, `}${f.odev ? "Ödev, senin listende yok" : f.tur}${yeniYazisi(id, f)}</small>${f.aciklama?.length > 0 && metin(f.aciklama, "metin dosya-notu")}</span>${f.indir && dis(f.indir, h`${INDIR}<span class="gizli">İndir: ${f.ad}</span>`, "indir")}</li>`;
// Dersin IEULearn'deki bütün dosyaları tek zip'te, hocanın klasörleriyle. İnmeyen ve yalnızca bağlantı olanlar zip'teki "İnmeyenler.txt"ye yazılır.
let inen = null; // { ders, n, toplam, dur }
const dosyaAdi = (s) => String(s).replace(/[\\/:*?"<>|\p{Cc}]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120).replace(/^\.+|[. ]+$/g, "") || "Adsız";
const uzantili = (ad, uzanti) => { ad = dosyaAdi(ad); return !uzanti || ad.toLowerCase().endsWith(`.${uzanti.toLowerCase()}`) ? ad : `${ad}.${uzanti.toLowerCase()}`; };
const inecekler = (id) => [
  ...materyaller(id).flatMap((b) => b.dosyalar.filter((f) => !f.odev).map((f) => { const m = f.indir?.match(/\/courses\/(\d+)\/resources\/(\d+)\/download/); return { klasor: [b.bolum, b.klasor], ad: uzantili(f.ad, /^(Dosya|Video)$/.test(f.tur) ? "" : f.tur), adres: f.indir ?? f.adres ?? dersSayfasi(id), istek: m && { kaynak: "dosya", id: m[1], dosya: m[2], html: /^html?$/i.test(f.tur) } }; })),
  ...odevler(id).flatMap((o) => (o.ekler ?? []).filter((e) => e.adres).map((e) => ({ klasor: ["Ödevler", o.ad], ad: uzantili(e.ad, e.adres.match(/\.(\w{2,5})(?:[?#]|$)/)?.[1]), adres: e.adres, istek: e.adres.startsWith("https://learn.ieu.edu.tr/uploads/assignments/") && { kaynak: "odevEki", yol: new URL(e.adres).pathname } }))),
];
const hepsiniIndirDugmesi = (id) => { const n = inecekler(id).filter((f) => f.istek).length; return n > 0 && h`<p class="hepsini-indir">${inen?.ders === id ? h`<span role="status">İndiriliyor, ${inen.n} / ${inen.toplam}</span> <button type="button" class="yazi" id="indirmeyi-durdur" data-eylem="indirmeyi-durdur">Durdur</button>` : h`<button type="button" class="dugme ikincil" id="hepsini-indir" data-eylem="hepsini-indir" data-id="${id}" ${inen && h`disabled`}>${INDIR}Bütün dosyaları indir (${n})</button>`}</p>`; };
Object.assign(EYLEMLER, {
  "indirmeyi-durdur"() { if (inen) inen.dur = true; inen = null; odakIste = "hepsini-indir"; ciz(); },
  async "hepsini-indir"({ id }) {
    if (inen) return;
    const l = inecekler(id), istenen = l.filter((f) => f.istek), is = inen = { ders: id, n: 0, toplam: istenen.length, dur: false }, sira = kuyruk(3), adlar = new Set(); odakIste = "indirmeyi-durdur"; ciz();
    let giris = false;
    await Promise.all(istenen.map((f) => sira(async () => { if (is.dur || giris) return; try { f.bayt = await dosyaCek(f.istek); } catch (x) { giris ||= x.hal === "giris"; } is.n++; if (!is.dur) sessizCiz(); })));
    if (is.dur) return; inen = null; if (mesgul()) sessizCiz(); else { odakIste = "hepsini-indir"; ciz(); }
    if (giris) return bildir("IEULearn oturumun kapanmış. Giriş yapıp yeniden dene."); const inmeyen = l.filter((f) => !f.bayt); if (inmeyen.length === l.length) return bildir("Dosyalar indirilemedi. Biraz sonra yeniden dene.");
    const yollu = l.filter((f) => f.bayt).map((f) => { const yer = f.klasor.filter(Boolean).map(dosyaAdi).join("/"), [, ad, uz] = f.ad.match(/^(.*?)(\.\w{1,5})?$/); let yol = `${yer}/${f.ad}`; for (let i = 2; adlar.has(yol.toLowerCase()); i++) yol = `${yer}/${ad} (${i})${uz ?? ""}`; adlar.add(yol.toLowerCase()); return { yol, bayt: f.bayt }; });
    if (inmeyen.length) yollu.push({ yol: "İnmeyenler.txt", bayt: new TextEncoder().encode(`Bunlar indirilemedi ya da yalnızca bağlantı. Tarayıcıda açabilirsin.\r\n\r\n${inmeyen.map((f) => `${f.klasor.filter(Boolean).join(" / ")} / ${f.ad}\r\n${f.adres}`).join("\r\n\r\n")}\r\n`) });
    await dosyaIndir(`${dosyaAdi(dersBul(id).kod)}.zip`, zipYap(yollu), "application/zip", inmeyen.length ? ` ${inmeyen.length} dosya inmedi, listesi zip’in içindeki İnmeyenler.txt’de.` : "");
  },
});
const haftaAraligi = (x) => h`${gunEtiketi(x.bas, x.bas.getMonth() === x.son.getMonth() ? x.bas.getDate() : gunAy(x.bas))}–${gunEtiketi(x.son, gunAy(x.son))}`;
const adetler = (l) => { const n = topla(l, (x) => x.dosyalar.length); return n ? `${n} dosya` : ""; };
function haftaKutusu(id, x, bu) {
  const say = adetler([x]), yeni = x.dosyalar.some((o) => dersteYeni(id, o)), dolu = !!say || x.aciklama.length > 0;
  const bas = h`<span class="hafta-no"><span class="gizli">Hafta </span>${x.no}</span><span class="govde"><strong>${x.konu ?? `${x.no}. hafta`}</strong><small>${haftaAraligi(x)}${x.no === bu && h`, <strong>bu hafta</strong>`}</small></span><small class="sag">${say}${yeni && h` <b>yeni</b>`}</small>`;
  const sinif = `hafta-satiri${x.no === bu ? " bu" : x.no > bu ? " ileri" : ""}`;
  if (!dolu && !x.hazirlik && x.no !== bu) return h`<div class="kutu ${sinif}"><div class="bos-hafta">${bas}</div></div>`;
  // Gelecek haftanın okuması dersten önce gerekiyor, o yüzden açık gelir.
  return kutu(`${id}:${x.no}`, x.no === bu || (x.no === bu + 1 && !!x.hazirlik), bas, h`${x.hazirlik && h`<p class="hazirlik">${IKON.dersler}<span><strong>Derse hazırlık</strong> ${x.hazirlik}</span></p>`}${notlari(x.aciklama)}${!say && (x.aciklama.length || (x.hazirlik && x.no !== bu)) ? "" : say ? h`<ul class="satirlar icerik">${x.dosyalar.map((f) => dosyaSatiri(id, f, x.konu))}</ul>` : bos(["ieulearn"], "Henüz dosya yok.")}`, sinif);
}
// Liste takvimle kendiliğinden kayar: bir önceki haftadan başlar, daha eskiler üstte tek satırda toplanır.
function haftalikKonular(id, { haftalar }) {
  if (!haftalar.length) return false;
  const bu = haftaNo(SIMDI), ilk = bu > 3 ? bu - 1 : 1, eski = haftalar.slice(0, ilk - 1), satir = (l) => l.map((x) => haftaKutusu(id, x, bu));
  return kart("Haftalık konular", h`${dersBul(id).konusuz && h`<p class="soluk">Konular ders kataloğundan ${dersBul(id).konusuz}.</p>`}${eski.length > 0 && kutu(`${id}:eski`, false, h`<span class="govde"><strong>Geçen haftalar</strong><small>1–${eski.length}. hafta</small></span><small class="sag">${adetler(eski)}</small>`, satir(eski), "eskiler")}${satir(haftalar.slice(ilk - 1))}`,
    haftaKonulari(id).length > 0 && dersBul(id).izlence && dis(dersBul(id).izlence, "Ders izlencesi"), "konular");
}
const kaynakKarti = (id) => { const { kitap, onerilen } = kaynaklar(id), satir = (tur) => (k) => h`<li>${IKON.dersler}<span class="govde"><strong>${k}</strong><small>${tur}</small></span></li>`; return kitap.length + onerilen.length > 0 && kart("Kaynaklar", h`<ul class="satirlar icerik">${kitap.map(satir("Ders kitabı"))}${onerilen.map(satir("Önerilen"))}</ul>`, null, "konular"); };
const digerDosyalar = (id, { haftalar, diger }) => diger.length > 0 && kart(haftalar.length ? "Diğer dosyalar" : "Dosyalar", h`<p class="soluk">${haftalar.length ? "Hocanın bir haftaya bağlamadığı içerikler, kendi başlıklarıyla." : "Hocanın kendi başlıklarıyla."}</p>
  ${diger.filter(([, x]) => x.dosyalar.length || x.aciklama.length).map(([ad, x], i) => kutu(`${id}:d:${ad}`, i === 0, h`<span class="govde"><strong>${ad}</strong></span><small class="sag">${x.dosyalar.length > 0 && `${x.dosyalar.length} dosya`}</small>`, h`${notlari(x.aciklama)}${x.dosyalar.length > 0 && h`<ul class="satirlar icerik">${x.dosyalar.map((f) => dosyaSatiri(id, f, ad))}</ul>`}`))}`, null, "konular");

// Türler karışmasın: geciken, yapılacak ve sınav ayrı başlıkta; her satırın solunda günü var, tarihler alt alta okunur.
const ayKisa = bicim({ month: "short" });
const acele = (t) => !!t && gunFarki(t) <= 1;
const gunKutusu = (t) => h`<span class="gun-kutusu" aria-hidden="true">${t ? h`<b>${new Date(t).getDate()}</b>${ayKisa(t)}` : h`<b>?</b>`}</span>`;
// dersli: bütün derslerin listesinde dersin adı da yazar, "Listeye dön" için kimliği olur.
function isSatiri(i, dersli = false) {
  if (i.tur === "Kendi") return h`<li class="${acele(i.t) ? "acele" : ""}">${gunKutusu(i.t)}<span class="govde"><a href="${isAdresi(i)}" ${dersli && h`id="is-${i.oge.id}"`}>${i.ad}</a><small><span class="gizli">${gunAy(i.t)} </span>${dersli && i.ders ? h`<strong>${dersBul(i.ders).kisa}</strong>` : "Senin eklediğin"}${i.oge.saat && `, ${i.oge.saat}`}</small><small class="sure">${kendiKalani(i)}</small></span></li>`;
  const test = i.tur === "Test", gec = gecti(i.oge.bitis ?? i.t) && !test, acilacak = test && !gecti(i.oge.acilis);
  return h`<li class="${gec ? "gec" : acele(i.t) ? "acele" : ""}">${gunKutusu(i.t)}<span class="govde"><a href="${isAdresi(i)}" ${dersli && h`id="is-${isKimligi(i)}"`}>${i.ad}</a><small>${dersli && h`<strong>${grupBul(i.ders).kisa}</strong>, `}${neZaman(i.t, (t) => zaman(t, h`<span class="gizli">${gunAy(t)} </span>${i.oge.saat === "" ? "saati yazmıyor" : i.oge.saat ?? h`<span class="tek">${saatYaz(t)}${bitisi(i.oge.bitis)}</span>`}`))}${i.tur === "Sınav" ? h`, ${i.oge.yer ?? "derslik belli değil"}${!dersli && agirlikSozu(i.oge)}` : test && !i.oge.acilis ? `, ${kucuk(i.oge.etiket)}` : test && `, ${acilacak ? `açılış ${anMetni(i.oge.acilis)}` : "test açık"}`}${yeniYazisi(i.ders, i.oge)}</small>${i.t && h`<small class="sure">${gec ? `Gecikti, ${-gunFarki(i.t)} gün önceydi` : gecti(i.t) ? "saati geldi" : kalan(i.t)}</small>`}</span></li>`;
}
// Başlığı "Finaller" ya da "Ara sınavlar": satırda ders öne çıkar, ağırlık yazmaz (dersin sayfasında).
const yerSozu = (yer) => (yer ? h`, ${yer.split(", ").map((x, n) => h`${n > 0 && ", "}<span class="${x.length < 12 ? "tek" : ""}">${x}</span>`)}` : ", derslik belli değil");
const sinavSatiri = (i) => h`<li class="${acele(i.t) ? "acele" : ""}">${gunKutusu(i.t)}<span class="govde"><a href="${isAdresi(i)}" id="is-${isKimligi(i)}">${grupBul(i.ders).kisa}</a><small>${i.ad !== i.oge.tur && `${i.ad}, `}${zaman(i.t, h`<span class="gizli">${gunAy(i.t)} </span>${buyuk(gunAdi(i.t))} <span class="tek">${saatYaz(i.t)}${bitisi(i.oge.bitis)}</span>`)}${yerSozu(i.oge.yer)}${yeniYazisi(i.ders, i.oge)}</small>${acele(i.t) && h`<small class="sure">${gecti(i.t) ? "saati geldi" : kalan(i.t)}</small>`}</span></li>`;
const agirlikSozu = (s) => s.oran != null && h`, <span class="tek">ağırlığı %${sayi(s.oran)}</span>`;
const tarihsizListesi = (l, dersli) => h`<ul class="satirlar">${l.map((s) => h`<li><span class="govde">${dersli ? h`<a href="#ders/${s.ders}">${s.ad}</a>` : h`<strong>${s.ad}</strong>`}<small>${dersli && `${dersBul(s.ders).kisa}, `}${s.yazi ? `OBS’de yazan: ${s.yazi}` : "tarihi açıklanmadı"}${!dersli && agirlikSozu(s)}</small></span></li>`)}</ul>`;
function bitenKutusu(id) {
  const l = [...teslimEdilenler(id), ...kapananOdevler(id), ...testler(id).filter(testKapali)].map(isYap).sort((a, b) => (b.t ?? 0) - (a.t ?? 0));
  return l.length > 0 && kutu(`${id ?? "takvim"}:biten`, false, h`<span class="govde">Bitenler, ${l.length}</span>`, h`<ul class="satirlar">${l.map((i) => h`<li><span class="govde"><a href="${isAdresi(i)}" ${!id && h`id="is-${isKimligi(i)}"`}>${i.ad}</a><small>${!id && `${grupBul(i.ders).kisa}, `}${testMi(i.oge) ? testDurumu(i.oge) : odevDurumu(i.oge)}, ${neZaman(i.t, (t) => h`${!i.oge.etiket && "son tarih "}${zaman(t, gunAy(t))}`)}</small></span></li>`)}</ul>`);
}
function dersIsleri(id) {
  const gruplar = [["Gecikti", gecikenOdevler(id).map(isYap)], ["Yapılacak", isler(id)], ["Sınavlar", siradakiler(id).filter((i) => i.tur === "Sınav")], ["Senin eklediklerin", siradakiler(id).filter((i) => i.tur === "Kendi")]].filter(([, l]) => l.length), tarihsiz = tarihsizSinavlar(id);
  return kart("Ödevler ve sınavlar", h`${tarihKutulari(id)}${gruplar.length ? gruplar.map(([ad, l]) => h`<h3>${ad} <span>${l.length}</span></h3><ul class="satirlar">${l.map((i) => isSatiri(i))}</ul>`) : !tarihsiz.length && bos(["ieulearn", "obs"], "Yaklaşan bir şey yok.")}
    ${tarihsiz.length > 0 && h`<h3>Tarihi açıklanmayan sınavlar <span>${tarihsiz.length}</span></h3>${tarihsizListesi(tarihsiz)}`}
    ${bitenKutusu(id)}`, null, "isler");
}
const panoptoKlasoru = (klasor) => (klasor ? `https://panopto.ieu.edu.tr/Panopto/Pages/Sessions/List.aspx#folderID="${klasor}"` : SISTEMLER.panopto.adres);
// Dersin video kayıtları, yalnızca uygulamada. Oynatan Panopto'nun gömülü sayfası: nerede kalındığını da o yazar. Yarım kalan kaldığı yerden başlar.
const oynatici = (k) => `https://panopto.ieu.edu.tr/Panopto/Pages/Embed.aspx?id=${encodeURIComponent(k.id)}&autoplay=true&offerviewer=false&showbrand=false${k.ilerleme > 0 && k.ilerleme < 100 ? `&start=${k.konum}` : ""}`;
let videoOynadi = true; // uygulamada son açılan video ilerledi mi (uygulama.js, "videoIzi")
function sayfaKayitlar(d) {
  const l = kayitlar(d.id), aylar = Object.entries(Object.groupBy(l, (k) => k.tarih.slice(0, 7))), son = l.filter((k) => k.ilerleme > 0 && k.ilerleme < 100)[0];
  const satir = (k) => h`<li>${OYNAT}<span class="govde">${dis(oynatici(k), k.ad)}<small>${zaman(k.tarih, `${gunAy(k.tarih)} ${saatYaz(k.tarih)}`)}, ${sureYaz(k.sure)}<br>${izlemeDurumu(k)}</small></span></li>`;
  return h`<header class="bas ders-bas">${rozet(d.id)}<div><h1 id="baslik" tabindex="-1">Kayıtlar</h1><p><a class="dis" href="#ders/${d.id}">${d.ad}</a></p></div></header>${not(["panopto"])}${RAPOR && izler.has("video") && !videoOynadi && h`<p class="soluk">Video oynamadı mı? Raporda videonun adı yok. <button type="button" class="yazi" id="tanilama" data-eylem="tanilama">Teknik raporu kopyala</button></p>`}
    ${son && kart("Yarım kalan", h`<ul class="satirlar">${satir(son)}</ul>`)}
    ${kart(l.length ? `${l.length} kayıt` : "Kayıtlar", l.length ? aylar.map(([ay, k], i) => kutu(`${d.id}:kayit:${ay}`, i === 0, h`<span class="govde"><strong>${buyuk(ayYil(`${ay}-01`))}</strong>, ${k.length}</span>`, h`<ul class="satirlar">${k.map(satir)}</ul>`)) : bos(["panopto"], "Bu dersin kaydı yok."), dis(panoptoKlasoru(l[0]?.klasor), "Panopto’da aç", "yazi"))}`;
}
// Üst şerit: sıradaki teslim ve üç düğme. Durum yazısı düğmenin içinde. Panopto dersin klasörünü açar, kayıtlar burada sıralanmaz: listede öteki şubelerinki de var.
function dersUstu(id) {
  const ilk = isler(id)[0], geciken = gecikenOdevler(id), y = devamsizlik(id), m = mesajlar({ ders: id }), yeni = m.filter(okunmadi).length, klasor = kayitlar(id)[0]?.klasor;
  const ic = (ikon, ad, alt) => h`${ikon}<span><strong>${ad}</strong>${alt && h`<small>${alt}</small>`}</span>`;
  return h`<div class="ders-ust"><section class="buyuk"><h2>Sıradaki teslim</h2>${ilk ? h`<p class="iri"><a href="${isAdresi(ilk)}">${ilk.ad}</a></p><p>${ilk.tur === "Test" && `${ilk.oge.etiket ?? "Test"}, `}${neZaman(ilk.t)}${ilk.t && `, ${kalan(ilk.t)}`}</p>` : bos(["ieulearn"], "Bekleyen teslim yok.")}${geciken.length > 0 && h`<p class="gecikmis"><strong>Gecikti:</strong> ${geciken.map((o, i) => h`${i > 0 && ", "}<a href="${isAdresi(isYap(o))}">${o.ad}</a>`)}</p>`}</section>
    <nav aria-label="Bu dersin bölümleri"><a class="kart" href="#mesajlar/${id}" data-odak="grup-${id}">${ic(IKON.mesajlar, "Mesajlar", m.length ? h`${m.length} mesaj${yeni > 0 && h`, <b>${yeni} okunmadı</b>`}` : okunmus("ieulearn") || okunmus("webmail") ? "Bekleyen yok" : "Okunmadı")}</a>
      <a class="kart${sinirda(y) ? " sinirda" : ""}" href="#devamsizlik">${ic(IKON.devamsizlik, "Devamsızlık", y.uyusmaz ? h`<span class="kirmizi">${kalanSaat(y)}</span>` : kalanSaat(y))}</a>
      ${UYGULAMA ? h`<a class="kart" href="#ders/${id}/kayitlar">${ic(OYNAT, "Panopto")}</a>` : dis(panoptoKlasoru(klasor), ic(OYNAT, "Panopto"), "kart")}</nav></div>`;
}
// IEULearn hocanın adresini de veriyor. Asistanlar izlenceden geliyor, orada adres yok: öğrenciye gelmiş maillerin göndereninden bulunur. Ad birebir tutmazsa adres gösterilmez, yanlış kişiye yazılmasın.
const adresBul = (ad) => (okunmus("webmail") ? MAILLER.find((m) => ayniAd(m.kimden, ad))?.adres : null) ?? null;
const egitmenler = (id) => { const hoca = dersBul(id).egitmenler ?? []; return [...hoca.map((e) => ({ ad: e.ad, gorev: hoca.length > 1 ? "Eğitmen" : "Dersin hocası", adres: e.mail ?? adresBul(e.ad) })), ...(ASISTANLAR[id] ?? []).map((ad) => ({ ad, gorev: "Asistan", adres: adresBul(ad) }))]; };
const egitmenKarti = (id) => egitmenler(id).length > 0 && kart("Eğitmenler", h`<ul class="satirlar egitmenler">${egitmenler(id).map((e) => h`<li><span class="govde"><strong>${e.ad}</strong><small>${e.gorev}${e.adres ? h`<br><span class="adres">${e.adres}</span>` : okunmus("webmail") ? ", adresi maillerinde bulunamadı" : ", adres için Webmail gerekli"}</small></span>${e.adres ? dis(`https://zcstd.izmirekonomi.edu.tr/?view=compose&to=${encodeURIComponent(e.adres)}`, h`Mail yaz<span class="gizli">: ${e.ad}</span>`, "dugme ikincil") : dis("https://zcstd.izmirekonomi.edu.tr/?view=compose", h`Webmail’de ara<span class="gizli">: ${e.ad}</span>`, "yazi")}</li>`)}</ul>`);
const konuMetni = (ders) => dersler().filter((d) => !ders || d.id === ders).flatMap((d) => [...egitmenler(d.id).map((e) => `- ${d.kod} ${d.ad} | ${kucuk(e.gorev)} ${e.ad} | ${e.adres ?? "adresi bilinmiyor"}`), ...Object.entries({ kitap: "ders kitabı", onerilen: "önerilen kaynak" }).flatMap(([k, tur]) => kaynaklar(d.id)[k].map((x) => `- ${d.kod} ${d.ad} | ${tur} | ${x}`)), ...(d.konusuz ? [`- ${d.kod} ${d.ad} | haftalık konular ders kataloğundan ${d.konusuz}`] : []),
  ...dersIcerigi(d.id).haftalar.filter((x) => x.konu).map((x) => `- ${d.kod} ${d.ad} | ${x.no}. hafta, ${gunYaz(x.bas)} ile ${gunYaz(x.son)} arası | ${x.konu}${x.hazirlik ? ` | derse hazırlık: ${x.hazirlik}` : ""}`)]);

// Öğrencinin ders için yazdığı düz metin. durum.defter: ders → metin. Her harfte saklanır: sekme hemen kapansa da son yazılan kalır.
let defterYazildi = 0;
const defterKarti = (id) => kart("Ders defteri", h`<textarea id="defter" data-ders="${id}" rows="4" aria-label="Ders defteri" placeholder="Bu ders için aklında kalsın istediklerin. Yazdıkça kaydedilir.">
${durum.defter?.[id]}</textarea>`); // başındaki satır sonunu tarayıcı atar, yoksa öğrencinin boş ilk satırını atardı
const defteriYaz = (e) => degistir((d) => { if (e.value) (d.defter ??= {})[e.dataset.ders] = e.value; else delete d.defter?.[e.dataset.ders]; });
document.addEventListener("input", ({ target: e }) => { if (e.id === "defter") { defterYazildi = Date.now(); defteriYaz(e); } });
// Başka sekmeden ya da cihazdan gelen metin alana girer. Son on saniyede yazıldıysa buradaki geçer.
function defteriEsitle() {
  const e = document.getElementById("defter"), yeni = e && (durum.defter?.[e.dataset.ders] ?? ""); if (!e || e.value === yeni) return;
  if (document.activeElement === e && Date.now() - defterYazildi < 1e4) return defteriYaz(e);
  const { selectionStart, selectionEnd } = e; e.value = yeni; e.setSelectionRange(selectionStart, selectionEnd);
}

function sayfaDers(id, alt) {
  const d = dersBul(id);
  if (!d) return sayfaDersler();
  if (alt === "kayitlar") return sayfaKayitlar(d);
  const icerik = dersIcerigi(id);
  if (gorulmemis(id)) degistir((x) => { (x.gorulen ??= {})[id] = { once: gorulduMu(id), simdi: new Date(+SIMDI - dilimFarki(SIMDI)).toISOString() }; });
  return h`<header class="bas ders-bas">${rozet(id)}<div><h1 id="baslik" tabindex="-1">${d.ad}</h1><p>${[d.kod, d.sube && `${d.sube}. şube`, d.program > 0 && "çift ana dal"].filter(Boolean).join(", ")}</p>${yeniSatiri(id)}</div></header>${not(["ieulearn", "obs", "webmail"])}${dersUstu(id)}
    <div class="ders-duzen">${dersIsleri(id)}${defterKarti(id)}<div class="ders-icerik" data-ders="${id}">${hepsiniIndirDugmesi(id)}${haftalikKonular(id, icerik)}${kaynakKarti(id)}${digerDosyalar(id, icerik)}</div>${egitmenKarti(id)}${dersNotlari(d, "Notlar")}</div>`;
}
const sayfaDersler = () => h`${baslik("Dersler")}${derssiz() || h`<ul class="kart satirlar">${dersler().map((d) => h`<li>${rozet(d.id)}<span class="govde"><a href="#ders/${d.id}">${d.ad}</a><small>${d.kod}${gorulmemis(d.id) > 0 && h`, <strong>${gorulmemis(d.id)} yeni</strong>`}</small></span></li>`)}</ul>`}`;

// ---------- Ayarlar ----------
// Gruplu satırlar: solda simge, ortada ad ve tek satırlık not, sağda durum ya da düğme. Tek iş yapan satırın tamamı düğme ya da bağlantıdır.
const ayarGrubu = (ad, satirlar, alt, sinif = "") => h`<section><h2>${ad}</h2><ul class="kart satirlar ${sinif}">${satirlar}</ul>${alt}</section>`;
const ayarIci = (simge, ad, aciklama, sag) => h`${simge}<span class="govde"><strong>${ad}</strong>${aciklama && h`<small>${aciklama}</small>`}</span>${sag && h`<span class="sag">${sag}</span>`}`;
const ayarDugmesi = (eylem, simge, ad, aciklama, ek) => h`<li><button type="button" id="${eylem}" data-eylem="${eylem}" ${ek}>${ayarIci(simge, ad, aciklama)}</button></li>`;
const TEMALAR = [["otomatik", "Otomatik"], ["acik", "Açık"], ["koyu", "Koyu"]];
const sayfaAyarlar = () => h`${baslik("Ayarlar")}
  ${ayarGrubu("Bağlı sistemler", h`${Object.keys(SISTEMLER).map(durumBilgisi).map((d) => h`<li data-durum="${okuma.sistem[d.id]}">${ayarIci(SISTEM_IKON[d.id], d.ad, h`${d.sorunlu ? h`${d.neden}${d.eylem}` : d.ne}${d.id === "obs" && okuma.eskiKayit && h`<br>Eski kaydın gösterilmiyor: ${okuma.eskiKayit}`}`, h`<strong class="${d.sorunlu ? "sorun" : okuma.sistem[d.id] === "guncel" && "iyi"}">${d.etiket}</strong><small>${d.son ? h`${zaman(d.son)}${okuma.kimden?.[d.id] && `, ${okuma.kimden[d.id]}dan`}` : "Hiç okunmadı"}</small>`)}</li>`)}${ayarDugmesi("yenile", IKON.yenile, yenileniyor ? "Yenileniyor…" : "Şimdi yenile", null, yenileniyor && h`disabled`)}`, tanilamaDugmesi(), "sistemler")}
  ${ayarGrubu("Görünüm", h`<li>${ayarIci(IKON.tema, "Tema")}<span class="secenek" role="group" aria-label="Tema">${TEMALAR.map(([id, ad]) => h`<button type="button" id="tema-${id}" data-eylem="tema" data-id="${id}" aria-pressed="${String(durum.tema === id)}">${ad}</button>`)}</span></li>`)}
  ${UYGULAMA && girisKarti()}
  ${senkronKarti()}
  ${ayarGrubu("Verilerin", h`${ayarDugmesi("yedek-al", INDIR, "Yedek al", "Yalnızca senin yazdıkların ve eklediğin arkadaş kodları. Okuldan gelen notlar ve mailler içinde yok.")}${ayarDugmesi("yedek-yukle", IKON.yukle, "Yedekten geri yükle")}<li><a href="#ai">${ayarIci(IKON.metin, "Düz metin", "Kopyala ya da yapay zekaya okut", OK)}</a></li>`, h`<input type="file" id="yedek-dosya" accept=".json,application/json" hidden>`)}
  <a class="surpriz" href="#dusun">${IKON.surpriz}<span class="gizli">Sürpriz</span></a>`;

// Sürpriz (#dusun): metin dusun.js'te. Aynı sayfa yeniden çizilince baştan belirmez.
const dusunYazi = (s) => s.split(/\^(\d)|_([^_]+)_/).map((x, i) => i % 3 === 0 ? x : x && (i % 3 === 1 ? h`<sup>${x}</sup>` : h`<em>${x}</em>`));
const sayfaDusun = () => h`<article class="dusun${suAnki !== "dusun" ? " belir" : ""}">${baslik("Okullarımız Bize Düşünmeyi Öğretmelidir!")}
  <div><p class="kunye">E. V. İlyenkov</p>${DUSUN.map((p) => p[0] === ">" ? h`<blockquote>${dusunYazi(p.slice(1))}</blockquote>` : p[0] === "*" ? h`<p class="dipnot">${dusunYazi(p)}</p>` : h`<p>${dusunYazi(p)}</p>`)}
  <h2>Notlar</h2><ol>${DUSUN_NOTLARI.map((n) => h`<li>${dusunYazi(n)}</li>`)}</ol>
  <p class="kunye">Çeviren: Siyaveş Azeri. İdealin Diyalektiği, Yordam Kitap, 2020.</p></div></article>`;

// Yedek: yalnızca öğrencinin kendi kayıtları. Geri yüklerken tanınmayan alan alınmaz, türü tutmayan dosya hiç yüklenmez.
const YEDEK_TURU = "oasis-yedek", YEDEK_ALANLARI = { tema: "string", okunan: "array", biten: "array", sessiz: "object", yoklama: "object", sinir: "object", agirlik: "object", yokSecim: "object", ekDers: "array", dersYok: "array", sinavSecim: "object", yildiz: "array", yildizBilgi: "object", akademikTur: "string", kulup: "object", etkinlik: "object", tarihler: "object", planlar: "array", plan: "string", etkiTuru: "string", aktsSinir: "string", defter: "object", donemPlani: "object", planAyari: "object", arkadaslar: "object", doluSaat: "object" };
const turu = (x) => (Array.isArray(x) ? "array" : x === null ? "null" : typeof x);
function yedekOku(yazi) {
  let y; try { y = JSON.parse(yazi); } catch { return null; }
  if (y?.tur !== YEDEK_TURU || y.surum !== 1 || turu(y.kayit) !== "object") return null;
  const l = Object.entries(YEDEK_ALANLARI).filter(([ad]) => ad in y.kayit), k = adlariTasi(Object.fromEntries(l.map(([ad]) => [ad, y.kayit[ad]])));
  const dizi = (x) => (x ?? []).every((v) => typeof v === "string"), sayiMi = (v) => Number.isFinite(v);
  if (l.some(([ad, tur]) => turu(k[ad]) !== tur) || ![k.okunan, k.biten, k.yildiz, k.dersYok].every(dizi) || !(k.ekDers ?? []).every((e) => typeof e?.ders === "string" && /^\d{4}-\d\d-\d\d$/.test(e.gun) && !isNaN(new Date(`${e.gun}T00:00`)) && TELAFI_SAATLERI.includes(e.bas) && Number.isInteger(e.saat) && e.saat > 0 && e.saat < 7) || !Object.entries(k.tarihler ?? {}).every(([id, x]) => /^[\da-f-]{36}$/.test(id) && typeof x?.ad === "string" && !!x.ad.trim() && gecerliGun(x.gun) && /^(([01]\d|2[0-3]):[0-5]\d)?$/.test(x.saat) && typeof x.ders === "string" && ["string", "undefined"].includes(typeof x.not)) || !Object.values(k.sinir ?? {}).every(sayiMi) || ![k.sessiz, k.defter].every((x) => Object.values(x ?? {}).every((v) => typeof v === "string")) || !Object.values(k.yoklama ?? {}).every((v) => turu(v?.gun) === "object" && sayiMi(v.elle))
    || !Object.values(k.agirlik ?? {}).every((v) => turu(v) === "object") || !(k.planlar ?? [{ id: "p1", ders: {}, tekrar: {} }]).every((p) => typeof p?.id === "string" && turu(p.ders) === "object" && turu(p.tekrar) === "object") || k.planlar?.length === 0 || !donemPlani.gecerliMi(k.donemPlani ?? {}) || !donemPlani.ayarGecerliMi(k.planAyari ?? {}) || !donemPlani.arkadasGecerliMi(k.arkadaslar ?? {}) || !donemPlani.doluGecerliMi(k.doluSaat ?? {})) return null;
  return k;
}
EYLEMLER["yedek-al"] = () => dosyaIndir(`orb-yedek-${isoGun(SIMDI)}.json`, JSON.stringify({ tur: YEDEK_TURU, surum: 1, tarih: isoAn(SIMDI), kayit: Object.fromEntries(Object.keys(YEDEK_ALANLARI).filter((ad) => durum[ad] !== undefined).map((ad) => [ad, durum[ad]])) }, null, 1), "application/json");
EYLEMLER["yedek-yukle"] = () => document.getElementById("yedek-dosya").click();
document.addEventListener("change", async ({ target: e }) => {
  if (e.id !== "yedek-dosya" || !e.files[0]) return;
  const k = yedekOku(await e.files[0].text()), eski = structuredClone(durum); e.value = "";
  if (!k) return bildir("Bu dosya bir Orb yedeği değil. Hiçbir şey değişmedi.");
  const yaz = (x) => degistir((d) => { for (const ad of Object.keys(YEDEK_ALANLARI)) delete d[ad]; Object.assign(d, x); });
  yaz({ ...yeniDurum(), ...k }); ciz(); bildir("Yedek geri yüklendi. Önceki kayıtların yerini aldı.", () => yaz(eski));
});

const SAYFALAR = { bugun: ["Bugün", sayfaBugun], mesajlar: ["Mesajlar", sayfaMesajlar], takvim: ["Takvim", sayfaTakvim], devamsizlik: ["Devamsızlık", sayfaDevamsizlik], notlar: ["Notlar", sayfaNotlar],
  ders: ["Dersler", sayfaDers], dersler: ["Dersler", sayfaDersler], ayarlar: ["Ayarlar", sayfaAyarlar], ai: ["Düz metin", sayfaDuzMetin], dusun: ["Düşünmek", sayfaDusun] };
EYLEMLER.tema = ({ id }) => { degistir((d) => { d.tema = id; }); ciz(); };
EYLEMLER["butun-gunler"] = (_, e) => { butunGunler = !butunGunler; odakIste = e.id; ciz(); };
// Dar ekranda tablo yana kayıyor: bugün ya da açık öğe görünür başlasın, hafta sonuna doğru pazartesi günü açılmasın.
function cizildi() { kartlariIzle(); bagliDersler(); for (const e of kok.querySelectorAll(".tablo")) { const g = e.querySelector("[aria-current]") ?? e.querySelector(".bugun"); if (g) { const a = e.getBoundingClientRect(), b = g.getBoundingClientRect(); if (b.right > a.right) e.scrollLeft += b.right - a.right + 12; } } }
// Aynı listede başka öğe açılınca liste yerinde kalır.
const sayfaKimligi = (yol) => { const [yer, ...son] = yol.split("/"); return yer === "mesajlar" ? mesajAdresi(son).yol : yer === "devamsizlik" ? yer : yer === "takvim" && !["akademik", "plan"].includes(son[0]) ? `takvim/${son[0] === "kulupler" ? son[0] : "ay"}` : yol; };
function sayfayiCiz(yol) {
  if (yol[0] !== "notlar" || !["mufredat", "plan"].includes(yol[1])) { senaryoAcik = false; mufredatSuz = "hepsi"; } if (yol[0] !== "ayarlar") ayirSoruluyor = false;
  const yer = Object.hasOwn(SAYFALAR, yol[0]) ? yol[0] : "bugun", [ad, sayfa] = SAYFALAR[yer], ders = yer === "ders" && dersBul(yol[1]);
  const govde = iskelet(yer, ders?.id, sayfa(...yol.slice(1)));
  return { baslik: mesajDurumu().acik?.baslik ?? (yer === "takvim" && isBul(yol[3])?.ad || null) ?? (ders ? ders.ad : ad), govde };
}
// Okurken "Bitti" sıradaki mesajı açar, listeden "Bitti" listede kalır.
function bittiSonrasi(id, sonraki, listeden) {
  const { acik, yol } = mesajDurumu();
  if (listeden || !sonraki) odakIste = sonraki ? `mesaj-${sonraki}` : "baslik";
  if (acik && [].concat(id).includes(acik.id)) location.hash = !listeden && sonraki ? `${yol}/${sonraki}` : yol; else ciz();
}
function sinirYazildi(id, y) { for (const k of kok.querySelectorAll(`[data-sayac="${CSS.escape(id)}"]`)) { k.classList.toggle("sinirda", sinirda(y)); k.querySelector(".kalan").textContent = kalanSaat(y); k.querySelector(".cubuk").outerHTML = yokCubugu(y); } }
// Toplam zaten tıklanan yerde değişiyor: bildirim yerine yalnızca ekran okuyucuya söylenir.
function yoklamaBildir(metin, geri) { if (!chrome.runtime?.id) return bildir(metin); /* saklanamadı, bunu herkes görmeli */ yoklamaGeri = geri ?? null; document.getElementById("bildirim").innerHTML = ""; soyle.textContent = metin; }
const soyle = document.createElement("p"); soyle.className = "gizli"; soyle.setAttribute("role", "status"); document.body.append(soyle);
// Dar ekranda seçilen günün dersleri takvimin altında kalıyor, görünür yap.
addEventListener("hashchange", () => { if (yoklamaGeri) { yoklamaGeri = null; ciz(); } if (/^devamsizlik\/.{10}$/.test(adres()) && matchMedia("(max-width: 72rem)").matches) document.getElementById("gun-baslik")?.scrollIntoView({ block: "nearest" }); });
// Dar ekranda ayrıntı ayın altında açılıyor, görünür yap.
const ayrintiyaKaydir = () => { if (matchMedia("(max-width: 79rem)").matches) kok.querySelector(".ay-duzen > .okuma")?.scrollIntoView(); };
addEventListener("hashchange", ayrintiyaKaydir);
document.addEventListener("click", (o) => { const a = o.target.closest("a[data-odak]"); if (a) odakIste = a.dataset.odak; });
document.addEventListener("keydown", (o) => {
  const satir = o.target.closest?.("[data-mesaj]");
  if (satir && (o.key === "ArrowDown" || o.key === "ArrowUp")) { const l = satirlar(), n = l[l.indexOf(satir) + (o.key === "ArrowDown" ? 1 : -1)]; if (n) { o.preventDefault(); n.querySelector("a").focus(); } }
});
basla();
