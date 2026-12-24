// Okulun akademik takvim sayfası (www.ieu.edu.tr/tr/akademik-takvim) → AKADEMIK_OKUL: { tür: [{ donem, notlar, satirlar: [[ad, tarih yazısı, ilk gün, son gün]] }] }.
// Beklenen yapı yoksa null döner: arayüz "okunamadı" yazar, "boş" demez.
const AY_SIRASI = ["ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"];

// "23 Kasım-11 Aralık 2026" → ["2026-11-23", "2026-12-11"]. Yazılmayan yıl sağdaki tarihten gelir. Tarih yoksa [null, null].
function akademikTarih(yazi) {
  const l = [...yazi.toLocaleLowerCase("tr-TR").matchAll(new RegExp(`(\\d{1,2})((?:\\s*[-–]\\s*\\d{1,2})*)\\s+(${AY_SIRASI.join("|")})(?:\\s+(\\d{4}))?`, "g"))];
  let sag = null; const gunler = [];
  for (const [, ilk, digerleri, ayAdi, y] of l.reverse()) {
    const ay = AY_SIRASI.indexOf(ayAdi) + 1, yil = y ? +y : sag && sag.yil - (ay > sag.ay); if (!yil) return [null, null];
    sag = { yil, ay };
    for (const g of [ilk, ...(digerleri.match(/\d+/g) ?? [])]) { const iso = `${yil}-${iki(ay)}-${iki(+g)}`, t = new Date(`${iso}T00:00`); if (isNaN(t) || isoGun(t) !== iso) return [null, null]; gunler.push(iso); }
  }
  gunler.sort(); return gunler.length ? [gunler[0], gunler.at(-1)] : [null, null];
}

// Okul bazı sözcükleri büyük harfle yazıyor. Ders kodları (ENG 101) kalır.
const kucukHarf = (s) => buyuk(s.replace(/(?<![\p{L}\d])\p{Lu}{2,}(?!\p{L}|\s*\d{3})/gu, (k) => k.toLocaleLowerCase("tr-TR").replace(/^ingilizce$/, "İngilizce").replace(/ermesı$/, "ermesi")));
const akademikYazi = (e) => e.textContent.replace(/\(\*\)/g, "").replace(/\s+/g, " ").trim();

function okuAkademik(belge) {
  const sonuc = {};
  for (const tur of ["hazirlik", "lisans", "tip_donemi", "lisansustu"]) {
    const donemler = [];
    for (const tr of belge.querySelectorAll(`#${tur} table tr`)) {
      const c = [...tr.cells], y = c.map(akademikYazi), m = c.length === 1 && y[0].toLocaleUpperCase("tr-TR").match(/(\d{4})\s*[-–]\s*(\d{4}) ÖĞRETİM YILI (GÜZ|BAHAR|YAZ) DÖNEMİ/), d = donemler.at(-1);
      if (m) donemler.push({ donem: `${m[1]}–${m[2]} ${buyuk(m[3].toLocaleLowerCase("tr-TR"))}`, notlar: [], satirlar: [] });
      else if (c.length === 1 && d && y[0]) d.notlar.push(y[0]);
      else if (c.length === 2 && d && y[0]) d.satirlar.push([kucukHarf(y[0].replace(/(\S)- /g, "$1 - ")), y[1].replace(/(?<![\d.:])0(\d)(?![\d.:])/g, "$1").replace(/(?<=[\p{L}\d])\s*-\s*(?=\d)/gu, "–"), ...akademikTarih(y[1])]);
    }
    if (!donemler.length || donemler.some((d) => !d.satirlar.length)) return null;
    sonuc[tur] = donemler;
  }
  return sonuc.lisans.some((d) => donemTarihleri(d)) ? sonuc : null;
}

// Bir dönemin ilk ders günü, derslerin bittiği günün ertesi ve resmî tatiller. Haftalar ve devamsızlık bunlara göre sayılır. İlk günü "saat 12:00'den sonra" başlayan bayramda o gün "2027-03-08T12:00" diye durur: sabah ders var.
function donemTarihleri({ satirlar }) {
  const bul = (r) => satirlar.find(([ad, , bas]) => bas && r.test(ad)), bas = bul(/^derslerin başlaması$/i), son = bul(/^derslerin sona ermesi$/i), yaz = bul(/yaz okulu dönemi başlangıç-bitiş/i);
  if (!yaz && !(bas && son)) return null;
  const tatiller = satirlar.filter(([ad, , b]) => b && /\(resmî tatil\)/i.test(ad)).flatMap(([, yazi, b, s]) => { const l = [], saat = yazi.match(/^[^,]*saat (\d\d)[.:](\d\d)['’]\p{L}+ sonra/u); for (let g = b; g <= s; g = isoGun(gunEkle(`${g}T00:00`, 1))) l.push(saat && g === b ? `${g}T${saat[1]}:${saat[2]}` : g); return l; });
  return { bas: (yaz ?? bas)[2], son: isoGun(gunEkle(`${yaz ? yaz[3] : son[3]}T00:00`, 1)), tatiller: [...new Set(tatiller)] };
}
