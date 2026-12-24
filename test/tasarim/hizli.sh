#!/bin/sh
# Tasarım testleri, taramasız. sh hizli.sh [ad ...]
cd "$(dirname "$0")" || exit 1; O=$(mktemp -d); export O
F=${*:-$(ls *.mjs | grep -vE '^(surucu|tara|taslakla)\.mjs$' | sed 's/\.mjs$//')}
echo $F | tr ' ' '\n' | xargs -P 6 -I{} sh -c 'node "$1.mjs" > "$O/$1" 2>&1' _ {}
for f in $F; do echo "== $f: $(grep -c '^ok ' "$O/$f") ok"; grep -vE '^(ok |hepsi ok|$)' "$O/$f" | cut -c1-500; done; rm -r "$O"
