// Sınav sitesi (analytics.ieu.edu.tr/sinav_programi): öğrencinin kendi sınavları, saati ve dersliğiyle. Yalnızca ara sınav ve final haftalarından önce açılıyor. Yapısı 24.12.2026'da gerçek listede görüldü.
// Hangi sınav olduğu (ara sınav, final) yazmıyor, onu kur.js bulur. kontrol2: sitenin kendisi "İptal edildi" diye gösteriyor.
const YERI_SONRA = { MF: "yerin Mühendislik Fakültesi sitesinde yazacak", YDYO: "yerin Yabancı Diller Yüksekokulu sitesinde yazacak" }; // sitenin kendi açıklaması
// JSON → { liste: [{ kod, ad, tarih, bitis, yer, iptal }], okunamayan: [ders] }. Liste değilse null.
function okuSinav(json) {
  if (!Array.isArray(json)) return null;
  const liste = [], okunamayan = [], yazi = (x) => duz(String(x ?? ""));
  for (const x of json) {
    const kod = yazi(x?.ders_kodu).replace(/^(\p{Lu}{2,8})\s*(\d{3,4}\p{Lu}?)$/u, "$1 $2"), g = yazi(x?.sinav_tarihi).match(/^(\d\d)-(\d\d)-(\d{4})$/), an = (saat) => { const t = g && tarihOku(`${g[3]}-${g[2]}-${g[1]} ${yazi(saat)}`); return t?.length > 10 ? t : null; };
    const tarih = an(x?.baslangic_saati), bitis = an(x?.bitis_saati), yer = yazi(x?.sinav_yeri); if (!kod || !tarih) { okunamayan.push(kod || "adsız ders"); continue; }
    liste.push({ kod, ad: yazi(x.ders_adi), tarih, bitis: bitis > tarih ? bitis : null, yer: YERI_SONRA[yer.toLocaleUpperCase("tr-TR")] ?? (yer || null), iptal: x.kontrol2 === true }); // bitişe "YEDEK" yazılabiliyor
  }
  return json.length && !liste.length ? null : { liste, okunamayan };
}
