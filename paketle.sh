#!/bin/sh
# eklenti/ klasöründen Waterfox'a kalıcı kurulan orb.xpi dosyasını yapar. Kod değişince yeniden çalıştırılır, çıkan dosya eskisinin üstüne kurulur. sh paketle.sh
cd "$(dirname "$0")/eklenti" && rm -f ../orb.xpi && python3 -m zipfile -c ../orb.xpi * && echo "orb.xpi hazır"
