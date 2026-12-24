// Webmail (Zimbra): gelen kutusunun listesi JSON, tek mail ham MIME. Ham mail "her karakter bir bayt" yazısı olarak gelir (arkaplan.js), her parça kendi karakter kümesiyle çözülür.
// Yapı 23.12.2026'da gerçek kutuda görüldü: base64 ve quoted-printable, UTF-8 ve ISO-8859-9, satır içi resimler, ekler.
const okuWebmail = (() => {
  const coz = (s, kume) => {
    const b = Uint8Array.from(s, (c) => c.charCodeAt(0));
    if (kume) try { return new TextDecoder(kume).decode(b); } catch { /* bilinmeyen küme, aşağıda denenir */ }
    try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1254").decode(b); }
  };
  const b64 = (s) => { const t = s.replace(/[^A-Za-z0-9+/]/g, ""); return atob(t.length % 4 === 1 ? t.slice(0, -1) : t); };
  const onaltilik = (s, isaret) => s.replace(new RegExp(`${isaret}([\\da-f]{2})`, "gi"), (_, x) => String.fromCharCode(parseInt(x, 16)));
  const qp = (s) => onaltilik(s.replace(/[ \t]+(?=\r?\n|$)/g, "").replace(/=\r?\n/g, ""), "=");
  // Başlıktaki "=?UTF-8?B?...?=" sözcükleri. Uzun ad birkaç sözcüğe bölünür, bir harfin baytları iki sözcüğe düşebilir: baytlar önce birleşir.
  const sozcuk = (s) => s.replace(/(\?=)\s+(?==\?)/g, "$1").split(/((?:=\?[^?\s]+\?[bq]\?[^?\s]*\?=)+)/i).map((x, i) => {
    if (i % 2 === 0) return coz(x);
    const l = [...x.matchAll(/=\?([^?*\s]+)[^?\s]*\?([bq])\?([^?\s]*)\?=/gi)];
    return coz(l.map(([, , t, v]) => (t.toLowerCase() === "b" ? b64(v) : qp(v.replace(/_/g, "=20")))).join(""), l[0]?.[1]);
  }).join("");
  // charset="utf-8"; filename*0*=utf-8''a%20b; filename*1=c.pdf
  function parametre(deger, ad) {
    const l = [...(deger ?? "").matchAll(/;\s*([\w-]+)(?:\*(\d+))?(\*)?\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;\s]*))/g)].filter((m) => m[1].toLowerCase() === ad).sort((a, b) => (a[2] ?? 0) - (b[2] ?? 0));
    let kume; const ham = l.map(([, , , kodlu, tirnakli, duzu], i) => { let v = tirnakli?.replace(/\\(.)/g, "$1") ?? duzu; if (kodlu) { const m = !i && v.match(/^([^']*)'[^']*'(.*)$/s); if (m) [, kume, v] = m; v = onaltilik(v, "%"); } return v; }).join("");
    return ham && (kume ? coz(ham, kume) : sozcuk(ham));
  }
  // Parça numaraları Zimbra'nınkiyle aynı: "2", "1.2". Ek bu numarayla indirilir.
  function parca(ham, no = "") {
    const m = /^\r?\n/.exec(ham) ?? /\r?\n\r?\n/.exec(ham), ust = ham.slice(0, m?.index ?? undefined), govde = m ? ham.slice(m.index + m[0].length) : "";
    const bas = Object.fromEntries(ust.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/).map((x) => x.match(/^([\w-]+):\s*(.*)$/)).filter(Boolean).reverse().map(([, ad, v]) => [ad.toLowerCase(), v]));
    const tip = bas["content-type"] ?? "text/plain", tur = tip.split(";")[0].trim().toLowerCase(), sinir = tur.startsWith("multipart/") && parametre(tip, "boundary");
    if (!sinir) return { bas, tur, no: no || "1", govde, kume: parametre(tip, "charset"), ad: parametre(bas["content-disposition"], "filename") || parametre(tip, "name"), yer: (bas["content-disposition"] ?? "").split(";")[0].trim().toLowerCase() };
    const l = []; let son = null;
    for (const x of govde.matchAll(new RegExp(`(?:^|\\r?\\n)--${sinir.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(--)?[ \\t]*(?:\\r?\\n|$)`, "g"))) { if (son != null) l.push(govde.slice(son, x.index)); son = x[1] ? null : x.index + x[0].length; if (x[1]) break; }
    if (son != null) l.push(govde.slice(son)); // kapanış satırı eksik
    return { bas, tur, cocuklar: l.map((x, i) => parca(x, no ? `${no}.${i + 1}` : `${i + 1}`)) };
  }
  const icerik = (p) => { const k = (p.bas["content-transfer-encoding"] ?? "").trim().toLowerCase(); return coz(k === "base64" ? b64(p.govde) : k === "quoted-printable" ? qp(p.govde) : p.govde, p.kume); };
  const yapraklar = (p) => (p.cocuklar ? p.cocuklar.flatMap(yapraklar) : [p]);
  // Metnin içindeki resim (Content-ID) ek sayılmaz.
  const ekMi = (p) => p.yer === "attachment" || (p.ad ? !(p.tur.startsWith("image/") && p.bas["content-id"]) : !/^(text|image)\//.test(p.tur));
  const htmlVar = (p) => yapraklar(p).some((x) => x.tur === "text/html" && !ekMi(x));
  function yazi(p) {
    // Aynı mailin HTML'i varsa düz yazısı okunmaz: webmail'de görünmeyen bir şey burada da görünmesin.
    if (p.tur === "multipart/alternative") { const l = p.cocuklar.filter(htmlVar).at(-1) ?? p.cocuklar[0]; return l ? yazi(l) : []; }
    if (p.cocuklar) return p.cocuklar.flatMap(yazi);
    if (ekMi(p)) return [];
    return p.tur === "text/html" ? metinOku(new DOMParser().parseFromString(icerik(p), "text/html").body) : p.tur === "text/plain" ? gorunmez(icerik(p)).split(/\r?\n[ \t]*\r?\n/).map((x) => x.replace(/\r/g, "").trim()).filter(Boolean) : [];
  }
  const UZUN = 20000; // bir mailin saklanan en uzun metni, gerisi webmail'de

  return {
    // { m: [...] }. Kutuda mail yoksa "m" hiç gelmez.
    liste(json) {
      if (!json || typeof json !== "object" || Array.isArray(json) || ("m" in json ? !Array.isArray(json.m) : Object.keys(json).length)) return null;
      const l = (json.m ?? []).map((m) => { const k = m.e?.find((x) => x.t === "f"), adres = duz(k?.a ?? "").toLowerCase(); return m.id && Number.isFinite(m.d) ? { id: String(m.id), konu: duz(m.su ?? "") || "Konusuz", kimden: duz(k?.p || k?.d || "") || adres || "Bilinmeyen gönderen", adres, tarih: isoAn(okulSaati(m.d)), ozet: duz(m.fr ?? ""), okundu: !(m.f ?? "").includes("u"), boyut: m.s ?? 0 } : null; });
      return l.includes(null) ? null : l;
    },
    mail(ham) {
      const p = parca(ham); if (!p.bas.from || !p.bas.date) return null;
      const metin = [], l = yazi(p); let n = 0; for (const x of l) { if (n > UZUN) { metin.push("Mailin devamı Webmail’de."); break; } metin.push(x.slice(0, UZUN)); n += x.length; }
      return { metin, ekler: yapraklar(p).filter(ekMi).map((x) => ({ ad: duz(x.ad ?? "") || `Ek ${x.no}`, parca: x.no })) };
    },
  };
})();
