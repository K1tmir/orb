#!/bin/sh
# eklenti/ klasöründen Waterfox'a kalıcı kurulan orb.xpi ve Chrome için aynı içerikli orb-chrome.zip dosyasını yapar. Kod değişince yeniden çalıştırılır, çıkan dosya eskisinin üstüne kurulur. sh paketle.sh
cd "$(dirname "$0")/eklenti" && rm -f ../orb.xpi && python3 -m zipfile -c ../orb.xpi * && cp ../orb.xpi ../orb-chrome.zip && echo "orb.xpi ve orb-chrome.zip hazır"
# sh paketle.sh yayin: herkese açık sürüm, yayin/ klasörüne. İçeriği aynı, senkron açık: Google izin ekranı yayımlanmadan dağıtılmaz, yoksa kimse bağlanamaz.
[ "$1" = yayin ] || exit 0
cd .. && rm -rf yayin && python3 - <<'P'
import json, pathlib, shutil, zipfile
y = pathlib.Path("yayin"); shutil.copytree("eklenti", y / "eklenti")
j = json.loads((y / "eklenti/manifest.json").read_text())
with zipfile.ZipFile(y / "orb.xpi", "w", zipfile.ZIP_DEFLATED) as z: [z.write(f, f.relative_to(y / "eklenti")) for f in sorted((y / "eklenti").rglob("*")) if f.is_file()]
shutil.copy(y / "orb.xpi", y / "orb-chrome.zip"); print("yayin/orb.xpi ve yayin/orb-chrome.zip hazır:", j["version"], j["permissions"])
P
