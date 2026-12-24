#!/bin/sh
# Renders everything the website's room needs into public/room/.
# Needs blender/desktop.png (screenshot of the site at ?desktop, 1168x900).
set -e
cd "$(dirname "$0")/.."
OUT=blender/out/site
mkdir -p "$OUT" public/room
render() { blender -b --python-exit-code 1 -P blender/build_room.py -- "$@" >> "$OUT/render.log" 2>&1; }
# the shade tilts, so there is one still per angle and lamp state
TILTS="0 -10 10 -20 20 -30 30"
# AFTER=<file>: skip anything already rendered after that file's timestamp (resume a partly finished run)
fresh() { [ -n "$AFTER" ] && [ -f "$1" ] && [ "$1" -nt "$AFTER" ]; }
# the curtains are cloth-simulated once (cached), then drawn as transparent sprite frames that slide over the room
[ -f blender/out/curtain_v1.npz ] || blender -b --python-exit-code 1 -P blender/curtain_sim.py >> "$OUT/render.log" 2>&1
mkdir -p public/room/curtain "$OUT/curtain"
for kind in close open; do
  fresh "public/room/curtain/${kind}_47.webp" && continue
  rm -f "$OUT/curtain/${kind}_"*.png
  (CURSEQ=$kind LAMP=on TILT=0; export CURSEQ LAMP TILT; render "$OUT/seq_$kind.png" "${SPRITE_SAMPLES:-32}" 1600)
  for f in "$OUT/curtain/${kind}_"*.png; do
    cwebp -quiet -q 88 -alpha_q 100 "$f" -o "public/room/curtain/$(basename "${f%.png}").webp"
  done
  echo "curtain $kind done"
done
python3 - <<'PY'
import json
a, b = (json.load(open("blender/out/site/curtain/meta_%s.json" % k)) for k in ("close", "open"))
json.dump({"box": a["box"], "close": a["k"], "open": b["k"]}, open("public/room/curtain/meta.json", "w"))
PY
# the room with the curtains open ("") and shut ("_closed"); the cloth itself is not in these stills. The fan sheets are
# transparent (just the head) and must use the same width and samples as the stills
for curt in "" _closed; do
  CURTAIN=open; [ -n "$curt" ] && CURTAIN=closed
  for lamp in on off; do
    fresh "public/room/fan_$lamp$curt.webp" && continue
    (FAN=1 LAMP=$lamp CURTAIN=$CURTAIN; export FAN LAMP CURTAIN; render "$OUT/fan_$lamp$curt.png" "${SAMPLES:-48}" 1600)
    cwebp -quiet -q 92 -alpha_q 100 "$OUT/fan_$lamp$curt.png" -o "public/room/fan_$lamp$curt.webp"
    echo "fan $lamp$curt done"
  done
  for tilt in $TILTS; do
    for lamp in on off; do
      fresh "public/room/${lamp}_$tilt$curt.jpg" && continue
      (TILT=$tilt LAMP=$lamp CURTAIN=$CURTAIN; export TILT LAMP CURTAIN; render "$OUT/${lamp}_$tilt$curt.png" "${SAMPLES:-48}" 1600)
      sips -s format jpeg -s formatOptions 85 "$OUT/${lamp}_$tilt$curt.png" --out "public/room/${lamp}_$tilt$curt.jpg" >/dev/null
      echo "still $lamp $tilt$curt done"
    done
    python3 blender/hotspots.py "$OUT" public/room/hotspots.json
  done
done
# the site zooms with CSS; PUSH=1 also renders the 3D push-in videos (not wired into Room.jsx)
[ -n "$PUSH" ] || exit 0
for lamp in on off; do
  mkdir -p "$OUT/push_$lamp"
  LAMP=$lamp render "$OUT/push_$lamp" "${PUSH_SAMPLES:-24}" "${PUSH_WIDTH:-960}" anim
  blender -b --python-exit-code 1 -P blender/encode.py -- "$OUT/push_$lamp" "public/room/push_$lamp.mp4" >> "$OUT/render.log" 2>&1
  echo "push-in $lamp done"
done
