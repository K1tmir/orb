// Arka plan: okul sitelerine istek yalnızca buradan gider (OBS hariç, o kendi sekmesinin içinden okunur).
// Sayfa ham adres veremez: kaynağın adını ve sayısal kimliği verir, adresi burası kurar. Teslim, test ve ayar sayfaları listede yok, o yüzden istenemez.
const ARAYUZ = "https://k1tmir.github.io/orb/"; // sayfa/orb, GitHub Pages'te. Değişirse manifest.json'daki iki satır ve test/sahte.mjs de değişir
const LEARN = "https://learn.ieu.edu.tr/student", WEBMAIL = "https://zcstd.izmirekonomi.edu.tr/home/~/", PANOPTO = "https://panopto.ieu.edu.tr/Panopto";
const no = (x) => { if (!/^\d{1,15}$/.test(x)) throw new Error("kimlik sayı değil"); return x; };
const INDIRME = { b64: true, sure: 180000 }, EN_BUYUK = 45 * 2 ** 20; // Chrome iletisi en çok 64 MB, base64 üçte bir büyütüyor
const PARCA = { headers: { "X-Requested-With": "XMLHttpRequest" } };
const ders = (yol) => ({ id }) => [`${LEARN}/courses/${no(id)}${yol}`, PARCA];
const KAYNAKLAR = {
  __proto__: null,
  // IEULearn
  panel: () => [LEARN],
  ders: ({ id }) => [`${LEARN}/courses/${no(id)}`],
  icerik: ders("/overview/unit-plan"), duyurular: ders("/overview/announcements"), notlar: ders("/mygrades"),
  govdeler: ({ id, bolum }) => [`${LEARN}/courses/${no(id)}/overview/unit-plan/bodies?item_id=${no(bolum)}`, PARCA],
  // Dersin dosyaları (arayuz.js, "Hepsini indir"). Ödevin eki numarayla istenemiyor: yalnızca ödev eklerinin klasöründen bir yol olabilir.
  dosya: ({ id, dosya }) => [`${LEARN}/courses/${no(id)}/resources/${no(dosya)}/download`, INDIRME],
  odevEki: ({ yol }) => { const u = new URL(yol, "https://learn.ieu.edu.tr"); if (u.origin !== "https://learn.ieu.edu.tr" || !u.pathname.startsWith("/uploads/assignments/") || /%2f|%5c/i.test(u.pathname)) throw new Error("ödev eki değil"); return [u.origin + u.pathname, INDIRME]; },
  odevler: () => [`${LEARN}/assignments/overview-fragment`, PARCA],
  odev: ({ id }) => [`${LEARN}/assignments/${no(id)}/detail`, PARCA],
  testler: () => [`${LEARN}/exam-list?embed=1`, PARCA],
  olaylar: ({ ay }) => { if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ay)) throw new Error("ay değil"); return [`${LEARN}/api/overview-calendar?cal_ym=${ay}`, PARCA]; },
  zil: () => ["https://learn.ieu.edu.tr/notifications?page=1"], // bakmak bildirimleri okundu yapmıyor
  iletiler: () => [`${LEARN}/messages/overview-fragment`, PARCA],
  ileti: ({ id, rid }) => [`${LEARN}/messages/thread/${no(id)}?rid=${no(rid)}`, PARCA],
  // Okulda tek değişiklik: iki numarası olanın açık numarası. baglanti.js okuyup hemen geri alır.
  numara: ({ no: n, anahtar }) => { const body = new FormData(); body.set("number", no(n)); body.set("csrf_token", String(anahtar)); return [`${LEARN}/profile/switch-number`, { method: "POST", body, headers: { ...PARCA.headers, Accept: "application/json" } }]; },
  // Webmail. auth=co olmadan tarayıcı kendi şifre penceresini açabilir, tarih süzgeci olmadan bütün kutu iner.
  kutu: () => [`${WEBMAIL}inbox?fmt=json&auth=co&query=${encodeURIComponent("after:-30day")}`],
  // Son 30 gün zaten sayfada. Sözcüğün sonundaki * ekli hallerini de bulur ("sınav*" → "sınavı"), iki harflilerde olmaz.
  mailAra: ({ soz }) => { const l = soz.split(/[^\p{L}\d.@_]+/u).filter(Boolean).slice(0, 8); if (!l.length) throw new Error("söz yok"); return [`${WEBMAIL}inbox?fmt=json&auth=co&query=${encodeURIComponent(`before:-29day ${l.map((k) => (k.length > 2 ? `${k}*` : `"${k}"`)).join(" ")}`)}`]; },
  mail: ({ id }) => [`${WEBMAIL}?id=${no(id)}&auth=co`, { ham: true }],
  // Panopto
  panoptoAna: () => [`${PANOPTO}/Pages/Home.aspx`],
  kayitlar: ({ sayfa }) => [`${PANOPTO}/Services/Data.svc/GetSessions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ queryParameters: { query: null, sortColumn: 1, sortAscending: false, maxResults: 250, page: +no(sayfa), startDate: null, endDate: null, folderID: null, bookmarked: false, getFolderData: false, isSharedWithMe: false, isSubscriptionsPage: false, includePlaylists: true } }) }],
  // Sınav sitesi. X-Requested-With ile giriş yokken 401 veriyor, yoksa giriş sayfasına yönlendiriyor
  sinav: () => ["https://analytics.ieu.edu.tr/sinav_programi/Ogrenci/GetSinav", PARCA],
  // Herkese açık sayfalar, oturumsuz
  takvim: () => ["https://www.ieu.edu.tr/tr/akademik-takvim", { credentials: "omit" }],
  kulupEtkinlikleri: () => ["https://club.ieu.edu.tr/etkinlikler", { credentials: "omit", sure: 60000 }], // geçmişiyle birlikte 2,5 MB
  afis: ({ yol }) => { const u = new URL(yol, "https://club.ieu.edu.tr"); if (u.origin !== "https://club.ieu.edu.tr" || !u.pathname.startsWith("/demo1/media/event-documents/") || /%2f|%5c/i.test(u.pathname)) throw new Error("afiş değil"); return [u.origin + u.pathname, { credentials: "omit", sure: 60000, resim: 1200 }]; },
  kulupler: ({ sayfa }) => [`https://club.ieu.edu.tr/ogrenci-kulupleri?page=${no(sayfa)}`, { ...PARCA, credentials: "omit" }],
  izlence: ({ kod, yeni }) => { if (!/^\p{Lu}{2,8} \d{3,4}\p{Lu}?$/u.test(kod)) throw new Error("ders kodu değil"); return [`https://ects.ieu.edu.tr/new/syllabus${yeni ? "_v2" : ""}.php?course_code=${encodeURIComponent(kod)}&lang=tr`, { credentials: "omit" }]; },
};

// Ham mail kendi karakter kümesiyle çözülecek: her bayt bir karakter olarak gider.
const baytlar = (b) => { let s = ""; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return s; };
// 1 MB'lık afiş → en çok "en" piksel genişliğinde data: adresi. Orb'un sayfası başka siteden resim açamaz.
async function kucult(dosya, en) {
  let r; try { r = await createImageBitmap(dosya); } catch { return null; } // resim değil
  const o = Math.min(1, en / r.width, (en * 2) / r.height), t = new OffscreenCanvas(Math.max(1, Math.round(r.width * o)), Math.max(1, Math.round(r.height * o))), c = t.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, t.width, t.height); c.drawImage(r, 0, 0, t.width, t.height); r.close();
  return `data:image/jpeg;base64,${btoa(baytlar(await (await t.convertToBlob({ type: "image/jpeg", quality: 0.8 })).arrayBuffer()))}`;
}
async function getir(istek) {
  let adres, secenek;
  try { [adres, secenek = {}] = KAYNAKLAR[istek.kaynak](istek); } catch { return { hata: "istek" }; } // listede olmayan kaynak ya da bozuk kimlik
  const { ham, b64, resim, sure = 20000, ...ek } = secenek;
  try {
    const r = await fetch(adres, { credentials: "include", cache: "no-store", signal: AbortSignal.timeout(sure), sure, ...ek }); // sure: uygulama için (kopru.js), tarayıcı bakmaz
    if (resim) return { durum: r.status, adres: r.url, resim: r.ok ? await kucult(await r.blob(), resim) : null };
    if (b64) { if (+r.headers.get("Content-Length") > EN_BUYUK) return { hata: "buyuk" }; const b = await r.arrayBuffer(); return b.byteLength > EN_BUYUK ? { hata: "buyuk" } : { durum: r.status, adres: r.url, html: /^text\/html/i.test(r.headers.get("Content-Type") ?? ""), b64: btoa(baytlar(b)) }; }
    return { durum: r.status, adres: r.url, metin: ham ? baytlar(await r.arrayBuffer()) : await r.text() };
  } catch { return { hata: (await izinVar(adres)) ? "ag" : "izin" }; }
}
// Firefox'ta kullanıcı eklentinin bir siteyi okuma iznini kapatabiliyor. O zaman "ulaşılamadı" demek yanıltıcı olur. Akademik takvim izin istemez.
const izinVar = async (adres) => { const origins = chrome.runtime.getManifest().host_permissions.filter((x) => adres.startsWith(x.slice(0, -1))); return !origins.length || chrome.permissions.contains({ origins }); };

// ---------- OBS ----------
// OBS'ye buradan istek atılırsa (Referer gitmediği için) kullanıcı OBS'den çıkıyor. İstek, kullanıcının açık OBS sekmesinin içinden, o sayfadaki menünün imzalı linkiyle gider. Ana sayfa da yalnızca sekmenin içinden istenebilir.
// Hazırlık menüsünde de aynı adlar var, ilk eşleşen lisansınki. "yokla" hiç istek atmaz, yalnızca sekmeye bakar.
const OBS = "https://obs.izmirekonomi.edu.tr/", OBS_SAYFALARI = { __proto__: null, yokla: "", notlar: "Not Listesi", sinavlar: "Sınav Takvimi", haftalik: "Ders Programı", devamsizlik: "Devamsızlık Durumu", mufredat: "Müfredat Durum", transkript: "Transkript Senaryosu", ortalama: "Dönem Ortalamaları", duyurular: "Genel Duyurular", bolum: "Bölüm Ders Programı" };
const sekmede = async (tabId, func, ...args) => (await chrome.scripting.executeScript({ target: { tabId }, world: "MAIN", func, args }))[0]?.result;
const giriste = (s) => /\/login\.aspx$/i.test(new URL(s.url).pathname);
// OBS aynı anda tek sayfayla çalışacak biçimde yapılmış. Ders kaydı gibi bir sayfa açıkken arkadan başka sayfa istenince ne olacağı bilinmiyor: yalnızca duyurular ve salt okunan listeler açıkken istek gider.
const SALT_OKUNAN = "^(blank|/oibs/std/(duyuru_new|not_listesi_op|sinav_takvimi|std_time_table(_dep)?|ders_yoklama_durum|ogrenci_mufredat_ders|ogrenci_donem_ortalamalari|announcement)\\.aspx)$";
// En son yüklenen sekme en taze oturumunki. Oturumu bittiği görülmüş sekme işaretli, sayfa yenilenene kadar ondan bir daha istek gitmez. dolu: sekmelerden birinde başka bir sayfa açık.
async function obsSekmesi(l) {
  const bak = () => { let yol; try { yol = document.getElementById("IFRAME1").contentWindow.location.pathname; } catch { /* çerçeve yok ya da başka sitede */ } return { an: window.oasisBitti ? 0 : performance.timeOrigin, yol }; };
  const taze = await Promise.all(l.filter((s) => !s.discarded && /\/std\/index\.aspx$/i.test(new URL(s.url).pathname)).map(async ({ id }) => ({ id, ...(await sekmede(id, bak).catch(() => null)) })));
  const [ilk] = taze.filter((s) => s.an).sort((a, b) => b.an - a.an); return ilk && { ...ilk, dolu: taze.some((s) => s.an && s.yol && !new RegExp(SALT_OKUNAN, "i").test(s.yol)) };
}
// bolum: { donem, siniflar }, turda Bölüm Ders Programı da okunur; cevapları sayfalar'da sınıfın adıyla.
async function obsGetir({ sayfa, asil, hedef, sayfalar = [], yalnizBak, bolum, dugme, baslik, donem, sinif }) {
  const secimi = (donem, sinif) => ({ cmbDonemler: donem, cmbSinif: sinif }), secilir = (x) => /^20\d\d[1-3]$/.test(x.cmbDonemler) && /^[0-6]$/.test(x.cmbSinif);
  const tur = sayfa === "tur", ek = sayfa === "ek", is = tur ? { asil, hedef, yalnizBak, adlar: [...sayfalar.map((x) => [x, OBS_SAYFALARI[x]]), ...(bolum?.siniflar ?? []).map((x) => [x, OBS_SAYFALARI.bolum, secimi(bolum.donem, x)])] } : ek ? { ad: OBS_SAYFALARI.duyurular, dugme, baslik } : { ad: OBS_SAYFALARI[sayfa], beklenen: Object.values(OBS_SAYFALARI).filter(Boolean), ...(sayfa === "bolum" && { secim: secimi(donem, sinif) }) };
  if (ek ? !baslik || !/^grdDuyurular\$ctl\d+\$lnkDuyuruDosya$/.test(dugme) : tur ? ![asil, hedef ?? asil].every((x) => /^\d{11}$/.test(x)) || is.adlar.some(([, x, s]) => !x || (s && !secilir(s))) : is.ad == null || (is.secim && !secilir(is.secim))) return { hata: "istek" };
  const sekmeler = (await chrome.tabs.query({ url: `${OBS}*` })).filter((s) => !s.discarded);
  const olmaz = (hata) => ({ hata, ...(hedef && { dondu: true }) }); // hiç başlamadı, numara değişmedi
  if (!sekmeler.length) return olmaz((await izinVar(OBS)) ? "kapali" : "izin");
  // Giriş sayfası açıkken hiçbir sekmeden istek gitmez: oturumu bitmiş bir sekmenin isteği çerezi siler ve yarıdaki girişi bozar.
  const sekme = !sekmeler.some(giriste) && (await obsSekmesi(sekmeler)); if (!sekme) return { ...olmaz("giris"), adres: sekmeler[0].url }; if (sekme.dolu && sayfa !== "yokla") return olmaz("dolu");
  if (hedef) await chrome.storage.local.set({ donusObs: asil }); // geçmeden önce yazılır, asıl numaranın yeniden açık olduğu görülünce silinir: yarıda kalırsa sonraki okuma ilk iş oraya döner
  const r = (await sekmede(sekme.id, obsSekmesinde, { ...is, tekSekme: sekmeler.length === 1, saltOkunan: SALT_OKUNAN })) ?? { hata: "ag" }; if (r.dondu && !r.yarida && !yalnizBak) await chrome.storage.local.remove("donusObs"); return r; // yarida: oturum geçiş sürerken bitti, yeniden girilince hangi numaranın açılacağı belli değil
}
// OBS sekmesinin kendi içinde çalışır, bu dosyadan hiçbir şey göremez. ad: menüdeki sayfayı okur, dugme varsa o sayfadaki duyurunun ekini, secim varsa o dönem ve sınıf seçilmiş halini. asil: aşağıdaki tur. İkisi de yoksa istek atmaz, yalnızca sekmede yazan numarayı söyler.
async function obsSekmesinde({ ad, beklenen = [], dugme, baslik, secim, asil, hedef, yalnizBak, adlar, tekSekme, saltOkunan }) {
  const yazi = (e) => e.textContent.replace(/\s+/g, " ").trim(), numarasi = (b) => [...b.querySelectorAll("a, span, p, h1, h2, h3, h4, h5, h6")].map((e) => yazi(e).match(/^(\d{11}) ?- ?\p{L}/u)?.[1]).find(Boolean) ?? null, no = numarasi(document);
  // Uygulamadaki teknik rapor için (baglanti.js, "izBirak"): yalnızca sayılar ve menüde aranan adlar.
  const iz = () => { const l = [...document.querySelectorAll('a[onclick*="menu_close"]')], adlari = l.map(yazi); let cerceve = "yok"; try { cerceve = document.getElementById("IFRAME1").contentWindow.location.pathname; } catch { /* yok ya da başka sitede */ } return { sayfa: document.readyState, menu: l.length, imzali: document.querySelectorAll('a[onclick*="start.aspx?gkm="], a[href*="start.aspx?gkm="]').length, gecis: document.querySelectorAll("a[href*=btnGecisYap]").length, cerceve, yok: beklenen.filter((x) => !adlari.includes(x)) }; };
  const menu = [...document.querySelectorAll('a[onclick*="menu_close"]')].map(yazi).join(); if (menu && !/[ıİşŞğĞçÇöÖüÜ]/.test(menu)) return { no, iz: iz(), hata: "dil", ...(hedef && { dondu: true }) }; // İngilizce açılmış OBS'de sayfaların adı da, içi de başka
  if (window.oasisTuru) return { mesgul: true, ...((ad || asil) && { hata: "ag" }) };
  if (!ad && !asil) return { no, iz: iz() };
  const belge = (r) => new DOMParser().parseFromString(r.metin, "text/html"), iste = async (adres, ek, tur = "text") => {
    const r = await fetch(adres, { credentials: "include", cache: "no-store", signal: AbortSignal.timeout(40000), ...ek }); // tek sayfanın 17 sn sürdüğü görüldü
    if (/\/(login|redirect)\.aspx$/i.test(new URL(r.url).pathname)) { window.oasisBitti = true; throw "giris"; }
    return { durum: r.status, adres: r.url, metin: await r[tur]() };
  };
  const sayfa = async (b, ad) => {
    const a = [...b.querySelectorAll('a[onclick*="menu_close"]')].find((x) => yazi(x) === ad), yol = a && `${a.getAttribute("href")} ${a.getAttribute("onclick")}`.match(/[^\s'"(]*start\.aspx\?gkm=[^\s'")]+/)?.[0], adres = yol && new URL(yol, location.href);
    if (adres?.origin !== location.origin) throw "istek"; return iste(adres.href);
  };
  const sorun = (h) => (["giris", "istek", "donem"].includes(h) ? h : "ag"), ayniSite = (yol, taban) => { const u = new URL(yol, taban); if (u.origin !== location.origin) throw "istek"; return u.href; };
  // Duyurunun eki: düğmesi sayfanın formunu gönderir, cevapta dosyanın imzalı bağlantısı yazar. OBS bunu duyuruyu açmak saymıyor. Düğmenin satırında başka bir başlık varsa liste az önce değişmiştir, istenmez. Dosyanın her baytı bir karakter olarak döner.
  const dosya = async (r) => {
    const b = belge(r), f = b.forms[0], a = [...b.querySelectorAll("#grdDuyurular a[href]")].find((x) => x.getAttribute("href").includes(`'${dugme}'`)); if (!f || !a || !yazi(a.closest("tr")).includes(baslik)) throw "istek";
    const body = new URLSearchParams(new FormData(f)); body.set("__EVENTTARGET", dugme);
    const yol = (await iste(ayniSite(f.getAttribute("action"), r.adres), { method: "POST", body })).metin.match(/prolizPopup\('([^']*start\.aspx\?gkm=[^']+)'/)?.[1]; if (!yol) throw "istek";
    const d = await iste(ayniSite(yol, location.href), {}, "arrayBuffer"), u = new Uint8Array(d.metin); d.metin = ""; for (let i = 0; i < u.length; i += 32768) d.metin += String.fromCharCode(...u.subarray(i, i + 32768)); return d;
  };
  // Bölüm Ders Programı'nın formu dönemi ve sınıfı tek gönderimde alıyor. Sekmede görünen sayfa değişmez. OBS'nin sunmadığı bir dönem seçilemez, istenmez.
  const sec = async (r, secim) => {
    const f = belge(r).forms[0]; let secili = true;
    for (const [k, deger] of Object.entries(secim)) { const s = f?.elements[k]; if (!s) throw "istek"; if (s.value === deger) continue; secili = false; s.value = deger; if (s.value !== deger) throw k === "cmbDonemler" ? "donem" : "istek"; }
    if (secili) return r; const body = new URLSearchParams(new FormData(f)); body.set("__EVENTTARGET", "cmbSinif"); return iste(ayniSite(f.getAttribute("action"), r.adres), { method: "POST", body });
  };
  if (ad) try { const r = await sayfa(document, ad); return { ...(dugme ? await dosya(r) : secim ? await sec(r, secim) : r), no }; } catch (h) { return { hata: sorun(h) }; }

  // Tur: numara değişir (OBS'nin "Geçiş Yap"ı), ötekinin sayfaları okunur, asıl numaraya dönülür. Hepsi burada tek seferde olur: Orb kapansa da dönüş tamamlanır. hedef yoksa yalnızca asıl numaranın açık olduğuna bakılır, değilse dönülür; yalnizBak varsa dönülmez de.
  // dondu: OBS'de asıl numaranın açık olduğu görüldü. Okunan numara da, dönüş de ana sayfaya sorularak anlaşılır.
  // eskimis: sekmede yazan numara oturumunki değil, okunanın kimin olduğuna güvenilmez. dolu: kullanıcı OBS'de bir iş yapıyor.
  const ANA = `${location.pathname}?curOp=0`, ana = async () => belge(await iste(ANA));
  const gec = async (b, kime) => {
    const denenen = []; // ikiden çok numarada bağlantının kime gittiği yalnızca program adıyla yazıyor
    while (numarasi(b) !== kime) {
      const a = [...b.querySelectorAll("a[href*=btnGecisYap]")].find((x) => !denenen.includes(yazi(x))), f = b.forms[0], adres = f && new URL(f.getAttribute("action"), location.href); if (!a || adres?.origin !== location.origin || adres.pathname !== location.pathname) break;
      denenen.push(yazi(a)); const body = new URLSearchParams(new FormData(f)); body.set("__EVENTTARGET", a.getAttribute("href").match(/'([^']+)'/)[1]);
      b = await iste(adres.href, { method: "POST", body }).then(belge, (h) => { if (h === "giris") throw h; }); if (!b || numarasi(b) !== kime) b = await ana(); // cevap gelmemesi ya da eski numarayı yazması geçilmedi demek değil, sorulur
    }
    return b;
  };
  // Kullanıcı OBS'de başka bir işin ortasındaysa numara değiştirilmez.
  const bosta = () => { try { return tekSekme && new RegExp(saltOkunan, "i").test(document.getElementById("IFRAME1").contentWindow.location.pathname); } catch { return false; } };
  const ortu = document.createElement("dialog"); ortu.textContent = "Orb öteki numaranı okuyor. Bitince OBS kendiliğinden yenilenir."; ortu.style.cssText = "margin:auto;padding:24px 28px;border:0;border-radius:16px;font:16px system-ui;color:#1c1c1e;background:#fff";
  ortu.closedBy = "none"; // Esc kapatmasın
  window.oasisTuru = true; let basladi = false, bitti = false;
  try {
    let b = await ana(), sayfalar = {}, dondu = false; const acik = numarasi(b), donuk = !!hedef || acik === asil;
    if (acik !== no) { basladi = !!acik && bosta(); return { eskimis: true, dondu: donuk }; }
    if (!hedef && (donuk || yalnizBak)) return { dondu: donuk };
    if (!bosta()) return { dolu: true, dondu: donuk };
    basladi = true; document.body.append(ortu); ortu.showModal();
    if (hedef) try {
      b = await gec(b, hedef); const son = Date.now() + 60000;
      if (numarasi(b) === hedef) for (const [k, ad, secim] of adlar) { if (Date.now() > son) break; sayfalar[k] = await sayfa(b, ad).then((r) => (secim ? sec(r, secim) : r)).catch((h) => { if (!["istek", "donem"].includes(h)) throw h; return { hata: h }; }); } // menüsünde olmayan sayfa ötekileri durdurmaz
    } catch (h) { if (h === "giris") throw h; }
    let belli = !hedef; for (let i = 0; i < 3 && !dondu; i++) try {
      b = await ana(); if (!belli && numarasi(b) !== hedef) sayfalar = {}; belli = true; // geçilmemiş ya da arada değişmiş: okunanın kimin olduğu belli değil
      dondu = numarasi(await gec(b, asil)) === asil;
    } catch (h) { if (h === "giris") throw h; }
    return { sayfalar: belli ? sayfalar : {}, dondu };
  } catch (h) { bitti = h === "giris"; return { hata: sorun(h), dondu: bitti || (!!hedef && !basladi), yarida: bitti && (basladi || !hedef) }; } // oturum bittiyse dönülecek bir şey kalmadı
  finally {
    // Sekmedeki menü artık eski numaranın ya da eski sayfanın bağlantılarını taşıyor, sayfa kendini yeniler. Yenilenemezse örtü kalkar.
    const kaldir = () => { ortu.remove(); delete window.oasisTuru; };
    if (basladi && !bitti) { setTimeout(() => location.assign(ANA), 1000); setTimeout(kaldir, 15000); } else kaldir();
  }
}
// Orb'daki OBS bağlantıları açık sekmeyi öne getirir. İkinci sekme giriş sayfasını açardı, o açıkken de OBS okunmuyor.
// Android'deki Firefox'ta chrome.windows yok, openerTabId de hata verir.
async function obsAc(sekmem) {
  const url = `${OBS}oibs/std/login.aspx`, l = await chrome.tabs.query({ url: `${OBS}*` }); if (!l.length) return void await chrome.tabs.create({ url, ...(chrome.windows && { openerTabId: sekmem.id }) });
  const sekme = l.find(giriste) ?? (await obsSekmesi(l)) ?? l.find((s) => s.discarded); // hiçbiri yoksa oturumu bitmiş sekme kalır, o giriş sayfasına gider
  const { windowId } = await chrome.tabs.update((sekme ?? l[0]).id, { active: true, ...(!sekme && { url }) }); await chrome.windows?.update(windowId, { focused: true });
}
// Tarayıcının uyuttuğu sekme hiç cevap vermeyebilir.
const enCok = (sure, is) => Promise.race([is, new Promise((r) => setTimeout(r, sure, { hata: "ag" }))]);

// ---------- Google ----------
// Senkronun Drive izni (senkron.js). sor yoksa pencere açılmaz: izin daha önce verildiyse Google hemen döner. Google Firefox'un verdiği dönüş adresini kabul etmiyor, onun yerine Firefox'un tanıdığı 127.0.0.1 adresi kullanılır.
async function googleJetonu({ kimlik, hesap, sor }) {
  const donus = new URL(chrome.identity.getRedirectURL()), state = crypto.randomUUID(), firefox = donus.host.match(/^([^.]+)\.extensions\.allizom\.org$/)?.[1];
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth"); u.search = new URLSearchParams({ client_id: kimlik, redirect_uri: firefox ? `http://127.0.0.1/mozoauth2/${firefox}` : donus.href, response_type: "token", scope: "https://www.googleapis.com/auth/drive.appdata", state, ...(!sor && { prompt: "none" }), ...(hesap && { login_hint: hesap }) });
  const c = new URLSearchParams(new URL(await chrome.identity.launchWebAuthFlow({ url: u.href, interactive: !!sor })).hash.slice(1));
  return c.get("state") === state && c.get("access_token") ? { jeton: c.get("access_token"), sure: +c.get("expires_in") } : null;
}

// Drive'a giden istek (senkron.js), yalnızca Drive'ın dosya adresleri. Arka plandan: Firefox arayüz sayfasının "dışarı bağlanma" kuralını içerik betiğine de uyguluyor, orada sıkıştırma da çalışmıyor. sikis: gövde ya da cevap gzip.
const akis = (x, f) => new Response(new Blob([x]).stream().pipeThrough(f));
async function driveIstegi({ yol, yontem = "GET", jeton, metin, sikis }) {
  if (!/^(upload\/)?drive\/v3\/(files|about)\b/.test(yol)) return null;
  const r = await fetch(`https://www.googleapis.com/${yol}`, { method: yontem, cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(60000), headers: { Authorization: `Bearer ${jeton}`, ...(metin != null && { "Content-Type": sikis ? "application/octet-stream" : "application/json" }) }, ...(metin != null && { body: sikis ? await akis(metin, new CompressionStream("gzip")).arrayBuffer() : metin }) });
  return { durum: r.status, metin: sikis && metin == null && r.ok ? await akis(await r.arrayBuffer(), new DecompressionStream("gzip")).text().catch(() => "") : await r.text() }; // boş: yarım yazılmış dosya
}

chrome.runtime.onMessage.addListener((istek, gonderen, cevapla) => {
  if (gonderen.id !== chrome.runtime.id) return;
  if (istek?.kaynak === "obsAc") { obsAc(gonderen.tab).then(() => cevapla(true), () => cevapla(false)); return true; }
  if (istek?.kaynak === "drive") { driveIstegi(istek).then(cevapla, () => cevapla(null)); return true; }
  if (istek?.kaynak === "google") { googleJetonu(istek).then(cevapla, () => cevapla(null)); return true; }
  (istek?.kaynak === "obs" ? enCok({ tur: 240000, ek: 120000, bolum: 120000 }[istek.sayfa] ?? 45000, obsGetir(istek)).catch(() => ({ hata: "ag" })) : getir(istek)).then(cevapla); return true;
});

// Düğme: kapatılmış izinleri yeniden ister (tıklamadan hemen sonra istenmezse tarayıcı reddeder), sonra açık Orb sekmesine gider ya da yenisini açar. İzin yeni verildiyse açık sekme boştur (Firefox güncellemede yeni adresin iznini kendiliğinden vermiyor), yenilenir.
const orbAc = async (yenile) => {
  const [sekme] = await chrome.tabs.query({ url: `${ARAYUZ}*` });
  if (!sekme) return chrome.tabs.create({ url: ARAYUZ });
  await chrome.tabs.update(sekme.id, { active: true }); await chrome.windows?.update(sekme.windowId, { focused: true }); if (yenile) await chrome.tabs.reload(sekme.id);
};
chrome.action.onClicked.addListener(() => {
  const izin = { origins: chrome.runtime.getManifest().host_permissions }, vardi = chrome.permissions.contains(izin);
  chrome.permissions.request(izin).catch(() => {}).then(async () => orbAc(!(await vardi)));
});
// Yalnızca ilk kurulumda, güncellemede değil. Kullanıcı kurulum sayfasından geldiyse o sekme yenilenir: Chromium açık sayfaya eklentiyi kendiliğinden sokmaz.
chrome.runtime.onInstalled.addListener(({ reason }) => { if (reason === "install") return orbAc(true); });
