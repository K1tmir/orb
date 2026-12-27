// Eklentinin chrome.* çağrılarını uygulamaya bağlar: aynı dosyalar tarayıcıda da burada da değişmeden çalışır. yerli: Orb.java'nın yalnızca bu sayfaya verdiği kanal.
(() => {
  const bekleyen = new Map(); let sira = 0;
  yerli.onmessage = ({ data }) => { const { no, hata, x } = JSON.parse(data), [r, j] = bekleyen.get(no); bekleyen.delete(no); hata ? j(new Error(hata)) : r(x); };
  const de = (is, ek) => new Promise((r, j) => { bekleyen.set(++sira, [r, j]); yerli.postMessage(JSON.stringify({ no: sira, is, ...ek })); });
  const olay = () => { const l = []; return { addListener: (f) => l.push(f), l }; };
  const mesaj = olay(), degisti = olay(), kayitlar = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, JSON.parse(v)]));

  const b64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const bayt = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt());
  window.yerliPanopto = () => de("panoptoBagla"); window.yerliTema = (tema) => de("tema", { tema });
  window.yerliGirisler = () => de("girisler"); window.yerliGirisSil = (id) => de("girisSil", { id }); // yalnızca hangileri kayıtlı: şifre bu sayfaya gelmez
  window.yerliIndir = async (ad, icerik, tur) => {
    if (icerik instanceof Blob) { // zip büyük olabilir: parça parça yazılır
      const no = await de("indirBasla", { ad, tur });
      for (let i = 0; i < icerik.size; i += 2 ** 20) await de("indirEkle", { yer: no, govde: b64(new Uint8Array(await icerik.slice(i, i + 2 ** 20).arrayBuffer())) });
      return de("indirBitir", { yer: no });
    }
    return de("indir", { ad, tur, govde: b64(new TextEncoder().encode(icerik)) });
  };

  // Okula giden istekler uygulamadan, okul sayfalarının oturum çerezleriyle gider (Istek.java). Google'ınki olağan yoldan.
  const asil = window.fetch.bind(window);
  window.fetch = async (adres, { credentials, signal, method = "GET", headers, body, sure } = {}) => {
    if (adres.startsWith("https://www.googleapis.com/")) return asil(adres, { credentials: "omit", signal, method, headers, body });
    const r = new Request(adres, { method, headers, body }); // tarayıcı FormData'yı ve sınırını kendisi yazar
    const x = await Promise.race([de("istek", { adres, yontem: method, basliklar: Object.fromEntries(r.headers), govde: body == null ? null : b64(new Uint8Array(await r.arrayBuffer())), cerez: credentials === "include", sure }),
      new Promise((_, j) => signal?.addEventListener("abort", () => j(signal.reason)))]);
    const govde = bayt(x.govde); return { status: x.durum, url: x.adres, headers: new Headers(x.tur ? { "Content-Type": x.tur } : {}), ok: x.durum >= 200 && x.durum < 300, text: async () => new TextDecoder().decode(govde), arrayBuffer: async () => govde.buffer, blob: async () => new Blob([govde], { type: x.tur ?? "" }) };
  };

  // OBS sayfasında çalıştırma: evaluateJavascript sözün bitmesini beklemez, sonuç sayfada durur ve sorulur. Sayfa bu arada değişirse sonuç da gider: null.
  const calistir = (kod) => de("obsCalistir", { kod });
  async function obsta(func, args) {
    // Tarayıcı betiği sayfa kurulmadan çalıştırmaz, evaluateJavascript çalıştırır: yarım sayfada OBS'nin menüsü daha yoktur.
    for (const son = Date.now() + 30000; JSON.parse(await calistir("document.readyState")) === "loading"; await new Promise((r) => setTimeout(r, 120))) if (Date.now() > son) return null;
    const ad = `orbSonuc${crypto.randomUUID().replaceAll("-", "")}`;
    await calistir(`window.${ad} = "bekle"; (async () => (${func})(...${JSON.stringify(args)}))().then((v) => { window.${ad} = { v }; }, () => { window.${ad} = { v: null }; }); 1`);
    for (;;) { const x = JSON.parse(await calistir(`(() => { const x = window.${ad}; if (x !== "bekle") delete window.${ad}; return x ?? null; })()`)); if (x !== "bekle") return x?.v ?? null; await new Promise((r) => setTimeout(r, 120)); }
  }

  window.chrome = {
    runtime: {
      id: "orb", onMessage: mesaj, onInstalled: olay(), getManifest: () => ({ version: document.documentElement.dataset.surum, host_permissions: [] }),
      sendMessage: (istek) => istek.kaynak === "google" ? de("google", { sor: istek.sor, eski: istek.eski }) : new Promise((r) => { for (const f of mesaj.l) f(istek, { id: "orb", tab: { id: 0 } }, r); }),
    },
    storage: {
      onChanged: degisti,
      local: {
        get: async (k) => kayitlar(await de("oku", { adlar: k == null ? null : [].concat(k) })),
        async set(x) { await de("yaz", { kayit: Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined).map(([k, v]) => [k, JSON.stringify(v)])) }); const y = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, { newValue: v }])); for (const f of degisti.l) f(y, "local"); },
        remove: (k) => de("sil", { adlar: [].concat(k) }),
      },
    },
    permissions: { contains: async () => true, request: async () => true },
    action: { onClicked: olay() },
    tabs: { // tek sekme var: OBS'nin görünümü
      query: async () => { const url = await de("obsAdresi"); return url ? [{ id: 1, url, discarded: false }] : []; },
      create: ({ url }) => de("ac", { adres: url }), update: async (_, { url } = {}) => { await de("obsGoster", { adres: url ?? null }); return {}; },
    },
    scripting: { executeScript: async ({ func, args = [] }) => [{ result: await obsta(func, args) }] },
  };
})();
