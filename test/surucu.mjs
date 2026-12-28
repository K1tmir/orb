// Ayrı ve geçici profille başsız Chromium. Eklenti verilirse onu yükler (gömülü ders programlarının yerine uydurması konur: programlar, verilmezse boş, null gerçeği), okul adreslerini sahte okula (vekil) yollar ve js() eklentinin kendi dünyasında çalışır.
import { spawn } from "node:child_process"; import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
export const EKLENTI = process.env.EKLENTI ?? join(import.meta.dirname, "..", "eklenti"), FOTO = join(tmpdir(), "oasis-foto"); // ekran görüntüleri projeye değil geçici klasöre
for (const s of ["SIGINT", "SIGTERM"]) process.once(s, () => process.exit(1)); // yarıda kesilen test de "exit" temizliğinden geçsin
export const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
export async function ac({ w = 1440, h = 900, sema = "light", okul, eklenti = EKLENTI, programlar = okul && { hocalar: [], donemler: [] } } = {}) {
  const profil = mkdtempSync(join(tmpdir(), "oasis-c-")); if (okul) okul.durum.sayfaKapali = true;
  if (programlar) { cpSync(eklenti, join(profil, "orb"), { recursive: true }); eklenti = join(profil, "orb"); writeFileSync(join(eklenti, "programlar.js"), `const OKUL_PROGRAMLARI = ${JSON.stringify(programlar)};`); }
  const surec = spawn("/usr/bin/chromium", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "--no-first-run", "--disable-background-networking", "--disable-ipc-flooding-protection", "--hide-scrollbars=false",
    `--proxy-server=127.0.0.1:${okul?.vekil ?? 9}`, "--ignore-certificate-errors", ...(okul ? [`--load-extension=${eklenti}`] : []), "about:blank"], { stdio: ["ignore", "ignore", "pipe"], detached: true });
  // Tarayıcının bütün süreçleri birlikte kapanır, yoksa sona kalanı silinen profili yeniden yazıyor.
  const oldur = () => { try { process.kill(-surec.pid, "SIGKILL"); } catch { /* zaten kapanmış */ } }, sil = () => rmSync(profil, { recursive: true, force: true, maxRetries: 5 }), yarida = () => { oldur(); sil(); }; process.once("exit", yarida);
  const ws = await new Promise((r, j) => { let t = ""; surec.stderr.on("data", (d) => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) r(m[0]); }); setTimeout(() => j(new Error("chromium açılmadı: " + t.slice(-300))), 20000).unref(); });
  const s = new WebSocket(ws); await new Promise((r) => { s.onopen = r; });
  let no = 0, oturum; const bekleyen = new Map(), olaylar = [], dunya = new Map(); // dunya: sekme → eklentinin çalıştığı ortam
  s.onmessage = ({ data }) => {
    const m = JSON.parse(data); if (m.id) { const [r, j] = bekleyen.get(m.id); bekleyen.delete(m.id); return m.error ? j(new Error(m.error.message)) : r(m.result); }
    if (m.method === "Runtime.executionContextCreated" && m.params.context.auxData?.type === "isolated" && m.params.context.name === "Orb") dunya.set(m.sessionId, m.params.context.id);
    if (m.method === "Runtime.executionContextsCleared") dunya.delete(m.sessionId); olaylar.push(m);
  };
  const yolla = (method, params, sessionId) => new Promise((r, j) => { const id = ++no; bekleyen.set(id, [r, j]); s.send(JSON.stringify({ id, method, params, sessionId })); }), cdp = (m, p = {}) => yolla(m, p, oturum);
  await yolla("Browser.setDownloadBehavior", { behavior: "deny" }); // yoksa rastgele tıklayan test öğrencinin İndirilenler klasörüne sahte dosya bırakıyor. İndirmeyi deneyen test kendi klasörünü verir
  const sekmeAc = async () => { const { targetId } = await yolla("Target.createTarget", { url: "about:blank" }); oturum = (await yolla("Target.attachToTarget", { targetId, flatten: true })).sessionId; for (const d of ["Page", "Runtime", "Network", "Log", "Accessibility"]) await cdp(`${d}.enable`); await t.boyut(w, h); await t.sema(sema); return oturum; };
  const t = {
    cdp, olaylar, yolla, bekle, sekmeAc, oturum: () => oturum, oturumSec: (o) => { oturum = o; }, sekmeSec: async (o) => { oturum = o; await cdp("Page.bringToFront"); },
    boyut: (w, h) => cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false }),
    sema: (v) => cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: v }] }),
    async git(url) { await cdp("Page.navigate", { url: "about:blank" }); await cdp("Page.navigate", { url }); if (okul) await t.olsun("!!document.querySelector('#kok')?.children.length", 8000); await bekle(60); },
    async js(expression, sayfada = false) { const contextId = okul && !sayfada ? dunya.get(oturum) : undefined; if (okul && !sayfada && !contextId) throw new Error("eklenti bu sayfada çalışmıyor"); const r = await cdp("Runtime.evaluate", { expression, contextId, awaitPromise: true, returnByValue: true, userGesture: true, replMode: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; },
    async olsun(ifade, sure = 5000) { for (const son = Date.now() + sure; Date.now() < son; await bekle(30)) if (await t.js(ifade).catch(() => false)) return true; return false; },
    async yol(y) { await t.js(`location.hash=${JSON.stringify(y)}; new Promise(r=>setTimeout(r,80))`); },
    async tus(key, ek = {}) { const kod = { Enter: 13, Escape: 27, Tab: 9, ArrowDown: 40, ArrowUp: 38, " ": 32 }[key] ?? key.toUpperCase().charCodeAt(0); for (const type of ["keyDown", "keyUp"]) await cdp("Input.dispatchKeyEvent", { type, key, code: key === " " ? "Space" : key, windowsVirtualKeyCode: kod, ...(type === "keyDown" && key === "Enter" ? { text: "\r" } : type === "keyDown" && key === " " ? { text: " " } : {}), ...ek }); await bekle(60); },
    async yaz(text) { await cdp("Input.insertText", { text }); },
    async tik(secici) { const k = await t.js(`(()=>{const e=document.querySelector(${JSON.stringify(secici)}); if(!e) return null; e.scrollIntoView({block:"nearest"}); const r=e.getClientRects()[0]; return [r.x+r.width/2,r.y+r.height/2]})()`); if (!k) throw new Error("yok: " + secici); for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x: k[0], y: k[1], button: "left", clickCount: 1 }); await bekle(90); },
    async foto(ad, tam = false) { const { data } = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: tam }); mkdirSync(FOTO, { recursive: true }); const y = join(FOTO, `${ad}.png`); writeFileSync(y, Buffer.from(data, "base64")); return y; },
    async betik(...adlar) { for (const a of adlar) await t.js(readFileSync(join(EKLENTI, a), "utf8") + "\n;1"); },
    hatalar: () => olaylar.filter((o) => o.method === "Runtime.exceptionThrown" || (o.method === "Log.entryAdded" && o.params.entry.level === "error") || (o.method === "Runtime.consoleAPICalled" && o.params.type === "error")).map((o) => o.params.exceptionDetails?.exception?.description ?? o.params.entry?.text ?? JSON.stringify(o.params.args)),
    istekler: () => [...new Set(olaylar.filter((o) => o.method === "Network.requestWillBeSent").map((o) => o.params.request.url).filter((u) => u !== "about:blank"))],
    async kapat() { s.close(); const bitti = new Promise((r) => surec.once("exit", r)); oldur(); await bitti; process.off("exit", yarida); sil(); },
  };
  if (okul) { // Orb kurulunca kendini bir sekmede açar. Testin saydığı istekleri ve kayıtları bozmasın diye sayfa yüklenemeden kapatılır.
    let ilk; for (const son = Date.now() + 15000; !ilk && Date.now() < son; await bekle(50)) ilk = (await yolla("Target.getTargets")).targetInfos.find((x) => x.type === "page" && x.url.startsWith(okul.adres));
    if (!ilk) { await t.kapat(); throw new Error("Orb kurulunca kendiliğinden açılmadı"); }
    await yolla("Target.closeTarget", { targetId: ilk.targetId }); okul.durum.sayfaKapali = false;
  }
  await sekmeAc(); return t;
}
// Her testin yazdığı satır: "ok ad" ya da "HATA ad: ne geldi". Hata varsa süreç 1 ile biter.
export const de = (ad, ok, ek = "") => { if (!ok) process.exitCode = 1; console.log(ok ? "ok " : "HATA", ad, ok ? "" : typeof ek === "string" ? ek : JSON.stringify(ek)); };
export const esit = (ad, v, bek) => de(ad, JSON.stringify(v) === JSON.stringify(bek), `${JSON.stringify(v)} ≠ ${JSON.stringify(bek)}`);
// Açık sayfada taşma (sayfanın ve tek tek yazıların), bozuk metin, çift id, adsız düğme ve düşük kontrast arar. Dönen: [sorunlar, sayfadaki iç bağlantılar]
export const DENETIM = `(() => { const s=[]; const x=document.documentElement; if (x.scrollWidth>x.clientWidth) s.push('taşma '+(x.scrollWidth-x.clientWidth));
 const y=kok.innerText; if(/undefined|NaN|Infinity|\\[object|\\bnull\\b/.test(y)) s.push('bozuk metin'); const id=[...document.querySelectorAll('[id]')].map(e=>e.id); const c=id.filter((v,i)=>id.indexOf(v)!==i); if(c.length) s.push('çift id '+c);
 if(document.querySelectorAll('h1').length!==1) s.push('h1'); for(const e of kok.querySelectorAll('a,button')) if(e.checkVisibility({contentVisibilityAuto:true}) && !(e.textContent.trim()||e.ariaLabel)) s.push('adsız '+e.outerHTML.slice(0,60));
 const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true}); const rgb=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
 const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 // Yazı kendi kutusundan ya da onu kesen kutudan yana taşıyor mu? Kaydırılan kutu, "…" bırakan satır ve yalnızca ekran okuyucuya görünen yazı sayılmaz.
 const g=document.createRange(), tasan=n=>{g.selectNodeContents(n);const q=g.getBoundingClientRect();if(!q.width) return false;for(let e=n.parentElement;e&&e!==kok;e=e.parentElement){const c=getComputedStyle(e);if(/auto|scroll/.test(c.overflowX)||c.textOverflow==='ellipsis'||c.clipPath!=='none') return false;if(c.display!=='inline'&&c.display!=='contents'){const r=e.getBoundingClientRect();if(q.right>r.right+1.5||q.left<r.left-1.5) return e;}if(c.overflowX!=='visible'||/absolute|fixed/.test(c.position)||e.matches('.kart')) return false;}return false;};
 // Kartına sığdığı halde ortasından bölünen kelime ya da adres ("…edu.t" / "r").
 const bolunen=(n,e)=>{g.selectNodeContents(n);if(g.getClientRects().length<2||getComputedStyle(e).clipPath!=='none'||getComputedStyle(e).hyphens==='auto'||e.closest('.duz')) return null;const en=(e.closest('li,.kart')??kok).clientWidth;for(const m of n.data.matchAll(/[^\\s\\/–—-]{3,}/g)){if(m[0].length>40||m[0].includes('_')||n.data.includes('://')) continue;g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);const q=[...g.getClientRects()];if(new Set(q.map(r=>Math.round(r.top))).size>1&&q.reduce((t,r)=>t+r.width,0)<en) return m[0];}return null;};
 const w=document.createTreeWalker(kok,4); while(w.nextNode()){const n=w.currentNode,e=n.parentElement; if(!n.data.trim()||!e.getClientRects().length||e.closest('.gizli,:disabled,.atla')) continue; const ta=e.checkVisibility({contentVisibilityAuto:true})&&tasan(n); if(ta) s.push('kutusundan taşan '+(ta.className||ta.tagName)+' "'+n.data.trim().slice(0,30)+'"'); const bo=e.checkVisibility({contentVisibilityAuto:true})&&bolunen(n,e); if(bo) s.push('ortadan bölünen '+(e.className||e.tagName)+' "'+bo.slice(0,40)+'"'); let b=e,bg; while(b&&(bg=rgb(getComputedStyle(b).backgroundColor))[3]<.99) b=b.parentElement; const a=L(rgb(getComputedStyle(e).color)),z=L(bg||[255,255,255]); const k=(Math.max(a,z)+.05)/(Math.min(a,z)+.05); if(k<4.5) s.push('kontrast '+k.toFixed(2)+' '+(e.className||e.tagName)+' "'+n.data.trim().slice(0,20)+'"');}
 return JSON.stringify([s,[...kok.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>h!=='#dis'&&h!=='#baslik')]) })()`;
