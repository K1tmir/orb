// PDF'deki tablodan yazı okur. Okul final programını OBS'deki bir duyurunun ekinde, Excel'den çıkmış PDF olarak yayımlıyor (23.12.2026'da bakıldı).
// shortcut: yalnızca o dosyanın kullandıkları okunur: Flate akışlar, WinAnsi ya da ToUnicode'lu yazı tipleri, Tm ile yerleştirilen parçalar. Taranmış, şifreli ya da başka programdan çıkmış bir PDF'den tablo çıkmaz, o zaman "okunamadı" yazılır.
// s: dosya, her bayt bir karakter. Dönen: yukarıdan aşağıya satırlar, satır soldan sağa hücreler.
async function okuPdf(s) {
  const yerler = new Map([...s.matchAll(/(?<!\d)(\d+) 0 obj\b/g)].map((m) => [m[1], m.index])), cp1252 = new TextDecoder("windows-1252"); // aynı nesnenin sonuncusu geçerli
  const nesne = (n) => s.slice(yerler.get(n), s.indexOf("endobj", yerler.get(n))), baglar = (yazi) => [...yazi.matchAll(/(\d+) 0 R/g)].map((m) => m[1]);
  async function akis(n) {
    const o = nesne(n), bas = o.match(/stream\r?\n/), [, uzun, bag] = o.slice(0, bas.index).match(/\/Length (\d+)( 0 R)?/), ilk = bas.index + bas[0].length;
    const bayt = Uint8Array.from(o.slice(ilk, ilk + +(bag ? nesne(uzun).match(/obj\s*(\d+)/)[1] : uzun)), (c) => c.charCodeAt(0));
    return cp1252.decode(await new Response(new Blob([bayt]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
  }
  const sayfalar = (n) => { const o = nesne(n), alt = o.match(/\/Kids\s*\[([^\]]*)\]/); return alt ? baglar(alt[1]).flatMap(sayfalar) : [o]; };
  // Yazı tipinin kendi numaralarını harfe çeviren tablo. Olmayan yazı tipi WinAnsi.
  const utf16 = (h) => String.fromCharCode(...(h.match(/.{4}/g) ?? []).map((x) => parseInt(x, 16))), haritalar = new Map();
  async function harita(n) {
    const bag = nesne(n).match(/\/ToUnicode (\d+) 0 R/); if (!bag) return null;
    const m = new Map(), x = await akis(bag[1]), sayi = (h) => parseInt(h, 16);
    for (const [, l] of x.matchAll(/beginbfchar(.*?)endbfchar/gs)) for (const [, a, y] of l.matchAll(/<(\w+)>\s*<(\w+)>/g)) m.set(sayi(a), utf16(y));
    for (const [, l] of x.matchAll(/beginbfrange(.*?)endbfrange/gs)) for (const [, a, z, y, dizi] of l.matchAll(/<(\w+)>\s*<(\w+)>\s*(?:<(\w+)>|\[([^\]]*)\])/g))
      for (let i = sayi(a), k = 0; i <= sayi(z); i++, k++) m.set(i, dizi ? utf16(dizi.match(/\w+/g)[k]) : utf16(y.slice(0, -4)) + String.fromCharCode(sayi(y.slice(-4)) + k));
    return m;
  }
  const coz = (p, h) => (p[0] === "<" ? (p.slice(1, -1).match(/.{4}/g) ?? []).map((x) => h?.get(parseInt(x, 16)) ?? "\ufffd").join("") : p.slice(1, -1).replace(/\\([0-7]{1,3}|.)/gs, (_, k) => (/[0-7]/.test(k) ? cp1252.decode(Uint8Array.of(parseInt(k, 8))) : k)));
  const satirlar = [], YAZI = String.raw`\((?:\\.|[^\\)])*\)|<[0-9A-Fa-f]*>`, ISLEM = new RegExp(String.raw`\/(\w+) [\d.]+ Tf|((?:[-\d.]+ ){6})Tm|(\[(?:${YAZI}|[^\]()<>])*\])\s*TJ|(${YAZI})\s*Tj`, "gs");
  for (const sayfa of sayfalar(baglar(nesne([...s.matchAll(/\/Root (\d+) 0 R/g)].at(-1)[1]).match(/\/Pages \d+ 0 R/)[0])[0])) {
    const tipler = {}, parcalar = []; let tip, x = 0, y = 0;
    for (const [, ad, n] of sayfa.match(/\/Font\s*<<([^>]*)>>/)[1].matchAll(/\/(\w+) (\d+) 0 R/g)) { if (!haritalar.has(n)) haritalar.set(n, await harita(n)); tipler[ad] = haritalar.get(n); }
    for (const [, f, yer, dizi, tek] of (await akis(sayfa.match(/\/Contents (\d+) 0 R/)[1])).matchAll(ISLEM)) {
      if (f) tip = f; else if (yer) [x, y] = yer.trim().split(" ").slice(4).map(Number);
      else parcalar.push({ x, y, yazi: ((dizi ?? tek).match(new RegExp(YAZI, "gs")) ?? []).map((p) => coz(p, tipler[tip])).join("") });
    }
    let son; for (const p of parcalar.sort((a, b) => b.y - a.y)) { if (!son || son[0].y - p.y > 2) satirlar.push(son = []); son.push(p); }
  }
  return satirlar.map((r) => r.sort((a, b) => a.x - b.x).map((p) => duz(p.yazi)).filter(Boolean)).filter((r) => r.length);
}
