"""Joins rendered frames into an H.264 MP4 with Blender's own ffmpeg.

Run:  blender -b -P blender/encode.py -- frames_dir out.mp4
"""
import bpy, os, sys

folder, out = [os.path.abspath(a) for a in sys.argv[sys.argv.index("--") + 1:]]
files = sorted(f for f in os.listdir(folder) if f.endswith(".png"))
assert files, "no frames in " + folder
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
first = bpy.data.images.load(os.path.join(folder, files[0]))
scene.render.resolution_x, scene.render.resolution_y = first.size
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, len(files)
ed = scene.sequence_editor_create()
if hasattr(bpy.context, "workspace") and hasattr(bpy.context.workspace, "sequencer_scene"):
    bpy.context.workspace.sequencer_scene = scene
strip = ed.strips.new_image("frames", os.path.join(folder, files[0]), 1, 1)
for f in files[1:]:
    strip.elements.append(f)
strip.frame_final_duration = len(files)
scene.view_settings.view_transform = "Standard"  # frames are already graded
im = scene.render.image_settings
if hasattr(im, "media_type"):
    im.media_type = "VIDEO"
im.file_format = "FFMPEG"
ff = scene.render.ffmpeg
ff.format, ff.codec, ff.constant_rate_factor = "MPEG4", "H264", "HIGH"
ff.gopsize = 12
scene.render.filepath = out
bpy.ops.render.render(animation=True)
print("ENCODED", out, os.path.getsize(out))
