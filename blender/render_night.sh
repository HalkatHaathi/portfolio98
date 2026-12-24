#!/bin/sh
# Night pictures (nothing through the window) and the batarang patched into the pictures rendered before it existed.
# RESUME=1 skips what is already made.
set -e
cd "$(dirname "$0")/.."
OUT=blender/out/site
mkdir -p blender/out/patched
render() { blender -b --python-exit-code 1 -P blender/build_room.py -- "$@" >> "$OUT/night.log" 2>&1; }
have() { [ -n "$RESUME" ] && [ -f "$1" ]; }
TILTS="0 -10 10 -20 20 -30 30"

# 1. the batarang into the golden-hour and drawn-curtain pictures
for curt in "" _closed; do
  CURTAIN=open; [ -n "$curt" ] && CURTAIN=closed
  for tilt in $TILTS; do
    for lamp in on off; do
      name=${lamp}_$tilt$curt
      have "blender/out/patched/$name" && continue
      (PATCH="$OUT/$name.png" TILT=$tilt LAMP=$lamp CURTAIN=$CURTAIN; export PATCH TILT LAMP CURTAIN; render blender/out/tile.png 48 1600)
      sips -s format jpeg -s formatOptions 85 "$OUT/$name.png" --out "public/room/$name.jpg" >/dev/null
      touch "blender/out/patched/$name"; echo "patched $name"
    done
  done
  for lamp in on off; do
    name=zoom_$lamp$curt
    have "blender/out/patched/$name" && continue
    (PATCH="$OUT/$name.png" ZC=1 TILT=0 LAMP=$lamp CURTAIN=$CURTAIN; export PATCH ZC TILT LAMP CURTAIN; render blender/out/tile.png 48 6400)
    cwebp -quiet -q 90 "$OUT/$name.png" -o "public/room/$name.webp"
    touch "blender/out/patched/$name"; echo "patched $name"
  done
done

# 2. night: the curtains make no difference when nothing shines through them, so one set does for both
for lamp in on off; do
  if ! have "public/room/fan_${lamp}_night.webp"; then
    (FAN=1 NIGHT=1 LAMP=$lamp CURTAIN=closed; export FAN NIGHT LAMP CURTAIN; render "$OUT/fan_${lamp}_night.png" 48 1600)
    cwebp -quiet -q 92 -alpha_q 100 "$OUT/fan_${lamp}_night.png" -o "public/room/fan_${lamp}_night.webp"; echo "night fan $lamp"
  fi
done
for tilt in $TILTS; do
  for lamp in on off; do
    name=${lamp}_${tilt}_night
    have "public/room/$name.jpg" && continue
    (NIGHT=1 TILT=$tilt LAMP=$lamp CURTAIN=closed; export NIGHT TILT LAMP CURTAIN; render "$OUT/$name.png" 48 1600)
    sips -s format jpeg -s formatOptions 85 "$OUT/$name.png" --out "public/room/$name.jpg" >/dev/null; echo "night $name"
  done
done
for lamp in on off; do
  name=zoom_${lamp}_night
  have "public/room/$name.webp" && continue
  (ZC=1 NIGHT=1 TILT=0 LAMP=$lamp CURTAIN=closed; export ZC NIGHT TILT LAMP CURTAIN; render "$OUT/$name.png" 48 6400)
  cwebp -quiet -q 90 "$OUT/$name.png" -o "public/room/$name.webp"; echo "night $name"
done
echo finished
