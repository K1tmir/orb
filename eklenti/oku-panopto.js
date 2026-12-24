// Panopto. Yapı 23.12.2026'da gerçek listede görüldü. GetSessions giriş yokken de cevap veriyor, oturumu yalnızca Home.aspx söylüyor.
const okuPanopto = {
  // true, false ya da null (sayfa tanınmadı)
  girisli: (html) => { const m = html.match(/isAuthenticated\s*:\s*(true|false)/); return m ? m[1] === "true" : null; },
  // Klasörün adı "CE 221: 2026-1 CE 221 Dersin Adı 1". Liste başka derslerin herkese açık kayıtlarını da içeriyor: dönem, kod ve şubenin ilk sayısı tutmayan klasör alınmaz.
  anahtar: ({ donem, kod, sube }) => (kod ? `${donem}|${kod}|${sube.split("-")[0]}` : null),
  // → { toplam, gelen, kayitlar: [{ id, ders: anahtar, klasor, ad, tarih, sure, konum, ilerleme }] }. anahtarlar: öğrencinin dersleri.
  kayitlar(json, anahtarlar) {
    const d = json?.d; if (!Array.isArray(d?.Results) || typeof d.TotalNumber !== "number" || (d.Results.length && !d.Results.some((x) => x.FolderName))) return null; // klasör adı olmadan kaydın kimin olduğu anlaşılmaz
    const l = d.Results.flatMap((x) => {
      const ders = okuPanopto.anahtar(dersAdi(duz(String(x.FolderName ?? "")).replace(/^[^:]*:\s*/, ""))); if (!ders || !anahtarlar.includes(ders)) return [];
      // Panopto'nun kendi çubuğu da "kaldığın yer / süre". Son saniyeleri izlenmeyen kayıt izlenmiş sayılır.
      const oran = x.Duration > 0 ? Math.round((100 * (x.MostRecentViewPosition ?? 0)) / x.Duration) : 0;
      const an = +(/\((\d+)/.exec(x.StartTime)?.[1] ?? NaN), sure = Math.round(x.Duration ?? 0), konum = Math.round(x.MostRecentViewPosition ?? 0), ad = duz(String(x.SessionName ?? ""));
      if (!/^[\da-f-]{36}$/i.test(x.DeliveryID) || !Number.isFinite(an)) return [null];
      // StartTime Türkiye saatini UTC diye veriyor (23.12.2026: UTC okununca okulun ders saatlerine oturuyor, yoksa üç saat ileri), bu yüzden çevrilmeden alınır.
      // Kayıtların çoğunun adı yalnızca İngilizce tarih; tarih zaten ayrı yazıyor.
      return [{ id: x.DeliveryID, ders, klasor: x.FolderID ?? null, ad: /^\p{L}+day, \p{L}+ \d{1,2}, \d{4} at [\d:]+ [AP]M$/u.test(ad) ? "" : ad, tarih: new Date(an).toISOString().slice(0, 16), sure, konum, ilerleme: oran >= 97 ? 100 : oran }];
    });
    return l.includes(null) ? null : { toplam: d.TotalNumber, gelen: d.Results.length, kayitlar: l };
  },
};
