# Props added late: pegboard posters + key ring, a toy car and a football.
# exec()'d from build_room.py (shares its helpers: mat, hexc, cube, add_mesh, turned, tube, ball, group, poster, M).
import bmesh

FONT_CJK = "/System/Library/Fonts/Hiragino Sans GB.ttc"
FONT_NUM = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def lp(name, size, at_, m_, bevel, parent):  # cube parented to a group, local Blender coords (w across, h up, d along y)
    o = cube(name, size, (0, 0, 0), m_, bevel)
    o.parent, o.location = parent, at_
    return o


def fixn(o):  # make face normals point outwards
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()


def solid(name, rings, m, parent, bevel=0.0025):
    """Closed hull through equal-sized rings of (x, y, z) points."""
    n = len(rings[0])
    verts = [p for r_ in rings for p in r_]
    faces = [tuple(range(n))[::-1], tuple(range((len(rings) - 1) * n, len(rings) * n))]
    for k in range(len(rings) - 1):
        faces += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    o = add_mesh(name, verts, faces, m, parent)
    fixn(o)
    b_ = o.modifiers.new("b", "BEVEL")
    b_.width, b_.segments = bevel, 3
    o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o


def flat(name, outline, thick, m, parent, bevel=0.0004):
    """Plate in the x-z plane (outline = [(x, z)...], counter-clockwise seen from the front), thickness along y."""
    n = len(outline)
    verts = [(x, -thick / 2, z) for x, z in outline] + [(x, thick / 2, z) for x, z in outline]
    faces = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = add_mesh(name, verts, faces, m, parent)
    fixn(o)
    b_ = o.modifiers.new("b", "BEVEL")
    b_.width, b_.segments = bevel, 2
    return o


def washer(name, ro, ri, thick, at_, m, parent, n=28):
    verts, faces = [], []
    for y in (-thick / 2, thick / 2):
        for r_ in (ro, ri):
            verts += [(at_[0] + r_ * math.cos(2 * math.pi * i / n), y, at_[1] + r_ * math.sin(2 * math.pi * i / n)) for i in range(n)]
    for i in range(n):
        j = (i + 1) % n
        faces += [(i, j, n + j, n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j), (i, 2 * n + i, 2 * n + j, j), (n + i, n + j, 3 * n + j, 3 * n + i)]
    o = add_mesh(name, verts, faces, m, parent)
    fixn(o)
    return o


def label_cjk(text, size, at_, rot, m, parent, extrude, font):
    cu = bpy.data.curves.new("glyph", "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y, cu.extrude = text, size, "CENTER", "CENTER", extrude
    cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.materials.append(m)
    o = bpy.data.objects.new("glyph", cu)
    scene.collection.objects.link(o)
    o.parent, o.location, o.rotation_euler = parent, at_, rot
    return o


# ================= posters and keys on the pegboard =================
poster("poster_lanterns", -0.52, 1.55, 0.297, -0.03, 0.0115)  # A4
poster("poster_tory", 0.12, 1.55, 0.297, 0.03, 0.0115)        # A4

# ---------- batarang pinned above the blue note, traced from the owner's photo (500 px wide, hub at 240,198) ----------
BS = 0.00045  # metres per photo pixel
def bat_curve(name, splines, m, thick, bevel, at_):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.fill_mode, cu.extrude, cu.bevel_depth = "2D", "BOTH", thick, bevel
    for pts in splines:  # inner splines cut holes
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for p_, (px_, py_) in zip(sp.points, pts):
            p_.co = ((px_ - 240) * BS, (198 - py_) * BS, 0, 1)
        sp.use_cyclic_u = True
    cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    scene.collection.objects.link(o)
    o.location, o.rotation_euler = B(0.503, 1.62, at_), (math.pi / 2, 0, 0)
    return o

def ring(cx_, cy_, r_, n=20):
    return [(cx_ + r_ * math.cos(2 * math.pi * i / n), cy_ + r_ * math.sin(2 * math.pi * i / n)) for i in range(n)]

bronze = mat("bat_bronze", hexc(0x4A2C17), 0.22, 1.0)
edge = mat("bat_edge", hexc(0xC9C4B8), 0.18, 1.0)
outline = [(28, 76), (62, 68), (110, 62), (165, 62), (205, 72), (238, 88), (256, 82), (246, 112), (228, 130), (232, 152), (248, 168), (268, 174), (282, 192),
           (298, 214), (322, 236), (354, 232), (380, 216), (398, 194), (404, 226), (430, 272), (448, 322), (455, 385), (450, 468), (438, 420), (416, 374),
           (388, 338), (356, 312), (318, 298), (306, 310), (298, 284), (272, 272), (262, 246), (238, 228), (214, 222), (188, 236), (188, 206), (170, 192),
           (162, 168), (140, 136), (108, 108), (72, 90)]
holes = [ring(206, 141, 10), ring(214, 166, 9), ring(192, 176, 8), ring(280, 232, 9), ring(289, 256, 8), ring(312, 240, 9)]
bat_curve("batarang", [outline] + holes, bronze, 0.0022, 0.0008, 0.022)
bat_curve("bat_hub", [ring(240, 198, 29, 32)], bronze, 0.0012, 0.0008, 0.0262)
bat_curve("bat_hub_ring", [ring(240, 198, 23, 32), ring(240, 198, 19, 32)], edge, 0.0003, 0.0002, 0.0283)
# the honed silver edge along the outside of each blade
bat_curve("bat_edge_a", [[(28, 76), (62, 68), (110, 62), (165, 62), (205, 72), (238, 88), (205, 79), (165, 71), (110, 70), (62, 74)]], edge, 0.0003, 0.0002, 0.0255)
bat_curve("bat_edge_b", [[(398, 194), (404, 226), (430, 272), (448, 322), (455, 385), (450, 468), (445, 385), (436, 322), (419, 275), (396, 232)]], edge, 0.0003, 0.0002, 0.0255)

M["nickel"] = mat("key_nickel", hexc(0xBDB6A4), 0.32, 1.0)
M["brass_k"] = mat("key_brass", hexc(0xB48B3E), 0.3, 1.0)
M["steel_k"] = mat("key_steel", hexc(0x9A9A98), 0.25, 1.0)
KX, KY = 0.34, 1.775
cord_("keys_hook", [(KX, KY - 0.002, 0.008), (KX, KY - 0.004, 0.03), (KX, KY + 0.012, 0.036)], 0.0026, M["silver"])
kg = group("keys", (KX, KY + 0.0185, 0.036), yaw=0.0, scale=1.25)
# carabiner: rounded rectangle of wire, brass sleeve on the left rail, flat steel gate with a stamped strip on the right
loop = []
for cx_, cz_, a0 in ((0.0125, -0.0125, 0), (-0.0125, -0.0125, 0.5), (-0.0125, -0.0625, 1.0), (0.0125, -0.0625, 1.5)):
    loop += [(cx_ + 0.0125 * math.cos((a0 + i / 8 * 0.5) * math.pi), 0, cz_ + 0.0125 * math.sin((a0 + i / 8 * 0.5) * math.pi)) for i in range(9)]
loop.append(loop[0])
tube("carabiner", loop, 0.0021, M["steel_k"], kg)
sl = cyl("sleeve", 0.0034, 0.026, (0, 0, 0), M["brass_k"], "Z", 24)
sl.parent, sl.location = kg, (-0.0125, 0, -0.026)
flat("gate", [(0.0108, -0.014), (0.0145, -0.014), (0.0145, -0.058), (0.0108, -0.058)], 0.0032, M["steel_k"], kg)
for i in range(7):
    lp("gate_text", (0.0022, 0.0028, 0.0006), (0.0127, 0, -0.019 - i * 0.0058), mat("gate_ink", hexc(0x3A3A38), 0.5), 0.0, kg).location.y = -0.0018
# split ring + three keys
ring_pts = [(0.0105 * math.cos(a), 0.0, -0.0765 + 0.0105 * math.sin(a)) for a in [i * math.pi / 8 for i in range(17)]]
tube("key_ring", ring_pts, 0.0011, M["steel_k"], kg)


def make_key(i, ang, metal, length, dx, label_):
    g_ = group("key%d" % i, (0, 0, 0))
    g_.parent, g_.location, g_.rotation_euler = kg, (dx, 0.0016 * (i - 1), -0.087), (0, ang, 0)
    washer("key_bow", 0.0125, 0.0036, 0.0016, (0, 0), metal, g_)
    flat("key_shaft", [(-0.0043, -0.01), (-0.0043, -length), (-0.0005, -length), (-0.0005, -length + 0.005), (0.0043, -length + 0.005),
                       (0.0043, -length + 0.009), (0.0012, -length + 0.009), (0.0012, -length + 0.013), (0.0043, -length + 0.013), (0.0043, -0.01)],
         0.0016, metal, g_)
    lp("key_groove", (0.0009, length - 0.016, 0.0006), (-0.0012, 0, -0.009 - (length - 0.016) / 2), mat("key_groove%d" % i, hexc(0x4A4538), 0.6), 0.0, g_).location.y = -0.0009
    if label_:
        t = label_cjk(label_, 0.0036, (0, -0.0011, 0.0), (math.pi / 2, 0, -0.5), mat("key_stamp%d" % i, hexc(0x5E5848), 0.5), g_, 0.0002, FONT_NUM)
        t.location.x = 0.0


make_key(0, 0.66, M["nickel"], 0.064, -0.008, "MOSLER")
make_key(1, 0.24, M["nickel"], 0.055, -0.001, "260")
make_key(2, -0.1, M["nickel"], 0.066, 0.006, None)
# brass tag with a small dial disc riveted on top
tag = turned("key_tag", [(0.0005, -0.0011), (0.0205, -0.0011), (0.0212, 0.0), (0.0205, 0.0011), (0.0005, 0.0011)], M["brass_k"], kg, n=48)
tag.location, tag.rotation_euler = (0.024, 0.0045, -0.1), (math.pi / 2, 0, 0)
dial = turned("key_dial", [(0.0005, -0.0009), (0.0118, -0.0009), (0.0124, 0.0), (0.0118, 0.0009), (0.0005, 0.0009)], M["nickel"], kg, n=40, flute=0.12)
dial.location, dial.rotation_euler = (0.021, 0.0028, -0.086), (math.pi / 2, 0, 0)
washer("tag_eye", 0.0048, 0.0021, 0.0013, (0.012, -0.075), M["steel_k"], kg, n=20).location.y = 0.0

# ================= a small generic toy car on the desk =================
paint = mat("car_paint", hexc(0x2B5C9E), 0.2)
glass_ = mat("car_window", hexc(0x121A24), 0.08)
white_ = mat("car_white", hexc(0xEDEBE4), 0.3)
rubber = mat("car_tyre", hexc(0x141414), 0.75)
rim_ = mat("car_rim", hexc(0xA9ABAD), 0.3, 0.8)
tail_ = mat("car_tail", hexc(0xC0141A), 0.2)
car = group("car", (-0.07, DESK, 0.6), yaw=-0.75, scale=1.2)


def rg(x, hw, zb, zt):  # one cross-section of the body: 8 points round the (y, z) outline
    h = zt - zb
    pts = [(-hw * 0.82, zb), (hw * 0.82, zb), (hw, zb + 0.32 * h), (hw * 0.97, zb + 0.74 * h), (hw * 0.62, zt), (-hw * 0.62, zt), (-hw * 0.97, zb + 0.74 * h), (-hw, zb + 0.32 * h)]
    return [(x, y, z) for y, z in pts]


solid("car_body", [rg(-0.0745, 0.026, 0.017, 0.032), rg(-0.0715, 0.033, 0.0125, 0.040), rg(-0.058, 0.0345, 0.011, 0.040), rg(-0.02, 0.0355, 0.011, 0.041),
                   rg(0.02, 0.0355, 0.010, 0.040), rg(0.05, 0.0345, 0.010, 0.0345), rg(0.068, 0.031, 0.0105, 0.028), rg(0.0762, 0.0245, 0.0135, 0.0225)], paint, car, 0.003)
solid("car_cabin", [rg(-0.05, 0.0225, 0.040, 0.050), rg(-0.038, 0.0255, 0.040, 0.061), rg(-0.01, 0.0265, 0.040, 0.0635), rg(0.006, 0.0265, 0.040, 0.0615), rg(0.026, 0.0285, 0.040, 0.043)], paint, car, 0.003)
for sy in (-1, 1):
    lp("car_window", (0.034, 0.0125, 0.001), (-0.021, 0, 0.0515), glass_, 0.001, car).location.y = sy * 0.0264
    lp("car_door_line", (0.0007, 0.021, 0.0008), (-0.021, 0, 0.0285), mat("car_seam", hexc(0x1A3556), 0.4), 0.0002, car).location.y = sy * 0.0357
    for wx in (-0.045, 0.047):
        w = group("car_wheel", (0, 0, 0))
        w.parent, w.location = car, (wx, sy * 0.0365, 0.0168)
        tyre = turned("tyre", [(0.0075, -0.0062), (0.0150, -0.0062), (0.0168, -0.0036), (0.0168, 0.0036), (0.0150, 0.0062), (0.0075, 0.0062)], rubber, w, n=40)
        tyre.rotation_euler = (math.pi / 2, 0, 0)
        rm = turned("rim", [(0.0005, -0.0052), (0.0112, -0.0052), (0.0112, 0.0048), (0.0005, 0.0048)], rim_, w, n=24)
        rm.rotation_euler = (math.pi / 2, 0, 0)
        rm.location.y = sy * 0.0012
    lp("car_headlamp", (0.0035, 0.006, 0.011), (0.0685, 0, 0.0205), white_, 0.0007, car).location.y = sy * 0.0215
    lp("car_taillamp", (0.0035, 0.006, 0.011), (-0.0745, 0, 0.0245), tail_, 0.0007, car).location.y = sy * 0.0235
# windscreen on the sloping front of the cabin
shield = turned("car_windscreen", [(0.0005, 0.0), (0.0112, 0.0), (0.0112, 0.0012), (0.0005, 0.0012)], glass_, car, n=36)
shield.scale = (1.0, 2.05, 1.0)
shield.location, shield.rotation_euler = (0.0165, 0, 0.0515), (0, math.radians(45), 0)

# ================= a football on the floor =================
FB_R = 0.11
ball_ = group("football", (0.86, FB_R, 0.64), yaw=0.4)  # raised by its radius so it rests on the floor
ball_.rotation_euler = (0.35, 0.2, 0.4)
phi = (1 + 5 ** 0.5) / 2
base = [(0, 1, 3 * phi), (1, 2 + phi, 2 * phi), (phi, 2, 2 * phi + 1)]
vs = set()
for v in base:  # every even permutation, every sign: the 60 corners of a truncated icosahedron
    for perm in ((0, 1, 2), (1, 2, 0), (2, 0, 1)):
        q = tuple(v[k] for k in perm)
        for sx in (1, -1):
            for sy in (1, -1):
                for sz in (1, -1):
                    vs.add((round(q[0] * sx, 6), round(q[1] * sy, 6), round(q[2] * sz, 6)))
bm = bmesh.new()
for v in vs:
    bm.verts.new(v)
bmesh.ops.convex_hull(bm, input=list(bm.verts))
bmesh.ops.dissolve_limit(bm, angle_limit=0.01, verts=list(bm.verts), edges=list(bm.edges))
bm.faces.ensure_lookup_table()
for f in bm.faces:
    f.material_index = 1 if len(f.verts) == 5 else 0  # pentagons black, hexagons white
for v in bm.verts:  # round it off into a sphere
    v.co = v.co.normalized() * FB_R
me = bpy.data.meshes.new("football")
bm.to_mesh(me)
bm.free()
fb = bpy.data.objects.new("football", me)
scene.collection.objects.link(fb)
fb.parent = ball_
for f in me.polygons:
    f.use_smooth = True
for c_, r_ in ((0xF4F2EB, 0.35), (0x0B0B0D, 0.35)):
    me.materials.append(mat("fb%x" % c_, hexc(c_), r_))
sd = fb.modifiers.new("subd", "SUBSURF")
sd.levels = sd.render_levels = 3


# ================= Game Boy Advance (indigo) lying on the chair seat =================
M["gba_body"] = mat("gba_body", hexc(0x4B3C99), 0.27)
M["gba_low"] = mat("gba_low", hexc(0x362B78), 0.34)
M["gba_grey"] = mat("gba_grey", hexc(0xBDBBC0), 0.38)
M["gba_dgrey"] = mat("gba_dgrey", hexc(0x76757C), 0.4)
M["gba_bezel"] = mat("gba_bezel", hexc(0x26262A), 0.3)
M["gba_screen"] = mat("gba_screen", hexc(0x77776F), 0.1)
M["gba_slot"] = mat("gba_slot", hexc(0x251C5C), 0.5)
M["gba_white"] = mat("gba_white", hexc(0xE9E8EE), 0.4)
M["gba_emboss"] = mat("gba_emboss", hexc(0x5B4CAA), 0.3)
GW, GH, GT = 0.1445, 0.082, 0.0245


def rring(hw, hh, rt, rb, z, k=1.0, dx=0.0, dy=0.0, n=8):
    """Outline of a rounded rectangle (rt = top corner radius, rb = bottom) as a ring of (x, y, z) points."""
    pts = []
    for cx, cy, r_, a0 in ((hw - rt, hh - rt, rt, 0), (-hw + rt, hh - rt, rt, 90), (-hw + rb, -hh + rb, rb, 180), (hw - rb, -hh + rb, rb, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((dx + k * (cx + r_ * math.cos(a)), dy + k * (cy + r_ * math.sin(a)), z))
    return pts


def disc(name, r_, h_, at_, m_, parent, bevel=0.0005):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r_, depth=h_)
    o = bpy.context.active_object
    o.name = name
    o.parent, o.location = parent, at_
    o.data.materials.append(m_)
    bpy.ops.object.shade_smooth()
    b_ = o.modifiers.new("b", "BEVEL")
    b_.width, b_.segments = bevel, 2
    return o


def gba_text(text, size, at_, m_, parent, ext=0.00018):
    return label_cjk(text, size, at_, (0, 0, 0), m_, parent, ext, FONT_NUM)


bpy.context.view_layer.update()
_hit, _loc, *_ = scene.ray_cast(bpy.context.evaluated_depsgraph_get(), B(1.30, 1.0, 1.50), Vector((0, 0, -1)))
gba = group("gba", (1.30, (_loc.z if _hit else 0.462) + 0.0004, 1.50), yaw=0.9)
solid("gba_low", [rring(GW / 2, GH / 2, 0.009, 0.018, 0.0, 0.95), rring(GW / 2, GH / 2, 0.009, 0.018, 0.003, 1.0), rring(GW / 2, GH / 2, 0.009, 0.018, 0.0095, 1.0)], M["gba_low"], gba, 0.0015)
solid("gba_body", [rring(GW / 2, GH / 2, 0.009, 0.018, 0.0095, 1.0), rring(GW / 2, GH / 2, 0.009, 0.018, GT - 0.003, 1.0), rring(GW / 2, GH / 2, 0.009, 0.018, GT, 0.975)], M["gba_body"], gba, 0.003)
# shoulder triggers poke out of the top corners
lp("gba_L", (0.027, 0.0105, 0.008), (-0.0545, GH / 2 + 0.0004, 0.0185), M["gba_grey"], 0.002, gba)
lp("gba_R", (0.027, 0.0105, 0.008), (0.0545, GH / 2 + 0.0004, 0.0185), M["gba_grey"], 0.002, gba)
# black bezel and the dull grey glass
solid("gba_bezel", [rring(0.0372, 0.0285, 0.008, 0.008, GT - 0.0004, 1.0, 0, 0.0015), rring(0.0372, 0.0285, 0.008, 0.008, GT + 0.0007, 0.99, 0, 0.0015)], M["gba_bezel"], gba, 0.0004)
solid("gba_screen", [rring(0.0330, 0.0243, 0.002, 0.002, GT + 0.0004, 1.0, 0, 0.0035), rring(0.0330, 0.0243, 0.002, 0.002, GT + 0.0009, 1.0, 0, 0.0035)], M["gba_screen"], gba, 0.0002)
gba_text("GAME BOY ADVANCE", 0.0037, (-0.0045, -0.0247, GT + 0.0008), M["gba_white"], gba)
gba_text("Nintendo", 0.0033, (0.0, 0.0345, GT), M["gba_emboss"], gba, 0.0003)
# cross pad in its well, start / select, A / B, speaker slots, power light
lp("gba_well_h", (0.0292, 0.0006, 0.0115), (-0.0575, 0.012, GT), M["gba_low"], 0.0003, gba)
lp("gba_well_v", (0.0115, 0.0006, 0.0292), (-0.0575, 0.012, GT), M["gba_low"], 0.0003, gba)
lp("gba_dpad_h", (0.0245, 0.0032, 0.0082), (-0.0575, 0.012, GT + 0.0011), M["gba_grey"], 0.0014, gba)
lp("gba_dpad_v", (0.0082, 0.0032, 0.0245), (-0.0575, 0.012, GT + 0.0011), M["gba_grey"], 0.0014, gba)
for nm, (bx, by) in (("start", (-0.0465, -0.0105)), ("select", (-0.0505, -0.0188))):
    disc("gba_" + nm, 0.0033, 0.0028, (bx, by, GT + 0.0004), M["gba_grey"], gba)
for nm, (bx, by) in (("B", (0.0425, -0.0088)), ("A", (0.0558, -0.0012))):
    disc("gba_btn_" + nm, 0.0064, 0.003, (bx, by, GT + 0.0005), M["gba_grey"], gba)
    gba_text(nm, 0.0034, (bx, by, GT + 0.0021), M["gba_dgrey"], gba, 0.0001)
for i in range(6):
    s_ = lp("gba_slot", (0.0165, 0.0007, 0.0011), (0.0495, -0.0135 - i * 0.0042, GT), M["gba_slot"], 0.0002, gba)
    s_.rotation_euler = (0, 0, 0.12)
disc("gba_led", 0.0016, 0.0012, (0.0525, 0.0295, GT), mat("gba_led", hexc(0x3A1B1B), 0.3), gba, 0.0003)
