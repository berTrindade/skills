#!/usr/bin/env bash
# usage: stills.sh <lesson-dir> <second> [<second> ...] → review/stills-N.png (8 frames each, in time order). Fast layout check before review.sh, which is the one that reports text outside its box.
set -e
source "$(dirname "$0")/stage.sh" "$1"; shift
if npx tsc --noEmit -p . 2>&1 | grep -v node_modules | grep error; then exit 1; fi
npx remotion bundle src/index.ts --out-dir=b --log=error >/dev/null
mkdir -p out "$L/review"; rm -f "$L"/review/stills-*.png
for s in "$@"; do
  npx remotion still b Stage "out/$(printf %06.1f "$s").png" --frame="$("$PY" -I -c "print(int($s*30))")" --scale=0.5 --gl=angle --port="$PORT" --log=error > still.log 2>&1 || { tail -15 still.log; exit 1; }
done
ffmpeg -v error -y -pattern_type glob -i 'out/*.png' -vf "tile=2x4:padding=6" "$L/review/stills-%d.png"
ls "$L"/review/stills-*.png
