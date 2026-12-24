// IEULearn sayfaları → düz veri. Her okuyucu bir belge alır. Beklenen yapı yoksa null döner ve arayüz "okunamadı" yazar; "boş" yalnızca sitenin kendi boş işareti görülünce denir. Kalanı işe yarayan bir kartta eksik parça okunamadi ile işaretlenir.
// Yapı 22 ve 23.12.2026'da gerçek sayfalarda görüldü. Kişiye özel hiçbir değer burada durmaz.
const IEULEARN_ADRES = "https://learn.ieu.edu.tr";
const okuIeulearn = (() => {
  const hepsi = (b, s) => [...b.querySelectorAll(s)], adresi = (yol) => (yol ? guvenliAdres(yol, IEULEARN_ADRES) : null);
  // Kartlardan biri bile okunamıyorsa liste eksik kalmasın diye bütünü okunamadı sayılır.
  const liste = (b, kart, bos, f) => { const l = hepsi(b, kart); if (!l.length) return (typeof bos === "function" ? bos(b) : b.querySelector(bos)) ? [] : null; const y = l.map(f); return y.includes(null) ? null : y; };
  const cikar = (e, s) => { const k = e?.cloneNode(true); k?.querySelectorAll(s).forEach((x) => x.remove()); return duz(k); };
  const puan = (e) => { const m = duz(e).replace(",", ".").match(/\d+(\.\d+)?/); return m ? +m[0] : null; };

  // "9 saat önce" → an; "3 gün önce", "2 hafta önce" → gün; "05.11.2026" olduğu gibi. Bilinmeyen yazıda bugün.
  const onceOku = (s) => { const [, n, birim] = s.match(/^(\d+) (dakika|dk|saat|gün|hafta|ay) önce$/i) ?? [], dk = { dakika: 1, dk: 1, saat: 60, gün: 1440, hafta: 10080, ay: 43200 }[birim?.toLowerCase()], t = okulSaati(Date.now() - (n * dk || 0) * 6e4); return dk < 1440 ? isoAn(t) : dk ? isoGun(t) : tarihOku(s) ?? isoGun(t); };

  return {
    // Oturum bitince sayfalar /login'e gidiyor, parçalar 200 ile {"success":false,"message":"Oturum süresi dolmuş…"} dönüyor.
    girisMi: (b) => !!b.querySelector('input[type="password"]') || /^\{"success":false,"message":"Oturum/.test(b.body.textContent.trim()),

    // /student → bu dönemin dersleri, öğrencinin numaraları ve numara değiştirmek için gereken anahtar
    panel(b) {
      const menu = b.querySelector("[data-st-num-menu]"), l = hepsi(b, "article.dash-course[data-course-id]");
      if (!l.length && ((!menu && !b.querySelector("#dashCourses")) || b.querySelector('[data-course-id], a[href*="/student/courses/"]'))) return null;
      const dersler = l.map((e) => { const { courseId: ie, courseTitle, courseStatus: hal } = e.dataset, baslik = duz(courseTitle ?? ""); return /^\d+$/.test(ie) && baslik && hal ? { ie, baslik, hal, okunmamis: puan(e.querySelector(".dash-course-act--ann .dash-course-act-badge")) ?? 0, ...dersAdi(baslik) } : null; });
      if (dersler.includes(null)) return null;
      const menusu = menu ?? b.querySelector("[data-st-num-switch], .ov-user-item--number"), numaralar = hepsi(b, "[data-st-num-menu] .ov-user-item--number").map((e) => ({ no: duz(e.querySelector(".ov-user-child-name")), program: duz(e.querySelector(".ov-user-child-class")).split("·").at(-1).trim(), acik: !e.matches("[data-st-num-switch]") }));
      const okundu = numaralar.every((n) => /^\d+$/.test(n.no)) && numaralar.filter((n) => n.acik).length === 1;
      return { dersler: dersler.filter((d) => d.hal === "ongoing"), eski: dersler.filter((d) => d.hal !== "ongoing").map((d) => d.baslik), numaralar: okundu ? numaralar : [], ...(!okundu && /\d{11}/.test(duz(menusu)) && { okunamadi: true }),
        anahtar: menu?.dataset.url && adresi(menu.dataset.url) === `${IEULEARN_ADRES}/student/profile/switch-number` ? menu.dataset.csrf ?? null : null };
    },

    // /student/courses/{id}
    egitmenler: (b) => liste(b, "aside.ov-intro-instructor", (x) => { const k = x.querySelector(".ov-intro-welcome"); return k && !k.querySelector('aside, a[href^="mailto:"]'); }, (e) => { const ad = duz(e.querySelector(".ov-intro-instructor-name")), mail = e.querySelector('a[href^="mailto:"]')?.getAttribute("href").slice(7).split("?")[0].trim(); return ad ? { ad, mail: mail || null } : null; }),

    // Aynı sayfadaki "Değerlendirme Ölçütleri" kartı: [{ ad, adet, oran }]. oran grubun tamamının yüzdesi. Kart yoksa boş, satırı okunamıyorsa null.
    agirliklar(b) {
      const kart = b.querySelector(".ov-ects-card--assess"); if (!kart) return [];
      const l = hepsi(kart, "li.ov-ects-assess-item").map((e) => { const ad = duz(e.querySelector(".ov-ects-assess-name")), oran = puan(e.querySelector(".ov-ects-assess-pct")); return ad && oran != null && oran <= 100 ? { ad, adet: puan(e.querySelector(".ov-ects-assess-count")) || null, oran } : null; });
      return !l.length || l.includes(null) ? null : l.filter((x) => x.oran > 0);
    },

    // …/overview/unit-plan → [{ bolum, klasor?, tarih?, aciklama, dosyalar: [{ id, ad, tur, adres, indir, aciklama?, govde?, odev? }] }]. Boş bölüm de gelir, başlığı haftanın konusu olabilir.
    // odev: bölüme konmuş ödevin kimliği. govde: dosyanın açıklaması ayrı istekle geliyor, istenecek bölümün kimliği.
    icerik(b) {
      const dolu = (g) => g.dosyalar.length + g.aciklama.length > 0;
      const bolumler = liste(b, "article.curriculum-item", ".ov-unitplan-empty", (e) => {
        const bolum = duz(e.querySelector(".ovup-title-text")), tarih = duz(e.querySelector(".item-subtitle")) || undefined, gruplar = new Map(); if (!bolum) return null;
        const grup = (f) => { if (!gruplar.has(f)) gruplar.set(f, { bolum, klasor: f ? duz(f.querySelector(".ovup-syl-folder-title")) : undefined, tarih, aciklama: [], dosyalar: [] }); return gruplar.get(f); }; grup(null);
        for (const x of hepsi(e, ".ovup-syl-desc-body, .ovup-syl-desc:not(:has(.ovup-syl-desc-body))")) if (!x.closest("li.ovup-syl-item-wrap")) grup(x.closest(".ovup-syl-folder")).aciklama.push(...metinOku(x));
        for (const li of hepsi(e, "li.ovup-syl-item-wrap")) {
          const ad = duz(li.querySelector(".ovup-syl-item-name")), odev = li.dataset.sylKind === "assignment" ? li.querySelector("[data-asg-deep]")?.dataset.asgDeep ?? li.dataset.sylId : undefined, g = li.querySelector(".ovup-syl-item-body"), tembel = g?.matches(".ovup-syl-item-body--lazy"); if (!ad) return null;
          let y = {}; try { y = JSON.parse((li.matches("[data-rv-payload]") ? li : li.querySelector("[data-rv-payload]")).dataset.rvPayload); } catch { /* bilinmeyen tür: adı görünür, ders sayfasına gider */ }
          grup(li.closest(".ovup-syl-folder")).dosyalar.push(odev ? { id: `odev-${odev}`, ad, tur: "Ödev", odev } : { id: li.dataset.sylId || `${bolum}|${ad}`, ad, tur: y.file_ext ? String(y.file_ext).replace(/^\./, "").toUpperCase() : y.type === "video" ? "Video" : "Dosya", adres: adresi(y.url), indir: adresi(y.download_url),
            aciklama: [...metinOku(li.querySelector(".ovup-syl-item-desc")), ...(tembel ? [] : metinOku(g))], govde: tembel && /^\d+$/.test(e.dataset.itemId) ? e.dataset.itemId : undefined });
        }
        const l = [...gruplar.values()]; if (hepsi(e, "[data-rv-payload], [data-asg-deep]").some((x) => !x.closest("li.ovup-syl-item-wrap")) || !(l.some(dolu) || e.querySelector(".ovup-syl-folder-empty"))) l[0].okunamadi = true; // tanınmayan öğe, ya da ne öğe ne "içerik yok"
        return l;
      })?.flat();
      return bolumler && (bolumler.some(dolu) || !bolumler.some((g) => g.okunamadi)) ? bolumler : null;
    },
    // …/overview/unit-plan/bodies?item_id={bölüm} → { dosya kimliği: açıklama }
    govdeler: (json) => (json?.success && json.bodies ? Object.fromEntries(Object.entries(json.bodies).filter(([k]) => k.startsWith("resource_")).map(([k, v]) => [k.slice(9), metinOku(new DOMParser().parseFromString(String(v), "text/html").body)])) : null),

    // /student/assignments/overview-fragment
    odevler: (b) => liste(b, "article.sa-card", ".sa-empty", (e) => {
      const { saId: id, saGroup: grup } = e.dataset, ad = cikar(e.querySelector(".st-assign-title"), ".st-assign-group"), bilgi = duz(e.querySelector(".st-assign-meta")), yer = bilgi.lastIndexOf("·");
      if (!/^\d+$/.test(id) || !ad || !bilgi || !["pending", "submitted", "graded", "expired"].includes(grup)) return null;
      const son = tarihOku(bilgi.slice(yer + 1)); if (/son teslim.*\d/i.test(bilgi) && !son) return null;
      return { id, ad, ders: bilgi.slice(0, yer < 0 ? undefined : yer).trim(), son, grup, teslim: grup === "submitted" || grup === "graded", grupca: !!e.querySelector(".st-assign-group") };
    }),

    // /student/assignments/{id}/detail
    odev(b) {
      if (!b.querySelector(".sad-title")) return null;
      const aciklama = metinOku(b.querySelector("#sadCollapseDesc .sad-richtext")), metin = [...aciklama, ...metinOku(b.querySelector(".sad-instr-preview, .sad-instr-line .sad-richtext")).filter((p) => !aciklama.includes(p))], yok = !b.querySelector("#sadCollapseDesc :is(.sad-richtext, .sad-muted)"); // .sad-muted: "Açıklama yok"
      return { verildi: tarihOku(duz(b.querySelector(".sad-meta-item--date"))), kapali: !!b.querySelector(".sad-closed"), tam: puan(b.querySelector(".sad-fact--score")), ...(yok && { okunamadi: true }), ...((!yok || metin.length) && { metin }),
        ekler: hepsi(b, ".sad-support a.sad-att, .sad-block--files a").map((a) => ({ ad: duz(a.querySelector("span")) || "Dosya", adres: adresi(a.getAttribute("href")) })) }; // yandaki .sad-att'lar öğrencinin kendi yükledikleri
    },

    // /student/exam-list?embed=1. Dolu hali hiç görülmedi: bilinen boş sayfa dışındaki her şey okunamadı sayılır.
    testler: (b) => (b.querySelector(".exam-page .exam-empty") && !b.querySelector('a[href*="exam-"], [data-exam-id], form') ? [] : null),

    // /student/api/overview-calendar?cal_ym=YYYY-MM. Olaylar, sitenin kendi betiği için JSON olarak da duruyor. Duyuru, ödev ve ünitenin kendi sayfası var, buradan kalanı alınır: test, randevu, etüt, Zoom dersi.
    // Onlar hiç görülmedi, ama alanlar bütün türlerde aynı ve sitenin betiği de tür ayırmıyor. course_label ders değil bölüm adı, bu yüzden ders bağlantıdan çıkar.
    olaylar(json) {
      let l; try { l = JSON.parse(new DOMParser().parseFromString(String(json.html), "text/html").querySelector("[data-ov-cal-json]").textContent); } catch { return null; }
      if (!Array.isArray(l) || l.some((o) => !o.type)) return null; // türsüz ödev ve duyurular ikinci kez görünürdü
      const y = l.filter((o) => !["announcement", "assignment", "unit"].includes(o.type)).map((o) => {
        const ad = duz(o.title ?? ""), saat = duz(o.time_label ?? ""), tarih = tarihOku(`${o.day} ${saat}`), adres = adresi(o.href);
        return ad && tarih ? { id: ozetle([o.type, adres, tarih, ad].join("|")), test: o.type === "exam", tur: duz(o.type_label ?? "") || "Etkinlik", ad, tarih, saat, ders: adres?.match(/\/courses\/(\d+)/)?.[1] ?? null, adres } : null;
      });
      return y.includes(null) ? null : y;
    },

    // /notifications. Bilinen beş tür kendi yerinde görünüyor, buradan yalnızca başka türden bir bildirim çıkarsa alınır. Mesajınki kişinin adıyla başlıyor, bağlantısından tanınır.
    zil(b) {
      const l = hepsi(b, ".kc-notif-row[data-id]"); if (!l.length) return b.querySelector(".kc-notif-page") ? [] : null;
      const y = l.map((e) => ({ id: e.dataset.id, baslik: duz(e.querySelector("strong")), tarih: onceOku(duz(e.querySelector("time"))), metin: metinOku(e.querySelector(".ov-notif-react-msg")), okundu: !e.matches(".is-unread"), adres: adresi(e.getAttribute("href")) }))
        .filter((x) => !/^(Duyuru|Yeni Ödev|Ödev gönderildi|Yeni Test):/.test(x.baslik) && !/[?&]msg=\d/.test(x.adres));
      return y.some((x) => !x.baslik) || (l.length > 4 && y.length > l.length / 2) ? null : y; // çoğu tanınmıyorsa yeni tür değil, sayfa değişmiştir: yığın olmasın
    },

    // …/overview/announcements. Kartta kimlik yok, eskisiyle eşleştirmek yenile.js'in işi.
    duyurular: (b) => liste(b, "article.ov-ann-card", (x) => x.querySelector(".ov-ann [class*=empty]") || duz(x.querySelector(".ov-ann .ov-ann-count")) === "0", (e) => {
      const [kimden, an] = hepsi(e, ".ov-ann-card-meta span").map(duz).reduce(([k, t], s) => (tarihOku(s) ? [k, tarihOku(s)] : [k || s, t]), ["", null]), baslik = cikar(e.querySelector(".ov-ann-card-title"), ".ov-badge-new"), govde = e.querySelector(".st-ov-ann-full");
      return baslik && an ? { baslik, kimden, tarih: an, ...(govde ? { metin: metinOku(govde) } : { okunamadi: true }), ekler: hepsi(e, ".ov-ann-card-files a, a.ov-ann-file").map((a) => ({ ad: duz(a.querySelector(".ov-ann-file-name")) || duz(a.title) || "Dosya", adres: adresi(a.getAttribute("href")) })) } : null;
    }),

    // …/mygrades. Ödev satırının adı ödeve giden bağlantıda, elle girilenin adı düz yazıda.
    notlar: (b) => liste(b, "tr.mg-tr", ".mg-empty:not(.mg-empty--filter)", (e) => {
      const a = e.querySelector("a.mg-item-link"), oge = duz(a ?? e.querySelector(".mg-item-name")), odev = a?.getAttribute("href")?.match(/\/assignments\/(\d+)/)?.[1] ?? null, hal = e.dataset.mgStatus; if (!oge || !hal || (hal === "graded" && !e.querySelector(".mg-score, .mg-na"))) return null;
      return { oge, odev, elle: e.dataset.mgType === "manual", durum: { graded: "Notlandı", submitted: "Teslim edildi", pending: "Bekliyor" }[hal] ?? duz(e.querySelector(".mg-st")), tarih: tarihOku(e.querySelector("time")?.getAttribute("datetime") ?? ""), puan: hal === "graded" ? puan(e.querySelector(".mg-score")) : null, tam: puan(e.querySelector(".mg-max")) };
    }),

    // /student/messages/overview-fragment. Listede mesajın yalnızca başı var, tamamı açılınca çekilir. Gönderenin adının içinde mesaj sayısı da duruyor, atılır.
    iletiler(b) { const g = b.querySelector('[data-msg-view="inbox"]'); return g && liste(g, ".ov-msg-item[data-msg-id]", ".ov-msg-empty", (e) => { const { msgId: id, msgRid: rid } = e.dataset, tarih = tarihOku(duz(e.querySelector(".ov-msg-item-date"))), baslik = duz(e.querySelector(".ov-msg-item-subj")), kimden = cikar(e.closest(".ov-msg-group")?.querySelector(".ov-msg-from"), ".ov-msg-gcount"); return /^\d+$/.test(id) && /^\d+$/.test(rid) && tarih && kimden ? { id, rid, kimden, baslik: baslik || "Konusuz", tarih, ozet: duz(e.querySelector(".ov-msg-item-prev")), okundu: !e.matches(".is-unread") } : null; }); },
    // /student/messages/thread/{id}?rid={rid}
    ileti: (b) => { const l = hepsi(b, ".ov-msg-bubble-body").map(metinOku); return l.length ? l.flat() : null; },
  };
})();
