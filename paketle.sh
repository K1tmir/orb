#!/bin/sh
# eklenti/ klasöründen Waterfox'a kalıcı kurulan orb.xpi ve Chrome için aynı içerikli orb-chrome.zip dosyasını yapar. Kod değişince yeniden çalıştırılır, çıkan dosya eskisinin üstüne kurulur. sh paketle.sh
cd "$(dirname "$0")/eklenti" && rm -f ../orb.xpi && python3 -m zipfile -c ../orb.xpi * && cp ../orb.xpi ../orb-chrome.zip && echo "orb.xpi ve orb-chrome.zip hazır"
