"""
يبني بيانات التطبيق وملف الإكسل من ملفات الأسئلة في questions/

  python3 tools/build_data.py

- app/src/main/assets/www/data/*.js   ← البنك اللي جوه التطبيق
- google-sheets/بنك_أسئلة_المشكاة.xlsx ← ارفعه على جوجل شيت
- google-sheets/csv/*.csv

ملاحظة: الأسئلة الجديدة تتضاف في آخر الملفات عشان أرقام الأسئلة القديمة متتغيرش.
"""
import csv
import json
import re
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.table import Table, TableStyleInfo

ROOT = Path(__file__).resolve().parent.parent
Q = ROOT / "questions"
OUT_JS = ROOT / "app/src/main/assets/www/data"
OUT_SHEETS = ROOT / "google-sheets"

AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")


def read_rows(pattern, nfields):
    rows = []
    for f in sorted(Q.glob(pattern)):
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
for i, (cat, t1, t2, t3, lie, fix, src) in enumerate(read_rows("truths.txt", 7), 1):
    truths.append({"id": f"T{i:04d}", "truths": [t1, t2, t3], "lie": lie, "fix": fix, "cat": cat, "src": src})
check_dupes(truths, lambda x: x["lie"], "صح وغلط")

# ---------- مين أنا ----------
whoami = []
for i, (cat, ans, c1, c2, c3, c4, c5, src) in enumerate(read_rows("whoami.txt", 8), 1):
    whoami.append({"id": f"A{i:04d}", "a": ans, "clues": [c1, c2, c3, c4, c5], "cat": cat, "src": src})
check_dupes(whoami, lambda x: x["a"], "مين أنا")

# ---------- ملفات التطبيق ----------
OUT_JS.mkdir(parents=True, exist_ok=True)
for name, var, data in [("whowins", "BANK_WHOWINS", whowins), ("truths", "BANK_TRUTHS", truths), ("whoami", "BANK_WHOAMI", whoami)]:
    (OUT_JS / f"{name}.js").write_text(
        f"// اتعمل أوتوماتيك من questions/ بـ tools/build_data.py — متعدلش هنا\nwindow.{var} = "
        + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf8")

# ---------- الإكسل وملفات CSV ----------
sheets = [
    ("مين يكسب", ["رقم", "السؤال", "الإجابة", "التصنيف", "الصعوبة", "المصدر", "اتسأل"],
     [[x["id"], x["q"], x["a"], x["cat"], x["level"], x["src"], ""] for x in whowins],
     [9, 60, 40, 12, 10, 30, 18]),
    ("صح وغلط", ["رقم", "صح ١", "صح ٢", "صح ٣", "الغلط", "التصحيح", "التصنيف", "المصدر", "اتسأل"],
     [[x["id"], *x["truths"], x["lie"], x["fix"], x["cat"], x["src"], ""] for x in truths],
     [9, 38, 38, 38, 38, 45, 12, 28, 18]),
    ("مين أنا", ["رقم", "الإجابة", "دليل ١", "دليل ٢", "دليل ٣", "دليل ٤", "دليل ٥", "التصنيف", "المصدر", "اتسأل"],
     [[x["id"], x["a"], *x["clues"], x["cat"], x["src"], ""] for x in whoami],
     [9, 24, 40, 40, 40, 40, 40, 14, 30, 18]),
]

wb = Workbook()
wb.remove(wb.active)
head_fill = PatternFill("solid", fgColor="1F2B25")
head_font = Font(bold=True, color="F0CF7A", size=12)
csv_dir = OUT_SHEETS / "csv"
csv_dir.mkdir(parents=True, exist_ok=True)
for idx, (title, headers, rows, widths) in enumerate(sheets):
    ws = wb.create_sheet(title)
    ws.sheet_view.rightToLeft = True
    ws.append(headers)
    for r in rows:
        ws.append(r)
    for c, w in enumerate(widths, 1):
        ws.column_dimensions[ws.cell(1, c).column_letter].width = w
    for cell in ws[1]:
        cell.fill = head_fill
        cell.font = head_font
        cell.alignment = Alignment(horizontal="center", vertical="center")
    for row in ws.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(wrap_text=True, vertical="top", horizontal="right")
    ws.freeze_panes = "B2"
    with open(csv_dir / f"{['whowins', 'truths', 'whoami'][idx]}.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(headers)
        w.writerows(rows)

xlsx = OUT_SHEETS / "بنك_أسئلة_المشكاة.xlsx"
wb.save(xlsx)

print(f"✅ مين يكسب: {len(whowins)} | صح وغلط: {len(truths)} | مين أنا: {len(whoami)}")
print(f"   {xlsx.relative_to(ROOT)}")
