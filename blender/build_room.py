"""Builds the dusk bedroom and renders it with Cycles.

Run:  blender -b -P blender/build_room.py -- still out.png [samples] [width]
Coordinates below are authored as (x, y-up, z-toward-camera) and mapped to Blender (x, -z, y).
"""
import bpy, os, sys, math, random
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "/tmp/room.png"
SAMPLES = int(argv[1]) if len(argv) > 1 else 96
WIDTH = int(argv[2]) if len(argv) > 2 else 1280
CLOSE = len(argv) > 3 and argv[3] == "close"
ANIM = len(argv) > 3 and argv[3] == "anim"  # OUT is then a folder for the push-in frames
CLOSED = os.environ.get("CURTAIN") == "closed"  # still of the room with the curtains drawn: lit only by its own lamps and slivers round the cloth
LK = float(os.environ.get("LK", 1.0 if CLOSED else 0.0))  # 0 = golden hour through open curtains, 1 = curtains shut; sprite frames blend the two
ZC = bool(os.environ.get("ZC"))  # sharp crop of the monitor area for the page's zoom-in (render at a large WIDTH; only the crop is rendered)
NIGHT = bool(os.environ.get("NIGHT"))  # nothing at all comes through the window: only the room's own lamps, screen and LEDs
SEQ = os.environ.get("CURSEQ")  # "close" / "open": render that curtain animation as transparent sprites instead of the room

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
DESK = 0.75


def B(x, y, z):
    return Vector((x, -z, y))


def mat(name, color, rough=0.6, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = strength
    return m


def hexc(h):
    r, g, b = ((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255
    f = lambda c: c ** 2.2
    return (f(r), f(g), f(b))


M = {
    "cream": mat("cream", hexc(0xDCCFA8), 0.45),
    "cream2": mat("cream2", hexc(0xCFC29A), 0.5),
    "key": mat("key", hexc(0xD6C9A2), 0.4),
    "wall": mat("wall", hexc(0xA39379), 0.95),
    "floor": mat("floor", hexc(0x3A332F), 0.9),
    "wood": mat("wood", hexc(0x6E4C34), 0.45),
    "dark": mat("dark", hexc(0x1d1d1d), 0.4),
    "metal": mat("metal", hexc(0x555555), 0.35, 0.8),
    "rug": mat("rug", hexc(0x6A3F3F), 1.0),
    "mug": mat("mug", hexc(0x8A3030), 0.2),
    "tape": mat("tape", hexc(0xE0D090), 0.5),
    "paper": mat("paper", hexc(0xF2EEE4), 0.5),
    "pad": mat("pad", hexc(0x2D3A4A), 0.8),
    "glass": mat("glass", (0.02, 0.03, 0.03), 0.05),
}


def cube(name, size, center, m, bevel=0.004, rot=(0, 0, 0), parent=None):
    """size/center in authoring coords (w, h, d)."""
    bpy.ops.mesh.primitive_cube_add()
    o = bpy.context.active_object
    o.name = name
    o.dimensions = (size[0], size[2], size[1])
    o.location = B(*center)
    o.rotation_euler = rot
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        bm = o.modifiers.new("b", "BEVEL")
        bm.width = bevel
        bm.segments = 3
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    if parent:
        o.parent = parent
    return o


def cyl(name, r, h, center, m, axis="Z", verts=48, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=h)
    o = bpy.context.active_object
    o.name = name
    o.location = B(*center)
    if axis == "Y":  # authoring-Z (toward camera) == Blender -Y
        o.rotation_euler = (math.pi / 2, 0, 0)
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


# ---------- room ----------
cube("floor", (14, 0.1, 14), (0, -0.05, 0), M["floor"], 0)
cube("rug", (2.8, 0.012, 2.4), (0.2, 0.006, 1.4), M["rug"], 0.004)
wx0, wx1, wy0, wy1 = 1.0, 1.94, 0.95, 2.05
cube("wall_l", (wx0 + 7, 3.0, 0.2), ((wx0 - 7) / 2, 1.5, -0.1), M["wall"], 0)
cube("wall_r", (7 - wx1, 3.0, 0.2), ((wx1 + 7) / 2, 1.5, -0.1), M["wall"], 0)
cube("wall_b", (wx1 - wx0, wy0, 0.2), ((wx0 + wx1) / 2, wy0 / 2, -0.1), M["wall"], 0)
cube("wall_t", (wx1 - wx0, 3.0 - wy1, 0.2), ((wx0 + wx1) / 2, (wy1 + 3.0) / 2, -0.1), M["wall"], 0)
cube("side_l", (0.2, 3.0, 8), (-3.2, 1.5, 3.8), M["wall"], 0)
cube("side_r", (0.2, 3.0, 8), (3.2, 1.5, 3.8), M["wall"], 0)
cube("ceiling", (14, 0.2, 8), (0, 3.1, 3.8), M["wall"], 0)
# window frame + sill
fr = mat("frame", hexc(0xCDB48C), 0.45)
cx, cy = (wx0 + wx1) / 2, (wy0 + wy1) / 2
cube("mull_v", (0.045, wy1 - wy0, 0.045), (cx, cy, -0.15), fr)
cube("mull_h", (wx1 - wx0, 0.045, 0.045), (cx, wy0 + (wy1 - wy0) * 0.68, -0.15), fr)
for i, (s, c) in enumerate([((0.06, wy1 - wy0, 0.07), (wx0 + 0.03, cy, -0.15)), ((0.06, wy1 - wy0, 0.07), (wx1 - 0.03, cy, -0.15)),
                            ((wx1 - wx0, 0.06, 0.07), (cx, wy1 - 0.03, -0.15)), ((wx1 - wx0, 0.055, 0.07), (cx, wy0 + 0.027, -0.15))]):
    cube(f"wf{i}", s, c, fr, 0.008)
for i, (s, c) in enumerate([((0.04, wy1 - wy0, 0.2), (wx0 - 0.005, cy, -0.09)), ((0.04, wy1 - wy0, 0.2), (wx1 + 0.005, cy, -0.09)),
                            ((wx1 - wx0, 0.04, 0.2), (cx, wy1 + 0.005, -0.09))]):
    cube(f"reveal{i}", s, c, fr, 0.004)
cube("sill", (wx1 - wx0 + 0.16, 0.045, 0.32), (cx, wy0 - 0.012, -0.025), fr, 0.008)
cube("apron", (wx1 - wx0 + 0.08, 0.05, 0.025), (cx, wy0 - 0.058, 0.012), fr, 0.006)

# outside the window: a soft, foggy dusk on a backdrop behind the wall
import numpy as np
VW, VH = 1024, 896
rng = np.random.default_rng(8)
yy, xx = np.mgrid[0:VH, 0:VW].astype(np.float32)
u, v = xx / VW, yy / VH  # v: 0 at the top

def rgb(h):
    return np.array([((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], dtype=np.float32)

def paint(mask, color):
    global art
    m = np.clip(mask, 0, 1)[..., None]
    art = art * (1 - m) + color * m

def noise(sx, sy):  # smooth value noise, stretched sx by sy cells
    g = rng.random((sy + 2, sx + 2)).astype(np.float32)
    fx, fy = u * sx, v * sy
    ix, iy = fx.astype(int), fy.astype(int)
    tx_, ty_ = fx - ix, fy - iy
    tx_, ty_ = tx_ * tx_ * (3 - 2 * tx_), ty_ * ty_ * (3 - 2 * ty_)
    return (g[iy, ix] * (1 - tx_) + g[iy, ix + 1] * tx_) * (1 - ty_) + (g[iy + 1, ix] * (1 - tx_) + g[iy + 1, ix + 1] * tx_) * ty_

def ridge(base, amp, freq, rough):  # y of a hill line for every column
    x = u[0]
    y = np.zeros(VW, dtype=np.float32)
    for k, a_ in ((1, 1.0), (2.3, 0.45), (5.1, 0.2 * rough), (13, 0.08 * rough)):
        y += a_ * np.sin(x * freq * k * 6.283 + rng.random() * 6.283)
    return base - amp * y

stops = [(0.0, 0xC98A92), (0.4, 0xE2A898), (0.75, 0xF0CFA0), (1.0, 0xEDB57E)]
art = np.stack([np.interp(v, [p_ for p_, _ in stops], [rgb(c)[i] for _, c in stops]) for i in range(3)], -1).astype(np.float32)
paint((noise(4, 5) * 0.6 + noise(9, 11) * 0.4 - 0.45) * 0.9, rgb(0xF3CDB4))  # soft fog

view = bpy.data.images.new("view", VW, VH, alpha=True)
view.pixels.foreach_set(np.dstack([art, np.ones((VH, VW), np.float32)])[::-1].astype(np.float32).ravel())
view.pack()

bpy.ops.mesh.primitive_plane_add(size=1)
sky = bpy.context.active_object
sky.name = "sky"
sky.scale = (3.2, 2.8, 1)
sky.rotation_euler = (math.pi / 2, 0, 0)
sky.location = B(3.06, 1.7, -4)
sky.visible_shadow = False
sm = bpy.data.materials.new("sky")
sm.use_nodes = True
nt = sm.node_tree
for n_ in list(nt.nodes):
    nt.nodes.remove(n_)
uvn, tx_n, em, out = (nt.nodes.new(t) for t in ("ShaderNodeTexCoord", "ShaderNodeTexImage", "ShaderNodeEmission", "ShaderNodeOutputMaterial"))
tx_n.image = view
tx_n.extension = "EXTEND"
em.inputs["Strength"].default_value = 1.7
nt.links.new(uvn.outputs["UV"], tx_n.inputs["Vector"])
nt.links.new(tx_n.outputs["Color"], em.inputs["Color"])
nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
sky.data.materials.append(sm)

# ---------- wood ----------
def wood_mat(name, axis):
    """Grain runs along `axis` of the object; every object gets its own slice of the noise."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree
    tc = n.nodes.new("ShaderNodeTexCoord")
    oi = n.nodes.new("ShaderNodeObjectInfo")
    add = n.nodes.new("ShaderNodeVectorMath")
    add.operation = "ADD"
    off = n.nodes.new("ShaderNodeVectorMath")
    off.operation = "SCALE"
    off.inputs[0].default_value = (7.3, 3.1, 5.7)
    n.links.new(oi.outputs["Random"], off.inputs["Scale"])
    n.links.new(tc.outputs["Object"], add.inputs[0])
    n.links.new(off.outputs["Vector"], add.inputs[1])
    mp = n.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = {"x": (1.6, 26, 26), "y": (26, 1.6, 26), "z": (26, 26, 1.6)}[axis]
    n.links.new(add.outputs["Vector"], mp.inputs["Vector"])
    nz = n.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.6
    nz.inputs["Detail"].default_value = 9.0
    nz.inputs["Roughness"].default_value = 0.65
    nz.inputs["Distortion"].default_value = 0.6
    n.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    rp = n.nodes.new("ShaderNodeValToRGB")
    els = rp.color_ramp.elements
    els[0].position, els[0].color = 0.35, (*hexc(0x55301A), 1)
    els[1].position, els[1].color = 0.68, (*hexc(0xA56C36), 1)
    mid = els.new(0.5)
    mid.color = (*hexc(0x86512A), 1)
    n.links.new(nz.outputs["Fac"], rp.inputs["Fac"])
    pb = n.nodes["Principled BSDF"]
    n.links.new(rp.outputs["Color"], pb.inputs["Base Color"])
    rr = n.nodes.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value, rr.inputs["To Max"].default_value = 0.55, 0.32
    n.links.new(nz.outputs["Fac"], rr.inputs["Value"])
    n.links.new(rr.outputs["Result"], pb.inputs["Roughness"])
    bp = n.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.25
    bp.inputs["Distance"].default_value = 0.002
    n.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    n.links.new(bp.outputs["Normal"], pb.inputs["Normal"])
    return m

WOOD = {a: wood_mat("wood_" + a, a) for a in "xyz"}
M["peg"] = mat("peg", hexc(0x4A2A16), 0.5)

def loft(name, rings, m, bevel=0.004, parent=None):
    """Solid through a list of quads (4 corners each) in Blender axes."""
    verts = [v for ring_ in rings for v in ring_]
    faces = [(3, 2, 1, 0)]
    for k in range(len(rings) - 1):
        a = k * 4
        faces += [(a + i, a + (i + 1) % 4, a + 4 + (i + 1) % 4, a + 4 + i) for i in range(4)]
    last = (len(rings) - 1) * 4
    faces.append((last, last + 1, last + 2, last + 3))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(m)
    bm = o.modifiers.new("b", "BEVEL")
    bm.width = bevel
    bm.segments = 3
    for f in me.polygons:
        f.use_smooth = True
    o.modifiers.new("n", "WEIGHTED_NORMAL")
    if parent:
        o.parent = parent
    return o

def ring(x, y, z, w, d):  # horizontal rectangle
    return [(x - w / 2, y - d / 2, z), (x + w / 2, y - d / 2, z), (x + w / 2, y + d / 2, z), (x - w / 2, y + d / 2, z)]

# ---------- computer desk: overhanging top, side panels on runner feet, pull-out keyboard shelf, cubbies ----------
TX0, TX1, TD = -0.68, 0.84, 0.66
TCX = (TX0 + TX1) / 2
TOP_T, BOARD = 0.036, 0.028
SL, SR = TX0 + 0.1, TX1 - 0.1       # side panel centres
IN_L, IN_R = SL + BOARD / 2, SR - BOARD / 2
TRAY_Y, LOW_Y, MID_Y = 0.625, 0.095, 0.38  # top faces of the keyboard shelf, bottom shelf, middle shelf

def board(name, x0, x1, y0, y1, z0, z1, axis="x", bevel=0.003):
    return cube(name, (x1 - x0, y1 - y0, z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), WOOD[axis], bevel)

board("desk_top", TX0, TX1, DESK - TOP_T, DESK, 0.0, TD, bevel=0.005)
nose = cyl("desk_nose", TOP_T / 2, TX1 - TX0, (0, 0, 0), WOOD["z"], verts=40)  # rounded front edge (grain along its length)
nose.location = B(TCX, DESK - TOP_T / 2, TD)
nose.rotation_euler = (0, math.pi / 2, 0)
for x in (SL, SR):
    board("side", x - BOARD / 2, x + BOARD / 2, 0.06, DESK - TOP_T, 0.07, 0.55, "z")
    # runner foot, sticking out in front with a rounded nose
    prof = [(0.03, 0.0), (0.66, 0.0), (0.66, 0.055), (0.645, 0.08), (0.62, 0.09), (0.03, 0.09)]
    n = len(prof)
    verts = [B(x + dx, y, z) for dx in (-0.018, 0.018) for z, y in prof]
    faces = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]]
    faces += [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new("foot")
    me.from_pydata(verts, [], faces)
    me.update()
    me.materials.append(WOOD["y"])
    foot = bpy.data.objects.new("foot", me)
    scene.collection.objects.link(foot)
    bm = foot.modifiers.new("b", "BEVEL")
    bm.width, bm.segments = 0.008, 4

board("kb_shelf", IN_L + 0.012, IN_R - 0.012, TRAY_Y - 0.022, TRAY_Y, 0.2, 0.73)
M["rail"] = mat("rail", hexc(0x9A9A98), 0.3, 1.0)
for x in (IN_L + 0.006, IN_R - 0.006):
    cube("slide", (0.012, 0.022, 0.46), (x, TRAY_Y - 0.01, 0.36), M["rail"], 0.001)
board("low_shelf", IN_L, IN_R, LOW_Y - BOARD, LOW_Y, 0.08, 0.54)
MID_END = IN_L + 0.62
board("mid_shelf", IN_L, MID_END, MID_Y - 0.025, MID_Y, 0.09, 0.53)
for x in (IN_L + 0.24, MID_END - 0.09):
    board("divider", x - 0.012, x + 0.012, LOW_Y, MID_Y - 0.025, 0.1, 0.51, "z")

# ---------- CRT monitor (large, boxy, light grey-cream) ----------
mx, mz = 0.1, 0.36
M["mon"] = mat("mon", hexc(0xD4D1C4), 0.55)
M["mon2"] = mat("mon2", hexc(0xBDB6A0), 0.55)

def mon(name, size, c, m=None, **k):
    return cube(name, size, (mx + c[0], DESK + c[1], mz + c[2]), m or M["mon"], **k)

base = cyl("m_base", 0.15, 0.022, (mx, DESK + 0.011, mz), M["mon2"], verts=64)
base.scale = (1.0, 0.85, 1.0)
mon("m_neck", (0.2, 0.03, 0.16), (0, 0.037, 0), M["mon2"], bevel=0.012)
mon("m_front", (0.46, 0.42, 0.07), (0, 0.27, 0.135), bevel=0.012)
mon("m_mid", (0.40, 0.36, 0.2), (0, 0.27, 0.0), bevel=0.02)
mon("m_back", (0.28, 0.26, 0.2), (0, 0.27, -0.2), bevel=0.025)
mon("m_inset", (0.385, 0.30, 0.006), (0, 0.295, 0.1705), M["dark"], bevel=0.008)
mon("m_slot", (0.27, 0.013, 0.004), (0, 0.075, 0.172), M["mon2"], bevel=0.003)
mon("m_logo", (0.03, 0.006, 0.003), (0.0, 0.075, 0.1745), M["dark"], bevel=0.001)
cyl("m_led", 0.003, 0.004, (mx + 0.19, DESK + 0.075, mz + 0.172), mat("led", (0, 0, 0), emit=(0.2, 1, 0.3), strength=6), "Y", 16)

import numpy as np
import os
SHOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "desktop.png")
bpy.data.images.load(SHOT).name = "screenimg"

bpy.ops.mesh.primitive_grid_add(x_subdivisions=24, y_subdivisions=18, size=1)
scr = bpy.context.active_object
scr.name = "screen"
scr.scale = (0.37, 0.285, 1)
bpy.ops.object.transform_apply(scale=True)
scr.rotation_euler = (math.pi / 2, 0, 0)
bpy.ops.object.transform_apply(rotation=True)
scr.location = B(mx, DESK + 0.295, mz + 0.1735)
scr.data.update()
bpy.ops.object.shade_smooth()
screen_m = bpy.data.materials.new("screen")
screen_m.use_nodes = True
nt = screen_m.node_tree
for n_ in list(nt.nodes):
    nt.nodes.remove(n_)
out = nt.nodes.new("ShaderNodeOutputMaterial")
em = nt.nodes.new("ShaderNodeEmission")
em.inputs["Strength"].default_value = 1.1
ti = nt.nodes.new("ShaderNodeTexImage")
ti.image = bpy.data.images["screenimg"]
uv = nt.nodes.new("ShaderNodeTexCoord")
nt.links.new(uv.outputs["UV"], ti.inputs["Vector"])
nt.links.new(ti.outputs["Color"], em.inputs["Color"])
nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
scr.data.materials.append(screen_m)

# ---------- speakers: tapered light-grey towers, mesh grille, shark-fin foot ----------
M["spk"] = mat("spk", hexc(0xC6C7C6), 0.45)
M["spk2"] = mat("spk2", hexc(0xB4B6B8), 0.5)
M["grille"] = mat("grille", hexc(0x9A9DA3), 0.7)
M["hole"] = mat("hole", hexc(0x55585E), 0.8)

def prism(name, outline, depth, origin, ry, m, bevel=0.006):
    """Extrude a front-view outline [(x, height)] toward the camera; origin is (x, y, z) authoring."""
    n = len(outline)
    verts = [(x, depth / 2, h) for x, h in outline] + [(x, -depth / 2, h) for x, h in outline]
    faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    faces += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    o.location = B(*origin)
    o.rotation_euler = (0, 0, ry)
    me.materials.append(m)
    bm = o.modifiers.new("b", "BEVEL")
    bm.width = bevel
    bm.segments = 3
    return o

SPK_Z = 0.32
for side, sx, ry in ((-1, mx - 0.36, 0.14), (1, mx + 0.36, -0.14)):
    def at(dx, h, dz):
        return (sx + dx * math.cos(ry) + dz * math.sin(ry), DESK + h, SPK_Z - dx * math.sin(ry) + dz * math.cos(ry))
    prism("spk_body", [(-0.047, 0.008), (0.047, 0.008), (0.042, 0.215), (-0.042, 0.215)], 0.055, (sx, DESK, SPK_Z), ry, M["spk"], 0.007)
    prism("spk_face", [(-0.039, 0.02), (0.039, 0.02), (0.035, 0.207), (-0.035, 0.207)], 0.004, at(0, 0, 0.029), ry, M["spk2"], 0.0015)
    prism("spk_logo", [(-0.012, 0.19), (0.012, 0.19), (0.012, 0.197), (-0.012, 0.197)], 0.003, at(0, 0, 0.032), ry, M["grille"], 0.0012)
    disc = cyl("grille", 0.029, 0.003, at(0, 0.142, 0.0315), M["grille"], "Y", 48)
    disc.rotation_euler = (math.pi / 2, 0, ry)
    for gi in range(-5, 6):
        for gj in range(-5, 6):
            dx, dh = gi * 0.005, gj * 0.005
            if dx * dx + dh * dh < 0.026 ** 2:
                h = cyl("hole", 0.0016, 0.0012, at(dx, 0.142 + dh, 0.0334), M["hole"], "Y", 8)
                h.rotation_euler = (math.pi / 2, 0, ry)
    fin = [(-0.025, 0.0), (0.025, 0.0), (0.022, 0.045), (0.014, 0.072), (0.005, 0.084), (-0.005, 0.084), (-0.014, 0.072), (-0.022, 0.045)]
    prism("spk_fin", fin, 0.02, at(0, 0, 0.043), ry, M["spk"], 0.006)
    prism("spk_foot", [(-0.03, 0.0), (0.03, 0.0), (0.028, 0.012), (-0.028, 0.012)], 0.05, at(0, 0, 0.035), ry, M["spk"], 0.004)
    if side == 1:  # volume + power knobs on the right speaker
        for kh in (0.036, 0.058):
            k = cyl("knob", 0.007, 0.008, at(0, kh, 0.056), M["grille"], "Y", 24)
            k.rotation_euler = (math.pi / 2, 0, ry)
        cyl("spk_led", 0.002, 0.003, at(0, 0.074, 0.054), bpy.data.materials["led"], "Y", 8)

# ---------- keyboard: on the desk in front of the monitor ----------
U = 0.0195
KB_ORIGIN = (mx - 0.06, TRAY_Y, 0.62)
kb_root = bpy.data.objects.new("kb_root", None)
scene.collection.objects.link(kb_root)
kb_root.location = B(*KB_ORIGIN)
bpy.context.view_layer.update()
M["kcase"] = mat("kcase", hexc(0xD9D6CA), 0.5)
M["key"] = mat("key", hexc(0xCFCCBF), 0.45)
M["kmod"] = mat("kmod", hexc(0xA3A196), 0.45)

def kcube(name, size, local, m, bevel=0.002):
    o = cube(name, size, (KB_ORIGIN[0] + local[0], KB_ORIGIN[1] + local[1], KB_ORIGIN[2] + local[2]), m, bevel)
    o.parent = kb_root
    o.matrix_parent_inverse = kb_root.matrix_world.inverted()
    return o

kcube("kb_case", (0.50, 0.02, 0.19), (0, 0.01, 0.0), M["kcase"], 0.006)
for i in range(3):
    kcube("kb_ind", (0.016, 0.002, 0.007), (0.15 + i * 0.024, 0.021, -0.078), M["kmod"], 0.0005)

def row_keys(y, spec, x0=0.0):
    x = x0
    for kind, w in spec:
        if kind != "gap":
            yield x, y, w, kind
        x += w
rows = []
rows += list(row_keys(0, [("mod", 1), ("gap", 1)] + [("k", 1)] * 4 + [("gap", .5)] + [("k", 1)] * 4 + [("gap", .5)] + [("k", 1)] * 4))
rows += list(row_keys(1.5, [("k", 1)] * 13 + [("mod", 2)]))
rows += list(row_keys(2.5, [("mod", 1.5)] + [("k", 1)] * 12 + [("mod", 1.5)]))
rows += list(row_keys(3.5, [("mod", 1.75)] + [("k", 1)] * 11 + [("mod", 2.25)]))
rows += list(row_keys(4.5, [("mod", 2.25)] + [("k", 1)] * 10 + [("mod", 2.75)]))
rows += list(row_keys(5.5, [("mod", 1.25)] * 3 + [("k", 6.25)] + [("mod", 1.25)] * 4))
for i in range(3):
    rows += [(15.5 + i, 0, 1, "k"), (15.5 + i, 1.5, 1, "k"), (15.5 + i, 2.5, 1, "k")]
rows += [(16.5, 4.5, 1, "k"), (15.5, 5.5, 1, "k"), (16.5, 5.5, 1, "k"), (17.5, 5.5, 1, "k")]
for r in range(5):
    for c in range(4):
        rows.append((19 + c, 1.5 + r, 1, "k"))
CX, CZ = 11.5 * U, 2.75 * U
for x, y, w, kind in rows:
    kcube("key", (w * U - 0.0025, 0.011, U - 0.0025), ((x + w / 2) * U - CX, 0.025, y * U - CZ + 0.012), M["kmod"] if kind == "mod" else M["key"], 0.0025)
kb_root.rotation_euler = (0.06, 0, 0)

# ---------- mouse ----------
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16)
ms = bpy.context.active_object
ms.name = "mouse"
ms.scale = (0.024, 0.04, 0.014)
ms.location = B(mx + 0.34, TRAY_Y + 0.012, 0.64)
ms.data.materials.append(M["kcase"])
bpy.ops.object.shade_smooth()

# ---------- cables ----------
M["cable"] = mat("cable", hexc(0x1B2230), 0.5)
def cable(pts, r=0.0032):
    cd = bpy.data.curves.new("cable", "CURVE")
    cd.dimensions = "3D"
    cd.bevel_depth = r
    sp = cd.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    o = bpy.data.objects.new("cable", cd)
    scene.collection.objects.link(o)
    cd.materials.append(M["cable"])

tx, tz = IN_R - 0.17, 0.31
cable([B(mx - 0.06, TRAY_Y + 0.008, 0.52), B(mx - 0.1, TRAY_Y + 0.004, 0.24), B(mx - 0.02, 0.45, 0.05), B(tx, 0.34, 0.07)])
cable([B(mx + 0.34, TRAY_Y + 0.006, 0.6), B(mx + 0.33, TRAY_Y + 0.004, 0.3), B(mx + 0.28, 0.48, 0.05), B(tx, 0.29, 0.07)])
cable([B(mx, DESK + 0.2, mz - 0.3), B(mx + 0.05, DESK + 0.012, 0.015), B(mx + 0.1, 0.42, 0.02), B(tx, 0.24, 0.07)])
random.seed(11)
for i in range(4):
    p = [B(tx, LOW_Y + 0.06, 0.07), B(tx + random.uniform(-0.1, 0.1), 0.006, 0.04)]
    for k in range(3):
        p.append(B(tx + random.uniform(-0.6, 0.1), 0.006, random.uniform(0.02, 0.1)))
    cable(p, 0.003)

# ---------- tower PC under the desk (right): front bezel, 4 bays, floppy, power, side vents ----------
M["tower"] = mat("tower", hexc(0xE3DCC3), 0.5)
M["tpanel"] = mat("tpanel", hexc(0xD8D1B8), 0.45)
M["seam"] = mat("seam", hexc(0x8F8975), 0.7)
YAW, TH = 0.1, 0.45

def tpart(name, size, c, m, bevel=0.002):
    ox, oy, oz = c
    return cube(name, size, (tx + ox * math.cos(YAW) + oz * math.sin(YAW), LOW_Y + oy, tz - ox * math.sin(YAW) + oz * math.cos(YAW)), m, bevel, rot=(0, 0, YAW))

def fy(f):  # height of a point a fraction f down from the top of the front face
    return TH + 0.008 - f * TH

def plate(name, f0, f1, w, z, m, x=0.0, d=0.006, bevel=0.0015):
    tpart(name, (w, (f1 - f0) * TH, d), (x, (fy(f0) + fy(f1)) / 2, z), m, bevel)

tpart("tower_case", (0.196, TH, 0.44), (0, TH / 2 + 0.008, -0.012), M["tower"], 0.006)
tpart("tower_bezel", (0.208, TH + 0.004, 0.028), (0, TH / 2 + 0.008, 0.22), M["tower"], 0.008)
for fx in (-0.075, 0.075):
    for fz in (-0.18, 0.18):
        tpart("tower_foot", (0.03, 0.008, 0.04), (fx, 0.004, fz), M["seam"])
F = 0.2345  # front surface of the bezel
# CD drive
plate("cd_gap", 0.025, 0.135, 0.176, F, M["seam"])
plate("cd_face", 0.03, 0.13, 0.17, F + 0.002, M["tpanel"])
plate("cd_tray", 0.047, 0.050, 0.15, F + 0.0052, M["seam"], d=0.001, bevel=0)
plate("cd_eject", 0.092, 0.11, 0.026, F + 0.0058, M["tower"], x=0.058)
plate("cd_led", 0.098, 0.104, 0.005, F + 0.0058, M["seam"], x=0.03, bevel=0)
# blank bays
for f0, f1 in ((0.14, 0.255), (0.26, 0.375), (0.40, 0.51)):
    plate("bay_gap", f0, f1, 0.176, F, M["seam"])
    plate("bay_face", f0 + 0.004, f1 - 0.004, 0.172, F + 0.002, M["tpanel"])
plate("bay_lip", 0.40, 0.418, 0.172, F + 0.006, M["tower"], d=0.008, bevel=0.003)
# floppy
plate("fl_gap", 0.55, 0.69, 0.128, F, M["seam"])
plate("fl_face", 0.555, 0.685, 0.122, F + 0.002, M["tpanel"])
plate("fl_slot", 0.605, 0.622, 0.098, F + 0.0052, M["dark"], d=0.001, bevel=0)
plate("fl_line", 0.638, 0.642, 0.098, F + 0.0052, M["seam"], d=0.001, bevel=0)
plate("fl_eject", 0.652, 0.674, 0.022, F + 0.0058, M["tower"], x=0.036)
plate("fl_led", 0.66, 0.668, 0.008, F + 0.0058, M["dark"], x=-0.036, bevel=0)
# power button
plate("pw_gap", 0.79, 0.905, 0.028, F, M["seam"], bevel=0.004)
plate("pw_btn", 0.80, 0.895, 0.020, F + 0.003, M["tower"], bevel=0.004)
plate("pw_mark", 0.825, 0.865, 0.004, F + 0.0062, M["seam"], d=0.001, bevel=0)
# left side: panel seam and two banks of vent slots near the front
tpart("side_seam", (0.001, TH - 0.02, 0.003), (-0.0985, TH / 2 + 0.008, 0.19), M["seam"], 0)
for f0 in (0.55, 0.74):
    for i in range(6):
        tpart("vent", (0.002, 0.006, 0.075), (-0.0985, fy(f0 + i * 0.026), 0.12), M["seam"], 0)

# ---------- chair: one-piece bent back legs, seat aprons, stretchers, bowed top rail ----------
chair = bpy.data.objects.new("chair", None)
scene.collection.objects.link(chair)
chair.location = B(1.32, 0, 1.45)
chair.rotation_euler = (0, 0, -0.5)
# side profile of the back legs: (height, y) where +y is toward the desk
PROF = [(0.0, -0.225), (0.14, -0.200), (0.30, -0.188), (0.46, -0.188), (0.58, -0.196), (0.70, -0.212), (0.82, -0.232), (0.96, -0.262)]

def back_y(z):
    for (z0, y0), (z1, y1) in zip(PROF, PROF[1:]):
        if z <= z1:
            return y0 + (y1 - y0) * (z - z0) / (z1 - z0)
    return PROF[-1][1]

LX = 0.185
for x in (-LX, LX):
    loft("back_leg", [ring(x, y, z, 0.038, 0.034 if z in (0.0, 0.96) else 0.044) for z, y in PROF], WOOD["z"], 0.007, chair)
    loft("front_leg", [ring(x, 0.175, 0.0, 0.03, 0.03), ring(x, 0.175, 0.30, 0.04, 0.04), ring(x, 0.175, 0.432, 0.042, 0.042)], WOOD["z"], 0.005, chair)

def box_local(name, x0, x1, y0, y1, z0, z1, m, bevel=0.003):
    cx_, cy_ = (x0 + x1) / 2, (y0 + y1) / 2
    return loft(name, [ring(cx_, cy_, z0, x1 - x0, y1 - y0), ring(cx_, cy_, z1, x1 - x0, y1 - y0)], m, bevel, chair)

box_local("seat", -0.22, 0.22, -0.205, 0.225, 0.430, 0.462, WOOD["x"], 0.011)
box_local("apron_f", -LX, LX, 0.172, 0.190, 0.378, 0.430, WOOD["x"])
box_local("apron_r", -LX, LX, -0.197, -0.179, 0.378, 0.430, WOOD["x"])
for x in (-LX, LX):
    box_local("apron_s", x - 0.009, x + 0.009, -0.18, 0.165, 0.378, 0.430, WOOD["y"])
    box_local("stretch_s", x - 0.009, x + 0.009, -0.18, 0.165, 0.150, 0.180, WOOD["y"])
box_local("stretch_f", -LX, LX, 0.166, 0.184, 0.240, 0.270, WOOD["x"])
box_local("stretch_b", -LX, LX, -0.200, -0.182, 0.150, 0.180, WOOD["x"])

BOW = 0.022
def bow(x):  # how far the rails curve back at x
    return -BOW * (1 - (x / LX) ** 2)

def rail(name, z0, z1, t):
    rings = []
    for i in range(13):
        x = -LX + 2 * LX * i / 12
        rings.append([(x, back_y(z0) + bow(x) - t / 2, z0), (x, back_y(z0) + bow(x) + t / 2, z0),
                      (x, back_y(z1) + bow(x) + t / 2, z1), (x, back_y(z1) + bow(x) - t / 2, z1)])
    loft(name, rings, WOOD["x"], 0.004, chair)

rail("rail_top", 0.845, 0.935, 0.022)
rail("rail_mid", 0.585, 0.635, 0.020)
for x in (-0.09, 0.0, 0.09):
    loft("slat", [ring(x, back_y(z) + bow(x), z, 0.042, 0.012) for z in (0.630, 0.70, 0.78, 0.850)], WOOD["z"], 0.0025, chair)
for x in (-LX, LX):  # pegs through the legs at the rail joints
    for z in (0.61, 0.89):
        d = cyl("chair_peg", 0.006, 0.004, (0, 0, 0), M["peg"], verts=20)
        d.location = (x, back_y(z) - 0.0235, z)
        d.rotation_euler = (math.pi / 2, 0, 0)
        d.parent = chair

# ---------- lamp ----------
# green-glass banker's lamp. Local axes: x along the shade, y away from the camera, z up.
lx, lz = -0.49, 0.19
LAMP_ON = os.environ.get("LAMP", "on") == "on"
TILT = float(os.environ.get("TILT", "0"))  # degrees, positive lifts the front of the shade
M["brass"] = mat("brass", hexc(0xC9A24C), 0.26, 1.0)

lamp_root = bpy.data.objects.new("lamp_root", None)
scene.collection.objects.link(lamp_root)
lamp_root.location = B(lx, DESK, lz)
lamp_root.rotation_euler = (0, 0, 0.42)
lamp_root.scale = (1.1, 1.1, 1.1)
AXIS = 0.375  # height of the shade's tilt axis
head = bpy.data.objects.new("lamp_head", None)
scene.collection.objects.link(head)
head.parent = lamp_root
head.location = (0, 0, AXIS)
head.rotation_euler = (-math.radians(TILT), 0, 0)

def add_mesh(name, verts, faces, m, parent):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    for f in me.polygons:
        f.use_smooth = True
    me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    o.parent = parent
    return o

def lathe(name, profile, m, n=64):
    verts = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in profile for i in range(n)]
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i)
             for k in range(len(profile) - 1) for i in range(n)]
    faces.append(tuple(range(n))[::-1])
    faces.append(tuple(range((len(profile) - 1) * n, len(profile) * n)))
    o = add_mesh(name, verts, faces, m, lamp_root)
    o.modifiers.new("e", "EDGE_SPLIT").split_angle = math.radians(40)
    return o

def tube(name, pts, radius, m, parent):
    cd = bpy.data.curves.new(name, "CURVE")
    cd.dimensions = "3D"
    cd.bevel_depth = radius
    cd.bevel_resolution = 6
    cd.use_fill_caps = True
    sp = cd.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp_, p_ in zip(sp.bezier_points, pts):
        bp_.co = p_
        bp_.handle_left_type = bp_.handle_right_type = "AUTO"
    cd.materials.append(m)
    o = bpy.data.objects.new(name, cd)
    scene.collection.objects.link(o)
    o.parent = parent
    return o

def ball(name, loc, r, parent, m=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=32, ring_count=16)
    o = bpy.context.active_object
    o.name = name
    o.location = loc
    o.data.materials.append(m or M["brass"])
    bpy.ops.object.shade_smooth()
    o.parent = parent
    return o

# stepped round base
lathe("lamp_base", [(0.098, 0.0), (0.103, 0.005), (0.103, 0.028), (0.097, 0.033), (0.089, 0.034), (0.087, 0.040), (0.083, 0.046),
                    (0.072, 0.050), (0.070, 0.055), (0.060, 0.064), (0.046, 0.071), (0.030, 0.075), (0.026, 0.080)], M["brass"])
# turned baluster
lathe("lamp_turn", [(0.026, 0.078), (0.019, 0.086), (0.022, 0.092), (0.034, 0.100), (0.040, 0.110), (0.036, 0.120), (0.022, 0.128),
                    (0.019, 0.133), (0.029, 0.140), (0.029, 0.146), (0.019, 0.152), (0.012, 0.164), (0.012, 0.170)], M["brass"])
ball("lamp_joint", (0, 0, 0.180), 0.017, lamp_root)
# bent neck, then the arm that reaches round to the shade's left end
tube("lamp_neck", [(0, 0, 0.19), (-0.004, 0.012, 0.24), (-0.018, 0.058, 0.33), (-0.03, 0.078, 0.368)], 0.0072, M["brass"], lamp_root)
tube("lamp_arm", [(-0.03, 0.078, 0.368), (-0.10, 0.074, AXIS), (-0.165, 0.052, AXIS), (-0.176, 0.015, AXIS), (-0.168, 0.0, AXIS), (-0.138, 0.0, AXIS)], 0.0072, M["brass"], lamp_root)
ball("lamp_neck_cap", (-0.03, 0.078, 0.368), 0.012, lamp_root)
for x_, r_ in ((-0.155, 0.014), (-0.142, 0.010), (-0.170, 0.008), (0.146, 0.009)):
    ball("lamp_knob", (x_, 0, AXIS), r_, lamp_root)

def shade_shell(name, scale, m, thickness):
    stations = [(-0.142, 0.62), (-0.139, 0.80), (-0.132, 0.92), (-0.118, 0.985), (-0.09, 1.0), (-0.045, 1.0), (0.0, 1.0),
                (0.045, 1.0), (0.09, 1.0), (0.118, 0.985), (0.132, 0.92), (0.139, 0.80), (0.142, 0.62)]
    n = 40
    verts, faces = [], []
    for x_, k_ in stations:
        for i in range(n + 1):
            t = -0.08 + (math.pi + 0.16) * i / n
            verts.append((x_ * scale, 0.072 * math.cos(t) * k_ * scale, (0.072 * math.sin(t) * k_ - 0.024) * scale))
    w = n + 1
    for a in range(len(stations) - 1):
        faces += [(a * w + i, a * w + i + 1, (a + 1) * w + i + 1, (a + 1) * w + i) for i in range(n)]
    faces.append(tuple(range(w)))
    faces.append(tuple(range((len(stations) - 1) * w, len(stations) * w))[::-1])
    o = add_mesh(name, verts, faces, m, head)
    so = o.modifiers.new("s", "SOLIDIFY")
    so.thickness = thickness
    so.offset = 0
    return o

# green cased glass: glossy, glowing from inside when lit (brightest along the crown)
glass = mat("green_glass", (0.004, 0.16, 0.012), 0.08)
gp = glass.node_tree.nodes["Principled BSDF"]
gp.inputs["Coat Weight"].default_value = 0.8
gp.inputs["Coat Roughness"].default_value = 0.05
if LAMP_ON:
    nt_ = glass.node_tree
    tc_ = nt_.nodes.new("ShaderNodeTexCoord")
    ln = nt_.nodes.new("ShaderNodeVectorMath")
    ln.operation = "MULTIPLY"
    ln.inputs[1].default_value = (7.0, 9.0, 0.0)
    nt_.links.new(tc_.outputs["Object"], ln.inputs[0])
    le = nt_.nodes.new("ShaderNodeVectorMath")
    le.operation = "LENGTH"
    nt_.links.new(ln.outputs["Vector"], le.inputs[0])
    rp_ = nt_.nodes.new("ShaderNodeValToRGB")
    rp_.color_ramp.elements[0].color = (0.45, 0.9, 0.02, 1)
    rp_.color_ramp.elements[1].color = (0.0, 0.16, 0.008, 1)
    nt_.links.new(le.outputs["Value"], rp_.inputs["Fac"])
    nt_.links.new(rp_.outputs["Color"], gp.inputs["Emission Color"])
    gp.inputs["Emission Strength"].default_value = 0.9
shade_shell("lamp_shade", 1.0, glass, 0.004)
opal = mat("opal", (0.8, 0.8, 0.75), 0.4, emit=(1.0, 0.8, 0.5), strength=2.5 if LAMP_ON else 0.0)
shade_shell("lamp_liner", 0.94, opal, 0.0015)
for x_ in (-0.141, 0.141):  # brass bosses where the shade turns
    ball("lamp_boss", (x_, 0, 0), 0.011, head)

down = bpy.data.lights.new("lamp_down", "AREA")  # points out of the shade's open side
down.shape = "RECTANGLE"
down.size, down.size_y = 0.22, 0.07
down.energy = 11 if LAMP_ON else 0
down.color = (1.0, 0.68, 0.36)
do = bpy.data.objects.new("lamp_down", down)
do.location = (0, 0, -0.022)
do.parent = head
scene.collection.objects.link(do)
spill = bpy.data.lights.new("lamp_spill", "POINT")  # what leaks round the rim onto the wall
spill.energy = 2.5 if LAMP_ON else 0
spill.color = (1.0, 0.7, 0.4)
spill.shadow_soft_size = 0.08
so_ = bpy.data.objects.new("lamp_spill", spill)
so_.location = (0.0, -0.09, 0.30)
so_.parent = lamp_root
scene.collection.objects.link(so_)

# pull chain socket under the front of the shade; the chain itself is drawn live by the website
CHAIN_LOCAL = Vector((0.072, -0.052, -0.03))
fer = cyl("ferrule", 0.007, 0.016, (0, 0, 0), M["brass"], verts=16)
fer.location = CHAIN_LOCAL
fer.parent = head

# ---------- white wired earphones ----------
M["ear"] = mat("earphone_white", hexc(0xF4F4F2), 0.25)
M["earmesh"] = mat("earphone_mesh", hexc(0x8A8A8A), 0.5, 0.6)

def wire(pts, r=0.0022):
    return tube("earwire", [B(*p_) for p_ in pts], r, M["ear"], None)

ey = DESK + 0.004
split = (-0.33, ey, 0.5)
for bx_, bz_, turn in ((-0.37, 0.53, 0.5), (-0.33, 0.6, -0.3)):
    bud = ball("earbud", B(bx_, DESK + 0.012, bz_), 0.014, None, M["ear"])
    bud.scale = (1.0, 1.15, 0.8)
    ball("earbud_mesh", B(bx_ - 0.006, DESK + 0.017, bz_ + 0.004), 0.007, None, M["earmesh"])
    tip = (bx_ + 0.038 * math.cos(turn), DESK + 0.006, bz_ - 0.038 * math.sin(turn))
    wire([(bx_, DESK + 0.009, bz_), tip], 0.0048)  # stem
    wire([tip, ((tip[0] + split[0]) / 2, ey, bz_ - 0.02), split])
wire([split, (split[0] + 0.012, ey, split[2])], 0.005)  # splitter
wire([(split[0] + 0.012, ey, 0.5), (-0.27, ey, 0.56), (-0.21, ey, 0.5), (-0.27, ey, 0.43), (-0.34, ey, 0.46),
      (-0.29, ey, 0.53), (-0.18, ey, 0.45), (-0.21, ey + 0.01, 0.34)])
wire([(-0.21, ey + 0.01, 0.34), (-0.218, ey + 0.015, 0.32)], 0.0045)  # jack plug into the speaker

# ---------- bed: carved wooden frame, headboard against the back wall, left of the desk ----------
def fabric(name, color):
    m = mat(name, color, 0.92)
    nt_ = m.node_tree
    pb_ = nt_.nodes["Principled BSDF"]
    pb_.inputs["Sheen Weight"].default_value = 0.35
    tc_ = nt_.nodes.new("ShaderNodeTexCoord")
    wv = nt_.nodes.new("ShaderNodeTexWave")
    wv.inputs["Scale"].default_value = 28
    wv.inputs["Distortion"].default_value = 0.6
    nz_ = nt_.nodes.new("ShaderNodeTexNoise")
    nz_.inputs["Scale"].default_value = 9
    nz_.inputs["Detail"].default_value = 4
    b1 = nt_.nodes.new("ShaderNodeBump")
    b1.inputs["Strength"].default_value = 0.18
    b1.inputs["Distance"].default_value = 0.004
    b2 = nt_.nodes.new("ShaderNodeBump")
    b2.inputs["Strength"].default_value = 0.6
    b2.inputs["Distance"].default_value = 0.025
    nt_.links.new(tc_.outputs["Object"], wv.inputs["Vector"])
    nt_.links.new(tc_.outputs["Object"], nz_.inputs["Vector"])
    nt_.links.new(wv.outputs["Fac"], b1.inputs["Height"])
    nt_.links.new(nz_.outputs["Fac"], b2.inputs["Height"])
    nt_.links.new(b1.outputs["Normal"], b2.inputs["Normal"])
    nt_.links.new(b2.outputs["Normal"], pb_.inputs["Normal"])
    return m

M["linen"] = fabric("linen", hexc(0xCDBFA3))
M["pillow"] = fabric("pillowcase", hexc(0xDDD2BA))
M["carve"] = mat("carve", hexc(0x3F2313), 0.42)

BX, BW = -1.46, 1.28                 # centre and width
BZ0, BZ1 = 0.075, 1.92              # headboard, footboard
XL, XR = BX - BW / 2, BX + BW / 2

def head_h(u):  # tall centre arch with small raised shoulders
    return 0.96 + 0.21 * math.exp(-(u / 0.45) ** 2) + 0.045 * math.exp(-((abs(u) - 0.82) / 0.14) ** 2)

def foot_h(u):  # gentle double wave
    return 0.565 + 0.05 * math.cos(u * math.pi * 1.5) * (1 - 0.35 * abs(u))

def panel(z, t, bottom, h, name):
    n = 40
    xs = [XL + BW * i / n for i in range(n + 1)]
    top = [(x, h((x - BX) / (BW / 2))) for x in xs]
    outline = [(XL, bottom), (XR, bottom)] + top[::-1]
    k = len(outline)
    verts = [B(x, y, z + dz) for dz in (-t / 2, t / 2) for x, y in outline]
    faces = [tuple(range(k)), tuple(range(k, 2 * k))[::-1]]
    faces += [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)]
    o = add_mesh(name, verts, faces, WOOD["x"], None)
    for f in o.data.polygons:
        f.use_smooth = False
    bm = o.modifiers.new("b", "BEVEL")
    bm.width, bm.segments = 0.008, 3
    face = z + t / 2  # the side we can see
    tube(name + "_crown", [B(x, y, z) for x, y in top[::2]], 0.024, M["carve"], None)
    tube(name + "_line", [B(BX + (x - BX) * 0.86, y - 0.075, face) for x, y in top[::4]], 0.007, M["carve"], None)

panel(BZ0, 0.05, 0.22, head_h, "headboard")
panel(BZ1, 0.05, 0.17, foot_h, "footboard")

def flower(cx_, cy_, z, r, plane="xy"):
    def pt(a, b):
        return B(cx_ + a, cy_ + b, z) if plane == "xy" else B(z, cy_ + b, cx_ + a)
    for k_ in range(5):
        a = math.pi / 2 + k_ * 2 * math.pi / 5
        loop = [(0, 0), (r * 0.7 * math.cos(a - 0.45), r * 0.7 * math.sin(a - 0.45)), (r * math.cos(a), r * math.sin(a)),
                (r * 0.7 * math.cos(a + 0.45), r * 0.7 * math.sin(a + 0.45)), (0, 0)]
        tube("petal", [pt(*q) for q in loop], 0.0055, M["carve"], None)
        tube("stamen", [pt(0, 0), pt(r * 0.45 * math.cos(a + 0.62), r * 0.45 * math.sin(a + 0.62))], 0.0035, M["carve"], None)

for dx in (-0.36, 0.0, 0.36):
    flower(BX + dx, 0.37, BZ1 + 0.027, 0.13)

# corner posts with curved (cabriole) feet
for x in (XL, XR):
    for z, h_ in ((BZ0, head_h(1) + 0.03), (BZ1, foot_h(1) + 0.05)):
        out_x, out_z = (1 if x > BX else -1), (1 if z > 1 else -1)
        rings = []
        for y_, off, w_ in ((0.0, 0.035, 0.05), (0.03, 0.028, 0.045), (0.09, 0.005, 0.045), (0.17, 0.022, 0.085), (0.24, 0.0, 0.08), (h_, 0.0, 0.08)):
            c = B(x + out_x * off, y_, z + out_z * off)
            rings.append(ring(c.x, c.y, c.z, w_, w_))
        loft("bed_post", rings, WOOD["z"], 0.01)
        cube("post_cap", (0.095, 0.028, 0.095), (x, h_ + 0.012, z), M["carve"], 0.012)
        for yy in (0.44, 0.30):
            if yy < h_ - 0.05:
                flower(x, yy, z + 0.043, 0.03)

# wavy side rails
for x in (XL, XR):
    n = 30
    zs = [BZ0 + (BZ1 - BZ0) * i / n for i in range(n + 1)]
    top = [0.37 + 0.022 * math.cos((i / n) * math.pi * 4) for i in range(n + 1)]
    rings = [[B(x - 0.022, 0.19, z), B(x + 0.022, 0.19, z), B(x + 0.022, y, z), B(x - 0.022, y, z)] for z, y in zip(zs, top)]
    loft("rail", rings, WOOD["y"], 0.006)
    tube("rail_crown", [B(x, y, z) for z, y in zip(zs[::2], top[::2])], 0.016, M["carve"], None)
for dz in (0.45, 0.95, 1.45):
    flower(dz, 0.28, XR + 0.024, 0.065, "zy")

# mattress, then a wrinkled cover draped over it
cube("mattress", (BW - 0.06, 0.2, BZ1 - BZ0 - 0.08), (BX, 0.39, (BZ0 + BZ1) / 2), M["linen"], 0.05)
NU, NV = 60, 80
random.seed(5)
verts, faces = [], []
half, drop = (BW - 0.04) / 2, 0.13
for j in range(NV + 1):
    z = BZ0 + 0.05 + (BZ1 - BZ0 - 0.1) * j / NV
    for i in range(NU + 1):
        u = -1 + 2 * i / NU
        edge = max(0.0, (abs(u) - 0.86) / 0.14)
        x = BX + half * (u if abs(u) <= 0.86 else math.copysign(0.86 + 0.14 * math.sin(edge * math.pi / 2), u))
        wr = 0.006 * math.sin(9 * u + 5 * z) * math.sin(13 * z - 3 * u) + 0.004 * math.sin(23 * u * z + 2)
        y = 0.505 + 0.018 * (1 - u * u) - drop * (1 - math.cos(edge * math.pi / 2)) + wr
        verts.append(B(x, y, z))
for j in range(NV):
    for i in range(NU):
        a = j * (NU + 1) + i
        faces.append((a, a + NU + 1, a + NU + 2, a + 1))
cover = add_mesh("duvet", verts, faces, M["linen"], None)
so = cover.modifiers.new("s", "SOLIDIFY")
so.thickness = 0.012
for u in (-0.86, 0.86):  # piping along the top edges
    tube("piping", [B(BX + half * u, 0.512, BZ0 + 0.08 + (BZ1 - BZ0 - 0.16) * j / 10) for j in range(11)], 0.006, M["pillow"], None)

def pillow(name, loc, w, d, t, lean, yaw):
    n = 24
    verts, faces = [], []
    for side in (1, -1):
        for j in range(n + 1):
            v = -1 + 2 * j / n
            for i in range(n + 1):
                u = -1 + 2 * i / n
                puff = max(0.0, (1 - u ** 4) * (1 - v ** 4)) ** 0.45
                crease = 1 + 0.07 * math.sin(7 * u + 3 * v) * math.sin(5 * v)
                verts.append((u * w / 2 * (1 - 0.07 * (1 - u * u) * 0 - 0.06 * v * v * 0 - 0.05 * (1 - v * v) * 0),
                              v * d / 2 * (1 - 0.07 * (1 - u * u)), side * t / 2 * puff * crease))
    w_ = n + 1
    for s_ in range(2):
        base = s_ * w_ * w_
        for j in range(n):
            for i in range(n):
                a = base + j * w_ + i
                q = (a, a + 1, a + w_ + 1, a + w_)
                faces.append(q if s_ == 0 else q[::-1])
    o = add_mesh(name, verts, faces, M["pillow"], None)
    o.location = B(*loc)
    o.rotation_euler = (lean, 0, yaw)  # positive lean lifts the far edge, resting on the headboard
    return o

pillow("pillow_back_l", (BX - 0.3, 0.70, 0.22), 0.57, 0.38, 0.15, 1.15, 0.04)
pillow("pillow_back_r", (BX + 0.3, 0.70, 0.22), 0.57, 0.38, 0.15, 1.15, -0.05)
pillow("pillow_front_l", (BX - 0.27, 0.645, 0.42), 0.52, 0.32, 0.16, 0.75, -0.07)
pillow("pillow_front_r", (BX + 0.29, 0.645, 0.42), 0.52, 0.32, 0.16, 0.75, 0.09)

bedfill = bpy.data.lights.new("bed_fill", "AREA")  # soft bounce so the bed does not sink into shadow
bedfill.size = 1.2
bedfill.energy = 2.5
bedfill.color = (1.0, 0.76, 0.55)
bf = bpy.data.objects.new("bed_fill", bedfill)
bf.location = B(-1.0, 2.2, 2.4)
bf.rotation_euler = (B(BX, 0.4, 0.9) - bf.location).to_track_quat("-Z", "Y").to_euler()
scene.collection.objects.link(bf)

# ---------- UPS in the middle cubby under the small shelf ----------
ux, uz, UW, UH, UD = IN_L + 0.42, 0.34, 0.17, 0.2, 0.34
def upart(name, x0, x1, y0, y1, z0, z1, m, bevel=0.0015):
    return cube(name, (x1 - x0, y1 - y0, z1 - z0), (ux + (x0 + x1) / 2, LOW_Y + (y0 + y1) / 2, uz + (z0 + z1) / 2), m, bevel)

front = UD / 2
upart("ups_case", -UW / 2, UW / 2, 0.008, UH, -UD / 2, UD / 2 - 0.022, M["tower"], 0.006)
upart("ups_bezel", -UW / 2 - 0.006, UW / 2 + 0.006, 0.006, UH + 0.004, front - 0.028, front, M["tower"], 0.008)
for fx in (-0.06, 0.06):
    upart("ups_foot", fx - 0.016, fx + 0.016, 0.0, 0.008, -0.12, -0.09, M["seam"])
    upart("ups_foot", fx - 0.016, fx + 0.016, 0.0, 0.008, 0.09, 0.12, M["seam"])
# raised panels set in dark gaps, like the drive bays
upart("ups_gap1", -0.072, 0.072, 0.122, 0.188, front - 0.004, front + 0.002, M["seam"])
upart("ups_panel1", -0.069, 0.069, 0.125, 0.185, front - 0.004, front + 0.005, M["tpanel"])
upart("ups_gap2", -0.072, 0.072, 0.028, 0.112, front - 0.004, front + 0.002, M["seam"])
upart("ups_panel2", -0.069, 0.069, 0.031, 0.109, front - 0.004, front + 0.004, M["tpanel"])
for i in range(6):  # vent slots
    upart("ups_vent", -0.052, 0.052, 0.043 + i * 0.01, 0.047 + i * 0.01, front + 0.003, front + 0.0048, M["seam"], 0)
upart("ups_pwr_gap", 0.028, 0.056, 0.136, 0.174, front + 0.003, front + 0.0062, M["seam"], 0.003)
upart("ups_pwr", 0.032, 0.052, 0.140, 0.170, front + 0.004, front + 0.009, M["tower"], 0.003)
upart("ups_label", -0.058, -0.008, 0.165, 0.172, front + 0.004, front + 0.0058, M["seam"], 0)
for i in range(2):
    ball("ups_led", B(ux - 0.05 + i * 0.022, LOW_Y + 0.143, uz + front + 0.006), 0.0038, None, bpy.data.materials["led"])

# ---------- cable mess behind the desk ----------
M["wire_blk"] = mat("wire_blk", hexc(0x161616), 0.45)
M["wire_gry"] = mat("wire_gry", hexc(0x6E6E6C), 0.45)
M["wire_crm"] = mat("wire_crm", hexc(0xC9C2AA), 0.5)
M["wire_blu"] = mat("wire_blu", hexc(0x23406E), 0.45)
random.seed(21)

def messy(pts, color, r):
    tube("mess", [B(*p_) for p_ in pts], r, M[color], None)

def jit(x, y, z, a=0.07):
    return (x + random.uniform(-a, a), max(0.006, y + random.uniform(-a, a)), min(0.072, max(0.012, z + random.uniform(-0.02, 0.02))))

ends = [(tx, 0.34, 0.07), (tx - 0.05, 0.22, 0.07), (ux, 0.24, 0.07), (ux + 0.05, 0.17, 0.07), (tx + 0.04, 0.16, 0.07)]
for i in range(16):
    a = (random.uniform(IN_L + 0.05, IN_R - 0.05), random.uniform(0.6, 0.72), 0.02)
    b = random.choice(ends)
    low = random.uniform(0.04, 0.4)
    messy([a, jit((a[0] * 2 + b[0]) / 3, (low + a[1]) / 2, 0.04), jit((a[0] + b[0]) / 2, low, 0.04),
           jit((a[0] + 2 * b[0]) / 3, low * 1.2, 0.04), b],
          random.choice(("wire_blk", "wire_blk", "wire_blk", "wire_gry", "wire_crm", "wire_blu")), random.uniform(0.0035, 0.0058))
for cx_, cy_, rad, turns in ((-0.02, 0.2, 0.07, 3), (0.22, 0.34, 0.055, 2), (0.34, 0.06, 0.09, 3)):  # bundled spare length
    pts = [(cx_ + rad * random.uniform(0.7, 1.2) * math.cos(k * math.pi / 3), max(0.008, cy_ + rad * random.uniform(0.6, 1.1) * math.sin(k * math.pi / 3)),
            0.02 + 0.045 * random.random()) for k in range(6 * turns + 1)]
    messy(pts + [(tx, 0.2, 0.07)], "wire_blk", 0.0042)
for i in range(6):  # strays pooling on the floor, some spilling out past the desk
    pts = [(random.choice((ux, tx)), 0.14, 0.07), (random.uniform(-0.4, 0.5), 0.008, 0.04)]
    pts += [(random.uniform(-0.65, 0.95), 0.006, random.uniform(0.015, 0.07)) for _ in range(4)]
    messy(pts, random.choice(("wire_blk", "wire_gry", "wire_blk")), 0.0045)

# ---------- desk props: Rubik's cube, Diet Coke, figure ----------
def group(name, loc, yaw=0.0, scale=1.0):
    o = bpy.data.objects.new(name, None)
    scene.collection.objects.link(o)
    o.location = B(*loc)
    o.rotation_euler = (0, 0, yaw)
    o.scale = (scale,) * 3
    return o

def turned(name, profile, m, parent, n=64, flute=0.0):
    verts = []
    for r, z in profile:
        for i in range(n):
            a = 2 * math.pi * i / n
            k = 1 - flute * max(0, math.cos(12 * a)) if (0.012 < z < 0.07) else 1
            verts.append((r * k * math.cos(a), r * k * math.sin(a), z))
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i)
             for k in range(len(profile) - 1) for i in range(n)]
    faces.append(tuple(range(n))[::-1])
    faces.append(tuple(range((len(profile) - 1) * n, len(profile) * n)))
    return add_mesh(name, verts, faces, m, parent)

# -- cube, with the top layer mid-turn
rub = group("rubik", (0.33, DESK, 0.57), yaw=0.55, scale=1.15)
rtop = group("rubik_top", (0, 0, 0), yaw=0.5)
bpy.context.view_layer.update()
rtop.parent = rub
rtop.location = (0, 0, 0)
core = mat("rubik_black", (0.006, 0.006, 0.006), 0.3)
cols = [mat(f"rk{i}", hexc(c), 0.25) for i, c in enumerate((0xD92B2B, 0x2BC24A, 0x2F57D9, 0xF5F531, 0xE8E8E8, 0xE8661F))]
random.seed(9)
S = 0.0192

def local_box(size, loc, m, parent, bevel):
    o = cube("rk", (1, 1, 1), (0, 0, 0), m, 0)
    o.dimensions = size
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.location = loc
    o.parent = parent
    bm = o.modifiers.new("b", "BEVEL")
    bm.width, bm.segments = bevel, 3

for i in (-1, 0, 1):
    for j in (-1, 0, 1):
        for k in (-1, 0, 1):
            par = rtop if k == 1 else rub
            c = Vector((i * S, j * S, (k + 1.5) * S))
            local_box((S - 0.0004,) * 3, c, core, par, 0.0018)
            for axis, val in ((0, i), (1, j), (2, k)):
                if val:
                    size = [S - 0.0036] * 3
                    size[axis] = 0.0012
                    off = Vector((0, 0, 0))
                    off[axis] = val * S / 2
                    local_box(tuple(size), c + off, random.choice(cols), par, 0.0005)

# -- Diet Coke: turned to the silhouette of the owner's photo. Glass and cola are real materials, so the room
# lights them; only the label and cap take their print from the photo
def coke_bottle(x, z, height):
    img = bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "props", "coke.png"))
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)  # row 0 is the bottom
    solid = px[..., 3] > 0.5
    pale = (px[:, w // 5: 4 * w // 5, :3].min(-1) > 0.6).mean(1) > 0.3  # rows of the white label
    runs = np.split(np.nonzero(pale[: int(h * 0.75)])[0], np.nonzero(np.diff(np.nonzero(pale[: int(h * 0.75)])[0]) > 8)[0] + 1)
    band = max(runs, key=len)
    lab0, lab1 = band[0] / h, (band[-1] + 1) / h
    s_ = height / h
    vs = sorted(set([r_ / h for r_ in range(0, h, 4)] + [(h - 1) / h, lab0, lab1]))
    rows = []  # (v, radius, centre column)
    for v_ in vs:
        cols = np.nonzero(solid[min(int(v_ * h), h - 1)])[0]
        if len(cols):
            rows.append((v_, (cols[-1] - cols[0] + 1) / 2 * s_, (cols[0] + cols[-1] + 1) / 2))
    n = 96
    verts = []
    for v_, r, _ in rows:
        ribbed = 0.035 if (0.07 < v_ < lab0 - 0.03 or lab1 + 0.03 < v_ < 0.68) else 0.0  # moulded flutes
        for i in range(n):
            a = 2 * math.pi * i / n
            k = r * (1 - ribbed * max(0.0, math.cos(12 * a)))
            verts.append((k * math.cos(a), k * math.sin(a), v_ * height))
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(rows) - 1) for i in range(n)]
    faces += [tuple(range(n))[::-1], tuple(range((len(rows) - 1) * n, len(rows) * n))]

    def glassy(name, color, trans, rough=0.04):
        m = mat(name, color, rough)
        pb_ = m.node_tree.nodes["Principled BSDF"]
        pb_.inputs["Transmission Weight"].default_value = trans
        pb_.inputs["IOR"].default_value = 1.45
        return m

    def printed(name, rough, metal):
        m = mat(name, (0, 0, 0), rough, metal)
        nt_ = m.node_tree
        tx_ = nt_.nodes.new("ShaderNodeTexImage")
        tx_.image, tx_.extension = img, "EXTEND"
        mix = nt_.nodes.new("ShaderNodeVectorMath")
        mix.operation = "MULTIPLY"
        mix.inputs[1].default_value = (0.62, 0.55, 0.46)  # aged paper under the warm room light
        nt_.links.new(tx_.outputs["Color"], mix.inputs[0])
        nt_.links.new(mix.outputs[0], nt_.nodes["Principled BSDF"].inputs["Base Color"])
        return m

    mats = [glassy("cola", (0.16, 0.022, 0.003), 0.45), glassy("coke_green", (0.12, 0.45, 0.24), 0.85),
            glassy("coke_clear", (0.72, 0.86, 0.78), 0.95), printed("coke_label", 0.5, 0.0), printed("coke_cap", 0.35, 0.5)]
    o = add_mesh("coke", verts, faces, mats[0], None)
    for m in mats[1:]:
        o.data.materials.append(m)
    for f in o.data.polygons:
        v_ = sum(o.data.vertices[i].co.z for i in f.vertices) / len(f.vertices) / height
        f.material_index = 1 if v_ < 0.035 else 3 if lab0 < v_ < lab1 else 4 if v_ > 0.955 else 2 if v_ > 0.855 else 0
    uv = o.data.uv_layers.new()
    for loop in o.data.loops:
        v = o.data.vertices[loop.vertex_index].co
        vv, _, mid = rows[loop.vertex_index // n]
        uv.data[loop.index].uv = ((mid + 0.96 * v.x / s_) / w, vv)  # 0.96 keeps clear of the transparent fringe
    o.location = B(x, DESK, z)
    o.rotation_euler = (0, 0, math.atan2(0.27 - x, 3.4 - z))  # label to the camera

coke_bottle(0.565, 0.27, 0.27)

# ---------- mug ----------
cyl("mug", 0.04, 0.09, (-0.62, DESK + 0.045, 0.34), M["mug"], verts=32, r2=0.035)
bpy.ops.mesh.primitive_torus_add(major_radius=0.022, minor_radius=0.006)
h = bpy.context.active_object
h.location = B(-0.575, DESK + 0.045, 0.34)
h.rotation_euler = (math.pi / 2, 0, 0)
h.data.materials.append(M["mug"])

# ---------- heavy-duty pedestal fan, right of the desk, head turned to whoever sits at it ----------
M["fan_green"] = mat("fan_green", hexc(0x3E8A45), 0.3)
M["fan_box"] = mat("fan_box", hexc(0xA8A066), 0.4)
M["fan_plate"] = mat("fan_plate", hexc(0xE4D6A8), 0.45)
M["chrome"] = mat("chrome", (0.75, 0.76, 0.76), 0.18, 1.0)
M["cage"] = mat("cage", (0.82, 0.83, 0.82), 0.25, 0.85)
M["blade"] = mat("fan_blade", hexc(0x6F8A72), 0.35, 0.6)
M["fan_red"] = mat("fan_red", hexc(0x8C1F1F), 0.4)
M["badge"] = mat("fan_badge", hexc(0xE9EBEA), 0.25, 0.3)

FX, FZ, HY, FR = 1.12, 0.55, 1.17, 0.23  # stand position, head height, cage radius
fan = group("fan", (FX, 0, FZ))
turned("fan_base", [(0.19, 0.0), (0.198, 0.012), (0.19, 0.035), (0.165, 0.042), (0.15, 0.055), (0.07, 0.075), (0.035, 0.095), (0.03, 0.12)], M["fan_green"], fan)
turned("fan_post", [(0.022, 0.1), (0.022, 0.715)], M["fan_green"], fan, n=32)
turned("fan_collar", [(0.027, 0.4), (0.027, 0.43)], M["chrome"], fan, n=32)
turned("fan_neck", [(0.015, 0.82), (0.015, 1.12)], M["chrome"], fan, n=32)

# switch box: tapered, wider at the top, with four piano keys
box = group("fan_box_g", (FX, 0.71, FZ), yaw=-0.25, scale=0.58)

def taper(name, wb, wt, h, y0, d, m, parent, z=0.0):
    pts = [(-wb / 2, y0), (wb / 2, y0), (wt / 2, y0 + h), (-wt / 2, y0 + h)]
    verts = [(x, -(z + dz), y) for dz in (-d / 2, d / 2) for x, y in pts]
    faces = [(0, 1, 2, 3), (7, 6, 5, 4)] + [(i, 4 + i, 4 + (i + 1) % 4, (i + 1) % 4) for i in range(4)]
    o = add_mesh(name, verts, faces, m, parent)
    for f in o.data.polygons:
        f.use_smooth = False
    bm = o.modifiers.new("b", "BEVEL")
    bm.width, bm.segments = 0.008, 3
    return o

taper("switch_box", 0.11, 0.17, 0.2, 0.0, 0.08, M["fan_box"], box)
taper("switch_plate", 0.085, 0.14, 0.17, 0.015, 0.006, M["fan_plate"], box, z=0.04)
KEYS = [(0.0, 0.035 + i * 0.038) for i in range(4)]  # bottom to top: 0 (off), 1, 2, 3
KW, KH = 0.092, 0.033
for i, (kx, ky) in enumerate(KEYS):
    k = cube("fan_key", (KW, KH, 0.014), (0, 0, 0), M["upsface"] if "upsface" in M else M["seam"], 0.004)
    k.parent, k.location = box, (kx, -0.047, ky)
    cu = bpy.data.curves.new("kt", "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y, cu.offset = str(i), 0.03, "CENTER", "CENTER", 0.0005
    t = bpy.data.objects.new("key_label", cu)
    scene.collection.objects.link(t)
    t.parent, t.location, t.rotation_euler = box, (kx, -0.0548, ky), (math.pi / 2, 0, 0)
    cu.materials.append(M["badge"])

# coiled mains lead with its plug
# the lead runs from the coil to a wall socket under the window
SX, SY = 1.5, 0.45
M["socket"] = mat("socket", hexc(0xE6DFC8), 0.35)
cube("socket_plate", (0.12, 0.12, 0.014), (SX, SY, 0.007), M["socket"], 0.008)
cube("socket_switch", (0.022, 0.034, 0.008), (SX + 0.032, SY + 0.025, 0.017), M["socket"], 0.004)
cube("fan_plug", (0.042, 0.042, 0.038), (SX - 0.012, SY - 0.008, 0.033), M["wire_blk"], 0.01)
bpy.context.view_layer.update()
lead_top = [box.matrix_world @ Vector(p_) for p_ in ((0.07, 0.0, 0.06), (0.1, -0.01, -0.02))]
tube("fan_lead", lead_top + [B(1.24, 0.46, 0.5), B(1.3, 0.26, 0.42), B(1.39, 0.19, 0.28), B(1.46, 0.25, 0.14),
                         B(SX - 0.012, SY - 0.07, 0.065), B(SX - 0.012, SY - 0.025, 0.036)], 0.0045, M["wire_blk"], None)

# head: motor, cage and rotor. Local -y is the way it blows.
fhead = group("fan_head", (FX, HY, FZ), yaw=-0.9)
tube("yoke", [(0, 0.075, -0.05), (0, 0.06, -0.02), (0, 0.04, 0.0)], 0.024, M["fan_green"], fhead)

def along_y(o):  # turned() builds along z; lay it along the blowing axis
    o.rotation_euler = (math.pi / 2, 0, 0)
    return o

along_y(turned("motor", [(0.03, -0.14), (0.062, -0.125), (0.068, -0.06), (0.05, -0.025), (0.018, -0.015)], M["fan_green"], fhead, n=48))

def circle(r, y, wire_r=0.0022, m=M["cage"]):
    tube("ring", [(r * math.cos(k * math.pi / 32), y, r * math.sin(k * math.pi / 32)) for k in range(65)], wire_r, m, fhead)

def depth(r, front):  # how far the cage bulges at radius r
    d = 0.062 * math.sqrt(max(0.0, 1 - (r / (FR * 1.04)) ** 4))
    return (-d if front else d * 0.85) - 0.012

for front in (True, False):
    for r in (0.085, 0.115, 0.145, 0.175, 0.205, 0.224):
        circle(r, depth(r, front), 0.0018)
    for k in range(44):
        a = 2 * math.pi * k / 44
        tube("spoke", [(r * math.cos(a), depth(r, front), r * math.sin(a)) for r in (0.07, 0.11, 0.15, 0.19, 0.215, FR)], 0.0015, M["cage"], fhead)
circle(FR, -0.012, 0.0055, M["chrome"])
for a in (math.pi / 2, math.pi * 7 / 6, math.pi * 11 / 6):  # green struts behind
    tube("strut", [(0.04 * math.cos(a), 0.06, 0.04 * math.sin(a)), (0.15 * math.cos(a), 0.05, 0.15 * math.sin(a)), (FR * math.cos(a), -0.012, FR * math.sin(a))], 0.006, M["fan_green"], fhead)

badge_y = depth(0.07, True) - 0.006
along_y(turned("badge", [(0.078, -badge_y - 0.004), (0.076, -badge_y + 0.002)], M["badge"], fhead))
circle(0.079, badge_y, 0.0035, M["chrome"])
for body, size, z in (("ALMONARD", 0.021, -0.012), ("◎", 0.03, 0.028)):
    cu = bpy.data.curves.new(body, "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y, cu.offset = body, size, "CENTER", "CENTER", size * 0.02
    cu.materials.append(M["fan_red"])
    t = bpy.data.objects.new(body, cu)
    scene.collection.objects.link(t)
    t.parent, t.location, t.rotation_euler = fhead, (0, badge_y - 0.004, z), (math.pi / 2, 0, 0)

rotor = group("fan_rotor", (0, 0, 0))
bpy.context.view_layer.update()
rotor.parent, rotor.location = fhead, (0, 0, 0)
turned_hub = along_y(turned("hub", [(0.03, -0.01), (0.045, 0.004), (0.04, 0.03), (0.012, 0.04)], M["blade"], rotor, n=32))
for b in range(3):
    n_r, n_w = 10, 8
    verts, faces = [], []
    for i in range(n_r + 1):
        t = i / n_r
        r = 0.035 + 0.165 * t
        width = 0.35 + 0.95 * math.sin(math.pi * min(1.0, t * 0.78 + 0.05)) ** 0.8 * (1 - 0.5 * max(0, t - 0.85) / 0.15)
        for j in range(n_w + 1):
            s_ = j / n_w - 0.5
            a = 2 * math.pi * b / 3 + s_ * width + 0.25 * t
            verts.append((r * math.cos(a), -0.014 + s_ * 0.036, r * math.sin(a)))
    for i in range(n_r):
        for j in range(n_w):
            v0 = i * (n_w + 1) + j
            faces.append((v0, v0 + n_w + 1, v0 + n_w + 2, v0 + 1))
    o = add_mesh("fan_blade", verts, faces, M["blade"], rotor)
    so = o.modifiers.new("s", "SOLIDIFY")
    so.thickness = 0.002

# ---------- pedal bin between the desk and the fan, tucked against the wall ----------
M["bin"] = mat("bin_plastic", hexc(0x8E9C9A), 0.35)
M["bin_dark"] = mat("bin_dark", hexc(0x3A4040), 0.45)
pbin = group("pedal_bin", (0.99, 0, 0.15))
turned("bin_body", [(0.088, 0.004), (0.095, 0.02), (0.112, 0.3), (0.112, 0.31)], M["bin"], pbin, n=48)
turned("bin_foot", [(0.092, 0.0), (0.097, 0.022)], M["bin_dark"], pbin, n=48)
turned("bin_rim", [(0.118, 0.305), (0.118, 0.322)], M["bin_dark"], pbin, n=48)
turned("bin_lid", [(0.116, 0.322), (0.108, 0.338), (0.075, 0.353), (0.03, 0.36), (0.002, 0.361)], M["bin"], pbin, n=48)
cube("bin_pedal", (0.075, 0.018, 0.055), (0.99, 0.02, 0.265), M["bin_dark"], 0.006)
tube("pedal_arm", [B(0.99, 0.022, 0.24), B(0.99, 0.028, 0.22)], 0.008, M["bin_dark"], None)

# ---------- a few books, a couple of files and some crumpled paper ----------
M["pages"] = mat("pages", hexc(0xCFC3A5), 0.8)
M["paper"] = mat("paper", hexc(0xC9C2AE), 0.85)

def slab(name, x, y, z, w, h, d, yaw, m, parts=()):
    g = group(name, (x, y, z), yaw=yaw)
    def part(size, loc, mm, bevel):
        o = cube(name, (size[0], size[1], size[2]), (0, 0, 0), mm, bevel)
        o.parent, o.location = g, loc
    return g, part

def book(x, y, z, w, h, d, yaw, color):
    _, part = slab("book", x, y, z, w, h, d, yaw, None)
    cover = mat("cover", hexc(color), 0.55)
    part((w, 0.005, d), (0, 0, 0.0025), cover, 0.0015)
    part((w - 0.008, h - 0.01, d - 0.01), (0.002, 0.003, h / 2), M["pages"], 0.001)
    part((w, 0.005, d), (0, 0, h - 0.0025), cover, 0.0015)
    part((0.008, h, d), (-w / 2 + 0.004, 0, h / 2), cover, 0.003)  # spine
    return y + h

top = book(-0.1, MID_Y, 0.38, 0.19, 0.038, 0.14, 0.18, 0x6E2B28)
top = book(-0.095, top, 0.38, 0.175, 0.03, 0.13, -0.08, 0x2F4A5C)
book(-0.103, top, 0.385, 0.16, 0.024, 0.12, 0.3, 0x8A6A2F)

fy_ = MID_Y
for color, yaw, dx in ((0xB08A4F, -0.12, 0.0), (0x4C6B52, 0.07, 0.006), (0xB08A4F, -0.02, -0.004)):
    _, part = slab("file", -0.39 + dx, fy_, 0.37, 0.17, 0.012, 0.22, yaw, None)
    fm = mat("folder", hexc(color), 0.65)
    part((0.165, 0.003, 0.215), (0, 0, 0.0015), fm, 0.001)
    part((0.158, 0.005, 0.208), (0.004, 0.004, 0.0055), M["paper"], 0.0005)  # sheets peeping out
    part((0.165, 0.003, 0.215), (0, 0, 0.0095), fm, 0.001)
    part((0.05, 0.003, 0.02), (0.04, 0.115, 0.0095), fm, 0.001)  # tab
    fy_ += 0.012

random.seed(31)
for px_, py_, pz_, r in ((0.17, DESK, 0.6, 0.024), (-0.37, DESK, 0.34, 0.021),
                         (0.93, 0.008, 0.52, 0.036), (0.86, 0.0, 0.8, 0.032), (-0.74, 0.0, 0.92, 0.034)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1)
    o = bpy.context.active_object
    o.name = "crumpled"
    for v in o.data.vertices:
        v.co *= r * random.uniform(0.68, 1.18)
    o.location = B(px_, py_ + r * 0.82, pz_)
    o.data.materials.append(M["paper"])  # left flat-shaded so the creases show

# ---------- cardboard cartons ----------
M["carton"] = mat("carton", hexc(0x9A7245), 0.85)
M["tape"] = mat("tape", hexc(0xB89A6A), 0.35)

def carton(x, y, z, w, h, d, yaw, open_=False):
    g = group("carton", (x, y, z), yaw=yaw)

    def part(size, loc, m, tilt=(0, 0, 0)):
        o = cube("carton_part", (size[0], size[2], size[1]), (0, 0, 0), m, 0.003)
        o.parent, o.location, o.rotation_euler = g, loc, tilt

    if open_:  # four walls, a floor and flaps folded outwards
        part((w, d, 0.006), (0, 0, 0.003), M["carton"])
        for sx in (-1, 1):
            part((0.007, d, h), (sx * w / 2, 0, h / 2), M["carton"])
            part((w * 0.42, d, 0.005), (sx * (w / 2 + w * 0.17), 0, h + w * 0.1), M["carton"], (0, -sx * 0.5, 0))
        for sy in (-1, 1):
            part((w, 0.007, h), (0, sy * d / 2, h / 2), M["carton"])
            part((w, d * 0.42, 0.005), (0, sy * (d / 2 + d * 0.13), h + d * 0.15), M["carton"], (sy * 0.8, 0, 0))
    else:
        part((w, d, h), (0, 0, h / 2), M["carton"])
        part((w * 0.14, d + 0.004, 0.003), (0, 0, h + 0.001), M["tape"])
        part((w * 0.14, 0.003, h * 0.3), (0, -d / 2 - 0.001, h * 0.85), M["tape"])

carton(0.27, LOW_Y, 0.36, 0.23, 0.15, 0.22, 0.22)           # shoved onto the bottom shelf

# ---------- orangutan plush sitting on the bed (same soft rounded shapes as the reference teddy, plus real fur) ----------
def blob_m(name, loc, size, m, parent):
    o = ball(name, loc, 1.0, parent, m)
    o.scale = size
    return o

def limb_m(p0, p1, r0, r1, m, parent, n=20):
    a, b = Vector(p0), Vector(p1)
    q = (b - a).to_track_quat("Z", "Y")
    verts = [a + q @ Vector((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), 0)) + (b - a) * t
             for t, r in ((0, r0), (1, r1)) for i in range(n)]
    faces = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    return add_mesh("limb", verts, faces, m, parent)

def fur(objs, m, per_m2=130000, length=0.015, keep=lambda p: True):
    """Short tapered strands scattered over the given meshes, in their parent's space."""
    cu = bpy.data.curves.new("fur", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", 0.00075, 0
    cu.materials.append(m)
    bpy.context.view_layer.update()
    for o in objs:
        me = o.data
        me.calc_loop_triangles()
        xf = o.parent.matrix_world.inverted() @ o.matrix_world
        rot = xf.to_3x3().inverted().transposed()
        for tri in me.loop_triangles:
            a, b, c = (xf @ me.vertices[i].co for i in tri.vertices)
            n = (rot @ tri.normal).normalized()
            want = (b - a).cross(c - a).length / 2 * per_m2
            for _ in range(int(want) + (random.random() < want % 1)):
                r1, r2 = math.sqrt(random.random()), random.random()
                p = a * (1 - r1) + b * (r1 * (1 - r2)) + c * (r1 * r2)
                if not keep(p):
                    continue
                d = n + Vector((random.uniform(-0.7, 0.7), random.uniform(-0.7, 0.7), random.uniform(-1.0, 0.3)))
                tip = p + d.normalized() * length * random.uniform(0.6, 1.3)
                sp = cu.splines.new("POLY")
                sp.points.add(1)
                for pt, q, rad in zip(sp.points, (p, tip), (1.0, 0.15)):
                    pt.co, pt.radius = (*q, 1), rad
    o = bpy.data.objects.new("fur", cu)
    scene.collection.objects.link(o)
    o.parent = objs[0].parent

random.seed(41)
M["plush"] = mat("plush", hexc(0x7A3417), 0.95)
M["plush_face"] = mat("plush_face", hexc(0xD9A886), 0.85)
M["plush_hand"] = mat("plush_hand", hexc(0x93604C), 0.85)
M["eye_dark"] = mat("eye_dark", hexc(0x10242C), 0.08)
M["eye_glint"] = mat("eye_glint", (0.9, 0.9, 0.9), 0.1)
monkey = group("orangutan", (-1.08, 0.515, 0.72), yaw=0.3, scale=0.82)
body = [blob_m("torso", (0, 0.01, 0.12), (0.082, 0.07, 0.115), M["plush"], monkey),
        blob_m("belly", (0, -0.028, 0.09), (0.072, 0.062, 0.072), M["plush"], monkey)]
head_ = blob_m("mhead", (0, -0.012, 0.285), (0.08, 0.072, 0.083), M["plush"], monkey)
for sgn in (-1, 1):
    body += [limb_m((sgn * 0.062, 0.0, 0.19), (sgn * 0.12, -0.012, 0.105), 0.035, 0.031, M["plush"], monkey),
             limb_m((sgn * 0.12, -0.012, 0.105), (sgn * 0.14, -0.05, 0.035), 0.031, 0.025, M["plush"], monkey),
             blob_m("elbow", (sgn * 0.12, -0.012, 0.105), (0.032,) * 3, M["plush"], monkey),
             limb_m((sgn * 0.042, -0.02, 0.045), (sgn * 0.085, -0.19, 0.032), 0.042, 0.03, M["plush"], monkey)]
    hand_ = (sgn * 0.146, -0.064, 0.016)
    blob_m("hand", hand_, (0.022, 0.028, 0.015), M["plush_hand"], monkey)
    for k in range(4):
        x_ = hand_[0] + (k - 1.5) * 0.0105
        limb_m((x_, hand_[1] - 0.018, 0.014), (x_ + sgn * 0.008, hand_[1] - 0.056, 0.008), 0.0062, 0.0055, M["plush_hand"], monkey, n=10)
    foot = (sgn * 0.092, -0.212, 0.026)
    blob_m("foot", foot, (0.027, 0.036, 0.018), M["plush_hand"], monkey)
    for k in range(4):
        x_ = foot[0] + (k - 1.5) * 0.0125
        limb_m((x_, foot[1] - 0.022, 0.024), (x_ + sgn * 0.012, foot[1] - 0.066, 0.02), 0.0072, 0.0062, M["plush_hand"], monkey, n=10)
    blob_m("thumb", (foot[0] - sgn * 0.028, foot[1] - 0.012, 0.022), (0.009, 0.02, 0.008), M["plush_hand"], monkey)
    # face: ringed eyes and little ears
    blob_m("eye_ring", (sgn * 0.027, -0.077, 0.306), (0.025, 0.011, 0.026), M["plush_face"], monkey)
    blob_m("eye", (sgn * 0.027, -0.087, 0.306), (0.0135, 0.006, 0.0145), M["eye_dark"], monkey)
    blob_m("glint", (sgn * 0.027 - 0.004, -0.0932, 0.311), (0.0032, 0.0015, 0.0032), M["eye_glint"], monkey)
    blob_m("ear", (sgn * 0.083, -0.008, 0.288), (0.014, 0.008, 0.022), M["plush_face"], monkey)
blob_m("muzzle", (0, -0.072, 0.253), (0.048, 0.03, 0.032), M["plush_face"], monkey)
blob_m("nose", (0, -0.1, 0.268), (0.019, 0.009, 0.009), M["plush_face"], monkey)
for sgn in (-1, 1):
    blob_m("nostril", (sgn * 0.0065, -0.1085, 0.269), (0.0032, 0.0016, 0.0022), M["eye_dark"], monkey)
tube("msmile", [(x_, -0.1025 + 8 * x_ * x_, 0.243 + 6 * x_ * x_) for x_ in (-0.032, -0.016, 0, 0.016, 0.032)], 0.0014, M["eye_dark"], monkey)
fur(body, M["plush"])
fur([head_], M["plush"], length=0.014, keep=lambda p: not (p.y < -0.05 and p.z < 0.34 and abs(p.x) < 0.058))

# ---------- a tipped-over packet of fries ----------
M["fry_red"] = mat("fry_red", hexc(0xC8141A), 0.45)
M["arches"] = mat("arches", hexc(0xFFB81C), 0.4)
M["fry"] = mat("fry", hexc(0xE8B04A), 0.6)
M["fry_dark"] = mat("fry_dark", hexc(0xC98A2E), 0.6)

def fry(a, b, parent=None, thick=0.0047, m=None):
    """A square-cut stick from a to b (local or Blender world coords) with a slight random bend."""
    a, b = Vector(a), Vector(b)
    q = (b - a).to_track_quat("Z", "Y")
    bend = Vector((random.uniform(-0.004, 0.004), random.uniform(-0.004, 0.004), 0))
    roll = random.uniform(0, 1.5)
    k = 6
    verts = []
    for i in range(k + 1):
        t = i / k
        c = a.lerp(b, t) + q @ (bend * math.sin(math.pi * t))
        r = thick * (0.85 if i in (0, k) else 1) * random.uniform(0.92, 1.08)
        verts += [c + q @ Vector((r * math.cos(roll + j * math.pi / 2), r * math.sin(roll + j * math.pi / 2), 0)) for j in range(4)]
    faces = [(i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j) for i in range(k) for j in range(4)]
    faces += [(3, 2, 1, 0), tuple(range(k * 4, k * 4 + 4))]
    o = add_mesh("fry", verts, faces, m or M[random.choice(("fry", "fry", "fry", "fry_dark"))], parent)
    for f in o.data.polygons:
        f.use_smooth = False
    bm = o.modifiers.new("b", "BEVEL")
    bm.width, bm.segments = 0.0012, 2
    return o

PH = 0.13
pack = group("fries_pack", (0.06, DESK, 0.59), scale=1.22)

def face_pt(u, t, front=True, lift=0.0):  # u across -1..1, t up 0..PH
    w = 0.074 + 0.044 * t / PH
    d = (0.04 + 0.016 * t / PH) * math.sqrt(max(0.0, 1 - u ** 4))
    return Vector((u * w / 2, (-1 if front else 1) * (d / 2 + lift), t))

for front in (True, False):
    nu, nt_h = 24, 12
    verts = []
    for j in range(nt_h + 1):
        for i in range(nu + 1):
            u = -1 + 2 * i / nu
            top = PH * (0.66 + 0.3 * u * u) if front else PH * (0.96 + 0.06 * (1 - u * u))
            verts.append(face_pt(u, top * j / nt_h, front))
    faces = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nt_h) for i in range(nu)]
    o = add_mesh("fry_box", verts, faces, M["fry_red"], pack)
    o.modifiers.new("s", "SOLIDIFY").thickness = 0.0012
rim = [face_pt(-1 + i / 12, 0, True) for i in range(25)] + [face_pt(1 - i / 12, 0, False) for i in range(1, 24)]
add_mesh("fry_box_bottom", rim, [tuple(range(len(rim)))], M["fry_red"], pack)
arch = []  # golden arches: two tall loops meeting low in the middle
for i in range(41):
    x_ = -1 + i / 20
    ax = abs(x_)
    hgt = 1 - abs((ax - 0.5) / 0.5) ** 2.6 if ax >= 0.5 else 0.22 + 0.78 * (1 - abs((ax - 0.5) / 0.5) ** 2.6)
    arch.append(tuple(face_pt(x_ * 0.55, PH * (0.14 + 0.42 * max(hgt, 0.0)), True, 0.0018)))
tube("arches", arch, 0.0032, M["arches"], pack)
random.seed(47)
for i in range(11):  # what is left inside
    x_, y_ = random.uniform(-0.035, 0.035), random.uniform(-0.01, 0.012)
    fry((x_ * 0.6, y_, random.uniform(0.02, 0.05)), (x_ * 1.3, y_ * 1.4, random.uniform(0.115, 0.185)), pack)
# laid on its back, golden M up, mouth towards the wall so the M reads upright; the mouth end rides up on the fries under it
pack.location = B(0.555, DESK, 0.64)
pack.rotation_euler = (-math.pi / 2 + 0.3, 0, 0.22)
bpy.context.view_layer.update()
low = min((o.matrix_world @ v.co).z for o in pack.children if o.name.startswith("fry_box") for v in o.data.vertices)
pack.location.z += DESK - low

def on_top(x, y, z, length, yaw):  # a loose fry lying on a surface at height y
    a = B(x, y + 0.0047, z)
    fry(a, a + Vector((math.cos(yaw), math.sin(yaw), 0)) * length)

for i_, (x_, z_, ln, yw) in enumerate(((0.52, 0.49, 0.085, 0.2), (0.533, 0.47, 0.07, -0.35), (0.525, 0.5, 0.078, 0.05))):
    on_top(x_, DESK + i_ * 0.008, z_, ln, yw)
on_top(0.455, DESK, 0.635, 0.078, 1.15)
on_top(0.66, DESK, 0.645, 0.05, 0.35)

# ---------- polaroids ----------
VIEWS = []  # (object, what the page shows when it is clicked)
random.seed(4)
# five real photos, cropped square; each print is warmed and faded a little so it sits in the golden light
for i, (x, y, rz) in enumerate([(-0.30, 1.67, 0.05), (-0.20, 1.44, -0.06), (-0.08, 1.67, -0.04), (-0.07, 1.43, 0.05), (0.34, 1.44, -0.05)]):
    cube(f"pol{i}", (0.11, 0.13, 0.003), (x, y, 0.012), M["paper"], 0.0008, rot=(0, 0, rz))
    bpy.ops.mesh.primitive_plane_add(size=0.092)
    ph = bpy.context.active_object
    ph.rotation_euler = (math.pi / 2, 0, rz)
    ph.location = B(x - math.sin(rz) * 0.0105, y + math.cos(rz) * 0.0105, 0.0145)  # white border all round, a little deeper at the bottom
    pm = bpy.data.materials.new(f"ph{i}")
    pm.use_nodes = True
    n = pm.node_tree
    tx = n.nodes.new("ShaderNodeTexImage")
    tx.image = bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "props", f"pol_{i}.jpg"))
    tx.interpolation = "Cubic"
    warm = n.nodes.new("ShaderNodeMix")
    warm.data_type, warm.blend_type = "RGBA", "MULTIPLY"
    warm.inputs[0].default_value = 1.0
    warm.inputs[7].default_value = (0.96, 0.9, 0.8, 1)
    n.links.new(tx.outputs["Color"], warm.inputs[6])
    bsdf = n.nodes["Principled BSDF"]
    n.links.new(warm.outputs[2], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.38
    bsdf.inputs["Specular IOR Level"].default_value = 0.25
    ph.data.materials.append(pm)
    VIEWS.append((bpy.data.objects[f"pol{i}"], {"kind": "polaroid", "img": f"pol_{i}"}))
    cube(f"tape{i}", (0.03, 0.012, 0.002), (x, y + 0.062, 0.015), M["tape"], 0.0005, rot=(0, 0, rz))
cube("skirt", (14, 0.09, 0.025), (0, 0.045, 0.0125), mat("skirt", hexc(0x5A4A3A), 0.6), 0.004)
wm = M["wall"]
wn = wm.node_tree
nz = wn.nodes.new("ShaderNodeTexNoise")
nz.inputs["Scale"].default_value = 60
geo = wn.nodes.new("ShaderNodeNewGeometry")
wn.links.new(geo.outputs["Position"], nz.inputs["Vector"])
bp = wn.nodes.new("ShaderNodeBump")
bp.inputs["Strength"].default_value = 0.15
wn.links.new(nz.outputs["Fac"], bp.inputs["Height"])
wn.links.new(bp.outputs["Normal"], wn.nodes["Principled BSDF"].inputs["Normal"])

# faint dust haze so the sunbeam shows
bpy.ops.mesh.primitive_cube_add()
hz = bpy.context.active_object
hz.name = "haze"
hz.dimensions = (6, 6, 2.9)
hz.location = B(0, 1.45, 3.0)
hz.display_type = "WIRE"
hm = bpy.data.materials.new("haze")
hm.use_nodes = True
ht = hm.node_tree
for n_ in list(ht.nodes):
    ht.nodes.remove(n_)
vs = ht.nodes.new("ShaderNodeVolumeScatter")
vs.inputs["Density"].default_value = 0.012
vs.inputs["Anisotropy"].default_value = 0.6
ho = ht.nodes.new("ShaderNodeOutputMaterial")
ht.links.new(vs.outputs["Volume"], ho.inputs["Volume"])
hz.data.materials.append(hm)

# ---------- pegboard with polaroids, vines, fairy lights and medals ----------
M["peg_board"] = mat("peg_board", hexc(0xA9855A), 0.75)
M["peg_hole"] = mat("peg_hole", hexc(0x24170E), 0.8)
PX0, PX1, PY0, PY1 = -0.66, 0.62, 1.29, 1.83
cube("pegboard", (PX1 - PX0, PY1 - PY0, 0.008), ((PX0 + PX1) / 2, (PY0 + PY1) / 2, 0.004), M["peg_board"], 0.002)
for i in range(1, 26):
    for j in range(1, 11):
        cyl("peg_hole", 0.006, 0.002, (PX0 + i * (PX1 - PX0) / 26, PY0 + j * (PY1 - PY0) / 11, 0.0086), M["peg_hole"], "Y", 10)

def cord_(name, pts, r, m):
    return tube(name, [B(*p_) for p_ in pts], r, m, None)

M["vine"] = mat("vine", hexc(0x3E4A22), 0.8)
leaf_mats = [mat("leaf_a", hexc(0x4C7A2E), 0.6), mat("leaf_b", hexc(0x35601F), 0.6), mat("leaf_c", hexc(0x6B8F36), 0.6)]
random.seed(53)

def leaf(pos, size, m):
    a = random.uniform(0, 6.283)
    ax, ay = math.cos(a), math.sin(a)
    shape = [(0, 0), (0.45, 0.42), (1.0, 0.3), (1.45, 0), (1.0, -0.3), (0.45, -0.42)]
    lift = [0, 0.25, 0.15, 0.35, 0.15, 0.25]
    pts = [B(pos[0] + size * (u_ * ax - v_ * ay), pos[1] + size * (u_ * ay + v_ * ax), pos[2] + size * l_)
           for (u_, v_), l_ in zip(shape, lift)]
    add_mesh("leaf", pts, [tuple(range(6))], m, None)

def vine(anchors, leaves):
    path = []
    for (x0_, y0_), (x1_, y1_) in zip(anchors, anchors[1:]):
        for i in range(12):
            t = i / 12
            w_ = math.sin(t * math.pi * 3)
            path.append((x0_ + (x1_ - x0_) * t + 0.014 * w_ + random.uniform(-0.006, 0.006),
                         y0_ + (y1_ - y0_) * t + 0.018 * w_ + random.uniform(-0.006, 0.006), 0.022 + 0.008 * math.cos(t * 9)))
    cord_("vine", path, 0.0036, M["vine"])
    for _ in range(leaves):
        p_ = random.choice(path)
        leaf((p_[0] + random.uniform(-0.02, 0.02), p_[1] + random.uniform(-0.02, 0.02), p_[2] + 0.004), random.uniform(0.018, 0.032), random.choice(leaf_mats))

vine([(PX0, PY0 + 0.02), (PX0 + 0.01, 1.58), (PX0, PY1), (-0.3, PY1 - 0.03), (0.0, PY1 + 0.005), (0.32, PY1 - 0.035), (PX1, PY1), (PX1 - 0.01, 1.58), (PX1 + 0.02, 1.4)], 190)
vine([(PX0 - 0.01, PY0 + 0.03), (-0.45, PY0 - 0.005), (-0.3, PY0 + 0.01)], 26)
vine([(PX1 + 0.02, 1.62), (0.7, 1.5), (0.66, 1.3), (0.71, 1.14)], 36)  # a trailing end

# fairy lights: a fine twisted string that rests on things - loose on the sill, up the curtain,
# over the pegboard pegs, down to the bed and wound round the headboard post
M["bulb"] = mat("fairy_bulb", hexc(0xFFE2A8), 0.3, emit=(1.0, 0.62, 0.24), strength=7)
M["fairy_wire"] = mat("fairy_wire", hexc(0x2F3A20), 0.6)
route = [
    (1.68, 0.968, 0.10), (1.52, 0.968, 0.125), (1.45, 0.968, 0.04), (1.33, 0.968, 0.09), (1.38, 0.968, 0.13), (1.2, 0.968, 0.1), (1.06, 0.968, 0.07), (0.99, 1.02, 0.05), (0.97, 1.32, 0.045), (0.93, 1.58, 0.05), (0.8, 1.68, 0.045),
    (0.62, 1.8, 0.04), (0.5, 1.68, 0.045), (0.37, 1.72, 0.04), (0.26, 1.81, 0.04), (0.1, 1.65, 0.05), (-0.06, 1.7, 0.045),
    (-0.14, 1.8, 0.04), (-0.27, 1.73, 0.05), (-0.33, 1.66, 0.045), (-0.46, 1.78, 0.04), (-0.6, 1.82, 0.04),
    (-0.72, 1.62, 0.05), (-0.7, 1.44, 0.04), (-0.73, 1.28, 0.06), (-0.78, 1.14, 0.07), (-0.81, 1.04, 0.1),
]
for i in range(1, 49):  # three and a bit turns down the post
    a = i * math.pi / 7
    route.append((-0.82 + 0.058 * math.sin(a), 1.03 - i * 0.0085, 0.078 + 0.058 * math.cos(a)))
route += [(-0.86, 0.58, 0.14), (-0.9, 0.54, 0.17)]
pts = [Vector(p_) for p_ in route]
path = []
for i in range(len(pts) - 1):  # Catmull-Rom through the route
    p0, p1, p2, p3 = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, len(pts) - 1)]
    steps = max(3, int((p2 - p1).length / 0.008))
    for k in range(steps):
        t = k / steps
        path.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
random.seed(67)
strands, length, next_bulb, next_glow = ([], []), 0.0, 0.0, 0.1
for i, p_ in enumerate(path):
    ahead = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
    side = ahead.orthogonal().normalized()
    up = ahead.cross(side)
    length += (p_ - path[i - 1]).length if i else 0.0
    twist = length * 95 + 2 * math.sin(length * 11)  # uneven twisting
    off = (side * math.cos(twist) + up * math.sin(twist)) * 0.0045
    strands[0].append(tuple(p_ + off))
    strands[1].append(tuple(p_ - off))
    if length >= next_bulb:
        next_bulb = length + random.uniform(0.04, 0.072)
        d_ = Vector((random.uniform(-1, 1), random.uniform(-1, 0.4), random.uniform(0.2, 1))).normalized()
        b_ = p_ + d_ * 0.01
        o = ball("bulb", B(*b_), 0.0042, None, M["bulb"])
        o.scale = (1, 1, 1.35)
    if length >= next_glow:
        next_glow += 0.3
        glow = bpy.data.lights.new("fairy_glow", "POINT")
        glow.energy, glow.color, glow.shadow_soft_size = 0.13, (1.0, 0.62, 0.26), 0.03
        go = bpy.data.objects.new("fairy_glow", glow)
        go.location = B(p_.x, p_.y - 0.02, p_.z + 0.04)
        scene.collection.objects.link(go)
for s_ in strands:
    cord_("fairy_wire", s_, 0.0013, M["fairy_wire"])
cube("fairy_battery", (0.07, 0.03, 0.045), (1.71, 0.976, 0.095), M["fairy_wire"], 0.006)

# medals looped over one hook, each ribbon sagging and twisting under the weight
M["gold"] = mat("medal_gold", hexc(0xD9A93A), 0.28, 1.0)
M["silver"] = mat("medal_silver", hexc(0xC9CDD2), 0.25, 1.0)
M["bronze"] = mat("medal_bronze", hexc(0xA8683A), 0.32, 1.0)
M["stripe"] = mat("ribbon_stripe", hexc(0xEDE4C8), 0.6)
HX, HY_ = 0.47, 1.335
cord_("hook", [(HX, HY_, 0.008), (HX, HY_ - 0.004, 0.05), (HX, HY_ + 0.02, 0.058)], 0.0045, M["silver"])

def ribbon(top, bottom, z0_, z1_, belly, twist, m, w_=0.0095, dz=0.0):
    n, verts = 20, []
    for i in range(n + 1):
        t = i / n
        x_ = top[0] + (bottom[0] - top[0]) * t ** 1.3 + belly * math.sin(math.pi * t)
        y_ = top[1] + (bottom[1] - top[1]) * t
        z_ = z0_ + (z1_ - z0_) * t + 0.006 * math.sin(t * 5 + belly * 90) + dz
        a = twist * math.sin(math.pi * t)
        verts += [B(x_ - w_ * math.cos(a), y_, z_ - w_ * math.sin(a)), B(x_ + w_ * math.cos(a), y_, z_ + w_ * math.sin(a))]
    add_mesh("ribbon", verts, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n)], m, None)

for k, (metal, dx, drop, rib, yaw_, roll) in enumerate((("bronze", -0.045, 0.2, 0x2F5D9E, 0.55, 0.14), ("silver", 0.052, 0.245, 0xB03030, -0.45, -0.1), ("gold", 0.004, 0.3, 0x2E7A4A, 0.12, 0.05))):
    z_ = 0.028 + k * 0.014
    end = (HX + dx, HY_ - drop)
    rm = mat("ribbon%d" % k, hexc(rib), 0.7)
    knot = (end[0], end[1] + 0.052)
    ribbon((HX - 0.012 + k * 0.006, HY_), knot, 0.045 + k * 0.004, z_, -0.022 + k * 0.004, 0.9 - k * 0.5, rm)
    ribbon((HX + 0.012 - k * 0.004, HY_), knot, 0.048 + k * 0.004, z_, 0.02 - k * 0.006, -0.6 + k * 0.45, rm)
    sm = M["stripe"]  # a woven edge stripe down each strap
    ribbon((HX - 0.012 + k * 0.006, HY_), knot, 0.045 + k * 0.004, z_, -0.022 + k * 0.004, 0.9 - k * 0.5, sm, 0.0022, 0.0006)
    ribbon((HX + 0.012 - k * 0.004, HY_), knot, 0.048 + k * 0.004, z_, 0.02 - k * 0.006, -0.6 + k * 0.45, sm, 0.0022, 0.0006)
    g_ = group("medal", (end[0], end[1], z_), yaw=yaw_)
    g_.rotation_euler = (0, roll, yaw_)  # each one hangs turned and tipped a little differently
    def local(name, pts_, faces_):
        add_mesh(name, pts_, faces_, M[metal], g_)
    turned_ = turned("medal", [(0.001, -0.004), (0.036, -0.004), (0.04, 0.0), (0.036, 0.004), (0.001, 0.004)], M[metal], g_, n=48)
    turned_.rotation_euler = (math.pi / 2, 0, 0)
    tube("medal_rim", [(0.038 * math.cos(a), -0.004, 0.038 * math.sin(a)) for a in (i * math.pi / 16 for i in range(33))], 0.0032, M[metal], g_)
    local("star", [((0.021 if i % 2 == 0 else 0.009) * math.sin(i * math.pi / 5), -0.0062, (0.021 if i % 2 == 0 else 0.009) * math.cos(i * math.pi / 5)) for i in range(10)], [tuple(range(10))])
    tube("medal_inner", [(0.029 * math.cos(a), -0.0058, 0.029 * math.sin(a)) for a in (i * math.pi / 16 for i in range(33))], 0.0013, M[metal], g_)
    for i in range(28):  # beaded edge
        a = i * math.pi * 2 / 28
        ball("medal_bead", (0.0345 * math.cos(a), -0.0052, 0.0345 * math.sin(a)), 0.0014, g_, M[metal])
    ball("medal_boss", (0, -0.0066, 0), 0.0055, g_, M[metal])
    bar = cube("medal_bar", (0.028, 0.006, 0.0045), (0, 0, 0), M[metal], 0.0015)
    bar.parent, bar.location = g_, (0, 0, 0.0555)
    tube("jump_ring", [(0.01 * math.cos(a), 0, 0.047 + 0.01 * math.sin(a)) for a in (i * math.pi / 8 for i in range(17))], 0.0028, M[metal], g_)

# ---------- curtains, and a plant and a little trophy on the sill ----------
M["curtain"] = fabric("curtain", hexc(0xA5541F))

# The curtains are cloth-simulated (blender/curtain_sim.py). The room stills hold them invisible to the camera, so they
# still cast shadow and bounce light; the site draws the cloth on top as sprite frames, which is how it slides shut.
CUR = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "curtain_v1.npz"))
CUR_FACES = [tuple(int(i_) for i_ in f_) for f_ in CUR["faces"]]
ct = M["curtain"].node_tree
tr_ = ct.nodes.new("ShaderNodeBsdfTranslucent")  # a little daylight glows through the cloth when it is drawn
tr_.inputs["Color"].default_value = (0.7, 0.3, 0.1, 1)
mx_ = ct.nodes.new("ShaderNodeMixShader")
mx_.inputs[0].default_value = 0.07 * LK
ct.links.new(ct.nodes["Principled BSDF"].outputs["BSDF"], mx_.inputs[1])
ct.links.new(tr_.outputs["BSDF"], mx_.inputs[2])
ct.links.new(mx_.outputs["Shader"], ct.nodes["Material Output"].inputs["Surface"])
curtain_objs = []
for side_ in "LR":
    c_ = add_mesh("curtain" + side_, [tuple(v_) for v_ in CUR[("close_" if CLOSED else "open_") + side_][-1]], CUR_FACES, M["curtain"], None)
    c_.modifiers.new("s", "SOLIDIFY").thickness = 0.004
    curtain_objs.append(c_)
cord_("curtain_rod", [(wx0 - 0.22, 2.17, 0.19), (wx1 + 0.28, 2.17, 0.19)], 0.012, M["gold"])

terra = mat("terracotta", hexc(0xA9532F), 0.75)
pl = group("plant", (1.66, wy0 + 0.01, 0.04))
turned("pot", [(0.045, 0.0), (0.062, 0.1), (0.072, 0.1), (0.072, 0.13), (0.06, 0.13)], terra, pl, n=40)
turned("soil", [(0.06, 0.12), (0.002, 0.126)], M["peg_hole"], pl, n=40)
random.seed(61)
for i in range(17):
    a = i * 2.4
    reach, rise = random.uniform(0.07, 0.15), random.uniform(0.1, 0.2)
    pts, w_ = [], (0.0, 0.016, 0.024, 0.017, 0.001)
    side = Vector((-math.sin(a), math.cos(a), 0))
    for k, wd in enumerate(w_):
        t = k / 4
        c = Vector((math.cos(a) * reach * t, math.sin(a) * reach * t, 0.12 + rise * math.sin(t * 2.2)))
        pts += [c - side * wd, c + side * wd]
    add_mesh("blade_leaf", pts, [(k * 2, k * 2 + 1, k * 2 + 3, k * 2 + 2) for k in range(4)], leaf_mats[i % 3], pl)
tr = group("trophy", (1.52, wy0 + 0.01, 0.06))
turned("trophy", [(0.032, 0.0), (0.032, 0.018), (0.012, 0.022), (0.007, 0.055), (0.018, 0.07), (0.036, 0.1), (0.04, 0.125), (0.036, 0.125)], M["gold"], tr, n=40)
for sgn in (-1, 1):
    tube("handle", [(sgn * 0.035, 0, 0.115), (sgn * 0.062, 0, 0.11), (sgn * 0.055, 0, 0.085), (sgn * 0.025, 0, 0.08)], 0.004, M["gold"], tr)

# ---------- digital alarm clock, back right of the desk (the site draws the live time on its display) ----------
M["clk_black"] = mat("clock_black", hexc(0x141416), 0.45)
M["clk_silver"] = mat("clock_silver", hexc(0xC7CACC), 0.35, 0.6)
M["clk_glass"] = mat("clock_glass", hexc(0x050905), 0.12)
M["clk_white"] = mat("clock_white", hexc(0xD8D8D8), 0.5)
clock = group("clock", (0.72, DESK, 0.3), yaw=math.atan2(0.27 - 0.72, 3.1))

def cpart(name, w, h, d, x, front, z, m, bevel):
    o = cube(name, (w, h, d), (0, 0, 0), m, bevel)
    o.parent, o.location = clock, (x, -front, z)
    return o

cpart("clk_body", 0.225, 0.125, 0.08, 0, 0.0, 0.064, M["clk_black"], 0.022)
for fx_ in (-0.085, 0.085):
    cpart("clk_foot", 0.03, 0.006, 0.05, fx_, 0.0, 0.002, M["clk_black"], 0.002)
cpart("clk_face", 0.208, 0.078, 0.008, 0, 0.04, 0.084, M["clk_silver"], 0.012)
cpart("clk_display", 0.16, 0.063, 0.004, 0, 0.0445, 0.084, M["clk_glass"], 0.004)
for sgn in (-1, 1):
    for dz in (-0.017, 0.012):
        cpart("clk_label", 0.01, 0.0025, 0.001, sgn * 0.092, 0.0445, 0.084 + dz, M["clk_black"], 0)
for i in range(-10, 11):
    for j in range(3):
        if abs(i) > 4 or j == 2:  # perforated speaker, with a clear patch for the name
            ball("clk_hole", (i * 0.0088, -0.0405, 0.014 + j * 0.009), 0.0024, clock, M["peg_hole"])
cu = bpy.data.curves.new("brand", "FONT")
cu.body, cu.size, cu.align_x, cu.align_y, cu.offset = "ELECTROHOME", 0.0105, "CENTER", "CENTER", 0.00022
cu.materials.append(M["clk_white"])
t_ = bpy.data.objects.new("brand", cu)
scene.collection.objects.link(t_)
t_.parent, t_.location, t_.rotation_euler = clock, (0, -0.0412, 0.018), (math.pi / 2, 0, 0)
ball("clk_knob", (0.096, -0.04, 0.018), 0.0065, clock, M["clk_silver"])
bpy.context.view_layer.update()
tube("clk_cord", [clock.matrix_world @ Vector(p_) for p_ in ((0.09, 0.035, 0.03), (0.13, 0.07, 0.02), (0.13, 0.15, 0.0), (0.11, 0.22, -0.05))], 0.0035, M["clk_black"], None)
CLOCK_FACE = [(sx * 0.074, -0.047, 0.084 + sz * 0.027) for sx, sz in ((-1, 1), (1, 1), (1, -1), (-1, -1))]

# ---------- a pen by the mouse, and a few handwritten sticky notes ----------
pen = group("pen", (mx + 0.44, TRAY_Y + 0.0085, 0.655), yaw=-0.45, scale=1.3)
for prof, m_ in (([(0.0008, -0.078), (0.0045, -0.062)], M["clk_silver"]), ([(0.0058, -0.062), (0.0058, 0.045)], mat("pen_blue", hexc(0x3C7BE0), 0.25, emit=hexc(0x3C7BE0), strength=0.15)),
                 ([(0.0063, 0.045), (0.0063, 0.07), (0.004, 0.074)], M["clk_black"])):
    o = turned("pen_part", prof, m_, pen, n=24)
    o.rotation_euler = (math.pi / 2, 0, 0)  # lies along the shelf, nib towards the sitter
cube("pen_clip", (0.0025, 0.0025, 0.045), (0, 0, 0), M["clk_silver"], 0.0008).parent = pen
bpy.data.objects["pen_clip"].location = (0, 0.045, 0.0068)

HAND = next((f for f in ("/System/Library/Fonts/Supplemental/Bradley Hand Bold.ttf", "/System/Library/Fonts/Noteworthy.ttc") if os.path.exists(f)), None)
ink = mat("ink", hexc(0x14204A), 0.6)

def sticky(x, y, z, color, text, tilt=0.0, size=0.08):
    pm = mat("sticky", hexc(color), 0.8, emit=hexc(color), strength=0.07)
    g_ = group("sticky", (x, y, z))
    g_.rotation_euler = (0, tilt, 0)
    o = cube("note", (size, size, 0.0015), (0, 0, 0), pm, 0.0004)
    o.parent, o.location = g_, (0, 0, 0)
    VIEWS.append((o, {"kind": "note", "text": text, "color": "#%06x" % color}))
    cu = bpy.data.curves.new("note_text", "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y, cu.offset, cu.space_line = text, size * 0.165, "CENTER", "CENTER", size * 0.0022, 0.92
    if HAND:
        cu.font = bpy.data.fonts.load(HAND, check_existing=True)
    cu.materials.append(ink)
    t_ = bpy.data.objects.new("note_text", cu)
    scene.collection.objects.link(t_)
    t_.parent, t_.location, t_.rotation_euler = g_, (0, -0.0012, 0), (math.pi / 2, 0, 0)

sticky(mx - 0.14, DESK + 0.105, mz + 0.176, 0xFF9EC4, "to do:\n- update cv\n- fix that bug\n- push code\n- sleep before\n  2 am :)", -0.07, 0.068)
sticky(-0.38, DESK - 0.028, TD + 0.021, 0xFFE465, "call mum @ 7\nbuy milk, eggs\nlab report due\nfriday!!\ngym 6 pm\nwater the plant", 0.05)
sticky(0.49, 1.41, 0.018, 0x8FD3FF, "note to self:\nkeep going,\nyou are doing\nbetter than\nyou think.\none step at\na time :)", 0.08, 0.1)

# ---------- posters on the wall left of the pegboard (pictures supplied by the owner) ----------
def poster(name, x, y, height, tilt, z, crop_bottom=0.0):
    img = bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "props", name + ".jpg"))
    w_, h_ = img.size
    width = height * w_ / (h_ * (1 - crop_bottom))
    g_ = group(name, (x, y, z))
    g_.rotation_euler = (0, tilt, 0)
    N = 16
    verts, uvs = [], []
    for r_ in range(N + 1):
        for c_ in range(N + 1):
            a, b = c_ / N, r_ / N
            # corners lift off the wall a little and the sheet ripples, so light falls unevenly on it
            curl = -0.011 * (abs(2 * a - 1) ** 3) * (1 - b) ** 2 - 0.0016 * math.sin(a * 7 + b * 3) - 0.001 * math.sin(b * 11 + a * 2)
            verts.append(((a - 0.5) * width, curl, (b - 0.5) * height))
            uvs.append((a, crop_bottom + (1 - crop_bottom) * b))
    faces = [(r_ * (N + 1) + c_, r_ * (N + 1) + c_ + 1, (r_ + 1) * (N + 1) + c_ + 1, (r_ + 1) * (N + 1) + c_) for r_ in range(N) for c_ in range(N)]
    o = add_mesh(name, verts, faces, mat(name, (0, 0, 0), 0.92), g_)
    VIEWS.append((o, {"kind": "poster", "img": name}))
    uv = o.data.uv_layers.new()
    for poly in o.data.polygons:
        poly.use_smooth = True
        for li in poly.loop_indices:
            uv.data[li].uv = uvs[o.data.loops[li].vertex_index]
    nt_ = o.data.materials[0].node_tree
    pb_ = nt_.nodes["Principled BSDF"]
    tx_ = nt_.nodes.new("ShaderNodeTexImage")
    tx_.image, tx_.extension = img, "EXTEND"
    age = nt_.nodes.new("ShaderNodeMix")  # faded ink on slightly yellowed paper
    age.data_type, age.blend_type = "RGBA", "MULTIPLY"
    age.inputs[0].default_value = 1.0
    age.inputs[7].default_value = (0.72, 0.62, 0.5, 1)
    nt_.links.new(tx_.outputs["Color"], age.inputs[6])
    nt_.links.new(age.outputs[2], pb_.inputs["Base Color"])
    pb_.inputs["Specular IOR Level"].default_value = 0.08
    for sx in (-1, 1):
        t_ = cube("poster_tape", (min(0.05, width * 0.34), 0.016, 0.0015), (0, 0, 0), M["tape"], 0.0003)
        t_.parent, t_.location, t_.rotation_euler = g_, (sx * (width / 2 - 0.012), -0.002, height / 2 - 0.01), (0, sx * 0.7, 0)

poster("poster_wanted", -1.02, 1.54, 0.594, 0.025, 0.012, crop_bottom=0.04)  # A2
poster("poster_jojo", -1.40, 1.63, 0.42, -0.05, 0.009)                        # A3
poster("poster_sky", -1.36, 1.27, 0.297, 0.06, 0.01)                          # A4

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "extras.py")).read())

# ---------- white clothes rack with shoes underneath, at the right edge ----------
M["rack"] = mat("rack_white", hexc(0xE6E4DE), 0.3, 0.3)
rack = group("rack", (1.85, 0, 0.45), yaw=0.36)

def rtube(pts, r=0.012, m=None, parent=rack):
    return tube("rack_tube", pts, r, m or M["rack"], parent)

L, TOP, DP = 0.4, 1.42, 0.19
for sx in (-1, 1):
    rtube([(sx * L, 0, 0.09), (sx * L, 0, TOP - 0.06)])
    rtube([(sx * L, -DP, 0.012), (sx * L, -DP * 0.8, 0.07), (sx * L, -DP * 0.35, 0.1), (sx * L, 0, 0.1), (sx * L, DP * 0.35, 0.1), (sx * L, DP * 0.8, 0.07), (sx * L, DP, 0.012)])
rtube([(-L, 0, TOP - 0.06), (-L + 0.015, 0, TOP - 0.015), (-L + 0.06, 0, TOP), (0, 0, TOP), (L - 0.06, 0, TOP), (L - 0.015, 0, TOP - 0.015), (L, 0, TOP - 0.06)])
for dy in (-0.09, 0.09):
    rtube([(-L, dy, 0.1), (0, dy, 0.1), (L, dy, 0.1)], 0.009)

import numpy as np
random.seed(71)

def shirt_mesh(width, length, reach):
    """One connected shirt: front and back panels joined at shoulders and sides, a tube sleeve from each armhole.
    Local frame: x = front/back, y = across the shoulders, z = up, neck at z=0."""
    NU, NV, A = 18, 26, 8  # across, down, armhole rows
    verts, index, faces, pins = [], {}, [], []

    def vid(side, i, j):
        seam = j == 0 or (j > A and i in (0, NU))
        key = (0 if seam else side, i, j)
        if key not in index:
            a = i / NU * 2 - 1
            t = j / NV
            y = a * width * (1 - 0.07 * math.sin(math.pi * min(1, t * 1.3)) + 0.05 * t)
            z = -length * t - 0.065 * abs(a) ** 1.4 * max(0, 1 - t * 4)
            x = 0 if seam else side * 0.011
            if j == 0:
                pins.append(len(verts))
            index[key] = len(verts)
            verts.append((x, y, z))
        return index[key]

    for side in (-1, 1):
        for j in range(NV):
            for i in range(NU):
                q = [vid(side, i, j), vid(side, i + 1, j), vid(side, i + 1, j + 1), vid(side, i, j + 1)]
                faces.append(q if side > 0 else q[::-1])
    for s, col in ((-1, 0), (1, NU)):  # sleeves
        ring = [vid(1, col, j) for j in range(A + 1)] + [vid(-1, col, j) for j in range(A, 0, -1)]
        n = len(ring)
        base = [Vector(verts[v]) for v in ring]
        mid = sum(base, Vector()) / n
        rows = max(4, int(reach / 0.022))
        for r in range(1, rows + 1):
            t = r / rows
            c = mid + Vector((0, s * (0.012 + 0.075 * t), -reach * t))
            rad = 0.032 - 0.012 * t
            new = []
            for k in range(n):
                ang = 2 * math.pi * k / n
                target = c + Vector((rad * 0.6 * math.sin(ang), s * 0.2 * rad * math.cos(ang), rad * math.cos(ang)))
                sway = base[k] + (c - mid)
                new.append(len(verts))
                verts.append(tuple(sway.lerp(target, min(1, t * 2.5))))
            for k in range(n):
                q = [ring[k], ring[(k + 1) % n], new[(k + 1) % n], new[k]]
                faces.append(q if s > 0 else q[::-1])
            ring = new
    return verts, faces, pins


CLOTH_CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "cloth_v1.npz")
cloth_cache = dict(np.load(CLOTH_CACHE)) if os.path.exists(CLOTH_CACHE) else {}

def drape(key, verts, faces, pins, stiff):
    """Let gravity hang the shirt from its pinned shoulder seam; the result is cached so every render matches."""
    if key not in cloth_cache:
        me = bpy.data.meshes.new("sim")
        me.from_pydata(verts, [], faces)
        o = bpy.data.objects.new("sim", me)
        scene.collection.objects.link(o)
        o.vertex_groups.new(name="pin").add(pins, 1.0, "REPLACE")
        md = o.modifiers.new("cloth", "CLOTH")
        cs, cc = md.settings, md.collision_settings
        cs.quality, cs.mass, cs.air_damping = 7, 0.25, 1.5
        cs.tension_stiffness = cs.compression_stiffness = stiff
        cs.shear_stiffness, cs.bending_stiffness = stiff * 0.4, stiff * 0.025
        cs.shrink_min = -0.045  # slightly more fabric than the hanger holds, so it buckles into folds
        cs.vertex_group_mass = "pin"
        cc.use_collision, cc.use_self_collision = False, True
        cc.self_distance_min, cc.collision_quality = 0.003, 3
        md.point_cache.frame_start, md.point_cache.frame_end = 1, 60
        for f in range(1, 61):
            scene.frame_set(f)
        ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
        cloth_cache[key] = np.array([v.co for v in ev.data.vertices], np.float32)
        bpy.data.objects.remove(o)
        scene.frame_set(1)
    return [tuple(float(c) for c in v) for v in cloth_cache[key]]


def garment(x_, idx, color, long_, trim=None):
    m_ = fabric("cloth%x" % color, hexc(color))
    length = random.uniform(0.58, 0.74)
    reach = random.uniform(0.46, 0.54) if long_ else random.uniform(0.17, 0.2)
    top = TOP - 0.055
    yaw_, lean = random.uniform(0.05, 0.3), random.uniform(-0.015, 0.015)
    verts, faces, pins = shirt_mesh(0.168, length, reach)
    hung = drape("g%d" % idx, verts, faces, pins, 4.0 if long_ else 2.0)
    out = [(x_ + x * 0.85 + y * math.sin(yaw_) * min(1, -z / 0.3) + lean * z, y * math.cos(yaw_), top + z) for x, y, z in hung]
    o = add_mesh("garment", out, faces, m_, rack)
    for poly in o.data.polygons:
        poly.use_smooth = True
    if trim:  # (white, dark red): raglan sleeves cut in over the shoulders, dark collar, cuffs and seam stripe
        for c_ in trim:
            o.data.materials.append(fabric("trim%x" % c_, hexc(c_)))
        rows_ = max(4, int(reach / 0.022))
        for k_, poly in enumerate(o.data.polygons):
            if k_ >= 2 * 26 * 18:  # sleeves: white, dark cuff on the last row
                row_ = ((k_ - 2 * 26 * 18) % (rows_ * 16)) // 16
                poly.material_index = 2 if row_ == rows_ - 1 else 1
                continue
            poly.material_index = 0
        # body colours come from the shirt's own coordinates, so the raglan seam and collar are smooth, not stepped
        nt_ = m_.node_tree
        nd_ = nt_.nodes
        sep = nd_.new("ShaderNodeSeparateXYZ")
        nt_.links.new(nd_.new("ShaderNodeTexCoord").outputs["Object"], sep.inputs[0])

        def mth(op, a=None, b=None):
            n_ = nd_.new("ShaderNodeMath")
            n_.operation = op
            for k2_, v_ in enumerate((a, b)):
                if v_ is None:
                    continue
                if isinstance(v_, (int, float)):
                    n_.inputs[k2_].default_value = v_
                else:
                    nt_.links.new(v_, n_.inputs[k2_])
            return n_.outputs[0]

        def ramp(v_, f0, f1, t0, t1):
            n_ = nd_.new("ShaderNodeMapRange")
            n_.clamp = True
            n_.inputs[1].default_value, n_.inputs[2].default_value = f0, f1
            n_.inputs[3].default_value, n_.inputs[4].default_value = t0, t1
            nt_.links.new(v_, n_.inputs[0])
            return n_.outputs[0]

        a2 = mth("DIVIDE", mth("ABSOLUTE", sep.outputs["Y"]), 0.168)
        dn = mth("SUBTRACT", top, sep.outputs["Z"])
        seam = mth("ADD", mth("MULTIPLY", mth("DIVIDE", dn, length * 8 / 26), 0.7), 0.3)
        diff = mth("SUBTRACT", a2, seam)
        white = ramp(diff, -0.012, 0.012, 0.0, 1.0)
        stripe = ramp(mth("ABSOLUTE", diff), 0.024, 0.06, 1.0, 0.0)
        collar = mth("MULTIPLY", ramp(dn, length * 0.04, length * 0.05, 1.0, 0.0), ramp(a2, 0.29, 0.31, 1.0, 0.0))
        dark = mth("MAXIMUM", stripe, collar)
        base_ = nd_["Principled BSDF"].inputs["Base Color"]
        col1 = nd_.new("ShaderNodeMix")
        col1.data_type = "RGBA"
        col1.inputs[6].default_value = base_.default_value
        col1.inputs[7].default_value = (*hexc(trim[0]), 1)
        nt_.links.new(white, col1.inputs[0])
        col2 = nd_.new("ShaderNodeMix")
        col2.data_type = "RGBA"
        col2.inputs[7].default_value = (*hexc(trim[1]), 1)
        nt_.links.new(dark, col2.inputs[0])
        nt_.links.new(col1.outputs[2], col2.inputs[6])
        nt_.links.new(col2.outputs[2], base_)
    sub = o.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 1
    rtube([(x_, y_, top - 0.065 * (abs(y_) / 0.168) ** 1.4 + 0.007) for y_ in (-0.155, -0.11, -0.05, 0, 0.05, 0.11, 0.155)], 0.0045)
    rtube([(x_, 0, top + 0.007), (x_, 0, TOP - 0.008), (x_, -0.012, TOP + 0.018), (x_, -0.028, TOP + 0.004)], 0.003)
    return out, top

slot = -0.33
for idx, (col, long_) in enumerate(((0xB10F1B, False), (0xD8D5CC, False), (0xC9BFA8, True), (0x8E9094, True), (0x4A5230, True), (0x8A6440, True),
                                    (0x3D1C22, False), (0x1C2752, True), (0x35373B, False), (0x0E0E11, True), (0x17171A, False))):
    res_ = garment(slot, idx, col, long_, (0xF4F2EC, 0x7A1020) if idx == 0 else None)
    if idx == 0:
        jersey = (slot, res_)
    slot += random.uniform(0.062, 0.074)
np.savez(CLOTH_CACHE, **cloth_cache)

# Arsenal-style home shirt (red body, white sleeves and collar): crest, sponsor and a number printed on the front panel
jx, (jv, jtop) = jersey
chest = [v for v in jv if abs(v[1]) < 0.03 and -0.26 < v[2] - jtop < -0.1]
fx = min(v[0] for v in chest) - 0.002  # the panel that faces the room
print_m = lambda n, c: mat(n, hexc(c), 0.55)
FONT_B = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

def jprint(text, size, y_, dz, color, ext=0.0006):
    g_ = label_cjk(text, size, (fx, y_, jtop + dz), (math.pi / 2, 0, -math.pi / 2), print_m("jp" + text, color), rack, ext, FONT_B)
    return g_

cream = 0xF3EBD8
jprint("Emirates", 0.046, -0.04, -0.175, cream, 0.0008)  # shifted off the rack pole that hides the shirt's left edge
jprint("FLY BETTER", 0.019, -0.04, -0.23, cream, 0.0007)
# adidas-style three slanted bars on the viewer's left chest (+y), club crest on the right (-y)
for k_ in range(3):
    x0_ = -0.0135 + k_ * 0.0062
    h_ = 0.006 + k_ * 0.0042
    bar_ = flat("jersey_bar", [(x0_, -0.006), (x0_ + 0.0042, -0.006), (x0_ + 0.0042 + 0.006, -0.006 + h_), (x0_ + 0.006, -0.006 + h_)], 0.0014, print_m("bar%d" % k_, cream), rack, 0.0002)
    bar_.location, bar_.rotation_euler = (fx - 0.006, 0.078, jtop - 0.095), (0, 0, -math.pi / 2)
shield = [(0.0, -0.017), (0.013, -0.011), (0.013, 0.007), (0.0, 0.016), (-0.013, 0.007), (-0.013, -0.011)]
inner = [(x * 0.78, z * 0.78) for x, z in shield]
for pts_, col_, d_ in ((shield, cream, 0.0016), (inner, 0xC8101A, 0.0022)):
    c_ = flat("jersey_crest", pts_, d_, print_m("crest%x" % col_, col_), rack, 0.0002)
    c_.location, c_.rotation_euler = (fx - 0.0004, -0.078, jtop - 0.095), (0, 0, -math.pi / 2)
cn_ = flat("jersey_cannon", [(-0.0075, -0.002), (0.0045, 0.0015), (0.0045, 0.0045), (-0.0075, 0.001)], 0.0026, print_m("cannon", cream), rack, 0.0002)
cn_.location, cn_.rotation_euler = (fx - 0.0004, -0.078, jtop - 0.0975), (0, 0, -math.pi / 2)

def shoe(x_, color, sole, yaw_):
    g_ = group("shoe", (0, 0, 0), yaw=yaw_)
    g_.parent, g_.location = rack, (x_, 0.0, 0.112)
    um = mat("shoe%x" % color, hexc(color), 0.55)
    sm = mat("sole%x" % sole, hexc(sole), 0.5)

    def body(name, sections, m_):  # lofted along heel (front, -y) to toe (back)
        n = 20
        verts = []
        for y_, wd, z0_, z1_ in sections:
            for i in range(n):
                a = 2 * math.pi * i / n
                c_, s_ = math.cos(a), math.sin(a)
                verts.append((wd * math.copysign(abs(c_) ** 0.7, c_), y_, (z0_ + z1_) / 2 + (z1_ - z0_) / 2 * math.copysign(abs(s_) ** 0.7, s_)))
        k = len(sections)
        faces = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k - 1) for i in range(n)]
        faces += [tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))]
        add_mesh(name, verts, faces, m_, g_)

    body("sole", [(-0.125, 0.03, 0.0, 0.03), (-0.1, 0.043, 0.0, 0.034), (0.02, 0.046, 0.0, 0.028), (0.1, 0.044, 0.0, 0.026), (0.135, 0.022, 0.006, 0.024)], sm)
    body("upper", [(-0.12, 0.028, 0.028, 0.095), (-0.09, 0.04, 0.028, 0.11), (-0.04, 0.042, 0.026, 0.095), (0.03, 0.043, 0.024, 0.075), (0.09, 0.041, 0.022, 0.055), (0.128, 0.02, 0.022, 0.038)], um)
    tube("collar", [(0.026 * math.cos(a), -0.078 + 0.035 * math.sin(a), 0.11) for a in (i * math.pi / 8 for i in range(17))], 0.008, sm, g_)
    for k in range(3):
        tube("lace", [(-0.024, -0.02 + k * 0.022, 0.088 - k * 0.009), (0, -0.016 + k * 0.022, 0.099 - k * 0.009), (0.024, -0.02 + k * 0.022, 0.088 - k * 0.009)], 0.003, sm, g_)

for i, (col, sole) in enumerate(((0x151517, 0xE9E7E2), (0xD9D2C3, 0xC9A08C), (0x777A80, 0xE9E7E2), (0xD8D5CB, 0xBFB8A8))):
    x_ = -0.29 + i * 0.19
    shoe(x_ - 0.046, col, sole, 0.06)
    shoe(x_ + 0.046, col, sole, -0.08)

# ---------- compact digital camera standing in front of the lamp, wrist strap trailing behind ----------
# laid out in the pixels of the owner's photo: the body spans x 288..795, y 255..540
CW, CH = 0.136, 0.0764
S_ = CW / 507
M["cam_silver"] = mat("cam_silver", (0.66, 0.66, 0.65), 0.36, 0.8)
M["cam_bright"] = mat("cam_bright", (0.8, 0.8, 0.8), 0.18, 0.95)
M["cam_dark"] = mat("cam_dark", hexc(0x1B1B1D), 0.3)
M["cam_grey"] = mat("cam_grey", hexc(0x55564F), 0.3, 0.4)
M["cam_glass"] = mat("cam_glass", hexc(0x6E675C), 0.06, 0.6)
M["cam_ink"] = mat("cam_ink", hexc(0x141414), 0.5)
digi = group("digicam", (-0.495, DESK, 0.6), yaw=0.2, scale=1.15)
FRONT = -0.0135  # local y of the front plate

def uv_(px_, py_):
    return ((px_ - 541.5) * S_, (540 - py_) * S_)

def plate(name, x0, y0, x1, y1, depth, lift, m, bevel):
    (u0, z1), (u1, z0) = uv_(x0, y0), uv_(x1, y1)
    o = cube(name, (u1 - u0, z1 - z0, depth), (0, 0, 0), m, bevel)
    o.parent, o.location = digi, ((u0 + u1) / 2, FRONT - lift + depth / 2, (z0 + z1) / 2)
    return o

plate("cam_body", 288, 255, 795, 540, 0.027, 0.0, M["cam_silver"], 0.0055)
plate("cam_top", 330, 249, 780, 258, 0.018, -0.004, M["cam_bright"], 0.0015)
plate("cam_shutter", 690, 240, 750, 252, 0.012, -0.007, M["cam_bright"], 0.0015)
plate("cam_flash_rim", 388, 275, 497, 300, 0.002, 0.0006, M["cam_dark"], 0.0009)
plate("cam_flash", 407, 280, 478, 296, 0.002, 0.0011, M["cam_bright"], 0.0006)

def disc(name, px_, py_, r_px, depth, lift, m):
    u, z = uv_(px_, py_)
    o = turned(name, [(r_px * S_, 0.0), (r_px * S_, depth - 0.0006), (r_px * S_ - 0.0006, depth)], m, digi, n=96)
    o.location, o.rotation_euler = (u, FRONT - lift + 0.0, z), (math.pi / 2, 0, 0)
    return o

disc("cam_red", 510, 287, 8, 0.0012, 0.0, mat("cam_red", hexc(0x7A2A1C), 0.2))
disc("lens_base", 612, 398, 141, 0.0042, 0.0, M["cam_bright"])
disc("lens_mid", 612, 398, 124, 0.0052, 0.0, M["cam_silver"])
disc("lens_barrel", 612, 398, 90, 0.0064, 0.0, M["cam_bright"])
disc("lens_hole", 612, 398, 60, 0.0068, 0.0, M["cam_grey"])

def ring_(px_, py_, r_px, lift, rad, m):
    u, z = uv_(px_, py_)
    tube("lens_ring", [(u + r_px * S_ * math.cos(a), FRONT - lift, z + r_px * S_ * math.sin(a)) for a in (i * math.pi / 48 for i in range(97))], rad, m, digi)

for r_, lift_, rad_, m_ in ((141, 0.0042, 0.0009, "cam_bright"), (101, 0.0054, 0.0008, "cam_dark"), (90, 0.0064, 0.0009, "cam_bright"), (79, 0.0066, 0.0006, "cam_dark")):
    ring_(612, 398, r_, lift_, rad_, M[m_])
plate("lens_window", 569, 365, 655, 433, 0.0012, 0.0076, M["cam_glass"], 0.0026)
u0_, z0_ = uv_(571, 412)
tube("lens_glint", [(u0_ + (x_ - 571) * S_, FRONT - 0.0084, z0_ + (412 - y_) * S_) for x_, y_ in ((571, 412), (592, 409), (612, 398), (632, 388), (652, 385))], 0.00025, M["cam_bright"], digi)

SERIF = next((f for f in ("/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf",) if os.path.exists(f)), None)
SANS = next((f for f in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf",) if os.path.exists(f)), None)

def label(text, px_, py_, size_px, lift, font, roll=0.0):
    u, z = uv_(px_, py_)
    cu = bpy.data.curves.new("cam_text", "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y, cu.offset = text, size_px * S_, "CENTER", "CENTER", size_px * S_ * 0.012
    if font:
        cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.materials.append(M["cam_ink"])
    o = bpy.data.objects.new("cam_text", cu)
    scene.collection.objects.link(o)
    o.parent, o.location, o.rotation_euler = digi, (u, FRONT - lift - 0.0002, z), (math.pi / 2, roll, 0)

label("SONY", 378, 401, 37, 0.0, SERIF)
label("ZEISS", 611, 277, 22, 0.0042, SANS)
label("8×", 747, 276, 35, 0.0, SANS)
label("OPTICAL ZOOM", 741, 295, 11, 0.0, SANS)
label("20.1", 742, 503, 27, 0.0, SANS)
label("MEGA PIXELS", 731, 522, 12, 0.0, SANS)

def arc_text(text, start_deg, step_deg, r_px=113, size_px=19):  # lettering that follows the lens ring
    for i, ch in enumerate(text):
        a = math.radians(start_deg + i * step_deg)
        label(ch, 612 + r_px * math.cos(a), 398 - r_px * math.sin(a), size_px, 0.0052, SANS, roll=-(a + math.pi / 2))

arc_text("Vario-Tessar", 189, 5.4)
arc_text("3,3-6,3/4,5-36", 291, 5.0)

# wrist strap: a thin lead, the grey slider, then the doubled cord looping over the desk
M["strap"] = mat("strap", hexc(0xA9A89F), 0.85)
bpy.context.view_layer.update()
eye = digi.matrix_world @ Vector((-CW / 2, 0, 0.038))
tube("strap_lead", [eye, B(-0.592, DESK + 0.012, 0.59), B(-0.61, DESK + 0.006, 0.57)], 0.0012, M["strap"], None)
tube("strap_slider", [B(-0.609, DESK + 0.007, 0.571), B(-0.628, DESK + 0.007, 0.546)], 0.0068, mat("slider", hexc(0x6F7068), 0.6), None)
loop_ = [(-0.598, 0.432), (-0.625, 0.39), (-0.615, 0.34), (-0.56, 0.31), (-0.475, 0.325), (-0.395, 0.35), (-0.355, 0.33),
         (-0.385, 0.31), (-0.47, 0.345), (-0.555, 0.34), (-0.6, 0.36), (-0.605, 0.395), (-0.59, 0.425)]
for lift_ in (0.0042, 0.0056):
    tube("strap", [B(x_ - 0.03 + (lift_ - 0.0042) * 2.2, DESK + lift_, z_ + 0.115) for x_, z_ in loop_], 0.0028, M["strap"], None)

# ---------- AC remote on the bed, spiral notepad on the desk ----------
def top_of(x, z, fallback):
    hit, loc, *_ = scene.ray_cast(bpy.context.evaluated_depsgraph_get(), B(x, 1.0, z), Vector((0, 0, -1)))
    return loc.z if hit else fallback

bpy.context.view_layer.update()
rem = group("ac_remote", (-1.08, top_of(-1.08, 1.03, 0.5) + 0.0135, 1.03), yaw=-0.35, scale=1.3)
rm_body = mat("remote_body", hexc(0xE3E1DA), 0.35)
rm_dark = mat("remote_dark", hexc(0x3A3D42), 0.4)

def part(name, size, at_, m_, bevel, parent):
    o = cube(name, size, (0, 0, 0), m_, bevel)
    o.parent, o.location = parent, at_
    return o

# lies flat: local x across, y towards the emitter end, z up; top face at z = 0.0095
rm_grey = mat("remote_grey", hexc(0xBDBBB4), 0.45)
part("rm_case", (0.058, 0.0185, 0.172), (0, 0, 0), rm_body, 0.0075, rem)
part("rm_lcd_rim", (0.044, 0.0009, 0.044), (0, 0.052, 0.0096), rm_dark, 0.0006, rem)
part("rm_lcd", (0.037, 0.0006, 0.034), (0, 0.052, 0.0102), mat("remote_lcd", hexc(0x9FBFA8), 0.2, emit=hexc(0x9FBFA8), strength=0.25), 0.0003, rem)
part("rm_ir", (0.024, 0.0025, 0.005), (0, 0.083, 0.0), rm_dark, 0.0012, rem)

def key(x_, y_, w_, l_, m_):  # one family of soft rectangular keys sitting proud of the shell
    part("rm_key", (w_, 0.0022, l_), (x_, y_, 0.0095 + 0.0008), m_, 0.0009, rem)

key(0, 0.021, 0.034, 0.014, mat("remote_power", hexc(0xC8452E), 0.4))        # power
key(-0.016, 0.0, 0.021, 0.015, rm_grey); key(0.016, 0.0, 0.021, 0.015, rm_grey)  # temp - / +
key(-0.016, -0.019, 0.021, 0.013, rm_grey); key(0.016, -0.019, 0.021, 0.013, rm_grey)  # mode / fan
for row in range(2):
    for col_ in (-1, 0, 1):
        key(col_ * 0.0165, -0.037 - row * 0.0165, 0.0135, 0.0105, rm_dark)
key(0, -0.0705, 0.04, 0.009, rm_grey)

def writing(text, size, at_, m_, parent, font):
    cu = bpy.data.curves.new("txt", "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y, cu.space_line = text, size, "CENTER", "CENTER", 1.0
    if font:
        cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.materials.append(m_)
    o = bpy.data.objects.new("txt", cu)
    scene.collection.objects.link(o)
    o.parent, o.location = parent, at_

writing("24°C", 0.014, (0, 0.052, 0.0107), M["cam_ink"], rem, SANS)

pad = group("notepad", (0.725, DESK, 0.56), yaw=-0.18, scale=1.4)  # lies flat on the desk
paper = mat("pad_paper", hexc(0xEDE6D2), 0.85, emit=hexc(0xEDE6D2), strength=0.04)
part("pad_cover", (0.096, 0.004, 0.128), (0, 0, 0.002), mat("pad_cover", hexc(0x2E5E8C), 0.6), 0.0012, pad)
part("pad_sheets", (0.091, 0.006, 0.122), (0, -0.001, 0.007), paper, 0.0006, pad)
VIEWS.append((bpy.data.objects["pad_sheets"], {"kind": "note", "color": "#ede6d2", "text": "ideas\n- cat cam\n- new theme\n- fix navbar\n- call dad\nsunday!"}))
rule = mat("pad_rule", hexc(0x8FA9C4), 0.8)
for k in range(8):
    part("pad_line", (0.078, 0.0003, 0.0006), (0, 0.034 - k * 0.0125, 0.01015), rule, 0.0, pad)
writing("ideas\n- cat cam\n- new theme\n- fix navbar\n- call dad\nsunday!", 0.0105, (-0.008, -0.004, 0.0106), ink, pad, HAND)
for k in range(9):
    cx_ = -0.038 + k * 0.0095
    tube("pad_spiral", [(cx_, 0.061 + 0.0062 * math.cos(a), 0.0055 + 0.0062 * math.sin(a)) for a in (i * math.pi / 8 for i in range(17))], 0.0008, M["cam_bright"], pad)

# ---------- lighting ----------
sun = bpy.data.lights.new("sun", "SUN")
sun.energy = 34 - 22 * LK
sun.color = (1.0, 0.5, 0.17)
sun.angle = math.radians(2.5)
so = bpy.data.objects.new("sun", sun)
scene.collection.objects.link(so)
sun_from, sun_to = B(11.1, 5.3, -8), B(1.5, 1.5, 0)
so.rotation_euler = (sun_to - sun_from).to_track_quat("-Z", "Y").to_euler()
so.location = sun_from

world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.09, 0.07, 0.11, 1)
bg.inputs["Strength"].default_value = 0.7 - 0.5 * LK

fill = bpy.data.lights.new("drawer_fill", "POINT")
fill.energy = 7 - 3 * LK
fill.color = (1.0, 0.75, 0.5)
fill.shadow_soft_size = 0.3
fo = bpy.data.objects.new("drawer_fill", fill)
fo.location = B(0.2, 0.35, 1.3)
scene.collection.objects.link(fo)

# bounce light for the wall under the window, which the lamp never reaches
wf_ = bpy.data.lights.new("wall_fill", "AREA")
wf_.size = 1.1
wf_.energy = 1.2 * (1 - LK)  # stands in for window bounce light
wf_.color = (1.0, 0.68, 0.42)
wfo = bpy.data.objects.new("wall_fill", wf_)
wfo.location = B(1.9, 1.0, 1.5)
wfo.rotation_euler = (B(1.55, 0.55, 0.0) - wfo.location).to_track_quat("-Z", "Y").to_euler()
scene.collection.objects.link(wfo)

# ---------- camera ----------
cam = bpy.data.cameras.new("cam")
cam.lens = 30
cam.dof.use_dof = True
cam.dof.aperture_fstop = 5.6
co = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(co)
scene.camera = co
co.location = B(0.4, 1.32, 3.4)
look = B(0.36, 0.93, 0.4)
if CLOSE:
    co.location = B(0.6, 1.0, 1.7)
    look = B(-0.1, 0.85, 0.65)
co.rotation_euler = (look - co.location).to_track_quat("-Z", "Y").to_euler()
cam.dof.focus_distance = (look - co.location).length

# ---------- render ----------
scene.render.engine = "CYCLES"
cy = scene.cycles
cy.samples = SAMPLES
cy.use_denoising = True
cy.denoiser = "OPENIMAGEDENOISE"
cy.max_bounces = 8
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    cy.device = "GPU"
except Exception as e:
    print("GPU setup failed, using CPU:", e)
scene.render.resolution_x = WIDTH
scene.render.resolution_y = int(WIDTH * 9 / 16)
scene.render.filepath = OUT
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "AgX"
scene.view_settings.exposure = 0.45 - 0.25 * LK
scene.render.image_settings.color_mode = "RGBA"

RENDERABLE = ("MESH", "CURVE", "FONT", "SURFACE", "META")

def in_tree(o, root):
    while o is not None:
        if o is root:
            return True
        o = o.parent
    return False

if os.environ.get("FAN") or SEQ:
    scene.render.film_transparent = True
if os.environ.get("FAN"):
    # the sprite sheet holds only the fan head, so the page can draw it over whatever is behind it
    for o_ in scene.objects:
        if o_.type in RENDERABLE and not in_tree(o_, fhead):
            o_.visible_camera = False
elif SEQ:
    # the cloth sprites: the fan head is drawn live on top, everything else that stands in front of the cloth cuts a hole in it
    for o_ in scene.objects:
        if o_.type in RENDERABLE and o_ not in curtain_objs:
            if in_tree(o_, fhead):
                o_.visible_camera = False
            else:
                o_.is_holdout = True
else:
    for o_ in curtain_objs:
        o_.visible_camera = False
    for o_ in rotor.children_recursive:  # the page spins the blades itself
        o_.visible_camera = False
if NIGHT:
    sun.energy = 0
    wf_.energy = 0
    em.inputs["Strength"].default_value = 1.1  # (the screen keeps glowing)
    bpy.data.materials["sky"].node_tree.nodes["Emission"].inputs["Strength"].default_value = 0.0
    bg.inputs["Strength"].default_value = 0.12
    fill.energy = 1.5  # the two soft "bounce" lights stand in for daylight; almost none of it is left
    bedfill.energy = 0.6
if ZC:
    from bpy_extras.object_utils import world_to_camera_view as _w2c
    bpy.context.view_layer.update()
    _c = _w2c(scene, scene.camera, B(mx, DESK + 0.295, mz + 0.1735))
    ZCB = [max(_c.x - 0.25, 0), min(_c.x + 0.25, 1), max(_c.y - 0.25, 0), min(_c.y + 0.25, 1)]
    _r = scene.render
    _r.use_border, _r.use_crop_to_border = True, True
    _r.border_min_x, _r.border_max_x, _r.border_min_y, _r.border_max_y = ZCB
SKY = bool(os.environ.get("SKY"))  # transparent picture of just the visible outdoor backdrop: the page's mask for night and day skies
if SKY:
    scene.render.film_transparent = True
    scene.cycles.use_denoising = False
    for o_ in scene.objects:
        if o_.name == "haze":
            o_.hide_render = True
        elif o_.type in ("MESH", "CURVE", "FONT") and o_.name != "sky":
            o_.is_holdout = True
# PATCH=<png>: re-render only the batarang's corner of the pegboard and paste it into an already rendered picture
PATCH = os.environ.get("PATCH")
if PATCH:
    from bpy_extras.object_utils import world_to_camera_view as _w2c
    bpy.context.view_layer.update()
    _r = scene.render
    _W, _H = _r.resolution_x, _r.resolution_y
    _q = [_w2c(scene, scene.camera, B(x, y, 0.02)) for x in (0.34, 0.64) for y in (1.46, 1.74)]
    _fr = ZCB if ZC else [0, 1, 0, 1]  # the part of the frame the target picture covers, as Blender borders (y up)
    px0 = max(int(min(p.x for p in _q) * _W), math.ceil(_fr[0] * _W))
    px1 = min(int(max(p.x for p in _q) * _W) + 1, int(_fr[1] * _W))
    py0 = max(int(min(p.y for p in _q) * _H), math.ceil(_fr[2] * _H))
    py1 = min(int(max(p.y for p in _q) * _H) + 1, int(_fr[3] * _H))
    _r.use_border, _r.use_crop_to_border = True, True
    _r.border_min_x, _r.border_max_x = (px0 + 0.01) / _W, (px1 + 0.01) / _W
    _r.border_min_y, _r.border_max_y = (py0 + 0.01) / _H, (py1 + 0.01) / _H
if not ANIM and not os.environ.get("FAN") and not SEQ:
    bpy.ops.render.render(write_still=True)
print("DONE", OUT)

# paste the screenshot onto the glass so its colours match the real site exactly (no tone mapping)
from bpy_extras.object_utils import world_to_camera_view

def load_px(path):
    im = bpy.data.images.load(path, check_existing=False)
    w, h = im.size
    a = np.empty(w * h * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    return im, a.reshape(h, w, 4)[::-1].copy()  # top row first

def load_raw(path):
    """An RGBA PNG exactly as stored (straight alpha), top row first."""
    im = bpy.data.images.load(path, check_existing=False)
    im.alpha_mode = "CHANNEL_PACKED"
    im.colorspace_settings.name = "Non-Color"  # raw bytes / 255, so it can be written back unchanged
    w, h = im.size
    a = np.empty(w * h * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    return a.reshape(h, w, 4)[::-1].copy()

def write_png(path, a):
    """8-bit RGBA PNG with straight alpha (Blender's Image.save drops the alpha of an image built from pixels)."""
    import zlib, struct
    b = (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
    h, w = b.shape[:2]
    raw = b"".join(b"\x00" + b[y].tobytes() for y in range(h))
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b""))

def composite():
    bpy.context.view_layer.update()
    rim, out = load_px(os.path.abspath(OUT))
    _, shot = load_px(SHOT)
    H_, W_ = out.shape[:2]
    sh, sw = shot.shape[:2]
    y = -(mz + 0.1735) - 0.0005
    top, bot = DESK + 0.295 + 0.1425, DESK + 0.295 - 0.1425
    quad = []
    for x, z in ((mx - 0.185, top), (mx + 0.185, top), (mx + 0.185, bot), (mx - 0.185, bot)):
        v = world_to_camera_view(scene, scene.camera, Vector((x, y, z)))
        quad.append((v.x * W_, (1 - v.y) * H_))
    A, rhs = [], []
    for (px_, py_), (u, v) in zip(quad, ((0, 0), (1, 0), (1, 1), (0, 1))):
        A.append([px_, py_, 1, 0, 0, 0, -u * px_, -u * py_]); rhs.append(u)
        A.append([0, 0, 0, px_, py_, 1, -v * px_, -v * py_]); rhs.append(v)
    Hm = np.append(np.linalg.solve(np.array(A), np.array(rhs)), 1).reshape(3, 3)
    xs, ys = [q[0] for q in quad], [q[1] for q in quad]
    x0, x1 = max(int(min(xs)), 0), min(int(max(xs)) + 2, W_)
    y0, y1 = max(int(min(ys)), 0), min(int(max(ys)) + 2, H_)
    gx, gy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
    acc, cover, N = 0, 0, 6  # supersampled: the screen is much smaller than the screenshot
    for i in range(N):
        for j in range(N):
            p = np.stack([gx + (i + 0.5) / N, gy + (j + 0.5) / N, np.ones_like(gx, dtype=float)], -1) @ Hm.T
            u, v = p[..., 0] / p[..., 2], p[..., 1] / p[..., 2]
            inside = (u >= 0) & (u <= 1) & (v >= 0) & (v <= 1)
            col = shot[np.clip((v * sh).astype(int), 0, sh - 1), np.clip((u * sw).astype(int), 0, sw - 1)]
            acc = acc + col * inside[..., None]
            cover = cover + inside
    alpha = (cover / (N * N))[..., None]
    col = acc / np.maximum(cover, 1)[..., None]
    out[y0:y1, x0:x1, :3] = (out[y0:y1, x0:x1] * (1 - alpha) + col * alpha)[..., :3]
    rim.pixels.foreach_set(out[::-1].ravel().astype(np.float32))
    rim.filepath_raw = os.path.abspath(OUT)
    rim.file_format = "PNG"
    rim.save()

FRAMES = 48  # 2 s at 24 fps

def push_in():
    """Ease from the room view to square-on with the glass."""
    global OUT
    folder = os.path.abspath(OUT)
    start, start_look = co.location.copy(), look.copy()
    end_look = B(mx, DESK + 0.295, mz + 0.1735)
    end = B(mx, DESK + 0.295, mz + 0.1735 + 0.47)
    scene.render.use_persistent_data = True
    for f in range(FRAMES):
        t = f / (FRAMES - 1)
        e = 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2
        co.location = start.lerp(end, e)
        aim = start_look.lerp(end_look, e)
        co.rotation_euler = (aim - co.location).to_track_quat("-Z", "Y").to_euler()
        cam.dof.focus_distance = (aim - co.location).length
        OUT = os.path.join(folder, f"f{f:03d}.png")
        scene.render.filepath = OUT
        bpy.ops.render.render(write_still=True)
        composite()
        print("FRAME", f, flush=True)

def write_hotspots():
    import json
    bpy.context.view_layer.update()
    def pr(v):
        p = world_to_camera_view(scene, scene.camera, v)
        return [round(p.x, 5), round(1 - p.y, 5)]
    top, bot, y = DESK + 0.295 + 0.1425, DESK + 0.295 - 0.1425, -(mz + 0.1735)
    chain = head.matrix_world @ CHAIN_LOCAL
    corners = [head.matrix_world @ Vector((x, yy, zz)) for x in (-0.142, 0.142) for yy in (-0.072, 0.072) for zz in (-0.03, 0.048)]
    pts = [pr(c) for c in corners]
    cp = [pr(B(x, y, 0.19)) for x in (wx0 - 0.18, wx1 + 0.22) for y in (0.5, 2.15)]
    views = []
    for o_, what in VIEWS:
        q = [pr(o_.matrix_world @ Vector(c_)) for c_ in o_.bound_box]
        box = [max(min(p[0] for p in q), 0), max(min(p[1] for p in q), 0), min(max(p[0] for p in q), 1), min(max(p[1] for p in q), 1)]
        if box[2] - box[0] > 0.01 and box[3] - box[1] > 0.01:  # skip what is out of frame
            views.append({**what, "box": box})
    data = {
        "views": views,
        "clock": [pr(clock.matrix_world @ Vector(p_)) for p_ in CLOCK_FACE],
        "screen": [pr(Vector((x, y, z))) for x, z in ((mx - 0.185, top), (mx + 0.185, top), (mx + 0.185, bot), (mx - 0.185, bot))],
        "curtain": [min(p[0] for p in cp), min(p[1] for p in cp), max(p[0] for p in cp), max(p[1] for p in cp)],
        "chainTop": pr(chain),
        "chainEnd": pr(chain - Vector((0, 0, 0.16))),
        "shade": [min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)],
    }
    with open(os.path.abspath(OUT) + ".json", "w") as f:
        json.dump(data, f)

FAN_N, FAN_COLS = 24, 6  # frames over one third of a turn (three identical blades)

def fan_sheet():
    """Crops of the fan head at successive blade angles, packed into one sprite sheet, plus where to draw it."""
    import json
    bpy.context.view_layer.update()
    pts = []
    for y in (-0.085, 0.045):
        for k in range(32):
            a = k * math.pi / 16
            v = world_to_camera_view(scene, scene.camera, fhead.matrix_world @ Vector(((FR + 0.008) * math.cos(a), y, (FR + 0.008) * math.sin(a))))
            pts.append((v.x, v.y))
    rw = scene.render.resolution_x
    rh = scene.render.resolution_y
    x0, x1 = math.floor(min(p[0] for p in pts) * rw), min(math.ceil(max(p[0] for p in pts) * rw), rw)
    y0, y1 = math.floor(min(p[1] for p in pts) * rh), min(math.ceil(max(p[1] for p in pts) * rh), rh)
    r = scene.render
    r.use_border, r.use_crop_to_border, r.use_persistent_data = True, True, True
    r.border_min_x, r.border_max_x = (x0 + 0.01) / rw, (x1 + 0.01) / rw
    r.border_min_y, r.border_max_y = (y0 + 0.01) / rh, (y1 + 0.01) / rh
    sheet = None
    for f in range(FAN_N):
        rotor.rotation_euler = (0, 2 * math.pi / 3 * f / FAN_N, 0)
        path = os.path.abspath(OUT) + ".frame.png"
        r.filepath = path
        bpy.ops.render.render(write_still=True)
        tile = load_raw(path)
        th, tw = tile.shape[:2]
        if sheet is None:
            sheet = np.ones((th * (FAN_N // FAN_COLS), tw * FAN_COLS, 4), np.float32)
        row, col = divmod(f, FAN_COLS)
        sheet[row * th:(row + 1) * th, col * tw:(col + 1) * tw] = tile
        print("FAN", f, flush=True)
    os.remove(path)
    write_png(os.path.abspath(OUT), sheet)
    rotor.rotation_euler = (0, 0, 0)

    def pr(v):
        p = world_to_camera_view(scene, scene.camera, v)
        return (p.x, 1 - p.y)
    keys = []
    for kx, ky in KEYS:
        c = [pr(box.matrix_world @ Vector((kx + sx * KW / 2, -0.055, ky + sy * KH / 2))) for sx in (-1, 1) for sy in (-1, 1)]
        keys.append([round(v, 5) for v in (min(p[0] for p in c), min(p[1] for p in c), max(p[0] for p in c), max(p[1] for p in c))])
    with open(os.path.abspath(OUT) + ".json", "w") as fh:
        json.dump({"rect": [x0 / rw, 1 - (y0 + th) / rh, (x0 + tw) / rw, 1 - y0 / rh], "frames": FAN_N, "cols": FAN_COLS, "keys": keys}, fh)

def curtain_seq(kind):
    """Renders each simulated frame of the curtains drawing shut / opening as a transparent crop of the room view."""
    import json
    bpy.context.view_layer.update()
    rw, rh = scene.render.resolution_x, scene.render.resolution_y
    pts = [world_to_camera_view(scene, scene.camera, Vector(v_)) for k_ in ("close_", "open_") for s_ in "LR" for v_ in CUR[k_ + s_].reshape(-1, 3)[::37]]
    pad = 0.012
    x0, x1 = max(min(p.x for p in pts) - pad, 0), min(max(p.x for p in pts) + pad, 1)
    y0, y1 = max(min(p.y for p in pts) - pad, 0), min(max(p.y for p in pts) + pad, 1)
    r = scene.render
    r.use_border, r.use_crop_to_border, r.use_persistent_data = True, True, True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, y0, y1
    folder = os.path.join(os.path.dirname(os.path.abspath(OUT)), "curtain")
    os.makedirs(folder, exist_ok=True)
    ks = CUR["k_" + kind]
    only = [int(i_) for i_ in os.environ["ONLY"].split(",")] if os.environ.get("ONLY") else range(len(ks))
    for n_ in only:
        k_ = float(ks[n_])
        for o_, side_ in zip(curtain_objs, "LR"):
            o_.data.vertices.foreach_set("co", CUR[kind + "_" + side_][n_].ravel())
            o_.data.update()
        sun.energy = 34 - 22 * k_
        bg.inputs["Strength"].default_value = 0.7 - 0.5 * k_
        fill.energy = 7 - 3 * k_
        wf_.energy = 1.2 * (1 - k_)
        mx_.inputs[0].default_value = 0.07 * k_
        scene.view_settings.exposure = 0.45 - 0.25 * k_
        r.filepath = os.path.join(folder, "%s_%02d.png" % (kind, n_))
        bpy.ops.render.render(write_still=True)
        print("SPRITE", kind, n_, flush=True)
    meta = os.path.join(folder, "meta_%s.json" % kind)
    json.dump({"box": [x0, 1 - y1, x1 - x0, y1 - y0], "k": [round(float(k_), 4) for k_ in ks]}, open(meta, "w"))

if os.environ.get("FAN"):
    fan_sheet()
elif SEQ:
    curtain_seq(SEQ)
elif ANIM:
    push_in()
elif SKY:
    pass
elif PATCH:
    tile, dst = load_raw(os.path.abspath(OUT)), load_raw(os.path.abspath(PATCH))
    th, tw = tile.shape[:2]
    left = px0 - (int(ZCB[0] * _W) if ZC else 0)
    top = (int(ZCB[3] * _H) if ZC else _H) - py0 - th
    assert 0 <= left and 0 <= top and top + th <= dst.shape[0] and left + tw <= dst.shape[1], (left, top, tw, th, dst.shape)
    ramp = lambda n: np.clip(np.minimum(np.arange(n) + 1, np.arange(n)[::-1] + 1) / 8, 0, 1)
    a = np.outer(ramp(th), ramp(tw))[..., None]  # feathered so no seam shows
    dst[top:top + th, left:left + tw, :3] = dst[top:top + th, left:left + tw, :3] * (1 - a) + tile[..., :3] * a
    write_png(os.path.abspath(PATCH), dst)
elif ZC:
    import json
    json.dump({"box": [ZCB[0], 1 - ZCB[3], ZCB[1] - ZCB[0], ZCB[3] - ZCB[2]]}, open(os.path.abspath(OUT) + ".json", "w"))
else:
    composite()
    write_hotspots()
print("COMPOSITED")
