// Shared namespace: content files register questions, figures and calculators here.
window.VO = {
  meta: {},          // content/meta.js: title, exam date, sections, sources
  qs: {},            // question number -> question
  figs: {},          // figure id -> { svg: () => string, caption }
  calcs: {},         // calculator id -> { title, render(root) }

  addQ(q) { this.qs[q.no] = q; },
  addFig(id, f) { this.figs[id] = f; },
  addCalc(c) { this.calcs[c.id] = c; },
};

// ---------- DOM helpers ----------
VO.el = function (tag, attrs, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return e;
};

VO.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Inline markup in content strings: **bold**, *italic*, [text](#q-12), H_2O-style sub/sup via _{..} ^{..}.
VO.md = function (s) {
  return VO.esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((#[\w-]+)\)/g, '<a href="$2">$1</a>')
    .replace(/_\{(.+?)\}/g, '<sub>$1</sub>')
    .replace(/\^\{(.+?)\}/g, '<sup>$1</sup>');
};
VO.mdEl = (tag, s, attrs) => VO.el(tag, Object.assign({ html: VO.md(s) }, attrs || {}));

// ---------- sources ----------
// "lec:3" (lecture notes, PDF page), "prac:9" (practice answers), "S:27" (book key : page).
VO.parseSrc = function (s) {
  const [key, page] = String(s).split(':');
  const src = VO.meta.sources[key];
  return { key, page, src, lit: !!(src && src.lit) };
};
VO.srcChip = function (s) {
  const { key, page, src } = VO.parseSrc(s);
  if (!src) return VO.el('span', { class: 'chip bad' }, '?' + s);
  if (src.lit) {
    const label = '[' + src.n + (page ? ', с. ' + page : '') + ']';
    return VO.el('a', { class: 'chip lit', href: '#sources', title: src.short + (page ? ', с. ' + page : '') }, label);
  }
  const label = src.short + (page ? ', с. ' + page : '');
  return VO.el('span', { class: 'chip ' + key, title: src.full }, label);
};
VO.isLit = srcs => (srcs || []).some(s => VO.parseSrc(s).lit);

// ---------- storage (localStorage, failure-tolerant) ----------
VO.store = {
  get(key, def) {
    try {
      const v = localStorage.getItem('vo.' + key);
      return v == null ? def : JSON.parse(v);
    } catch (e) { return def; }
  },
  set(key, val) {
    try { localStorage.setItem('vo.' + key, JSON.stringify(val)); } catch (e) { /* private mode */ }
  },
  exportAll() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith('vo.')) out[k] = localStorage.getItem(k);
      }
    } catch (e) { /* ignore */ }
    return out;
  },
  importAll(obj) {
    for (const [k, v] of Object.entries(obj)) {
      if (k.startsWith('vo.')) try { localStorage.setItem(k, v); } catch (e) { /* ignore */ }
    }
  },
};

// ---------- question status: 0 new, 1 read, 2 review again, 3 know ----------
VO.status = {
  all() { return VO.store.get('status', {}); },
  get(no) { return this.all()[no] || 0; },
  set(no, v) { const a = this.all(); a[no] = v; VO.store.set('status', a); },
  label: ['не начат', 'прочитан', 'повторить', 'знаю'],
  cls: ['new', 'read', 'again', 'know'],
};

// ---------- spaced repetition (simplified SM-2), used by cards and tickets ----------
VO.sr = {
  state() { return VO.store.get('sr', {}); },
  today() { return Math.floor(Date.now() / 86400000); },
  isDue(id) { const s = this.state()[id]; return !s || s.due <= this.today(); },
  isNew(id) { return !this.state()[id]; },
  // grade: 0 = again, 1 = hard, 2 = good, 3 = easy
  review(id, grade) {
    const all = this.state();
    const s = all[id] || { ease: 2.5, interval: 0, reps: 0 };
    if (grade === 0) { s.reps = 0; s.interval = 0; s.ease = Math.max(1.3, s.ease - 0.2); }
    else {
      s.reps += 1;
      if (s.reps === 1) s.interval = grade === 3 ? 3 : 1;
      else if (s.reps === 2) s.interval = grade === 1 ? 3 : 6;
      else s.interval = Math.round(s.interval * (grade === 1 ? 1.2 : grade === 3 ? s.ease * 1.3 : s.ease));
      s.ease = Math.max(1.3, s.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0));
    }
    s.due = this.today() + s.interval;
    all[id] = s;
    VO.store.set('sr', all);
  },
};

VO.allCards = function () {
  const out = [];
  for (const q of VO.qList()) (q.cards || []).forEach((c, i) => out.push(Object.assign({ id: 'c' + q.no + '-' + i, q: q.no }, c)));
  return out;
};
VO.allQuiz = function () {
  const out = [];
  for (const q of VO.qList()) (q.quiz || []).forEach((t, i) => out.push(Object.assign({ id: 't' + q.no + '-' + i, qn: q.no }, t)));
  return out;
};

// Questions in exam order (1..37); missing ones are skipped.
VO.qList = () => Object.keys(VO.qs).map(Number).sort((a, b) => a - b).map(n => VO.qs[n]);
VO.sectionOf = no => VO.meta.sections.find(s => s.qs.includes(no));

VO.shuffle = function (arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

VO.daysToExam = function () {
  const d = VO.store.get('examDate', VO.meta.examDate);
  if (!d) return null;
  return Math.max(0, Math.ceil((new Date(d + 'T09:00:00') - Date.now()) / 86400000));
};
