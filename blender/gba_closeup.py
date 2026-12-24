# The Game Boy close-up the page puts around the emulator: the same model as on the chair, built from the room's own code
# (read, never edited), seen straight from above with a clear background.
#   blender -b --python-exit-code 1 -P blender/gba_closeup.py
import ast, bpy, math, os, sys
from mathutils import Vector
R = os.path.dirname(os.path.abspath(__file__))
src, extra = open(f"{R}/build_room.py").read(), open(f"{R}/extras.py").read()
g = {"__file__": f"{R}/build_room.py"}
sys.argv = ["blender", "--", "/tmp/unused.png"]
# imports, settings, small helpers and every function; nothing that builds the room or writes a file
for text, name in ((src, "build_room.py"), (extra, "extras.py")):
    for node in ast.parse(text).body:
        keep = isinstance(node, (ast.Import, ast.ImportFrom, ast.FunctionDef)) or (
            isinstance(node, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ("argv", "OUT", "DESK", "M", "scene", "FONT", "FONT_NUM", "FONT_CJK") or (isinstance(t, ast.Name) and t.id.startswith("FONT")) for t in node.targets))
        keep = keep or (isinstance(node, ast.Expr) and "read_factory_settings" in ast.unparse(node))
        if keep:
            try:
                exec(compile(ast.Module([node], []), name, "exec"), g)
            except Exception as e:
                print("skipped", ast.unparse(node)[:60], e)
lines = extra.split("\n")
a = next(i for i, l in enumerate(lines) if "Game Boy Advance (indigo)" in l)
b = next(i for i, l in enumerate(lines) if 'disc("gba_led"' in l)
exec("\n".join(lines[a:b + 1]), g)
scene, gba, M, lp, disc, text = g["scene"], g["gba"], g["M"], g["lp"], g["disc"], g["gba_text"]
GT = g["GT"]
gba.location, gba.rotation_euler = (0, 0, 0), (0, 0, 0)

# things too small to matter on the chair but visible up close
for o in list(bpy.data.objects):
    if o.name.startswith(("gba_well", "gba_slot", "gba_led")):
        bpy.data.objects.remove(o)
disc("gba_well", 0.0158, 0.0006, (-0.0575, 0.012, GT), M["gba_low"], gba, 0.0002)
lp("gba_dpad_cap", (0.0082, 0.0032, 0.0082), (-0.0575, 0.012, GT + 0.00125), M["gba_grey"], 0.0006, gba)
for i in range(6):
    slot = lp("gba_slot", (0.0165, 0.0007, 0.0011), (0.0495, -0.019 - i * 0.0036, GT), M["gba_slot"], 0.0002, gba)
    slot.rotation_euler = (0, 0, 0.12)
text("START", 0.0027, (-0.0553, -0.0105, GT + 0.0002), M["gba_white"], gba)
text("SELECT", 0.0027, (-0.0600, -0.0188, GT + 0.0002), M["gba_white"], gba)
disc("gba_led", 0.0017, 0.0012, (0.0525, 0.0295, GT), g["mat"]("gba_led_on", g["hexc"](0x6DFF6A), 0.3, emit=g["hexc"](0x6DFF6A), strength=6.0), gba, 0.0003)
text("POWER", 0.0023, (0.0525, 0.0245, GT + 0.0002), M["gba_white"], gba)

# Up close the controls need more room than the chair model gives them: a slightly wider body, with each group moved
# outwards so the cross pad's circle sits inside the shell and A and B stand clear of the screen.
for o in gba.children:
    x, y = o.location.x, o.location.y
    if o.name in ("gba_low", "gba_body"):
        o.scale.x = 1.093
    elif o.name in ("gba_L", "gba_R"):
        o.location.x += 0.0055 if x > 0 else -0.0055
    elif x > 0.03:  # A, B, their letters, speaker slots, power light
        o.location.x += 0.0065 if o.name.startswith("gba_slot") else 0.0075
    elif x < -0.03:  # cross pad, then start and select below it
        o.location.x -= 0.0025 if y > -0.005 else 0.0035

# the lettering sits dead centre under the screen
next(o for o in gba.children if getattr(o.data, "body", "") == "GAME BOY ADVANCE").location.x = 0
# the screen's corners follow the shell's (tight at the top, rounder below); the glass stays tight enough not to cut the game
for name in ("gba_bezel", "gba_screen"):
    bpy.data.objects.remove(bpy.data.objects[name])
rring, solid = g["rring"], g["solid"]
solid("gba_bezel", [rring(0.0372, 0.0285, 0.0075, 0.014, GT - 0.0004, 1.0, 0, 0.0015), rring(0.0372, 0.0285, 0.0075, 0.014, GT + 0.0007, 0.99, 0, 0.0015)], M["gba_bezel"], gba, 0.0004)
solid("gba_screen", [rring(0.0330, 0.0243, 0.0035, 0.0045, GT + 0.0004, 1.0, 0, 0.0035), rring(0.0330, 0.0243, 0.0035, 0.0045, GT + 0.0009, 1.0, 0, 0.0035)], M["gba_screen"], gba, 0.0002)

# the page places its buttons from these four numbers (metres of the model covered by the picture)
VIEW_W, VIEW_H, CENTRE_Y = 0.166, 0.092, 0.0028
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
scene.collection.objects.link(cam)
cam.data.type, cam.data.ortho_scale = "ORTHO", VIEW_W
cam.location = (0, CENTRE_Y, 0.5)
scene.camera = cam

def area(loc, energy, size, colour):
    l = bpy.data.lights.new("l", "AREA"); l.energy, l.size, l.color = energy, size, colour
    o = bpy.data.objects.new("l", l); scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = Vector((-loc[0], -loc[1], -loc[2])).to_track_quat("-Z", "Y").to_euler()

area((-0.25, 0.15, 0.35), 1.6, 0.2, (1, 0.92, 0.82))
area((0.3, -0.1, 0.25), 0.6, 0.3, (0.85, 0.88, 1))
w = bpy.data.worlds.new("w"); scene.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.012, 0.01, 0.012, 1)
r = scene.render
r.engine = "CYCLES"; scene.cycles.samples = 128; scene.cycles.use_denoising = True
r.film_transparent = True
r.resolution_x, r.resolution_y = 2000, round(2000 * VIEW_H / VIEW_W)
r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.quality = "WEBP", "RGBA", 92
r.filepath = os.path.join(R, "..", "public", "room", "gameboy.webp")
bpy.ops.render.render(write_still=True)
