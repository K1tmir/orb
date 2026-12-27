// Eklentinin örnek verisini (ornek.js) farklı durumlarla yükler. Eklentinin kendi dünyasında çalışır.
globalThis.SENARYOLAR = {
  siradan: { ad: "Sıradan gün", sistem: { ieulearn: "guncel", obs: "kapali", panopto: "guncel", webmail: "guncel" } },
  guncel: { ad: "Her şey güncel", sistem: { ieulearn: "guncel", obs: "guncel", panopto: "guncel", webmail: "guncel" } },
  sorunlu: { ad: "Dört farklı sorun", sistem: { ieulearn: "okunamadi", obs: "giris", panopto: "hic", webmail: "ulasilamadi" } },
  bos: { ad: "Boş listeler", sistem: { ieulearn: "guncel", obs: "guncel", panopto: "guncel", webmail: "guncel" } },
  ilk: { ad: "İlk açılış", sistem: { ieulearn: "hic", obs: "hic", panopto: "hic", webmail: "hic" } },
};
globalThis.SON_OKUMALAR = { guncel: "2026-12-22T14:18", kapali: "2026-12-21T21:40", giris: "2026-12-19T18:42", ulasilamadi: "2026-12-22T08:05", okunamadi: "2026-12-21T23:10", hic: null };
globalThis.sistemKur = (s) => { okuma.sistem = { sinav: "hic", acilan: "hic", ...s }; okuma.son = Object.fromEntries(Object.entries(s).map(([id, hal]) => [id, SON_OKUMALAR[hal]]).filter(([, t]) => t)); };
globalThis.tasarimKur = (senaryo) => {
  eklentiEski = kurulu = true; veriyiYenile = () => sessizCiz(); // kendiliğinden okuma ve kurulum yoklaması dursun, uydurma veri ezilmesin
  globalThis.UYDURMA = ornekVeri(); const { veri: v, kayit } = ornekKur(structuredClone(UYDURMA));
  if (!durum.yazan && !Object.keys(durum.yoklama).length) durum = kayit;
  globalThis.senaryoKur = (id) => { okuma = { icerik: id === "ilk" ? "ilk" : "dolu", cap: true, sistem: {}, son: {}, eksik: {} }; sistemKur(SENARYOLAR[id].sistem); veriKur(id === "bos" ? { ...v, HAFTALIK: [], SON_HAFTA: {}, ODEVLER: [], TESTLER: [], SINAVLAR: [], SINAVLAR_LEARN: [], DUYURULAR: [], ILETILER: [], MAILLER: [], MATERYALLER: [], KAYITLAR: [], NOTLAR_LEARN: [], NOTLAR_OBS: [], KONULAR: {}, KAYNAKLAR: {}, ON_HAZIRLIK: {}, ASISTANLAR: {}, TRANSKRIPT: [], MUFREDAT: [], OBS_DEVAMSIZLIK: {} } : v); };
  senaryoKur(senaryo); kok.innerHTML = ""; suAnki = null; ciz(); ayrintiyaKaydir();
};
1
