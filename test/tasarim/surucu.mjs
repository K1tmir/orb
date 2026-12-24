// Tasarım testlerinin sürücüsü: eklentiyi boş bir sahte okulla açar, uydurma veriyi (veri.js) ve sabit saati yükler. Okuma ve bağlantı burada denenmez (okul.mjs).
import { readFileSync } from "node:fs"; import { join } from "node:path"; import { ac as temelAc, bekle } from "../surucu.mjs"; import { sahteOkul } from "../sahte.mjs";
export { FOTO } from "../surucu.mjs";
const okul = await sahteOkul(() => undefined);
export const adres = (yol = "") => okul.adres + yol;
const VERI = `globalThis.UYDURMA = (() => { ${readFileSync(join(import.meta.dirname, "veri.js"), "utf8")}
  return { SIMDI, SON_BAKIS, DERSLERIN_BASI, DERSLERIN_SONU, TATILLER, PROGRAMLAR, DERSLER, HAFTALIK, ODEVLER, TESTLER, SINAVLAR, SINAVLAR_LEARN, DUYURULAR, ILETILER, MAILLER, MATERYALLER, KONULAR, KAYNAKLAR, ON_HAZIRLIK, ASISTANLAR, KAYITLAR, NOTLAR_LEARN, NOTLAR_OBS, ORTALAMALAR, DONEMLER, SIMDIKI_DONEM, MUFREDAT, ONKOSUL, ONKOSUL_METNI, TRANSKRIPT, ILK_PLANLAR, ILK_AGIRLIK, OBS_DEVAMSIZLIK, ILK_YOKLAMA, ILK_SINIR, AKADEMIK_OKUL, AKADEMIK_OKUMA }; })(); 1`;
const KUR = readFileSync(join(import.meta.dirname, "kur.js"), "utf8");
export async function ac(a) {
  const t = await temelAc({ ...a, okul }), git = t.git, sekmeAc = t.sekmeAc, kapat = t.kapat; let ana;
  t.kayitsiz = () => t.js("chrome.storage.local.clear().then(() => 1)");
  t.git = async (url, senaryo = "siradan") => { await git(url); await t.olsun("sonYoklama > 0 && !yenileniyor"); await t.js(VERI); await t.js(KUR); await t.js(`tasarimKur(${JSON.stringify(senaryo)}); 1`); await bekle(60); };
  t.sekme = async () => { ana ??= (await t.cdp("Target.getTargetInfo")).targetInfo.targetId; const eski = t.oturum(), yeni = await sekmeAc(); await t.sekmeSec(eski); return [() => t.sekmeSec(eski), () => t.sekmeSec(yeni)]; };
  t.kapat = async () => { await kapat(); okul.kapat(); };
  return t;
}
