// Senkron Waterfox'ta: Firefox içerik betiğini ayrı bir kutuda çalıştırır, Chromium'da geçen kod orada düşebilir. Ayrı ve geçici profil açar. node test/senkron-waterfox.mjs
import { spawn } from "node:child_process"; import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { gunzipSync, gzipSync } from "node:zlib";
import { bekle, de, EKLENTI, esit } from "./surucu.mjs"; import { sahteDrive } from "./sahte-drive.mjs"; import { sahteOkul } from "./sahte.mjs";
const g = sahteDrive(), okul = await sahteOkul((host, yol, x) => (/google/.test(host) ? g.cevap(host, yol, x) : null)); okul.durum.google = true;
const profil = mkdtempSync(join(tmpdir(), "orb-sw-")), eklenti = join(profil, "e"); cpSync(EKLENTI, eklenti, { recursive: true }); const sj = join(eklenti, "senkron.js"); writeFileSync(sj, readFileSync(sj, "utf8").replace(/GOOGLE_KIMLIK = "[^"]*"/, 'GOOGLE_KIMLIK = "uydurma"'));
const tercih = { "datareporting.policy.dataSubmissionEnabled": false, "app.update.enabled": false, "browser.shell.checkDefaultBrowser": false, "network.proxy.type": 1, "network.proxy.http": "127.0.0.1", "network.proxy.http_port": 9, "network.proxy.ssl": "127.0.0.1", "network.proxy.ssl_port": okul.vekil };
writeFileSync(join(profil, "user.js"), Object.entries(tercih).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join("\n"));
const surec = spawn(`/usr/bin/${process.argv[2] ?? "waterfox"}`, ["--headless", "--no-remote", "--profile", profil, "--remote-debugging-port", "0", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
const bitir = () => { surec.kill("SIGKILL"); okul.kapat(); rmSync(profil, { recursive: true, force: true, maxRetries: 5 }); }, saat = setTimeout(() => { console.log("HATA süre doldu"); bitir(); process.exit(1); }, 60000);
const ws = await new Promise((r) => { let y = ""; for (const a of [surec.stderr, surec.stdout]) a.on("data", (d) => { y += d; const m = y.match(/ws:\/\/\S+/); if (m) r(m[0]); }); });
const s = new WebSocket(`${ws}/session`), bekleyen = new Map(), kayit = []; let no = 0; await new Promise((r, j) => { s.onopen = r; s.onerror = j; });
s.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id != null) bekleyen.get(m.id)?.(m); else if (m.method === "log.entryAdded") kayit.push(m.params); };
const c = async (method, params = {}) => { const id = ++no, m = await new Promise((r) => { bekleyen.set(id, r); s.send(JSON.stringify({ id, method, params })); }); if (m.type === "error") throw new Error(`${method}: ${m.message}`); return m.result; };
try {
  await c("session.new", { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } }); await c("session.subscribe", { events: ["log.entryAdded"] });
  const context = (await c("browsingContext.getTree")).contexts[0].context, js = async (expression) => { const r = await c("script.evaluate", { expression, target: { context }, awaitPromise: true, userActivation: true }); if (r.type === "exception") throw new Error(r.exceptionDetails.text); return r.result.value; };
  const olsun = async (ifade, sure = 10000) => { for (const son = Date.now() + sure; Date.now() < son; await bekle(60)) if (await js(ifade).catch(() => false)) return true; return false; }, bildirim = () => js("document.getElementById('bildirim')?.innerText ?? ''"), sayfa = () => js("document.getElementById('kok').innerText");
  // Öteki cihazın yazdığı hazır dursun: iki yön de denenir.
  g.dosyalar.set("t", { id: "t", name: "telefon-1|kendi", modifiedTime: new Date().toISOString(), govde: gzipSync(JSON.stringify({ cihaz: "telefon", kayit: { yildiz: ["t1"], damga: { '["yildiz","t1"]': 5 } } })).toString("latin1") });
  await c("browsingContext.navigate", { context, url: okul.adres, wait: "complete" }); await c("webExtension.install", { extensionData: { type: "path", path: eklenti } });
  de("kurulumda bağlanma düğmesi var", await olsun("!!document.getElementById('google-bagla')")); await js("document.getElementById('google-bagla').click(); 1");
  await olsun("/eşitlen|bağlanılamadı/i.test(document.getElementById('bildirim')?.innerText ?? '')", 20000); esit("Waterfox bağlanır ve eşitler", await bildirim(), "Bağlandı ve eşitlendi.");
  const kendi = () => [...g.dosyalar.values()].filter((d) => d.id !== "t" && d.name.endsWith("|kendi") && d.govde).map((d) => JSON.parse(gunzipSync(Buffer.from(d.govde, "latin1"))));
  esit("telefonun yıldızı okunup birleşir, bilgisayarın dosyası yazılır", kendi().map((x) => [x.cihaz, x.kayit.yildiz]), [["bilgisayar", ["t1"]]]);
  console.log("  ", g.istekler.join(" | "), "|", kayit.filter((x) => x.level === "error" && !/favicon/.test(x.text ?? "")).map((x) => (x.text ?? "").slice(0, 300)).join(" | "));
} catch (h) { de("test yarıda kaldı", false, h.stack); } finally { clearTimeout(saat); s.close(); bitir(); }
