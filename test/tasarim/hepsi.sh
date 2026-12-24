#!/bin/sh
# Tasarım testleri ve sayfa taramaları, en çok 8 yan yana. Her takımda yalnızca "ok" sayısı, taramada "sorun 0 js hata 0" beklenir. sh hepsi.sh
cd "$(dirname "$0")" || exit 1; O=$(mktemp -d); export O
F=$(ls *.mjs | grep -vE "^(surucu|tara|taslakla)\.mjs$")
{ for f in $F; do echo "$f"; done; for s in light dark; do for g in siradan sorunlu guncel bos,ilk; do for w in 1440 360; do echo "tara.mjs $s $g $w"; done; done; done; } | xargs -P 8 -L1 sh -c 'node "$0" "$@" > "$O/$0-$1-$2-$3-$4" 2>&1'
for f in $F; do echo "== $f: $(grep -c '^ok ' "$O/$f----") ok"; grep -vE '^ok ' "$O/$f----" | cut -c1-500; done; cat "$O"/tara* | grep -v '^$' | cut -c1-300
rm -r "$O"
