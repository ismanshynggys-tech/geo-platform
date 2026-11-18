# Compose scene layers (plate + overlays) and the paper overlay into a small preview JPG.
import sys
from PIL import Image, ImageChops
out, *layers = sys.argv[1:]
a = Image.open(f"assets/art/{layers[0]}").convert("RGBA")
for n in layers[1:]:
    a.alpha_composite(Image.open(f"assets/art/{n}").convert("RGBA"))
a = a.convert("RGB")
W, H = a.size
crop = a.crop(((W - W * 1920 // 2400) // 2, (H - H * 1920 // 2400) // 2, (W + W * 1920 // 2400) // 2, (H + H * 1920 // 2400) // 2)) if W == 2400 else a
crop = crop.resize((1920, 1080))
try:
    paper = Image.open("assets/art/paper_overlay.jpg").convert("RGB")
    crop = ImageChops.multiply(crop, paper)
except FileNotFoundError:
    pass
crop.resize((1280, 720)).save(out, quality=88)
