// Menünün altındaki bağlı sistemler: her halin yazısı, son okuma, yenilenmesi, Ayarlar bağlantısı ve alçak pencere. node durumlar.mjs
import { join } from "node:path"; import { ac, adres, FOTO } from "./surucu.mjs";
const t = await ac(), J = (e) => t.js(e), d = (ad, ok, ek = "") => console.log(ok ? "ok " : "HATA", ad, ok ? "" : ek), esit = (ad, a, b) => d(ad, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a));
const satir = async () => JSON.parse(await J(`JSON.stringify([...kok.querySelectorAll(".durumlar li")].map(e=>e.textContent.replace(/\\s+/g," ").trim()))`));
await t.boyut(1440, 900); await t.git(adres("#bugun")); await J("chrome.storage.local.clear().then(()=>1)"); await t.git(adres("#bugun"));
esit("altı sistem, çevrimiçi olmayanın son okuması yazar", await satir(), ["IEULearn Güncel", "OBS Sekme kapalı Son okuma dün 21:40", "Panopto Güncel", "Webmail Güncel", "Sınav sitesi Şimdi gerekmiyor Hiç okunmadı", "Ders listesi Şimdi gerekmiyor Hiç okunmadı"]);
const YAZI = { guncel: "Güncel", kapali: "Sekme kapalı", dolu: "Başka sayfa açık", dil: "Başka dilde açık", giris: "Giriş gerekli", izin: "İzin gerekli", hic: "Giriş gerekli", ulasilamadi: "Ulaşılamadı", okunamadi: "Okunamadı" };
for (const [hal, yazi] of Object.entries(YAZI)) {
  await J(`okuma.sistem.webmail="${hal}";okuma.son.webmail="2026-12-19T18:42";tazele();1`); esit(`${hal}`, (await satir())[3], `Webmail ${yazi}${hal === "guncel" ? "" : " Son okuma 19 Aralık 18:42"}`);
  if (hal !== "guncel") { await J(`delete okuma.son.webmail;tazele();1`); esit(`${hal}, hiç okunmamış`, (await satir())[3], `Webmail ${yazi} Hiç okunmadı`); }
}
await J(`okuma.sistem.obs="guncel";okuma.obsNotu="Matematik okunmadı";tazele();1`); esit("OBS eksik okunduysa Eksik", (await satir())[1], "OBS Eksik"); await J(`okuma.obsNotu="";1`);
await J(`okuma.sistem.webmail="guncel";okuma.son.webmail="2026-12-22T14:18";okunuyor.add("webmail");tazele();1`); esit("okunurken", (await satir())[3], "Webmail Okunuyor…"); await J(`okunuyor.delete("webmail");tazele();1`); esit("okuma bitince", (await satir())[3], "Webmail Güncel");
// Karışık haller, uzun ders listesi, alçak pencere
await J(`sistemKur({ieulearn:"guncel",obs:"kapali",webmail:"giris",panopto:"ulasilamadi"});ciz();1`);
const yer = () => J(`(()=>{const y=kok.querySelector(".yan"),a=e=>e.getBoundingClientRect(),son=y.querySelector(".son");return a(son).bottom<=innerHeight+1&&[...son.querySelectorAll("a,button")].every(e=>{const r=a(e);return r.top>=0&&r.bottom<=innerHeight})&&y.scrollWidth<=y.clientWidth})()`);
for (const [w, y] of [[1440, 900], [1440, 600], [900, 700]]) {
  await t.boyut(w, y); await t.bekle(80); d(`${w}x${y}: Ayarlar görünür, yana kaymaz`, await yer());
  d(`${w}x${y}: sona kayınca bütün satırlar görünür, tek satır`, await J(`(()=>{const y=kok.querySelector(".yan");y.scrollTop=1e4;const l=[...y.querySelectorAll(".durumlar li")],s=y.querySelector(".son").getBoundingClientRect().top,c=l.every(e=>e.getBoundingClientRect().bottom<=s+1)&&l.every(e=>[...e.querySelectorAll("span,strong,small")].every(x=>x.getClientRects().length===1&&x.offsetHeight<24))&&l[0].getBoundingClientRect().top>=[...y.querySelectorAll('a[href^="#ders/"]')].at(-1).getBoundingClientRect().bottom;y.scrollTop=0;return c})()`));
}
await t.boyut(1440, 600); await t.bekle(80); await J(`kok.querySelector(".yan").scrollTop=120;document.getElementById("durumlar").focus({preventScroll:true});okuma.sistem.panopto="guncel";tazele();1`);
esit("durum değişince odak ve kaydırma yerinde", [(await satir())[2], await J(`document.activeElement.id`), await J(`kok.querySelector(".yan").scrollTop`)], ["Panopto Güncel", "durumlar", 120]);
await J(`document.activeElement.blur();for(const e of kok.querySelectorAll('.yan a[href^="#ders/"]'))globalThis.sonDers=e;kok.querySelector(".yan").scrollTop=0;sonDers.focus();1`); await t.bekle(80); d("klavyeyle gelinen ders alttaki düğmelerin arkasında kalmaz", await J(`sonDers.getBoundingClientRect().bottom<=kok.querySelector(".yan .son").getBoundingClientRect().top`));
const once = await J(`kok.querySelector(".yan").scrollTop`); await t.yol("#takvim"); await t.bekle(80); d("sayfa değişince menü yerinde kalır", once > 0 && await J(`kok.querySelector(".yan").scrollTop`) === once, String(once));
await t.boyut(1440, 900); await t.bekle(80); await t.tik(".durumlar li:nth-child(3)"); await t.bekle(80); d("satıra basınca Ayarlar açılır", await J(`location.hash`) === "#ayarlar"); d("tek bağlantı", await J(`kok.querySelectorAll(".durumlar a").length`) === 1);
d("düz metinde tekrarlanmaz", (await J("duzMetin()")).split("- Panopto:").length === 2);
await t.boyut(390, 844); await t.bekle(80); d("dar ekranda menüyle birlikte gizli", !(await J(`kok.querySelector(".durumlar").checkVisibility()`)));
if (process.argv[2] === "foto") for (const s of ["light", "dark"]) { await t.sema(s); for (const y of [900, 600]) { await t.boyut(1440, y); await J(`sistemKur({ieulearn:"guncel",obs:"kapali",webmail:"giris",panopto:"ulasilamadi"});ciz();1`); await t.bekle(80); await t.foto(`durumlar-${s}-${y}`); } }
await J(`senaryoKur("ilk");ciz();1`); d("kurulum sayfasında yok", await J(`!kok.querySelector(".durumlar,.ust")`)); d("kurulum sayfasının üstü boş kalır", await J(`parseFloat(getComputedStyle(document.getElementById("icerik")).paddingTop)>=24`));
d("js hata yok", t.hatalar().length === 0, t.hatalar().join().slice(0, 300));
await J("chrome.storage.local.clear().then(()=>1)"); await t.kapat();
