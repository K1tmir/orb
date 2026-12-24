// AKTS kataloğunun ders sayfası (ects.ieu.edu.tr, herkese açık). Bir dersin iki sayfası olabiliyor: yenisi syllabus_v2.php, eskisi syllabus.php. Başlıkları aynı, önkoşulu yazışları farklı.
// → { yok: true }: bu kodla ders yok. Yoksa { konular, hazirlik, kredi, akts, kitap, onerilen, asistanlar, onkosul, onkosulMetni }. Beklenen yapı yoksa null.
// onkosul: [[[kod, en]]], dıştakilerin hepsi gerekli, içtekilerden biri yeter. en: en düşük not ya da "devam" (almış olmak yeter). Böyle okunamayan koşulun yalnızca yazısı kalır (onkosulMetni).
const okuEcts = (() => {
  const yazi = (e) => bagDuz(metinOku(e).join(" ")).replace(/\s+/g, " "), dolu = (s) => (/^[-–—.]*$/.test(s) ? null : s);
  const KOD = /(?<![\p{L}\d])(\p{Lu}{2,8}) ?(\d{3,4}\p{Lu}?)(?![\p{L}\d])/u, BAG_SOZU = { and: "ve", ve: "ve", or: "ya da", veya: "ya da" };
  const en = (s) => (/attend|enrol|devam|kayıt/i.test(s) ? "devam" : s.match(/(?<!\p{L})(?:AA|BA|BB|CB|CC|DC|DD|FD)(?!\p{L})/u)?.[0]);
  const sinif = (s) => s.replace(/^.*(?:junior|3(?:rd|th)[- ]year).*$/i, "3. sınıf olmak").replace(/^.*(?:senior|4th[- ]year).*$/i, "4. sınıf olmak").replace(/Sınıf olmak/, "sınıf olmak");
  // l: [{ bag, kod, soz }]. "ve" ile "ya da" karışıksa hangisinin önce geldiği belli değil, öyle bir koşul denetlenmez, yalnızca yazılır.
  function kosul(l) {
    const baglar = new Set(l.slice(1).map((x) => x.bag)), [bag] = baglar, liste = l.map((x) => [x.kod, en(x.soz)]);
    if (liste.every(([k, e]) => k && e) && baglar.size < 2 && (l.length < 2 || bag)) return { onkosul: bag === "ya da" ? [liste] : liste.map((x) => [x]) };
    return { onkosulMetni: l.map((x, i) => `${!i ? "" : x.bag ? ` ${x.bag} ` : ", "}${x.kod ?? (i ? sinif(x.soz).replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLocaleLowerCase("tr-TR")) : sinif(x.soz))}`).join("") };
  }
  // Yeni sayfa tek yazı: "SE 116 - Dersin adı (SE 116 To get a grade of at least FD)". Birden çok ders varsa koşulun tamamı her birinin parantezinde yineleniyor. Adı başta geçmeyen ders artık açılmıyor, sayılmaz.
  function yazidanKosul(s) {
    const bas = [...s.matchAll(/(?:^|\),\s*)(\p{Lu}{2,8}) ?(\d{3,4}\p{Lu}?) - /gu)], acik = bas.map((m) => `${m[1]} ${m[2]}`); if (!bas.length) return kosul([{ soz: s }]);
    const parantez = (p) => { const son = p.lastIndexOf(")"); let d = 0; for (let i = son; i >= 0; i--) { if (p[i] === ")") d++; else if (p[i] === "(" && !--d) return p.slice(i + 1, son); } return ""; };
    const ifade = new Set(bas.map((m, i) => parantez(s.slice(m.index + (i ? 1 : 0), bas[i + 1] ? bas[i + 1].index + 1 : undefined)))), hepsi = kosul(acik.map((kod) => ({ kod, soz: "" })));
    if (ifade.size > 1) return hepsi;
    const [x] = ifade, l = []; let d = 0, bag;
    for (const m of x.matchAll(new RegExp(`[()]|(?<!\\p{L})(?:and|or|ve|veya)(?!\\p{L})|${KOD.source}`, "gu"))) {
      if (m[0] === "(") d++; else if (m[0] === ")") d--; else if (d) continue;
      else if (BAG_SOZU[m[0]]) bag = BAG_SOZU[m[0]]; else { if (l.length) l.at(-1).son = m.index; l.push({ bag, kod: `${m[1]} ${m[2]}`, bas: m.index + m[0].length }); bag = undefined; }
    }
    if (!l.length) return acik.length > 1 ? hepsi : kosul([{ kod: acik[0], soz: x }]);
    const gecerli = l.map((y) => ({ ...y, soz: x.slice(y.bas, y.son) })).filter((y) => acik.includes(y.kod)); return gecerli.length ? kosul(gecerli) : hepsi;
  }
  return (belge) => {
    if (/Uyarı: Ders kodu bulunamadı/.test(belge.body.textContent)) return { yok: true };
    const satirlar = [...belge.querySelectorAll("tr")], alan = (ad) => satirlar.find((r) => r.cells.length > 1 && duz(r.cells[0]) === ad)?.cells[1];
    const on = alan("Ön-Koşul(lar)"), haftalar = belge.querySelector("#weeks"), kitap = alan("Ders Kitabı"), onerilen = alan("Önerilen Okumalar/Materyaller"); if (!on || !kitap || !onerilen || !haftalar) return null; // haftaları girilmemiş derste de tablo var, yalnızca başlık satırıyla
    const y = { konular: [], hazirlik: [] };
    for (const r of haftalar.rows) { const n = +duz(r.cells[0]); if (n >= 1 && n <= 16 && r.cells.length > 2) { y.konular[n - 1] = dolu(yazi(r.cells[1])); y.hazirlik[n - 1] = dolu(yazi(r.cells[2])); } }
    const tablo = on.querySelector("#pre_requisites table"), yeniSayfa = !on.querySelector("#pre_requisites");
    // Eski sayfada her satır bir kaynak. Yeni sayfa virgülleri satır sonuna çevirmiş, kitapların arasını da: orada künye ISBN, adres ya da uzun bir satırın sonundaki nokta ya da yılla biter.
    const bitti = (s) => /(?:\d[\dX-]{8,}|https?:\/\/\S+)\W*$/.test(s) || (s.length >= 40 && /(?:\.\)?|(?:19|20)\d\d\)?)$/.test(s));
    const kaynak = (e) => {
      const l = []; let son = null;
      for (const p of metinOku(e)) for (const satir of bagDuz(p).replace(/(ISBN[^\n]{0,12}?\d[\dX-]{8,}) (?=\p{Lu}\p{Ll})/gu, "$1\n").split("\n")) {
        const s = satir.replace(/^[•\-–]\s*/, "").trim(); if (!dolu(s)) continue;
        if (son && (/^ISBN/i.test(s) || (yeniSayfa && !bitti(son)))) l.push(`${l.pop()}${yeniSayfa ? "," : ""} ${s}`); else l.push(s); son = s;
      }
      return l;
    };
    const s = duz(on);
    const parcalar = tablo && [...tablo.rows].map((r) => [...r.cells].map(duz)).filter((c) => c.length > 2 && c[2]).map(([bag, kod, soz]) => ({ bag: BAG_SOZU[bag], kod: kod.match(KOD)?.slice(1).join(" "), soz }));
    const [ust, alt] = [...(belge.querySelector("#my_table")?.rows ?? [])].map((r) => [...r.cells].map((c) => duz(c))), deger = (ad) => { const x = alt?.[ust.indexOf(ad)]; return /^\d+(?:[.,]\d+)?$/.test(x ?? "") ? +x.replace(",", ".") : null; };
    return { ...y, kredi: deger("Yerel Kredi"), akts: deger("AKTS"), kitap: kaynak(kitap), onerilen: kaynak(onerilen), asistanlar: [...(alan("Yardımcı(ları)")?.querySelectorAll("li") ?? [])].map(duz).filter(dolu), ...(parcalar?.length ? kosul(parcalar) : /^(yok|none)?$/i.test(s) || !dolu(s) ? {} : tablo ? { onkosulMetni: s } : yazidanKosul(s)) };
  };
})();
