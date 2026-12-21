#!/bin/sh
# Revisió visual local: serveix el repo, obre cada pantalla a diverses mides amb Chrome headless
# (Supabase fals, tests/harness/stub.js), desa captures a $OUT i imprimeix l'informe d'overflow/errors.
# Ús: tools/ui_check.sh [go] [amplada alçada ...]   p.ex.  tools/ui_check.sh training 390 844
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
cd "$(dirname "$0")/.." || exit 1
OUT=${OUT:-/tmp/ft-ui}; mkdir -p "$OUT"
PORT=${PORT:-8765}
python3 -m http.server $PORT >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV' EXIT; sleep 1
GO=${1:-training}; shift
SIZES=${*:-"360 740 390 844 412 915 768 1024 1280 800"}
set -- $SIZES
while [ $# -ge 2 ]; do
  W=$1; H=$2; shift 2
  NAME=$(echo "$GO" | tr ':/' '__')-${W}x${H}
  URL="http://localhost:$PORT/tests/harness/frame.html?w=$W&h=$H&go=$GO${EXTRA}"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=$((W>520?W:520)),$H --virtual-time-budget=6000 --screenshot="$OUT/$NAME.png" "$URL" >/dev/null 2>&1
  REPORT=$("$CHROME" --headless=new --disable-gpu --window-size=$((W>520?W:520)),$H --virtual-time-budget=6000 --dump-dom "$URL" 2>/dev/null | grep -o '<pre id="probe-report"[^>]*>[^<]*' | sed 's/<[^>]*>//')
  echo "$NAME  $REPORT"
done
