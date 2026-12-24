#!/bin/sh
# Sharp crops of the monitor area for the page's zoom-in: public/room/zoom_{on,off}[_closed].webp + zoom.json
set -e
cd "$(dirname "$0")/.."
OUT=blender/out/site
for curt in "" _closed; do
  CURTAIN=open; [ -n "$curt" ] && CURTAIN=closed
  for lamp in on off; do
    [ -n "$RESUME" ] && [ -f "public/room/zoom_$lamp$curt.webp" ] && continue  # RESUME=1: keep the ones already made
    (ZC=1 TILT=0 LAMP=$lamp CURTAIN=$CURTAIN; export ZC TILT LAMP CURTAIN
     blender -b --python-exit-code 1 -P blender/build_room.py -- "$OUT/zoom_$lamp$curt.png" "${SAMPLES:-48}" "${ZW:-6400}" >> "$OUT/zoom.log" 2>&1)
    cwebp -quiet -q 90 "$OUT/zoom_$lamp$curt.png" -o "public/room/zoom_$lamp$curt.webp"
    cp "$OUT/zoom_$lamp$curt.png.json" public/room/zoom.json
    echo "zoom $lamp$curt done"
  done
done
echo finished
