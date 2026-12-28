// Cihazlar arası senkron: kullanıcının kendi Google Drive'ındaki gizli uygulama klasörü (drive.appdata). Orb'a ait sunucu yok.
// Her cihaz yalnızca kendi dosyalarını yazar ("cihaz|ad"), ötekilerinkini okur: iki cihaz birbirinin yazdığını ezemez.
let GOOGLE_KIMLIK = "956798595766-beqa5mbtujnu0utnmgir1bkgc3256mck.apps.googleusercontent.com"; // Google Cloud'daki web istemcisinin kimliği, gizli değil. Boşken senkron hiçbir yerde görünmez
const senkronVar = () => !!GOOGLE_KIMLIK;

// ---------- Kayıtları birleştirme ----------
// Öğrencinin kayıtları tek tek işaretlere ayrılır: yol → değer. damga: yol → son değiştiği an, silinenlerinki de durur ki öteki cihazdaki eskisi geri gelmesin.
// Varsayılan değerler (otomatik tema, 0 saat) işaret sayılmaz: yeni cihazın boş kaydı eskisinin yazdığını ezmesin.
const DIZILER = ["okunan", "biten", "ekDers", "dersYok", "yildiz", "planlar", "kapaliGrup"];
function yaprak(d) {
  const l = new Map(), koy = (v, ...yol) => l.set(JSON.stringify(yol), JSON.stringify(v));
  for (const [alan, v] of Object.entries(d)) {
    if (["yazan", "damga"].includes(alan) || v == null || (alan === "tema" && v === "otomatik")) continue;
    if (DIZILER.includes(alan)) for (const x of v) koy(x, alan, typeof x === "string" ? x : x.id ?? `${x.ders}@${x.gun}T${x.bas}`); // shortcut: iki cihazda aynı anda açılan yeni senaryo aynı numarayı alır, sonraki kalır
    else if (typeof v !== "object") koy(v, alan);
    else for (const [k, x] of Object.entries(v)) if (alan === "yoklama") { if (x.elle) koy(x.elle, alan, k, "elle"); for (const an of Object.keys(x.gun)) koy(x.gun[an], alan, k, "gun", an); } else koy(x, alan, k);
  }
  return l;
}
function yapraktan(l) {
  const d = yeniDurum();
  for (const [yol, yazi] of l) {
    const [alan, k, tur, an] = JSON.parse(yol), v = JSON.parse(yazi);
    if (k === undefined) d[alan] = v; else if (DIZILER.includes(alan)) (d[alan] ??= []).push(v);
    else if (alan === "yoklama") { const y = (d.yoklama[k] ??= { gun: {}, elle: 0 }); if (tur === "elle") y.elle = v; else y.gun[an] = v; } else (d[alan] ??= {})[k] = v;
  }
  return d;
}
// once: değişiklikten önceki yapraklar. Hiç dokunulmamış ilk senaryo damgalanmaz.
function damgala(once) {
  const simdi = yaprak(durum), d = (durum.damga ??= {}), bos = JSON.stringify(ILK_PLANLAR[0]);
  for (const k of new Set([...once.keys(), ...simdi.keys()])) if (once.get(k) !== simdi.get(k) && !(simdi.get(k) === bos && !once.has(k))) d[k] = Math.max(Date.now(), (d[k] ?? 0) + 1);
}
// Sonra değişen geçer. İkisi de damgasızsa (senkrondan önceki kayıtlar) olan olmayanı, uzunu kısayı geçer: sıra fark etmez, iki cihaz aynı sonuca varır.
const degerGecer = (a, b) => a !== b && a !== undefined && (b === undefined || a.length > b.length || (a.length === b.length && a > b));
function birlestir(yerel, uzak) {
  const l = yaprak(yerel), y = yaprak(uzak), damga = { ...yerel.damga }, ud = uzak.damga ?? {};
  for (const k of new Set([...y.keys(), ...Object.keys(ud)])) {
    if (k.startsWith(ADLI)) continue;
    const a = damga[k] ?? 0, b = ud[k] ?? 0, v = y.get(k);
    if (b > a) { damga[k] = b; if (v === undefined) l.delete(k); else l.set(k, v); } else if (a === b && degerGecer(v, l.get(k))) l.set(k, v);
  }
  return { ...yapraktan(l), damga };
}
// Yayımlanmamış ilk taslakta arkadaşın adı anahtardaydı ("ad:deniz"), silinse de damgada kalıyordu. Buradaki kayıt taşınır, öteki cihazdan gelen alınmaz: o da güncellenince kendininkini taşır.
const ADLI = '["arkadaslar","ad:';
function adlariTasi(d) {
  for (const yol of Object.keys(d.arkadaslar ?? {})) if (yol.startsWith("ad:")) { d.arkadaslar[crypto.randomUUID()] = d.arkadaslar[yol]; delete d.arkadaslar[yol]; }
  for (const k of Object.keys(d.damga ?? {})) if (k.startsWith(ADLI)) delete d.damga[k]; return d;
}
// Bir şeyin ilk görüldüğü an: iki cihazdan öncekininki.
const ilkGorulme = (yeni = {}, eski = {}) => Object.fromEntries(Object.entries(yeni).map(([b, l]) => [b, Object.fromEntries(Object.entries(l).map(([k, an]) => [k, eski[b]?.[k] < an ? eski[b][k] : an]))]));

// ---------- Drive ----------
// senkron: bu cihazın kaydı. gorulen: öteki cihazların dosyası → okunan sürümü, giden: gönderilenlerin imi. surum: gorulen'i dolduran Orb'un sürümü.
const CIHAZ_ADI = UYGULAMA ? "telefon" : "bilgisayar", SENKRON_YOK = { cihaz: "", acik: false, hesap: "", gorulen: {}, giden: {}, son: "", hal: "" };
let senkron = { ...SENKRON_YOK }, jeton = null, esitleniyor = false, senkronSaati = null;
async function jetonAl(sor = false) {
  if (jeton?.bitis > Date.now() + 6e4) return jeton.deger;
  const r = await chrome.runtime.sendMessage({ kaynak: "google", kimlik: GOOGLE_KIMLIK, hesap: senkron.hesap, sor, eski: jeton?.deger ?? null }).catch(() => null); jeton = null;
  if (!r?.jeton) throw new Sorun("giris"); jeton = { deger: r.jeton, bitis: Date.now() + r.sure * 1000 }; return jeton.deger;
}
// Arka plandan gider (arkaplan.js, driveIstegi). metin: gönderilecek yazı, sikis: gönderilen ya da gelen sıkıştırılmış.
async function drive(yol, ek = {}, ilk = true) {
  const r = await chrome.runtime.sendMessage({ kaynak: "drive", yol, jeton: await jetonAl(), ...ek }).catch(() => null);
  if (!r) throw new Sorun("ulasilamadi");
  if (r.durum === 401 && ilk) { if (jeton) jeton.bitis = 0; return drive(yol, ek, false); }
  if (r.durum === 401) throw new Sorun("giris"); const ok = r.durum >= 200 && r.durum < 300; if (!ok && r.durum !== 404) throw new Sorun(r.durum === 403 ? "izin" : "ulasilamadi");
  return { ok, json: () => JSON.parse(r.metin) };
}
async function driveListe() {
  const l = []; let sayfa = "";
  do { const r = await drive(`drive/v3/files?spaces=appDataFolder&pageSize=1000&orderBy=createdTime&fields=nextPageToken,files(id,name,modifiedTime)${sayfa && `&pageToken=${encodeURIComponent(sayfa)}`}`); if (!r.ok) throw new Sorun("ulasilamadi"); const x = r.json(); l.push(...x.files); sayfa = x.nextPageToken ?? ""; } while (sayfa);
  return l.map((d) => { const [cihaz, ad] = d.name.split("|"); return { ...d, cihaz, ad }; });
}
async function driveYaz(ad, veri, olan = []) {
  let id = olan[0]?.id;
  if (!id) { const r = await drive("drive/v3/files?fields=id", { yontem: "POST", metin: JSON.stringify({ name: `${senkron.cihaz}|${ad}`, parents: ["appDataFolder"] }) }); if (!r.ok) throw new Sorun("ulasilamadi"); ({ id } = r.json()); }
  if (!(await drive(`upload/drive/v3/files/${id}?uploadType=media`, { yontem: "PATCH", metin: JSON.stringify(veri), sikis: true })).ok) throw new Sorun("ulasilamadi");
  for (const d of olan.slice(1)) await drive(`drive/v3/files/${d.id}`, { yontem: "DELETE" }); // iki sekme aynı anda ilk kez yazdıysa
}

// ---------- Eşitleme ----------
// true: işlendi, bir daha okunmaz.
async function gelen(ad, x) {
  if (ad === "kendi") {
    const y = birlestir(durum, x.kayit); if (JSON.stringify([...yaprak(y)]) !== JSON.stringify([...yaprak(durum)])) { durum = y; temaUygula(); } else durum.damga = y.damga;
    return sakla({ kendi: kendiKaydi() }); // yazılamadıysa okunmuş sayılmaz, bir sonrakinde yeniden gelir
  }
  if (!OKUNANLAR.includes(ad)) return true; if (okunuyor.has(ad)) return false;
  if ((sistem[ad]?.son ?? "") >= x.son) return true;
  try { veriyiKur({ ...okul, [ad]: x.veri }, gorulme, saatKaynagi()); } catch (h) { console.error("senkron", ad, h); return true; } // öteki cihaz başka sürümdeyse kaydını bu sürüm açamayabilir: buradaki durur
  const bulunan = okul[ad]?.bulunan, s = sistem[ad] ?? {}; okul[ad] = bulunan ? { ...x.veri, bulunan } : x.veri; gorulme[ad] = ilkGorulme(x.gorulme, gorulme[ad]);
  // Girişin hali bu cihazın kendisinin. Okuyabiliyorsa az önce ötekinin okuduğunu bir daha okumaz: iki cihaz aynı anda OBS'de numara değiştirmesin.
  await okumayiSakla(ad, { ...s, son: x.son, kimden: x.cihaz, ...(s.hal === "guncel" && !(s.deneme > x.son) && { deneme: x.son }) }, { [`okul:${ad}`]: isaretle(x.veri), [`gorulme:${ad}`]: isaretle(gorulme[ad]) }); return true;
}
const imKur = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 0x01000193); return `${s.length}-${x >>> 0}`; };
function giden(ad) {
  if (ad === "kendi") { const { yazan, ...kayit } = durum; return { im: imKur(JSON.stringify(kayit)), veri: { cihaz: CIHAZ_ADI, kayit } }; }
  const s = sistem[ad]; if (!okul[ad] || !s?.son || s.kimden) return null; // başkasının okuduğu geri gönderilmez
  const { bulunan, ...veri } = okul[ad]; return { im: s.son, veri: { cihaz: CIHAZ_ADI, son: s.son, veri, gorulme: gorulme[ad] } };
}
async function esitle() {
  clearTimeout(senkronSaati); senkronSaati = null; if (!senkron.acik || !senkronVar() || ornek || eklentiEski) return;
  if (esitleniyor) return esitleSonra();
  if (senkron.hal === "giris" && !jeton && !eskidi(senkron.deneme, ARALIK)) return; // Google oturumu kapalıyken her dakika giriş denenmesin
  esitleniyor = true; const s = senkron; s.deneme = new Date().toISOString();
  try {
    const { version: surum } = chrome.runtime.getManifest(); if (s.surum !== surum) Object.assign(s, { surum, gorulen: {} }); // eski sürüm tanımadığı ve açamadığı dosyayı da okunmuş saymıştı (gelen), yenisi hepsine bir kez daha bakar
    const l = await driveListe(), benim = Object.groupBy(l.filter((d) => d.cihaz === s.cihaz), (d) => d.ad); let geldi = false;
    for (const d of l) {
      if (d.cihaz === s.cihaz || s.gorulen[d.id] === d.modifiedTime) continue;
      const r = await drive(`drive/v3/files/${d.id}?alt=media`, { sikis: true }); if (!r.ok) continue; // bu arada silindi
      let x; try { x = r.json(); } catch { continue; } // yarım yazılmış, bir sonrakinde yeniden denenir
      if (senkron !== s || !(await gelen(d.ad, x))) continue; s.gorulen[d.id] = d.modifiedTime; geldi = true;
    }
    if (geldi) { if (!kurulu && Object.keys(SISTEMLER).some((id) => sistem[id]?.son)) { kurulu = true; sakla({ kurulu }); bakisGuncelle(); } veriyiYenile(); }
    for (const ad of ["kendi", ...OKUNANLAR]) { const g = giden(ad); if (senkron !== s || !g || (s.giden[ad] === g.im && benim[ad])) continue; await driveYaz(ad, g.veri, benim[ad]); s.giden[ad] = g.im; }
    for (const d of benim.acilan ?? []) await drive(`drive/v3/files/${d.id}`, { yontem: "DELETE" }); // bu cihazın 0.9.1'e kadar yazdığı ders listesi
    for (const id of Object.keys(s.gorulen)) if (!l.some((d) => d.id === id)) delete s.gorulen[id];
    s.son = new Date().toISOString(); s.hal = "guncel";
  } catch (h) { if (!(h instanceof Sorun)) console.error("senkron", h); s.hal = h.hal ?? "ulasilamadi"; } finally { esitleniyor = false; }
  if (senkron === s) { await sakla({ senkron }); sessizCiz(); }
}
const esitleSonra = () => { if (senkron.acik) senkronSaati ??= setTimeout(esitle, 3000); };
document.addEventListener("visibilitychange", () => { if (document.hidden && senkronSaati) esitle(); }); // kapatmadan önce yazdığı kalmasın

// ---------- Ayarlar ----------
const SENKRON_SOZU = "Bağlanınca derslerin, notların, maillerin, mesajların, kendi kayıtların ve eklediğin arkadaşların programları, kendi Google Drive’ındaki gizli bir klasöre yazılır. Aynı Google hesabını bağladığın öteki cihazında da görünür. Orb’u geliştirenler göremez, Orb da Drive’ındaki öteki dosyaları göremez.";
const baglaDugmesi = (metin) => h`<button type="button" class="dugme ikincil" id="google-bagla" data-eylem="google-bagla">${metin}</button>`;
let ayirSoruluyor = false;
function senkronKarti() {
  if (!senkronVar()) return null;
  if (!senkron.acik) return ayarGrubu("Senkron", h`<li class="soz"><p>${SENKRON_SOZU}</p></li>${ayarDugmesi("google-bagla", IKON.bulut, "Google ile bağla")}`);
  const sorun = { giris: "Google oturumu açılamadı.", izin: "Google Drive izin vermedi ya da yerin dolu.", ulasilamadi: "Google Drive’a ulaşılamadı, yeniden denenecek." }[senkron.hal];
  const son = senkron.son ? h`Son eşitleme: ${zaman(okulSaati(senkron.son))}` : "Henüz eşitlenmedi";
  return ayarGrubu("Senkron", h`<li class="sar">${ayarIci(IKON.bulut, "Google Drive", senkron.hesap || "Bağlı", sorun ? h`<strong class="sorun">${sorun}</strong>` : senkron.hal === "guncel" && h`<span class="iyi">${IKON.onay}<span class="gizli">Eşitlendi</span></span>`)}</li>
    ${senkron.hal === "giris" ? ayarDugmesi("google-bagla", IKON.yenile, "Yeniden bağla", son) : ayarDugmesi("google-esitle", IKON.yenile, "Şimdi eşitle", son)}
    ${ayirSoruluyor ? h`<li class="sar" role="group" aria-label="Bağlantıyı kes">${ayarIci(IKON.kes, "Emin misin?", "Bu cihazın Drive kopyası silinir, öteki cihazlarınki durur.")}<span class="tuslar"><button type="button" class="dugme ikincil kirmizi" id="google-ayir" data-eylem="google-ayir">Kes</button> <button type="button" class="dugme ikincil" id="google-ayir-vazgec" data-eylem="google-ayir-sor">Vazgeç</button></span></li>`
      : ayarDugmesi("google-ayir-sor", IKON.kes, "Bağlantıyı kes", "Bu cihazın Drive kopyası silinir", h`class="kirmizi"`)}`);
}
Object.assign(EYLEMLER, {
  async "google-bagla"() {
    if (ornek) return bildir("Örnekte senkron yok.");
    jeton = null; try { await jetonAl(true); } catch { return bildir("Google’a bağlanılamadı. Hiçbir şey gönderilmedi."); }
    const kim = await drive("drive/v3/about?fields=user(emailAddress)").then((r) => r.json()).catch(() => null), hesap = kim?.user?.emailAddress ?? "";
    senkron = senkron.acik && senkron.hesap === hesap ? { ...senkron } : { ...SENKRON_YOK, gorulen: {}, giden: {}, cihaz: crypto.randomUUID(), acik: true, hesap }; await sakla({ senkron });
    ciz(); const once = kurulu; await esitle(); if (!once && kurulu) location.hash = `#${BASLANGIC}`; ciz(); bildir(senkron.hal === "guncel" ? "Bağlandı ve eşitlendi." : "Bağlandı ama eşitlenemedi, yeniden denenecek."); if (kurulu) yenile();
  },
  async "google-esitle"() { bildir("Eşitleniyor…"); senkron.deneme = ""; await esitle(); ciz(); bildir(senkron.hal === "guncel" ? "Eşitlendi." : "Eşitlenemedi."); },
  "google-ayir-sor"() { ayirSoruluyor = !ayirSoruluyor; odakIste = ayirSoruluyor ? "google-ayir-vazgec" : "google-ayir-sor"; ciz(); },
  async "google-ayir"() {
    ayirSoruluyor = false; odakIste = "google-bagla"; const { cihaz } = senkron; senkron = { ...SENKRON_YOK }; clearTimeout(senkronSaati); senkronSaati = null; await sakla({ senkron }); ciz();
    while (esitleniyor) await new Promise((r) => setTimeout(r, 100)); // süren yazma bitsin, sildikten sonra dosya kalmasın
    try { for (const d of await driveListe()) if (d.cihaz === cihaz) await drive(`drive/v3/files/${d.id}`, { yontem: "DELETE" }); bildir("Bağlantı kesildi, bu cihazın Drive’daki kopyası silindi. Buradaki veriler duruyor."); }
    catch { bildir("Bağlantı kesildi ama Drive’daki kopya silinemedi. Drive’ın ayarlarında, Uygulamaları yönet bölümünden silebilirsin."); }
  },
});
