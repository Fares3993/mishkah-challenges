/* تحديات المشكاة — منطق التطبيق كله */
(function () {
  'use strict';

  // ---------- الإعدادات والتخزين ----------
  const TYPES = {
    whowins: {
      title: 'مين يكسب',
      emoji: '🏆',
      desc: 'سؤال وإجابة — اللي يجاوب صح ياخد نقطة واللي يغلط يتخصم منه',
      bank: () => window.BANK_WHOWINS || []
    },
    truths: {
      title: '٣ صح وواحدة غلط',
      emoji: '⚖️',
      desc: '٤ جمل، واحدة بس فيهم غلط — طلّعها وقول الصح',
      bank: () => window.BANK_TRUTHS || []
    },
    whoami: {
      title: 'مين أنا؟',
      emoji: '🕵️',
      desc: 'أدلة بتظهر واحدة ورا التانية لحد ما حد يعرف الشخصية',
      bank: () => window.BANK_WHOAMI || []
    }
  };

  const store = {
    get(k, def) {
      try { const v = localStorage.getItem('mishkah_' + k); return v == null ? def : JSON.parse(v); }
      catch (e) { return def; }
    },
    set(k, v) { localStorage.setItem('mishkah_' + k, JSON.stringify(v)); }
  };

  const app = document.getElementById('app');
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const toArabicNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

  let toastTimer;
  function toast(msg, ms) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, ms || 2600);
  }

  function shuffle(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ---------- الإنترنت (جوجل شيت) ----------
  let cbCounter = 0;
  const pending = {};
  window.__httpCb = function (id, ok, body) {
    const p = pending[id];
    if (!p) return;
    delete pending[id];
    ok ? p.resolve(body) : p.reject(new Error(body || 'network error'));
  };

  function httpGet(url) {
    if (window.AndroidBridge && window.AndroidBridge.httpGet) {
      return new Promise((resolve, reject) => {
        const id = 'cb' + (++cbCounter);
        pending[id] = { resolve, reject };
        window.AndroidBridge.httpGet(url, id);
        setTimeout(() => { if (pending[id]) { delete pending[id]; reject(new Error('timeout')); } }, 45000);
      });
    }
    return fetch(url, { redirect: 'follow' }).then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    });
  }

  function sheetUrl() { return (store.get('sheetUrl', '') || '').trim(); }
  function withParams(url, params) {
    const q = Object.keys(params).map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&');
    return url + (url.indexOf('?') >= 0 ? '&' : '?') + q;
  }

  async function sheetCall(params) {
    const txt = await httpGet(withParams(sheetUrl(), params));
    let j;
    try { j = JSON.parse(txt); } catch (e) { throw new Error('الرد مش JSON — اتأكد إن اللينك هو لينك الـ Web App وإن الوصول "Anyone"'); }
    if (!j.ok) throw new Error(j.error || 'خطأ من جوجل شيت');
    return j;
  }

  // ---------- مصدر الأسئلة ----------
  function localNext(type) {
    const bank = TYPES[type].bank();
    if (!bank.length) throw new Error('مفيش أسئلة في البنك');
    let used = store.get('used_' + type, []);
    const usedSet = new Set(used);
    let pool = bank.filter((q) => !usedSet.has(q.id));
    let cycleReset = false;
    if (!pool.length) { used = []; pool = bank; cycleReset = true; }
    const q = pool[Math.floor(Math.random() * pool.length)];
    used.push(q.id);
    store.set('used_' + type, used);
    return { q, remaining: pool.length - 1, total: bank.length, source: 'local', cycleReset };
  }

  async function nextQuestion(type) {
    if (sheetUrl()) {
      try {
        const j = await sheetCall({ action: 'next', type });
        return { q: j.question, remaining: j.remaining, total: j.total, source: 'sheet', cycleReset: j.cycleReset };
      } catch (e) {
        toast('مقدرتش أوصل لجوجل شيت (' + e.message + ') — جبت سؤال من البنك اللي جوه التطبيق', 4500);
      }
    }
    return localNext(type);
  }

  // ---------- مودال تأكيد ----------
  function confirmBox(msg, yesText, noText) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);display:grid;place-items:center;z-index:60;padding:20px';
      wrap.innerHTML = '<div class="panel" style="max-width:420px;width:100%;margin:0">' +
        '<p style="margin:0 0 14px;font-size:18px;font-weight:700">' + esc(msg) + '</p>' +
        '<div style="display:flex;gap:10px"><button class="btn primary" style="flex:1" data-y>' + esc(yesText || 'أيوه') + '</button>' +
        '<button class="btn" style="flex:1" data-n>' + esc(noText || 'لأ') + '</button></div></div>';
      document.body.appendChild(wrap);
      const done = (v) => { wrap.remove(); modalOpen = null; resolve(v); };
      wrap.querySelector('[data-y]').onclick = () => done(true);
      wrap.querySelector('[data-n]').onclick = () => done(false);
      wrap.onclick = (e) => { if (e.target === wrap) done(false); };
      modalOpen = () => done(false);
    });
  }
  let modalOpen = null;

  // ---------- التنقل ----------
  let screen = 'home';
  let setupType = null;
  let game = null;

  window.handleBack = function () {
    if (modalOpen) { modalOpen(); return true; }
    if (screen === 'home') return false;
    if (screen === 'game') { quitGame(); return true; }
    if (screen === 'setup' || screen === 'settings' || screen === 'results') { go('home'); return true; }
    return false;
  };

  function go(s) { screen = s; render(); window.scrollTo(0, 0); }

  function render() {
    if (screen === 'home') return renderHome();
    if (screen === 'setup') return renderSetup();
    if (screen === 'game') return renderGame();
    if (screen === 'results') return renderResults();
    if (screen === 'settings') return renderSettings();
  }

  // ---------- الرئيسية ----------
  function renderHome() {
    const online = !!sheetUrl();
    app.innerHTML =
      '<div class="hero"><img src="logo.jpg" alt="المشكاة"><p style="margin-top:10px">تحديات دينية — تحدي وهزار وفايدة</p></div>' +
      '<div class="challenge-list">' +
      Object.keys(TYPES).map((k) =>
        '<button class="challenge" data-type="' + k + '"><span class="emoji">' + TYPES[k].emoji + '</span>' +
        '<span><b>' + TYPES[k].title + '</b><small>' + TYPES[k].desc + '</small></span></button>').join('') +
      '</div>' +
      '<div class="home-actions"><button class="btn" id="settingsBtn">⚙️ الإعدادات وجوجل شيت</button></div>' +
      '<div class="source-pill"><span class="dot ' + (online ? 'on' : '') + '"></span>' +
      (online ? 'الأسئلة جاية من جوجل شيت' : 'الأسئلة من البنك اللي جوه التطبيق') + '</div>';

    app.querySelectorAll('.challenge').forEach((b) => {
      b.onclick = () => { setupType = b.dataset.type; go('setup'); };
    });
    document.getElementById('settingsBtn').onclick = () => go('settings');
  }

  // ---------- تجهيز التحدي ----------
  function renderSetup() {
    const T = TYPES[setupType];
    const players = store.get('players', ['أنا', 'أخويا']);
    let selected = store.get('selected', players.slice(0, 2)).filter((p) => players.indexOf(p) >= 0);
    const count = store.get('count', 10);

    app.innerHTML =
      '<div class="topbar"><button class="icon-btn" id="back">→</button><h2>' + T.emoji + ' ' + T.title + '</h2></div>' +
      '<div class="panel"><h3>مين بيلاعب مين؟</h3>' +
      '<div class="chips" id="chips"></div>' +
      '<div class="add-row"><input id="newName" placeholder="اسم لاعب جديد" maxlength="20"><button class="btn primary" id="addBtn">إضافة</button></div>' +
      '<p class="hint">دوس على الاسم عشان تختاره. دوسة طويلة تمسحه من القائمة.</p></div>' +
      '<div class="panel"><h3>عدد الأسئلة</h3><div class="seg" id="seg">' +
      [5, 10, 15, 20, 30, 0].map((n) => '<button data-n="' + n + '" class="' + (n === count ? 'on' : '') + '">' + (n ? toArabicNum(n) : 'مفتوح') + '</button>').join('') +
      '</div></div>' +
      '<div class="spacer"></div>' +
      '<button class="btn primary block" id="start" style="font-size:20px;min-height:58px">يلا نبدأ</button>';

    const chips = document.getElementById('chips');
    function drawChips() {
      chips.innerHTML = players.map((p) =>
        '<button class="chip ' + (selected.indexOf(p) >= 0 ? 'on' : '') + '" data-p="' + esc(p) + '">' + esc(p) + '</button>').join('');
      chips.querySelectorAll('.chip').forEach((c) => {
        const name = c.dataset.p;
        let pressTimer = null, longPressed = false;
        c.addEventListener('touchstart', () => { longPressed = false; pressTimer = setTimeout(() => { longPressed = true; removePlayer(name); }, 650); }, { passive: true });
        c.addEventListener('touchend', () => clearTimeout(pressTimer));
        c.addEventListener('touchmove', () => clearTimeout(pressTimer), { passive: true });
        c.addEventListener('contextmenu', (e) => { e.preventDefault(); removePlayer(name); });
        c.onclick = () => {
          if (longPressed) return;
          const i = selected.indexOf(name);
          if (i >= 0) selected.splice(i, 1); else selected.push(name);
          store.set('selected', selected);
          drawChips();
        };
      });
      document.getElementById('start').disabled = selected.length < 1;
    }
    async function removePlayer(name) {
      if (!(await confirmBox('تمسح "' + name + '" من قائمة اللاعبين؟', 'امسح', 'لأ'))) return;
      players.splice(players.indexOf(name), 1);
      selected = selected.filter((p) => p !== name);
      store.set('players', players); store.set('selected', selected);
      drawChips();
    }
    function addPlayer() {
      const inp = document.getElementById('newName');
      const name = inp.value.trim();
      if (!name) return;
      if (players.indexOf(name) < 0) players.push(name);
      if (selected.indexOf(name) < 0) selected.push(name);
      store.set('players', players); store.set('selected', selected);
      inp.value = '';
      drawChips();
    }
    drawChips();
    document.getElementById('addBtn').onclick = addPlayer;
    document.getElementById('newName').onkeydown = (e) => { if (e.key === 'Enter') addPlayer(); };
    document.getElementById('back').onclick = () => go('home');
    document.querySelectorAll('#seg button').forEach((b) => {
      b.onclick = () => {
        store.set('count', +b.dataset.n);
        document.querySelectorAll('#seg button').forEach((x) => x.classList.toggle('on', x === b));
      };
    });
    document.getElementById('start').onclick = () => {
      if (!selected.length) return toast('اختار لاعب واحد على الأقل');
      startGame(setupType, selected.slice(), store.get('count', 10));
    };
  }

  // ---------- اللعب ----------
  function startGame(type, names, limit) {
    game = {
      type,
      players: names.map((n) => ({ name: n, score: 0 })),
      history: [],
      limit,
      asked: 0,
      q: null,
      revealed: false,
      cluesShown: 1,
      order: null,
      loading: false,
      info: null
    };
    go('game');
    loadNext();
  }

  async function loadNext() {
    if (game.limit && game.asked >= game.limit) { go('results'); return; }
    game.loading = true;
    game.revealed = false;
    renderGame();
    try {
      const r = await nextQuestion(game.type);
      game.q = r.q;
      game.info = r;
      game.asked++;
      game.cluesShown = 1;
      game.order = game.type === 'truths'
        ? shuffle([...(r.q.truths || []).map((t) => ({ text: t, lie: false })), { text: r.q.lie, lie: true }])
        : null;
      if (r.cycleReset) toast('خلصت كل أسئلة البنك — رجعنا من الأول 🔄', 3500);
    } catch (e) {
      toast('حصلت مشكلة: ' + e.message, 4000);
    }
    game.loading = false;
    renderGame();
  }

  function score(i, d) {
    game.players[i].score += d;
    game.history.push({ i, d });
    renderGame(i);
  }

  function undo() {
    const h = game.history.pop();
    if (!h) return toast('مفيش حاجة ترجعها');
    game.players[h.i].score -= h.d;
    renderGame();
    toast('اتلغت آخر نقطة (' + game.players[h.i].name + ')');
  }

  async function quitGame() {
    if (await confirmBox('تنهي التحدي وتشوف النتيجة؟', 'أيوه، النتيجة', 'كمّل')) go('results');
  }

  function renderGame(bumped) {
    if (!game) return go('home');
    const g = game;
    const T = TYPES[g.type];
    const max = Math.max.apply(null, g.players.map((p) => p.score));
    const someoneLeads = g.players.length > 1 && g.players.filter((p) => p.score === max).length === 1;

    let board = '<div class="scoreboard">' + g.players.map((p, i) =>
      '<div class="player ' + (someoneLeads && p.score === max ? 'leader' : '') + '">' +
      '<div class="name">' + esc(p.name) + '</div>' +
      '<div class="score ' + (p.score < 0 ? 'neg' : '') + (bumped === i ? ' bump' : '') + '">' + String(p.score).replace('-', '−') + '</div>' +
      '<div class="acts"><button class="plus" data-i="' + i + '" data-d="1">+١</button><button class="minus" data-i="' + i + '" data-d="-1">−١</button></div>' +
      '</div>').join('') + '</div>';

    const counter = g.limit ? ('سؤال ' + toArabicNum(g.asked) + ' من ' + toArabicNum(g.limit)) : ('سؤال ' + toArabicNum(g.asked));
    let body = '';
    let controls = '';

    if (g.loading || !g.q) {
      body = '<div class="qcard loading"><div style="text-align:center"><div class="spinner" style="margin:0 auto 10px"></div>بنجيب السؤال...</div></div>';
    } else if (g.type === 'whowins') {
      body = '<div class="qcard"><div class="qtext">' + esc(g.q.q) + '</div>' +
        (g.revealed ? '<div class="answer"><span class="lbl">الإجابة</span>' + esc(g.q.a) + '</div>' + srcLine(g.q) : '') + '</div>';
      controls = g.revealed
        ? '<button class="btn primary" id="next">السؤال اللي بعده ←</button>'
        : '<button class="btn primary" id="reveal">👁 اكشف الإجابة</button><button class="btn ghost" id="next">تخطّي</button>';
    } else if (g.type === 'truths') {
      body = '<div class="qcard"><div class="qmeta" style="margin-bottom:12px"><span>واحدة بس من دول غلط... هي أنهي؟</span></div><div class="stmts">' +
        g.order.map((s, i) =>
          '<div class="stmt ' + (g.revealed ? (s.lie ? 'lie' : 'truth') : '') + '"><span class="num">' + toArabicNum(i + 1) + '</span><span>' + esc(s.text) + '</span></div>').join('') +
        '</div>' +
        (g.revealed ? '<div class="answer fix"><span class="lbl">الصح</span>' + esc(g.q.fix) + '</div>' + srcLine(g.q) : '') + '</div>';
      controls = g.revealed
        ? '<button class="btn primary" id="next">السؤال اللي بعده ←</button>'
        : '<button class="btn primary" id="reveal">👁 اكشف الغلط</button><button class="btn ghost" id="next">تخطّي</button>';
    } else if (g.type === 'whoami') {
      const clues = g.q.clues || [];
      const shown = g.revealed ? clues.length : g.cluesShown;
      body = '<div class="qcard"><div class="qmeta" style="margin-bottom:12px"><span>دليل ' + toArabicNum(Math.min(shown, clues.length)) + ' من ' + toArabicNum(clues.length) + '</span></div><div class="clues">' +
        clues.slice(0, shown).map((c, i) => '<div class="clue"><span class="num">' + toArabicNum(i + 1) + '</span><span>' + esc(c) + '</span></div>').join('') +
        '</div>' +
        (g.revealed ? '<div class="answer"><span class="lbl">أنا...</span>' + esc(g.q.a) + '</div>' + srcLine(g.q) : '') + '</div>';
      if (g.revealed) controls = '<button class="btn primary" id="next">السؤال اللي بعده ←</button>';
      else controls = (shown < clues.length ? '<button class="btn primary" id="clue">💡 الدليل اللي بعده</button>' : '') +
        '<button class="btn ' + (shown < clues.length ? '' : 'primary') + '" id="reveal">👁 اكشف الإجابة</button>';
    }

    app.innerHTML =
      '<div class="topbar"><button class="icon-btn" id="quit">✕</button><h2>' + T.emoji + ' ' + T.title + '</h2></div>' +
      board +
      '<div class="qmeta"><span>' + counter + '</span>' + (g.q && !g.loading && g.q.cat ? '<span class="tag">' + esc(g.q.cat) + '</span>' : '') + '</div>' +
      body +
      '<div class="controls">' + controls + '</div>' +
      '<div class="spacer"></div>' +
      '<div class="footer-row"><button class="btn" id="undo">↶ تراجع عن آخر نقطة</button><button class="btn danger" id="end">إنهاء التحدي</button></div>';

    app.querySelectorAll('.acts button').forEach((b) => { b.onclick = () => score(+b.dataset.i, +b.dataset.d); });
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
    on('reveal', () => { g.revealed = true; renderGame(); });
    on('clue', () => { g.cluesShown++; renderGame(); });
    on('next', () => loadNext());
    on('undo', undo);
    on('end', quitGame);
    on('quit', quitGame);
  }

  function srcLine(q) {
    return q.src ? '<div class="src">📖 المصدر: ' + esc(q.src) + '</div>' : '';
  }

  // ---------- النتيجة ----------
  function renderResults() {
    if (!game) return go('home');
    const ranked = game.players.slice().sort((a, b) => b.score - a.score);
    const top = ranked[0];
    const tie = ranked.length > 1 && ranked[1].score === top.score;
    app.innerHTML =
      '<div class="winner"><div class="trophy">' + (tie ? '🤝' : '🏆') + '</div>' +
      '<h1>' + (tie ? 'تعادل!' : esc(top.name)) + '</h1><p>' + (tie ? 'محدش كسب المرة دي' : 'كسب التحدي') + '</p></div>' +
      '<div class="panel">' + ranked.map((p, i) =>
        '<div class="rank ' + (i === 0 && !tie ? 'first' : '') + '"><span class="pos">' + toArabicNum(i + 1) + '</span><span class="nm">' + esc(p.name) +
        '</span><span class="pts">' + String(p.score).replace('-', '−') + '</span></div>').join('') +
      '<p class="hint">اتسأل ' + toArabicNum(game.asked) + ' سؤال في ' + TYPES[game.type].title + '</p></div>' +
      '<div class="spacer"></div>' +
      '<div class="controls"><button class="btn primary" id="again">نلعب تاني</button><button class="btn" id="home">الرئيسية</button></div>';
    document.getElementById('again').onclick = () => startGame(game.type, game.players.map((p) => p.name), game.limit);
    document.getElementById('home').onclick = () => go('home');
  }

  // ---------- الإعدادات ----------
  function renderSettings() {
    const url = sheetUrl();
    const localStats = Object.keys(TYPES).map((k) => {
      const total = TYPES[k].bank().length;
      const used = Math.min(store.get('used_' + k, []).length, total);
      return '<div class="stat"><b>' + toArabicNum(total - used) + '</b><span>' + TYPES[k].title + '<br>فاضل من ' + toArabicNum(total) + '</span></div>';
    }).join('');

    app.innerHTML =
      '<div class="topbar"><button class="icon-btn" id="back">→</button><h2>⚙️ الإعدادات</h2></div>' +
      '<div class="panel"><h3>ربط جوجل شيت</h3>' +
      '<p class="hint" style="margin:0 0 10px">حط لينك الـ Web App اللي طلع من Apps Script (بيبدأ بـ https://script.google.com/macros/s/...). سيبه فاضي عشان تستخدم الأسئلة اللي جوه التطبيق.</p>' +
      '<input id="url" dir="ltr" placeholder="https://script.google.com/macros/s/.../exec" value="' + esc(url) + '">' +
      '<div class="controls"><button class="btn primary" id="save">حفظ</button><button class="btn" id="test">اختبار الاتصال</button></div>' +
      '<div id="sheetStats"></div></div>' +
      '<div class="panel"><h3>البنك اللي جوه التطبيق</h3><p class="hint" style="margin:0">ده اللي بيتستخدم لو مفيش لينك جوجل شيت أو مفيش نت. الأسئلة اللي اتسألت مبتتكررش لحد ما البنك يخلص.</p>' +
      '<div class="stats">' + localStats + '</div>' +
      '<div class="controls"><button class="btn danger" id="resetLocal">ابدأ البنك المحلي من الأول</button></div></div>' +
      '<p class="hint" style="text-align:center">تحديات المشكاة — الإصدار ١٫٠</p>';

    document.getElementById('back').onclick = () => go('home');
    document.getElementById('save').onclick = () => {
      store.set('sheetUrl', document.getElementById('url').value.trim());
      toast(sheetUrl() ? 'اتحفظ ✅ — الأسئلة هتيجي من جوجل شيت' : 'اتحفظ — هنستخدم البنك اللي جوه التطبيق');
    };
    document.getElementById('test').onclick = async () => {
      const v = document.getElementById('url').value.trim();
      if (!v) return toast('حط اللينك الأول');
      store.set('sheetUrl', v);
      const box = document.getElementById('sheetStats');
      box.innerHTML = '<div class="loading" style="min-height:80px"><div class="spinner"></div></div>';
      try {
        const j = await sheetCall({ action: 'stats' });
        box.innerHTML = '<p class="hint" style="color:#8BF0B8">✅ متوصل بجوجل شيت</p><div class="stats">' +
          Object.keys(TYPES).map((k) => {
            const s = (j.stats || {})[k] || { total: 0, remaining: 0 };
            return '<div class="stat"><b>' + toArabicNum(s.remaining) + '</b><span>' + TYPES[k].title + '<br>فاضل من ' + toArabicNum(s.total) + '</span></div>';
          }).join('') + '</div>';
      } catch (e) {
        box.innerHTML = '<p class="hint" style="color:#FFB3AC">❌ ' + esc(e.message) + '</p>';
      }
    };
    document.getElementById('resetLocal').onclick = async () => {
      if (!(await confirmBox('ترجّع كل أسئلة البنك المحلي كأنها متسألتش؟', 'أيوه', 'لأ'))) return;
      Object.keys(TYPES).forEach((k) => store.set('used_' + k, []));
      renderSettings();
      toast('رجعنا من الأول');
    };
  }

  render();
})();
