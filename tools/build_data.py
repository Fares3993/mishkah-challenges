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



def read_rows(pattern, nfields, more=True):
    # الملف الأساسي الأول، وبعده ملفات الزيادة (*_more_*.txt) بالترتيب — عشان أرقام الأسئلة القديمة متتغيرش
    rows = []
    files = sorted(Q.glob(pattern)) + (sorted(Q.glob(pattern.replace(".txt", "_more_*.txt"))) if more else [])
    for f in files:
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
WHOWINS_FILES = ["whowins_quran.txt", "whowins_prophets.txt", "whowins_seerah.txt", "whowins_general.txt"]
whowins = []
for i, (cat, level, q, a, src) in enumerate(
        # الملفات الأساسية الأربعة الأول (W0001–W0580 زي نسخة 1.1)، وبعدين كل ملفات الزيادة في الآخر
        [r for f in WHOWINS_FILES for r in read_rows(f, 5, more=False)]
        + [r for f in WHOWINS_FILES for r in read_rows(f.replace(".txt", "_more_*.txt"), 5, more=False)], 1):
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

# ---------- مين الغريب؟ ----------
odd = []
for i, (cat, level, i1, i2, i3, odd_one, reason, src) in enumerate(read_rows("odd.txt", 8), 1):
    odd.append({"id": f"D{i:04d}", "items": [i1, i2, i3], "odd": odd_one, "reason": reason, "cat": cat, "level": level, "src": src})
check_dupes(odd, lambda x: "".join(sorted(x["items"])) + x["odd"], "مين الغريب")

# ---------- إيه اللي يجمعهم؟ ----------
link = []
for i, (cat, level, c1, c2, c3, ans, explain, src) in enumerate(read_rows("link.txt", 8), 1):
    link.append({"id": f"L{i:04d}", "clues": [c1, c2, c3], "a": ans, "explain": explain, "cat": cat, "level": level, "src": src})
check_dupes(link, lambda x: "".join(x["clues"]), "إيه اللي يجمعهم")

# ---------- التصنيفات ----------
# كل سؤال ليه تصنيف أساسي (بيظهر في اللعب) + تصنيفات إضافية بالكلمات، عشان الاختيار قبل اللعب.
# ترتيب CATS هو ترتيبها في التطبيق.
CATS = ["القرآن", "السيرة النبوية", "الخلفاء الراشدين", "الصحابة", "قصص الأنبياء", "قصص الحيوان", "معجزات القرآن",
        "العبادات", "العقيدة", "الآخرة", "الأحاديث", "الأخلاق", "الأذكار", "التاريخ", "العلماء", "الأماكن", "عام"]
PRIMARY = {
    "القرآن": "القرآن", "سور": "القرآن", "آيات": "القرآن", "قراء": "القرآن", "القراء": "القرآن",
    "السيرة": "السيرة النبوية", "القصص": "السيرة النبوية",
    "الصحابة": "الصحابة", "صحابة": "الصحابة", "الصحابيات": "الصحابة", "أمهات المؤمنين": "الصحابة", "آل البيت": "الصحابة",
    "الأنبياء": "قصص الأنبياء", "أقوام": "قصص الأنبياء",
    "حيوانات": "قصص الحيوان",
    "العبادات": "العبادات", "عبادات": "العبادات", "شهور": "العبادات", "أيام": "العبادات",
    "العقيدة": "العقيدة", "غيبيات": "العقيدة", "الملائكة": "العقيدة", "ملائكة": "العقيدة",
    "الآخرة": "الآخرة",
    "الأحاديث": "الأحاديث", "أحاديث": "الأحاديث", "الحديث": "الأحاديث",
    "الأخلاق": "الأخلاق", "أخلاق": "الأخلاق", "مصطلحات": "الأخلاق",
    "الأذكار": "الأذكار", "أذكار": "الأذكار",
    "التاريخ": "التاريخ", "شخصيات تاريخية": "التاريخ", "أحداث": "التاريخ",
    "العلماء": "العلماء", "علماء": "العلماء", "الكتب": "العلماء", "كتب": "العلماء",
    "الأماكن": "الأماكن", "أماكن": "الأماكن",
    "معجزات": "معجزات القرآن", "الخلفاء": "الخلفاء الراشدين",
}
EXTRA_FROM_CAT = {"أمهات المؤمنين": ["السيرة النبوية"], "آل البيت": ["السيرة النبوية"], "القصص": ["الصحابة"]}
PROPHETS = "آدم|إدريس|نوح|هود|صالح|إبراهيم|لوط|إسماعيل|إسحاق|يعقوب|يوسف|أيوب|شعيب|موسى|هارون|داود|سليمان|إلياس|اليسع|ذو الكفل|يونس|زكريا|يحيى|عيسى"
RX = {
    "الخلفاء الراشدين": r"أبو بكر|أبي بكر|أبا بكر|الصديق|عمر بن الخطاب|الفاروق|عثمان بن عفان|ذو النورين|ذي النورين|علي بن أبي طالب|الخلفاء الراشد|الخلافة الراشد",
    "قصص الأنبياء": r"(?:" + PROPHETS + r")\s*عليه(?:ما)? السلام",
    "قصص الحيوان": r"(?<![\w])(?:ال)?(?:هدهد|نمل|نملة|نحل|نحلة|حوت|حيتان|ناقة|ذئب|كلب|بقرة|فيل|غراب|عنكبوت|بعوضة|ذباب|حمار|حمير|خيل|بغال|إبل|جمل|كبش|عجل|حية|ثعبان|قردة|جراد|ضفادع|قمل|طير|سلوى|حمامة|هرة|قطة|غنم|عقرب|ماعز|الدابة)(?![\w])",
    "معجزات القرآن": r"معجز|انفلاق البحر|فلق البحر|انفلق|عصا موسى|اليد البيضاء|ناقة صالح|بردًا وسلامًا|بردا وسلاما|برداً وسلاماً|انشقاق القمر|انشق القمر|في المهد|إحياء الموتى|يحيي الموتى|أحيا الموتى|الإسراء والمعراج|رحلة الإسراء|العصا|عصا موسى|عصاه|اليد البيضاء|البحر انشق|انفلاق|فلق|الناقة|المهد(?!ي)|الأكمه|كهيئة الطير|طير من الطين|المائدة|ألان له الحديد|ألنا له الحديد|منطق الطير|عرش ملكة سبأ|عرش بلقيس|بطن الحوت|ناموا ٣٠٩|٣٠٩ سنين|الريح مسخرة|سخر له الريح|سخرنا له الريح|انشقاق القمر",
    "السيرة النبوية": r"غزوة|الهجرة النبوية|بيعة العقبة|بيعة الرضوان|صلح الحديبية|فتح مكة",
    "الصحابة": r"رضي الله عن",
    "القرآن": r"سورة",
    # 2.9: أسئلة كتير عن الآخرة والأذكار والأحاديث... كانت متصنفة تحت حاجة تانية — بنضيفلها التصنيف ده كمان
    "الآخرة": r"يوم القيامة|الآخرة|أهل الجنة|في الجنة|للجنة|الجنة ليها|أبواب الجنة|باب الجنة|جهنم|أهل النار|في النار|خازن النار|عذاب النار|عذاب القبر|الصراط|في الميزان|الموازين|الحوض|الكوثر|الشفاعة|الحشر|المحشر|البعث(?!ة)|الفردوس|الحور العين|نعيم|الزقوم",
    "الأذكار": r"أذكار|ذكر الله|سبحان الله|سبحان ربي|الحمد لله|الله أكبر|لا حول ولا قوة|أستغفر|الاستغفار|يرحمك الله|التسبيح|التحميد|التكبير|التهليل|دعاء (?:الركوب|السفر|الاستفتاح|القنوت|دخول|الخروج|النوم|الاستخارة|الكرب)|بسم الله أوله",
    "الأحاديث": r"الحديث|حديث|النبي ﷺ قال|قال النبي ﷺ|النبي ﷺ بيقول|قال رسول الله",
    "الأخلاق": r"الغيبة|النميمة|البهتان|الكذب|الصدق(?!ة)|الأمانة|الكبر(?!ى)|التواضع|الحسد|الحياء|حسن الخلق|الأخلاق|بر الوالدين|عقوق|صلة الرحم|قطيعة الرحم|الرفق|الحلم|الغضب|الظلم|إكرام الجار|حق الجار|الكرم|البخل|الصبر",
    "التاريخ": r"معركة|موقعة|الأموي|الأموية|العباسي|العباسية|الفاطمي|العثماني|المماليك|المملوكي|الصليبي|التتار|المغول|الأندلس|القسطنطينية|فتح مصر|فتح القدس|فتح بيت المقدس|الفتح الإسلامي|صلاح الدين|قطز|محمد الفاتح|طارق بن زياد",
    "العلماء": r"الإمام (?:البخاري|مسلم|مالك|الشافعي|أحمد|أبو حنيفة|أبي حنيفة|النووي|الطبري|الترمذي|ابن)|ابن كثير|ابن حجر|ابن تيمية|ابن القيم|النووي|الطبري|القرطبي|صحيح البخاري|صحيح مسلم|المذاهب|المذهب|الأئمة الأربعة|الموطأ|المسند|رياض الصالحين",
    "الأماكن": r"مسجد|المسجد|جامع|غار |غار$|جبل|ميقات|مقبرة|البقيع|عرفات|عرفة|منى|مزدلفة|الكعبة|زمزم|الصفا|المروة|قباء|الروضة|المدينة المنورة|بيت المقدس",
}
# التصنيفات دي بنشوفها في الإجابة بس (مش في السؤال كله) عشان مانلزقهاش في أسئلة السيرة كلها
ANSWER_ONLY = {"الأماكن", "العلماء", "التاريخ"}
def answer_of(x):
    if "q" in x: return x["a"]
    if "items" in x: return " ".join(x["items"]) + " " + x["odd"]
    return x["a"]
SURAH_NAME = re.compile(r"(?:سورة|خواتيم|أول|آخر)\s+\S+")
# أسامي سور على أسامي حيوانات — في أسئلة القرآن غالبًا المقصود السورة مش الحيوان
SURAH_ANIMALS = re.compile(r"(?<![\w])(?:ال)?(?:بقرة|نحل|نمل|عنكبوت|فيل)(?![\w])")

def subject(x):
    if "q" in x: return x["q"] + " " + x["a"]
    if "lie" in x: return " ".join(x["truths"]) + " " + x["lie"] + " " + x["fix"]
    if "items" in x: return " ".join(x["items"]) + " " + x["odd"]
    if x["id"][0] == "L": return x["a"]
    return x["a"]

unknown = set()
for x in whowins + truths + whoami + odd + link:
    raw = x["cat"]
    prim = PRIMARY.get(raw, "عام")
    if raw not in PRIMARY and raw not in ("عام", "متنوع", "شخصيات", "أشياء", "كون", "نباتات", "أكلات", "جسم", "الثقافة", "الأرقام"):
        unknown.add(raw)
    tags = [prim] + EXTRA_FROM_CAT.get(raw, [])
    subj = subject(x)
    for t, rx in RX.items():
        # صح وغلط: الأربع جمل ممكن يبقوا عن حاجات مختلفة، فالكلمات بتلخبط التصنيف — بنكتفي بالتصنيف الأساسي
        if "lie" in x: continue
        # أسئلة القرآن فيها "الحمد لله" و"حديث الغاشية"... دي آيات مش أذكار ولا أحاديث
        if prim == "القرآن" and t in ("الأذكار", "الأحاديث"): continue
        base = answer_of(x) if t in ANSWER_ONLY else subj
        text = base if t == "القرآن" else SURAH_NAME.sub(" ", base)
        if t == "قصص الحيوان" and prim == "القرآن": text = SURAH_ANIMALS.sub(" ", text)
        if re.search(rx, text) and t not in tags:
            tags.append(t)
    x["cat"] = prim
    x["tags"] = [c for c in CATS if c in tags]
if unknown:
    print("⚠️  تصنيفات مش معروفة (اتحطت في عام):", ", ".join(sorted(unknown)))


# ---------- الأسئلة المتوقفة ----------
# questions/retired.txt: أرقام أسئلة مابتطلعش في اللعب تاني (إلا عند اللي كانت اتسألت عنده، عشان يقدر يرجّعها)
RET = Q / "retired.txt"
retired = set()
if RET.exists():
    retired = {l.strip() for l in RET.read_text(encoding="utf8").splitlines() if l.strip() and not l.startswith("#")}
allx = {x["id"]: x for x in whowins + truths + whoami + odd + link}
miss = [i for i in retired if i not in allx]
if miss:
    sys.exit(f"❌ أرقام في retired.txt مش موجودة: {miss[:10]}")
for i in retired:
    allx[i]["off"] = 1

# ---------- حماية أرقام الأسئلة ----------
# questions/ids.lock فيه رقم كل سؤال اتنشر. لو رقم قديم بقى بيشاور على سؤال تاني، البناء يقف
# عشان الأسئلة اللي اتسألت عند الناس متتلخبطش بعد التحديث.
LOCK = Q / "ids.lock"
def lock_key(x):
    if "items" in x: return norm("".join(x["items"]) + x["odd"])
    if x["id"][0] == "L": return norm("".join(x["clues"]))
    return norm(x.get("q") or x.get("lie") or x.get("a"))
cur = {x["id"]: lock_key(x) for x in whowins + truths + whoami + odd + link}
if LOCK.exists():
    old = json.loads(LOCK.read_text(encoding="utf8"))
    broken = [i for i, k in old.items() if cur.get(i) != k]
    if broken:
        sys.exit(f"❌ أرقام أسئلة قديمة اتغيرت ({len(broken)}): {broken[:10]} — ضيف الأسئلة الجديدة في ملفات _more_ في الآخر بس")
    old.update({i: k for i, k in cur.items() if i not in old})
    cur = old
LOCK.write_text(json.dumps(cur, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf8")

# ---------- ملفات التطبيق ----------
OUT_JS.mkdir(parents=True, exist_ok=True)
for name, var, data in [("whowins", "BANK_WHOWINS", whowins), ("truths", "BANK_TRUTHS", truths), ("whoami", "BANK_WHOAMI", whoami),
                         ("odd", "BANK_ODD", odd), ("link", "BANK_LINK", link)]:
    (OUT_JS / f"{name}.js").write_text(
        f"// اتعمل أوتوماتيك من questions/ بـ tools/build_data.py — متعدلش هنا\nwindow.{var} = "
        + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf8")

LEVELS = {"سهل", "متوسط", "صعب"}
for name, data in [("مين يكسب", whowins), ("صح وغلط", truths), ("مين أنا", whoami), ("مين الغريب", odd), ("إيه اللي يجمعهم", link)]:
    bad = [x["id"] for x in data if x["level"] not in LEVELS]
    if bad:
        sys.exit(f"❌ درجة صعوبة غلط في {name}: {bad[:5]}")

live = lambda d: sum(1 for x in d if not x.get("off"))
print(f"✅ شغالين في اللعب — مين يكسب: {live(whowins)} | صح وغلط: {live(truths)} | مين أنا: {live(whoami)} | الصياد: {live(odd)} | كلمة السر: {live(link)} (متوقف: {len(retired)})")
