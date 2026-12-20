"""يعمل أيقونات التطبيق من branding/logo-original.jpg"""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parent.parent
src = Image.open(root / "branding/logo-original.jpg").convert("RGB")
w, h = src.size
# قص حوالين الإطار البيضاوي عشان اللوجو يكبر في الأيقونة
m = int(w * 0.11)
icon = src.crop((m, m, w - m, h - m))

def rounded(img, size, radius_ratio=0.22):
    img = img.resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), radius=int(size * 4 * radius_ratio), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = img.convert("RGBA"); out.putalpha(mask)
    return out

for d, s in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
    p = root / f"app/src/main/res/mipmap-{d}"; p.mkdir(parents=True, exist_ok=True)
    rounded(icon, s).save(p / "ic_launcher.png")
    rounded(icon, s, 0.5).save(p / "ic_launcher_round.png")

# اللوجو جوه التطبيق (كامل)
src.resize((480, 480), Image.LANCZOS).save(root / "app/src/main/assets/www/logo.jpg", quality=88)
rounded(icon, 512).save(root / "branding/icon-512.png")
print("done")
