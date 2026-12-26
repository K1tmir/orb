// Mesaj grupları, sessize alma, önemliler ve tekrarlar. node test/tasarim/gruplar.mjs
import { ac, adres } from "./surucu.mjs"; const t = await ac(), J = (e) => t.js(e), d = (ad, ok, ek = "") => { console.log(`${ok ? "ok " : "HATA"} ${ad}${ok ? "" : ` → ${ek}`}`); if (!ok) process.exitCode = 1; };
const es = async (ad, e, b) => { const g = JSON.stringify(await J(e)); d(ad, g === JSON.stringify(b), g); };
await t.git(adres("#mesajlar/hepsi"));
// Birimin adı metnin sonundan
await es("birim: iki tarih biçimi, tablo satırı, bağlantılı satır", `[["Metin","Kutuphane Mudurlugu\\n4 Kas 2026 12:22:29\\nNov 4, 2026, 12:22:29 PM"],["Metin","Saglik, Kultur ve Spor Mudurlugu","25 Aralık 2026 15:35 | December 25, 2026 3:35 PM","\\ue000Tüm duyurular\\ue001https://a.example/\\ue002 / All announcements"],["Tip Fakultesi | 4 Kas 2026 12:22:29"],["Etkinlik\\n4 Kas 2026 saat 12"],undefined].map(birimiBul)`, ["Kutuphane Mudurlugu", "Saglik, Kultur ve Spor Mudurlugu", "Tip Fakultesi", null, null]);
await J(`globalThis.Y=(adres,konu,birim)=>mailinYeri({adres,konu},birim&&["x",birim+"\\n4 Kas 2026 12:22:29"]);1`);
const L = "ogr-tum@ekoid.izmirekonomi.edu.tr";
await es("yeri", `[Y("${L}","[Ogr-tum] A","Kutuphane Mudurlugu"),Y("${L}","A","Yeni Birim"),Y("${L}","A","Prof.Dr. Uydurma Kisi"),Y("${L}","A"),Y("sks@ieu.edu.tr","A"),Y("a@std.izmirekonomi.edu.tr","A"),Y("a@forum.ieu.app","A"),Y("a@sahteieu.edu.tr","A"),Y("academicinbox@izmirekonomi.edu.tr","A")].map(x=>[x.yer,x.kimden??null,x.konu??null])`,
  [["okul", "Kütüphane", "A"], ["okul", "Yeni Birim", "A"], ["ogrenci", "Prof.Dr. Uydurma Kisi", "A"], ["okul", "Okul duyurusu", "A"], ["kisiler", null, null], ["kisiler", null, null], ["dis", null, null], ["dis", null, null], ["obs", null, null]]);
await es("birimin adı JavaScript'in kendi alanlarına denk gelse de düz yazıdır", `[Y("${L}","A","constructor"),Y("${L}","A","__proto__")].map((x)=>[x.kimden,x.yer])`, [["constructor","okul"],["__proto__","okul"]]);
await es("Türkçe harfli yazılınca da aynı birim", `Y("${L}","A","Kütüphane Müdürlüğü").birim===Y("${L}","A","Kutuphane Mudurlugu").birim`, true);
const CE = `[{id:"ce",kod:"CE 221",egitmenler:[{mail:"Hoca@ieu.edu.tr"}]},{id:"hk",kod:"HUK 211",egitmenler:[]}]`;
await es("OBS mailinin dersi yalnızca Ders satırından, iki alan adı aynı", `[["academicinbox@izmirekonomi.edu.tr",["CE 221 de var","Ders : HUK 211(1) Borçlar"]],["academicinbox@izmirekonomi.edu.tr",["CE 221 de var"]],["baska@x.example",["Ders : HUK 211(1)"]],["hoca@izmirekonomi.edu.tr"]].map(([adres,m])=>mailinDersi({adres,konu:"x",ozet:""},${CE},m))`, ["hk", "genel", "genel", "ce"]);
await es("önemli sözler", `["COP31-İzinli Sayılma","SINAV yerleri","Telafi Programı","Jean Monnet Burs Programı","Bursa gezisi","Basketbol Takımımız Finalde","Elektrik kesintisi"].map(s=>ONEMLI.test(sade(s)))`, [true, true, true, true, false, false, true]);
await es("konunun kökü", `["(Güncellendi-Updated) COP31  Duyuru","HATIRLATMA: COP31 duyuru","(Hatırlatma-Reminder) REMINDER: cop31 Duyuru","Güncellendi mi?"].map(konuKoku)`, ["cop31 duyuru", "cop31 duyuru", "cop31 duyuru", "güncellendi mi?"]);
// Ekrandaki
const G = (id) => `[data-kutu="mesajlar:${id}"]`;
await es("grupların sırası, kapalı gelenler", `[...kok.querySelectorAll(".grup details")].slice(-4).map(e=>[e.dataset.kutu.slice(9),e.open])`, [["kisiler", true], ["ogrenci", true], ["kampus", true], ["okul", false]]);
await J(`globalThis.ekle=(id,birim,konu,gun)=>MAILLER.push({id,ders:"genel",yer:"okul",birim:harfsiz(birim),kimden:birim,adres:"${L}",konu,tarih:"2026-12-"+gun+"T10:00",metin:["x"],ekler:[],ilk:"9999"});ekle("t1","Kütüphane","Yeni salon","18");ekle("t2","Kütüphane","(Güncellendi-Updated) Yeni salon","19");ekle("t3","Tıp Fakültesi","Yeni salon","17");ekle("t4","Kütüphane","Sınav haftası düzeni","20");ciz();1`);
await es("tekrar: yalnızca aynı birimin en yenisi", `["t1","t2","t3"].map(i=>mesajlar().some(m=>m.id===i))`, [false, true, true]);
await es("önemli olan Öğrenciyi ilgilendirenler'de, etiketiyle", `[mesajBul("t4").grup,/Önemli olabilir/.test(document.querySelector('${G("ogrenci")} [data-mesaj="t4"]').innerText)]`, ["ogrenci", true]);
await t.yol("#mesajlar/hepsi/t2"); await es("önceki hali içinden açılır", `[...kok.querySelectorAll(".okuma .ekler a")].map(a=>a.getAttribute("href"))`, ["#mesajlar/hepsi/t1"]);
await t.yol("#mesajlar/hepsi/t1"); await es("eskisinden yenisine", `/Bunun yenisi var/.test(kok.querySelector(".okuma").innerText)`, true);
await J(`degistir(d=>d.biten.push("t2"));ciz();1`); await es("yenisi bitince eskisi geri gelmez", `[mesajlar().some(m=>m.id==="t1"),mesajlar({biten:true}).some(m=>m.id==="t2")]`, [false, true]); await J(`degistir(d=>{d.biten=[]});ciz();1`);
await t.yol("#mesajlar/hepsi"); await t.tik(`${G("okul")} > summary`); await t.bekle(80); const once = await J("[sonGelenler().length,KLASOR.hepsi[1]().length]"), kac = await J(`mesajlar().filter(m=>m.birim==="kutuphane"&&!m.onemli).length`);
await t.tik(`${G("okul")} [data-mesaj="t2"] .zil`); await t.bekle(80);
await es("sessize alınca Yeni ve Bekleyen sayısından düşer, Bugün'de de yok", `[sonGelenler().length,KLASOR.hepsi[1]().length,gruplu(sonGelenler()).flatMap(g=>g.liste).some(m=>m.sessiz)]`, [once[0] - kac, once[1] - kac, false]);
await es("Sessizde kapalı gelir, sayısı yazar", `(()=>{const e=kok.querySelector('${G("sessizde")}');return [e.open,parseInt(e.querySelector("small").textContent)]})()`, [false, kac]);
await es("sessizdeki birimden önemli mail görünür kalır", `[mesajBul("t4").grup,!!mesajBul("t4").sessiz,mesajBul("t4").onemli]`, ["ogrenci", false, true]);
await es("aramada kendi grubunda, düz metinde etiketiyle", `[mesajAra("yeni salon").some(m=>m.id==="t2"),/Genel, Diğer okul duyuruları \\| Mail .*\\| sessizde/.test(duzMetin())]`, [true, true]);
await J(`document.querySelector("#bildirim [data-eylem=geri-al]")?.click();1`); await es("geri alınır", "Object.keys(durum.sessiz??{})", []);
await J(`EYLEMLER.sessize({anahtar:"grup:okul",ad:"Diğer okul duyuruları"});1`); await es("grubun tamamı", `[mesajlar().filter(m=>m.grup==="okul"&&!m.sessiz).length,!!kok.querySelector('${G("okul")}'),!!mesajBul("t4").sessiz]`, [0, false, false]);
await J(`document.getElementById("bildirim").replaceChildren();1`); await t.tik(`${G("sessizde")} > summary`); await t.tik(`${G("sessizde")} [data-eylem=sesi-ac]`); await t.bekle(80); await es("sesi açılınca geri gelir, boşalınca Sessizde gider", `[!!kok.querySelector('${G("okul")}'),!!kok.querySelector('${G("sessizde")}')]`, [true, false]);
await J(`degistir(d=>{d.sessiz={"birim:yok":"Olmayan Birim"}});ciz();1`); await es("maili olmayan sessizdeki de açılabilir", `[...kok.querySelectorAll('${G("sessizde")} [data-eylem=sesi-ac]')].map(b=>b.ariaLabel)`, ["Olmayan Birim: sesi aç"]);
await es("yedekte ve senkronda", `[yedekOku(JSON.stringify({tur:YEDEK_TURU,surum:1,kayit:{sessiz:durum.sessiz}})).sessiz,yedekOku(JSON.stringify({tur:YEDEK_TURU,surum:1,kayit:{sessiz:{a:1}}})),yapraktan(yaprak(durum)).sessiz,birlestir({...yeniDurum(),damga:{}},durum).sessiz]`, [{ "birim:yok": "Olmayan Birim" }, null, { "birim:yok": "Olmayan Birim" }, { "birim:yok": "Olmayan Birim" }]);
await es("ders mailinde sessize alma yok", `[!!mesajBul("m1").sesAnahtari,!!mesajBul("m1").sessiz]`, [false, false]);
d("js hata yok", t.hatalar().length === 0, t.hatalar().join().slice(0, 300)); await J("chrome.storage.local.clear().then(()=>1)"); await t.kapat();
