// Dönem planının iki kaynağı: okulun açılan dersler listesi (analytics.ieu.edu.tr/students_course_program) ve OBS'nin Bölüm Ders Programı sayfası. Yapıları 26.12.2026'da gerçek sayfalarda görüldü.
// dersler: { "CE 221": { ad, siniflar: ["2"], subeler: { "1": { hoca, bloklar: [{ gun: 4, bas: "08:30", bit: "11:05", yer: "E 101" }] } } } }
// gun: 1 Pazartesi … 7 Pazar. siniflar (OBS'deki değeriyle, hazırlık "0") ve yer yalnızca OBS'den gelir. Saati "Asenkron" yazan şubenin bloğu yok.
const okuProgram = (() => {
  const GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"], SUTUNLAR = ["Saat", "Ders Kodu", "Ders Adı", "Derslik", "Öğretim Elemanı"];
  const KOD = /^[\p{Lu}\d][\p{Lu}\d ./-]{1,14}$/u, SAAT = /^([01]\d|2[0-3]):[0-5]\d$/, yazi = (x) => duz(String(x ?? "")), dk = (s) => s.slice(0, 2) * 60 + +s.slice(3);
  // Her satır 45 dakikalık bir ders saati, araları 10 dakika: aynı yerde art arda gelenler tek blok. Tanınmayan satır sayılır, şubesi saatsiz görünmesin diye tek başına ders açmaz. Çoğu tanınmıyorsa null.
  function kur(satirlar, ek) {
    const dersler = {}; let okunamayan = 0;
    for (const x of satirlar.toSorted((a, b) => GUNLER.indexOf(a.gun) - GUNLER.indexOf(b.gun) || a.bas.localeCompare(b.bas))) {
      const { sube, ad, hoca, bas, bit, yer } = x, kod = x.kod.replace(/^(\p{Lu}{2,8})\s*(\d{3,4}\p{Lu}?)$/u, "$1 $2"), gun = GUNLER.indexOf(x.gun) + 1, saatsiz = x.gun === "Asenkron";
      if (!KOD.test(kod) || !/^\d+$/.test(sube) || !(saatsiz || (gun && SAAT.test(bas) && SAAT.test(bit) && bas < bit))) { okunamayan++; continue; }
      const { bloklar } = ((dersler[kod] ??= { ad, ...ek, subeler: {} }).subeler[sube] ??= { hoca, bloklar: [] }), son = bloklar.findLast((b) => b.gun === gun && b.yer === (yer || undefined)); if (saatsiz) continue;
      if (son && dk(bas) - dk(son.bit) <= 10) { if (bit > son.bit) son.bit = bit; } else bloklar.push({ gun, bas, bit, ...(yer && { yer }) });
    }
    return satirlar.length && okunamayan * 2 >= satirlar.length ? null : { dersler, okunamayan };
  }
  return {
    // JSON → { dersler, okunamayan: satır sayısı }. Liste değilse null. Hangi dönemin listesi olduğu yazmıyor.
    acilan: (json) => (Array.isArray(json?.data) ? kur(json.data.map((x) => ({ kod: yazi(x?.ders_kodu), sube: yazi(x?.sube_kod), ad: yazi(x?.ders_ad), hoca: yazi(x?.ogretim_elemani), gun: yazi(x?.gun), bas: yazi(x?.bas_saat), bit: yazi(x?.bit_saat) }))) : null),
    // Bölüm Ders Programı → { donem, bolum, sinif, dersler, okunamayan }, üçü de sayfada seçili olan. Her gün ayrı tabloda, adı dış tabloda tam üstündeki hücrede. Dersi olmayan günün tablosu ya hiç yok ya da tek hücrede "Tanımlı Ders Programı Bulunamadı!" yazıyor.
    bolum(b) {
      const secili = (id) => b.querySelector(id)?.selectedOptions[0], donem = okuObs.donem(b)?.replace("–", "-"), sinif = secili("#cmbSinif")?.value, tablolar = [...b.querySelectorAll('table[id^="grd"]')].filter((t) => /^grd\d$/.test(t.id)); if (!donem || !sinif || !tablolar.length) return null;
      const gunler = tablolar.map((t) => {
        if (/^Tanımlı Ders Programı Bulunamadı/.test(duz(t))) return [];
        const c = t.closest("td"), gun = duz(c?.parentElement.previousElementSibling?.cells[c.cellIndex]), l = okuObs.tablo(t, SUTUNLAR); if (!GUNLER.includes(gun) || !l) return null;
        return l.map((r) => { const [saat, ders, ad, yer, hoca] = r.map((x) => duz(x)), [bas, bit = ""] = saat.split(/ ?- ?/), [, kod = "", sube = ""] = ders.match(/^(.+?) ?\((\d+)\)$/) ?? []; return { kod, sube, ad, hoca, gun, bas, bit, yer: yer.replace(/ ?\[\d+\]$/, "") }; }); // "ENG 101(1)", "E 101[24]"
      });
      const x = gunler.includes(null) ? null : kur(gunler.flat(), { siniflar: [sinif] }); return x && { donem, bolum: duz(secili("#cmbProgram")), sinif, ...x };
    },
    // Okunan sınıfı geçmiş programlara katar: [{ donem, bolum, no, okunan: { sınıf: okunduğu an }, okunamayan: { sınıf: satır sayısı }, dersler }]. O sınıfın eski hali gider, öteki sınıflarınki durur. Dersi çıkmayan sınıf da yazılır; ama boş gelen, okunmuş dersleri silmez ve tarihlerini yenilemez.
    // no: okunurken OBS'de açık olan numara. Numarası yazmayan kayıt (ilk taslağın) kimin olduğu bilinmeden durur, yeniden okunan sınıfın dersleri ondan çıkar.
    kat(liste, { donem, bolum, no, sinif, dersler, okunamayan }, an) {
      const once = liste.find((x) => x.donem === donem && x.bolum === bolum && x.no === no), eski = Object.entries(once?.dersler ?? {}), y = {}; if (!Object.keys(dersler).length && eski.some(([, d]) => d.siniflar.includes(sinif))) return liste;
      const kalani = (l) => Object.fromEntries(l.map(([kod, d]) => [kod, { ...d, siniflar: d.siniflar.filter((s) => s !== sinif) }]).filter(([, d]) => d.siniflar.length)); Object.assign(y, kalani(eski));
      for (const [kod, d] of Object.entries(dersler)) y[kod] = { ...d, siniflar: [...(y[kod]?.siniflar ?? []), sinif].sort(), subeler: { ...y[kod]?.subeler, ...d.subeler } };
      const oteki = liste.filter((x) => x !== once).map((x) => (no && !x.no && x.donem === donem && x.bolum === bolum && Object.keys(dersler).length ? { ...x, dersler: kalani(Object.entries(x.dersler)) } : x)).filter((x) => x.no === no || x.no || Object.keys(x.dersler).length);
      return [...oteki, { donem, bolum, no, okunan: { ...once?.okunan, [sinif]: an }, okunamayan: { ...once?.okunamayan, [sinif]: okunamayan }, dersler: y }];
    },
  };
})();
