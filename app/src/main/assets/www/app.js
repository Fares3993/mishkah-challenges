/* تحديات المشكاة — منطق التطبيق */
(function () {
  'use strict';

  // ريبو التطبيق على GitHub — منه بنعرف لو فيه نسخة جديدة
  const RELEASES_API = 'https://api.github.com/repos/Fares3993/mishkah-challenges/releases/latest';

  // ---------- أيقونات ----------
  const I = {
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a4 4 0 0 0 6 0L5 7zM19 7l-3 7a4 4 0 0 0 6 0l-3-7z"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    back: '<path d="M9 6l6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    redo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
    next: '<path d="M15 6l-6 6 6 6"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/>',
    src: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/>',
    chev: '<path d="M15 6l-6 6 6 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
    odd: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><circle cx="17.5" cy="17.5" r="3.5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'
  };
  const ic = (n, cls) => '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + I[n] + '</svg>';

  // ---------- التحديات ----------
  const TYPES = {
    whowins: { title: 'مين يكسب', icon: 'trophy', desc: 'سؤال وإجابة — صح بنقطة وغلط بخصم', bank: () => window.BANK_WHOWINS || [] },
    truths: { title: 'صح وغلط', icon: 'scale', desc: '٤ جمل، طلّع الغلطة وصححها', bank: () => window.BANK_TRUTHS || [] },
    whoami: { title: 'مين أنا؟', icon: 'search', desc: 'أدلة بتظهر واحد ورا التاني', bank: () => window.BANK_WHOAMI || [] },
    odd: { title: 'الصياد', icon: 'odd', desc: '٤ حاجات، اصطاد الغريب اللي ملوش مكان وسطهم', bank: () => window.BANK_ODD || [] },
    link: { title: 'كلمة السر', icon: 'link', desc: '٣ أدلة، اعرف الرابط اللي بينهم', bank: () => window.BANK_LINK || [] },
    // الخلطة مالهاش بنك لوحدها: بتسحب من بنوك التحديات التانية وبتعلّم السؤال هناك إنه اتسأل
    mix: { title: 'المراجعة النهائية', icon: 'shuffle', desc: 'سؤال من كل تحدي — بترتيب عشوائي', mix: true, bank: () => [] }
  };
  const BASE = Object.keys(TYPES).filter((k) => !TYPES[k].mix);
  const LEVELS = [
    { key: 'سهل', cls: 'e', dots: 1 },
    { key: 'متوسط', cls: 'm', dots: 2 },
    { key: 'صعب', cls: 'h', dots: 3 }
  ];
  // نفس ترتيب CATS في tools/build_data.py
  const CATS = ['القرآن', 'السيرة النبوية', 'الخلفاء الراشدين', 'الصحابة', 'قصص الأنبياء', 'قصص الحيوان', 'معجزات القرآن',
    'العبادات', 'العقيدة', 'الآخرة', 'الأحاديث', 'الأخلاق', 'الأذكار', 'التاريخ', 'العلماء', 'الأماكن', 'عام'];
  let catSel = []; // التصنيفات المختارة للتحدي الحالي (فاضية = الكل)
  const catOk = (q) => !catSel.length || (q.tags || [q.cat]).some((t) => catSel.indexOf(t) >= 0);
  const typesOf = (type) => (TYPES[type].mix ? BASE : [type]);
  const catCount = (type, c, sel) => typesOf(type).reduce((n, k) => n + TYPES[k].bank().filter((q) => {
    if (q.off) return false;
    const tg = q.tags || [q.cat];
    return c ? tg.indexOf(c) >= 0 : (!sel.length || tg.some((t) => sel.indexOf(t) >= 0));
  }).length, 0);
  const lvlInfo = (k) => LEVELS.find((l) => l.key === k) || LEVELS[1];
  const lvlBadge = (k) => {
    const L = lvlInfo(k);
    return '<span class="lvl ' + L.cls + '"><span class="dots">' + [1, 2, 3].map((n) => '<i class="' + (n <= L.dots ? '' : 'off') + '"></i>').join('') + '</span>' + L.key + '</span>';
  };

  // ---------- التخزين ----------
  // كل حساب ليه مساحته على الموبايل: اللاعيبة وصورهم والأسئلة اللي اتسألت وسجل التحديات.
  // اللي مش داخل بحساب ليه مساحة لوحده (من غير بادئة). إعدادات زي عدد الأسئلة والصعوبة مشتركة للموبايل كله.
  const PERSONAL = /^(asked_|resets_|used_|history$|hdel$|histMig|players$|selected$|photos$|syncedAt$)/;
  let space = '';
  const pk = (k, sp) => { sp = sp === undefined ? space : sp; return 'mishkah_' + (sp && PERSONAL.test(k) ? 'u_' + sp + '_' : '') + k; };
  const store = {
    get(k, def) {
      try { const v = localStorage.getItem(pk(k)); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
    },
    set(k, v) { localStorage.setItem(pk(k), JSON.stringify(v)); }
  };
  const devSpaces = () => { try { return JSON.parse(localStorage.getItem('mishkah_spaces') || '[]'); } catch (e) { return []; } };
  // بيدخل حساب: لو الحساب ده أول مرة يدخل على الموبايل ده، اللي اتلعب من غير حساب بيتنقل له.
  // لو الحساب دخل قبل كدا على الموبايل، كل واحد بيفضل بحاجته.
  function enterSpace(uid) {
    const known = devSpaces();
    if (uid && known.indexOf(uid) < 0) {
      const guestKeys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf('mishkah_') === 0 && k.indexOf('mishkah_u_') !== 0 && PERSONAL.test(k.slice(8))) guestKeys.push(k);
      }
      guestKeys.forEach((k) => { localStorage.setItem(pk(k.slice(8), uid), localStorage.getItem(k)); localStorage.removeItem(k); });
      known.push(uid); localStorage.setItem('mishkah_spaces', JSON.stringify(known));
    }
    space = uid || '';
    photoCache = null;
  }

  // الأسئلة اللي اتسألت: { id: وقت السؤال }
  function asked(type) {
    let m = store.get('asked_' + type, null);
    if (!m) { // ترحيل من النسخة ١٫٠
      m = {};
      (store.get('used_' + type, []) || []).forEach((id) => { m[id] = 0; });
      store.set('asked_' + type, m);
    }
    return m;
  }
  function setAsked(type, m) {
    // أي سؤال اترجّع بنسجل وقت ترجيعه، عشان المزامنة تعرف إنه اترجّع مش إنه لسه مجاش
    const old = store.get('asked_' + type, {}), r = store.get('resets_' + type, {}), now = Date.now();
    let rc = false;
    Object.keys(old).forEach((id) => { if (!(id in m)) { r[id] = now; rc = true; } });
    Object.keys(m).forEach((id) => { if (id in r) { delete r[id]; rc = true; } });
    store.set('asked_' + type, m);
    if (rc) store.set('resets_' + type, r);
    cloudPushSoon();
  }

  // صور اللاعبين: { الاسم: صورة صغيرة مربعة (data URL) }
  let photoCache = null;
  const photos = () => photoCache || (photoCache = store.get('photos', {}));
  function savePhotos(p) {
    photoCache = p;
    try { store.set('photos', p); } catch (e) { toast('المساحة مش كفاية للصورة دي'); }
  }
  function avatar(name, cls) {
    const ph = photos()[name];
    return '<span class="av ' + (cls || '') + '">' + (ph ? '<img src="' + ph + '" alt="">' : '<b>' + esc(String(name).trim().charAt(0)) + '</b>') + '</span>';
  }
  function pickPhoto(name, done) {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const img = new Image();
        img.onload = () => {
          // بنقص الصورة مربع من النص ونصغرها عشان متتقلش التخزين
          const S = 256, k = Math.min(img.width, img.height), c = document.createElement('canvas');
          c.width = c.height = S;
          c.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, S, S);
          const p = Object.assign({}, photos()); p[name] = c.toDataURL('image/jpeg', 0.82); savePhotos(p); done();
        };
        img.onerror = () => toast('مقدرتش أفتح الصورة دي');
        img.src = rd.result;
      };
      rd.readAsDataURL(f);
    };
    inp.click();
  }
  function remaining(type) {
    if (TYPES[type].mix) return BASE.reduce((n, k) => n + remaining(k), 0);
    const m = asked(type);
    return TYPES[type].bank().filter((q) => !q.off && !(q.id in m)).length;
  }

  // ---------- أدوات ----------
  const app = document.getElementById('app');
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // نص الآيات بالرسم العثماني بيتعرض بخط المصحف
  const QRX = /[\u0670\u0671\u0656\u0657\u065E]/;
  // التنوين المتتابع بيتكتب في المصدر بحروف الخط مش بيعرفها، فبنحوّله لحروفه القياسية
  const QTN = { '\u0656': '\u08F2', '\u0657': '\u08F0', '\u065E': '\u08F1' };
  const qx = (s) => QRX.test(String(s)) ? '<span class="qr">' + esc(String(s).replace(/[\u0656\u0657\u065E]/g, (c) => QTN[c])) + '</span>' : esc(s);
  const norm = (s) => String(s || '').replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED\u08F0-\u08F2]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/["«»“”]/g, '').toLowerCase();
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function shuffle(a) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
  function timeAgo(t) {
    if (!t) return 'اتسأل قبل كده';
    const d = Math.floor((Date.now() - t) / 86400000);
    if (d <= 0) return 'اتسأل النهارده';
    if (d === 1) return 'اتسأل امبارح';
    if (d < 30) return 'اتسأل من ' + d + ' يوم';
    return 'اتسأل ' + new Date(t).toLocaleDateString('ar-EG');
  }

  let toastTimer;
  function toast(msg, ms) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, ms || 2600);
  }

  let modalClose = null;
  function confirmBox(msg, yes, no) {
    return new Promise((resolve) => {
      const w = document.createElement('div');
      w.className = 'modal';
      w.innerHTML = '<div class="box"><p>' + esc(msg) + '</p><div class="row"><button class="btn pri" data-y>' + esc(yes || 'أيوه') + '</button><button class="btn" data-n>' + esc(no || 'لأ') + '</button></div></div>';
      document.body.appendChild(w);
      const done = (v) => { w.remove(); modalClose = null; resolve(v); };
      w.querySelector('[data-y]').onclick = () => done(true);
      w.querySelector('[data-n]').onclick = () => done(false);
      w.onclick = (e) => { if (e.target === w) done(false); };
      modalClose = () => done(false);
    });
  }

  // ---------- جسر أندرويد ----------
  const Bridge = window.AndroidBridge || null;
  let cbN = 0; const pending = {};
  window.__httpCb = function (id, ok, body) {
    const p = pending[id]; if (!p) return; delete pending[id];
    ok ? p.resolve(body) : p.reject(new Error(body || 'network error'));
  };
  function httpGet(url) {
    if (Bridge && Bridge.httpGet) {
      return new Promise((resolve, reject) => {
        const id = 'cb' + (++cbN); pending[id] = { resolve, reject };
        Bridge.httpGet(url, id);
        setTimeout(() => { if (pending[id]) { delete pending[id]; reject(new Error('timeout')); } }, 30000);
      });
    }
    return fetch(url).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
  }
  // نداء أي دالة في الجافا بترجع نتيجتها في callback
  function nativeCall(method, args, ms) {
    return new Promise((resolve, reject) => {
      if (!Bridge || !Bridge[method]) return reject(new Error('unavailable'));
      const id = 'cb' + (++cbN); pending[id] = { resolve, reject };
      Bridge[method].apply(Bridge, (args || []).concat([id]));
      setTimeout(() => { if (pending[id]) { delete pending[id]; reject(new Error('timeout')); } }, ms || 30000);
    });
  }

  // ---------- الحساب والمزامنة ----------
  // الأسئلة اللي اتسألت بتتحفظ على الموبايل، ولو اليوزر داخل بحساب جوجل بتتحفظ كمان على حسابه
  // (Firestore: users/{uid} = { state, updatedAt }).
  // الدمج سؤال بسؤال: كل سؤال ليه وقت اتسأل فيه (asked) أو وقت اترجّع فيه (resets)، والأحدث هو اللي بيكسب.
  // كدا لو موبايلين اشتغلوا في نفس الوقت، تعديلات الاتنين بتتجمع ومحدش بيمسح التاني.
  const canSync = () => !!(Bridge && Bridge.signIn);
  let account = null, syncState = '', pushTimer = null, syncing = false, syncAgain = false;
  try { account = canSync() && Bridge.user() ? JSON.parse(Bridge.user()) : null; } catch (e) { account = null; }
  enterSpace(account && account.uid);
  const resets = (type) => store.get('resets_' + type, {});
  const localState = () => {
    const o = { v: 2, asked: {}, resets: {} };
    BASE.forEach((k) => { o.asked[k] = asked(k); o.resets[k] = resets(k); });
    o.hist = hist(); o.hdel = store.get('hdel', {});
    return o;
  };
  function parseRemote(r) {
    if (!r || !r.exists || !r.state) return { v: 2, asked: {}, resets: {} };
    const st = JSON.parse(r.state);
    return st.v === 2 ? st : { v: 2, asked: st, resets: {} }; // صيغة نسخة 2.0
  }
  function mergeStates(x, y) {
    const out = { v: 2, asked: {}, resets: {} };
    BASE.forEach((k) => {
      const A1 = (x.asked || {})[k] || {}, A2 = (y.asked || {})[k] || {}, R1 = (x.resets || {})[k] || {}, R2 = (y.resets || {})[k] || {};
      const A = {}, Rr = {}, ids = new Set([...Object.keys(A1), ...Object.keys(A2), ...Object.keys(R1), ...Object.keys(R2)]);
      ids.forEach((id) => {
        const inA = id in A1 || id in A2, at = Math.max(A1[id] || 0, A2[id] || 0);
        const inR = id in R1 || id in R2, rt = Math.max(R1[id] || 0, R2[id] || 0);
        if (inA && (!inR || at > rt)) A[id] = at; else if (inR) Rr[id] = rt;
      });
      out.asked[k] = A; out.resets[k] = Rr;
    });
    // سجل التحديات: كل تحدي بالـ id بتاعه والأحدث تعديلًا بيكسب، واللي اتمسح بيفضل ممسوح
    const D = Object.assign({}, x.hdel || {});
    Object.keys(y.hdel || {}).forEach((id) => { D[id] = Math.max(D[id] || 0, y.hdel[id]); });
    const H = {};
    (x.hist || []).concat(y.hist || []).forEach((e) => {
      if (!e || !e.id) return;
      const cur = H[e.id];
      if (!cur || (e.upd || e.at || 0) > (cur.upd || cur.at || 0)) H[e.id] = e;
    });
    out.hist = Object.values(H).filter((e) => !(D[e.id] >= (e.upd || e.at || 0))).sort((a, b) => b.at - a.at).slice(0, HMAX);
    out.hdel = D;
    return out;
  }
  const histSig = (h) => (h || []).map((e) => e.id + ':' + (e.upd || e.at || 0)).join(',');
  const sameMaps = (a, b) => { const ka = Object.keys(a || {}), kb = Object.keys(b || {}); return ka.length === kb.length && ka.every((k) => b[k] === a[k]); };
  function cloudPushSoon() {
    if (!account) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(cloudSync, 1500);
  }
  async function cloudLoad() { return JSON.parse(await nativeCall('cloudLoad', [], 20000)); }
  // مزامنة: نجيب اللي على الحساب ← ندمجه مع اللي على الموبايل ← نحفظ النتيجة في المكانين
  async function cloudSync() {
    if (!account) return;
    if (syncing) { syncAgain = true; return; }
    syncing = true;
    try {
      const remote = parseRemote(await cloudLoad());
      const local = localState(), merged = mergeStates(local, remote);
      let changedHere = false;
      BASE.forEach((k) => {
        if (!sameMaps(merged.asked[k], local.asked[k])) { store.set('asked_' + k, merged.asked[k]); changedHere = true; }
        if (!sameMaps(merged.resets[k], local.resets[k])) store.set('resets_' + k, merged.resets[k]);
      });
      let histHere = false;
      if (histSig(merged.hist) !== histSig(local.hist)) { store.set('history', merged.hist); histHere = true; }
      if (!sameMaps(merged.hdel, local.hdel)) store.set('hdel', merged.hdel);
      const remoteDiffers = BASE.some((k) => !sameMaps(merged.asked[k], (remote.asked || {})[k]) || !sameMaps(merged.resets[k], (remote.resets || {})[k])) ||
        histSig(merged.hist) !== histSig(remote.hist) || !sameMaps(merged.hdel, remote.hdel);
      if (remoteDiffers) await nativeCall('cloudSave', [JSON.stringify(merged), Date.now()]);
      store.set('syncedAt', Date.now()); syncState = 'ok';
      if ((changedHere && (screen === 'home' || screen === 'bank')) || (histHere && (screen === 'history' || screen === 'hist'))) render();
    } catch (e) { syncState = 'err'; }
    syncing = false;
    if (screen === 'settings') renderSettings();
    if (syncAgain) { syncAgain = false; cloudSync(); }
  }
  async function signIn() {
    try {
      account = JSON.parse(await nativeCall('signIn', [], 120000));
      enterSpace(account.uid);
    } catch (e) {
      if (e.message !== 'cancelled') toast('مقدرتش أسجل الدخول — اتأكد من النت وجرب تاني', 3500);
      return;
    }
    await cloudSync();
    toast(syncState === 'ok' ? 'أهلًا ' + (account.name || '') + ' — أسئلتك وسجل تحدياتك بقوا محفوظين على حسابك ✅' : 'دخلت، بس مقدرتش أوصل لبياناتك دلوقتي — هنحاول تاني', 3500);
    render();
  }
  async function signOut() {
    if (!(await confirmBox('تخرج من حسابك؟ لاعيبتك وسجلك محفوظين على حسابك، وهيرجعوا أول ما تدخل تاني.', 'اخرج', 'لأ'))) return;
    try { await nativeCall('signOut', [], 15000); } catch (e) { /* نكمل */ }
    account = null; syncState = ''; enterSpace(''); render(); toast('خرجت من حسابك');
  }

  const appVersion = () => (Bridge && Bridge.appVersion ? Bridge.appVersion() : (window.APP_VERSION || '0'));
  function openUrl(url) { if (Bridge && Bridge.openUrl) Bridge.openUrl(url); else window.open(url, '_blank'); }

  // ---------- التحديثات ----------
  let update = null; // { version, url, notes }
  const vnum = (v) => String(v || '0').replace(/^v/i, '').split('.').map((x) => parseInt(x, 10) || 0);
  function newer(a, b) {
    const x = vnum(a), y = vnum(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
    return false;
  }
  async function checkUpdate(manual) {
    try {
      const j = JSON.parse(await httpGet(RELEASES_API));
      const asset = (j.assets || []).find((a) => /\.apk$/i.test(a.name));
      const version = String(j.tag_name || '').replace(/^v/i, '');
      if (asset && newer(version, appVersion())) {
        update = { version, url: asset.browser_download_url, notes: (j.body || '').split('\n').map((s) => s.trim()).filter(Boolean)[0] || '' };
      } else update = null;
      store.set('lastCheck', Date.now());
      if (screen === 'home' || screen === 'settings') render();
      if (manual) toast(update ? 'فيه نسخة جديدة ' + update.version + ' 🎉' : 'انت على آخر نسخة ✅');
      return true;
    } catch (e) {
      if (manual) toast('مقدرتش أتأكد من التحديثات — اتأكد من النت');
      return false;
    }
  }
  function updateBanner() {
    if (!update) return '';
    return '<button class="update" id="updBtn"><span class="ic">' + ic('up') + '</span><span class="txt">نسخة جديدة متاحة (' + esc(update.version) + ')' +
      (update.notes ? '<small>' + esc(update.notes) + '</small>' : '') + '</span><span class="go">تحديث</span></button>';
  }
  function bindUpdate() { const b = document.getElementById('updBtn'); if (b) b.onclick = () => openUrl(update.url); }

  // ---------- اختيار السؤال (مخلوط بين الدرجات) ----------
  // الخلطة: بتختار تحدي عشوائي (غير اللي قبله لو ينفع) وبتسحب منه سؤال عادي
  const seenKey = (t, id) => t + ':' + id;
  function nextMixQuestion(levelMode, lastLevel, lastType, seen) {
    const inMode = (q) => !q.off && (levelMode === 'mix' || q.level === levelMode) && catOk(q);
    const has = BASE.filter((k) => TYPES[k].bank().some(inMode));
    if (!has.length) throw new Error('مفيش أسئلة');
    const fresh = has.filter((k) => { const m = asked(k); return TYPES[k].bank().some((q) => inMode(q) && !(q.id in m) && !seen.has(seenKey(k, q.id))); });
    let pool = fresh.length ? fresh : has;
    if (pool.length > 1) pool = pool.filter((k) => k !== lastType);
    const t = pick(pool);
    return Object.assign(nextQuestion(t, levelMode, lastLevel, seen), { type: t });
  }
  // السؤال بيتعلّم إنه اتسأل بس لما يتكشف أو حد ياخد عليه نقطة — التخطي مش بيعلّمه
  // seen: الأسئلة اللي ظهرت في التحدي ده (حتى اللي اتخطت) عشان متتكررش فيه
  function nextQuestion(type, levelMode, lastLevel, seen) {
    seen = seen || new Set();
    const bank = TYPES[type].bank();
    if (!bank.length) throw new Error('مفيش أسئلة');
    let m = asked(type);
    const inMode = (q) => !q.off && (levelMode === 'mix' || q.level === levelMode) && catOk(q);
    const fresh = (q) => !seen.has(seenKey(type, q.id));
    let pool = bank.filter((q) => inMode(q) && !(q.id in m) && fresh(q));
    let cycleReset = false;
    if (!pool.length) {
      // خلصت — نرجّع الأسئلة (اللي في نفس الدرجة بس لو مختار درجة)
      bank.forEach((q) => { if (inMode(q)) delete m[q.id]; });
      setAsked(type, m);
      pool = bank.filter((q) => inMode(q) && fresh(q));
      if (!pool.length) pool = bank.filter(inMode);
      cycleReset = true;
    }
    if (levelMode === 'mix') {
      const lv = [...new Set(pool.map((q) => q.level))];
      const options = lv.length > 1 ? lv.filter((l) => l !== lastLevel) : lv;
      const L = pick(options);
      pool = pool.filter((q) => q.level === L);
    }
    const q = pick(pool);
    return { q, cycleReset };
  }

  // ---------- التنقل ----------
  let histId = null, histFrom = 'history';
  let screen = 'home', setupType = null, game = null, bankType = 'whowins', bankFrom = 'home';
  window.handleBack = function () {
    if (modalClose) { modalClose(); return true; }
    if (screen === 'home') return false;
    if (screen === 'game') { gameMenu(); return true; }
    if (screen === 'hist') { go(histFrom); return true; }
    if (screen === 'bank') { if (bankSel) { bankSel = null; renderBank(); return true; } go(bankFrom); return true; }
    go('home'); return true;
  };
  function go(s) { screen = s; render(); window.scrollTo(0, 0); }
  function render() {
    ({ home: renderHome, setup: renderSetup, game: renderGame, results: renderResults, settings: renderSettings, bank: renderBank, history: renderHistory, hist: renderHist })[screen]();
  }
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };

  // ---------- الرئيسية ----------
  function renderHome() {
    app.innerHTML =
      '<div class="hero"><img src="logo.jpg" alt="المشكاة"><p>تحديات دينية — تحدي وهزار وفايدة</p></div>' +
      updateBanner() +
      '<div class="cards">' + Object.keys(TYPES).map((k) =>
        '<button class="ch' + (TYPES[k].mix ? ' mix' : '') + '" data-type="' + k + '"><span class="ico">' + ic(TYPES[k].icon) + '</span>' +
        '<span class="tx"><b>' + TYPES[k].title + '</b><small>' + TYPES[k].desc + '</small></span>' +
        '<span class="cnt"><strong>' + remaining(k) + '</strong>فاضل</span></button>').join('') + '</div>' +
      '<div class="spacer"></div>' +
      '<div class="home-nav"><button class="btn" id="bankBtn">' + ic('book') + ' بنك الأسئلة</button><button class="btn" id="histBtn">' + ic('list') + ' سجل التحديات</button><button class="btn icon" id="setBtn" aria-label="الإعدادات">' + ic('gear') + '</button></div>';
    app.querySelectorAll('.ch').forEach((b) => { b.onclick = () => { setupType = b.dataset.type; go('setup'); }; });
    on('bankBtn', () => { bankFrom = 'home'; go('bank'); });
    on('setBtn', () => go('settings'));
    on('histBtn', () => go('history'));
    bindUpdate();
  }

  // ---------- قايمة من تحت (bottom sheet) ----------
  function sheet(html, bind) {
    const w = document.createElement('div');
    w.className = 'sheet-wrap';
    w.innerHTML = '<div class="sheet"><span class="grab"></span>' + html + '</div>';
    document.body.appendChild(w);
    const close = () => { w.remove(); if (modalClose === close) modalClose = null; };
    w.onclick = (e) => { if (e.target === w) close(); };
    modalClose = close;
    if (bind) bind(w.querySelector('.sheet'), close);
    return close;
  }
  function promptBox(title, ph) {
    return new Promise((resolve) => {
      sheet('<h4>' + esc(title) + '</h4><input id="pbIn" maxlength="20" placeholder="' + esc(ph || '') + '">' +
        '<div class="row"><button class="btn pri" id="pbOk">إضافة</button><button class="btn" id="pbNo">إلغاء</button></div>', (el, close) => {
        const inp = el.querySelector('#pbIn'); setTimeout(() => inp.focus(), 50);
        const done = (v) => { close(); resolve(v); };
        el.querySelector('#pbOk').onclick = () => done(inp.value.trim());
        el.querySelector('#pbNo').onclick = () => done('');
        inp.onkeydown = (e) => { if (e.key === 'Enter') done(inp.value.trim()); };
      });
    });
  }
  // دوسة عادية ودوسة طويلة على نفس الزرار
  function press(el, tap, hold) {
    let t = null, long = false;
    el.addEventListener('touchstart', () => { long = false; t = setTimeout(() => { long = true; hold(); }, 600); }, { passive: true });
    el.addEventListener('touchend', () => clearTimeout(t));
    el.addEventListener('touchmove', () => clearTimeout(t), { passive: true });
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); hold(); });
    el.onclick = () => { if (!long) tap(); };
  }

  // ---------- تجهيز التحدي ----------
  let setupMore = false;
  function renderSetup() {
    const T = TYPES[setupType];
    const players = store.get('players', ['أنا', 'أخويا']);
    let selected = store.get('selected', players.slice(0, 2)).filter((p) => players.indexOf(p) >= 0);
    let cats = (store.get('cats', []) || []).filter((c) => CATS.indexOf(c) >= 0);

    app.innerHTML =
      '<div class="topbar"><button class="ib" id="back">' + ic('back') + '</button><h2>' + T.title + '</h2></div>' +
      '<p class="sub">' + esc(T.desc) + '</p>' +
      '<div class="panel"><h3>مين بيلاعب؟</h3><div class="pchips" id="players"></div>' +
      '<p class="hint">دوس على اللاعب عشان تختاره — ودوسة طويلة للصورة أو المسح.</p></div>' +
      '<button class="more-row" id="moreBtn"><span class="mi">' + ic('gear') + '</span><b>خيارات أكتر<small id="sum"></small></b><span class="chev' + (setupMore ? ' open' : '') + '">' + ic('chev') + '</span></button>' +
      '<div id="moreBox"' + (setupMore ? '' : ' hidden') + '>' +
      '<div class="panel"><h3>عدد الأسئلة</h3><div class="seg" id="segCount">' +
      [5, 10, 15, 20, 30, 0].map((n) => '<button data-v="' + n + '">' + (n || 'مفتوح') + '</button>').join('') + '</div></div>' +
      '<div class="panel"><h3>الصعوبة</h3><div class="seg" id="segLevel">' +
      [['mix', 'مخلوط']].concat(LEVELS.map((l) => [l.key, l.key])).map(([v, t]) => '<button data-v="' + v + '">' + t + '</button>').join('') +
      '</div><p class="hint">"مخلوط" بيبدّل بين السهل والمتوسط والصعب بشكل عشوائي.</p></div>' +
      '<div class="panel"><h3>' + ic('tag') + ' التصنيفات</h3><div class="chips" id="cats"></div><p class="hint" id="catHint"></p></div>' +
      '</div>' +
      '<div class="spacer"></div>' +
      '<div class="dock"><button class="btn pri block" id="start" style="min-height:60px;font-size:20px">يلا نبدأ</button></div>';

    function summary() {
      const n = store.get('count', 10), l = store.get('level', 'mix');
      document.getElementById('sum').textContent = (n ? n + ' أسئلة' : 'أسئلة مفتوحة') + ' · ' + (l === 'mix' ? 'مخلوط' : l) + ' · ' +
        (cats.length ? (cats.length === 1 ? cats[0] : cats.length + ' تصنيفات') : 'كل التصنيفات');
      const all = catCount(setupType, null, cats);
      document.getElementById('start').disabled = !selected.length || !all;
      document.getElementById('start').textContent = selected.length ? 'يلا نبدأ' : 'اختار لاعب واحد على الأقل';
    }
    function drawSegs() {
      [['segCount', 'count', 10, (v) => +v], ['segLevel', 'level', 'mix', (v) => v]].forEach(([id, key, def, cv]) => {
        document.querySelectorAll('#' + id + ' button').forEach((b) => {
          b.classList.toggle('on', cv(b.dataset.v) === store.get(key, def));
          b.onclick = () => { store.set(key, cv(b.dataset.v)); drawSegs(); summary(); };
        });
      });
    }
    function drawCats() {
      const box = document.getElementById('cats');
      const avail = CATS.map((c) => [c, catCount(setupType, c, [])]).filter((x) => x[1] > 0);
      cats = cats.filter((c) => avail.some((x) => x[0] === c));
      box.innerHTML = '<button class="chip ' + (cats.length ? '' : 'on') + '" data-c="">الكل</button>' +
        avail.map(([c, n]) => '<button class="chip ' + (cats.indexOf(c) >= 0 ? 'on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + ' <small>' + n + '</small></button>').join('');
      box.querySelectorAll('.chip').forEach((b) => {
        b.onclick = () => {
          const c = b.dataset.c;
          if (!c) cats = [];
          else { const i = cats.indexOf(c); i >= 0 ? cats.splice(i, 1) : cats.push(c); }
          store.set('cats', cats); drawCats();
        };
      });
      const n = catCount(setupType, null, cats);
      document.getElementById('catHint').textContent = cats.length ? 'فيه ' + n + ' سؤال في التصنيفات اللي اخترتها — تقدر تختار أكتر من تصنيف.' : 'كل التصنيفات — تقدر تختار تصنيف واحد أو أكتر.';
      summary();
    }
    function draw() {
      const box = document.getElementById('players');
      box.innerHTML = players.map((p) => '<button class="pc' + (selected.indexOf(p) >= 0 ? ' on' : '') + '" data-p="' + esc(p) + '">' + avatar(p) +
        '<span class="ok">' + ic('check') + '</span><small>' + esc(p) + '</small></button>').join('') +
        '<button class="pc add" id="addP"><span class="av"><b>+</b></span><small>لاعب جديد</small></button>';
      box.querySelectorAll('.pc[data-p]').forEach((c) => {
        const name = c.dataset.p;
        press(c, () => {
          const i = selected.indexOf(name);
          i >= 0 ? selected.splice(i, 1) : selected.push(name);
          store.set('selected', selected); draw();
        }, () => menu(name));
      });
      on('addP', add);
      drawCats();
    }
    function menu(name) {
      const has = !!photos()[name];
      sheet('<div class="sh-head">' + avatar(name, 'md') + '<b>' + esc(name) + '</b></div>' +
        '<button class="sh-it" data-a="pic">' + ic('cam') + (has ? ' غيّر الصورة' : ' حط صورة') + '</button>' +
        (has ? '<button class="sh-it" data-a="nopic">' + ic('x') + ' شيل الصورة</button>' : '') +
        '<button class="sh-it bad" data-a="del">' + ic('flag') + ' امسح اللاعب</button>', (el, close) => {
        el.querySelectorAll('[data-a]').forEach((b) => {
          b.onclick = async () => {
            close();
            const a = b.dataset.a;
            if (a === 'pic') pickPhoto(name, draw);
            else if (a === 'nopic') { const ph = Object.assign({}, photos()); delete ph[name]; savePhotos(ph); draw(); }
            else if (await confirmBox('تمسح "' + name + '" من قائمة اللاعبين؟', 'امسح', 'لأ')) {
              players.splice(players.indexOf(name), 1); selected = selected.filter((p) => p !== name);
              const ph = Object.assign({}, photos()); delete ph[name]; savePhotos(ph);
              store.set('players', players); store.set('selected', selected); draw();
            }
          };
        });
      });
    }
    async function add() {
      const name = (await promptBox('اسم اللاعب الجديد', 'اكتب الاسم')).slice(0, 20);
      if (!name) return;
      if (players.indexOf(name) < 0) players.push(name);
      if (selected.indexOf(name) < 0) selected.push(name);
      store.set('players', players); store.set('selected', selected); draw();
    }
    drawSegs(); draw();
    on('moreBtn', () => {
      setupMore = !setupMore;
      document.getElementById('moreBox').hidden = !setupMore;
      app.querySelector('.more-row .chev').classList.toggle('open', setupMore);
    });
    on('back', () => go('home'));
    on('start', () => startGame(setupType, selected.slice(), store.get('count', 10), store.get('level', 'mix'), cats.slice()));
  }

  // ---------- اللعب ----------
  function startGame(type, names, limit, levelMode, cats) {
    catSel = cats || [];
    game = { type, qt: type, players: names.map((n) => ({ name: n, score: 0 })), history: [], limit, levelMode, cats: catSel, asked: 0, done: 0, seen: new Set(), hist: { id: 'h' + Date.now(), type, at: Date.now(), players: [], qs: [] }, q: null, revealed: false, clues: 1, order: null, lastLevel: null, cheered: false };
    go('game'); loadNext();
  }
  function loadNext() {
    if (game.limit && game.done >= game.limit) return go('results');
    try {
      const r = TYPES[game.type].mix ? nextMixQuestion(game.levelMode, game.lastLevel, game.qt, game.seen) : nextQuestion(game.type, game.levelMode, game.lastLevel, game.seen);
      const qt = r.type || game.type;
      game.seen.add(seenKey(qt, r.q.id));
      game.q = r.q; game.qt = qt; game.asked++; game.marked = false; game.revealed = false; game.clues = 1; game.lastLevel = r.q.level;
      game.order = qt === 'truths' ? shuffle(r.q.truths.map((t) => ({ text: t, lie: false })).concat([{ text: r.q.lie, lie: true }]))
        : qt === 'odd' ? shuffle(r.q.items.map((t) => ({ text: t, lie: false })).concat([{ text: r.q.odd, lie: true }])) : null;
      if (r.cycleReset) toast('خلصت كل الأسئلة — رجعنا من الأول 🔄', 3500);
    } catch (e) { toast('حصلت مشكلة: ' + e.message, 4000); }
    renderGame(); window.scrollTo(0, 0);
  }
  // تعليم السؤال الحالي إنه اتسأل + تسجيله في سجل التحدي
  function markAsked() {
    const g = game; if (!g || !g.q || g.marked) return;
    g.marked = true; g.done++;
    const m = asked(g.qt); m[g.q.id] = Date.now(); setAsked(g.qt, m);
    g.hist.qs.push([g.qt, g.q.id]);
    histSync();
  }
  function histSync() {
    const g = game; if (!g || !g.hist.qs.length) return;
    g.hist.players = g.players.map((p) => ({ name: p.name, score: p.score }));
    histPut(g.hist);
  }

  // أول واحد يوصل 10 نقط يكسب التحدي على طول
  const WIN_SCORE = 10;
  // لما حد ياخد نقطة (+) بنكشف الإجابة ثانية وبعدين ننقل للسؤال اللي بعده لوحدنا
  function score(i, d) {
    const g = game;
    if (g.ending || g.advancing) return;
    g.players[i].score += d; g.history.push({ i, d }); markAsked();
    if (d > 0 && g.players[i].score >= WIN_SCORE) {
      renderGame({ i, d });
      g.ending = true; g.reached = i;
      setTimeout(() => { g.ending = false; if (screen === 'game' && game === g) go('results'); }, 900);
      return;
    }
    if (d > 0) {
      const wait = g.revealed ? 800 : 1600;
      g.revealed = true; g.advancing = true;
      renderGame({ i, d });
      const q = g.q;
      setTimeout(() => { g.advancing = false; if (screen === 'game' && game === g && g.q === q) loadNext(); }, wait);
      return;
    }
    renderGame({ i, d });
  }
  function undo() {
    const h = game.history.pop();
    if (!h) return toast('مفيش نقط ترجعها');
    game.players[h.i].score -= h.d; histSync(); renderGame();
    toast('اتلغت آخر نقطة (' + game.players[h.i].name + ')');
  }
  async function quitGame() { if (await confirmBox('تنهي التحدي وتشوف النتيجة؟', 'أيوه، النتيجة', 'كمّل')) go('results'); }

  function renderGame(bumped) {
    if (!game) return go('home');
    const g = game, T = TYPES[g.type], q = g.q, qt = g.qt;
    const max = Math.max.apply(null, g.players.map((p) => p.score));
    const leads = g.players.length > 1 && max > 0 && g.players.filter((p) => p.score === max).length === 1;

    const board = '<div class="strip' + (g.players.length > 3 ? ' many' : '') + '">' + g.players.map((p, i) => {
      const lead = leads && p.score === max;
      const hit = bumped && bumped.i === i;
      return '<div class="ps ' + (lead ? 'lead' : '') + (hit ? (bumped.d > 0 ? ' fl-up' : ' fl-down') : '') + '">' +
        (lead ? '<span class="cr">' + ic('crown') + '</span>' : '') + avatar(p.name) + '<span class="nm">' + esc(p.name) + '</span>' +
        '<span class="sc ltr ' + (p.score < 0 ? 'neg' : '') + (hit ? ' bump' : '') + '">' + String(p.score).replace('-', '−') + '</span>' +
        '<div class="ab' + (qt === 'whoami' ? ' three' : '') + '">' + (qt === 'whoami' ? '<button class="plus two" data-i="' + i + '" data-d="2">+2</button>' : '') +
        '<button class="plus" data-i="' + i + '" data-d="1">+1</button><button class="minus" data-i="' + i + '" data-d="-1">−1</button></div></div>';
    }).join('') + '</div>';

    let body = '', ctrl = '';
    if (!q) body = '<div class="qc loading"><div class="spinner"></div></div>';
    else {
      const head = '<div class="qhead">' + (T.mix ? '<span class="tag from">' + ic(TYPES[qt].icon) + esc(TYPES[qt].title) + '</span>' : '') + lvlBadge(q.level) + (q.cat ? '<span class="tag">' + esc((catSel.length && (q.tags || []).find((t) => catSel.indexOf(t) >= 0)) || q.cat) + '</span>' : '') +
        (qt === 'whoami' && !g.revealed ? '<span class="tip">دليل ' + g.clues + ' من ' + q.clues.length + '</span>' : '') +
        (qt === 'truths' && !g.revealed ? '<span class="tip">واحدة بس غلط</span>' : '') +
        (qt === 'odd' && !g.revealed ? '<span class="tip">واحدة بس غريبة</span>' : '') +
        (qt === 'link' && !g.revealed ? '<span class="tip">إيه الرابط؟</span>' : '') + '</div>';
      const src = q.src ? '<div class="src">' + ic('src') + '<span>' + esc(q.src) + '</span></div>' : '';
      if (qt === 'whowins') {
        body = '<div class="qc">' + head + '<div class="qt">' + esc(q.q) + '</div>' +
          (g.revealed ? '<div class="ans"><small>الإجابة</small><b>' + esc(q.a) + '</b></div>' + src : '') + '</div>';
      } else if (qt === 'truths' || qt === 'odd') {
        body = '<div class="qc">' + head + '<div class="stmts">' + g.order.map((s, i) =>
          '<div class="stmt ' + (g.revealed ? (s.lie ? 'lie' : 'truth') : '') + '"><span class="num">' + (i + 1) + '</span><span>' + qx(s.text) + '</span></div>').join('') + '</div>' +
          (g.revealed ? (qt === 'odd' ? '<div class="ans"><small>الغريب</small><b>' + qx(q.odd) + '</b><p>' + esc(q.reason) + '</p></div>'
            : '<div class="ans"><small>الصح</small><b>' + esc(q.fix) + '</b></div>') + src : '') + '</div>';
      } else if (qt === 'link') {
        body = '<div class="qc">' + head + '<div class="clues">' + q.clues.map((c, i) =>
          '<div class="clue"><span class="num">' + (i + 1) + '</span><span>' + qx(c) + '</span></div>').join('') + '</div>' +
          (g.revealed ? '<div class="ans"><small>الرابط</small><b>' + esc(q.a) + '</b><p>' + esc(q.explain) + '</p></div>' + src : '') + '</div>';
      } else {
        const shown = g.revealed ? q.clues.length : g.clues;
        body = '<div class="qc">' + head + '<div class="clues">' + q.clues.slice(0, shown).map((c, i) =>
          '<div class="clue"><span class="num">' + (i + 1) + '</span><span>' + esc(c) + '</span></div>').join('') + '</div>' +
          (g.revealed ? '<div class="ans"><small>أنا...</small><b>' + esc(q.a) + '</b></div>' + src : '') + '</div>';
      }
      if (g.advancing) ctrl = '<button class="btn pri" disabled>' + ic('next') + ' السؤال اللي بعده...</button>';
      else if (g.revealed) ctrl = '<button class="btn ghost wide" id="next">' + ic('next') + ' تخطّي — محدش جاوب</button>';
      else if (qt === 'whoami' && g.clues < q.clues.length) ctrl = '<button class="btn pri" id="clue">' + ic('bulb') + ' الدليل اللي بعده</button><button class="btn" id="reveal">' + ic('eye') + ' اكشف</button><button class="btn ghost" id="next">تخطّي</button>';
      else ctrl = '<button class="btn pri" id="reveal">' + ic('eye') + (qt === 'truths' ? ' اكشف الغلط' : qt === 'odd' ? ' اكشف الغريب' : ' اكشف الإجابة') + '</button><button class="btn ghost" id="next">تخطّي</button>';
    }

    const num = Math.max(1, g.done + (g.marked ? 0 : 1));
    const prog = g.limit ? '<span class="pill ltr">' + Math.min(num, g.limit) + ' / ' + g.limit + '</span>' : '<span class="pill">سؤال ' + num + '</span>';
    app.innerHTML =
      '<div class="topbar"><button class="ib" id="quit">' + ic('x') + '</button><h2>' + T.title + '</h2>' + prog + '</div>' +
      (g.limit ? '<div class="bar"><i style="width:' + Math.round(100 * g.done / g.limit) + '%"></i></div>' : '') +
      board + '<div class="qwrap">' + body + '</div>' +
      '<div class="ctrl dock">' + ctrl + '</div>';

    app.querySelectorAll('.ps .ab button').forEach((b) => { b.onclick = () => score(+b.dataset.i, +b.dataset.d); });
    on('reveal', () => { g.revealed = true; markAsked(); renderGame(); });
    on('clue', () => { g.clues++; renderGame(); });
    on('next', loadNext);
    on('quit', gameMenu);
  }
  // قايمة زرار ✕: تراجع / إنهاء
  function gameMenu() {
    const last = game.history[game.history.length - 1];
    sheet('<div class="sh-goal">' + ic('trophy') + ' أول واحد يوصل ' + WIN_SCORE + ' نقط يكسب</div>' +
      '<button class="sh-it" data-a="undo"' + (last ? '' : ' disabled') + '>' + ic('undo') + ' تراجع عن آخر نقطة' +
      (last ? ' <small>(' + esc(game.players[last.i].name) + ' ' + (last.d > 0 ? '+' + last.d : '−' + (-last.d)) + ')</small>' : '') + '</button>' +
      '<button class="sh-it bad" data-a="end">' + ic('flag') + ' إنهاء وشوف النتيجة</button>' +
      '<button class="sh-it" data-a="back">' + ic('next') + ' كمّل اللعب</button>', (el, close) => {
      el.querySelectorAll('[data-a]').forEach((b) => {
        b.onclick = () => {
          close();
          if (b.dataset.a === 'undo') undo();
          else if (b.dataset.a === 'end') quitGame();
        };
      });
    });
  }

  // ---------- النتيجة ----------
  function renderResults() {
    if (!game) return go('home');
    const ranked = game.players.slice().sort((a, b) => b.score - a.score);
    const top = ranked[0].score;
    const winners = ranked.filter((p) => p.score === top);
    const solo = ranked.length === 1;
    const tie = !solo && winners.length > 1;
    const allTie = tie && winners.length === ranked.length;
    const pts = (n) => String(n).replace('-', '−');
    const stage = '<div class="stage">' + winners.map((p) =>
      '<div class="champ">' + '<span class="crown">' + ic('crown') + '</span>' + avatar(p.name, 'xl') + '<b>' + esc(p.name) + '</b><span class="sc ltr">' + pts(p.score) + '</span></div>').join('') + '</div>';
    const losers = ranked.filter((p) => winners.indexOf(p) < 0);
    app.innerHTML =
      '<canvas id="confetti"></canvas>' +
      '<div class="poster">' +
      '<div class="pt-title">' + (allTie ? 'تعادل!' : tie ? 'تعادل على المركز الأول' : solo ? 'خلصت التحدي 🎉' : 'الكسبان 🎉') + '</div>' +
      stage +
      (losers.length ? '<div class="losers">' + losers.map((p) =>
        '<div class="lose">' + avatar(p.name, 'md gray') + '<b>' + esc(p.name) + '</b><span class="ltr">' + pts(p.score) + '</span></div>').join('') + '</div>' : '') +
      '<div class="pt-foot"><img src="logo.jpg" alt=""><span>' + esc(TYPES[game.type].title) + ' · ' + game.done + ' سؤال</span></div>' +
      '</div>' +
      '<div class="spacer"></div>' +
      '<div class="ctrl"><button class="btn pri" id="again">' + ic('redo') + ' نلعب تاني</button><button class="btn" id="home">الرئيسية</button></div>' +
      (game.hist.qs.length ? '<button class="btn block" id="hqs" style="margin-top:8px">' + ic('list') + ' أسئلة التحدي ده (' + game.hist.qs.length + ') — شيرها</button>' : '') +
      (game.reached != null ? '<button class="btn ghost block" id="oops" style="margin-top:8px">' + ic('undo') + ' النقطة الأخيرة كانت غلط؟ رجّعها وكمّل</button>' : '');
    on('again', () => startGame(game.type, game.players.map((p) => p.name), game.limit, game.levelMode, game.cats));
    on('home', () => go('home'));
    on('hqs', () => { histId = game.hist.id; histFrom = 'results'; go('hist'); });
    on('oops', () => {
      const h = game.history.pop(); if (h) game.players[h.i].score -= h.d; histSync();
      game.reached = null; game.cheered = false; go('game');
    });
    if (!game.cheered) { game.cheered = true; if (!allTie) { cheer(); confetti(); } }
  }

  // صوت الفوز — بيتعمل بالكود من غير ملفات صوت
  let actx = null;
  function cheer() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t0 = actx.currentTime + 0.05;
      const notes = [[523.25, 0, .16], [659.25, .16, .16], [783.99, .32, .16], [1046.5, .48, .5], [783.99, .7, .14], [1046.5, .84, .7]];
      notes.forEach(([f, at, d]) => {
        [1, 2].forEach((h) => {
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = h === 1 ? 'triangle' : 'sine'; o.frequency.value = f * h;
          g.gain.setValueAtTime(0, t0 + at);
          g.gain.linearRampToValueAtTime(h === 1 ? .22 : .06, t0 + at + .02);
          g.gain.exponentialRampToValueAtTime(.0008, t0 + at + d + .25);
          o.connect(g).connect(actx.destination); o.start(t0 + at); o.stop(t0 + at + d + .3);
        });
      });
    } catch (e) { /* لو الصوت مش متاح نكمل عادي */ }
  }
  function confetti() {
    const c = document.getElementById('confetti'); if (!c) return;
    const dpr = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
    const cols = ['#F1D38A', '#E3B75A', '#C99A3E', '#7BD88F', '#ffffff', '#E9A3A3'];
    const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: -20 - Math.random() * H * .6, vx: (Math.random() - .5) * 2.2, vy: 2 + Math.random() * 3.2,
      r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now();
    (function step(t) {
      if (!document.body.contains(c)) return;
      const k = (t - t0) / 1000; x.clearRect(0, 0, W, H);
      ps.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vy += .03;
        x.save(); x.globalAlpha = Math.max(0, 1 - Math.max(0, k - 3.2) / 1.2); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
      });
      if (k < 4.4) requestAnimationFrame(step); else x.clearRect(0, 0, W, H);
    })(t0);
  }

  // ---------- بنك الأسئلة ----------
  let bankLevel = 'all', bankStatus = 'all', bankQuery = '', bankLimit = 60, bankOpen = {}, bankCat = '', bankSel = null; // bankSel: Set لما وضع التحديد شغال
  function itemText(type, q) {
    if (type === 'whowins') return q.q + ' ' + q.a;
    if (type === 'truths') return q.truths.join(' ') + ' ' + q.lie + ' ' + q.fix;
    if (type === 'odd') return q.items.join(' ') + ' ' + q.odd + ' ' + q.reason;
    if (type === 'link') return q.clues.join(' ') + ' ' + q.a + ' ' + q.explain;
    return q.a + ' ' + q.clues.join(' ');
  }
  function renderBank() {
    const type = bankType, m = asked(type);
    // الأسئلة المتوقفة مابتظهرش في البنك إلا لو كانت اتسألت (عشان تقدر ترجّعها)
    const bank = TYPES[type].bank().filter((q) => !q.off || q.id in m);
    const nAsked = bank.filter((q) => q.id in m).length;
    let list = bank;
    if (bankLevel !== 'all') list = list.filter((q) => q.level === bankLevel);
    if (bankStatus === 'left') list = list.filter((q) => !(q.id in m));
    else if (bankStatus === 'asked') list = list.filter((q) => q.id in m).sort((a, b) => (m[b.id] || 0) - (m[a.id] || 0));
    if (bankCat) list = list.filter((q) => (q.tags || [q.cat]).indexOf(bankCat) >= 0);
    if (bankQuery) {
      // كل كلمة في البحث لازم تكون موجودة في السؤال (بأي ترتيب)
      const words = norm(bankQuery).split(/\s+/).filter(Boolean);
      list = list.filter((q) => { const t = norm(itemText(type, q) + ' ' + (q.tags || []).join(' ')); return words.every((w) => t.indexOf(w) >= 0); });
    }
    const filtered = list;
    const total = list.length;
    list = list.slice(0, bankLimit);

    const item = (q) => {
      const isAsked = q.id in m, L = lvlInfo(q.level), open = bankOpen[q.id];
      let title, ans, more = '';
      if (type === 'whowins') { title = q.q; ans = '<div class="an">' + esc(q.a) + '</div>'; }
      else if (type === 'truths') {
        title = q.lie; ans = '<div class="an bad">✗ غلط — الصح: ' + esc(q.fix) + '</div>';
        if (open) more = q.truths.map((t) => '<div class="ln"><span>✓</span><span>' + esc(t) + '</span></div>').join('');
      } else if (type === 'odd') {
        title = q.items.concat([q.odd]).join(' · '); ans = '<div class="an bad">✗ الغريب: ' + qx(q.odd) + '</div>';
        if (open) more = '<div class="ln"><span>💡</span><span>' + esc(q.reason) + '</span></div>';
      } else if (type === 'link') {
        title = q.clues.join(' · '); ans = '<div class="an">' + esc(q.a) + '</div>';
        if (open) more = '<div class="ln"><span>💡</span><span>' + esc(q.explain) + '</span></div>';
      } else {
        title = q.a; ans = '<div class="an">' + esc(q.clues[q.clues.length - 1]) + '</div>';
        if (open) more = q.clues.map((c, i) => '<div class="ln"><span>' + (i + 1) + '</span><span>' + esc(c) + '</span></div>').join('');
      }
      if (bankSel) more = '';
      if (open && q.src && !bankSel) more += '<div class="ln"><span>📖</span><span class="muted">' + esc(q.src) + '</span></div>';
      const picked = bankSel && bankSel.has(q.id);
      return '<div class="it ' + (isAsked ? 'asked' : '') + (bankSel ? ' selmode' : '') + (picked ? ' picked' : '') + '" data-id="' + q.id + '"><div class="top">' +
        (bankSel ? '<span class="box">' + (picked ? ic('check') : '') + '</span>' : '') + '<span class="dot ' + L.cls + '"></span><span class="q">' + qx(title) + '</span></div>' + ans +
        (more ? '<div class="more">' + more + '</div>' : '') +
        '<div class="meta"><span>' + (isAsked ? '<span class="asked-tag">' + timeAgo(m[q.id]) + '</span>' : L.key + ' · ' + esc(q.cat)) + '</span>' +
        (bankSel ? '' : isAsked ? '<button class="rb" data-reset="' + q.id + '">' + ic('redo') + ' رجّعه</button>'
          : '<button class="rb mk" data-mark="' + q.id + '">' + ic('check') + ' علّم إنه اتسأل</button>') + '</div></div>';
    };
    const catsHere = CATS.filter((c) => bank.some((q) => (q.tags || [q.cat]).indexOf(c) >= 0));
    const selBar = () => {
      if (!bankSel) return '';
      const k = bankSel.size, ids = [...bankSel], nA = ids.filter((id) => id in m).length;
      return '<div class="selbar"><div class="row1"><b>' + k + ' مختار</b><button class="btn sm" id="selAll">اختار كل اللي ظاهر (' + total + ')</button><button class="btn sm ghost" id="selNone">فضّي</button></div>' +
        '<div class="row2"><button class="btn pri sm" id="selMark"' + (k - nA ? '' : ' disabled') + '>' + ic('check') + ' علّمهم (' + (k - nA) + ')</button>' +
        '<button class="btn sm" id="selReset"' + (nA ? '' : ' disabled') + '>' + ic('redo') + ' رجّعهم (' + nA + ')</button>' +
        '<button class="btn sm ghost" id="selOff">' + ic('x') + '</button></div></div>';
    };

    const nF = (bankLevel !== 'all') + (bankStatus !== 'all') + !!bankCat;
    const fTxt = [bankLevel !== 'all' ? bankLevel : '', bankStatus === 'left' ? 'لسه متسألش' : bankStatus === 'asked' ? 'اتسأل' : '', bankCat].filter(Boolean);
    app.innerHTML =
      '<div class="topbar"><button class="ib" id="back">' + ic('back') + '</button><h2>بنك الأسئلة</h2></div>' +
      '<div class="tabs">' + BASE.map((k) => '<button data-t="' + k + '" class="' + (k === type ? 'on' : '') + '">' + TYPES[k].title + '</button>').join('') + '</div>' +
      '<div class="srow"><div class="search">' + ic('search') + '<input id="q" placeholder="ابحث بأي كلمة..." value="' + esc(bankQuery) + '"></div>' +
      '<button class="fbtn' + (nF ? ' on' : '') + '" id="fltBtn">' + ic('tag') + '<span>فلتر</span>' + (nF ? '<i>' + nF + '</i>' : '') + '</button></div>' +
      (nF ? '<div class="fchips">' + fTxt.map((t) => '<span>' + esc(t) + '</span>').join('') + '<button id="fClear">' + ic('x') + ' امسح الفلاتر</button></div>' : '') +
      '<div class="listhead"><span>' + (nF || bankQuery ? 'ظاهر ' + total + ' سؤال' : bank.length + ' سؤال · فاضل ' + (bank.length - nAsked) + ' · اتسأل ' + nAsked) + '</span>' +
      (bankSel ? '' : '<button class="btn sm ghost" id="selOn">' + ic('list') + ' تحديد</button>') + '</div>' +
      (bankStatus === 'asked' && nAsked && !bankSel ? '<button class="btn sm block" id="resetAll" style="margin-bottom:10px">' + ic('redo') + ' رجّع كل الأسئلة اللي اتسألت (' + nAsked + ')</button>' : '') +
      '<div class="list">' + (list.length ? list.map(item).join('') : '<div class="empty">مفيش أسئلة هنا</div>') + '</div>' +
      (total > bankLimit ? '<button class="btn block load-more" id="more">عرض المزيد (' + (total - bankLimit) + ')</button>' : '') +
      selBar();

    on('fltBtn', () => bankFilterSheet(catsHere, bank, m));
    on('fClear', () => { bankLevel = 'all'; bankStatus = 'all'; bankCat = ''; bankLimit = 60; renderBank(); });
    on('back', () => go(bankFrom));
    const tabOn = app.querySelector('.tabs .on');
    if (tabOn) tabOn.scrollIntoView({ inline: 'center', block: 'nearest' });
    app.querySelectorAll('.tabs button').forEach((b) => { b.onclick = () => { bankType = b.dataset.t; bankLimit = 60; bankOpen = {}; bankSel = null; bankCat = ''; renderBank(); }; });
    const qi = document.getElementById('q');
    let tm;
    qi.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { bankQuery = qi.value.trim(); bankLimit = 60; renderBank(); const n = document.getElementById('q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    on('more', () => { const y = window.scrollY; bankLimit += 100; renderBank(); window.scrollTo(0, y); });
    const keep = (fn) => () => { const y = window.scrollY; fn(); renderBank(); window.scrollTo(0, y); };
    on('selOn', keep(() => { bankSel = new Set(); bankOpen = {}; }));
    on('selOff', keep(() => { bankSel = null; }));
    on('selNone', keep(() => { bankSel.clear(); }));
    on('selAll', keep(() => { filtered.forEach((q) => bankSel.add(q.id)); }));
    on('selMark', async () => {
      const ids = [...bankSel].filter((id) => !(id in m)); if (!ids.length) return;
      if (!(await confirmBox('تعلّم ' + ids.length + ' سؤال إنهم اتسألوا؟ مش هيطلعوا في اللعب لحد ما ترجّعهم.', 'علّمهم', 'لأ'))) return;
      const mm = asked(type), now = Date.now(); ids.forEach((id) => { mm[id] = now; }); setAsked(type, mm);
      const y = window.scrollY; bankSel = null; renderBank(); window.scrollTo(0, y); toast('اتعلّم ' + ids.length + ' سؤال ✅');
    });
    on('selReset', async () => {
      const ids = [...bankSel].filter((id) => id in m); if (!ids.length) return;
      if (!(await confirmBox('ترجّع ' + ids.length + ' سؤال كأنهم متسألوش؟', 'رجّعهم', 'لأ'))) return;
      const mm = asked(type); ids.forEach((id) => { delete mm[id]; }); setAsked(type, mm);
      const y = window.scrollY; bankSel = null; renderBank(); window.scrollTo(0, y); toast('رجعوا ' + ids.length + ' سؤال ✅');
    });
    on('resetAll', async () => {
      if (!(await confirmBox('ترجّع كل الأسئلة اللي اتسألت في "' + TYPES[type].title + '" كأنها متسألتش؟', 'رجّعهم', 'لأ'))) return;
      setAsked(type, {}); renderBank(); toast('رجعوا كلهم ✅');
    });
    app.querySelectorAll('.it').forEach((el) => {
      el.onclick = async (e) => {
        const y = window.scrollY;
        if (bankSel) {
          const id = el.dataset.id; bankSel.has(id) ? bankSel.delete(id) : bankSel.add(id);
          renderBank(); window.scrollTo(0, y); return;
        }
        const r = e.target.closest('[data-reset]');
        if (r) {
          if (!(await confirmBox('ترجّع السؤال ده كأنه متسألش؟ هيرجع يطلع في اللعب تاني.', 'رجّعه', 'لأ'))) return;
          const mm = asked(type); delete mm[r.dataset.reset]; setAsked(type, mm);
          toast('السؤال رجع للأسئلة اللي متسألتش'); renderBank(); window.scrollTo(0, y); return;
        }
        const mk = e.target.closest('[data-mark]');
        if (mk) {
          if (!(await confirmBox('تعلّم السؤال ده إنه اتسأل؟ مش هيطلع في اللعب لحد ما ترجّعه.', 'علّمه', 'لأ'))) return;
          // تعليم يدوي: السؤال ده اتسأل قبل كدا (برا التطبيق مثلًا) فمش هيطلع في اللعب
          const mm = asked(type); mm[mk.dataset.mark] = Date.now(); setAsked(type, mm);
          toast('اتعلّم إنه اتسأل ✅'); renderBank(); window.scrollTo(0, y); return;
        }
        if (type === 'whowins') return;
        bankOpen[el.dataset.id] = !bankOpen[el.dataset.id]; renderBank();
      };
    });
  }

  // فلاتر البنك في قايمة من تحت — الاختيار بيتطبق لما تدوس "اعرض"
  function bankFilterSheet(catsHere, bank, m) {
    const d = { level: bankLevel, status: bankStatus, cat: bankCat };
    const grp = (key, title, opts) => '<h4>' + title + '</h4><div class="chips" data-k="' + key + '">' +
      opts.map(([v, t]) => '<button class="chip" data-v="' + esc(v) + '">' + esc(t) + '</button>').join('') + '</div>';
    const count = () => bank.filter((q) => (d.level === 'all' || q.level === d.level) &&
      (d.status === 'all' || (d.status === 'asked') === (q.id in m)) && (!d.cat || (q.tags || [q.cat]).indexOf(d.cat) >= 0)).length;
    sheet(grp('level', 'الصعوبة', [['all', 'الكل']].concat(LEVELS.map((l) => [l.key, l.key]))) +
      grp('status', 'الحالة', [['all', 'الكل'], ['left', 'لسه متسألش'], ['asked', 'اتسأل']]) +
      grp('cat', 'التصنيف', [['', 'الكل']].concat(catsHere.map((c) => [c, c]))) +
      '<div class="row"><button class="btn pri" id="fGo"></button><button class="btn" id="fReset">مسح</button></div>', (el, close) => {
      const paint = () => {
        el.querySelectorAll('[data-k]').forEach((g) => g.querySelectorAll('.chip').forEach((b) => b.classList.toggle('on', d[g.dataset.k] === b.dataset.v)));
        el.querySelector('#fGo').textContent = 'اعرض ' + count() + ' سؤال';
      };
      el.querySelectorAll('[data-k] .chip').forEach((b) => { b.onclick = () => { d[b.parentNode.dataset.k] = b.dataset.v; paint(); }; });
      el.querySelector('#fReset').onclick = () => { d.level = 'all'; d.status = 'all'; d.cat = ''; paint(); };
      el.querySelector('#fGo').onclick = () => { close(); bankLevel = d.level; bankStatus = d.status; bankCat = d.cat; bankLimit = 60; renderBank(); window.scrollTo(0, 0); };
      paint();
    });
  }

  // ---------- سجل التحديات ----------
  // كل تحدي بيتسجل فيه الأسئلة اللي اتسألت بالترتيب (اللي اتكشفت أو اتاخد عليها نقطة)
  const HMAX = 300;
  const hist = () => store.get('history', []);
  function histPut(e) {
    e.upd = Date.now();
    const h = hist(), i = h.findIndex((x) => x.id === e.id);
    if (i >= 0) h[i] = e; else h.unshift(e);
    store.set('history', h.slice(0, HMAX));
    cloudPushSoon();
  }
  const qIndex = {};
  function findQ(t, id) {
    if (!TYPES[t]) return null;
    if (!qIndex[t]) { qIndex[t] = {}; TYPES[t].bank().forEach((q) => { qIndex[t][q.id] = q; }); }
    return qIndex[t][id] || null;
  }
  const fmtDate = (t) => { const d = new Date(t); return d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }); };
  // ترتيب ثابت للجمل (عشان الغلطة/الغريب ميبقاش دايمًا في الآخر)
  function mixIn(list, extra, id) {
    let h = 0; String(id).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) % 997; });
    const r = list.slice(); r.splice(h % (list.length + 1), 0, extra); return r;
  }
  function qShare(t, q, n, withAns, showType) {
    const pre = n + ') ' + (showType ? '[' + TYPES[t].title + '] ' : '');
    let body, ans;
    if (t === 'whowins') { body = q.q; ans = q.a; }
    else if (t === 'truths') { body = 'طلّع الجملة الغلط:\n' + mixIn(q.truths, q.lie, q.id).map((x) => '   • ' + x).join('\n'); ans = 'الغلط: ' + q.lie + '\n   الصح: ' + q.fix; }
    else if (t === 'odd') { body = 'مين الغريب؟ ' + mixIn(q.items, q.odd, q.id).join(' · '); ans = 'الغريب: ' + q.odd + (q.reason ? ' — ' + q.reason : ''); }
    else if (t === 'link') { body = 'إيه الرابط؟ ' + q.clues.join(' · '); ans = q.a + (q.explain ? ' — ' + q.explain : ''); }
    else { body = 'مين أنا؟\n' + q.clues.map((c, i) => '   ' + (i + 1) + '. ' + c).join('\n'); ans = q.a; }
    return pre + body + (withAns ? '\n   ✅ ' + ans : '');
  }
  function histText(e, withAns) {
    const T = TYPES[e.type] || { title: '' };
    const qs = e.qs.map(([t, id]) => [t, findQ(t, id)]).filter((x) => x[1]);
    const showType = qs.some((x) => x[0] !== qs[0][0]);
    return '🏆 تحديات المشكاة — ' + (e.title || T.title) + '\n' + fmtDate(e.at) +
      (e.players && e.players.length ? '\n' + e.players.slice().sort((a, b) => b.score - a.score).map((p) => p.name + ' ' + p.score).join(' · ') : '') +
      '\n' + qs.length + ' سؤال\n\n' +
      qs.map(([t, q], i) => qShare(t, q, i + 1, withAns, showType)).join('\n\n');
  }
  function renderHistory() {
    const h = hist();
    app.innerHTML =
      '<div class="topbar"><button class="ib" id="back">' + ic('back') + '</button><h2>سجل التحديات</h2></div>' +
      (h.length ? '<p class="sub">كل تحدي بتلعبه بيتسجل هنا بالأسئلة اللي اتسألت فيه — دوس عليه عشان تشيره.</p>' +
        '<div class="list">' + h.map((e) => {
          const T = TYPES[e.type] || { title: '', icon: 'list' };
          const pl = (e.players || []).slice().sort((a, b) => b.score - a.score);
          return '<button class="hrow" data-h="' + esc(e.id) + '"><span class="ico">' + ic(T.icon) + '</span><span class="tx"><b>' + esc(e.title || T.title) + '</b>' +
            '<small>' + fmtDate(e.at) + '</small>' +
            (pl.length ? '<small class="pls">' + pl.map((p) => esc(p.name) + ' <span class="ltr">' + p.score + '</span>').join(' · ') + '</small>' : '') + '</span>' +
            '<span class="cnt"><strong>' + e.qs.length + '</strong>سؤال</span></button>';
        }).join('') + '</div>'
        : '<div class="empty">لسه مفيش تحديات متسجلة — أول ما تلعب تحدي هيظهر هنا.</div>');
    on('back', () => go('home'));
    app.querySelectorAll('.hrow').forEach((b) => { b.onclick = () => { histId = b.dataset.h; histFrom = 'history'; go('hist'); }; });
  }
  function renderHist() {
    const e = hist().find((x) => x.id === histId);
    if (!e) return go('history');
    const T = TYPES[e.type] || { title: '' };
    const withAns = store.get('shareAns', true);
    const qs = e.qs.map(([t, id]) => [t, findQ(t, id)]).filter((x) => x[1]);
    const showType = qs.some((x) => x[0] !== qs[0][0]);
    const pl = (e.players || []).slice().sort((a, b) => b.score - a.score);
    // الأسئلة اللي لسه متعلّمة إنها اتسألت من أسئلة التحدي ده
    const still = qs.filter(([t, q]) => q.id in asked(t));
    const stillN = still.length;
    app.innerHTML =
      '<div class="topbar"><button class="ib" id="back">' + ic('back') + '</button><h2>' + esc(e.title || T.title) + '</h2></div>' +
      '<div class="panel hsum"><div class="muted">' + fmtDate(e.at) + ' · ' + qs.length + ' سؤال</div>' +
      (pl.length ? '<div class="hpl">' + pl.map((p) => '<span>' + avatar(p.name, 'xs') + esc(p.name) + ' <b class="ltr">' + p.score + '</b></span>').join('') + '</div>' : '') + '</div>' +
      '<button class="toggle' + (withAns ? ' on' : '') + '" id="ansT"><span class="sw"></span>مع الإجابات</button>' +
      '<div class="list hq">' + qs.map(([t, q], i) => '<div class="it"><div class="top"><span class="num">' + (i + 1) + '</span><span class="q">' +
        esc(qShare(t, q, '', false, showType).replace(/^\) /, '')).replace(/\n/g, '<br>') + '</span>' +
        '<button class="rm" data-rm="' + i + '" aria-label="شيل السؤال">' + ic('x') + '</button></div>' +
        (withAns ? '<div class="an">' + esc(qShare(t, q, '', true, false).split('\n   ✅ ').pop()).replace(/\n/g, '<br>') + '</div>' : '') + '</div>').join('') + '</div>' +
      (stillN ? '<button class="btn block" id="hBack" style="margin-top:12px">' + ic('redo') + ' رجّع أسئلة التحدي ده كأنها متسألتش (' + stillN + ')</button>'
        : '<p class="hint" style="text-align:center">' + ic('check') + ' كل أسئلة التحدي ده متاحة تطلع في اللعب تاني.</p>') +
      '<button class="btn ghost block" id="hDel" style="margin-top:8px;color:var(--bad)">' + ic('x') + ' امسحه من السجل</button>' +
      '<div class="spacer"></div>' +
      '<div class="dock ctrl"><button class="btn pri" id="hShare">' + ic('next') + ' شير</button><button class="btn" id="hCopy">' + ic('list') + ' انسخ</button></div>';
    on('back', () => go(histFrom));
    on('ansT', () => { const y = window.scrollY; store.set('shareAns', !withAns); renderHist(); window.scrollTo(0, y); });
    on('hShare', () => {
      const txt = histText(e, withAns);
      if (Bridge && Bridge.share) Bridge.share(txt);
      else if (navigator.share) navigator.share({ text: txt }).catch(() => {});
      else copyText(txt);
    });
    on('hCopy', () => copyText(histText(e, withAns)));
    app.querySelectorAll('[data-rm]').forEach((b) => {
      b.onclick = async () => {
        const [t, q] = qs[+b.dataset.rm];
        if (!(await confirmBox('تشيل السؤال ده من التحدي وترجّعه كأنه متسألش؟ هيرجع يطلع في اللعب تاني.', 'شيله', 'لأ'))) return;
        const m = asked(t); if (q.id in m) { delete m[q.id]; setAsked(t, m); }
        const cur = hist().find((x) => x.id === e.id) || e;
        const k = cur.qs.findIndex((x) => x[0] === t && x[1] === q.id);
        if (k >= 0) cur.qs.splice(k, 1);
        if (game && game.hist.id === cur.id) { game.hist.qs = cur.qs.slice(); }
        const y = window.scrollY;
        if (!cur.qs.length) {
          store.set('history', hist().filter((x) => x.id !== cur.id));
          const d = store.get('hdel', {}); d[cur.id] = Date.now(); store.set('hdel', d); cloudPushSoon();
          toast('السؤال رجع — والتحدي اتشال من السجل لأنه فضي'); go('history'); return;
        }
        histPut(cur); renderHist(); window.scrollTo(0, y); toast('السؤال اتشال من التحدي ورجع ✅');
      };
    });
    on('hBack', async () => {
      if (!(await confirmBox('ترجّع ' + stillN + ' سؤال من التحدي ده كأنهم متسألوش؟ هيرجعوا يطلعوا في اللعب تاني، والتحدي هيفضل في السجل.', 'رجّعهم', 'لأ'))) return;
      const by = {};
      still.forEach(([t, q]) => { (by[t] = by[t] || []).push(q.id); });
      Object.keys(by).forEach((t) => { const m = asked(t); by[t].forEach((id) => { delete m[id]; }); setAsked(t, m); });
      const y = window.scrollY; renderHist(); window.scrollTo(0, y);
      toast('رجعوا ' + stillN + ' سؤال ✅');
    });
    on('hDel', async () => {
      if (!(await confirmBox('تمسح التحدي ده من السجل؟ الأسئلة هتفضل متعلّمة إنها اتسألت.', 'امسحه', 'لأ'))) return;
      store.set('history', hist().filter((x) => x.id !== e.id));
      const d = store.get('hdel', {}); d[e.id] = Date.now(); store.set('hdel', d); cloudPushSoon();
      go('history');
    });
  }
  function copyText(txt) {
    if (Bridge && Bridge.copy) { Bridge.copy(txt); toast('اتنسخت ✅'); return; }
    const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('اتنسخت ✅'); } catch (er) { toast('مقدرتش أنسخ'); }
    ta.remove();
  }
  // مرة واحدة: الأسئلة اللي كانت متعلّمة في "مين يكسب" قبل التحديث تتحط في تحدي لوحدها
  (function migrateHistory() {
    if (store.get('histMig1', false)) return;
    const m = asked('whowins');
    const ids = Object.keys(m).filter((id) => findQ('whowins', id)).sort((a, b) => (m[a] || 0) - (m[b] || 0));
    if (ids.length) histPut({ id: 'hmig1', type: 'whowins', title: 'مين يكسب — اللي اتسأل قبل كدا', at: Date.now(), players: [], qs: ids.map((id) => ['whowins', id]) });
    store.set('histMig1', true);
  })();

  // ---------- الإعدادات ----------
  function accountPanel() {
    if (!canSync()) return '';
    if (!account) {
      return '<div class="panel acct"><h3>' + ic('user') + ' حسابك</h3>' +
        '<p class="hint" style="margin-top:0">سجّل الدخول بجوجل عشان الأسئلة اللي اتسألت وسجل التحديات يتحفظوا على حسابك، ومايضيعوش لو غيرت الموبايل أو مسحت التطبيق.</p>' +
        '<button class="btn block gbtn" id="gIn"><span class="g">G</span> سجّل الدخول بجوجل</button></div>';
    }
    const at = store.get('syncedAt', 0);
    return '<div class="panel acct"><h3>' + ic('user') + ' حسابك</h3>' +
      '<div class="who">' + (account.photo ? '<img src="' + esc(account.photo) + '" alt="">' : '<span class="av md"><b>' + esc((account.name || account.email || '?').charAt(0)) + '</b></span>') +
      '<div><b>' + esc(account.name || '') + '</b><small class="ltr">' + esc(account.email || '') + '</small></div></div>' +
      '<p class="hint">' + (syncState === 'err' ? '⚠️ آخر مزامنة ماكملتش — هنحاول تاني لوحدنا لما النت يرجع.' : at ? '✅ متزامن — آخر مرة: ' + new Date(at).toLocaleString('ar-EG') : 'بيتزامن...') + '</p>' +
      '<div class="row2"><button class="btn sm" id="gSync">' + ic('redo') + ' زامن دلوقتي</button><button class="btn sm danger" id="gOut">خروج</button></div></div>';
  }
  function renderSettings() {
    const last = store.get('lastCheck', 0);
    app.innerHTML =
      '<div class="topbar"><button class="ib" id="back">' + ic('back') + '</button><h2>الإعدادات</h2></div>' +
      accountPanel() +
      '<div class="panel"><h3>' + ic('book') + ' بنك الأسئلة</h3>' +
      BASE.map((k) => {
        const am = asked(k), n = TYPES[k].bank().filter((q) => !q.off || q.id in am).length, r = remaining(k);
        return '<button class="row-link" data-type="' + k + '"><span class="ico">' + ic(TYPES[k].icon) + '</span><span class="tx"><b>' + TYPES[k].title + '</b><small>' + n + ' سؤال — فاضل ' + r + ' متسألوش</small></span><span class="chev">' + ic('chev') + '</span></button>';
      }).join('') +
      '<p class="hint">دوس على أي تحدي عشان تشوف كل الأسئلة بإجاباتها، وترجّع اللي اتسأل.</p></div>' +
      '<div class="panel"><h3>' + ic('up') + ' التحديثات</h3>' +
      '<div class="ver"><span class="muted">النسخة اللي عندك</span><b class="ltr">' + esc(appVersion()) + '</b></div>' +
      updateBanner() +
      '<button class="btn block" id="chk" style="margin-top:12px">' + ic('redo') + ' اتأكد من وجود تحديث</button>' +
      '<p class="hint">' + (last ? 'آخر مرة اتأكدنا: ' + new Date(last).toLocaleString('ar-EG') : 'التطبيق بيتأكد لوحده كل ما تفتحه.') + '</p></div>' +
      '<div class="panel"><h3>' + ic('redo') + ' البداية من الأول</h3><button class="btn danger block" id="resetAll">رجّع كل الأسئلة في كل التحديات</button></div>' +
      '<p class="hint" style="text-align:center">تحديات المشكاة</p>';
    on('back', () => go('home'));
    on('gIn', signIn);
    on('gOut', signOut);
    on('gSync', () => { const b = document.getElementById('gSync'); b.disabled = true; cloudSync().finally(() => { if (screen === 'settings') renderSettings(); }); });
    app.querySelectorAll('.row-link').forEach((b) => { b.onclick = () => { bankType = b.dataset.type; bankLevel = 'all'; bankStatus = 'all'; bankQuery = ''; bankCat = ''; bankSel = null; bankLimit = 60; bankFrom = 'settings'; go('bank'); }; });
    on('chk', () => { const b = document.getElementById('chk'); b.disabled = true; checkUpdate(true).finally(() => { if (screen === 'settings') renderSettings(); }); });
    on('resetAll', async () => {
      if (!(await confirmBox('ترجّع كل الأسئلة في كل التحديات كأنها متسألتش؟', 'أيوه', 'لأ'))) return;
      BASE.forEach((k) => setAsked(k, {})); renderSettings(); toast('رجعنا من الأول ✅');
    });
    bindUpdate();
  }

  // علامة الحساب في كل الصفحات: صورتك ونقطة خضرا لو داخل بجوجل، وأيقونة رمادي لو مش داخل
  function acctBadge() {
    if (!canSync()) return null;
    const el = document.createElement('button');
    el.id = 'acctBadge'; el.className = 'acct-badge' + (account ? ' on' : '');
    el.setAttribute('aria-label', account ? 'داخل بحساب جوجل' : 'مش داخل بحساب');
    el.innerHTML = account
      ? (account.photo ? '<img src="' + esc(account.photo) + '" alt="">' : '<b>' + esc((account.name || account.email || '?').charAt(0)) + '</b>') + '<i></i>'
      : ic('user');
    el.onclick = () => {
      if (screen === 'game') { toast(account ? 'داخل بحساب ' + (account.email || account.name) + ' ✅' : 'مش داخل بحساب جوجل — تقدر تدخل من الإعدادات'); return; }
      if (screen !== 'settings') go('settings');
      else toast(account ? 'داخل بحساب ' + (account.email || account.name) : 'مش داخل بحساب جوجل');
    };
    return el;
  }
  let badgeKey = '';
  new MutationObserver(() => {
    const cur = document.getElementById('acctBadge'), key = account ? account.uid + (account.photo || '') : '';
    if (cur && cur.parentNode === app && badgeKey === key) return;
    if (cur) cur.remove();
    const b = acctBadge(); badgeKey = key;
    if (b) app.insertBefore(b, app.firstChild);
  }).observe(app, { childList: true });

  render();
  setTimeout(() => checkUpdate(false), 800);
  setTimeout(cloudSync, 400);
  // لما ترجع للتطبيق من برا نزامن، عشان لو موبايل تاني غيّر حاجة
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') cloudSync(); });
})();
