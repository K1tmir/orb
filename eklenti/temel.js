// Her yerde kullanılan küçük yardımcılar: kaçırılmış HTML ve tarih yazıları. Sayfaya dokunmaz.

const UYGULAMA = typeof yerli !== "undefined"; // Android uygulamasında (android/), tarayıcıda değil
const RAPOR = UYGULAMA && "rapor" in document.documentElement.dataset; // teknik rapor yalnızca deneme sürümünde (gradle -Prapor), yayımlananda yok

// ---------- HTML ----------
// h`...` içine giren her değer kaçırılır, yalnızca h ile üretilmiş parçalar olduğu gibi girer.
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
const kacir = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);
const dok = (v) => (v == null || v === false || v === true ? "" : v instanceof Html ? v.s : Array.isArray(v) ? v.map(dok).join("") : kacir(v));
const h = (parca, ...deger) => new Html(parca.reduce((t, p, i) => t + p + (i < deger.length ? dok(deger[i]) : ""), ""));

// ---------- Tarih ----------
const yerel = (t) => new Date(t?.length === 10 ? `${t}T00:00` : t); // saatsiz tarihi tarayıcı Londra'da gece yarısı sayıyor, Amerika'da bir önceki gün çıkardı
const bicim = (secenek) => { const f = new Intl.DateTimeFormat("tr-TR", secenek); return (t) => f.format(yerel(t)); };
const saatYaz = bicim({ hour: "2-digit", minute: "2-digit" });
const gunAy = bicim({ day: "numeric", month: "long" });
const gunAdi = bicim({ weekday: "long" });
const uzunGun = bicim({ day: "numeric", month: "long", weekday: "long" });
const ayYil = bicim({ month: "long", year: "numeric" });
const sayi = (n, basamak = 0) => n.toLocaleString("tr-TR", { minimumFractionDigits: basamak });
const buyuk = (s) => s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);

const iki = (n) => String(n).padStart(2, "0");
const isoGun = (t) => { t = yerel(t); return `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}`; };
const gunYaz = (t) => isoGun(t).split("-").reverse().join("/"), anYaz = (t) => `${gunYaz(t)} ${saatYaz(t)}`; // sayıyla yazılan her tarih gg/aa/yyyy (kullanıcı, 26.12.2026); isoGun yalnızca kod içinde
const isoAn = (t) => { t = new Date(t); return `${isoGun(t)}T${iki(t.getHours())}:${iki(t.getMinutes())}`; };
// Okulun bütün saatleri Türkiye saati. Bilgisayar başka dilimdeyse "şimdi", maillerin ve okumaların anı ona çevrilir: yurt dışındaki öğrenci teslime daha vakti var sanmasın. shortcut: Türkiye 2016'dan beri hep UTC+3, değişirse burası da değişmeli.
const dilimFarki = (t) => (t.getTimezoneOffset() + 180) * 6e4, okulSaati = (an) => { const t = new Date(an); return new Date(+t + dilimFarki(t)); };
const gunEkle = (t, n) => { t = yerel(t); t.setDate(t.getDate() + n); return t; };
const gunBasi = (t) => new Date(`${isoGun(t)}T00:00`);
const gunFarki = (t) => Math.round((gunBasi(t) - gunBasi(SIMDI)) / 864e5);

const gunSozu = (t) => ({ "-1": "dün", 0: "bugün", 1: "yarın" })[gunFarki(t)] ?? (Math.abs(gunFarki(t)) < 7 && gunFarki(t) > 0 ? uzunGun(t) : gunAy(t));
const anMetni = (t) => `${gunSozu(t)} ${saatYaz(t)}`;
const kisaAn = (t) => (gunFarki(t) < 2 ? anMetni(t) : `${gunAy(t)} ${saatYaz(t)}`); // gün adı olmadan, dar sütunlar için
const zaman = (t, metin = anMetni(t)) => h`<time datetime="${isoAn(t)}">${metin}</time>`;
const gunEtiketi = (t, metin) => h`<time datetime="${isoGun(t)}">${metin}</time>`;

function kalan(t) {
  const dk = Math.round((new Date(t) - SIMDI) / 6e4);
  if (dk < 0) return "süresi geçti";
  if (dk < 60) return `${dk} dk kaldı`;
  if (dk < 1440) return `${Math.floor(dk / 60)} sa ${dk % 60} dk kaldı`;
  return `${gunFarki(t)} gün kaldı`;
}
const sureYaz = (sn) => { const dk = Math.round(sn / 60); return (dk >= 60 ? `${Math.floor(dk / 60)} sa ` : "") + `${dk % 60} dk`; };
const konumYaz = (sn) => (sn >= 3600 ? `${Math.floor(sn / 3600)}:` : "") + `${iki(Math.floor((sn % 3600) / 60))}:${iki(sn % 60)}`;
