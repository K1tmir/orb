// Okul sayfalarını okuyanların ortak parçaları. Dışarıdan gelen HTML'den yalnızca düz yazı ve güvenli adres alınır: etiket, betik ve gizli yazı arayüze geçmez.
const AY_KISA = ["oca", "şub", "mar", "nis", "may", "haz", "tem", "ağu", "eyl", "eki", "kas", "ara"];
const gorunmez = (s) => s.replace(/[\0-\x08\x0b\x0c\x0e-\x1f\x7f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\ue000-\ue002]/g, ""); // denetim, sıfır genişlikli ve yön değiştiren karakterler, bir de aşağıdaki işaretler
// Okuldan gelen yazıdaki bağlantı "\ue000yazı\ue001adres\ue002" olarak saklanır: arayüz tıklanır yazı yapar, düz metin adresi parantezde verir.
const BAG = /\ue000([^\ue001]*)\ue001([^\ue002]*)\ue002/g, ciplakAdres = (s) => s.replace(/^(https?:\/\/|mailto:)/, "").replace(/\/$/, "");
const bagla = (s, u) => (u && s.trim() && !s.includes("\ue000") ? s.replace(/^(\s*)([^]*?)(\s*)$/, (_, bas, yazi, son) => `${bas}\ue000${yazi}\ue001${u}\ue002${son}`) : s);
const bagDuz = (p) => p.replace(BAG, (_, yazi, u) => (ciplakAdres(yazi).includes(ciplakAdres(u)) ? yazi : `${yazi} (${u})`));
const ayniAdres = (a) => a.toLowerCase().replace(/@ieu\.edu\.tr$/, "@izmirekonomi.edu.tr"); // okulun iki alan adı aynı kutu
const duz = (e) => gorunmez(typeof e === "string" ? e : e?.textContent ?? "").replace(/\s+/g, " ").trim();
const ozetle = (s) => { let h = 0xcbf29ce484222325n; for (const c of s) h = BigInt.asUintN(64, (h ^ BigInt(c.codePointAt(0))) * 0x100000001b3n); return h.toString(36); }; // FNV-1a, sitenin kimlik vermediği şeyler için
function guvenliAdres(yol, taban) { try { const u = new URL(yol, taban); return /^(https?|mailto):$/.test(u.protocol) ? u.href : null; } catch { return null; } }

// "24 Ara 2026, 23:59", "24.12.2026 23:59", "2026-12-24 23:59:00" → "2026-12-24T23:59". Saat yazmıyorsa "2026-12-24". Okunamıyorsa null.
function tarihOku(yazi) {
  const s = duz(yazi).toLocaleLowerCase("tr-TR"), saat = s.match(/(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/), a = s.match(/(\d{4})-(\d\d)-(\d\d)/), b = s.match(/(?<!\d)(\d{1,2})(?:\.\s*|\s+)(\d{1,2}|\p{L}{3,})(?:\.\s*|\s+)(\d{4})/u);
  if (!a && !b) return null;
  const [g, ay, y] = a ? [a[3], +a[2], a[1]] : [b[1], +b[2] || AY_KISA.indexOf(b[2].slice(0, 3)) + 1, b[3]], gun = `${y}-${iki(ay)}-${iki(+g)}`, t = new Date(`${gun}T00:00`);
  return isNaN(t) || isoGun(t) !== gun ? null : saat ? `${gun}T${iki(+saat[1])}:${saat[2]}` : gun;
}

const BLOKLAR = new Set("ADDRESS ARTICLE ASIDE BLOCKQUOTE CAPTION CENTER DD DETAILS DIV DL DT FIGCAPTION FIGURE FOOTER FORM H1 H2 H3 H4 H5 H6 HEADER HR LI MAIN NAV OL P PRE SECTION SUMMARY TABLE TBODY TD TFOOT TH THEAD TR UL".split(" "));
const ATLANAN = new Set("BUTTON EMBED HEAD IFRAME INPUT NOSCRIPT OBJECT SCRIPT SELECT STYLE SVG TEMPLATE TEXTAREA TITLE".split(" "));
// Gizlenmiş yazı bir yapay zekâya talimat saklamanın bilinen yolu, bu yüzden atlanır. shortcut: yalnızca öğenin kendi style'ına bakar, zeminle aynı renkteki yazı ve sınıfla gizlenen kalır.
const gizliMi = (e) => { const s = e.style; return e.hidden || (s && (s.display === "none" || /hidden|collapse/.test(s.visibility) || parseFloat(s.opacity) === 0)); };
// Boyu 0 olan yazı görünmez, ama mail şablonları dış kutuya 0 verip içindekine gerçek boyu yazıyor: yalnızca kendi boyu olmayan yazı atlanır. em ve % sıfırın içinde yine sıfırdır. ust: dış kutununki.
const sifirBoy = (e, ust) => { const b = e.style?.fontSize ?? ""; return parseFloat(b) === 0 || (ust && !/^[\d.]+(px|pt|pc|cm|mm|in|rem|vw)$|^(x{1,3}-)?(small|large)$|^medium$/.test(b)); };
// Mailler yazıyı da tabloyla yerleştiriyor. Öylesi kutu gibi okunur, paragrafları ayrı kalır: içinde tablo olan, "presentation" yazan ya da her satırında tek dolu hücre olan.
const izResmi = (e) => ["width", "height"].some((x) => /^[0-2]$/.test(e.getAttribute(x))); // boşluk ve "mail açıldı" izi için konan, görünmeyen resim
const yerlesimMi = (t) => !!t.querySelector("table") || t.getAttribute("role") === "presentation" || [...t.rows].every((r) => [...r.cells].filter((c) => !gizliMi(c) && (duz(c) || [...c.querySelectorAll("img")].some((x) => !izResmi(x)))).length < 2);
// "2<sup>10</sup>" düz yazıda 210 olurdu.
const KUCUK_RAKAM = { SUP: "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ", SUB: "₀₁₂₃₄₅₆₇₈₉₊₋ₙ" }, kucukRakam = (s, l) => (/^[\d+−n-]+$/.test(s) ? s.replace(/./g, (c) => l["0123456789+-n".indexOf(c.replace("−", "-"))]) : s);
// HTML → paragraflar. Satır sonu "\n", veri tablosunun satırı "a | b". Sonucu değişince METIN_SURUMU artar: saklanmış metinler bir kez yeniden okunur, hiçbiri "değişti" sayılmaz.
const METIN_SURUMU = 2;
function metinOku(kok, ust = false) {
  if (!kok) return [];
  const l = []; let p = "";
  const bitir = () => { for (const x of p.split(/\s*\n\s*\n\s*/)) { const s = x.replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").trim(); if (s && s !== "•") l.push(s); } p = ""; };
  const gez = (e, sifir) => {
    for (const n of e.childNodes) {
      if (n.nodeType === 3) { if (sifir) continue; const y = gorunmez(n.data); p += e.closest("pre") ? y : y.replace(/\s+/g, " "); continue; }
      const ad = n.nodeType === 1 && n.tagName.toUpperCase(); if (!ad || gizliMi(n)) continue;
      // Gömülü video sessizce kaybolmaz, bağlantısı kalır.
      if (["IFRAME", "VIDEO", "AUDIO"].includes(ad)) { const yol = n.getAttribute("src") || n.querySelector("source")?.getAttribute("src"), u = yol && guvenliAdres(yol, "https://learn.ieu.edu.tr/"); if (u) p += ` ${bagla(`[gömülü içerik${duz(n.title) && `: ${duz(n.title)}`}]`, u)} `; continue; }
      if (ATLANAN.has(ad)) continue;
      const s = sifirBoy(n, sifir);
      if (ad === "BR") p += "\n";
      else if (ad === "IMG") p += izResmi(n) ? "" : ` [resim${duz(n.alt) && `: ${duz(n.alt)}`}] `;
      else if (ad === "TABLE" && !yerlesimMi(n)) { bitir(); for (const r of n.rows) if (!gizliMi(r) && !gizliMi(r.parentElement)) p += `${[...r.cells].filter((c) => !gizliMi(c)).map((c) => metinOku(c, sifirBoy(r, sifirBoy(r.parentElement, s))).join(" ").replace(/\n/g, " ")).join(" | ")}\n`; bitir(); }
      else if (ad === "A") {
        const u = n.hasAttribute("href") && guvenliAdres(n.getAttribute("href"), "https://learn.ieu.edu.tr/");
        if ([...n.querySelectorAll("*")].some((x) => BLOKLAR.has(x.tagName))) { bitir(); const sira = l.length; gez(n, s); bitir(); if (l.length > sira) l.push(bagla(l.pop(), u)); }
        else { const once = p; p = ""; gez(n, s); p = once + bagla(p.replace(/\s*\n\s*/g, " "), u); }
      }
      else if (KUCUK_RAKAM[ad] && !s && !n.children.length) p += kucukRakam(duz(n), KUCUK_RAKAM[ad]);
      else if (BLOKLAR.has(ad)) { bitir(); if (ad === "LI") p = "• "; gez(n, s); bitir(); }
      else gez(n, s);
    }
  };
  gez(kok, sifirBoy(kok, ust)); bitir(); return l;
}

// "2026-1 CE 221 Dersin Adı 1" ya da şubesi "1 - 1". Başka biçimde bir ad gelirse olduğu gibi kalır.
const dersAdi = (baslik) => { const m = baslik.match(/^(\d{4}-\d)\s+(\p{Lu}{2,8})\s*(\d{3,4}\p{Lu}?)\s+(.+?)(?:\s+(\d+(?:\s*-\s*\d+)?))?$/u); return m ? { donem: m[1], kod: `${m[2]} ${m[3]}`, ad: m[4], sube: (m[5] ?? "").replace(/\s*-\s*/, "-") } : { donem: baslik.match(/^\d{4}-\d(?=\s)/)?.[0] ?? "", kod: "", ad: baslik.replace(/^\d{4}-\d\s+/, ""), sube: "" }; };
