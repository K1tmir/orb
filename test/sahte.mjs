// Sahte okul: arayüz sayfasını localhost'ta sunar, okul adreslerine giden istekleri vekil sunucuyla kendi uydurma cevaplarına çevirir. Gerçek okula hiç istek gitmez.
import { createServer } from "node:http"; import { createServer as tlsSunucu } from "node:https"; import { connect } from "node:net";
import { execFileSync } from "node:child_process"; import { mkdtempSync, readFileSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const KOK = join(import.meta.dirname, "..");
const dinle = (s) => new Promise((r) => s.listen(0, "127.0.0.1", () => r(s.address().port)));

// cevap(host, yol, istek) → { status, headers, body } ya da undefined (404). gercek: istekler sahte okula değil okulun kendisine gider (yalnızca canli.mjs).
export async function sahteOkul(cevap, gercek = false) {
  const k = mkdtempSync(join(tmpdir(), "oasis-sertifika-"));
  execFileSync("openssl", ["req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-keyout", join(k, "a"), "-out", join(k, "s"), "-days", "2", "-subj", "/CN=sahte-okul"], { stdio: "ignore" });
  const istekler = [], acik = new Set();
  const tls = tlsSunucu({ key: readFileSync(join(k, "a")), cert: readFileSync(join(k, "s")) }, async (i, c) => {
    let govde = ""; for await (const p of i) govde += p;
    const x = { yontem: i.method, host: i.headers.host, yol: i.url, basliklar: i.headers, govde }; istekler.push(x);
    const y = await cevap(x.host, x.yol, x) ?? { status: 404, body: "yok" }; if (y.kopar === "yarida") return c.writeHead(200, { "Content-Length": 9999 }).write("<", () => i.socket.destroy()); // cevap yarıda kesilir
    if (y.kopar) return i.socket.destroy(); // cevap hiç gelmeden kesilir: tarayıcı isteği kendiliğinden bir daha gönderebiliyor
    c.writeHead(y.status ?? 200, { "Content-Type": "text/html; charset=utf-8", ...y.headers }).end(y.body ?? "");
  });
  rmSync(k, { recursive: true });
  const tlsKapi = await dinle(tls);
  const vekil = createServer((_i, c) => c.writeHead(403).end());
  vekil.on("connect", (i, soket) => { // okul adresi dışındaki her bağlantı reddedilir
    soket.on("error", () => {}); // tarayıcı kapanırken koparabilir
    if (!/\.(ieu\.edu\.tr|izmirekonomi\.edu\.tr):443$/.test(i.url)) return soket.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    if (gercek) istekler.push({ host: i.url.split(":")[0] });
    const ic = connect(...(gercek ? [443, i.url.split(":")[0]] : [tlsKapi, "127.0.0.1"]), () => { soket.write("HTTP/1.1 200 OK\r\n\r\n"); ic.pipe(soket).pipe(ic); }); acik.add(ic); ic.on("error", () => soket.destroy()); soket.on("error", () => ic.destroy());
  });
  const sayfa = createServer((i, c) => { const yol = new URL(i.url, "http://x").pathname; if (yol !== "/orb/") return c.writeHead(404).end(); c.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(readFileSync(join(KOK, "sayfa/orb/index.html"))); });
  for (const s of [tls, vekil, sayfa]) s.on("connection", (x) => { acik.add(x); x.on("close", () => acik.delete(x)); });
  return { vekil: await dinle(vekil), adres: `http://localhost:${await dinle(sayfa)}/orb/`, istekler, kapat() { for (const s of [tls, vekil, sayfa]) s.close(); for (const x of acik) x.destroy(); } };
}
