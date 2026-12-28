// Okul sistemlerini okur: hangi sayfalar, hangi sırayla, ne saklanacak. Her okuma eski kaydı alır, yenisini döner; okunamayan bölümün eskisi kalır ve adı "eksik"e yazılır.
// Saklananlar okulun verdiği haliyle durur, arayüzün biçimine kur.js çevirir.

// hal: "giris", "ulasilamadi", "okunamadi", "izin", "kapali", "dolu" (OBS'de başka bir sayfa açık), "dil" (site Türkçe açık değil), "donem" (OBS istenen dönemi sunmuyor) ya da "eklenti" (eklenti güncellenmiş, bu sayfa eskisinde kalmış)
class Sorun extends Error { constructor(hal, eksik = "") { super(hal); this.hal = hal; this.eksik = eksik; } }
// Waterfox arka planı 30 sn olaysız kalınca uyutuyor, beklenen cevap da kayboluyor. OBS'nin bazı cevapları daha uzun sürüyor, cevap gelene kadar arada seslenilir.
async function sor(istek) { if (ornek) return { hata: "ag" }; const uyanik = setInterval(() => chrome.runtime.sendMessage({ kaynak: "ses" }).catch(() => {}), 10000); try { return await chrome.runtime.sendMessage(istek); } finally { clearInterval(uyanik); } }
// Uygulamadaki teknik rapor (yenile.js, "tanilama") için her isteğin son sonucu, yalnızca bellekte. Kişisel hiçbir şey girmez: sayfanın yazısı, sorgu, sayılar, uzun ya da adres içeren yol parçaları atılır.
const izler = new Map(), rakamsiz = (s) => s.replace(/\d/g, "#"), izYaz = (ad, x) => { if (RAPOR) izler.set(rakamsiz(ad), `${new Date().toLocaleTimeString("tr-TR")} ${x.filter(Boolean).join(", ")}`); };
const izYeri = (adres) => { let u; try { u = new URL(adres); } catch { return ""; } return u.host + u.pathname.replace(/(\/event-documents\/).*/, "$1…").split("/").map((x) => (x.length > 32 || /[%@]/.test(x) ? "…" : rakamsiz(x))).join("/"); }; // afişin adı hangi etkinliğe bakıldığını söyler: rapora girmez
function izBirak(ad, r) {
  if (!RAPOR) return; const { iz } = r ?? {}, metin = r?.metin ?? "";
  izYaz(ad, [r ? r.hata && `hata ${r.hata}` : "cevap yok", r?.durum && `HTTP ${r.durum}`, r?.adres && izYeri(r.adres), ...["eskimis", "dolu", "dondu", "mesgul"].filter((x) => r?.[x]), iz && `numara ${r.no ? "var" : "yok"}, sayfa ${iz.sayfa}, menü ${iz.menu}, imzalı ${iz.imzali}, geçiş ${iz.gecis}, çerçeve ${rakamsiz(iz.cerceve)}, menüde olmayan: ${iz.yok.join(" / ") || "yok"}`,
    ad === "panoptoAna" && r?.durum && `isAuthenticated ${okuPanopto.girisli(metin) ?? "yok"}`, /^obs\/(?!ek$)/.test(ad) && r?.durum && `bulunan: ${okuObs.isaretler(belge(r)).join(" / ") || "yok"}`]);
}
async function iste(kaynak, ek = {}) {
  let r; try { r = await sor({ kaynak, ...ek }); } catch { throw new Sorun("eklenti"); }
  izBirak(ek.sayfa ? `${kaynak}/${ek.sayfa}` : kaynak, r);
  if (!r) throw new Sorun("eklenti");
  if (r.hata) throw new Sorun({ izin: "izin", istek: "okunamadi", giris: "giris", kapali: "kapali", dolu: "dolu", dil: "dil", donem: "donem" }[r.hata] ?? "ulasilamadi");
  if (r.durum >= 500) throw new Sorun("ulasilamadi");
  return r;
}
// Dersin bir dosyası → baytları. Oturum kapanmışsa okul dosya yerine giriş sayfasını veriyor.
async function dosyaCek(istek) {
  const r = await iste(istek.kaynak, istek); if (/\/(login|auth)\b/i.test(new URL(r.adres).pathname)) throw new Sorun("giris");
  if (r.durum !== 200 || !r.b64 || (r.html && !istek.html)) throw new Sorun("okunamadi"); return Uint8Array.from(atob(r.b64), (c) => c.charCodeAt(0));
}
const belge = (r) => new DOMParser().parseFromString(r.metin, "text/html");
const jsonOku = (r) => { try { return JSON.parse(r.metin); } catch { return null; } };
// Aynı anda en çok n istek: okulun sitesi yorulmasın.
function kuyruk(n) {
  let acik = 0; const bekleyen = [];
  return async (f) => { if (acik >= n) await new Promise((r) => bekleyen.push(r)); acik++; try { return await f(); } finally { acik--; bekleyen.shift()?.(); } };
}
// Bölümlerin sonucu tek yerde toplanır. En ağır sorun sistemin hali olur.
const AGIRLIK = ["guncel", "okunamadi", "donem", "ulasilamadi", "dil", "dolu", "izin", "kapali", "giris", "eklenti"];
function toplayici() {
  const t = { hal: "guncel", eksikler: new Map() };
  // is: okuyucu, null dönerse okunamadı. eski: o zaman kalacak değer.
  t.bolum = async (ad, yer, eski, is) => {
    let hal = "okunamadi", tur; try { const x = await is(); if (x != null) return x; } catch (h) { if (!(h instanceof Sorun)) { console.error(ad, h); tur = h.name; } hal = h.hal ?? hal; }
    izYaz(`bölüm ${ad}`, [hal, tur]);
    if (AGIRLIK.indexOf(hal) > AGIRLIK.indexOf(t.hal)) t.hal = hal;
    t.eksikler.set(ad, [...(t.eksikler.get(ad) ?? []), ...(yer ? [yer] : [])]); return eski;
  };
  t.eksik = () => [...t.eksikler].map(([ad, yerler]) => (yerler.length ? `${ad} (${[...new Set(yerler)].join(", ")})` : ad)).join(", ");
  return t;
}

// ---------- IEULearn ----------
async function learn(kaynak, ek) {
  const r = await iste(kaynak, ek), b = belge(r);
  if (/^\/login\b/.test(new URL(r.adres).pathname) || r.durum === 401 || okuIeulearn.girisMi(b)) throw new Sorun("giris");
  return r.durum === 200 ? b : null;
}
const learnOku = async (okuyucu, kaynak, ek) => { const b = await learn(kaynak, ek); return b && okuIeulearn[okuyucu](b); };
// Okuyucular Türkçe yazıları tanıyor. İngilizce sayfada son teslimi okunamayan ödev "tarihi yok" gibi görünürdü, bu yüzden hiç okunmaz.
async function panelOku() { const b = await learn("panel"); if (b?.documentElement.lang && !/^tr/i.test(b.documentElement.lang)) throw new Sorun("dil"); const p = b && okuIeulearn.panel(b); if (!p) throw new Sorun("okunamadi"); return p; }
const acikNumara = (p) => p.numaralar.find((n) => n.acik)?.no ?? "tek";
const GUN = 864e5, eskidi = (son, sure) => !son || Date.now() - Date.parse(son) > sure;

// Açık numaranın her şeyi. p: az önce okunan panel. Panel duyurulardan önce okunur, çünkü duyuruları çekmek hepsini okundu yapıyor ve okunmamış sayısı kayboluyor.
async function numarayiOku(p, eski, t) {
  // Sekme bu arada kapanırsa hangi duyuruların okunmamış olduğu kaybolmasın: sayılar önce saklanır, duyurularla birlikte silinir.
  for (const d of p.dersler) if (d.okunmamis) t.bekleyen[d.ie] = Math.max(d.okunmamis, t.bekleyen[d.ie] ?? 0);
  if (!(await sakla({ bekleyen: t.bekleyen }))) throw new Sorun("okunamadi");
  const sira = kuyruk(4), simdi = new Date().toISOString(), y = { son: simdi, dersler: p.dersler, eski: p.eski, icerik: {}, duyurular: {}, notlar: {}, egitmenler: {}, ayrinti: {}, olaylar: {} };
  // Bir parçası okunamayan kart yine görünür, bölümün adı eksiklere girer.
  const oku = async (ad, yer, ...is) => { const l = await learnOku(...is); if ([l].flat().some((x) => x?.okunamadi)) await t.bolum(ad, yer, null, () => null); return l; };
  const bolum = (ad, yer, once, ...is) => sira(() => t.bolum(ad, yer, once, typeof is[0] === "function" ? is[0] : () => oku(ad, yer, ...is)));
  const tekler = [
    bolum("ödevler", null, eski?.odevler, "odevler", "odevler").then(async (l) => {
      // Site biten dersi listeden düşürüp ödevini bırakabilir. Başlığındaki dönem süren derslerinkinden önceyse ders bitmiştir: "Genel"de birikmez.
      const donem = p.dersler.map((d) => d.donem).sort().at(-1), bitti = (baslik) => { const d = dersAdi(baslik).donem; return d && !(d >= donem); };
      y.odevler = l; y.eski = [...new Set([...p.eski, ...(l ?? []).map((o) => o.ders).filter(bitti)])]; const bilinen = new Set([...p.dersler.map((d) => d.baslik), ...y.eski]);
      if (l?.some((o) => !bilinen.has(o.ders))) await t.bolum("dersi bulunamayan ödevler", null, null, () => null); // sessizce kaybolmasın
      // Bekleyen ödev her seferinde, kapananın açıklaması bir kez okunur.
      await Promise.all((l ?? []).filter((o) => !y.eski.includes(o.ders)).map(async (o) => {
        const once = eski?.ayrinti?.[o.id]; if (once && once.okuyan === METIN_SURUMU && !once.okunamadi && o.grup !== "pending" && once.grup === o.grup) { y.ayrinti[o.id] = once; return; }
        const x = await bolum("ödev açıklamaları", null, null, "odev", "odev", { id: o.id }); if (x ?? once) y.ayrinti[o.id] = x && !(x.okunamadi && once) ? { ...x, grup: o.grup, okuyan: METIN_SURUMU } : once;
      }));
    }),
    bolum("testler", null, eski?.testler, "testler", "testler").then((l) => { y.testler = l; }),
    bolum("mesajlar", null, eski?.iletiler, "iletiler", "iletiler").then((l) => { y.iletiler = l; }),
    ...[0, 1, 2].map((i) => { const t = okulSaati(Date.now()), ay = isoGun(new Date(t.getFullYear(), t.getMonth() + i, 1)).slice(0, 7); return bolum("takvim", null, eski?.olaylar?.[ay], async () => okuIeulearn.olaylar(jsonOku(await iste("olaylar", { ay })))).then((l) => { y.olaylar[ay] = l; }); }),
    // İlk görüldüğü haliyle saklanır, zamanı yalnızca "9 saat önce" diye yazıyor. shortcut: yalnızca ilk sayfa, iki okuma arasında 30'dan çok bildirim gelirse aradakilere bakılmaz.
    bolum("bildirimler", null, eski?.bildirimler, async () => { const l = await learnOku("zil", "zil"), once = eski?.bildirimler ?? []; return l && [...l.filter((x) => !once.some((o) => o.id === x.id)), ...once].slice(0, 50); }).then((l) => { y.bildirimler = l; }),
  ];
  const dersler = p.dersler.map(async (d) => {
    const { ie } = d, yer = d.kod || d.ad, ek = { id: ie };
    await Promise.all([
      bolum("ders içeriği", yer, eski?.icerik?.[ie], async () => {
        const l = await oku("ders içeriği", yer, "icerik", "icerik", ek); if (!l) return null;
        // Bazı dosyaların açıklaması ayrı istekle geliyor. Gelmezse dosya yine görünür.
        for (const bolumNo of new Set(l.flatMap((b) => b.dosyalar.map((f) => f.govde).filter(Boolean)))) {
          const g = await t.bolum("dosya açıklamaları", yer, {}, async () => okuIeulearn.govdeler(jsonOku(await iste("govdeler", { ...ek, bolum: bolumNo }))));
          for (const f of l.flatMap((b) => b.dosyalar)) if (f.govde === bolumNo) { f.aciklama = [...f.aciklama, ...(g[f.id] ?? [])]; delete f.govde; }
        }
        return l;
      }).then((l) => { y.icerik[ie] = l; }),
      bolum("duyurular", yer, eski?.duyurular?.[ie], async () => { const l = await oku("duyurular", yer, "duyurular", "duyurular", ek), n = t.bekleyen[ie] ?? 0; if (l) delete t.bekleyen[ie]; return l && duyurulariEsle(ie, l, eski?.duyurular?.[ie], n); }).then((l) => { y.duyurular[ie] = l; }),
      bolum("notlar", yer, eski?.notlar?.[ie], "notlar", "notlar", ek).then((l) => { y.notlar[ie] = l; }),
      // Ders sayfası: hocalar ve ağırlıklar. Dönemde bir kez değişir, günde bir okunur. Ağırlık sonradan eklendi, saklı kayıtta yoksa beklenmez.
      eskidi(eski?.egitmenler?.[ie]?.son, GUN) || !eski.egitmenler[ie].agirlik ? bolum("eğitmenler", yer, null, async () => {
        const b = await learn("ders", ek), l = b && okuIeulearn.egitmenler(b);
        return l && { son: simdi, l, agirlik: await t.bolum("ders ağırlıkları", yer, eski?.egitmenler?.[ie]?.agirlik, () => okuIeulearn.agirliklar(b)) };
      }).then((x) => { y.egitmenler[ie] = x ?? eski?.egitmenler?.[ie]; }) : (y.egitmenler[ie] = eski.egitmenler[ie]),
    ]);
  });
  await Promise.all([...tekler, ...dersler]);
  // Açılan mesajların metni saklanır. Listeden düşünce ya da listedeki satırı değişince silinir.
  const satir = (l, id) => { const m = l?.find((x) => x.id === id) ?? {}; return JSON.stringify([m.rid, m.kimden, m.baslik, m.tarih, m.ozet]); }; // dizi olarak: Chromium saklanan nesnenin alanlarını harf sırasına koyuyor
  y.iletiMetni = Object.fromEntries(Object.entries(eski?.iletiMetni ?? {}).filter(([id]) => y.iletiler?.some((m) => m.id === id) && satir(y.iletiler, id) === satir(eski.iletiler, id)));
  return y;
}

// Kartta kimlik olmadığı için duyuru tarih ve yazanıyla tanınır, birden çok aday varsa başlığı da tutmalı; tarihi değişmişse aynı başlık ve yazanla. Metni değişen yeni sürüm sayılır ve yeniden okunmamış olur.
const duyuruIcerigi = (d) => JSON.stringify([d.baslik, d.metin, d.ekler.map((e) => e.ad)]);
function duyurulariEsle(ie, yeniler, eskiler, okunmamis) {
  const kalan = [...(eskiler ?? [])], al = (f) => { const l = kalan.filter(f), x = l.length === 1 ? l[0] : null; if (x) kalan.splice(kalan.indexOf(x), 1); return x; };
  const eslesen = new Map(); // önce en kesin eşleşme, aynı dakikada iki duyuru karışmasın
  for (const f of [(d) => (e) => e.tarih === d.tarih && e.kimden === d.kimden && e.baslik === d.baslik, (d) => (e) => e.tarih === d.tarih && e.kimden === d.kimden, (d) => (e) => e.baslik === d.baslik && e.kimden === d.kimden])
    for (const d of yeniler) if (!eslesen.has(d)) { const e = al(f(d)); if (e) eslesen.set(d, e); }
  const ilkKez = yeniler.filter((d) => !eslesen.has(d)).toSorted((a, b) => b.tarih.localeCompare(a.tarih)), okunmayan = new Set(ilkKez.slice(0, okunmamis)), kimlikler = new Set([...eslesen.values()].map((e) => e.id));
  return yeniler.map((d) => {
    const e = eslesen.get(d);
    if (e && d.okunamadi) return e; // eski metni kalır
    if (e) { const ayni = e.okuyan !== METIN_SURUMU || e.okunamadi || duyuruIcerigi(d) === duyuruIcerigi(e); return { ...d, okuyan: METIN_SURUMU, id: e.id, surum: ayni ? e.surum : e.surum + 1, okundu: ayni && e.okundu }; }
    let id = `d${ozetle([ie, d.tarih, d.kimden, d.baslik].join("|"))}`; while (kimlikler.has(id)) id += "x"; kimlikler.add(id);
    return { ...d, okuyan: METIN_SURUMU, id, surum: 1, okundu: !okunmayan.has(d) };
  });
}

// İki numarası olanda ötekini okumak için oturumun numarası değişir. Asıl numara önce yazılır: sekme yarıda kapanırsa sonraki okuma ilk iş oraya döner.
// Bu sırada IEULearn'e başka istek gitmez. Her geçişten sonra panel yeniden okunur, cevaba güvenilmez.
async function numaraGec(no, anahtar) { if (!anahtar) throw new Sorun("okunamadi"); await iste("numara", { no, anahtar }); const p = await panelOku(); if (acikNumara(p) !== no) throw new Sorun("okunamadi"); return p; }
const SAAT = 36e5;
async function ieulearnOku(eski, zorla) {
  const t = toplayici(), { donus, bekleyen = {} } = await chrome.storage.local.get(["donus", "bekleyen"]); t.bekleyen = bekleyen; let p = await panelOku();
  // Önceki okuma yarıda kaldıysa önce asıl numaraya dönülür. Dönülemezse açık olan yine okunur, sonraki okuma yeniden dener.
  const donmeli = (q) => donus && acikNumara(q) !== donus && q.numaralar.some((n) => n.no === donus);
  if (donmeli(p)) p = await t.bolum(`${donus} numarasına dönüş`, null, p, () => numaraGec(donus, p.anahtar));
  const takildi = donmeli(p) || !!(donus && p.okunamadi); if (donus && !takildi) await chrome.storage.local.remove("donus");
  // Numara menüsü okunamadıysa hangisinin açık olduğu derslerinden anlaşılır. Anlaşılmazsa okunmaz: birinin dersleri ötekinin yerine yazılmasın.
  const tanidik = Object.keys(eski?.okunan ?? {}).find((no) => p.dersler.some((d) => eski.okunan[no].dersler.some((e) => e.ie === d.ie)));
  if (!p.numaralar.length && eski?.numaralar.length > 1 && !tanidik) throw new Sorun("okunamadi", "hangi programın açık olduğu");
  const asil = p.numaralar.length ? acikNumara(p) : tanidik ?? eski?.asil ?? "tek", y = { numaralar: p.numaralar.map(({ no, program }) => ({ no, program })), asil, okunan: {}, olmadi: {} };
  if (p.okunamadi) { await t.bolum("öğrenci numaraları", null, null, () => null); y.numaralar = eski?.numaralar ?? []; Object.assign(y.okunan, eski?.okunan); }
  y.okunan[asil] = await numarayiOku(p, eski?.okunan?.[asil] ?? eski?.okunan?.tek, t);
  if (p.numaralar.length > 1 && acikNumara(await panelOku()) !== asil) throw new Sorun("ulasilamadi"); // okurken kullanıcı kendisi geçmiş
  for (const { no } of p.numaralar.filter((n) => !n.acik)) {
    const once = eski?.okunan?.[no];
    // Kullanıcı o sırada IEULearn'ü başka sekmede kullanıyor olabilir: geçiş seyrek yapılır, dersi olmayan numaraya günde bir bakılır.
    if (once && !zorla && !eskidi(once.son, once.dersler.length ? SAAT : GUN)) { y.okunan[no] = once; continue; }
    if (takildi || (!zorla && !eskidi(eski?.olmadi?.[no], SAAT))) { await t.bolum(`${no} numarası`, null, null, () => null); y.olmadi[no] = eski?.olmadi?.[no]; if (once) y.okunan[no] = once; continue; } // az önce geçilemedi, hemen yeniden denenmez
    const x = await t.bolum(`${no} numarası`, null, null, async () => {
      if (!(await sakla({ donus: asil }))) throw new Sorun("okunamadi"); // dönüş adresi yazılamadan geçilmez
      try { return await numarayiOku(await numaraGec(no, (await panelOku()).anahtar), once, t); }
      finally { const q = await panelOku(), kim = acikNumara(q); if (kim !== asil) await numaraGec(asil, q.anahtar); await chrome.storage.local.remove("donus"); if (kim !== no) throw new Sorun("okunamadi"); } // okurken kullanıcı kendisi geçmişse okunanın kimin olduğu belli değil
    });
    if (x ?? once) y.okunan[no] = x ?? once; if (!x) y.olmadi[no] = new Date().toISOString();
  }
  // Bu dönem dersi olan numaraların en eskisi. Dönem arasında önceki kalır (kur.js, "numaraHalleri").
  y.ana = Object.keys(y.okunan).filter((no) => y.okunan[no].dersler.length).sort()[0] ?? eski?.ana;
  return { veri: y, hal: t.hal, eksik: t.eksik(), ek: { bekleyen: t.bekleyen } };
}
async function iletiOku(m) { const l = await learnOku("ileti", "ileti", { id: m.ie, rid: m.rid }); if (!l) throw new Sorun("okunamadi"); return l; }

// ---------- Webmail ----------
async function kutuOku(kaynak, ek) {
  const r = await iste(kaynak, ek); if ([401, 403, 404].includes(r.durum)) throw new Sorun("giris"); // giriş yokken 404 veriyor
  const l = r.durum === 200 ? okuWebmail.liste(jsonOku(r)) : null; if (!l) throw new Sorun("okunamadi"); return l;
}
async function mailOku(id) { const r = await iste("mail", { id }); if (r.durum !== 200) throw new Sorun(/must authenticate/i.test(r.metin) ? "giris" : "okunamadi"); return { ...(okuWebmail.mail(r.metin) ?? { okunamadi: true }), okuyan: METIN_SURUMU }; } // tek tuhaf mail bütün webmail'i "okunamadı" yapmasın
const BUYUK_MAIL = 2e6;
async function webmailOku(eski, zorla) {
  const liste = await kutuOku("kutu"), t = toplayici(), sira = kuyruk(4), govde = {};
  await Promise.all(liste.map((m) => sira(async () => {
    const once = eski?.govde?.[m.id]; if (once?.okuyan === METIN_SURUMU && !(zorla && once.okunamadi)) govde[m.id] = once;
    else if (/^\d+$/.test(m.id) && m.boyut < BUYUK_MAIL) { const g = await t.bolum("bazı maillerin metni", null, once, () => mailOku(m.id)); if (g) govde[m.id] = g; } // büyükler açılınca gelir
  })));
  return { veri: { liste, govde }, hal: t.hal, eksik: t.eksik() };
}

// ---------- Panopto ----------
async function panoptoGirisi() { const r = await iste("panoptoAna"), g = okuPanopto.girisli(r.metin); if (g === false) throw new Sorun("giris"); if (g == null) throw new Sorun("okunamadi"); }
async function panoptoOku(dersler) {
  await panoptoGirisi();
  const anahtarlar = dersler.map(okuPanopto.anahtar).filter(Boolean), l = []; let gelen = 0;
  // shortcut: en çok 10 sayfa, 2500 kayıt. Yenisi önde geldiği için bu dönemin kayıtları sığar.
  for (let sayfa = 0; sayfa < 10; sayfa++) { const x = okuPanopto.kayitlar(jsonOku(await iste("kayitlar", { sayfa: String(sayfa) })), anahtarlar); if (!x) throw new Sorun("okunamadi"); l.push(...x.kayitlar); gelen += x.gelen; if (!x.gelen || gelen >= x.toplam) break; }
  return { veri: { anahtarlar, kayitlar: [...new Map(l.map((k) => [k.id, k])).values()] }, hal: "guncel", eksik: "" };
}

// ---------- OBS ----------
// Yalnızca açık sekmeden okunur. Önce sekmede açık olan numara; iki numarası olanda sonra öteki: sekmenin içinde numara birkaç saniyeliğine değişir, okunur ve geri alınır (arkaplan.js, "Tur").
const OBS_BOLUMLERI = { notlar: "notlar", sinavlar: "sınav takvimi", devamsizlik: "devamsızlık", haftalik: "ders programı", mufredat: "müfredat", transkript: "transkript", ortalama: "dönem ortalamaları" }, OBS_GUNLUK = ["mufredat", "transkript", "ortalama"]; // bunlar günde bir
// İstek atmaz, sekmenin üstünde yazanı okur. Kapatılan bir Orb sekmesinin başlattığı tur sürüyorsa bitmesini bekler.
async function obsNumarasi() { for (let i = 0; i < 60; i++) { const x = await iste("obs", { sayfa: "yokla" }); if (!x.mesgul) return x.no ?? "tek"; await new Promise((r) => setTimeout(r, 500)); } throw new Sorun("ulasilamadi"); }
const obsTuru = async (asil, hedef, sayfalar, yalnizBak, bolum) => { const r = await sor({ kaynak: "obs", sayfa: "tur", asil, hedef, sayfalar, yalnizBak, bolum }).catch(() => null); izBirak("obs/tur", r); for (const [k, x] of Object.entries(r?.sayfalar ?? {})) izBirak(`obs/tur/${k}`, x); return r ?? {}; };
const obsTazesi = (once, zorla) => !!once && OBS_GUNLUK.every((x) => once[x]) && !zorla && !eskidi(once.gunluk, GUN);
// getir: bir sayfanın cevabı. Açık numarada sekmeden tek tek gelir, ötekinde tur sırasında toplanmıştır.
async function obsSayfalari(once, taze, t, yer, getir) {
  const son = new Date().toISOString(), y = { son, gunluk: taze ? once.gunluk : son };
  for (const [alan, ad] of Object.entries(OBS_BOLUMLERI)) {
    if (taze && OBS_GUNLUK.includes(alan)) { y[alan] = once[alan]; continue; }
    y[alan] = await t.bolum(ad, yer, once?.[alan], async () => {
      const r = await getir(alan), b = belge(r), l = r.durum === 200 ? okuObs[alan](b) : null; if (!l) return null;
      if (["haftalik", "transkript"].includes(alan) && !l.length && y.notlar?.liste.length) return null; // dersi olanın programı ya da transkripti bomboşsa sayfa başka bir şey gösteriyordur
      const yarim = !okuObs.tekSayfa(b); if (yarim) await t.bolum(`${ad}, ilk sayfadan sonrası`, yer, null, () => null);
      return Array.isArray(l) ? { donem: okuObs.donem(b), liste: l, ...(yarim && { yarim }) } : l;
    });
    if (!["guncel", "okunamadi"].includes(t.hal)) throw new Sorun(t.hal); // oturum bitti ya da sekme kapandı: kalanı istenmez, eski kayıt durur
  }
  for (const d of y.mufredat?.dersler ?? []) if (!d.alinan) await t.bolum("müfredat", d.kod, null, () => null);
  if (y.mufredat?.haric) await t.bolum("müfredat dışı dersler", yer, null, () => null);
  return y;
}
// Final programı Genel Duyurular'daki bir duyurunun ekinde, okulun bütün dersleri tek PDF'te: hangi numaranın açık olduğu fark etmez. Günde bir bakılır, yayımlanmadıysa boş kalır.
// Düzeltilmişi ayrı bir duyuru olabilir, yenisi önde durur. Duyuru kalkınca okunmuş liste atılmaz: OBS süresi dolanı gösteriyor olmayabilir, sınav ise daha olmamıştır.
async function finalleriOku(once, t, zorla) {
  if (once && !zorla && !eskidi(once.son, GUN)) return once;
  return t.bolum("final sınav programı", null, once, async () => {
    const r = await iste("obs", { sayfa: "duyurular" }), l = r.durum === 200 ? okuObs.duyurular(belge(r))?.filter(okuObs.finalMi) : null, listeler = []; if (!l || (l.length && !l.some((d) => d.ek))) return null;
    for (const { baslik, tarih, donem, ek } of l.filter((d) => d.ek).slice(0, 3)) {
      const e = await iste("obs", { sayfa: "ek", dugme: ek, baslik }), liste = e.durum === 200 ? okuObs.finaller(await okuPdf(e.metin)) : null; if (!liste) return null;
      listeler.push({ donem, tarih, liste });
    }
    return { son: new Date().toISOString(), listeler: [...listeler, ...(once?.listeler ?? []).filter((x) => !listeler.some((y) => y.donem === x.donem))].slice(0, 3) };
  });
}
// numaralar: IEULearn'deki numaralar ({ no, program, eski }), okunmadıysa boş. eski: dersi çoktan bitmiş kayıt, onun için geçilmez.
async function obsOku(eski, numaralar = [], zorla) {
  const t = toplayici(), nolar = numaralar.map((n) => n.no), { donusObs } = await chrome.storage.local.get("donusObs"); const kalis = (r) => (r.dondu ? 0 : (eski?.kaldi ?? 0) + 1); // kaldi: kaç kezdir dönülemiyor
  let kim = await obsNumarasi(), kaldi = 0;
  if (kim === "tek" && nolar.length > 1) throw new Sorun("okunamadi", "hangi programın açık olduğu");
  if (kim !== "tek" && nolar.length && !nolar.includes(kim)) throw new Sorun("okunamadi", "IEULearn’dekinden başka bir öğrenci numarası açık"); // başkasının verisi karışmasın
  // Sayfaların hiçbirinde numara yazmıyor. İki numarası olanda hangisinin açık olduğu önce OBS'nin kendisine sorulur: kullanıcı başka sekmede geçmiş, bu sekme eskisinde kalmış olabilir.
  if (nolar.length > 1) { const asil = nolar.includes(donusObs) ? donusObs : kim, r = await obsTuru(asil); if (r.hata || r.eskimis) throw new Sorun(["giris", "dolu", "dil"].includes(r.hata) ? r.hata : "ulasilamadi"); kaldi = kalis(r); kim = await obsNumarasi(); if (!kaldi && kim !== asil) throw new Sorun("ulasilamadi"); } // dönüldü ama sekme daha yenilenmedi, yazdığı eski
  const eskiler = eski?.okunan ?? {}, okunan = Object.fromEntries(Object.entries(eskiler).filter(([n]) => !nolar.length || nolar.includes(n))), olmadi = {};
  okunan[kim] = await obsSayfalari(eskiler[kim], obsTazesi(eskiler[kim], zorla), t, null, async (alan) => { const r = await iste("obs", { sayfa: alan }); if ((r.no ?? "tek") !== kim) throw new Sorun("ulasilamadi"); return r; }); // okurken OBS'de öteki numaraya geçilmiş
  const finaller = await finalleriOku(eski?.finaller, t, zorla);
  let soruldu = nolar.length < 2 || kaldi > 0;
  for (const { no, program } of !soruldu && ["guncel", "okunamadi"].includes(t.hal) ? numaralar.filter((n) => n.no !== kim && !n.eski) : []) {
    const once = eskiler[no], son = eski?.olmadi?.[no]; // geçiş seyrek yapılır: saatte bir, dersi olmayan numaraya günde bir
    if (!zorla && !eskidi(son ?? once?.son, son || once?.notlar?.liste.length ? SAAT : GUN)) { if (son) olmadi[no] = son; continue; }
    if ((await obsNumarasi().catch(() => null)) !== kim) break; // önceki turdan sonra sekme kendini yeniliyor olabilir
    const taze = obsTazesi(once, zorla), istenen = Object.keys(OBS_BOLUMLERI).filter((x) => !(taze && OBS_GUNLUK.includes(x))), r = await obsTuru(kim, no, istenen);
    if (r.eskimis) throw new Sorun("ulasilamadi"); // az önce okunanın da kimin olduğu belli değil
    soruldu ||= !r.hata;
    if (istenen.every((x) => r.sayfalar?.[x])) okunan[no] = await obsSayfalari(once, taze, t, program || no, (alan) => r.sayfalar[alan]); else if (!r.dolu && r.hata !== "dolu") olmadi[no] = new Date().toISOString();
    kaldi = kalis(r); if (["giris", "kapali", "izin"].includes(r.hata)) await t.bolum("öteki numara", null, null, () => { throw new Sorun(r.hata); });
    if (kaldi || r.hata) break;
  }
  if (!soruldu && !kaldi && (await obsNumarasi().catch(() => null)) === kim && (await obsTuru(kim)).eskimis) throw new Sorun("ulasilamadi"); // okurken öteki sekmede geçilmiş olabilir
  return { veri: { no: kim, okunan, olmadi, kaldi, finaller }, hal: t.hal, eksik: t.eksik() };
}

// Geçmiş bir dönemin bölüm programı, sınıf sınıf (Bölüm Ders Programı). OBS yalnızca açık numaranın bölümünü gösteriyor, okunan onunla saklanır. kaydet: okunan her sınıftan sonra çağrılır.
// cokNumara: sekmede yazan numara eski kalmış olabilir (başka sekmede geçilmiş), her sınıftan sonra OBS'ye sorulur.
// hedef: açık olmayan numara. Verilirse sınıflar tek turda okunur, sonra asıl numaraya dönülür (arkaplan.js, "Tur"). Dönülemezse asıl numara donusObs'ta durur, sonraki OBS okuması ilk iş oraya döner.
async function gecmisOku(donem, siniflar, kaydet, cokNumara, hedef) {
  const t = toplayici(), donemKodu = `${donem.slice(0, 4)}${MEVSIMLER.indexOf(donem.slice(10)) + 1}`; let tur;
  if (hedef) {
    const kim = await obsNumarasi().catch((h) => h), { donusObs } = await chrome.storage.local.get("donusObs"); if (kim instanceof Error) return { hal: kim.hal ?? "ulasilamadi", eksik: "" };
    tur = await obsTuru(donusObs ?? kim, hedef, [], false, { donem: donemKodu, siniflar }); if (tur.dolu) return { hal: "numara", eksik: "" }; // iki OBS sekmesi açık: numarayı öğrenci değiştirir
    if (tur.hata || tur.eskimis) return { hal: ["giris", "dolu", "dil", "kapali", "izin"].includes(tur.hata) ? tur.hata : "ulasilamadi", eksik: "" };
  }
  for (const sinif of siniflar) {
    const yer = sinif === "0" ? "hazırlık" : `${sinif}. sınıf`, x = await t.bolum("bölüm programı", yer, null, async () => {
      const r = tur ? tur.sayfalar?.[sinif] ?? { hata: "ag" } : await iste("obs", { sayfa: "bolum", donem: donemKodu, sinif }); if (r.hata) throw new Sorun({ istek: "okunamadi", donem: "donem" }[r.hata] ?? "ulasilamadi"); const y = r.durum === 200 ? okuProgram.bolum(belge(r)) : null;
      if (!tur && cokNumara && (!r.no || !(await obsTuru(r.no, undefined, [], true)).dondu)) throw new Sorun("ulasilamadi");
      return y?.donem === donem && y.sinif === sinif ? { ...y, no: hedef ?? r.no ?? "tek" } : null; // OBS seçimi uygulamadıysa okunan başka bir dönemindir
    });
    if (x) { if (x.okunamayan) await t.bolum("bazı ders saatleri", `${yer}: ${x.okunamayan} satır`, null, () => null); await kaydet(x); }
    if (!["guncel", "okunamadi"].includes(t.hal)) break; // oturum bitti, sekme kapandı, başka bir sayfa açıldı ya da OBS'de bu dönem yok
  }
  return { hal: t.hal, eksik: t.eksik() };
}

// ---------- Sınav sitesi ----------
// Site sınav haftalarından sonra kapanıyor ya da boşalıyor: boş gelen liste okunmuş olanı silmez, eski dönemin sınavlarını kur.js ayıklar.
async function sinavOku(eski) {
  const r = await iste("sinav"); if (r.durum === 401 || /\/login\//i.test(new URL(r.adres).pathname)) throw new Sorun("giris");
  const x = r.durum === 200 ? okuSinav(jsonOku(r)) : null, t = toplayici(); if (!x) throw new Sorun("okunamadi"); for (const ders of x.okunamayan) await t.bolum("bazı sınavlar", ders, null, () => null);
  return { veri: { liste: x.liste.length ? x.liste : eski?.liste ?? [] }, hal: t.hal, eksik: t.eksik() };
}

// ---------- Akademik takvim ----------
async function takvimOku() { const r = await iste("takvim"), veri = r.durum === 200 ? okuAkademik(belge(r)) : null; if (!veri) throw new Sorun("okunamadi"); return { veri, hal: "guncel", eksik: "" }; }

// ---------- Öğrenci kulüpleri ----------
// Kulüp listesi 16 sayfa. Alınamazsa eskisi, o da yoksa etkinliği olan kulüpler seçilebilir.
async function kulupOku(eski) {
  const r = await iste("kulupEtkinlikleri"), x = r.durum === 200 ? okuKulup.etkinlikler(belge(r), isoGun(okulSaati(Date.now()))) : null; if (!x) throw new Sorun("okunamadi");
  const sira = kuyruk(3), sayfa = (n) => sira(async () => { const y = okuKulup.liste(jsonOku(await iste("kulupler", { sayfa: n }))); if (!y) throw new Sorun("okunamadi"); return y; });
  const adlar = await sayfa(1).then(async (ilk) => [ilk, ...(await Promise.all(Array.from({ length: Math.min(ilk.son, 60) - 1 }, (_, i) => sayfa(i + 2))))].flatMap((y) => y.adlar)).catch(() => eski?.kulupler ?? []);
  return { veri: { son: new Date().toISOString(), kulupler: [...new Set([...adlar, ...x.kulupler])].sort((a, b) => a.localeCompare(b, "tr")), etkinlikler: x.etkinlikler }, hal: "guncel", eksik: "" };
}

// ---------- AKTS kataloğu ----------
// Ders sayfaları ayda bir okunur. Site çok istek gelince "HTTP Error: 429" yazan ama 200 dönen bir sayfa veriyor: bir seferde en çok 12 ders okunur, kalanı sonraki dakikada. Reddedince hemen durulur.
const AY = 30 * GUN, BIR_SEFERDE = 12;
const ectsGereken = (eski, kodlar) => [...new Set(kodlar)].filter((k) => eskidi(eski?.[k]?.son, eski?.[k]?.okunamadi ? GUN : AY));
async function ectsSayfasi(kod, yeni) { const r = await iste("izlence", { kod, yeni }); if (/HTTP Error: \d{3}/.test(r.metin)) throw new Sorun("ulasilamadi"); return r.durum === 200 ? okuEcts(belge(r)) : null; }
async function ectsOku(eski, kodlar) {
  const t = toplayici(), sira = kuyruk(2), son = new Date().toISOString(), veri = { ...eski }; let dur = false;
  await Promise.all(ectsGereken(eski, kodlar).slice(0, BIR_SEFERDE).map((kod) => sira(async () => {
    if (dur) return;
    const x = await t.bolum("ders izlenceleri", kod, null, async () => {
      // Yeni sayfanın haftaları boşsa geçerli olan eskisi: okulun müfredat sayfası da o derslerde eskisine gidiyor.
      const yeni = await ectsSayfasi(kod, true); if (yeni?.konular?.some(Boolean)) return { ...yeni, yeni: true };
      const eskisi = await ectsSayfasi(kod, false); if (eskisi?.konular?.some(Boolean)) return eskisi;
      return yeni && !yeni.yok ? { ...yeni, yeni: true } : yeni && eskisi;
    });
    if (x) veri[kod] = { son, ...x }; else if (t.hal === "okunamadi") veri[kod] = { son, okunamadi: true }; else dur = true;
  })));
  return { veri, hal: t.hal, eksik: t.eksik() };
}
