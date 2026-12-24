// Uydurma veriyi eklentinin okuyucularının verdiği biçime çevirip yükler. Eklentinin kendi dünyasında çalışır.
globalThis.SENARYOLAR = {
  siradan: { ad: "Sıradan gün", sistem: { ieulearn: "guncel", obs: "kapali", panopto: "guncel", webmail: "guncel" } },
  guncel: { ad: "Her şey güncel", sistem: { ieulearn: "guncel", obs: "guncel", panopto: "guncel", webmail: "guncel" } },
  sorunlu: { ad: "Dört farklı sorun", sistem: { ieulearn: "okunamadi", obs: "giris", panopto: "hic", webmail: "ulasilamadi" } },
  bos: { ad: "Boş listeler", sistem: { ieulearn: "guncel", obs: "guncel", panopto: "guncel", webmail: "guncel" } },
  ilk: { ad: "İlk açılış", sistem: { ieulearn: "hic", obs: "hic", panopto: "hic", webmail: "hic" } },
};
globalThis.SON_OKUMALAR = { guncel: "2026-12-22T14:18", kapali: "2026-12-21T21:40", giris: "2026-12-19T18:42", ulasilamadi: "2026-12-22T08:05", okunamadi: "2026-12-21T23:10", hic: null };
globalThis.sistemKur = (s) => { okuma.sistem = { sinav: "hic", ...s }; okuma.son = Object.fromEntries(Object.entries(s).map(([id, hal]) => [id, SON_OKUMALAR[hal]]).filter(([, t]) => t)); };
globalThis.tasarimKur = (senaryo) => {
  eklentiEski = kurulu = true; veriyiYenile = () => sessizCiz(); // kendiliğinden okuma ve kurulum yoklaması dursun, uydurma veri ezilmesin
  const u = structuredClone(UYDURMA), baglanti = (sis) => (l) => (l ?? []).map((ad) => ({ ad, adres: SISTEMLER[sis].adres }));
  saatKaynagi = () => new Date(UYDURMA.SIMDI); SIMDI = saatKaynagi(); sonBakis = new Date(UYDURMA.SON_BAKIS).toISOString();
  const ilk = (t) => { const s = t ? new Date(t).toISOString() : ""; return s > sonBakis ? s : ""; };
  const ek = (l, sis, tarih) => l.map((x) => ({ ...x, ekler: baglanti(sis)(x.ekler), ilk: ilk(x[tarih]) }));
  const { SIMDI: _s, SON_BAKIS: _b, ILK_YOKLAMA, ILK_SINIR, ILK_AGIRLIK, ILK_PLANLAR: planlar, ORTALAMALAR: _o, ...v } = u;
  Object.assign(v, {
    DERSLER: u.DERSLER.map((d) => ({ ...d, egitmenler: [{ ad: d.hoca, mail: d.id === "math240" ? "abdurrahman.uydurmagil@izmirekonomi.example" : null }], izlence: `https://${d.program ? "eco" : "ce"}.ieu.edu.tr/tr/syllabus/type/read/id/${d.kod.replace(" ", "+")}` })),
    ODEVLER: ek(u.ODEVLER, "ieulearn", "verildi"), TESTLER: u.TESTLER.map((t) => ({ ...t, ilk: ilk(t.verildi) })),
    DUYURULAR: ek(u.DUYURULAR, "ieulearn", "tarih").map((d) => (d.degisti ? { ...d, ...d.degisti, id: `${d.id}-2`, asilId: d.id, ilk: ilk(d.degisti.tarih), okundu: false, guncel: true, kimden: u.DERSLER.find((x) => x.id === d.ders).hoca } : { ...d, kimden: u.DERSLER.find((x) => x.id === d.ders)?.hoca ?? "IEULearn" })),
    ILETILER: ek(u.ILETILER, "ieulearn", "tarih"), MAILLER: ek(u.MAILLER, "webmail", "tarih"),
    MATERYALLER: u.MATERYALLER.map((b) => ({ ...b, dosyalar: b.dosyalar.map((f) => ({ ...f, adres: SISTEMLER.ieulearn.adres, indir: SISTEMLER.ieulearn.adres, ilk: ilk(f.eklendi) })) })),
    SINAVLAR: u.SINAVLAR.map((x) => ({ ...x, tur: x.tur ?? ["Ara sınav", "Final"].find((t) => x.ad === t) })), // kur.js de yazıyor
    KAYITLAR: u.KAYITLAR.map((k) => ({ ...k, ilk: ilk(k.eklendi) })),
    NOTLAR_LEARN: u.NOTLAR_LEARN.map((n) => ({ ...n, id: n.oge, grup: `t:${n.tur}`, ilk: n.puan == null ? "" : ilk(n.tarih) })),
    NOTLAR_OBS: u.NOTLAR_OBS.map((n) => ({ ...n, sinavlar: (n.sinavlar ?? "").split(", ").filter(Boolean).map((s) => { const [, ad, puan] = s.match(/^(.+) (\d+)$/); return { ad, puan: +puan }; }) })),
    AKTIF_DONEM: "2026-1",
  });
  if (!durum.yazan && !Object.keys(durum.yoklama).length) durum = { ...yeniDurum(), yoklama: ILK_YOKLAMA, sinir: ILK_SINIR, agirlik: ILK_AGIRLIK, planlar };
  globalThis.senaryoKur = (id) => { okuma = { icerik: id === "ilk" ? "ilk" : "dolu", cap: true, sistem: {}, son: {}, eksik: {} }; sistemKur(SENARYOLAR[id].sistem); veriKur(id === "bos" ? { ...v, HAFTALIK: [], ODEVLER: [], TESTLER: [], SINAVLAR: [], SINAVLAR_LEARN: [], DUYURULAR: [], ILETILER: [], MAILLER: [], MATERYALLER: [], KAYITLAR: [], NOTLAR_LEARN: [], NOTLAR_OBS: [], KONULAR: {}, KAYNAKLAR: {}, ON_HAZIRLIK: {}, ASISTANLAR: {}, TRANSKRIPT: [], MUFREDAT: [], OBS_DEVAMSIZLIK: {} } : v); };
  senaryoKur(senaryo); kok.innerHTML = ""; suAnki = null; ciz(); ayrintiyaKaydir();
};
1
