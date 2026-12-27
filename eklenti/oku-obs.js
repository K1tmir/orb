// OBS (Proliz) sayfaları. Sütunlar sırasıyla değil adıyla bulunur. Beklenen tablo ya da sütun yoksa, hücrede tanınmayan bir şey varsa null ("okunamadı").
// Yapıları 23.12.2026'da girişli OBS sekmesinden bakıldı. Hiç görülmeyenler: açıklanmış sınav tarihi, dolu "müfredat dışı" tablosu.
const MEVSIMLER = ["Güz", "Bahar", "Yaz", "Tek ders sınavı"]; // bir yılın dönemleri, sırasıyla. Mezuniyetine tek ders kalanın sınavı OBS'de ayrı dönem: "2025 - 2026 Akademik Yılı Sonu Tek Ders Sınavı"
const okuObs = (() => {
  const sayiya = (s) => (/^\d{1,3}(?:[.,]\d+)?$/.test(s) ? +s.replace(",", ".") : null), KOD = "(\\p{Lu}{2,8})\\s*(\\d{3,4}\\p{Lu}?)", KODU = new RegExp(`^${KOD}$`, "u"), KODLARI = new RegExp(`^${KOD}(?:\\s*[/,&]\\s*${KOD})*$`, "u"), KODSU = /^[\p{Lu}\d][\p{Lu}\d ./-]{1,14}$/u, HARF = "\\p{Lu}{1,4}|(?=.*\\bNI\\b)[\\p{Lu} ()*/+.-]{2,15}"; // HARF: ortalamaya katılmayan dersin NI'si "harf notu ile birlikte" yazılıyor (m. 21), biçimi görülmedi. KODSU: değişim ya da muafiyet gibi alışılmadık tek bir kod bütün tabloyu okunamaz yapmasın
  const dersKodu = (s) => s.replace(KODU, "$1 $2"), bosMu = (s) => /^-*$/.test(s), hepsi = (l) => (l?.every(Boolean) ? l : null);
  // Boş liste OBS'de tek hücreli tablo: hücre boş ya da "Kayıtlı Ders Bulunamadı" yazıyor, satır sayısı da tablonun kendisinde duruyor. Tablonun hiç olmaması boş demek değil.
  function tablo(t, adlar) {
    const l = [...(t?.rows ?? [])].map((r) => [...r.cells]); if (!l.length) return null;
    if (l.every((r) => r.length < 2 && (!duz(r[0]) || t.getAttribute("grdinit_ds_cnt") === "0"))) return [];
    const bas = l.find((r) => adlar.every((a) => r.some((c) => duz(c) === a))); if (!bas) return null;
    const yer = adlar.map((a) => bas.findIndex((c) => duz(c) === a)), veri = l.slice(l.indexOf(bas) + 1).filter((r) => r.length > 1); // tek hücreli satır: sayfa seçici
    return veri.every((r) => r.length === bas.length) ? veri.map((r) => yer.map((i) => r[i])) : null;
  }
  const donemAdi = (s) => { const m = s.toLocaleLowerCase("tr-TR").match(/(?<!\d)(?:20)?(\d\d)\s*[-–/]\s*(?:20)?(\d\d)(?!\d).*?(güz|bahar|yaz|tek ders sınavı)/); return m ? `20${m[1]}–20${m[2]} ${buyuk(m[3])}` : null; };
  // "(Açıklanmadı)" ya da tarih ve saat. Saati okunamayan tarih yorumlanmaz, OBS'nin yazısı olduğu gibi gösterilir.
  function sinavAni(s) {
    if (!s || /açıklanmadı/i.test(s)) return { tarih: null };
    const t = tarihOku(s.replace(/\//g, ".").replace(/(\d{4})(\D+)(\d{1,2})\.(\d\d)(?!\d)/, "$1$2$3:$4")); return t?.length > 10 && !t.endsWith("T00:00") ? { tarih: t } : { tarih: null, yazi: s };
  }
  // "[YY-YYG] KOD 100 Dersin Adı Z 3 6 AA": dönem (YT: yıl sonu tek ders sınavı), alınan ders, zorunlu ya da seçmeli, kredi, AKTS, harf. Süren dersin harfi yok. Tekrar alınanın yalnızca son alınışı yazıyor, eskileri transkriptte.
  const ALINAN = new RegExp(`^\\[(\\d\\d)-\\d\\d(G|B|YT?)\\]\\s*${KOD}\\s+(.+?)\\s+[ZS]\\s+(\\d+(?:[.,]\\d+)?)\\s+(\\d+(?:[.,]\\d+)?)(?:\\s+(${HARF}|-+))?$`, "u");
  const alinanlar = (s) => (!s ? [] : hepsi(s.split(/(?=\[\d\d-\d\d)/).map((x) => { const m = x.trim().match(ALINAN); return m && { yil: 2000 + +m[1], mevsim: MEVSIMLER[["G", "B", "Y", "YT"].indexOf(m[2])], kod: `${m[3]} ${m[4]}`, ad: m[5], kredi: sayiya(m[6]), akts: sayiya(m[7]), harf: bosMu(m[8] ?? "") ? null : m[8] }; })));
  const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const ISARET = ["#cmbDonemler", "#grd_not_listesi", "#grdGenel", "#grdOrtalamasi", "#grd_ders", "#grd_genel", "#grdDuyurular", ".course-info"], SUTUN = ["Şb", "Ders Kodu", "Ders Adı", "Sınav Notları", "Ort", "Not", "Durumu", "Sınav Adı", "Tarihi", "E.Oran", "Derslik", "Toplam Devamsızlık Saati", "Dönem Adı", "Genel Not Ortalaması", "Kredi", "AKTS", "Harf", "Saat", "Pazartesi"];
  return {
    tablo,
    // Teknik rapor için: beklenenlerden hangileri sayfada var. Sayfanın kendi yazısı dönmez.
    isaretler: (b) => { const h = new Set([...b.querySelectorAll("td, th")].map((c) => duz(c))); return [...ISARET.filter((s) => b.querySelector(s)), ...SUTUN.filter((s) => h.has(s))]; },
    // Sayfanın gösterdiği dönem, "2026–2027 Güz". Yazmıyorsa null.
    donem: (b) => donemAdi(duz(b.querySelector("#cmbDonemler")?.selectedOptions[0])),
    // Liste birden çok sayfaya bölünmüşse yalnızca ilki gelir.
    tekSayfa: (b) => [...b.querySelectorAll('select[id$="cmb_PageSelector"]')].every((s) => s.options.length < 2),
    // Not Listesi. Notlar tek hücrede: "Ara Sınav_ : 78    Ödev_1 : --    Küç.Snv.1 : GR". "--" girilmemiş, sayı olmayan başka bir şey (GR) olduğu gibi kalır.
    notlar: (b) => hepsi(tablo(b.querySelector("#grd_not_listesi"), ["Şb", "Ders Kodu", "Ders Adı", "Sınav Notları", "Ort", "Not", "Durumu"])?.map(([sube, kod, ad, notlar, ort, harf, durum]) => {
      const l = hepsi(notlar.textContent.split(/\s{3,}/).map((x) => x.trim()).filter(Boolean).map((x) => { const m = x.match(/^(.+?)\s*:\s*(.*)$/); return m && { ad: gorunmez(m[1]).replace(/\s+/g, " "), puan: sayiya(m[2]), ...(sayiya(m[2]) == null && !bosMu(m[2]) && { yazi: duz(m[2]) }) }; }));
      return l && duz(kod) && { kod: dersKodu(duz(kod)), ad: duz(ad), sube: duz(sube), sinavlar: l, ort: sayiya(duz(ort)), harf: bosMu(duz(harf)) ? null : duz(harf), durum: duz(durum) };
    })),
    sinavlar: (b) => hepsi(tablo(b.querySelector("#grdGenel"), ["Ders Kodu", "Sınav Adı", "Tarihi", "E.Oran", "Derslik"])?.map((r) => { const [kod, ad, tarih, oran, yer] = r.map((c) => duz(c)); return kod && ad && (sayiya(oran) != null || !oran) && { kod: dersKodu(kod), ad, ...sinavAni(tarih), oran: sayiya(oran), yer: yer || null }; })),
    // Saat iki parça: "(Teorik:2)  (Uygulama:0)". Hoca hiç girmediyse "Yoklama Girişi Yapılmamış", o zaman null. Yanındaki ayrıntıda yazan sınır (%110) gerçek değil, okunmaz.
    devamsizlik: (b) => hepsi(tablo(b.querySelector("#grdGenel"), ["Ders Kodu", "Toplam Devamsızlık Saati"])?.map((r) => { const [kod, yazi] = r.map((c) => duz(c)), s = yazi.match(/^\(Teorik: ?(\d+)\) ?\(Uygulama: ?(\d+)\)$/); return kod && (s || /^(yoklama girişi yapılmamış|devam zor\. ?yok)$/i.test(yazi) || bosMu(yazi)) && { kod: dersKodu(kod), saat: s ? +s[1] + +s[2] : null, ...(/^devam/i.test(yazi) && { serbest: true }) }; })),
    // Dönem Ortalamaları'ndaki son genel ortalama. Orb'un hesabı bununla karşılaştırılır.
    ortalama(b) {
      const l = tablo(b.querySelector("#grdOrtalamasi"), ["Dönem Adı", "Genel Not Ortalaması"])?.map(([d, o]) => ({ d: donemAdi(duz(d)), o: sayiya(duz(o)) })); if (!l || l.some((x) => !x.d)) return null;
      const sira = ({ d }) => +d.slice(0, 4) * 4 + MEVSIMLER.indexOf(d.slice(10)); return { genel: l.filter((x) => x.o != null).sort((x, y) => sira(x) - sira(y)).at(-1)?.o ?? null };
    },
    // Müfredat Durum. alinan: o yuvaya sayılan alınışlar. Okunamayan alınışta alinan null, dersin adı söylenir. haric: müfredat dışı ders var, yapısı görülmediği için okunmuyor.
    mufredat(b) {
      const dersler = []; let sira = null;
      for (const r of b.querySelector("#grd_ders")?.rows ?? []) {
        const c = [...r.cells].map((x) => duz(x)), m = c.length === 1 && c[0].match(/^(\d)\. Sınıf (Güz|Bahar|Yaz)$/);
        if (m) { sira = (m[1] - 1) * 2 + (m[2] !== "Güz"); continue; }
        if (c[0] === "Ders Kodu" || (c.length === 1 && (!c[0] || c[0].startsWith("Müfredat Toplam")))) continue;
        if (sira == null || c.length !== 7 || !c[0] || !c[1] || sayiya(c[3]) == null || sayiya(c[4]) == null) return null;
        const alinan = alinanlar(c[6]); dersler.push({ sira, kod: dersKodu(c[0]), ad: c[1], kredi: sayiya(c[3]), akts: sayiya(c[4]), alinan });
      }
      return dersler.length ? { dersler, haric: [...(b.querySelector("#grdMufHaricDersler")?.rows ?? [])].some((r) => duz(r)) } : null;
    },
    // Transkript Senaryosu: bütün alınışlar, bırakılanlar ve sürenler de. Dönemin adı iç tabloda, iki dönem yan yana: başlıkta "Ders Kodu" iki kez geçiyor.
    // Kodun ipucunda aynı yere sayılan bütün alınışlar yazıyor, yenisi önde: "(2025 - 2026 … Bahar Dönemi)GEET 101[75 - CB];(2023 - 2024 … Bahar Dönemi)GEET 205[30 - FF]". asil: yerine alınan dersin kodu. Kalınan seçmelinin yerine başkası alınınca eskisi Müfredat Durum'da hiç yazmıyor ve ortalamadan düşüyor.
    transkript(b) {
      const t = b.querySelector("#grd_genel"), l = []; let donemler = [], bas = []; if (!t) return null;
      for (const r of t.rows) {
        const ic = r.querySelector("table")?.rows[0], c = [...(ic ?? r).cells].map((x) => duz(x)); if (ic) { if (donemAdi(c[0])) donemler = c.map(donemAdi); continue; } // öbür iç tablo dönemin ortalaması
        if (c[0] === "Ders Kodu") { bas = c; continue; } if (c.length < 2) continue;
        if (c.length !== bas.length) return null;
        for (const [sira, i] of bas.flatMap((x, i) => (x === "Ders Kodu" ? [i] : [])).entries()) {
          if (!c[i]) continue;
          const al = (ad) => c[bas.indexOf(ad, i)], kod = dersKodu(c[i]), [yil, mevsim] = donemler[sira]?.split(/–\d+ /) ?? [], harf = al("Harf"); if (!yil || !KODSU.test(kod) || !al("Ders Adı") || !(bosMu(harf ?? "x") || new RegExp(`^(?:${HARF})$`, "u").test(harf))) return null;
          const asil = dersKodu(duz(r.cells[i].querySelector("a")?.title.match(/^\([^()]+\)([^()[\];]+)\[/)?.[1] ?? ""));
          l.push({ yil: +yil, mevsim, kod, ad: al("Ders Adı"), kredi: sayiya(al("Kredi") ?? ""), akts: sayiya(al("AKTS") ?? ""), harf: bosMu(harf) ? null : harf, ...(asil && asil !== kod && { asil }) });
        }
      }
      return l;
    },
    // Genel Duyurular. ek: ekini getiren düğmenin adı (arkaplan.js, "ek"). Uzun başlığın sonu "..." ile kesik geliyor.
    duyurular(b) {
      const t = b.querySelector("#grdDuyurular"), l = [...(t?.rows ?? [])].filter((r) => r.cells.length > 1); if (!t || (!l.length && duz(t) && t.getAttribute("grdinit_ds_cnt") !== "0")) return null;
      return hepsi(l.map((r) => { const baslik = duz(r.querySelector('a[id*="btnDuyuruGoster_"]')), ek = r.querySelector('a[id*="lnkDuyuruDosya_"]')?.getAttribute("href")?.match(/'(grdDuyurular\$ctl\d+\$lnkDuyuruDosya)'/)?.[1]; return baslik && { baslik, tarih: tarihOku(duz(r.cells[2])), donem: donemAdi(baslik), ek }; }));
    },
    finalMi: ({ baslik }) => { const s = baslik.toLocaleLowerCase("tr-TR").replaceAll("ı", "i"); return /final.*(program|takvim|schedule)/.test(s) && !/mazeret|make-?up|bütünleme|tek ders/.test(s); }, // "FINAL" Türkçe küçültülünce "fınal" olur
    // Final programı, oku-pdf.js'in satırları: "KOD 100 | Dersin Adı | 1 Ocak 2000 Cumartesi | 09:00 | 11:00". Derslik yazmıyor, uzun ders adı kendi satırlarına taşıyor.
    // Tarihi okunamayan ya da iki ayrı tarihi olan ders yorumlanmaz, yazısı gösterilir. Tarihi olan bir satırın kodu tanınmıyorsa tablo başka bir şeydir: hepsi okunamadı.
    finaller(satirlar) {
      const l = new Map();
      for (const r of satirlar) {
        const g = r.findIndex((x) => tarihOku(x)), [tarih, bitis] = [1, 2].map((i) => tarihOku(`${r[g]} ${r[g + i]}`)).map((t) => (t?.length > 10 ? t : null)), olur = tarih && tarih < bitis;
        if (!KODLARI.test(r[0])) { if (olur) return null; continue; }
        for (const [, harf, no] of r[0].matchAll(new RegExp(KOD, "gu"))) l.set(`${harf} ${no}`, [...(l.get(`${harf} ${no}`) ?? []), { ...(olur && { tarih, bitis }), yazi: r.slice(Math.max(g, 1)).join(" ") }]);
      }
      return l.size ? [...l].map(([kod, x]) => { const yazilar = [...new Set(x.map((y) => y.yazi))]; return { kod, ...(yazilar.length < 2 && x[0].tarih ? { tarih: x[0].tarih, bitis: x[0].bitis } : { yazi: yazilar.join(" ya da ") }) }; }) : null;
    },
    // Ders Programı: satır saat, sütun gün. Hücredeki her ders bir .course-info: "CE 221(2)", adı, "M 101[60]" (derslik ve kaç kişilik olduğu), hocası.
    haftalik(b) {
      const t = [...b.querySelectorAll("table")].find((x) => { const c = [...(x.rows[0]?.cells ?? [])].map((y) => duz(y)); return c[0] === "Saat" && c.includes("Pazartesi"); }); if (!t) return null;
      const [bas, ...satirlar] = [...t.rows].map((r) => [...r.cells]), gunler = bas.map((c) => GUNLER.indexOf(duz(c))), l = [];
      for (const [satir, r] of satirlar.entries()) {
        const saat = duz(r[0]).match(/^(\d\d:\d\d) ?- ?(\d\d:\d\d)$/); if (!saat || r.length !== bas.length) return null;
        for (const [x, c] of r.entries()) {
          if (!x || bosMu(duz(c))) continue;
          const dersler = [...c.querySelectorAll(".course-info")]; if (!(gunler[x] >= 0) || !dersler.length) return null;
          for (const d of dersler) {
            const kod = dersKodu(duz(d.querySelector(".course-code")).replace(/ ?\(\d+\)$/, "")), yer = d.querySelector(".course-room"); if (!KODSU.test(kod) || !yer) return null;
            const ders = { kod, gun: gunler[x], yer: duz(yer).replace(/ ?\[\d+\]$/, "") }, once = l.find((y) => y.kod === kod && y.gun === ders.gun && y.yer === ders.yer && y.satir === satir - 1);
            if (once) Object.assign(once, { bit: saat[2], saat: once.saat + 1, satir }); else if (!l.some((y) => y.kod === kod && y.gun === ders.gun && y.satir === satir)) l.push({ ...ders, bas: saat[1], bit: saat[2], saat: 1, satir });
          }
        }
      }
      return l.map(({ satir, ...d }) => d);
    },
  };
})();
