"""
يبني بيانات التطبيق وملف الإكسل من ملفات الأسئلة في questions/

  python3 tools/build_data.py

- app/src/main/assets/www/data/*.js   ← البنك اللي جوه التطبيق

ملاحظة: الأسئلة الجديدة تتضاف في آخر الملفات عشان أرقام الأسئلة القديمة متتغيرش.
"""
import json
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
Q = ROOT / "questions"
OUT_JS = ROOT / "app/src/main/assets/www/data"



def read_rows(pattern, nfields):
    # الملف الأساسي الأول، وبعده ملفات الزيادة (*_more_*.txt) بالترتيب — عشان أرقام الأسئلة القديمة متتغيرش
    rows = []
    for f in sorted(Q.glob(pattern)) + sorted(Q.glob(pattern.replace(".txt", "_more_*.txt"))):
        for n, line in enumerate(f.read_text(encoding="utf8").splitlines(), 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = [p.strip() for p in line.split("|")]
            if len(parts) != nfields:
                sys.exit(f"❌ {f.name}:{n} فيه {len(parts)} خانات بدل {nfields}: {line[:60]}")
            if any(not p for p in parts):
                sys.exit(f"❌ {f.name}:{n} فيه خانة فاضية: {line[:60]}")
            rows.append(parts)
    return rows


def norm(s):
    return re.sub(r"[\s\u064B-\u0652ـ؟?،,.\"'()]", "", s)


def check_dupes(items, key, label):
    seen = {}
    for it in items:
        k = norm(key(it))
        if k in seen:
            print(f"⚠️  سؤال مكرر في {label}: {key(it)[:70]}")
        seen[k] = True


# ---------- مين يكسب ----------
whowins = []
for i, (cat, level, q, a, src) in enumerate(
        [r for f in ["whowins_quran.txt", "whowins_prophets.txt", "whowins_seerah.txt", "whowins_general.txt"]
         for r in read_rows(f, 5)], 1):
    whowins.append({"id": f"W{i:04d}", "q": q, "a": a, "cat": cat, "level": level, "src": src})
check_dupes(whowins, lambda x: x["q"], "مين يكسب")

# ---------- ٣ صح وواحدة غلط ----------
truths = []
for i, (cat, level, t1, t2, t3, lie, fix, src) in enumerate(read_rows("truths.txt", 8), 1):
    truths.append({"id": f"T{i:04d}", "truths": [t1, t2, t3], "lie": lie, "fix": fix, "cat": cat, "level": level, "src": src})
check_dupes(truths, lambda x: x["lie"], "صح وغلط")

# ---------- مين أنا ----------
whoami = []
for i, (cat, level, ans, c1, c2, c3, c4, c5, src) in enumerate(read_rows("whoami.txt", 9), 1):
    whoami.append({"id": f"A{i:04d}", "a": ans, "clues": [c1, c2, c3, c4, c5], "cat": cat, "level": level, "src": src})
check_dupes(whoami, lambda x: x["a"], "مين أنا")

# ---------- ملفات التطبيق ----------
OUT_JS.mkdir(parents=True, exist_ok=True)
for name, var, data in [("whowins", "BANK_WHOWINS", whowins), ("truths", "BANK_TRUTHS", truths), ("whoami", "BANK_WHOAMI", whoami)]:
    (OUT_JS / f"{name}.js").write_text(
        f"// اتعمل أوتوماتيك من questions/ بـ tools/build_data.py — متعدلش هنا\nwindow.{var} = "
        + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf8")

LEVELS = {"سهل", "متوسط", "صعب"}
for name, data in [("مين يكسب", whowins), ("صح وغلط", truths), ("مين أنا", whoami)]:
    bad = [x["id"] for x in data if x["level"] not in LEVELS]
    if bad:
        sys.exit(f"❌ درجة صعوبة غلط في {name}: {bad[:5]}")

print(f"✅ مين يكسب: {len(whowins)} | صح وغلط: {len(truths)} | مين أنا: {len(whoami)}")
