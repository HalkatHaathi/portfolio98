"""Merges the per-angle hotspot files into public/room/hotspots.json (only angles rendered so far)."""
import glob, json, os, sys

folder, out = sys.argv[1], sys.argv[2]
tilts, screen, clock, views = [], None, None, []
for path in glob.glob(os.path.join(folder, "on_*.png.json")):
    if "closed" in path or "night" in path:
        continue
    data = json.load(open(path))
    screen = data.pop("screen")
    clock = data.pop("clock", None)
    views = data.pop("views", None) or views
    angle = int(os.path.basename(path)[3:-len(".png.json")])
    if os.path.exists(os.path.join(os.path.dirname(out), f"off_{angle}.jpg")):
        tilts.append({"angle": angle, **data})
assert tilts, "no rendered angles in " + folder
data = {"screen": screen, "clock": clock, "views": views, "tilts": sorted(tilts, key=lambda t: t["angle"])}
fan = os.path.join(folder, "fan_on.png.json")
if os.path.exists(fan):
    data["fan"] = json.load(open(fan))
json.dump(data, open(out, "w"))
