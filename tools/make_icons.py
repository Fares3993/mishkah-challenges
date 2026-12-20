"""يعمل أيقونات التطبيق من branding/logo-original.jpg

- أيقونة Adaptive (أندرويد ٨ وأحدث): خلفية بلون اللوجو + اللوجو في النص، فمفيش حواف بيضا.
- أيقونات عادية للأجهزة القديمة.
"""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parent.parent
res = root / "app/src/main/res"
src = Image.open(root / "branding/logo-original.jpg").convert("RGB")
w, h = src.size
BG = (11, 10, 8)  # لون أطراف اللوجو

DENS = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}

# ---- Adaptive foreground: ‎108dp، والجزء اللي بيبان حوالي ٧٢dp في النص
for d, k in DENS.items():
    size = round(108 * k)
    canvas = Image.new("RGB", (size, size), BG)
    logo_size = round(size * 0.80)  # الإطار البيضاوي يقع جوه الدايرة الآمنة
    logo = src.resize((logo_size, logo_size), Image.LANCZOS)
    off = (size - logo_size) // 2
    # دمج ناعم للأطراف عشان مفيش خط فاصل
    mask = Image.new("L", (logo_size, logo_size), 0)
    ImageDraw.Draw(mask).ellipse((logo_size * 0.02, logo_size * 0.02, logo_size * 0.98, logo_size * 0.98), fill=255)
    from PIL import ImageFilter
    mask = mask.filter(ImageFilter.GaussianBlur(logo_size * 0.03))
    canvas.paste(logo, (off, off), mask)
    p = res / f"mipmap-{d}"
    p.mkdir(parents=True, exist_ok=True)
    canvas.save(p / "ic_launcher_foreground.png")

    # أيقونة عادية (للأجهزة القديمة) — مربع كامل من غير شفافية
    legacy = round(48 * k)
    m = int(w * 0.11)
    src.crop((m, m, w - m, h - m)).resize((legacy, legacy), Image.LANCZOS).save(p / "ic_launcher.png")
    src.crop((m, m, w - m, h - m)).resize((legacy, legacy), Image.LANCZOS).save(p / "ic_launcher_round.png")

anydpi = res / "mipmap-anydpi-v26"
anydpi.mkdir(parents=True, exist_ok=True)
xml = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/icon_bg" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
"""
(anydpi / "ic_launcher.xml").write_text(xml, encoding="utf8")
(anydpi / "ic_launcher_round.xml").write_text(xml, encoding="utf8")

# اللوجو جوه التطبيق
src.resize((480, 480), Image.LANCZOS).save(root / "app/src/main/assets/www/logo.jpg", quality=88)

# معاينة: إزاي الأيقونة هتبان بماسك دايرة وماسك مربع مدور
fg = Image.open(res / "mipmap-xxxhdpi/ic_launcher_foreground.png")
prev = Image.new("RGB", (620, 300), (240, 240, 240))
for i, shape in enumerate(["circle", "squircle"]):
    s = 264
    crop = fg.crop((72, 72, 360, 360)).resize((s, s))  # الجزء الظاهر: ٧٢ من ١٠٨dp في النص
    mk = Image.new("L", (s, s), 0)
    if shape == "circle":
        ImageDraw.Draw(mk).ellipse((0, 0, s - 1, s - 1), fill=255)
    else:
        ImageDraw.Draw(mk).rounded_rectangle((0, 0, s - 1, s - 1), radius=70, fill=255)
    prev.paste(crop, (18 + i * 310, 18), mk)
prev.save(root / "branding/icon-preview.png")
print("done")
