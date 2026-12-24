"""Cloth-simulates the two curtain panels drawing closed and opening again, and caches every frame.

Run:  blender -b -P blender/curtain_sim.py
Writes blender/out/curtain_v1.npz; build_room.py poses the curtains from it (stills) or renders the frames (sprites).
Scene coordinates (x, y-up, z-toward-camera) map to Blender (x, -z, y), as in build_room.py.
"""
import bpy, math, os
import numpy as np
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "curtain_v1.npz")
NU, NV = 60, 40
Y0, Y1 = 0.47, 2.19          # hem and rod height
WF = 0.60                    # width of cloth in each panel
RING = 3                     # every third top vertex hangs on a rod ring
Z0 = 0.185
OPEN = {"L": (0.84, 1.12), "R": (1.82, 2.10)}
CLOSED = {"L": (1.02, 1.475), "R": (1.465, 1.92)}
ZOFF = {"L": 0.0, "R": 0.03}
MOVE, SPREAD, RING_T = 36, 14, 22      # frames for a whole draw, the lag of the last ring, frames each ring travels
SETTLE, SPRITE = 60, 48                # rest before each move; frames kept for each sprite sequence
T_CLOSE = SETTLE                       # first frame of the closing move
T_OPEN = T_CLOSE + SPRITE + SETTLE     # first frame of the opening move
LAST = T_OPEN + SPRITE


def B(x, y, z):
    return Vector((x, -z, y))


def arc_amp(span, n):
    """Amplitude of the z-ripple that makes the cloth arc across the span exactly WF long."""
    s = np.linspace(0, WF, 400)
    def length(a):
        x = span * s / WF
        z = a * np.sin(2 * math.pi * n * s / WF)
        return np.hypot(np.diff(x), np.diff(z)).sum()
    lo, hi = 0.0, 0.2
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if length(mid) < WF else (lo, mid)
    return lo


def panel_verts(side, pose):
    x0, x1 = pose[side]
    n = 5 if pose is OPEN else 3
    amp = arc_amp(x1 - x0, n) if pose is OPEN else 0.0
    verts = []
    for j in range(NV + 1):
        v = j / NV
        for i in range(NU + 1):
            u = i / NU
            if pose is OPEN:
                a = amp * (1.1 - 0.35 * v)
                z = Z0 + ZOFF[side] + a * math.sin(2 * math.pi * n * u + (0.4 if side == "L" else 2.1))
            else:
                z = Z0 + ZOFF[side]
            verts.append(B(x0 + (x1 - x0) * u, Y0 + v * (Y1 - Y0), z))
    return verts


def ring_vertices():
    return [NV * (NU + 1) + i for i in list(range(0, NU + 1, RING)) + ([NU] if NU % RING else [])]


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, LAST
faces = [(j * (NU + 1) + i, j * (NU + 1) + i + 1, (j + 1) * (NU + 1) + i + 1, (j + 1) * (NU + 1) + i) for j in range(NV) for i in range(NU)]

# a wall behind the curtains for them to hang against (the real wall is at z = 0, the sill reaches z = 0.135)
wall = bpy.data.meshes.new("wall")
wall.from_pydata([B(0.4, 0.3, 0.12), B(2.6, 0.3, 0.12), B(2.6, 2.5, 0.12), B(0.4, 2.5, 0.12)], [], [(0, 1, 2, 3)])
wo = bpy.data.objects.new("wall", wall)
scene.collection.objects.link(wo)
wo.modifiers.new("col", "COLLISION")
wo.collision.thickness_outer = 0.01

objs, rings = {}, ring_vertices()
ring_delay = {}
for side in ("L", "R"):
    me = bpy.data.meshes.new("curtain" + side)
    me.from_pydata(panel_verts(side, OPEN), [], faces)
    o = bpy.data.objects.new("curtain" + side, me)
    scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.vertex_groups.new(name="pin").add(rings, 1.0, "REPLACE")
    closed = panel_verts(side, CLOSED)
    o.shape_key_add(name="Basis")
    for r, vi in enumerate(rings):
        i = vi - NV * (NU + 1)
        q = (1 - i / NU) if side == "L" else i / NU  # 0 at the edge that leads, 1 at the far one
        key = o.shape_key_add(name="ring%d" % r)
        key.data[vi].co = closed[vi]
        for f_, val in ((T_CLOSE, 0), (T_CLOSE + SPREAD * q, 0), (T_CLOSE + SPREAD * q + RING_T, 1),
                        (T_OPEN, 1), (T_OPEN + SPREAD * q, 1), (T_OPEN + SPREAD * q + RING_T, 0)):
            key.value = val
            key.keyframe_insert("value", frame=int(round(f_)))
    md = o.modifiers.new("cloth", "CLOTH")
    cs, cc = md.settings, md.collision_settings
    cs.quality, cs.mass, cs.air_damping = int(os.environ.get("Q", 10)), 0.12, 1.6
    cs.tension_stiffness = cs.compression_stiffness = float(os.environ.get("TEN", 40))
    cs.shear_stiffness, cs.bending_stiffness = float(os.environ.get("TEN", 40)) / 2, float(os.environ.get("BEND", 1.5))
    cs.tension_damping = cs.compression_damping = cs.shear_damping = 4
    cs.bending_damping = 0.8
    cs.vertex_group_mass = "pin"
    cc.use_collision, cc.use_self_collision = True, os.environ.get("SELF", "0") == "1"
    cc.distance_min, cc.self_distance_min = 0.012, 0.006
    cc.collision_quality = 3
    md.point_cache.frame_start, md.point_cache.frame_end = 1, LAST
    objs[side] = o

frames = {"L": [], "R": []}
for f in range(1, LAST + 1):
    scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    for side, o in objs.items():
        frames[side].append(np.array([v.co for v in o.evaluated_get(dg).data.vertices], np.float32))
    if f % 10 == 0:
        a_ = frames["L"][-1]
        print("SIM", f, "L hem up %.2f x %.2f..%.2f" % (a_[:61, 2].mean(), a_[:, 0].min(), a_[:, 0].max()), flush=True)
    if f == int(os.environ.get("STOP", 0)):
        for side in frames:
            a = frames[side][-1]
            print("DEBUG", side, "hem up", a[:61, 2].mean().round(2), "x", a[:, 0].min().round(2), a[:, 0].max().round(2), "z", (-a[:, 1]).min().round(2), (-a[:, 1]).max().round(2))
        raise SystemExit

def take(side, a, n):
    return np.stack(frames[side][a - 1:a - 1 + n])

# how far each moment is through the draw (0 open .. 1 shut), from where the rod rings are
def closedness(side, a, n):
    out = []
    for fr in frames[side][a - 1:a - 1 + n]:
        top = fr[rings]
        x0 = np.array([panel_verts(side, OPEN)[v][0] for v in rings])
        x1 = np.array([panel_verts(side, CLOSED)[v][0] for v in rings])
        out.append(float(np.clip(((top[:, 0] - x0) / (x1 - x0)).mean(), 0, 1)))
    return np.array(out, np.float32)

np.savez(OUT,
         faces=np.array(faces, np.int32),
         close_L=take("L", T_CLOSE, SPRITE), close_R=take("R", T_CLOSE, SPRITE),
         open_L=take("L", T_OPEN, SPRITE), open_R=take("R", T_OPEN, SPRITE),
         k_close=(closedness("L", T_CLOSE, SPRITE) + closedness("R", T_CLOSE, SPRITE)) / 2,
         k_open=(closedness("L", T_OPEN, SPRITE) + closedness("R", T_OPEN, SPRITE)) / 2)
print("SAVED", OUT)
