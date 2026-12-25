#!/bin/sh
# eklenti/ klasöründen Waterfox'a kalıcı kurulan orb.xpi ve Chrome için aynı içerikli orb-chrome.zip dosyasını yapar. Kod değişince yeniden çalıştırılır, çıkan dosya eskisinin üstüne kurulur. sh paketle.sh
cd "$(dirname "$0")/eklenti" && rm -f ../orb.xpi && python3 -m zipfile -c ../orb.xpi * && cp ../orb.xpi ../orb-chrome.zip && echo "orb.xpi ve orb-chrome.zip hazır"
# sh paketle.sh yayin: herkese açık sürüm, yayin/ klasörüne. Google izin ekranı yayımlanana kadar senkron kapalı: kimliği boş, identity izni yok.
[ "$1" = yayin ] || exit 0
cd .. && rm -rf yayin && python3 - <<'P'
import json, pathlib, re, shutil, zipfile
y = pathlib.Path("yayin"); shutil.copytree("eklenti", y / "eklenti")
s = y / "eklenti/senkron.js"; metin, n = re.subn(r'GOOGLE_KIMLIK = "[^"]+"', 'GOOGLE_KIMLIK = ""', s.read_text()); assert n == 1; s.write_text(metin)
m = y / "eklenti/manifest.json"; j = json.loads(m.read_text()); j["permissions"].remove("identity"); m.write_text(json.dumps(j, ensure_ascii=False, indent=2) + "\n")
with zipfile.ZipFile(y / "orb.xpi", "w", zipfile.ZIP_DEFLATED) as z: [z.write(f, f.relative_to(y / "eklenti")) for f in sorted((y / "eklenti").rglob("*")) if f.is_file()]
shutil.copy(y / "orb.xpi", y / "orb-chrome.zip"); print("yayin/orb.xpi ve yayin/orb-chrome.zip hazır:", j["version"], j["permissions"])
P
