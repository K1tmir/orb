// Taslak D: mesaj, arama, sınır yazma ve geri dönme tıklamaları. node tikla.mjs
import { ac, adres } from "./surucu.mjs";
const t = await ac({ w: 1440, h: 900, dpr: 1, sema: "light" }); let sayfa = 0; const sorun = new Set();
// davranış
await t.sema("light"); await t.boyut(1440,900); const yeni=async y=>{await t.git(adres(y));}; await yeni(""); await t.js("chrome.storage.local.clear().then(()=>1)");
const d=(ad,ok,ek="")=>console.log(ok?"ok ":"HATA",ad,ok?"":ek); const J=e=>t.js(e);
await yeni("#mesajlar"); await t.tik("#bitti-m1"); d("listeden bitti",await J("durum.biten.join()")==="m1"&&await J("document.activeElement.id")==="mesaj-d1",await J("document.activeElement.id")); await t.tik('[data-eylem="geri-al"]'); d("geri al",await J("durum.biten.length")===0);
await t.tik("#mesaj-d1"); await t.bekle(150); d("mesaj açıldı",await J("document.activeElement.id")==="okuma-baslik"); await t.tik(".okuma .dugme"); await t.bekle(150); d("okurken bitti sıradakini açar",(await J("location.hash")).endsWith("/d2"),await J("location.hash"));
await yeni("#devamsizlik"); await t.tik('[id="tum-2026-12-22T13:05-ce223"]'); d("gelmedim",await J('devamsizlik("ce223").saat')===2); await t.tik("#duzelt-ac"); await t.bekle(80); await J('document.getElementById("sinir-ce223").select();1'); await J('document.getElementById("sinir-ce223").focus();1'); await t.yaz("3"); d("sınır yazarken",(await J('document.querySelector("[data-sayac=ce223] .kalan").textContent'))==="1 saat kaldı, sınıra yakın"); await t.tik("#cok-ce223"); d("sonraki tıklama kaybolmaz",await J('devamsizlik("ce223").saat')===3);
await yeni("#mesajlar"); await J("document.getElementById('soz').focus();1"); await t.yaz("FINAL"); await t.tus("Enter"); await t.bekle(200); d("arama",await J("kok.querySelectorAll('[data-mesaj]').length")===5,await J("kok.querySelectorAll('[data-mesaj]').length"));
await t.boyut(670,997); await yeni("#takvim/ay/2026-12"); await t.tik("#is-odev6"); await t.bekle(150); await t.tik(".don a"); await t.bekle(200); d("dar ekranda geri dön",await J("location.hash")==="#takvim/ay/2026-12"&&await J("document.activeElement.id")==="is-odev6",await J("location.hash+document.activeElement.id"));
console.log("js hata",t.hatalar().length,"dış istek",t.istekler().filter(u=>!u.startsWith(adres())).map(u=>u.slice(0,100)));
await J("chrome.storage.local.clear().then(()=>1)"); await t.boyut(1440,900); for(const [ad,y] of [["bugun","#bugun"],["mesaj","#mesajlar/yeni/d2"],["ders","#ders/ce221"]]){await yeni(y);await t.bekle(150);await t.foto("d-"+ad);} await yeni("#takvim/ay"); await t.foto("d-ay"); await yeni("#notlar"); await t.foto("d-notlar");
await t.sema("dark"); await yeni("#bugun"); await t.foto("d-koyu"); await t.boyut(670,997); await yeni("#bugun"); await t.foto("d-dar"); await t.kapat();
