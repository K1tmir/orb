// Öğrenci kulüpleri sitesi (club.ieu.edu.tr), herkese açık, giriş istemez. Beklenen yapı yoksa null döner.
const okuKulup = {
  // Bütün etkinlikler tek sayfada, geçmiştekiler de. Yalnızca bitmemişler alınır. Sitede numara yok: kimlik kulüp, ad ve günden kurulur, saati ya da yeri değişen aynı etkinlik kalır.
  etkinlikler(b, bugun) {
    const l = [...b.querySelectorAll('.modal[id*="EventsArray"]')].map((m) => {
      const alan = Object.fromEntries([...m.querySelectorAll(".event-info-label")].map((x) => [duz(x), x.nextElementSibling])), ad = duz(m.querySelector(".modal-title")), kulup = alan["Kulüp"] && duz(alan["Kulüp"]);
      const [bas, bit] = [...(alan.Tarih?.textContent ?? "").matchAll(/(\d\d:\d\d),\s*(\d{1,2})\s+(\p{L}+)\s+(\d{4})/gu)].map(([, saat, g, ay, y]) => { const n = AY_SIRASI.indexOf(ay.toLocaleLowerCase("tr-TR")) + 1; return n ? `${y}-${iki(n)}-${iki(+g)}T${saat}` : null; });
      return ad && kulup && bas && { ad, kulup, bas, bit: bit > bas ? bit : bas, yer: alan.Konum ? duz(alan.Konum) : "", metin: metinOku(alan.Program), afis: m.querySelector(".event-modal-image img")?.getAttribute("src") ?? null };
    }), okunan = l.filter(Boolean), sayac = new Map();
    if (okunan.length <= l.length / 2) return null; // hiç yok ya da çoğu tanınmadı
    return { kulupler: [...new Set(okunan.map((e) => e.kulup))], etkinlikler: okunan.filter((e) => e.bit.slice(0, 10) >= bugun).sort((a, b) => a.bas.localeCompare(b.bas)).map((e) => { const k = ozetle(`${e.kulup}|${e.ad}|${e.bas.slice(0, 10)}`), n = (sayac.get(k) ?? 0) + 1; sayac.set(k, n); return { id: n > 1 ? `${k}-${n}` : k, ...e }; }) };
  },
  // Kulüp listesi altışar geliyor: { html, lastPage }.
  liste(j) {
    const adlar = j?.html && [...new DOMParser().parseFromString(j.html, "text/html").querySelectorAll(".x-card-header")].map((x) => duz(x)).filter(Boolean);
    return adlar?.length ? { adlar, son: +j.lastPage || 1 } : null;
  },
};
