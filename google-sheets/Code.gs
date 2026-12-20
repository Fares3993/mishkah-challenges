/**
 * تحديات المشكاة — سكربت جوجل شيت
 *
 * الشيت فيه ٣ تابات: "مين يكسب" و "صح وغلط" و "مين أنا".
 * التطبيق بيطلب سؤال عشوائي من الأسئلة اللي متسألتش،
 * والسكربت بيكتب تاريخ السؤال في عمود "اتسأل" وبينقل الصف لآخر الشيت.
 * لما كل الأسئلة تخلص بيمسح عمود "اتسأل" ويبدأ من الأول.
 *
 * طريقة التركيب موجودة في README.md في الريبو.
 */

var ASKED = 'اتسأل';

var TYPES = {
  whowins: {
    sheet: 'مين يكسب',
    map: function (r) {
      return { id: r['رقم'], q: r['السؤال'], a: r['الإجابة'], cat: r['التصنيف'], level: r['الصعوبة'], src: r['المصدر'] };
    }
  },
  truths: {
    sheet: 'صح وغلط',
    map: function (r) {
      return {
        id: r['رقم'],
        truths: [r['صح ١'], r['صح ٢'], r['صح ٣']].filter(notEmpty),
        lie: r['الغلط'],
        fix: r['التصحيح'],
        cat: r['التصنيف'],
        src: r['المصدر']
      };
    }
  },
  whoami: {
    sheet: 'مين أنا',
    map: function (r) {
      return {
        id: r['رقم'],
        a: r['الإجابة'],
        clues: [r['دليل ١'], r['دليل ٢'], r['دليل ٣'], r['دليل ٤'], r['دليل ٥']].filter(notEmpty),
        cat: r['التصنيف'],
        src: r['المصدر']
      };
    }
  }
};

function notEmpty(v) { return v !== '' && v !== null && v !== undefined; }

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = p.action || 'next';
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var out;
    if (action === 'next') out = nextQuestion(p.type);
    else if (action === 'stats') out = stats();
    else if (action === 'reset') out = resetType(p.type);
    else throw new Error('action غير معروف: ' + action);
    out.ok = true;
    return json(out);
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getSheet(type) {
  var cfg = TYPES[type];
  if (!cfg) throw new Error('نوع التحدي غلط: ' + type);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(cfg.sheet);
  if (!sh) throw new Error('مش لاقي تاب اسمه "' + cfg.sheet + '"');
  return sh;
}

/** يرجّع أرقام الأعمدة ويتأكد إن عمود "اتسأل" موجود */
function headersOf(sh) {
  var lastCol = sh.getLastColumn();
  var headers = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); });
  var askedIdx = headers.indexOf(ASKED);
  if (askedIdx < 0) {
    sh.getRange(1, lastCol + 1).setValue(ASKED);
    headers.push(ASKED);
    askedIdx = headers.length - 1;
  }
  return { headers: headers, askedCol: askedIdx + 1 };
}

function nextQuestion(type) {
  var sh = getSheet(type);
  var h = headersOf(sh);
  var lastRow = sh.getLastRow();
  var total = lastRow - 1;
  if (total < 1) throw new Error('التاب "' + TYPES[type].sheet + '" فاضي');

  var data = sh.getRange(2, 1, total, h.headers.length).getValues();
  var free = [];
  for (var i = 0; i < data.length; i++) {
    var rowHasContent = data[i].some(function (v, c) { return c !== h.askedCol - 1 && notEmpty(v); });
    if (rowHasContent && !notEmpty(data[i][h.askedCol - 1])) free.push(i);
  }

  var cycleReset = false;
  if (!free.length) {
    // كل الأسئلة اتسألت — نبدأ من الأول
    sh.getRange(2, h.askedCol, total, 1).clearContent();
    cycleReset = true;
    for (var j = 0; j < data.length; j++) {
      data[j][h.askedCol - 1] = '';
      if (data[j].some(notEmpty)) free.push(j);
    }
  }

  var pick = free[Math.floor(Math.random() * free.length)];
  var rowNum = pick + 2;
  var record = {};
  h.headers.forEach(function (name, c) { record[name] = data[pick][c]; });

  // علّم السؤال إنه اتسأل وانقله لآخر الشيت
  sh.getRange(rowNum, h.askedCol).setValue(new Date());
  if (rowNum !== lastRow) {
    sh.moveRows(sh.getRange(rowNum + ':' + rowNum), lastRow + 1);
  }

  var q = TYPES[type].map(record);
  if (!notEmpty(q.id)) q.id = 'row' + rowNum;
  return { question: q, remaining: free.length - 1, total: total, cycleReset: cycleReset };
}

function stats() {
  var out = {};
  Object.keys(TYPES).forEach(function (type) {
    try {
      var sh = getSheet(type);
      var h = headersOf(sh);
      var total = Math.max(0, sh.getLastRow() - 1);
      var remaining = 0;
      if (total) {
        var col = sh.getRange(2, h.askedCol, total, 1).getValues();
        col.forEach(function (r) { if (!notEmpty(r[0])) remaining++; });
      }
      out[type] = { total: total, remaining: remaining };
    } catch (e) {
      out[type] = { total: 0, remaining: 0, error: String(e.message || e) };
    }
  });
  return { stats: out };
}

function resetType(type) {
  var sh = getSheet(type);
  var h = headersOf(sh);
  var total = sh.getLastRow() - 1;
  if (total > 0) sh.getRange(2, h.askedCol, total, 1).clearContent();
  return { reset: type };
}

/** شغّلها مرة من المحرر عشان توافق على الصلاحيات وتتأكد إن التابات سليمة */
function testSetup() {
  Logger.log(JSON.stringify(stats()));
}
