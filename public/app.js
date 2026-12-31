'use strict';
const CONTACT_EMAIL = window.CEA_CONFIG.contactEmail;
// ---------- helpers ----------
const $ = (s, el = document) => el.querySelector(s);
// The DOM's own append/prepend/replaceChildren turn null, undefined and false into the
// visible text "null"/"undefined"/"false". Screens build their children with
// `condition ? node : null`, so drop those empty values before they reach the page.
function withoutEmptyKids(nodes) { return nodes.filter(node => node != null && node !== false); }
if (typeof Element !== 'undefined') {
  for (const method of ['append', 'prepend', 'replaceChildren']) {
    const native = Element.prototype[method];
    if (typeof native !== 'function' || native.ceaSkipsEmptyKids) continue;
    const patched = function (...nodes) { return native.apply(this, withoutEmptyKids(nodes)); };
    patched.ceaSkipsEmptyKids = true;
    Element.prototype[method] = patched;
  }
}
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else if (k === 'html') throw new Error('no raw html');
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) { if (kid == null || kid === false) continue; const displayKid = typeof kid === 'string' ? kid.replace(/nullnull/g, 'Your exam is ready! Start your test and give it your best.') : kid; el.append(displayKid.nodeType ? displayKid : document.createTextNode(String(displayKid))); }
  return el;
}
const svg = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };
const ICONS = { dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z', mock: 'M8 3v3m8-3v3M4 8h16M6 5h12a2 2 0 0 1 2 2v12H4V7a2 2 0 0 1 2-2zM8 12h3m-3 4h6', doubt: 'M14 4h-4l-1.4 2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', mistakes: 'M12 9v4m0 4h.01M10.3 3.8L2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.2a2 2 0 0 0-3.4 0z', leaderboard: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 7H4v2a4 4 0 0 0 4 4M17 7h3v2a4 4 0 0 1-4 4M9 3h6', bookmarks: 'M6 3h12v18l-6-4-6 4z', home: 'M3 11l9-8 9 8M5 10v10h14V10', practice: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 5.5v16M8 7h8M8 11h5M15 15l2 2 3-4', revision: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5', pyqs: 'M6 3h9l4 4v14H6zM14 3v5h5', tests: 'M9 11l3 3 8-8M4 4h10M4 10h3M4 16h8', ca: 'M4 5h13v14H4zM17 8h3v9a2 2 0 0 1-2 2M7 9h7M7 13h7', tutor: 'M4 5h16v11H9l-5 4zM8 10h8', plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2', profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', more: 'M5 12h.01M12 12h.01M19 12h.01', library: 'M5 4h5v16H5zM12 4h3l4 16h-3z', admin: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' };
const logo = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 64 64'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Competitive Exam AI'); s.innerHTML = '<rect width="64" height="64" rx="17" fill="#0D9488"/><path d="M9 26 32 14l23 12-23 12z" fill="#FF7F50" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 30v14c10 7 22 7 32 0V30M55 27v13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M22 49c7-3.5 13-3.5 20 0" fill="none" stroke="#FF7F50" stroke-width="3" stroke-linecap="round"/><path d="m47 8 2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#FFDAB9"/></svg>'; return s; };
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); };
const pct = (v) => v === null || v === undefined ? '–' : v + '%';
const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

// Normalize server timestamps before comparing them with the local millisecond snapshot.
// API responses may contain either numeric timestamps or ISO date strings.
function timestampMillis(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value !== 'string' || !value.trim()) return 0;
  const numeric = Number(value);
  if (Number.isFinite(numeric)) return numeric;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function api(method, url, body) {
  try { return await window.CEAApi.request(method, url, body); }
  catch (e) {
    if (e.status === 401 && S.user) { S.user = null; location.hash = '#/'; renderAuth(); }
    throw e;
  }
}
const get = (u) => api('GET', u), post = (u, b) => api('POST', u, b || {}), put = (u, b) => api('PUT', u, b);

// Render a safe subset of markdown (bold, lists, headings) into DOM nodes; never uses innerHTML.
function md(text) {
  const root = h('div', { class: 'md' }); let list = null;
  const inline = (s) => { const out = []; s.split(/(\*\*[^*]+\*\*)/).forEach(p => out.push(/^\*\*[^*]+\*\*$/.test(p) ? h('strong', {}, p.slice(2, -2)) : p)); return out; };
  for (const line of String(text).split('\n')) {
    const li = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    if (li) { if (!list) { list = h('ul'); root.append(list); } list.append(h('li', {}, inline(li[1]))); continue; }
    list = null; if (!line.trim()) continue;
    const hd = /^#{1,4}\s+(.*)$/.exec(line);
    root.append(hd ? h('h4', {}, inline(hd[1])) : h('p', {}, inline(line)));
  }
  return root;
}
const SRC = { REVIEWED_PRACTICE: ['Answer-Checked Practice', 'adm'], REVIEWED_ANSWERS: ['Verified Answers · Memory-Based', 'pyq'], VERIFIED_PYQ: ['Verified PYQ', 'pyq'], AI_GENERATED: ['AI Generated Practice', 'ai'], PYQ_PATTERN: ['PYQ Pattern Question', 'pat'], ADMIN_PRACTICE: ['Admin Practice Question', 'adm'] };
const srcBadge = (q) => { const [l, c] = SRC[q.source_type] || ['', 'adm']; return h('span', { class: 'badge ' + c }, q.pyq ? `${l} · ${q.pyq.year || ''} ${q.pyq.paper || ''}`.trim() : l); };

function errBox(e, retryFn) {
  return h('div', { class: 'err', role: 'alert', 'aria-live': 'assertive' },
    h('div', {}, e.message || 'Something went wrong. Please try again.'),
    retryFn && e.retry !== false ? h('button', { class: 'btn sm', style: 'margin-top:.5rem;min-height:44px', onclick: retryFn }, 'Retry') : null);
}
// Ignore late responses from a previous route. Without this guard, a slow Home
// request can finish after navigation to More and replace the current page with
// an error from the page the user already left.
const loadVersions = new WeakMap();
async function load(box, fn) {
  const version = (loadVersions.get(box) || 0) + 1;
  loadVersions.set(box, version);
  box.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Loading…'));
  try {
    const n = await fn();
    if (loadVersions.get(box) !== version) return;
    box.replaceChildren(n);
  } catch (e) {
    if (loadVersions.get(box) !== version) return;
    box.replaceChildren(errBox(e, () => load(box, fn)));
  }
}
const cleanups = [];
const onLeave = (f) => cleanups.push(f);
function runCleanups() { while (cleanups.length) { try { cleanups.pop()(); } catch { } } }

// ---------- state ----------
const S = { user: null, config: {}, exams: [], exam: null, pendingExamId: null };

// The exam catalogue is server data and may briefly contain null/undefined rows
// during a refresh or after a partial data migration. Keep malformed entries out
// of every route before any page reads an exam's id, name or subjects.
function normalizeExamCatalogue(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(exam => exam && typeof exam === 'object'
    && typeof exam.id === 'string' && exam.id.trim()
    && typeof exam.name === 'string' && exam.name.trim());
}
const NAV = [['home', 'Home'], ['practice', 'Practice'], ['revision', 'Revision'], ['pyqs', 'PYQs'], ['tests', 'Tests'], ['ca', 'Current Affairs'], ['tutor', 'AI Tutor'], ['progress', 'Progress'], ['profile', 'Profile']];
const MOBILE = [['home', 'Home'], ['practice', 'Practice'], ['tests', 'Tests'], ['tutor', 'AI Tutor'], ['more', 'More']];

function getTheme() {
  try { return localStorage.getItem('cea-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  catch { return 'light'; }
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('cea-theme', theme); } catch { /* storage may be unavailable */ }
}
function toggleTheme() { applyTheme(getTheme() === 'dark' ? 'light' : 'dark'); route(); }
applyTheme(getTheme());

async function boot() {
  try {
    S.config = await get('/api/config'); S.exams = normalizeExamCatalogue((await get('/api/exams'))?.exams);
    S.user = (await get('/api/me')).user;
    // On a full reload, restore the selected exam only after both the account and
    // current exam catalogue have loaded. If an old account points at a removed
    // exam, repair that reference once here so every route (not just Home) can render.
    if (S.user?.onboarded && S.exams.length && !S.exams.some(exam => exam.id === S.user.exam_id)) {
      const fallbackExam = S.exams[0];
      const repaired = await put('/api/me', { exam_id: fallbackExam.id });
      S.user = repaired.user;
    }
  } catch (e) { $('#app').replaceChildren(h('main', { class: 'auth' }, h('div', { class: 'card' }, errBox(e, () => location.reload())), siteFooter('app-footer'))); return; }
  if (await restoreActiveTestAfterRefresh()) return;
  route();
}
window.addEventListener('hashchange', () => route());

function route() {
  runCleanups();
  if (!S.user) return renderAuth();
  if (!S.user.onboarded) return renderOnboarding();
  const [path, qs] = (location.hash.slice(2) || 'home').split('?');
  const parts = path.split('/'); const params = new URLSearchParams(qs || '');
  S.exam = S.exams.find(exam => exam?.id === S.user.exam_id) || null;
  renderShell(parts[0], parts, params);
}
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
const q = (o) => '?' + new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
function safeStorageRead(storage, key) { try { const raw = storage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; } }
function safeStorageWrite(storage, key, value) { try { storage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
function safeStorageRemove(storage, key) { try { storage.removeItem(key); } catch { /* storage can be disabled or full */ } }
function activeTestStorageKey(userId) { return 'cea-active-test-v1:' + String(userId); }
function rememberActiveTest(testId) {
  try { localStorage.setItem(activeTestStorageKey(S.user.id), String(testId)); } catch { /* storage may be unavailable */ }
}
function clearRememberedActiveTest(testId) {
  try {
    const key = activeTestStorageKey(S.user.id);
    if (!testId || localStorage.getItem(key) === String(testId)) localStorage.removeItem(key);
  } catch { /* storage may be unavailable */ }
}
function shouldAutoResumeActiveTest(hash) {
  const page = String(hash || '').replace(/^#\/?/, '').split('?')[0];
  return !page || page === 'home' || page === 'tests';
}
async function restoreActiveTestAfterRefresh() {
  if (!S.user?.onboarded || !shouldAutoResumeActiveTest(location.hash)) return false;
  const key = activeTestStorageKey(S.user.id);
  let rememberedId = '';
  try { rememberedId = localStorage.getItem(key) || ''; } catch { /* storage may be unavailable */ }
  if (rememberedId) {
    try {
      const { test } = await get('/api/tests/' + encodeURIComponent(rememberedId));
      if (test?.status === 'active') { go('#/test/' + test.id); return true; }
      clearRememberedActiveTest(rememberedId);
    } catch (error) {
      if (error.status !== 404) { go('#/test/' + rememberedId); return true; }
      clearRememberedActiveTest(rememberedId);
    }
  }
  try {
    const { tests } = await get('/api/tests');
    const active = (tests || []).find(test => test.status === 'active');
    if (!active) return false;
    rememberActiveTest(active.id);
    go('#/test/' + active.id);
    return true;
  } catch { return false; }
}
function isValidSavedDemo(saved) {
  const questions = saved?.data?.questions;
  if (!saved?.data?.exam?.id || !Array.isArray(saved.data.exam.subjects) || !Array.isArray(questions) || questions.length !== 5) return false;
  const normalize = value => String(value ?? '').toLocaleLowerCase('en')
    .replace(/<[^>]*>/g, ' ').replace(/[^\p{L}\p{N}%]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const stems = new Set(), facts = new Set(), concepts = new Set(), subjects = new Set();
  for (const question of questions) {
    if (!Array.isArray(question.options) || question.options.length !== 4) return false;
    const options = question.options.map(option => String(option ?? '').trim().toLocaleLowerCase('en'));
    if (options.some(option => !option) || new Set(options).size !== 4) return false;
    const subject = normalize(question.subject);
    if (subject) subjects.add(subject);
    const stem = normalize(question.text);
    if (!stem || stems.has(stem)) return false;
    stems.add(stem);
    const statementLines = String(question.text || '').split('\n')
      .map(line => /^\s*(?:\(?\d+\)?[.)])\s*(.+?)\s*$/.exec(line))
      .filter(Boolean).map(match => normalize(match[1]));
    for (const fact of statementLines.length ? statementLines : [stem]) {
      if (!fact || facts.has(fact)) return false;
      facts.add(fact);
    }
    const concept = normalize(question.concept || question.topic || '');
    if (concept && !['general','miscellaneous','other','general awareness','static gk','quantitative aptitude','mathematics','math','reasoning','english','general ability','general science','science','practice'].includes(concept)) {
      if (concepts.has(concept)) return false;
      concepts.add(concept);
    }
  }
  if (subjects.size < Math.min(5, new Set(saved.data.exam.subjects.map(normalize)).size)) return false;
  return true;
}
const DEMO_SESSION_KEY = 'cea-demo-progress-v1';
function reportQuestionButton(question, examId, testId = null) {
  const reasons = ['Wrong answer key', 'Outdated info', 'Unclear question', 'Typo/Formatting', 'Other'];
  const trigger = h('button', { class: 'btn sm report-trigger', type: 'button', style: 'min-height:44px;width:fit-content', 'aria-expanded': 'false' }, 'Report wrong question');
  const reason = h('select', { 'aria-label': 'Reason for report', required: true },
    h('option', { value: '' }, 'Choose a reason'), ...reasons.map(value => h('option', { value }, value)));
  const detail = h('textarea', { 'aria-label': 'Additional details (optional)', rows: 3, maxlength: 500, placeholder: 'Add details (optional, 10–500 characters)' });
  const count = h('span', { class: 'small muted', 'aria-live': 'polite' }, '0/500');
  const validation = h('p', { class: 'small report-validation', role: 'status', 'aria-live': 'polite' });
  const status = h('p', { class: 'small report-status', role: 'status', 'aria-live': 'polite' });
  const send = h('button', { class: 'btn primary sm', type: 'button', disabled: true }, 'Send report');
  const cancel = h('button', { class: 'btn ghost sm', type: 'button' }, 'Cancel');
  const panel = h('div', { class: 'question-report-panel', hidden: true },
    h('label', {}, 'What is wrong?', reason),
    h('label', {}, 'Additional details (optional)', detail),
    h('div', { class: 'report-count-row' }, count),
    validation, status, h('div', { class: 'report-actions' }, send, cancel));
  cancel.onclick = () => { panel.hidden = true; trigger.setAttribute('aria-expanded', 'false'); trigger.focus(); };
  const update = () => {
    const length = detail.value.trim().length;
    const maxDetails = Math.max(0, 500 - reason.value.length - 2);
    count.textContent = length + '/500';
    const invalid = (reason.value === 'Other' && length < 10) || (length > 0 && (length < 10 || length > maxDetails));
    validation.textContent = invalid ? 'Add at least 10 characters for Other; any details must keep the complete report within 500 characters.' : '';
    send.disabled = !reason.value || invalid || send.dataset.sending === 'true' || send.dataset.sent === 'true';
  };
  reason.addEventListener('change', update);
  detail.addEventListener('input', update);
  trigger.onclick = () => {
    const expanded = panel.hidden;
    panel.hidden = !expanded;
    trigger.setAttribute('aria-expanded', String(expanded));
    if (expanded) reason.focus();
  };
  send.onclick = async () => {
    update();
    if (send.disabled) return;
    const details = detail.value.trim();
    const reportReason = reason.value + (details ? ': ' + details : '');
    send.dataset.sending = 'true'; send.disabled = true; send.textContent = 'Sending…';
    reason.disabled = true; detail.disabled = true; status.textContent = 'Sending your report…';
    try {
      await post('/api/question-reports', { exam_id: examId, question_id: question.id, test_id: testId, reason: reportReason });
      send.dataset.sent = 'true'; send.textContent = 'Report sent ✓'; status.textContent = 'Thanks. This question has been flagged for review.';
      trigger.textContent = 'Reported ✓';
    } catch (e) {
      delete send.dataset.sending; reason.disabled = false; detail.disabled = false;
      send.textContent = 'Try again'; status.textContent = e.message || 'Could not send report. Please try again.';
      update();
    }
  };
  return h('div', { class: 'question-report' }, trigger, panel);
}

// ---------- auth ----------
const SUPPORTED_EXAM_HIGHLIGHTS = ['UPSC CSE', 'SSC CGL', 'SSC CHSL', 'RRB NTPC', 'Banking', 'Defence'];
const DEMO_EXAM_PRESETS = Object.freeze({ 'UPSC CSE': 'UPSC_CSE', 'SSC CGL': 'SSC_CGL', 'SSC CHSL': 'SSC_CHSL', 'RRB NTPC': 'RRB_NTPC', Banking: 'SBI_PO', Defence: 'NDA' });
function siteFooter(className = 'site-footer') {
  return h('footer', { class: className },
    h('div', { class: 'site-footer-inner' },
      h('span', { class: 'small muted' }, 'Competitive Exam AI'),
      h('nav', { class: 'site-footer-links', 'aria-label': 'Legal and contact links' },
        h('a', { href: '/terms.html' }, 'Terms of Service'),
        h('a', { href: '/privacy.html' }, 'Privacy Policy'),
        h('a', { href: 'mailto:' + CONTACT_EMAIL }, CONTACT_EMAIL))));
}
function authHero(onSignup, onLogin, onExam, onDemo, onResume) {
  const allExams = S.exams.filter(ex => ex.id !== 'UPSC_CSAT');
  const allExamsList = h('div', { class: 'auth-all-exams', id: 'all-supported-exams', hidden: true },
    ...allExams.map(ex => h('button', { type: 'button', class: 'badge auth-exam-tag', onclick: () => onExam(ex.name, ex.id), 'aria-label': 'Try demo for ' + ex.name }, ex.name)));
  const moreToggle = h('button', { type: 'button', class: 'auth-more-toggle', 'aria-expanded': 'false', 'aria-controls': 'all-supported-exams', onclick: () => {
    const expanded = moreToggle.getAttribute('aria-expanded') !== 'true';
    moreToggle.setAttribute('aria-expanded', String(expanded));
    allExamsList.hidden = !expanded;
    moreToggle.textContent = expanded ? 'Show fewer' : 'and more';
  } }, 'and more');
  return h('section', { class: 'auth-hero', 'aria-labelledby': 'auth-hero-title' },
    h('p', { class: 'auth-eyebrow' }, 'A focused preparation workspace'),
    h('h1', { id: 'auth-hero-title' }, 'Prepare with clarity. Practise with purpose.'),
    h('p', { class: 'muted auth-hero-copy' }, 'Exam-focused practice, timed mock tests, clear explanations and mistake review — organised around the exam you choose.'),
    h('div', { class: 'auth-hero-exams', id: 'exams', 'aria-label': 'Supported exam categories' },
      ...SUPPORTED_EXAM_HIGHLIGHTS.map(name => h('button', { type: 'button', class: 'badge auth-exam-tag', onclick: () => onExam(name, DEMO_EXAM_PRESETS[name]), 'aria-label': 'Try demo for ' + name }, name)),
      moreToggle),
    allExamsList,
    h('div', { class: 'auth-feature-grid', id: 'features' },
      ...[['Targeted practice','Practise by subject and topic.'],['Real mock experience','Timed tests with exam-style marking.'],['Learn from mistakes','Review explanations and weak areas.']].map(([title,copy]) => h('div', { class: 'auth-feature' }, h('b', {}, title), h('span', {}, copy)))),
    h('div', { class: 'auth-choice-grid', 'aria-label': 'Choose how to get started' },
      h('section', { class: 'auth-choice auth-choice-demo' },
        h('span', { class: 'auth-choice-number' }, '01'),
        h('h2', {}, 'Try Demo Quiz'),
        h('p', {}, 'Explore the exam experience with 5 questions. No account required.'),
        h('button', { class: 'btn primary', type: 'button', onclick: onDemo }, 'Start free demo'),
        onResume ? h('button', { class: 'btn ghost sm demo-resume-cta', type: 'button', onclick: onResume }, 'Resume unfinished demo') : null),
      h('section', { class: 'auth-choice auth-choice-account' },
        h('span', { class: 'auth-choice-number' }, '02'),
        h('h2', {}, 'Sign Up / Sign In'),
        h('p', {}, 'Create your account or continue with an existing account for full access.'),
        h('div', { class: 'auth-choice-actions' },
          h('button', { class: 'btn primary', type: 'button', onclick: onSignup }, 'Sign Up'),
          h('button', { class: 'btn ghost', type: 'button', onclick: onLogin }, 'Sign In')))));
}
function renderAuth() {
  const app = $('#app'); let email = '';
  const savedDemo = safeStorageRead(sessionStorage, DEMO_SESSION_KEY);
  const resumableDemo = isValidSavedDemo(savedDemo) ? savedDemo : null;
  if (savedDemo && !resumableDemo) safeStorageRemove(sessionStorage, DEMO_SESSION_KEY);
  const card = h('div', { class: 'card stack auth-card' });
  const scrollToCard = () => card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const hero = authHero(() => { stepSignup(); scrollToCard(); }, () => { stepLogin(); scrollToCard(); }, (name, examId) => {
    const exactId = examId || DEMO_EXAM_PRESETS[name] || S.exams.find(e => e.name.toLowerCase() === String(name).toLowerCase())?.id;
    showDemoSetup(exactId || '');
    scrollToCard();
  }, () => { showDemoSetup(); scrollToCard(); }, resumableDemo ? () => { showDemoQuestions(resumableDemo.data, resumableDemo.answers || {}, true); scrollToCard(); } : null);
  const faq = h('section', { class: 'landing-faq', id: 'faq', 'aria-labelledby': 'landing-faq-title' },
    h('h2', { id: 'landing-faq-title' }, 'Frequently asked questions'),
    h('div', { class: 'landing-faq-grid' },
      h('details', {}, h('summary', {}, 'Is Competitive Exam AI free to try?'), h('p', {}, 'Yes. You can try a 5-question demo quiz for free before creating an account.')),
      h('details', {}, h('summary', {}, 'Do I need an account to take the demo quiz?'), h('p', {}, 'No. The demo quiz works without an account, and your demo attempt is not saved to a student account.')),
      h('details', {}, h('summary', {}, 'Which exams are supported?'), h('p', {}, 'The demo exam list includes UPSC, SSC, Railway, Banking, Defence, teaching, JEE Main, JEE Advanced, NEET UG and other listed exams. Open “and more” above to see the current full list.')),
      h('details', {}, h('summary', {}, 'How can I delete my account and data?'), h('p', {}, 'After signing in, open Profile → Delete account and follow the on-screen confirmation steps.'))));
  const header = h('header', { class: 'landing-header' },
    h('div', { class: 'landing-nav-wrap' },
      h('a', { class: 'landing-brand', href: '/', 'aria-label': 'Competitive Exam AI home' }, logo(), 'Competitive Exam AI'),
      h('nav', { class: 'landing-nav', 'aria-label': 'Homepage' },
        h('a', { href: '#features', onclick: ev => { ev.preventDefault(); document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }); } }, 'Features'),
        h('a', { href: '#exams', onclick: ev => { ev.preventDefault(); document.getElementById('exams')?.scrollIntoView({ behavior: 'smooth' }); } }, 'Exams'),
        h('a', { href: '#faq', onclick: ev => { ev.preventDefault(); document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }); } }, 'FAQ'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => { showDemoSetup(); scrollToCard(); } }, 'Try Demo'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => { stepLogin(); scrollToCard(); } }, 'Sign In'))));
  app.replaceChildren(
    h('div', { class: 'auth auth-with-hero landing-page' }, header,
      h('main', { class: 'landing-main' }, h('div', { class: 'auth-wrap' }, hero, card), faq),
      siteFooter('landing-footer')));


  function showDemoSetup(preselectedExamId = '') {
    card.classList.remove('demo-active');
    card.parentElement?.classList.remove('demo-active');
    const examSelect = h('select', { 'aria-label': 'Choose an exam for the demo', required: true },
      h('option', { value: '' }, 'Choose your exam'),
      S.exams.filter(ex => ex.id !== 'UPSC_CSAT').map(ex => h('option', { value: ex.id }, ex.name)));
    examSelect.value = S.exams.some(ex => ex.id === preselectedExamId && ex.id !== 'UPSC_CSAT') ? preselectedExamId : '';
    const error = h('div', { 'aria-live': 'polite' });
    const start = h('button', { class: 'btn primary', type: 'button', onclick: async () => {
      if (!examSelect.value) { error.textContent = 'Choose an exam to continue.'; return; }
      start.disabled = true; start.textContent = 'Loading questions…'; error.replaceChildren();
      safeStorageRemove(sessionStorage, DEMO_SESSION_KEY);
      try {
        const data = await get('/api/demo/questions' + q({ exam_id: examSelect.value }));
        safeStorageWrite(sessionStorage, DEMO_SESSION_KEY, { data, answers: {}, savedAt: Date.now() });
        showDemoQuestions(data);
      } catch (e) {
        error.replaceChildren(errBox(e, () => start.click()));
        start.disabled = false; start.textContent = 'Start demo quiz';
      }
    } }, 'Start demo quiz');
    card.replaceChildren(
      h('div', { class: 'demo-quiz-head' }, h('span', { class: 'badge' }, 'FREE DEMO'), h('h2', {}, 'Try a 5-question quiz'),
        h('p', { class: 'muted' }, 'No account needed. Your answers and score are not saved to any student account.')),
      h('div', { class: 'auth-field' }, h('label', {}, 'Select your exam'), examSelect),
      h('div', { class: 'demo-quiz-meta' }, '5 questions · Instant score · Explanations after submission'),
      error,
      h('div', { class: 'demo-actions' }, start,
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => stepLogin() }, 'Back to login')));
  }

  function showDemoQuestions(data, savedAnswers = {}, resumed = false) {
    const validAnswers = Object.entries(savedAnswers || {}).filter(([id, choice]) => {
      const question = data.questions.find(item => String(item.id) === id);
      return question && Number.isInteger(Number(choice)) && Number(choice) >= 0 && Number(choice) < question.options.length;
    });
    const selected = new Map(validAnswers.map(([id, choice]) => [Number(id), Number(choice)]));
    const error = h('div', { class: 'demo-submit-error', 'aria-live': 'polite', role: 'alert' });
    const questionCards = data.questions.map((question, index) => {
      const group = h('div', { class: 'demo-options', role: 'group', 'aria-label': 'Answer options for question ' + (index + 1) });
      question.options.forEach((option, choice) => {
        const button = h('button', { type: 'button', class: 'demo-option', 'aria-pressed': 'false', onclick: () => {
          selected.set(question.id, choice);
          safeStorageWrite(sessionStorage, DEMO_SESSION_KEY, { data, answers: Object.fromEntries(selected), savedAt: Date.now() });
          [...group.children].forEach((node, i) => { node.classList.toggle('selected', i === choice); node.setAttribute('aria-pressed', String(i === choice)); });
          if (selected.size === data.questions.length) error.replaceChildren();
        } }, h('span', { class: 'demo-option-letter', 'aria-hidden': 'true' }, String.fromCharCode(65 + choice)), h('span', { class: 'demo-option-text' }, option));
        group.append(button);
      });
      return h('section', { class: 'demo-question-card' },
        h('div', { class: 'demo-question-meta' }, h('b', {}, 'Question ' + (index + 1) + ' of 5'), h('span', { class: 'small muted' }, question.subject)),
        h('div', { class: 'q-text' }, question.text), group);
    });
    const submit = h('button', { class: 'btn primary', type: 'button', onclick: async () => {
      if (selected.size !== 5) { error.textContent = 'Please answer all 5 questions before submitting.'; return; }
      submit.disabled = true; submit.textContent = 'Checking answers…'; error.replaceChildren();
      try {
        const result = await post('/api/demo/submit', { exam_id: data.exam.id, answers: data.questions.map(question => ({ question_id: question.id, choice: selected.get(question.id) })) });
        showDemoResults(result, data.exam);
      } catch (e) { error.replaceChildren(errBox(e, () => submit.click())); submit.disabled = false; submit.textContent = 'Submit demo quiz'; }
    } }, 'Submit demo quiz');
    questionCards.forEach((cardNode, index) => {
      const choice = selected.get(data.questions[index].id), option = cardNode.querySelectorAll('.demo-option')[choice];
      if (choice !== undefined && option) { option.classList.add('selected'); option.setAttribute('aria-pressed', 'true'); }
    });
    card.classList.add('demo-active');
    card.parentElement?.classList.add('demo-active');
    card.replaceChildren(
      h('div', { class: 'demo-quiz-head' }, h('span', { class: 'badge' }, 'DEMO QUIZ'), h('h2', {}, data.exam.name),
        h('p', { class: 'muted' }, 'Not saved to an account (stored only on this device until submitted).')),
      h('div', { class: 'demo-progress' }, h('span', {}, resumed ? '5 questions · Previous attempt restored' : '5 questions · No timer')),
      ...questionCards, error,
      h('div', { class: 'demo-actions' }, submit,
        resumed ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { safeStorageRemove(sessionStorage, DEMO_SESSION_KEY); showDemoSetup(data.exam.id); } }, 'Reset demo') : null,
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { safeStorageRemove(sessionStorage, DEMO_SESSION_KEY); showDemoSetup(); } }, 'Choose another exam')));
  }

  function showDemoResults(result, exam) {
    safeStorageRemove(sessionStorage, DEMO_SESSION_KEY);
    const correct = Number(result.score) || 0;
    card.classList.add('demo-active');
    card.parentElement?.classList.add('demo-active');
    card.replaceChildren(
      h('div', { class: 'demo-quiz-head' }, h('span', { class: 'badge' }, 'DEMO RESULT'), h('h2', {}, exam.name + ' · Quiz complete'),
        h('p', { class: 'muted' }, 'Your demo result is temporary and has not been added to any account.')),
      h('div', { class: 'demo-score' }, h('strong', {}, correct + '/5'), h('span', {}, correct === 5 ? 'Excellent work!' : correct >= 3 ? 'Good effort — review the explanations.' : 'Keep practising and build your accuracy.')),
      ...result.results.map((item, index) => h('section', { class: 'demo-result-card' },
        h('div', { class: 'row between' }, h('b', {}, 'Question ' + (index + 1)), h('span', { class: 'badge ' + (item.correct ? 'good' : 'bad') }, item.correct ? 'Correct' : 'Incorrect')),
        h('p', {}, item.text),
        h('p', {}, h('b', {}, 'Your answer: '), item.options[item.choice] || 'Not answered'),
        h('p', {}, h('b', {}, 'Correct answer: '), item.options[item.correct_index]),
        item.explanation ? h('div', { class: 'sol' }, md(item.explanation)) : null,
        item.tip ? h('p', { class: 'small muted' }, h('b', {}, 'Exam tip: '), item.tip) : null,
        reportQuestionButton({ id: item.id, text: item.text }, exam.id))),
      h('div', { class: 'demo-actions result-actions' },
        h('button', { class: 'btn primary', type: 'button', onclick: () => showDemoSetup() }, 'Try another demo'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => stepSignup() }, 'Create a free account'),
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => stepLogin() }, 'Log in')));
  }

  function passwordField(placeholder, autocomplete, label, id) {
    const input = h('input', { id, type: 'password', autocomplete, placeholder, required: true, minlength: 8, maxlength: 128, 'aria-label': label });
    const toggle = h('button', { type: 'button', class: 'password-toggle', 'aria-label': 'Show password', title: 'Show password' }, 'Show');
    const wrap = h('div', { class: 'password-wrap' }, input, toggle);
    toggle.onclick = () => {
      const visible = input.type === 'text';
      input.type = visible ? 'password' : 'text';
      toggle.textContent = visible ? 'Show' : 'Hide';
      toggle.setAttribute('aria-label', visible ? 'Show password' : 'Hide password');
      toggle.title = visible ? 'Show password' : 'Hide password';
      input.focus();
    };
    return { input, wrap, field: h('div', { class: 'auth-field' }, h('label', { for: id }, label), wrap) };
  }

  function stepLogin() {
    email = '';
    card.classList.remove('demo-active');
    card.parentElement?.classList.remove('demo-active');
    const emailInp = h('input', { id: 'auth-email', type: 'email', inputmode: 'email', autocomplete: 'email', placeholder: 'you@example.com', value: email, required: true, 'aria-label': 'Email address' });
    const pass = passwordField('Password', 'current-password', 'Password', 'auth-password');
    const err = h('div', { 'aria-live': 'polite' });
    const login = h('button', { class: 'btn primary', style: 'width:100%', type: 'submit' }, 'Log in');
    const signup = h('button', { class: 'btn ghost sm auth-signup-link', type: 'button', onclick: () => { email = ''; stepSignup(); } }, 'Create account');
    const forgot = h('a', { class: 'auth-forgot', href: 'mailto:' + CONTACT_EMAIL + '?subject=Competitive%20Exam%20AI%20-%20Password%20Recovery' }, 'Need help accessing your account? Contact support');
    card.replaceChildren(
      h('div', {}, h('h2', {}, 'Welcome back'), h('p', { class: 'muted' }, 'Log in to continue your preparation.')),
      h('form', { class: 'auth-form', onsubmit: async (ev) => {
        ev.preventDefault(); email = emailInp.value.trim(); err.replaceChildren();
        login.disabled = true; login.replaceChildren(h('span', { class: 'spin' }), ' Logging in…');
        try {
          const r = await post('/api/auth/login', { email, password: pass.input.value });
          S.user = r.user; location.hash = '#/'; route();
        } catch (e) {
          err.replaceChildren(errBox(e, () => login.click()));
          login.disabled = false; login.replaceChildren('Log in');
        }
      } },
        h('div', { class: 'auth-field' }, h('label', { for: 'auth-email' }, 'Email address'), emailInp),
        pass.field, forgot, err, h('div', { class: 'auth-submit' }, login)),
      h('div', { class: 'row between auth-switch' }, h('span', { class: 'small muted' }, 'New to Competitive Exam AI?'), signup),
      h('p', { class: 'small muted auth-legal' }, 'By continuing, you agree to our ',
        h('a', { href: '/terms.html', target: '_blank', rel: 'noopener' }, 'Terms of Service'), ' and ',
        h('a', { href: '/privacy.html', target: '_blank', rel: 'noopener' }, 'Privacy Policy'))
    );
  }

  function stepSignup() {
    email = '';
    card.classList.remove('demo-active');
    card.parentElement?.classList.remove('demo-active');
    const emailInp = h('input', { id: 'signup-email', type: 'email', inputmode: 'email', autocomplete: 'email', placeholder: 'you@example.com', value: email, required: true, 'aria-label': 'Email address' });
    const p1 = passwordField('At least 8 characters', 'new-password', 'Password', 'signup-password');
    const p2 = passwordField('Enter password again', 'new-password', 'Confirm password', 'signup-confirm-password');
    const err = h('div', { 'aria-live': 'polite' });
    const create = h('button', { class: 'btn primary', style: 'width:100%', type: 'submit' }, 'Create account');

    card.replaceChildren(
      h('div', {}, h('h2', {}, 'Create your account'), h('p', { class: 'muted' }, 'Set up your account to save progress across practice and mock tests.')),
      h('form', { class: 'auth-form', onsubmit: async (ev) => {
        ev.preventDefault(); email = emailInp.value.trim(); err.replaceChildren();
        create.disabled = true; create.replaceChildren(h('span', { class: 'spin' }), ' Creating account…');
        try {
          const r = await post('/api/auth/signup', { email, password: p1.input.value, confirm_password: p2.input.value });
          S.user = r.user; location.hash = '#/'; route();
        } catch (e) {
          err.replaceChildren(errBox(e, () => create.click()));
          create.disabled = false; create.replaceChildren('Create account');
        }
      } },
        h('div', { class: 'auth-field' }, h('label', { for: 'signup-email' }, 'Email address'), emailInp),
        p1.field, p2.field, err, h('div', { class: 'auth-submit' }, create)),
      h('p', { class: 'small muted auth-legal' }, 'By creating an account you agree to our ',
        h('a', { href: '/terms.html', target: '_blank', rel: 'noopener' }, 'Terms of Service'), ' and ',
        h('a', { href: '/privacy.html', target: '_blank', rel: 'noopener' }, 'Privacy Policy'), '.'),
      h('button', { class: 'btn ghost sm', type: 'button', onclick: () => stepLogin() }, 'Back to login')
    );
  }

  stepLogin();
}
// ---------- onboarding ----------
function renderOnboarding() {
  const d = { name: S.user.name || '', exam_id: S.pendingExamId || S.user.exam_id || '', selected_subjects: [], level: '', target_date: '', daily_minutes: 0, stage: 'Preparing' }; S.pendingExamId = null;
  const app = $('#app'); const card = h('div', { class: 'card stack' });
  app.replaceChildren(h('main', { class: 'auth' }, h('div', { style: 'width:100%;max-width:760px;min-width:0' }, card), siteFooter('app-footer')));

  let step = 0;
  const selectedExam = () => S.exams.find(e => e.id === d.exam_id);
  const steps = (n) => h('div', { class: 'steps' }, [0,1,2].map(i => h('i', { class: i <= n ? 'on' : '' })));

  function s1() {
    let filter = '', cat = 'All';
    const chips = h('div', { class: 'chips' });
    const grid = h('div', { class: 'examgrid', role: 'listbox' });
    const next = h('button', { class: 'btn primary', disabled: !d.exam_id }, 'Continue');

    function categories() { return ['All', 'Competitive Exams', ...new Set(S.exams.map(e => e.category).filter(x => !x.startsWith('School')))]; }
    function inCat(e) {
      if (cat === 'All') return true;
      if (cat === 'Competitive Exams') return !e.category.startsWith('School');
      return e.category === cat;
    }
    function draw() {
      chips.replaceChildren(...categories().map(c => h('button', {
        class: 'chip' + (c === cat ? ' on' : ''),
        onclick: () => { cat = c; draw(); }
      }, c)));
      const priority = e => e.id === 'UPSC_CSE' ? 0 : e.id === 'SSC_CGL' ? 1 : 2;
      const list = S.exams.filter(e => !e.category.startsWith('School') && inCat(e) && e.name.toLowerCase().includes(filter))
        .sort((a, b) => priority(a) - priority(b) || a.name.localeCompare(b.name));
      grid.replaceChildren(...(list.length ? list.map(e => h('button', {
        class: 'exam' + (e.id === d.exam_id ? ' on' : ''),
        role: 'option',
        'aria-selected': e.id === d.exam_id,
        onclick: () => {
          d.exam_id = e.id;
          d.selected_subjects = [];
          next.disabled = false;
          draw();
        }
      }, h('b', {}, e.name),
        (e.id === 'UPSC_CSE' || e.id === 'SSC_CGL') ? h('span', { class: 'badge', style: 'align-self:flex-start;margin-top:.35rem' }, e.id === 'UPSC_CSE' ? 'Priority focus · UPSC' : 'Priority focus · SSC CGL') : null,
        h('span', { class: 'small muted' }, e.category))) :
        [h('div', { class: 'empty' }, 'No exam or class matches your search.')]));
    }

    next.onclick = () => s3Profile();
    card.replaceChildren(
      h('div', { class: 'brand' }, logo(), 'Competitive Exam AI'),
      steps(0),
      h('h1', {}, 'Choose your exam first'),
      h('p', { class: 'muted' }, 'This is your main preference. It controls the syllabus, subjects, questions, tests and PYQ hub.'),
      h('input', { type: 'search', placeholder: 'Search UPSC, SSC, RRB, NDA, Banking…', 'aria-label': 'Search exam', oninput: e => { filter = e.target.value.toLowerCase(); draw(); } }),
      chips, grid,
      h('div', { class: 'row', style: 'justify-content:flex-end' }, next)
    );
    draw();
  }

  function s2Subjects() {
    const ex = selectedExam();
    const available = ex ? ex.subjects : [];
    if (!d.selected_subjects.length) d.selected_subjects = available.slice();
    const err = h('div');
    const selected = () => d.selected_subjects;
    const subjectGrid = h('div', { class: 'grid g2' });
    const count = h('span', { class: 'small muted' });

    function draw() {
      subjectGrid.replaceChildren(...available.map(sub => {
        const on = selected().includes(sub);
        return h('button', {
          class: 'exam' + (on ? ' on' : ''),
          onclick: () => {
            if (on) d.selected_subjects = d.selected_subjects.filter(x => x !== sub);
            else d.selected_subjects = [...d.selected_subjects, sub];
            draw();
          }
        }, h('b', {}, sub), h('span', { class: 'small muted' }, on ? 'Selected' : 'Tap to select'));
      }));
      count.textContent = d.selected_subjects.length + ' subject(s) selected';
    }

    const next = h('button', { class: 'btn primary', onclick: () => {
      err.replaceChildren();
      if (!d.selected_subjects.length) {
        err.append(h('div', { class: 'err' }, 'Select at least one subject.'));
        return;
      }
      s3Profile();
    }}, 'Continue');

    card.replaceChildren(
      h('div', { class: 'brand' }, logo(), 'Competitive Exam AI'),
      steps(1),
      h('h1', {}, 'Choose your subjects'),
      h('p', { class: 'muted' }, ex ? ex.name + ' · Select every subject you actually study. You can change this later in Profile.' : ''),
      h('div', { class: 'row between' }, h('b', {}, 'Your subjects'), count),
      subjectGrid, err,
      h('div', { class: 'row between' }, h('button', { class: 'btn ghost', onclick: s1 }, '← Back'), next)
    );
    draw();
  }

  function s3Profile() {
    const err = h('div');
    const min = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    const pick = (opts, key, fmt) => h('div', { class: 'chips' }, opts.map(o => {
      const b = h('button', { type: 'button', class: 'chip' + (d[key] === o ? ' on' : ''), onclick: () => {
        d[key] = o;
        b.parentNode.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
        b.classList.add('on');
      }}, fmt ? fmt(o) : o);
      return b;
    }));
    const name = h('input', { value: d.name, placeholder: 'Your name', maxlength: 60, autocomplete: 'given-name' });
    const date = h('input', { type: 'date', min, value: d.target_date });
    const finish = h('button', { class: 'btn primary', onclick: async () => {
      d.name = name.value.trim(); d.target_date = date.value; err.replaceChildren();
      if (!d.name || !d.level || !d.target_date || !d.daily_minutes) {
        err.append(h('div', { class: 'err' }, 'Please complete your name, preparation level, target date and daily study time.'));
        return;
      }
      finish.disabled = true;
      try {
        const r = await post('/api/me/onboarding', d);
        S.user = r.user;
        onboardingComplete();
      } catch (e) {
        err.replaceChildren(errBox(e));
        finish.disabled = false;
      }
    }}, 'Save preferences');

    card.replaceChildren(
      h('div', { class: 'brand' }, logo(), 'Competitive Exam AI'),
      steps(1),
      h('h1', {}, 'A few quick details'),
      h('label', {}, 'Your name'), name,
      h('label', {}, 'Preparation level'), pick(['Beginner', 'Intermediate', 'Advanced'], 'level'),
      h('label', {}, 'Target exam date'), date,
      h('label', {}, 'Daily study time'), pick([60,120,180,240,300], 'daily_minutes', m => m === 300 ? '5+ hours' : m / 60 + (m === 60 ? ' hour' : ' hours')),
      h('label', {}, 'Preparation stage (optional)'), pick(['Just Started', 'Preparing', 'Revision'], 'stage'),
      err,
      h('div', { class: 'row between', style: 'margin-top:1rem' },
        h('button', { class: 'btn ghost', onclick: s1 }, '← Back'),
        finish
      )
    );
  }

  function onboardingComplete() {
    const ex = selectedExam();
    card.replaceChildren(h('div', { class: 'center stack', style: 'padding:1.5rem 0' },
      h('div', { style: 'font-size:3rem' }, '🎯'),
      h('h1', {}, 'You’re all set!'),
      h('p', { class: 'muted' }, 'Your preferences are saved for ' + (ex ? ex.name : 'your selected exam')),
      h('button', { class: 'btn primary', onclick: () => { location.hash = '#/home'; route(); } }, 'Go to my dashboard')
    ));
  }

  s1();
}

// ---------- shell ----------
function renderShell(page, parts, params) {
  let mobileScrim = null, mobileMenuButton = null;
  const closeMobileNavigation = () => {
    const sideEl = $('#mobileSideNav');
    if (sideEl) sideEl.classList.remove('mobile-open');
    if (mobileScrim) mobileScrim.classList.remove('is-open');
    if (mobileMenuButton) {
      mobileMenuButton.setAttribute('aria-expanded', 'false');
      mobileMenuButton.textContent = '☰';
    }
  };
  // The bottom nav only has 5 tabs (Home/Practice/Tests/AI Tutor/More), but several
  // pages don't match a tab's key literally -- #/test/:id (test-taking) and
  // #/result/:id (the mock-test result) are logically part of "Tests", the same way
  // the desktop sidebar already treats them (see sideItems above). Map those to the
  // tab they actually belong to before deciding which tab lights up, so taking or
  // reviewing a mock test highlights "Tests" instead of silently falling through to
  // "More" (which was confusing: a crash or a refresh mid-test looked like the app
  // had navigated to the "More" menu, when it was just a mislabelled nav highlight).
  const bottomNavPage = (page === 'test' || page === 'result') ? 'tests' : page;
  const navItem = ([k, label], cls = '') => h('a', { class: 'nav' + (k === bottomNavPage || (k === 'more' && !MOBILE.some(m => m[0] === bottomNavPage)) ? ' on' : '') + cls, href: '#/' + k }, svg(ICONS[k] || ICONS.more), label);
  const main = h('main', { class: 'page', id: 'page' });
  const isAdmin = S.user?.role === 'admin';
  const sideItems = [
    { label: 'Dashboard', icon: 'dashboard', href: '#/home', active: page === 'home' },
    { label: 'Practice', icon: 'practice', href: '#/practice', active: page === 'practice' },
    { label: 'Mock Tests', icon: 'mock', href: '#/tests', active: page === 'tests' || page === 'test' || page === 'result' },
    { label: 'Doubt Solver', icon: 'doubt', href: '#/tutor?mode=doubt', active: page === 'tutor' && params.get('mode') === 'doubt' },
    { label: 'Mistakes', icon: 'mistakes', href: '#/revision?mistakes=1', active: page === 'revision' && !!params.get('mistakes') },
    { label: 'Revision', icon: 'revision', href: '#/revision', active: page === 'revision' && !params.get('mistakes') },
    { label: 'PYQs', icon: 'pyqs', href: '#/pyqs', active: page === 'pyqs' },
    { label: 'Leaderboard', icon: 'leaderboard', href: '#/progress', active: page === 'progress' },
    { label: 'Current Affairs', icon: 'ca', href: '#/ca', active: page === 'ca' },
    
    { label: 'Bookmarks', icon: 'bookmarks', href: '#/library', active: page === 'library' },
    { label: 'AI Assistant', icon: 'tutor', href: '#/tutor', active: page === 'tutor' && params.get('mode') !== 'doubt' },
    { label: 'Profile', icon: 'profile', href: '#/profile', active: page === 'profile' },
    ...(isAdmin ? [{ label: 'Admin', icon: 'admin', href: '#/admin', active: page === 'admin' }] : [])
  ];
  const sideNavItem = (item) => h('a', { class: 'nav side-nav' + (item.active ? ' on' : ''), href: item.href, 'aria-current': item.active ? 'page' : null, onclick: closeMobileNavigation },
    svg(ICONS[item.icon] || ICONS.more), h('span', {}, item.label));
  const search = h('form', { role: 'search', onsubmit: (e) => { e.preventDefault(); const v = e.target.q.value.trim(); if (v.length >= 2) go('#/search' + q({ q: v })); } },
    h('input', { name: 'q', type: 'search', placeholder: 'Search topics, questions, PYQs, notes…', 'aria-label': 'Search', value: page === 'search' ? params.get('q') || '' : '' }));
  const currentTheme = getTheme();
  const nextThemeLabel = currentTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  const theme = h('button', { class: 'iconbtn theme-toggle', type: 'button', title: nextThemeLabel, 'aria-label': nextThemeLabel, 'aria-pressed': currentTheme === 'dark' ? 'true' : 'false', onclick: toggleTheme }, currentTheme === 'dark' ? '☀' : '☾');
  const profile = h('a', { class: 'profile-mini', href: '#/profile', title: 'Open profile' },
    h('span', { class: 'avatar' }, (S.user.name || S.user.email || 'S').slice(0,1).toUpperCase()),
    h('span', { class: 'profile-mini-text' }, S.user.name || S.user.email || 'Student'));
  const side = h('nav', { class: 'side', id: 'mobileSideNav', 'aria-label': 'Main' },
      h('div', { class: 'brand' }, logo(), h('span', { class: 'brand-copy' }, h('b', {}, 'Competitive Exam AI'), h('small', {}, 'UPSC · NDA · SSC · BANKING'))),
      sideItems.map(sideNavItem),
      h('div', { class: 'side-foot' },
        h('div', { class: 'sidebar-profile' },
          h('a', { class: 'sidebar-profile-main', href: '#/profile', title: 'Open profile' },
            h('span', { class: 'sidebar-avatar' }, (S.user.name || S.user.email || 'S').slice(0, 1).toUpperCase()),
            h('span', { class: 'sidebar-user-copy' }, h('b', {}, S.user.name || 'Student'), h('small', {}, S.user.email || ''))),
          h('button', { class: 'sidebar-logout', type: 'button', title: 'Log out', 'aria-label': 'Log out', onclick: async () => {
            try { await post('/api/auth/logout'); S.user = null; location.hash = '#/'; route(); }
            catch (e) { toast(e.message || 'Could not log out. Please try again.'); }
          } }, svg(ICONS.logout)))));
  mobileScrim = h('button', { class: 'mobile-nav-scrim', type: 'button', 'aria-label': 'Close navigation menu', tabindex: '-1', onclick: closeMobileNavigation });
  mobileMenuButton = h('button', {
    class: 'iconbtn mobile-menu-toggle', type: 'button', 'aria-controls': 'mobileSideNav',
    'aria-expanded': 'false', 'aria-label': 'Open navigation menu', title: 'Open navigation menu',
    onclick: () => {
      const sideEl = $('#mobileSideNav');
      if (!sideEl || !mobileScrim) return;
      const opened = sideEl.classList.toggle('mobile-open');
      mobileScrim.classList.toggle('is-open', opened);
      mobileMenuButton.setAttribute('aria-expanded', String(opened));
      mobileMenuButton.setAttribute('aria-label', opened ? 'Close navigation menu' : 'Open navigation menu');
      mobileMenuButton.setAttribute('title', opened ? 'Close navigation menu' : 'Open navigation menu');
      mobileMenuButton.textContent = opened ? '×' : '☰';
      if (opened) sideEl.querySelector('.side-nav')?.focus();
    }
  }, '☰');
  $('#app').replaceChildren(h('div', { class: 'shell' },
    side,
    mobileScrim,
    h('div', { class: 'main' },
      h('header', { class: 'top' },
        mobileMenuButton,
        h('div', { class: 'top-brand' }, h('div', { class: 'brand' }, logo(), h('span', {}, 'Competitive Exam AI'))),
        search,
        h('span', { class: 'badge top-exam' }, S.exam ? S.exam.name : ''),
        theme,
        profile),
      main,
      siteFooter('app-footer'))),
    h('nav', { class: 'bottom', 'aria-label': 'Primary' }, MOBILE.map(i => navItem(i))));
  const pages = { home: pgHome, practice: pgPractice, revision: pgRevision, pyqs: pgPyqs, tests: pgTests, test: pgTestTake, result: pgResult, tutor: pgTutor, progress: pgProgress, profile: pgProfile, library: pgLibrary, search: pgSearch, ca: pgCA, vocabulary: pgVocabulary, more: pgMore, admin: pgAdmin };
  const fn = pages[page] || pgHome; window.scrollTo(0, 0);
  load(main, () => fn(parts, params));
}
function pgMore() {
  return h('div', { class: 'stack' }, h('h1', {}, 'More'), h('div', { class: 'grid g2' }, [['revision', 'Revision'], ['pyqs', 'PYQs'], ['ca', 'Current Affairs'], ['vocabulary', 'Vocabulary Lab'], ['progress', 'Progress'], ['library', 'My Library'], ['profile', 'Profile'], ...(S.user?.role === 'admin' ? [['admin', 'Admin']] : [])].map(([k, l]) => h('a', { class: 'card nav', href: '#/' + k }, svg(ICONS[k] || ICONS.more), l))));
}

// ---------- Vocabulary Lab: original exam-focused word learning ----------
// Word data lives in /vocab_words.json (fetched on demand, not bundled here) so visiting any
// other page doesn't load hundreds of KB of vocabulary data it doesn't need.
let _vocabWordsCache = null;
async function loadVocabWords() {
  if (_vocabWordsCache) return _vocabWordsCache;
  _vocabWordsCache = await (await fetch('/vocab_words.json')).json();
  return _vocabWordsCache;
}
async function pgVocabulary() {
  const VOCAB_WORDS = await loadVocabWords();
  let selected = 0, category = 'All', query = '', quiz = false, quizIndex = 0, score = 0, picked = null, showAnswer = false, quizWords = [];
  const root = h('div', { class: 'stack vocab-lab' });
  const categories = ['All', ...new Set(VOCAB_WORDS.map(w => w.category))];
  function filtered() {
    const q = query.toLowerCase().trim();
    return VOCAB_WORDS.map((w,i)=>({...w,_i:i})).filter(w => (category === 'All' || w.category === category) && (!q || [w.word,w.meaning,w.hindi,w.root,w.category,...w.synonyms,...w.antonyms].join(' ').toLowerCase().includes(q)));
  }
  function draw() {
    root.replaceChildren();
    const items = filtered();
    if (selected >= items.length) selected = 0;
    const hero = h('section', { class: 'vocab-hero' },
      h('div', { class: 'vocab-eyebrow' }, 'ENGLISH • EXAM VOCABULARY'),
      h('h1', {}, 'Vocabulary Lab'),
      h('p', {}, 'Learn powerful words. Understand their roots. Remember them for exams.'),
      h('div', { class: 'vocab-stats' },
        h('div', {}, h('strong', {}, String(VOCAB_WORDS.length)), h('span', {}, 'Words')),
        h('div', {}, h('strong', {}, String(categories.length - 1)), h('span', {}, 'Categories')),
        h('div', {}, h('strong', {}, '5'), h('span', {}, 'Quiz questions'))),
      h('div', { class: 'vocab-actions' },
        h('button', { class: 'btn primary', onclick: () => { quiz = false; draw(); } }, 'Explore words'),
        h('button', { class: 'btn', onclick: () => { quiz = true; quizIndex = 0; score = 0; picked = null; showAnswer = false; quizWords = [...VOCAB_WORDS].sort(()=>0.5-Math.random()).slice(0,5); draw(); } }, 'Start quiz')));
    root.append(hero);
    if (quiz) {
      const word = quizWords[quizIndex];
      const distractors = VOCAB_WORDS.filter(w=>w.word!==word.word).sort(()=>0.5-Math.random()).slice(0,3).map(w=>w.meaning);
      const options = [word.meaning, ...distractors].sort(()=>0.5-Math.random());
      const card = h('section', { class: 'card vocab-quiz stack' },
        h('div', { class: 'row between' }, h('span', { class: 'badge' }, 'Question '+(quizIndex+1)+' of '+quizWords.length), h('span', { class: 'small muted' }, 'Score: '+score)),
        h('h2', {}, 'What does “'+word.word+'” mean?'));
      const answers = h('div', { class: 'vocab-options' });
      options.forEach((opt,i)=>answers.append(h('button',{class:'vocab-option',onclick:()=>{if(picked!==null)return;picked=opt;if(opt===word.meaning)score++;showAnswer=true;draw();}},String.fromCharCode(65+i)+'. '+opt)));
      card.append(answers);
      if(showAnswer) card.append(h('div',{class:'vocab-feedback '+(picked===word.meaning?'correct':'incorrect')},(picked===word.meaning?'Correct! ':'Not quite. ')+word.meaning),h('button',{class:'btn primary',onclick:()=>{if(quizIndex<quizWords.length-1){quizIndex++;picked=null;showAnswer=false;}else{quiz=false;toast('Quiz complete: '+score+'/'+quizWords.length);picked=null;showAnswer=false;}draw();}},quizIndex<quizWords.length-1?'Next question':'Finish quiz'));
      root.append(card); return root;
    }
    const search = h('input', { class:'vocab-search', type:'search', placeholder:'Search a word, meaning or root…', value:query, 'aria-label':'Search vocabulary', oninput:e=>{const value=e.target.value;query=value;selected=0;draw();const next=root.querySelector('.vocab-search');if(next){next.focus();next.setSelectionRange(value.length,value.length);}} });
    const chips = h('div',{class:'vocab-chips'});
    categories.forEach(c=>chips.append(h('button',{class:'chip'+(category===c?' on':''),onclick:()=>{category=c;selected=0;draw();}},c)));
    root.append(h('div',{class:'card stack'},search,chips));
    if (!items.length) {root.append(h('div',{class:'card'},'No words match that search. Try another word or category.'));return root;}
    const item=items[selected];
    const list=h('div',{class:'vocab-word-list'});
    items.forEach((w,i)=>list.append(h('button',{class:'vocab-word'+(i===selected?' on':''),onclick:()=>{selected=i;draw();}},h('strong',{},w.word),h('span',{},w.type+' · '+w.category))));
    const detail=h('article',{class:'card vocab-detail stack'},
      h('div',{class:'row between'},h('span',{class:'badge'},item.type),h('span',{class:'small muted'},item.pronunciation)),
      h('h2',{},item.word),h('p',{class:'vocab-meaning'},item.meaning),
      h('p',{class:'vocab-hindi'},item.hindi),
      h('div',{class:'vocab-example'},h('strong',{},'Example'),h('p',{},item.example)),
      h('div',{class:'vocab-two-col'},
        h('div',{},h('strong',{},'Synonyms'),h('p',{},item.synonyms.join(', '))),
        h('div',{},h('strong',{},'Antonyms / contrasts'),h('p',{},item.antonyms.join(', ')))),
      h('div',{class:'vocab-root'},h('strong',{},'Root / origin'),h('p',{},item.root)),
      h('div',{class:'vocab-memory'},h('strong',{},'Memory trick'),h('p',{},item.memory)),
      h('div',{class:'row',style:'flex-wrap:wrap;gap:.5rem'},
        h('button',{class:'btn primary',onclick:()=>{selected=(selected+1)%items.length;draw();}},'Next word'),
        h('button',{class:'btn',onclick:()=>{query=item.word;category='All';draw();toast('Word selected for focused study.');}},'Focus this word')));
    root.append(h('div',{class:'vocab-layout'},list,detail));
    return root;
  }
  draw(); return root;
}

// ---------- action router (recommendation CTAs) ----------
async function doAction(a) {
  if (a.type === 'test') return go('#/test/' + a.id);
  if (a.type === 'revision') return go('#/revision' + q({ subject: a.subject, topic: a.topic }));
  if (a.type === 'practice') return go('#/practice' + q({ subject: a.subject, topic: a.topic, start: 1 }));
  if (a.type === 'topic_test') return startTest({ kind: 'topic', subject: a.subject, topic: a.topic, count: 10 });
  if (a.type === 'mistakes') return go('#/revision?mistakes=1');
  if (a.type === 'tutor') return go('#/tutor');
}
async function startTest(body) {
  try {
    const r = await post('/api/tests/create', body);
    rememberActiveTest(r.id);
    (r.notices || []).forEach(n => toast(n));
    go('#/test/' + r.id);
  } catch (e) { toast(e.message); }
}

// ---------- home ----------
async function pgHome() {
  const results = await Promise.all([
    get('/api/home'),
    get('/api/tests').catch(() => ({ tests: [] })),
    get('/api/library').catch(() => ({ bookmarks: [], notes: [], saved_ca: [] }))
  ]);
  const d = results[0];
  const testData = results[1];
  const libraryData = results[2];
  const reco = d.recommendation || {};
  const allTests = testData.tests || [];
  const submittedTests = allTests.filter(t => t.status === 'submitted');
  const bookmarkCount = (libraryData.bookmarks || []).length + (libraryData.notes || []).length + (libraryData.saved_ca || []).length;
  const dailyGoal = Math.max(1, Number(d.target && d.target.questions) || 20);
  const doneToday = Math.max(0, Number(d.today && d.today.questions) || 0);
  const goalPct = Math.min(100, Math.round(doneToday / dailyGoal * 100));
  let daysLabel = 'Target date not set';
  if (d.days_left !== null && d.days_left !== undefined) daysLabel = d.days_left > 0 ? d.days_left + ' days left' : d.days_left === 0 ? 'Exam day is today' : 'Target date passed';
  const greeting = (d.questions_solved || 0) === 0 ? 'Ready for your first session?' : 'Ready for your next session?';

  // Keep the two priority tracks first without hiding shortcuts for other exams.
  const shortcutSpecs = [
    ['UPSC_CSE', 'UPSC'], ['SSC_CGL', 'SSC CGL'], ['NDA', 'NDA'], ['CDS', 'CDS'], ['CAPF', 'CAPF'],
    ['SSC_CHSL', 'SSC CHSL'], ['IBPS_PO', 'IBPS'], ['RRB_NTPC', 'RRB'],
    ['JEE_MAIN', 'JEE'], ['NEET', 'NEET'], ['CUET', 'CUET'], ['CLAT', 'CLAT']
  ];
  const chipExams = shortcutSpecs.map(([id, label]) => {
    const exam = S.exams.find(e => e.id === id);
    return exam ? { exam, label } : null;
  }).filter(Boolean);
  if (S.exam && !chipExams.some(x => x.exam.id === S.exam.id)) chipExams.unshift({ exam: S.exam, label: S.exam.id });

  async function chooseExam(id) {
    if (!id || id === S.user.exam_id) return;
    try {
      const updated = await put('/api/me', { exam_id: id });
      S.user = updated.user;
      toast('Target exam updated');
      route();
    } catch (e) {
      toast(e.message || 'Could not change exam');
    }
  }

  const metric = (label, value, caption, iconName) => h('article', { class: 'card dash-stat' },
    h('div', { class: 'dash-stat-top' },
      h('span', { class: 'dash-stat-label' }, label),
      h('span', { class: 'dash-stat-icon', 'aria-hidden': 'true' }, svg(ICONS[iconName] || ICONS.more))),
    h('strong', { class: 'dash-stat-value' }, value),
    h('span', { class: 'dash-stat-caption' }, caption));

  const focusRows = (d.weak_topics || []).slice(0, 3).map(w =>
    h('div', { class: 'dash-focus-row' },
      h('span', { class: 'dash-focus-dot', 'aria-hidden': 'true' }),
      h('div', { class: 'dash-focus-copy' },
        h('b', {}, w.topic),
        h('small', {}, w.subject + ' · ' + (w.accuracy === null ? 'Needs practice' : w.accuracy + '% accuracy'))),
      h('button', { class: 'dash-text-action', onclick: () => go('#/revision' + q({ subject: w.subject, topic: w.topic })) }, 'Revise →')));
  let focusBlock;
  if (focusRows.length) {
    focusBlock = h('div', { class: 'dash-focus-list' }, focusRows);
  } else {
    focusBlock = h('div', { class: 'dash-empty-focus' },
      h('span', { class: 'dash-empty-icon', 'aria-hidden': 'true' }, svg(ICONS.progress)),
      h('div', {},
        h('b', {}, 'No strong or weak subjects set yet.'),
        h('p', {}, 'Add your subjects in your profile and practise a few questions. We’ll highlight the areas that need the most attention.'),
        h('a', { class: 'dash-inline-link', href: '#/profile' }, 'Add them in your profile →')));
  }

  const heroBadges = h('div', { class: 'dash-hero-badges' },
    h('span', { class: 'dash-hero-badge' }, svg(ICONS.dashboard), ' PREPARING FOR: ' + (d.exam && d.exam.name || 'Your exam')),
    h('span', { class: 'dash-hero-badge dash-target-badge' }, daysLabel));
  const heroActions = h('div', { class: 'dash-hero-actions' },
    h('a', { class: 'btn dash-primary-action', href: '#/practice?start=1' }, 'Start practice', h('span', { 'aria-hidden': 'true' }, '→')),
    h('a', { class: 'btn dash-secondary-action', href: '#/tests' }, 'Take a mock test'));
  const heroGoal = h('div', { class: 'dash-goal' },
    h('div', { class: 'dash-goal-heading' },
      h('span', {}, svg(ICONS.dashboard), ' Today’s goal · ' + dailyGoal + ' questions'),
      h('b', {}, doneToday + '/' + dailyGoal)),
    h('div', { class: 'dash-goal-track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(dailyGoal), 'aria-valuenow': String(Math.min(doneToday, dailyGoal)), 'aria-label': 'Questions completed today' },
      h('span', { style: 'width:' + goalPct + '%' })));
  const hero = h('section', { class: 'dashboard-hero' },
    h('div', { class: 'dash-hero-orb', 'aria-hidden': 'true' }),
    heroBadges,
    h('h1', { class: 'dash-hero-title' }, (d.greeting || 'Hello') + ', ' + (d.name || 'Student') + '.'),
    h('h2', { class: 'dash-hero-prompt' }, greeting),
    h('p', { class: 'dash-hero-copy' }, (d.questions_solved || 0) === 0 ? 'Solve a short practice set so the app can learn your strengths and build your plan.' : 'You have solved ' + d.questions_solved + ' question' + (d.questions_solved === 1 ? '' : 's') + ' with ' + pct(d.accuracy) + ' accuracy. Keep the momentum going.'),
    heroActions,
    heroGoal);

  const examChipButtons = chipExams.map(({ exam, label }) =>
    h('button', {
      type: 'button',
      class: 'dash-exam-chip' + (exam.id === S.user.exam_id ? ' selected' : ''),
      'aria-pressed': exam.id === S.user.exam_id ? 'true' : 'false',
      title: exam.name,
      onclick: () => chooseExam(exam.id)
    }, label));
  const examPicker = h('section', { class: 'dash-exam-picker' },
    h('div', { class: 'dash-exam-picker-head' },
      h('span', { class: 'dash-section-kicker' }, 'YOUR TARGET EXAM'),
      h('a', { class: 'dash-inline-link', href: '#/profile' }, 'Change exam & preferences')),
    h('div', { class: 'dash-exam-chiprow' }, examChipButtons));

  const stats = h('section', { class: 'dash-stat-grid', 'aria-label': 'Your progress' },
    metric('QUESTIONS DONE', String(d.questions_solved || 0), (d.streak || 0) + '-day streak', 'dashboard'),
    metric('ACCURACY', pct(d.accuracy), 'All attempts so far', 'progress'),
    metric('TESTS TAKEN', String(submittedTests.length), 'Practice and mock', 'mock'),
    metric('BOOKMARKS', String(bookmarkCount), 'Saved to revise', 'bookmarks'));

  const recommendHead = h('div', { class: 'dash-panel-head' },
    h('div', {}, h('h2', {}, 'What should I do now?'), h('p', {}, 'Your next best step, picked from your progress.')),
    h('a', { class: 'dash-inline-link', href: '#/tests' }, 'All tests →'));
  const recommendRow = h('div', { class: 'dash-recommend-row' },
    h('span', { class: 'dash-recommend-icon', 'aria-hidden': 'true' }, svg(ICONS.tests)),
    h('div', { class: 'dash-recommend-copy' },
      h('b', {}, reco.title || 'Start a focused practice session'),
      h('p', {}, reco.detail || 'Take a short practice set to see what you already know and what to revise next.'),
      h('div', { class: 'dash-recommend-meta' }, h('span', {}, '✦ Personalised pick'), h('span', {}, 'Based on your progress'))),
    h('button', { class: 'btn dash-recommend-cta', onclick: () => doAction(reco.action || { type: 'practice' }) },
      String(reco.cta || 'Start now').replace(/\s*[→➜>]+\s*$/, ''), h('span', { 'aria-hidden': 'true' }, '→')));
  const recommendPanel = h('section', { class: 'card dash-panel' },
    recommendHead,
    recommendRow);

  const focusHead = h('div', { class: 'dash-panel-head' },
    h('div', {}, h('h2', {}, 'Your focus areas'), h('p', {}, 'Built from your practice and updated as you learn.')));
  const focusPanel = h('section', { class: 'card dash-panel dash-focus-panel' }, focusHead, focusBlock);
  const columns = focusPanel;

  // Ignore incomplete records from older or partially migrated dashboard data.
  const recentTests = (Array.isArray(d.recent_tests) ? d.recent_tests : [])
    .filter(test => test && typeof test === 'object' && test.id != null);
  let recentBlock = null;
  if (recentTests.length) {
    const rows = recentTests.slice(0, 5).map(t =>
      h('a', { class: 'dash-recent-row', href: '#/result/' + t.id },
        h('span', { class: 'dash-recent-mark', 'aria-hidden': 'true' }, svg(ICONS.tests)),
        h('span', { class: 'dash-recent-copy' },
          h('b', {}, t.title),
          h('small', {}, (t.score ?? '—') + '/' + (t.max ?? '—') + ' marks')),
        h('span', { class: 'dash-recent-score' }, pct(t.accuracy))));
    recentBlock = h('section', { class: 'card dash-recent-panel' },
      h('div', { class: 'dash-panel-head' },
        h('div', {}, h('h2', {}, 'Recent performance'), h('p', {}, 'Your latest mock and practice test results.')),
        h('a', { class: 'dash-inline-link', href: '#/tests' }, 'All tests →')),
      h('div', { class: 'dash-recent-list' }, rows));
  }

  return h('div', { class: 'dashboard stack' }, hero, examPicker, stats, recommendPanel, columns, recentBlock);
}

// ---------- question session runner (practice / mistakes / PYQ) ----------
function runSession(questions, { mode = 'practice', onFinish, title, examId } = {}) {
  let i = 0, correct = 0, startedAt = 0; const box = h('div', { class: 'stack' });
  function show() {
    if (i >= questions.length) return finish();
    const qn = questions[i]; let chosen = null, locked = false; startedAt = Date.now();
    const fb = h('div'), opts = h('div'), submit = h('button', { class: 'btn primary', disabled: true }, 'Check Answer');
    const letters = 'ABCDEF';
    const verifiedSourceLinks = qn.pyq?.source_url && qn.pyq?.answer_source_url
      ? h('div', { class: 'row wrap small muted', style: 'gap:.75rem' },
          h('a', { href: qn.pyq.source_url, target: '_blank', rel: 'noopener' }, 'Official question paper'),
          h('a', { href: qn.pyq.answer_source_url, target: '_blank', rel: 'noopener' }, 'Official answer source'))
      : null;
    // Render diagrams for every Venn-diagram question, not just one hard-coded example.
    const isVennQuestion = /venn/i.test(String(qn.topic || '')) || /venn diagram/i.test(String(qn.text || ''));
    const vennLabels = (() => {
      const matches = [...String(qn.text || '').matchAll(/['“"]([^'”"]+)['”"]/g)]
        .map(match => match[1].trim()).filter(Boolean);
      return matches.slice(0, 3).length === 3 ? matches.slice(0, 3) : ['Set 1', 'Set 2', 'Set 3'];
    })();
    const vennOptionDiagram = (index) => {
      if (!isVennQuestion) return null;
      const ns = 'http://www.w3.org/2000/svg';
      const s = document.createElementNS(ns, 'svg');
      s.setAttribute('viewBox', '0 0 240 142');
      s.setAttribute('class', 'venn-option-diagram');
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', 'Venn diagram for option ' + letters[index] + ': ' + vennLabels.join(', '));
      const add = (tag, attrs, value) => {
        const node = document.createElementNS(ns, tag);
        Object.entries(attrs).forEach(([key, val]) => node.setAttribute(key, val));
        if (value) node.textContent = value;
        s.append(node);
        return node;
      };
      const circle = (cx, cy, r, label, color, fill = 'none', labelInside = false) => {
        add('circle', { cx, cy, r, fill, stroke: color, 'stroke-width': 2.5 });
        if (label) add('text', {
          x: cx, y: labelInside ? cy + 4 : cy - r - 5,
          'text-anchor': 'middle', class: 'venn-svg-label'
        }, label);
      };
      const optionText = String(qn.options[index] || '').toLowerCase();
      const separate = /completely separate|separate circles|disjoint|no overlap|do not overlap/.test(optionText);
      const insideMatch = optionText.match(/([a-z][a-z ]*?)\s+(?:circle\s+)?(?:is\s+)?(?:fully|completely)\s+inside\s+(?:the\s+)?([a-z][a-z ]*?)(?:\s+circle)?(?:$|[,.])/i);
      const genericNested = !insideMatch && /one circle (?:is )?(?:fully|completely) inside another/.test(optionText);
      const overlap = /overlap|intersect|same time|partially/.test(optionText);
      if (separate) {
        circle(43, 76, 27, vennLabels[0], '#2563eb', '#dbeafe');
        circle(120, 76, 27, vennLabels[1], '#16a34a', '#dcfce7');
        circle(197, 76, 27, vennLabels[2], '#d97706', '#fef3c7');
      } else if (insideMatch || genericNested) {
        let innerIndex = 0, outerIndex = 1, thirdIndex = 2;
        if (insideMatch) {
          const innerName = insideMatch[1].trim();
          const outerName = insideMatch[2].trim();
          const findLabel = name => vennLabels.findIndex(label => label.toLowerCase() === name);
          const foundInner = findLabel(innerName), foundOuter = findLabel(outerName);
          if (foundInner >= 0 && foundOuter >= 0 && foundInner !== foundOuter) {
            innerIndex = foundInner; outerIndex = foundOuter;
            thirdIndex = [0, 1, 2].find(n => n !== innerIndex && n !== outerIndex);
          }
        }
        const colors = ['#2563eb', '#16a34a', '#d97706'];
        const fills = ['#dbeafe', '#dcfce7', '#fef3c7'];
        circle(72, 78, 47, vennLabels[outerIndex], colors[outerIndex], fills[outerIndex]);
        circle(72, 78, 20, vennLabels[innerIndex], colors[innerIndex], fills[innerIndex], true);
        circle(180, 78, 29, vennLabels[thirdIndex], colors[thirdIndex], fills[thirdIndex]);
      } else {
        // Default Venn relationship: three sets with partial intersections.
        circle(79, 57, 39, vennLabels[0], '#2563eb', '#dbeafe');
        circle(161, 57, 39, vennLabels[1], '#16a34a', '#dcfce7');
        circle(120, 91, 39, vennLabels[2], '#d97706', '#fef3c7');
      }
      return s;
    };
    const drawOpts = (res) => opts.replaceChildren(...qn.options.map((o, k) => {
      const visual = isVennQuestion ? vennOptionDiagram(k) : null;
      return h('button', { class: 'opt' + (res ? (k === res.correct_index ? ' right' : (k === chosen ? ' wrong' : '')) : (k === chosen ? ' sel' : '')), disabled: locked, 'aria-pressed': k === chosen, onclick: () => { chosen = k; submit.disabled = false; drawOpts(); } },
        h('span', { class: 'k' }, letters[k]),
        h('span', { class: 'opt-content' }, questionContent(o), visual));
    }));
    submit.onclick = async () => {
      locked = true; submit.disabled = true; submit.replaceChildren(h('span', { class: 'spin' }));
      try {
        const r = await post('/api/practice/answer', { question_id: qn.id, choice: chosen, time_ms: Date.now() - startedAt, mode, exam_id: examId }); if (r.correct) correct++;
        drawOpts(r); submit.remove(); fb.replaceChildren(feedback(r, qn, qn.options)); fb.append(h('div', { class: 'row', style: 'margin-top:1rem' },
          h('button', { class: 'btn primary', onclick: () => { i++; show(); } }, i + 1 < questions.length ? 'Next Question →' : 'Finish'),
          bookmarkBtn('question', qn.id, qn.text), h('button', { class: 'btn', onclick: () => go('#/tutor' + q({ ask: 'Explain this question in detail: ' + qn.text })) }, 'Ask AI')));
      } catch (e) { locked = false; submit.disabled = false; submit.textContent = 'Check Answer'; fb.replaceChildren(errBox(e, () => submit.onclick())); drawOpts(); }
    };
    drawOpts();
    box.replaceChildren(h('div', { class: 'row between' }, h('b', {}, title || 'Practice'), h('span', { class: 'muted small' }, `Question ${i + 1} of ${questions.length}`)), h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(100 * i / questions.length)}%` })),
      h('div', { class: 'card stack' }, h('div', { class: 'row' }, srcBadge(qn), h('span', { class: 'badge' }, qn.subject + ' · ' + qn.topic), h('span', { class: 'badge' }, qn.difficulty)), h('div', { class: 'q-text' }, questionStemContent(qn)), verifiedSourceLinks, opts, submit, fb));
  }
  function finish() {
    box.replaceChildren(h('div', { class: 'card center stack' }, h('div', { style: 'font-size:2.5rem' }, correct / questions.length >= .7 ? '🎉' : '💪'), h('h2', {}, `${correct} / ${questions.length} correct`), h('div', { class: 'bar ' + (correct / questions.length >= .7 ? 'ok' : 'warn') }, h('i', { style: `width:${Math.round(100 * correct / questions.length)}%` })),
      h('p', { class: 'muted' }, correct < questions.length ? 'Wrong answers were added to My Mistakes so you can revise them.' : 'Perfect set. Try a harder one.'),
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn primary', onclick: () => onFinish && onFinish() }, 'Continue'), correct < questions.length ? h('a', { class: 'btn', href: '#/revision?mistakes=1' }, 'Revise My Mistakes') : null)));
  }
  show(); return box;
}

// Render common inline LaTeX safely as readable text; no external math/API dependency.
function formatNumericPowers(value) {
  const superscript = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
  return String(value ?? '').replace(/\^\{([0-9+-]+)\}|\^([0-9]+)/g,
    (_, braced, plain) => Array.from(braced || plain, char => superscript[char] || char).join(''));
}

function explanationText(value) {
  const source = String(value == null ? '' : value);
  const render = (raw, math) => {
    const leadingSpace = (raw.match(/^\s*/) || [''])[0];
    const trailingSpace = (raw.match(/\s*$/) || [''])[0];
    let text = raw.trim()
      .replace(/\\text\s*\{([^{}]*)\}/g, '$1')
      .replace(/\\(?:Rightarrow|rightarrow|to)(?![A-Za-z])/g, ' ⇒ ')
      .replace(/\\(?:Leftarrow|leftarrow)(?![A-Za-z])/g, ' ⇐ ')
      .replace(/\\times(?![A-Za-z])/g, ' × ')
      .replace(/\\cdot(?![A-Za-z])/g, ' · ')
      .replace(/\\div(?![A-Za-z])/g, ' ÷ ')
      .replace(/\\pm(?![A-Za-z])/g, ' ± ')
      .replace(/\\leq?(?![A-Za-z])/g, ' ≤ ')
      .replace(/\\geq?(?![A-Za-z])/g, ' ≥ ')
      .replace(/\\neq(?![A-Za-z])/g, ' ≠ ')
      .replace(/\\approx(?![A-Za-z])/g, ' ≈ ')
      .replace(/\\infty(?![A-Za-z])/g, '∞')
      .replace(/\\pi(?![A-Za-z])/g, 'π')
      .replace(/\sqrt\s*\{([^{}]*)\}/g, '√($1)')
      .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)')
      .replace(/\\left(?![A-Za-z])|\\right(?![A-Za-z])/g, '')
      .replace(/\\%/g, '%')
      .replace(/\\,/g, ' ')
      .replace(/[{}]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    text = formatNumericPowers(text);
    return h('span', { class: math ? 'math-inline' : 'explanation-text' }, leadingSpace + text + trailingSpace);
  };
  const parts = source.split(/(\${1,2}[^$]*?\${1,2})/g).filter(Boolean);
  if (!parts.length) return [h('span', {}, '')];
  return parts.map(part => {
    const match = /^\${1,2}([\s\S]*?)\${1,2}$/.exec(part);
    const expression = match ? match[1].trim() : '';
    const delimitedMath = !!match && (
      /[+*/^_=<>]/.test(expression) ||
      /\\[A-Za-z]+|\\%/.test(expression) ||
      /^[A-Za-z]$/.test(expression) ||
      /^\d+(?:\.\d+)?$/.test(expression)
    );
    const rawMath = !match && /\\[A-Za-z]+|\\%/.test(part);
    return render(delimitedMath ? match[1] : part, delimitedMath || rawMath);
  });
}

function questionContent(value) {
  // Preserve explicit underline tags as safe DOM nodes; never inject question HTML.
  const source = String(value ?? '');
  const open = '<u>', close = '</u>';
  const nodes = [];
  let cursor = 0, found = false;
  while (cursor < source.length) {
    const start = source.toLowerCase().indexOf(open, cursor);
    if (start < 0) break;
    const finish = source.toLowerCase().indexOf(close, start + open.length);
    if (finish < 0) break;
    found = true;
    if (start > cursor) nodes.push(...explanationText(source.slice(cursor, start)));
    nodes.push(h('u', {}, explanationText(source.slice(start + open.length, finish))));
    cursor = finish + close.length;
  }
  if (!found) return explanationText(source);
  if (cursor < source.length) nodes.push(...explanationText(source.slice(cursor)));
  return nodes;
}
function questionStemContent(question) {
  const source = String(question?.text ?? '');
  let target = String(question?.underlined_word || question?.underline_word ||
    question?.target_word || question?.highlight_word || question?.formatting?.underlined_word || '').trim();
  // Legacy admin sentence-improvement items sometimes omit underline metadata.
  // If option A exactly appears in the stem, use that phrase as the visible target.
  if (!target && /improve the underlined part/i.test(source) && Array.isArray(question?.options)) {
    const firstOption = String(question.options[0] ?? '').trim();
    if (firstOption && source.toLocaleLowerCase().includes(firstOption.toLocaleLowerCase())) {
      target = firstOption;
    }
  }
  if (target && !source.toLowerCase().includes('<u>')) {
    const lower = source.toLocaleLowerCase();
    const needle = target.toLocaleLowerCase();
    const index = lower.indexOf(needle);
    const isWord = char => !!char && /[\p{L}\p{N}]/u.test(char);
    if (index >= 0 && !isWord(source[index - 1]) && !isWord(source[index + target.length])) {
      return [
        ...questionContent(source.slice(0, index)),
        h('u', {}, questionContent(source.slice(index, index + target.length))),
        ...questionContent(source.slice(index + target.length))
      ];
    }
  }
  if (source.toLowerCase().includes('<u>')) return questionContent(source);
  if (/underlined word/i.test(source)) {
    return h('span', { class: 'question-stem-with-warning' },
      questionContent(source),
      h('span', { class: 'question-format-warning', role: 'note' }, 'Underline formatting is missing from this question source.'));
  }
  return questionContent(source);
}

function lcmOf(values) {
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  return values.reduce((total, value) => total / gcd(total, value) * value, 1);
}

function answerMatchesOptions(qn, answer) {
  const options = Array.isArray(qn?.options) ? qn.options : [];
  if (!options.length) return true;
  return options.some(option => {
    const match = String(option).replace(/,/g, '').match(/(-?\d+(?:\.\d+)?)\s*$/);
    return match && Number(match[1]) === answer;
  });
}

function simpleMathExplanation(qn) {
  const prompt = String(qn?.text || qn?.question || '');
  if (/divisible by\s+11/i.test(prompt)) {
    const match = prompt.match(/\b(\d{2,})\s*[*?]\s*(\d+)\b/);
    if (!match) return null;
    const digits = (match[1] + '*' + match[2]).split('');
    let oddBase = 0, evenBase = 0, missingOdd = false;
    const candidates = [];
    digits.slice().reverse().forEach((ch, index) => {
      if (ch === '*') missingOdd = index % 2 === 0;
      else if (index % 2 === 0) oddBase += Number(ch);
      else evenBase += Number(ch);
    });
    for (let digit = 0; digit <= 9; digit++) {
      const odd = oddBase + (missingOdd ? digit : 0);
      const even = evenBase + (missingOdd ? 0 : digit);
      if ((odd - even) % 11 === 0) candidates.push({ digit });
    }
    if (candidates.length !== 1) return null;
    const answer = candidates[0];
    const oddExpression = missingOdd ? 'x + ' + oddBase : String(oddBase);
    const evenExpression = missingOdd ? String(evenBase) : 'x + ' + evenBase;
    const difference = missingOdd
      ? '(' + oddExpression + ') − ' + evenBase
      : oddBase + ' − (' + evenExpression + ')';
    return h('div', { class: 'sol worked-solution simple-solution' },
      h('h4', {}, 'Simple solution'),
      h('p', {}, 'Rule: The difference between alternate-place sums must be 0 or a multiple of 11.'),
      h('p', {}, 'Odd-place sum = ' + oddExpression + '; Even-place sum = ' + evenExpression + '.'),
      h('p', {}, difference + ' = 0, so x = ' + answer.digit + '.'),
      h('p', {}, h('b', {}, 'Answer: '), String(answer.digit)));
  }

  const addSubtract = prompt.match(/\b(?:least|smallest)\s+(?:number|value)\b[\s\S]{0,45}\b(added|subtracted)\s+(?:to|from)\s+([\d,]+)[\s\S]{0,100}\bdivisible by\s+([\d,\sand]+?)(?:[?.]|$)/i);
  if (addSubtract) {
    const base = Number(addSubtract[2].replace(/,/g, ''));
    const divisors = (addSubtract[3].match(/\d+/g) || []).map(Number);
    if (!Number.isSafeInteger(base) || divisors.length < 2 || divisors.some(n => n < 1)) return null;
    const lcm = lcmOf(divisors);
    const remainder = base % lcm;
    const answer = addSubtract[1].toLowerCase() === 'added' ? (lcm - remainder) % lcm : remainder;
    if (!answerMatchesOptions(qn, answer)) return null;
    const explanation = [
      'LCM of ' + divisors.join(', ') + ' = ' + lcm + '. We use LCM because the result must be divisible by every divisor.',
      base + ' ÷ ' + lcm + ' leaves remainder ' + remainder + '.',
      addSubtract[1].toLowerCase() === 'added'
        ? 'To reach the next multiple, add ' + lcm + ' − ' + remainder + ' = ' + answer + '.'
        : 'To reach the previous multiple, subtract the remainder ' + remainder + '.'
    ];
    return h('div', { class: 'sol worked-solution simple-solution' },
      h('h4', {}, 'Simple solution'),
      ...explanation.map(step => h('p', {}, step)),
      h('p', {}, h('b', {}, 'Answer: '), String(answer)));
  }

  const greatestMultiple = prompt.match(/\bgreatest\s+(\d+)[-\s]?digit\s+number\b[\s\S]{0,70}\bdivisible by\s+([\d,\sand]+?)(?:[?.]|$)/i);
  if (greatestMultiple) {
    const digits = Number(greatestMultiple[1]);
    const divisors = (greatestMultiple[2].match(/\d+/g) || []).map(Number);
    if (!Number.isInteger(digits) || digits < 1 || digits > 12 || divisors.length < 2 || divisors.some(n => n < 1)) return null;
    const lcm = lcmOf(divisors);
    const largest = 10 ** digits - 1;
    const answer = Math.floor(largest / lcm) * lcm;
    if (!answerMatchesOptions(qn, answer)) return null;
    return h('div', { class: 'sol worked-solution simple-solution' },
      h('h4', {}, 'Simple solution'),
      h('p', {}, 'LCM of ' + divisors.join(', ') + ' = ' + lcm + '.'),
      h('p', {}, 'Largest ' + digits + '-digit number = ' + largest + '.'),
      h('p', {}, 'Largest multiple of ' + lcm + ' not exceeding ' + largest + ' = ' + answer + '.'),
      h('p', {}, h('b', {}, 'Answer: '), String(answer)));
  }
  return null;
}

// A saved explanation that only says the source had no worked solution is not a solution.
// Showing it under "Step-by-step solution" misleads the student, so treat it as missing.
function isPlaceholderExplanation(raw) {
  return /worked explanation was not provided|answer key of the supplied pdf|explanation (?:is )?not (?:available|provided)/i.test(String(raw || ''));
}
// Split a saved explanation into readable steps. Real line breaks win; otherwise split on
// semicolons and sentence ends, but never after an abbreviation such as "Rs.", "i.e." or
// "S.I." (that used to cut "Rs. 50,000" into two separate steps).
function splitExplanationSteps(raw) {
  const text = String(raw || '').trim();
  if (!text) return [];
  const lines = text.split(/\r?\n+/).map(part => part.trim()).filter(Boolean);
  if (lines.length > 1) return lines;
  const abbreviation = /(?:\b(?:Rs|Re|i\.e|e\.g|viz|approx|no|nos|vs|etc|cf|fig|eq|st|dr|mr|mrs|ms)\.|\b(?:[A-Z]\.){2,})$/i;
  const steps = [];
  for (const part of text.split(/;\s*|(?<=[.!?])\s+(?=[A-Z0-9(₹])/).map(piece => piece.trim()).filter(Boolean)) {
    if (steps.length && abbreviation.test(steps[steps.length - 1])) steps[steps.length - 1] += ' ' + part;
    else steps.push(part);
  }
  return steps;
}

function workedExplanation(qn) {
  if (!qn) return null;
  const subject = String(qn.subject || '');
  const topic = String(qn.topic || '');
  const isMath = /math|quantitative aptitude|arithmetic/i.test(subject + ' ' + topic);
  const isReasoning = /reasoning|logical reasoning|analytical reasoning/i.test(subject + ' ' + topic);
  if (isMath) {
    const simple = simpleMathExplanation(qn);
    if (simple) return simple;
  }

  const raw = String(qn.explanation || '').trim();
  if (!raw || isPlaceholderExplanation(raw)) return null;
  if (!isMath && !isReasoning) {
    return h('div', { class: 'sol' },
      h('h4', {}, 'Why this is correct'),
      h('p', {}, explanationText(raw)));
  }

  // Keep the complete saved solution. Do not truncate it to an arbitrary
  // character or step limit: a longer worked calculation is better than no solution.
  // Prefer splitting on real newlines when the saved explanation has them (numbered
  // steps on their own lines); otherwise fall back to semicolon/sentence boundaries
  // so a single-line explanation still renders as readable steps instead of one
  // dense block of text.
  const paragraphs = splitExplanationSteps(raw);
  const title = isMath ? 'Step-by-step solution' : 'Reasoning explanation';
  const concept = String(qn.concept || '').trim();
  const tip = String(qn.tip || '').trim();
  return h('div', { class: 'sol worked-solution' },
    h('h4', {}, title),
    ...paragraphs.map(part => h('p', {}, explanationText(part))),
    concept ? h('p', {}, h('b', {}, 'Concept to remember: '), explanationText(concept)) : null,
    tip ? h('p', {}, h('b', {}, 'Exam tip: '), explanationText(tip)) : null);
}

function mistakeTakeaway(mistake, explanation) {
  const concept = String(mistake?.correct_concept || '').trim();
  if (!concept) return '';

  // A bare answer is not a learning takeaway, and drafting/self-talk is not
  // useful feedback. Keep genuine concept explanations intact, however long.
  const answerOnly = /^(?:the\s+)?(?:correct\s+)?(?:final\s+)?answer\s*(?::|[-–—])\s*.+$/i;
  const draftingNote = /^(?:wait\b|recheck\b|let\s+us\b|let's\s+|another\s+question\b|choose\s+another\s+question\b)/i;
  if (answerOnly.test(concept) || draftingNote.test(concept)) return '';
  return concept;
}
function compactExplanationSteps(raw) {
  return String(raw || '')
    .split(/\r?\n+/)
    .map(step => step.trim())
    .filter(step => {
      const lower = step.toLowerCase();
      return step && !/\b(?:wait|recheck|let us choose another question|another question)\b/i.test(step);
    })
    .slice(0, 4);
}
function feedback(r, qn, options) {
  const wrap = h('div', {});
  wrap.append(h('div', { class: 'sol ' + (r.correct ? 'good' : 'badc') }, h('h4', {}, r.correct ? 'Correct ✓' : 'Not quite ✗'), h('div', {}, h('b', {}, 'Correct Answer: '), `${'ABCDEF'[r.correct_index]} — ${options[r.correct_index]}`)));
  const explanationQuestion = { ...qn, explanation: r.explanation || qn.explanation, concept: r.concept || qn.concept, tip: r.tip || qn.tip };
  const solution = workedExplanation(explanationQuestion);
  // The worked solution below already repeats the same concept and exam tip
  // (both come from the same saved question record), so only show them here
  // in "Quick mistake review" when there is no worked solution to show them
  // in - otherwise the student sees the same two lines twice on one screen.
  if (!r.correct && r.mistake) {
    const takeaway = mistakeTakeaway(r.mistake, explanationQuestion.explanation);
    const tip = String(r.tip || qn.tip || '').trim();
    wrap.append(h('div', { class: 'sol badc' },
      h('h4', {}, 'Quick mistake review'),
      h('p', {}, h('b', {}, 'Your answer: '), r.mistake.your_answer),
      !solution && takeaway ? h('p', {}, h('b', {}, 'Key takeaway: '), explanationText(takeaway)) : null,
      !solution && tip && tip.length <= 160 ? h('p', {}, h('b', {}, 'Exam tip: '), explanationText(tip)) : null));
  }
  if (solution) wrap.append(solution);
  else if (!r.correct) wrap.append(h('div', { class: 'sol worked-solution' },
    h('h4', {}, 'Simple solution'),
    h('p', {}, 'A clear worked solution is not available for this question yet. The correct answer is shown above.')));
  return wrap;
}
function bookmarkBtn(kind, ref, title, body) {
  const b = h('button', { class: 'btn', onclick: async () => { try { const r = await post('/api/bookmarks', { kind, ref_id: String(ref), title: String(title).slice(0, 180), body }); toast(r.saved ? 'Saved to My Library' : 'Removed from My Library'); } catch (e) { toast(e.message); } } }, '🔖 Bookmark');
  return b;
}

// ---------- practice ----------
async function pgPractice(parts, params) {
  const paperId = params.get('paper') || '';
  if (S.user.exam_id === 'UPSC_CSE' && !paperId) {
    const choose = (id) => go('#/practice' + q({ paper: id }));
    return h('div', { class: 'stack' },
      h('h1', {}, 'UPSC CSE Practice'),
      h('p', { class: 'muted' }, 'Choose which Prelims paper you want to practise. Your main exam remains UPSC CSE.'),
      h('div', { class: 'grid g2' },
        h('button', { class: 'card stack', style: 'text-align:left;cursor:pointer', onclick: () => choose('UPSC_CSE') },
          h('span', { class: 'badge' }, 'Paper I'), h('h2', {}, 'General Studies'),
          h('p', { class: 'muted' }, 'History, Geography, Polity, Economy, Environment and General Awareness'),
          h('b', {}, '100 questions · 120 minutes'), h('span', { class: 'btn primary' }, 'Practise Paper I →')),
        h('button', { class: 'card stack', style: 'text-align:left;cursor:pointer', onclick: () => choose('UPSC_CSAT') },
          h('span', { class: 'badge' }, 'Paper II · Qualifying'), h('h2', {}, 'CSAT'),
          h('p', { class: 'muted' }, 'Quantitative Aptitude, Reasoning and English Comprehension'),
          h('b', {}, '80 questions · 120 minutes'), h('span', { class: 'btn primary' }, 'Practise CSAT →'))));
  }
  const examId = S.user.exam_id === 'UPSC_CSE' && ['UPSC_CSE','UPSC_CSAT'].includes(paperId) ? paperId : S.user.exam_id;
  const [exData, pyqData] = await Promise.all([
    get('/api/exams/' + examId),
    get('/api/pyq/papers' + q({ exam_id: examId })).catch(() => ({ papers: [] }))
  ]);
  const ex = exData.exam, pyqPapers = pyqData.papers || [], box = h('div', { class: 'stack' });
  const sel = { subject: params.get('subject') || '', topic: params.get('topic') || '', difficulty: '', source: params.get('source') || '', year: params.get('year') || '', paper: params.get('paper') || '', count: [10, 20, 30, 50].includes(Number(params.get('count'))) ? Number(params.get('count')) : 20 };
  async function start(src, titleOverride) {
    box.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Preparing questions…'));
    try {
      const selectedSource = src ?? sel.source;
      const r = await get('/api/practice/questions' + q({ ...sel, source: selectedSource, year: selectedSource === 'VERIFIED_PYQ' ? sel.year : undefined, paper: selectedSource === 'VERIFIED_PYQ' ? sel.paper : undefined, limit: sel.count, exam_id: examId }));
      if (!r.questions.length) { setup(h('div', { class: 'note' }, selectedSource === 'VERIFIED_PYQ' ? 'No verified PYQ questions are imported for this year/paper yet. Use PYQ Pattern questions for additional practice.' : 'No questions found for this selection yet. Try another topic, or generate questions with the AI Tutor.')); return; }
      box.replaceChildren(runSession(r.questions, { mode: selectedSource === 'VERIFIED_PYQ' ? 'pyq' : 'practice', title: titleOverride || (selectedSource === 'VERIFIED_PYQ' ? sel.year + ' ' + sel.paper + ' Verified PYQ Practice' : sel.topic || sel.subject || 'Mixed practice'), examId, onFinish: () => setup() }));
    } catch (e) { setup(errBox(e, () => start(src, titleOverride))); }
  }
  async function startSmart() {
    try {
      const plan = await get('/api/practice/smart' + q({ exam_id: examId }));
      sel.subject = plan.subject || '';
      sel.topic = plan.topic || '';
      sel.difficulty = plan.difficulty || 'medium';
      sel.source = '';
      await start(undefined, 'Smart Practice');
    } catch (e) { setup(errBox(e, startSmart)); }
  }
  async function startWeakAreas() {
    box.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Preparing your weak-area practice set…'));
    try {
      const r = await get('/api/practice/weak-areas' + q({ exam_id: examId, limit: sel.count }));
      if (!r.questions.length) { setup(h('div', { class: 'note' }, 'No questions are available for your weak topics right now. Try Smart Practice or Practice Now instead.')); return; }
      const title = r.topics.length ? 'Weak Areas: ' + r.topics.map(t => t.topic).join(', ') : 'Practice My Weak Areas';
      box.replaceChildren(runSession(r.questions, { mode: 'practice', title, examId, onFinish: () => setup() }));
    } catch (e) { setup(errBox(e, startWeakAreas)); }
  }
  function setup(extra) {
    const subj = h('select', { 'aria-label': 'Subject', onchange: (e) => { sel.subject = e.target.value; sel.topic = ''; setup(); } }, h('option', { value: '' }, 'All subjects'), ex.syllabus.map(s => h('option', { value: s.subject, selected: s.subject === sel.subject }, s.subject)));
    const topics = ex.syllabus.find(s => s.subject === sel.subject)?.topics || [];
    const top = h('select', { 'aria-label': 'Topic', disabled: !sel.subject, onchange: (e) => sel.topic = e.target.value }, h('option', { value: '' }, 'All topics'), topics.map(t => h('option', { value: t, selected: t === sel.topic }, t)));
    const dif = h('select', { 'aria-label': 'Difficulty', onchange: (e) => sel.difficulty = e.target.value }, [['', 'Any difficulty'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']].map(([v, l]) => h('option', { value: v, selected: v === sel.difficulty }, l)));
    const sourceOptions = [['', 'All question sources'], ['VERIFIED_PYQ', 'Verified Previous Year Questions'], ...(examId === 'RRB_NTPC' ? [['REVIEWED_PRACTICE', 'Answer-Checked RRB NTPC Practice']] : []), ...(examId === 'SSC_CHSL' ? [['REVIEWED_PRACTICE', 'Answer-Checked CHSL Practice']] : []), ['PYQ_PATTERN', 'PYQ-pattern practice'], ['ADMIN_PRACTICE', 'Practice bank'], ['AI_GENERATED', 'AI-generated practice']];
    const source = h('select', { 'aria-label': 'Question source', onchange: (e) => { sel.source = e.target.value; sel.year = ''; sel.paper = ''; setup(); } }, sourceOptions.map(([v,l]) => h('option', { value:v, selected:v===sel.source },l)));
    const yearOptions = [...new Set(pyqPapers.map(p => String(p.year)))];
    if (sel.source === 'VERIFIED_PYQ' && !yearOptions.includes(String(sel.year))) sel.year = yearOptions[0] || '';
    const papersForYear = pyqPapers.filter(p => String(p.year) === String(sel.year));
    if (sel.source === 'VERIFIED_PYQ' && !papersForYear.some(p => p.paper === sel.paper)) sel.paper = papersForYear[0]?.paper || '';
    const year = h('select', { 'aria-label': 'PYQ year', disabled: !yearOptions.length, onchange: (e) => { sel.year=e.target.value; sel.paper=''; setup(); } }, yearOptions.map(y=>h('option',{value:y,selected:y===String(sel.year)},y)));
    const paper = h('select', { 'aria-label': 'PYQ paper', disabled: !papersForYear.length, onchange: (e) => sel.paper=e.target.value }, papersForYear.map(p=>h('option',{value:p.paper,selected:p.paper===sel.paper},p.paper+(p.shift?' · '+p.shift:''))));
    const count = h('select', { 'aria-label': 'Number of questions', onchange: (e) => sel.count = Number(e.target.value) }, [10, 20, 30, 50].map(n => h('option', { value: n, selected: n === sel.count }, n + ' questions')));
    box.replaceChildren(h('div', { class: 'row between' }, h('h1', {}, 'Practice'), S.user.exam_id === 'UPSC_CSE' ? h('a', { class: 'btn ghost sm', href: '#/practice' }, '← Choose paper') : null), h('p', { class: 'muted' }, 'Questions for ' + ex.name + ' only. Every question shows where it came from.'), examId === 'UPSC_CSAT' ? h('div', { class: 'info' }, 'CSAT is a qualifying paper. You need at least 33% to qualify.') : null,
      sel.source === 'VERIFIED_PYQ' && !pyqPapers.length ? h('div', { class: 'info' }, 'No verified PYQ papers have been imported yet. PYQ-pattern practice is separate.') : null, extra || null,
      h('div', { class: 'card stack' }, h('div', { class: 'grid g3' }, h('div', {}, h('label', {}, 'Subject'), subj), h('div', {}, h('label', {}, 'Topic'), top), h('div', {}, h('label', {}, 'Difficulty'), dif), h('div', {}, h('label', {}, 'Question source'), source), sel.source === 'VERIFIED_PYQ' ? h('div', {}, h('label', {}, 'PYQ year'), year) : null, sel.source === 'VERIFIED_PYQ' ? h('div', {}, h('label', {}, 'Paper'), paper) : null, h('div', {}, h('label', {}, 'Number of questions'), count)),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => start() }, 'Practice Now'), h('button', { class: 'btn', onclick: () => startSmart() }, '✨ Smart Practice'), h('button', { class: 'btn', onclick: () => startWeakAreas() }, '🎯 Practice My Weak Areas'), h('a', { class: 'btn', href: '#/revision?mistakes=1' }, 'Revise My Mistakes'), S.config.ai_enabled ? h('button', { class: 'btn', onclick: () => genPanel() }, '✨ Generate AI questions') : null)));
  }
  function genPanel() {
    if (!sel.subject || !sel.topic) { toast('Pick a subject and topic first.'); return; }
    box.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Generating and validating questions…'));
    post('/api/ai/generate', { subject: sel.subject, topic: sel.topic, difficulty: sel.difficulty || 'medium', count: 5, exam_id: examId }).then(r => box.replaceChildren(runSession(r.questions, { mode: 'practice', title: 'AI Generated Practice', examId, onFinish: () => setup() }))).catch(e => setup(errBox(e, genPanel)));
  }
  if (params.get('weak')) startWeakAreas(); else if (params.get('start')) start(); else setup();
  return box;
}

// ---------- PYQs ----------
// Directional revision-priority guide for UPSC Prelims GS Paper I, built from published third-party
// analyses of past papers — NOT from this app's own verified-PYQ data, and not an official UPSC figure.
// Exact year-wise question counts vary noticeably between sources (and sometimes within the same
// source), so this only groups subjects into broad priority tiers where multiple sources broadly
// agree, and is shown with that caveat and its sources rather than as precise stats.
const UPSC_GS1_WEIGHTAGE = {
  sources: [
    ['Testbook — Prelims subject-wise weightage', 'https://testbook.com/upsc-civil-services/prelims-subject-wise-questions-weightage'],
    ['PW OnlyIAS — Prelims subject-wise weightage', 'https://pwonlyias.com/upsc-prelims-subject-wise-weightage-2026/'],
    ['SuperKalam — Topic-wise Prelims weightage analysis', 'https://superkalam.com/upsc-preparation/resources/upsc-prelims-subject-wise-weightage'],
  ],
  tiers: [
    { tier: 'High priority', note: 'Consistently the two heaviest subjects across almost every recent year.', subjects: ['Polity & Governance', 'Economy'] },
    { tier: 'Medium priority', note: 'A meaningful share of the paper most years, though the count moves around more year to year.', subjects: ['Environment & Ecology', 'Science & Technology', 'Current Affairs', 'Indian Geography', 'Modern History'] },
    { tier: 'Lower priority', note: 'Usually a smaller, more occasional share — still worth covering, but typically lower return per hour than the tiers above.', subjects: ['World Geography', 'Ancient History', 'Medieval History', 'Art & Culture'] },
  ],
};
// Maps this app's own UPSC_CSE subject labels (as used in the question bank / your accuracy stats)
// onto the same directional tiers above, so we can combine "how much this is tested" with
// "how well you're actually doing in it" — same sourcing and caveats as UPSC_GS1_WEIGHTAGE.
const UPSC_SUBJECT_PRIORITY = { Polity: 2, Economics: 2, Environment: 1, Geography: 1, History: 1, 'General Awareness': 1 };

async function pgPyqs() {
  const isUpsc = S.user.exam_id === 'UPSC_CSE';
  const [p, an, prog] = await Promise.all([get('/api/pyq/papers'), get('/api/pyq/analysis'), isUpsc ? get('/api/progress') : Promise.resolve(null)]);
  const box = h('div', { class: 'stack' });

  const official = [];
  if (S.user.exam_id === 'UPSC_CSE') {
    official.push(
      ['UPSC previous question papers', 'Official UPSC archive for Civil Services Prelims and other examinations', 'https://upsc.gov.in/examinations/previous-question-papers'],
      ['UPSC examination notifications', 'Check official notices and examination updates before relying on any paper or pattern', 'https://upsc.gov.in/']
    );
  } else if (S.user.exam_id === 'SSC_CGL') {
    official.push(
      ['SSC official examination portal', 'Official SSC notices, answer-key announcements and candidate login links for CGL', 'https://ssc.gov.in/']
    );
  }
  if (S.user.exam_id === 'SSC_CHSL') {
    official.push(
      ['SSC CHSL 2025 Tier-I', 'Official SSC final answer key / response-sheet access (candidate login)', 'https://sscexams.cbexams.com/chsl2025finalkeylandingpagedh/LoginNew.aspx'],
      ['SSC CHSL 2024 Tier-I', 'SSC notice confirming final answer keys were uploaded with question papers', 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Final%20Answer%20Key%20and%20marks%20CHSLE%202024%20Tier-I161024.pdf'],
      ['SSC CHSL 2023 Tier-I', 'Official SSC notice for final answer keys with question papers; candidate response access was time-limited', 'https://ssc.nic.in/SSCFileServer/PortalManagement/UploadedFiles/CHSLE2023_Tier-I_answer_key_17102023.pdf'],
      ['SSC CHSL 2019–2023 answer-key archive', 'Official SSC archive lists CHSL notices for 2019, 2020, 2021, 2022 and 2023; some papers require candidate login', 'https://ssc.nic.in/Portal/AnswerKey']
    );
  }
  official.push(['SSC official examination portal', 'Use the official SSC portal for current notices, answer keys and paper access', 'https://ssc.gov.in/']);

  const sourceCard = h('div', { class: 'card stack' },
    h('h3', {}, 'Official PYQ sources'),
    h('p', { class: 'small muted' }, 'Official papers may require candidate login. Competitive Exam AI does not reproduce copyrighted papers as its own content.'),
    ...official.map(([title, desc, url]) => h('div', { class: 'row between', style: 'align-items:flex-start;gap:1rem' },
      h('div', {}, h('b', {}, title), h('p', { class: 'small muted', style: 'margin:.2rem 0 0' }, desc)),
      h('a', { class: 'btn sm', href: url, target: '_blank', rel: 'noopener' }, 'Open official source')
    )),
    h('div', { class: 'row' },
      h('a', { class: 'btn sm', href: '#/practice?source=PYQ_PATTERN&count=50' }, 'Practice PYQ-pattern questions'),
      h('button', { class: 'btn sm primary', onclick: () => startTest({ kind: 'pyq_pattern', count: 20 }) }, '20-question PYQ Pattern Mock'),
      h('span', { class: 'small muted' }, 'Clearly labelled as PYQ Pattern — not an official PYQ.')
    )
  );

  async function startVerifiedPractice(paper) {
    try {
      const data = await get('/api/practice/questions' + q({ exam_id: S.user.exam_id, source: 'VERIFIED_PYQ', year: paper.year, paper: paper.paper, limit: 50 }));
      if (!data.questions.length) { toast('No verified questions found for this paper yet.'); return; }
      box.replaceChildren(runSession(data.questions, { mode: 'pyq', title: paper.year + ' ' + paper.paper + ' Verified PYQ Practice', examId: S.user.exam_id, onFinish: () => pgPyqs().then(node => box.replaceChildren(node)) }));
    } catch (e) { toast(e.message || 'Could not load this PYQ set.'); }
  }
  const verifiedCard = h('div', { class: 'card' },
    h('h3', {}, 'Verified papers'),
    p.papers.length
      ? h('div', { class: 'list' }, p.papers.map(x => h('div', { class: 'row between' },
          h('span', {}, h('b', {}, x.year + ' · ' + x.paper), x.shift ? ' · ' + x.shift : '',
            h('span', { class: 'muted small' }, ' · ' + x.questions + '/' + x.expected_questions + ' questions'),
            h('span', { class: 'badge ' + (x.complete ? 'good' : 'warn') }, x.complete ? 'Complete paper' : 'Incomplete · practice only')),
          h('div', { class: 'row wrap' },
            h('button', { class: 'btn sm', onclick: () => startVerifiedPractice(x) }, 'Practice set'),
            h('button', { class: 'btn sm ' + (x.complete ? 'primary' : ''), disabled: !x.complete, title: x.complete ? 'Start verified paper' : 'Complete this paper before using real PYQ mode', onclick: () => startTest({ kind: 'pyq', year: x.year, paper: x.paper, shift: x.shift }) }, x.complete ? 'Take as test' : 'Not complete'))
        )))
      : h('div', { class: 'empty' }, 'No item-verified CHSL PYQ sets are imported yet. Official-source links are provided above.'));

  const analysis = h('div', { class: 'card' },
    h('h3', {}, 'PYQ analysis'),
    an.sufficient
      ? h('div', { class: 'stack' }, h('p', { class: 'small muted' }, `Based on ${an.total} verified questions.`),
          h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Top topics'), h('th', {}, 'Questions'))),
            h('tbody', {}, an.top_topics.map(t => h('tr', {}, h('td', {}, `${t.subject} → ${t.topic}`), h('td', {}, t.n))))))
      : h('p', { class: 'muted' }, an.message)
  );

  const weightageGuide = S.user.exam_id === 'UPSC_CSE' ? h('div', { class: 'card stack' },
    h('h3', {}, 'Topic priority guide · GS Paper I'),
    h('p', { class: 'small muted' }, 'Directional only, grouped from multiple published third-party analyses of past papers below — not from this app’s own verified-PYQ data, and not an official UPSC figure. Exact question counts vary noticeably between sources, so use this to prioritize revision time, not as exact stats.'),
    ...UPSC_GS1_WEIGHTAGE.tiers.map(t => h('div', {}, h('b', {}, t.tier), h('span', { class: 'small muted' }, ' · ' + t.subjects.join(', ')), h('p', { class: 'small muted', style: 'margin:.15rem 0 .7rem' }, t.note))),
    h('p', { class: 'small muted' }, 'Sources: ', UPSC_GS1_WEIGHTAGE.sources.map(([l, u], i) => [i > 0 ? ', ' : '', h('a', { href: u, target: '_blank', rel: 'noopener' }, l)]).flat())
  ) : null;

  // "What to study next": weightage tier × your own accuracy, so a subject that is both heavily
  // tested AND where you're currently weak rises to the top. Subjects you haven't practiced enough
  // of yet are flagged rather than guessed at.
  let priorityCard = null;
  if (isUpsc && prog) {
    const bySubj = Object.fromEntries((prog.by_subject || []).map(s => [s.subject, s]));
    const rows = Object.entries(UPSC_SUBJECT_PRIORITY).map(([subject, weight]) => {
      const s = bySubj[subject];
      const attempted = s?.attempted || 0, accuracy = attempted >= 5 ? s.accuracy : null;
      const score = weight * (100 - (accuracy ?? 40));
      const verdict = attempted < 5 ? 'Practice a few questions to see where you stand.'
        : accuracy < 60 ? 'Weak — prioritize this.'
        : accuracy < 75 ? 'Decent — a bit more practice would help.'
        : 'Strong — keep it fresh with occasional revision.';
      return { subject, tier: weight === 2 ? 'High' : 'Medium', accuracy, attempted, verdict, score };
    }).sort((a, b) => b.score - a.score);
    priorityCard = h('div', { class: 'card stack' },
      h('h3', {}, 'What to study next'),
      h('p', { class: 'small muted' }, 'Ranks subjects by combining how heavily each is tested (directional, same sources as the guide below) with your own accuracy from Practice/Tests. Answer at least 5 questions in a subject for it to count toward your accuracy here.'),
      h('table', {}, h('thead', {}, h('tr', {}, ['Subject', 'Weightage', 'Your accuracy', 'What to do'].map(x => h('th', {}, x)))),
        h('tbody', {}, rows.map(r => h('tr', {},
          h('td', {}, r.subject), h('td', {}, h('span', { class: `badge ${r.tier === 'High' ? 'warn' : ''}` }, r.tier)),
          h('td', {}, r.accuracy === null ? `${r.attempted}/5 questions` : `${r.accuracy}%`), h('td', { class: 'small' }, r.verdict))))));
  }

  return h('div', { class: 'stack' },
    h('div', { class: 'row between' }, h('h1', {}, 'Previous Year Questions')),
    h('div', { class: 'info' }, 'Only questions an admin has verified against an official source appear here as “Verified PYQ”. Real PYQ mode is enabled only when the selected year/paper has a complete question set. AI-written questions are never presented as PYQs.'),
    sourceCard, verifiedCard, analysis, priorityCard, weightageGuide
  );
}

// ---------- current affairs ----------
async function pgCA() {
  let period = 'daily', category = '';
  const root = h('div', { class: 'stack' });
  async function draw() {
    root.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Loading sourced current affairs…'));
    try {
      const data = await get('/api/ca' + q({ period, category, limit: 50 }));
      const controls = h('div', { class: 'card stack' },
        h('div', { class: 'row between' },
          h('div', {}, h('h1', {}, 'Daily Current Affairs'), h('p', { class: 'muted small' }, 'Short, exam-focused points with original source links.')),
          S.user.role === 'admin' ? h('button', { class: 'btn', onclick: async (ev) => {
            const btn = ev.currentTarget; btn.disabled = true; btn.textContent = 'Refreshing…';
            try { const r = await post('/api/admin/ca/refresh', {}); toast('Feed refresh complete · ' + r.added + ' new items'); await draw(); }
            catch (e) { toast(e.message || 'Refresh failed'); btn.disabled = false; btn.textContent = 'Refresh now'; }
          } }, 'Refresh now') : null),
        h('div', { class: 'row wrap' },
          h('button', { class: 'btn ' + (period === 'daily' ? 'primary' : ''), onclick: () => { period = 'daily'; draw(); } }, 'Today'),
          h('button', { class: 'btn ' + (period === 'weekly' ? 'primary' : ''), onclick: () => { period = 'weekly'; draw(); } }, 'Last 7 days'),
          h('select', { 'aria-label': 'Filter current affairs category', onchange: (ev) => { category = ev.target.value; draw(); } },
            h('option', { value: '', selected: !category }, 'All categories'),
            (data.categories || []).map(cat => h('option', { value: cat, selected: category === cat }, cat)))),
        h('p', { class: 'small muted' }, 'Auto-refresh: official feeds every 6 hours; sourced AI digest every 3 days at 7:00 AM IST when Gemini grounding is configured.'));
      const cards = (data.items || []).map(item => {
        const sentences = String(item.summary || '').split(/(?:\n+|(?<=[.!?])\s+|;\s+)/).map(s => s.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, '').trim()).filter(Boolean);
        const points = sentences.length ? sentences.slice(0, 4) : [String(item.title || '')];
        const source = String(item.source || '');
        let sourceNode = /^https?:\/\//i.test(source)
          ? h('a', { href: source, target: '_blank', rel: 'noopener noreferrer' }, 'Read original source ↗')
          : h('span', { class: 'small muted' }, source ? 'Source: ' + source : 'Source link unavailable');
        return h('article', { class: 'card stack' },
          h('div', { class: 'row wrap' }, h('span', { class: 'badge' }, item.category || 'Current Affairs'), h('span', { class: 'small muted' }, item.event_date || 'Recent')),
          h('h2', {}, item.title),
          h('ul', { class: 'ca-points' }, points.map(point => h('li', {}, point))),
          h('div', { class: 'row between wrap' }, sourceNode));
      });
      root.replaceChildren(controls, ...(cards.length ? cards : [h('div', { class: 'card empty stack' },
        h('h2', {}, 'No items for this period yet'),
        h('p', {}, 'The feed may not have published a relevant update today. Switch to “Last 7 days” or check back after the next automatic refresh.'),
        h('p', { class: 'small muted' }, 'Only items with a source link or an official feed origin should be relied on for revision.'))]));
    } catch (e) {
      root.replaceChildren(h('div', { class: 'card stack' }, h('h1', {}, 'Daily Current Affairs'), errBox(e, draw)));
    }
  }
  await draw();
  return root;
}

// ---------- revision ----------
async function pgRevision(parts, params) {
  if (params.get('mistakes')) return revMistakes();
  if (params.get('topic')) return revTopic(params.get('subject'), params.get('topic'));
  const r = await get('/api/revision/queue'); const label = { high: ['High Priority', 'bad'], medium: ['Medium Priority', 'warn'], low: ['Low Priority', ''] };
  return h('div', { class: 'stack' }, h('div', { class: 'row between' }, h('h1', {}, 'Revision'), h('a', { class: 'btn primary', href: '#/revision?mistakes=1' }, 'Revise My Mistakes')),
    h('p', { class: 'muted' }, 'Revise → test → analyse → repeat. Priorities come from your own answers; spaced reminders at 1, 3, 7 and 14 days.'),
    r.queue.length ? ['high', 'medium', 'low'].map(pr => { const items = r.queue.filter(x => x.priority === pr); return items.length ? h('div', { class: 'card' }, h('span', { class: 'badge ' + label[pr][1] }, label[pr][0]), h('div', { class: 'list' }, items.map(x => h('div', { class: 'row between' }, h('span', {}, h('b', {}, x.topic), h('span', { class: 'muted small' }, ` · ${x.subject} · ${x.reason}`)), h('button', { class: 'btn sm primary', onclick: () => go('#/revision' + q({ subject: x.subject, topic: x.topic })) }, 'Revise')))) ) : null; })
      : h('div', { class: 'card empty' }, 'Nothing needs revision yet. Practise some questions and the system will tell you what to revise.'),
    h('div', { class: 'card' }, h('h3', {}, 'Pick any topic'), topicPicker((s, t) => go('#/revision' + q({ subject: s, topic: t })))));
}
function topicPicker(onPick) {
  const ex = S.examDetail; const wrap = h('div'); get('/api/exams/' + S.user.exam_id).then(({ exam }) => {
    const chosen = Array.isArray(S.user.selected_subjects) && S.user.selected_subjects.length ? S.user.selected_subjects : exam.subjects;
    const syllabus = exam.syllabus.filter(s => chosen.includes(s.subject));
    let subj = syllabus[0]?.subject; const draw = () => {
      const current = syllabus.find(s => s.subject === subj) || syllabus[0];
      wrap.replaceChildren(
        h('div', { class: 'chips' }, syllabus.map(s => h('button', { class: 'chip' + (s.subject === subj ? ' on' : ''), onclick: () => { subj = s.subject; draw(); } }, s.subject))),
        current ? h('div', { class: 'chips', style: 'margin-top:.6rem' }, current.topics.map(t => h('button', { class: 'chip', onclick: () => onPick(subj, t) }, t))) : h('p', { class: 'muted' }, 'No selected subjects yet.')
      );
    }; draw();
  }).catch(e => wrap.replaceChildren(errBox(e))); return wrap;
}
async function revTopic(subject, topic) {
  const c = await get('/api/revision/content' + q({ subject, topic })); const box = h('div', { class: 'stack' }); const n = c.notes;
  const sec = (t, items) => items && items.length ? h('div', { class: 'card' }, h('h3', {}, t), h('ul', {}, items.map(x => h('li', {}, x)))) : null;
  const aiBox = h('div');
  const aiBtn = (kind, label) => h('button', { class: 'btn sm', onclick: async (e) => { e.target.disabled = true; aiBox.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Generating…')); try { const r = await post('/api/ai/notes', { kind, subject, topic }); aiBox.replaceChildren(h('div', { class: 'card' }, h('span', { class: 'badge ai' }, 'AI Generated · double-check key facts'), md(r.text))); } catch (er) { aiBox.replaceChildren(errBox(er, () => e.target.click())); } e.target.disabled = false; } }, label);
  box.append(h('div', { class: 'row between' }, h('div', {}, h('span', { class: 'badge' }, 'Step 1 of 4 · Revision'), h('h1', {}, topic), h('p', { class: 'muted' }, subject)), h('a', { class: 'btn ghost', href: '#/revision' }, '← All topics')));
  if (n) { box.append(sec('Concepts', n.concepts), sec('Important formulas', n.formulas), sec('Key points', n.keypoints), n.examples?.length ? h('div', { class: 'card' }, h('h3', {}, 'Solved examples'), n.examples.map(x => h('div', { class: 'sol' }, h('b', {}, x.q), h('p', {}, x.a)))) : null); }
  else box.append(h('div', { class: 'info' }, 'No curated notes exist for this topic yet.' + (c.ai_available ? ' You can generate notes below.' : ' Ask your admin to enable AI to generate notes.')));
  if (c.mistakes.length) box.append(h('div', { class: 'card' }, h('h3', {}, 'Your previous mistakes here'), h('div', { class: 'list' }, c.mistakes.map(m => h('div', {}, h('div', {}, m.text), h('p', { class: 'small muted' }, m.concept || m.explanation))))));
  if (c.pyq_concepts.length) box.append(h('div', { class: 'card' }, h('h3', {}, 'Important PYQ concepts'), h('ul', {}, c.pyq_concepts.map(p => h('li', {}, p.concept || p.text)))));
  if (c.ai_available) box.append(h('div', { class: 'card' }, h('h3', {}, 'Generate study material'), h('div', { class: 'row' }, aiBtn('short', 'Short notes'), aiBtn('formula', 'Formula sheet'), aiBtn('onepage', 'One-page sheet'), aiBtn('flashcards', 'Flashcards')), aiBox));
  const done = h('button', { class: 'btn primary', onclick: async () => { done.disabled = true; try { await post('/api/revision/complete', { subject, topic }); toast('Revision complete 🎯'); startTest({ kind: 'topic', subject, topic, count: 10 }); } catch (e) { toast(e.message); done.disabled = false; } } }, 'I’ve revised → Start Test');
  box.append(h('div', { class: 'row' }, done, h('button', { class: 'btn', onclick: () => go('#/practice' + q({ subject, topic, start: 1 })) }, 'Practice first')));
  return box;
}
async function revMistakes() {
  const r = await get('/api/mistakes?limit=10');
  if (!r.total) return h('div', { class: 'stack' }, h('h1', {}, 'Revise My Mistakes'), h('div', { class: 'card empty' }, 'No unresolved mistakes. Nice work!'));
  return h('div', { class: 'stack' }, h('div', { class: 'info' }, `${r.total} unresolved mistake(s). Get one right to lower its weakness score; get it wrong and it rises.`), runSession(r.mistakes, { mode: 'mistake', title: 'Revise My Mistakes', onFinish: () => go('#/revision') }));
}

// ---------- tests ----------
async function pgTests(parts, params) {
  const paperId = params.get('paper') || '';
  if (S.user.exam_id === 'UPSC_CSE' && !paperId) {
    const choose = (id) => go('#/tests' + q({ paper: id }));
    return h('div', { class: 'stack upsc-mock-picker' },
      h('section', { class: 'upsc-mock-hero' },
        h('div', { class: 'upsc-mock-orb orb-one' }), h('div', { class: 'upsc-mock-orb orb-two' }),
        h('div', { class: 'upsc-mock-hero-content' },
          h('span', { class: 'upsc-mock-eyebrow' }, 'PRELIMS • MOCK TEST ARENA'),
          h('h1', {}, 'UPSC CSE Mock Tests'),
          h('p', {}, 'Choose your paper. Simulate exam conditions. Build consistency.'),
          h('div', { class: 'upsc-mock-pills' }, h('span', {}, '⏱ Timed practice'), h('span', {}, '✓ Exam-style format'), h('span', {}, '↗ Track progress')))),
      h('div', { class: 'upsc-mock-section-head' }, h('div', {}, h('h2', {}, 'Choose your paper'), h('p', { class: 'muted' }, 'Both papers remain under your UPSC CSE account.')),
        h('span', { class: 'upsc-mock-count' }, '2 PAPERS')),
      h('div', { class: 'upsc-mock-grid' },
        h('button', { class: 'upsc-paper-card upsc-paper-gs', onclick: () => choose('UPSC_CSE') },
          h('div', { class: 'upsc-paper-card-top' }, h('span', { class: 'upsc-paper-icon' }, '📚'), h('span', { class: 'upsc-paper-tag' }, 'PAPER I')),
          h('h3', {}, 'General Studies'),
          h('p', {}, 'Full-length Prelims Paper I mock covering the core General Studies paper.'),
          h('div', { class: 'upsc-paper-meta' }, h('span', {}, '☷ 100 questions'), h('span', {}, '◷ 120 minutes')),
          h('div', { class: 'upsc-paper-footer' }, h('span', {}, 'Start Paper I Practice'), h('span', { class: 'upsc-paper-arrow' }, '▶'))),
        h('button', { class: 'upsc-paper-card upsc-paper-csat', onclick: () => choose('UPSC_CSAT') },
          h('div', { class: 'upsc-paper-card-top' }, h('span', { class: 'upsc-paper-icon' }, '🧠'), h('span', { class: 'upsc-paper-tag' }, 'PAPER II · QUALIFYING')),
          h('h3', {}, 'CSAT'),
          h('p', {}, 'Full-length aptitude, logical reasoning and comprehension practice.'),
          h('div', { class: 'upsc-paper-meta' }, h('span', {}, '☷ 80 questions'), h('span', {}, '◷ 120 minutes')),
          h('div', { class: 'upsc-paper-footer' }, h('span', {}, 'Start CSAT Practice'), h('span', { class: 'upsc-paper-arrow' }, '▶')))));
  }
  const examId = S.user.exam_id === 'UPSC_CSE' && ['UPSC_CSE','UPSC_CSAT'].includes(paperId) ? paperId : S.user.exam_id;
  const [list, ex, pyqData, memoryData] = await Promise.all([
    get('/api/tests' + q({ exam_id: examId })),
    get('/api/exams/' + examId),
    get('/api/pyq/papers' + q({ exam_id: examId })).catch(() => ({ papers: [] })),
    get('/api/memory-papers' + q({ exam_id: examId }))
  ]); const exam = ex.exam;
  const availablePyqPapers = (pyqData.papers || []).filter(p => p.complete);
  const availableMemoryPapers = memoryData.papers || [];
  const availableSubjects = examId === 'RRB_GROUP_D' ? exam.syllabus.map(section => section.subject) : (Array.isArray(S.user.selected_subjects) && S.user.selected_subjects.length ? S.user.selected_subjects : exam.subjects);
  const o = { kind: 'full_mock', subject: availableSubjects[0], topic: '', count: 20, difficulty: 'any', minutes: '', mode: 'real', year: '', paper: '', shift: '', paper_id: availableMemoryPapers[0]?.id || '' }; const form = h('div', { class: 'card stack mock-builder' });
  const KINDS = [['full_mock', 'Full Mock'], ['sectional', 'Sectional Mock'], ['subject', 'Subject Test'], ['topic', 'Topic Test'], ['pyq', 'PYQ Test'], ['pyq_pattern', 'PYQ Pattern Mock'], ['memory_paper', 'Memory-Based Paper'], ['ai_mock', 'AI Generated Mock'], ['weak_topic', 'Weak Topic Test']];
  function draw() {
    const realMode = o.kind === 'full_mock' && o.mode === 'real';
    const memoryMode = o.kind === 'memory_paper';
    const needS = ['sectional', 'subject', 'topic'].includes(o.kind), needT = o.kind === 'topic', needN = ['subject', 'topic', 'weak_topic', 'pyq_pattern'].includes(o.kind), needD = ['subject', 'topic', 'sectional', 'ai_mock'].includes(o.kind) || (o.kind === 'full_mock' && !realMode);
    const topics = exam.syllabus.find(s => s.subject === o.subject)?.topics || []; if (needT && !topics.includes(o.topic)) o.topic = topics[0];
    if (memoryMode && !availableMemoryPapers.some(p => p.id === o.paper_id)) o.paper_id = availableMemoryPapers[0]?.id || '';
    const selectedMemoryPaper = availableMemoryPapers.find(p => p.id === o.paper_id);
    const pyqYears = [...new Set(availablePyqPapers.map(p => String(p.year)))];
    if (o.kind === 'pyq' && !pyqYears.includes(String(o.year))) { o.year = pyqYears[0] || ''; o.paper = ''; }
    const pyqPapersForYear = availablePyqPapers.filter(p => String(p.year) === String(o.year));
    if (o.kind === 'pyq' && !pyqPapersForYear.some(p => p.paper === o.paper)) o.paper = pyqPapersForYear[0]?.paper || '';
    const f = (l, el) => h('div', {}, h('label', {}, l), el);
    form.replaceChildren(h('div', { class: 'row between' }, h('h2', {}, 'Create My Test'), S.user.exam_id === 'UPSC_CSE' ? h('a', { class: 'btn ghost sm', href: '#/tests' }, '← Choose paper') : null), h('div', { class: 'chips' }, KINDS.map(([k, l]) => h('button', { class: 'chip' + (o.kind === k ? ' on' : ''), onclick: () => { o.kind = k; draw(); } }, l))),
      o.kind === 'full_mock' ? h('div', { class: 'chips blueprint-mode-picker' },
        h('button', { class: 'chip' + (realMode ? ' on' : ''), onclick: () => { o.mode = 'real'; draw(); } }, 'Real Exam Mode'),
        h('button', { class: 'chip' + (!realMode ? ' on' : ''), onclick: () => { o.mode = 'practice'; draw(); } }, 'Practice Mode')) : null,
      o.kind === 'pyq' ? h('div', { class: 'grid g2' },
        f('PYQ year', h('select', { value: o.year, disabled: !pyqYears.length, onchange: (e) => { o.year = e.target.value; o.paper = ''; draw(); } },
          pyqYears.map(y => h('option', { value: y, selected: y === String(o.year) }, y)))),
        f('Paper / shift', h('select', { value: o.paper, disabled: !pyqPapersForYear.length, onchange: (e) => { o.paper = e.target.value; o.shift = pyqPapersForYear.find(p => p.paper === o.paper)?.shift || ''; draw(); } },
          pyqPapersForYear.map(p => h('option', { value: p.paper, selected: p.paper === o.paper }, p.paper + (p.shift ? ' · ' + p.shift : '')))))) : null,
      o.kind === 'pyq' && !availablePyqPapers.length ? h('div', { class: 'info' }, 'No complete, item-verified PYQ paper is imported yet. Use PYQ Pattern Mock for exam-style practice; partial verified questions can be practised from the PYQ hub.') : null,
      memoryMode ? (availableMemoryPapers.length
        ? h('div', { class: 'stack' },
          f('Memory-based paper', h('select', { value: o.paper_id, onchange: (e) => { o.paper_id = e.target.value; draw(); } },
            availableMemoryPapers.map(p => h('option', { value: p.id, selected: p.id === o.paper_id }, `${p.label} · ${p.question_count} questions`)))),
          selectedMemoryPaper ? h('div', { class: 'info' }, `${selectedMemoryPaper.provenance_note} This practice set contains ${selectedMemoryPaper.question_count} of ${selectedMemoryPaper.source_question_count} ${selectedMemoryPaper.subject} questions from the ${selectedMemoryPaper.full_paper_question_count}-question source paper${selectedMemoryPaper.held_questions.length ? `; ambiguous questions held out: ${selectedMemoryPaper.held_questions.join(', ')}.` : '.'} Duration: ${selectedMemoryPaper.minutes} minutes.`) : null)
        : h('div', { class: 'info' }, 'No reviewed memory-based papers are available for this exam yet.')) : null,
      (!memoryMode && (needS || needT || needN || needD || !realMode)) ? h('div', { class: 'grid g3' }, needS ? f('Subject', h('select', { onchange: (e) => { o.subject = e.target.value; draw(); } }, exam.syllabus.filter(s => availableSubjects.includes(s.subject)).map(s => h('option', { value: s.subject, selected: s.subject === o.subject }, s.subject)))) : null,
        needT ? f('Topic', h('select', { onchange: (e) => o.topic = e.target.value }, topics.map(t => h('option', { value: t, selected: t === o.topic }, t)))) : null,
        needN ? f('Number of questions', h('input', { type: 'number', min: 1, max: 100, value: o.count, oninput: (e) => o.count = +e.target.value })) : null,
        needD ? f('Difficulty', h('select', { onchange: (e) => o.difficulty = e.target.value }, [['any', 'Any'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']].map(([v, l]) => h('option', { value: v, selected: v === o.difficulty }, l)))) : null,
        !realMode ? f('Duration (minutes, optional)', h('input', { type: 'number', min: 1, max: 300, placeholder: 'Auto', value: o.minutes, oninput: (e) => o.minutes = e.target.value })) : null) : null,
      o.kind === 'full_mock' && realMode ? h('p', { class: 'muted small mock-ready-message' }, 'Your exam is ready! Start your test and give it your best.') : null,
      h('button', { class: 'btn primary', style: 'align-self:flex-start', disabled: (o.kind === 'pyq' && (!o.year || !o.paper)) || (memoryMode && !selectedMemoryPaper), onclick: async (e) => { if (o.kind === 'pyq' && (!o.year || !o.paper)) { toast('No complete verified PYQ paper is available yet.'); return; } if (memoryMode && !selectedMemoryPaper) { toast('No reviewed memory-based paper is available yet.'); return; } e.target.disabled = true; e.target.replaceChildren(h('span', { class: 'spin' }), ' Building…'); await startTest({ ...o, exam_id: examId, difficulty: realMode ? 'any' : o.difficulty, minutes: memoryMode ? selectedMemoryPaper.minutes : realMode ? undefined : (o.minutes || undefined) }); e.target.disabled = false; e.target.textContent = 'Start Test'; } }, 'Start Test'));
  } draw();
  return h('div', { class: 'stack mock-hub' },
    h('section', { class: 'mock-brand-hero' },
      h('div', { class: 'mock-brand-lockup' }, logo(), h('span', {}, 'COMPETITIVE EXAM AI')),
      h('div', { class: 'mock-hero-copy' }, h('span', { class: 'mock-eyebrow' }, 'YOUR EXAM. YOUR STRATEGY.'), h('h1', {}, 'Mock Test Arena'), h('p', {}, 'Practise under pressure. Learn from every answer. Walk into exam day prepared.'),
        h('div', { class: 'mock-promise-row' }, h('span', {}, '◷ Timed practice'), h('span', {}, '◎ Smart analysis'), h('span', {}, '↗ Track progress')))),
    h('div', { class: 'mock-section-heading' }, h('div', {}, h('h2', {}, 'Build your next test'), h('p', { class: 'muted' }, 'Choose a format, set your challenge, and get started.')),
      h('span', { class: 'badge' }, `${exam.name} · Personalised`)), form,
    h('div', { class: 'card mock-history' }, h('div', { class: 'mock-section-heading' }, h('div', {}, h('h2', {}, 'Your test history'), h('p', { class: 'muted' }, 'Every attempt is a step forward.'))), list.tests.length ? h('div', { class: 'list' }, list.tests.map(t => h('div', { class: 'row between' }, h('span', {}, h('b', {}, t.title), h('span', { class: 'muted small' }, ` · ${fmtDate(t.started_at)}`)), t.status === 'active' ? h('a', { class: 'btn sm accent', href: '#/test/' + t.id }, 'Resume Test') : h('span', { class: 'row' }, h('span', { class: 'badge' }, `${t.score}/${t.max} · ${pct(t.accuracy)}`), h('a', { class: 'btn sm', href: '#/result/' + t.id }, 'Analysis'))))) : h('p', { class: 'muted' }, 'No tests yet.')));
}
const fmtClock = (s) => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

async function pgTestTake(parts) {
  rememberActiveTest(parts[1]);
  const localProgressKey = 'cea-test-progress-v1:' + S.user.id + ':' + parts[1];
  const localProgress = safeStorageRead(localStorage, localProgressKey);
  let test, restoredOffline = false;
  try { ({ test } = await get('/api/tests/' + parts[1])); }
  catch (error) {
    const cached = localProgress?.testSnapshot;
    if (!(error.network || error.timeout || error.status === 408 || error.status >= 500) || !cached || String(cached.id) !== String(parts[1]) || !Array.isArray(cached.questions)) throw error;
    test = { ...cached, serverNow: Date.now() + (Number(localProgress.serverOffset) || 0) };
    restoredOffline = true;
    toast('Connection unavailable — resumed from this device’s latest saved progress.');
  }
  if (test.status !== 'active') { clearRememberedActiveTest(test.id); location.replace('#/result/' + test.id); return h('div'); }
  // Defensive: an active test should always have at least one question. Besides a stale
  // offline-cached snapshot (restored above when a refresh hits a network blip), a real
  // test row can also end up with none server-side: testView() filters a test's
  // question_ids down to rows that still belong to that exam, so a question that later
  // got re-pointed at a different exam, or removed, during an unrelated content fix
  // silently empties out any older 'active' test that referenced it -- and that test
  // then stays 'active' forever, since it was never submitted. Worse, restoreActiveTestAfterRefresh()
  // auto-resumes ANY of the account's active tests whenever the person lands on Home or
  // Tests, with no local state involved -- so merely bailing out client-side (clearing
  // the remembered id, toasting, and going to #/tests) wasn't enough: landing on #/tests
  // immediately re-triggered the same auto-resume into the very same unloadable test,
  // trapping the person in a loop where no new test could ever start. Submitting the
  // test here (with no answers) closes it out server-side -- scoreTest already skips any
  // question that fails the same exam-match filter, so this is safe even with zero
  // loadable questions -- so it stops being 'active' and the loop can't recur.
  if (!Array.isArray(test.questions) || test.questions.length === 0) {
    clearRememberedActiveTest(test.id);
    try { await post('/api/tests/' + test.id + '/submit', { answers: {}, times: {} }); } catch { /* best-effort: still bail out below either way */ }
    toast('This test could not be loaded, so it was closed. Please start a new one from your test list.');
    go('#/tests');
    return h('div');
  }
  const blueprint = test.blueprint || {};
  const timedSections = blueprint.timedSections ? (blueprint.sections || []).filter(s => Number(s.durationSeconds) > 0) : [];
  const skew = test.serverNow - Date.now(); // keeps the timer honest even if the device clock is off
  const validQuestionIds = new Set(test.questions.map(question => String(question.id)));
  const st = { answers: { ...test.answers }, marked: new Set(test.marked.map(String)), times: { ...test.times }, idx: Math.max(0, Math.min(test.current_idx || 0, test.questions.length - 1)), dirty: false, submitting: false, paletteFilter: 'all', sectionId: null, feedback: {}, feedbackLoading: {} };
  if (localProgress && timestampMillis(localProgress.savedAt) + skew > timestampMillis(test.updated_at || test.started_at)) {
    for (const [id, choice] of Object.entries(localProgress.answers || {})) {
      const question = test.questions.find(q => String(q.id) === id);
      if (validQuestionIds.has(id) && Number.isInteger(choice) && choice >= 0 && choice < (question?.options?.length || 0)) st.answers[id] = choice;
    }
    st.marked = new Set((localProgress.marked || []).map(String).filter(id => validQuestionIds.has(id)));
    for (const [id, ms] of Object.entries(localProgress.times || {})) if (validQuestionIds.has(id) && Number.isFinite(ms) && ms >= 0 && ms <= 3600000) st.times[id] = ms;
    st.idx = Math.max(0, Math.min(test.questions.length - 1, Number(localProgress.current_idx) || 0));
    st.dirty = true;
  }
  const remaining = () => Math.max(0, Math.round((test.deadline - (Date.now() + skew)) / 1000));
  const elapsed = () => Math.max(0, ((Date.now() + skew) - test.started_at) / 1000);
  const currentSection = () => timedSections.find(s => elapsed() < s.endsAtOffsetSeconds) || timedSections[timedSections.length - 1] || null;
  const indexesFor = sec => test.questions.map((q, i) => ({ q, i })).filter(({ q }) => !sec || sec.questionIds.some(id => String(id) === String(q.id))).map(({ i }) => i);
  if (timedSections.length) { const sec = currentSection(); const ix = indexesFor(sec); if (!ix.includes(st.idx)) st.idx = ix[0] ?? 0; st.sectionId = sec?.id || null; }
  let enteredAt = Date.now(); const root = h('div', { class: 'stack test-taking-screen' }), body = h('div'), pal = h('div'), timerEl = h('span', { class: 'timer' }), saveEl = h('span', { class: 'small muted', 'aria-live': 'polite' }), progressCard = h('div', { class: 'test-progress-card', 'aria-live': 'polite' });
  const payload = () => ({ answers: st.answers, marked: [...st.marked].map(Number), times: st.times, current_idx: st.idx });
  const persistLocal = () => safeStorageWrite(localStorage, localProgressKey, {
    ...payload(), savedAt: Date.now(), serverOffset: skew,
    testSnapshot: { ...test, answers: { ...st.answers }, marked: [...st.marked].map(Number), times: { ...st.times }, current_idx: st.idx, serverNow: Date.now() + skew }
  });
  const bank = () => { const current = test.questions[st.idx]; if (!current) return; const id = current.id; st.times[id] = (st.times[id] || 0) + (Date.now() - enteredAt); enteredAt = Date.now(); persistLocal(); };
  persistLocal(); // retain the question set as well as progress for a refresh while offline
  async function save() {
    if (!st.dirty || st.submitting) return;
    bank(); persistLocal();
    try {
      const result = await put('/api/tests/' + test.id + '/save', payload());
      st.dirty = false; test.updated_at = result.saved_at || Date.now() + skew;
      persistLocal(); saveEl.textContent = 'Saved ✓';
    } catch { saveEl.textContent = 'Offline — progress kept on this device; will retry.'; }
  }
  const autosave = setInterval(save, 8000);
  const updateClock = () => {
    const total = remaining();
    if (timedSections.length) {
      const sec = currentSection();
      if (sec && sec.id !== st.sectionId) { bank(); st.sectionId = sec.id; st.idx = Math.max(0, indexesFor(sec)[0] ?? 0); st.dirty = true; draw(); save(); }
      const left = sec ? Math.max(0, Math.ceil(sec.endsAtOffsetSeconds - elapsed())) : total;
      timerEl.textContent = fmtClock(left); timerEl.classList.toggle('low', left < 120);
      overallTimerEl.textContent = fmtClock(total); overallTimerEl.classList.toggle('low', total < 300);
    } else { timerEl.textContent = fmtClock(total); timerEl.classList.toggle('low', total < 300); }
    if (total === 0 && !st.submitting) submit(true);
  };
  const tk = setInterval(updateClock, 250);
  const onHide = () => { if (document.hidden) save(); }; document.addEventListener('visibilitychange', onHide);
  const onTestKeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    else if (/^[1-4]$/.test(event.key)) { const option = body.querySelectorAll('.opt')[Number(event.key) - 1]; if (option && !option.disabled) { event.preventDefault(); option.click(); } }
    else if (event.key.toLowerCase() === 'm') { event.preventDefault(); const current = test.questions[st.idx]; if (!current) return; const key = String(current.id); st.marked.has(key) ? st.marked.delete(key) : st.marked.add(key); touch(); draw(); }
  };
  document.addEventListener('keydown', onTestKeydown);
  const onPageHide = () => { bank(); persistLocal(); };
  window.addEventListener('pagehide', onPageHide);
  onLeave(() => { clearInterval(autosave); clearInterval(tk); document.removeEventListener('visibilitychange', onHide); document.removeEventListener('keydown', onTestKeydown); window.removeEventListener('pagehide', onPageHide); bank(); persistLocal(); save(); });
  const touch = () => { st.dirty = true; persistLocal(); saveEl.textContent = ''; };
  function draw() {
    const sec = timedSections.length ? currentSection() : null;
    const visibleIndexes = indexesFor(sec);
    if (timedSections.length && !visibleIndexes.includes(st.idx)) st.idx = visibleIndexes[0] ?? 0;
    const qn = test.questions[st.idx], letters = 'ABCDEF';
    const practiceMode = blueprint.mode === 'practice';
    if (practiceMode && st.answers[qn.id] !== undefined && !st.feedback[qn.id] && !st.feedbackLoading[qn.id]) {
      st.feedbackLoading[qn.id] = true;
      post('/api/tests/' + test.id + '/answer', { question_id: qn.id, choice: st.answers[qn.id] })
        .then(result => { st.feedback[qn.id] = result; })
        .catch(() => { toast('Could not load the explanation. Re-select your answer to retry.'); })
        .finally(() => { delete st.feedbackLoading[qn.id]; if (test.questions[st.idx]?.id === qn.id) draw(); });
    }
    const questionAnswered = st.answers[qn.id] !== undefined;
    const answeredCount = test.questions.filter(question => st.answers[question.id] !== undefined).length;
    const unansweredCount = test.questions.length - answeredCount;
    const progressPct = Math.round(100 * answeredCount / Math.max(test.questions.length, 1));
    progressCard.replaceChildren(h('div', { class: 'test-progress-top' }, h('span', { class: 'test-progress-count' }, `Question ${st.idx + 1} of ${test.questions.length}`), h('span', { class: 'test-progress-status' }, questionAnswered ? 'Answered' : 'Not answered')), h('div', { class: 'test-progress-track', role: 'progressbar', 'aria-label': 'Test completion', 'aria-valuemin': '0', 'aria-valuemax': String(test.questions.length), 'aria-valuenow': String(answeredCount) }, h('span', { style: `width:${progressPct}%` })), h('div', { class: 'test-progress-foot' }, h('span', {}, `${progressPct}% completed`), h('span', {}, `${unansweredCount} remaining`)));
    body.replaceChildren(h('div', { class: 'card stack' }, h('div', { class: 'row between test-question-meta' }, h('div', { class: 'row' }, srcBadge(qn), h('span', { class: 'badge' }, qn.subject), qn.topic ? h('span', { class: 'badge' }, qn.topic) : null), h('span', { class: 'badge ' + (questionAnswered ? 'ok' : 'muted') }, questionAnswered ? 'Answered' : 'Not answered')), sec ? h('div', { class: 'section-progress' }, h('b', {}, `Section ${sec.index + 1}: ${sec.name}`), h('span', {}, `${visibleIndexes.filter(i => st.answers[test.questions[i].id] !== undefined).length}/${visibleIndexes.length} answered · section locks when time expires`)) : null, h('div', { class: 'q-text' }, questionStemContent(qn)),
      h('div', {}, qn.options.map((o, k) => {
        const result = practiceMode ? st.feedback[qn.id] : null;
        const optionClass = result ? (k === result.correct_index ? ' right' : (k === st.answers[qn.id] ? ' wrong' : '')) : (st.answers[qn.id] === k ? ' sel' : '');
        return h('button', { class: 'opt' + optionClass, 'aria-pressed': st.answers[qn.id] === k, disabled: practiceMode && (!!result || !!st.feedbackLoading[qn.id]), onclick: () => {
          if (practiceMode && (st.feedback[qn.id] || st.feedbackLoading[qn.id])) return;
          // Record the answer -- and persist it to localStorage via touch() -- synchronously,
          // before any network request. The old code waited for POST /answer to resolve before
          // setting st.answers[qn.id] in Practice Mode, so a refresh (or losing connectivity)
          // in the gap between clicking and that response arriving silently dropped the answer:
          // it was never saved locally or server-side, and after reloading the question showed
          // "Not answered" even though the student had clicked a choice. Setting it here, exactly
          // like the non-practice branch already did, closes that gap. The instant-feedback fetch
          // for Practice Mode still runs async, but now it's handled by the existing draw() effect
          // above (which already re-fetches feedback for any answered-but-unchecked question --
          // the same path a resumed answer without cached feedback takes).
          st.answers[qn.id] = k; touch(); draw();
        } }, h('span', { class: 'k' }, letters[k]), h('span', {}, questionContent(o)));
      })),
      practiceMode && st.feedbackLoading[qn.id] ? h('div', { class: 'sol' }, 'Checking your answer…') : null,
      practiceMode && st.feedback[qn.id] ? feedback(st.feedback[qn.id], qn, qn.options) : null,
      h('div', { class: 'row test-question-actions' }, h('button', { class: 'btn', disabled: !!st.feedbackLoading[qn.id], onclick: () => { delete st.answers[qn.id]; delete st.feedback[qn.id]; touch(); draw(); } }, 'Clear answer'), h('button', { class: 'btn', onclick: () => { const k = String(qn.id); st.marked.has(k) ? st.marked.delete(k) : st.marked.add(k); touch(); draw(); } }, st.marked.has(String(qn.id)) ? '★ Marked' : '☆ Mark for review'), h('span', { class: 'grow' }), h('button', { class: 'btn', disabled: st.idx === (visibleIndexes[0] ?? 0), onclick: () => move(-1) }, '← Previous'), h('button', { class: 'btn primary', disabled: st.idx === (visibleIndexes[visibleIndexes.length - 1] ?? test.questions.length - 1), onclick: () => move(1) }, 'Next →')), h('p', { class: 'test-shortcuts muted small' }, 'Shortcuts: 1–4 choose · ← / → navigate · M mark for review')));
    const answered = answeredCount;
    const unanswered = unansweredCount;
    const filteredQuestions = test.questions.map((x, i) => ({ x, i })).filter(({ x, i }) =>
      (!sec || visibleIndexes.includes(i)) && (st.paletteFilter === 'all' ||
      (st.paletteFilter === 'unanswered' && st.answers[x.id] === undefined) ||
      (st.paletteFilter === 'marked' && st.marked.has(String(x.id)))));
    const filterButtons = [['all', 'All'], ['unanswered', 'Unanswered'], ['marked', 'Marked']].map(([v, label]) =>
      h('button', { class: 'chip' + (st.paletteFilter === v ? ' on' : ''), onclick: () => { st.paletteFilter = v; draw(); } }, label));
    pal.replaceChildren(
      h('div', { class: 'test-palette-summary' },
        h('div', {}, h('b', {}, answered + '/' + test.questions.length), h('span', {}, 'Answered')),
        h('div', {}, h('b', {}, unanswered), h('span', {}, 'Unanswered')),
        h('div', {}, h('b', {}, st.marked.size), h('span', {}, 'Marked for review'))),
      h('div', { class: 'chips test-palette-filters' }, filterButtons),
      filteredQuestions.length
        ? h('div', { class: 'pal' }, filteredQuestions.map(({ x, i }) => h('button', { class: (st.answers[x.id] !== undefined ? 'ans ' : '') + (st.marked.has(String(x.id)) ? 'mk ' : '') + (i === st.idx ? 'cur ' : '') + (st.answers[x.id] === undefined ? 'unanswered ' : ''), 'aria-label': `Question ${i + 1}`, title: `Question ${i + 1}${st.answers[x.id] !== undefined ? ' · Answered' : ' · Unanswered'}${st.marked.has(String(x.id)) ? ' · Marked for review' : ''}`, onclick: () => { bank(); st.idx = i; touch(); draw(); } }, i + 1)))
        : h('p', { class: 'empty' }, 'No questions match this filter.'),
      h('div', { class: 'test-palette-legend' }, h('span', {}, '● Answered'), h('span', {}, '○ Unanswered'), h('span', {}, '★ Marked for review')));
  }
  function move(d) { bank(); const sec = timedSections.length ? currentSection() : null; const ix = indexesFor(sec); const lo = sec ? ix[0] : 0, hi = sec ? ix[ix.length - 1] : test.questions.length - 1; st.idx = Math.max(lo, Math.min(hi, st.idx + d)); touch(); draw(); }
  async function submit(auto) {
    if (st.submitting) return;
    if (!auto) {
      const unanswered = test.questions.length - Object.keys(st.answers).length;
      const markedUnanswered = test.questions.filter(x => st.marked.has(String(x.id)) && st.answers[x.id] === undefined).length;
      const warning = unanswered ? `\n\n⚠ ${unanswered} question(s) are unanswered.` : '';
      const markedNote = st.marked.size ? `\n${st.marked.size} marked for review (${markedUnanswered} unanswered).` : '';
      if (!confirm(`Submit ${test.title}?\n\nAnswered: ${Object.keys(st.answers).length}/${test.questions.length}${warning}${markedNote}\n\nYou cannot change answers after submission.`)) return;
    }
    st.submitting = true; bank(); const btn = $('#submitBtn'); if (btn) { btn.disabled = true; btn.replaceChildren(h('span', { class: 'spin' }), ' Submitting…'); }
    try { await post('/api/tests/' + test.id + '/submit', payload()); safeStorageRemove(localStorage, localProgressKey); clearRememberedActiveTest(test.id); location.hash = '#/result/' + test.id; }
    catch (e) { st.submitting = false; if (btn) { btn.disabled = false; btn.textContent = 'Retry Submit'; } saveEl.textContent = 'Submission not confirmed. Your answers are saved locally; retry when connected.'; if (btn) btn.textContent = 'Retry Submit'; }
  }
  const overallTimerEl = h('span', { class: 'timer overall-timer' });
  draw(); updateClock();
  const verifiedPyqCount = test.questions.filter(q => q.source_type === 'VERIFIED_PYQ' && q.pyq).length;
  const practiceCount = test.questions.length - verifiedPyqCount;
  const provenanceNotice = h('div', { class: 'card stack test-provenance-notice', role: 'note' },
    h('b', {}, 'Question source transparency'),
    h('p', { class: 'muted', style: 'margin:0' }, `${verifiedPyqCount} verified PYQs · ${practiceCount} practice/pattern questions. Each question has its own source label. Practice questions are not verified previous-year questions.`));
  root.append(restoredOffline ? h('div', { class: 'info', role: 'status' }, 'Offline recovery mode: your last locally saved questions and answers are available. Reconnect before submitting so the server can confirm the final result.') : null, provenanceNotice, h('div', { class: 'card row between test-sticky-header', style: 'position:sticky;top:60px;z-index:4' }, h('div', {}, h('b', {}, test.title), h('div', {}, saveEl)), timedSections.length ? h('div', { class: 'test-timers' }, h('span', { class: 'timer-caption' }, 'Section'), timerEl, h('span', { class: 'timer-caption' }, 'Overall'), overallTimerEl) : timerEl, h('button', { class: 'btn accent', id: 'submitBtn', onclick: () => submit(false) }, 'Submit Test')), progressCard,
    h('div', { class: 'split test-layout' }, body, h('div', { class: 'card test-palette-card' }, h('h3', {}, 'Question palette'), pal)));
  return root;
}

async function pgResult(parts) {
  const { test } = await get('/api/tests/' + parts[1]); if (test.status === 'active') { location.replace('#/test/' + test.id); return h('div'); }
  const r = test.result, c = r.coaching;
  const realism = test.blueprint?.realism || null;
  const difficultyDistribution = realism?.difficultyDistribution || {};
  const difficultyProfile = realism?.difficultyProfile || null;
  const blueprintSections = test.blueprint?.sections || []; const list = (t, a) => a && a.length ? h('div', { class: 'sol' }, h('h4', {}, t), h('ul', {}, a.map(x => h('li', {}, x)))) : null;
  const follow = h('button', { class: 'btn accent', onclick: () => c.recommended_revision ? go('#/revision' + q({ subject: c.recommended_revision.subject, topic: c.recommended_revision.topic })) : go('#/practice') }, 'Follow AI Recommendation');
  const nextAction = r.accuracy !== null && r.accuracy < 60 ? 'Accuracy is the priority: review wrong answers and redo a short topic set before another full mock.' : r.skipped / Math.max(r.total, 1) > 0.25 ? 'Pacing is the priority: try a timed set and answer the easiest questions first.' : r.wrong / Math.max(r.correct + r.wrong, 1) >= 0.3 ? 'Reduce avoidable negative marks: practise elimination and review each incorrect answer.' : 'Build consistency: revise your lowest-performing topic and test it again.';
  const answeredCount = r.correct + r.wrong;
  const scorePct = r.max > 0 ? Math.round(100 * r.score / r.max) : 0;
  const outcomeLabel = r.accuracy === null ? 'Not enough attempted answers to calculate accuracy' : r.accuracy >= 80 ? 'Strong accuracy' : r.accuracy >= 60 ? 'Developing accuracy' : 'Accuracy needs attention';
  const avgSeconds = answeredCount > 0 && r.total_minutes > 0 ? Math.round(r.total_minutes * 60 / answeredCount) : null;
  const wrongRate = answeredCount ? Math.round(100 * r.wrong / answeredCount) : 0;
  const skippedRate = r.total ? Math.round(100 * r.skipped / r.total) : 0;
  const marking = test.marking || {};
  const negativeMarksLost = Object.entries(r.by_subject || {}).reduce((sum, [subject, v]) => {
    const penalty = Number(marking[subject]?.negative) || 0;
    return sum + Math.max(0, v.attempted - v.correct) * penalty;
  }, 0);
  const metric = (label, value, note, tone) => h('div', { class: 'card result-metric' },
    h('span', { class: 'result-metric-label' }, label),
    h('b', { class: 'result-metric-value' + (tone ? ' ' + tone : '') }, value),
    h('span', { class: 'result-metric-note' }, note));

  return h('div', { class: 'stack' }, h('div', { class: 'hero' }, h('p', {}, test.title), h('h1', {}, `${r.score} / ${r.max}`), h('p', {}, `Accuracy ${pct(r.accuracy)} · ${r.correct} correct · ${r.wrong} wrong · ${r.skipped} skipped`), h('p', {}, `Attempted ${answeredCount}/${r.total} · Completion ${r.total ? Math.round(100 * answeredCount / r.total) : 0}% · Time ${r.total_minutes} min`), h('p', {}, `${outcomeLabel} · Score ${scorePct}% of maximum marks`)),
    realism ? h('div', { class: 'card stack real-exam-audit' },
      h('div', { class: 'row between' }, h('h2', {}, 'Real Exam Blueprint Audit'), h('span', { class: 'badge' }, String(realism.patternStatus || 'unverified').replaceAll('_',' '))),
      h('p', { class: 'muted small' }, 'Paper structure and question provenance are audited separately. A matching blueprint does not make practice/AI questions official PYQs.'),
      h('div', { class: 'card stack' },
        h('b', {}, 'Question source audit'),
        h('span', { class: 'badge' }, String(realism.questionProvenanceStatus || 'provenance_not_recorded').replaceAll('_',' ')),
        h('p', { class: 'small muted' }, 'Verified PYQs count only when question source, answer source, reviewer notes and reviewer identity are present. Mixed sets and unverified legacy records are not a complete official paper.'),
        h('div', { class: 'grid g3' },
          metric('Verified PYQs', String(realism.sourceCounts?.verified_pyq || 0), 'Complete item-level provenance'),
          metric('Practice / AI', String((realism.sourceCounts?.admin_practice || 0) + (realism.sourceCounts?.ai_generated || 0) + (realism.sourceCounts?.pyq_pattern || 0)), 'Not official past-paper questions'),
          metric('Unverified legacy', String(realism.sourceCounts?.legacy_unverified || 0), 'PYQ label without complete proof'))),
      h('div', { class: 'grid g3' },
        metric('Paper structure', realism.patternIntegrity ? 'Consistent' : 'Review needed', 'Question count, section counts and marks'),
        metric('Easy', String(difficultyDistribution.easy || 0), 'Actual questions'),
        metric('Medium / Hard', String(difficultyDistribution.medium || 0) + ' / ' + String(difficultyDistribution.hard || 0), 'Actual questions')),
      difficultyProfile ? h('p', { class: 'small muted' }, difficultyProfile.label + '. Target mix: ' + Object.entries(difficultyProfile.targets || {}).map(([key,value]) => key + ' ' + value).join(' · ') + '. This is an internal estimate, not an official exam quota.') : null,
      blueprintSections.length ? h('div', { class: 'list' }, blueprintSections.map(section => h('div', { class: 'row between' },
        h('span', {}, section.name),
        h('span', { class: 'small muted' }, section.questionCount + ' questions · +' + section.marks + ' / −' + section.negative)))) : null,
      realism.sourceName && realism.sourceUrl ? h('p', { class: 'small' }, 'Pattern reference: ', h('a', { href: realism.sourceUrl, target: '_blank', rel: 'noopener noreferrer' }, realism.sourceName)) : null,
      (realism.limitations || []).length ? h('div', {}, h('b', {}, 'Known limitations'), h('ul', {}, realism.limitations.map(item => h('li', {}, item)))) : null
    ) : null,
    h('div', { class: 'result-metrics' },
      metric('Speed', avgSeconds === null ? '—' : `${Math.floor(avgSeconds / 60)}m ${avgSeconds % 60}s`, 'Average per attempted question'),
      metric('Wrong-answer rate', `${wrongRate}%`, `${r.wrong} incorrect out of ${answeredCount} attempted`, wrongRate >= 30 ? 'bad' : ''),
      metric('Negative marks lost', Number(negativeMarksLost.toFixed(2)).toString(), 'Estimated from this exam’s marking scheme', negativeMarksLost > 0 ? 'bad' : 'good')),
    h('div', { class: 'card result-pace' }, h('div', { class: 'row between' }, h('b', {}, 'Attempt profile'), h('span', { class: 'small muted' }, `${skippedRate}% skipped`)),
      h('div', { class: 'result-profile-bar' }, h('span', { class: 'result-profile-correct', style: `width:${r.total ? 100 * r.correct / r.total : 0}%` }), h('span', { class: 'result-profile-wrong', style: `width:${r.total ? 100 * r.wrong / r.total : 0}%` }), h('span', { class: 'result-profile-skipped', style: `width:${skippedRate}%` })),
      h('div', { class: 'result-profile-legend' }, h('span', {}, `● Correct ${r.correct}`), h('span', {}, `● Wrong ${r.wrong}`), h('span', {}, `● Skipped ${r.skipped}`))),
    h('div', { class: 'card' }, h('h2', {}, 'AI Analysis'), h('div', { class: 'sol' }, h('h4', {}, 'Your next best move'), h('p', {}, nextAction)), list('What went well', c.went_well), list('What went wrong', c.went_wrong), list('Time management', c.time_problems), list('Accuracy', c.accuracy_problems),
      c.strong_topics.length ? h('p', {}, h('b', {}, 'Strong topics: '), c.strong_topics.join(', ')) : null, c.weak_topics.length ? h('p', {}, h('b', {}, 'Weak topics: '), c.weak_topics.join(', ')) : null,
      c.recommended_revision ? h('p', {}, h('b', {}, 'Recommended revision: '), `${c.recommended_revision.topic} (${c.recommended_revision.subject})`) : null, h('p', {}, h('b', {}, 'Recommended next test: '), c.recommended_test.topic ? `${c.recommended_test.topic} topic test` : `${c.recommended_test.subject} test`),
      h('div', { class: 'row' }, follow, h('button', { class: 'btn', onclick: () => startTest(c.recommended_test) }, 'Take recommended test'))),
    h('div', { class: 'card' }, h('h3', {}, 'By subject'), h('table', {}, h('thead', {}, h('tr', {}, ['Subject', 'Attempted', 'Correct', 'Accuracy', 'Score'].map(x => h('th', {}, x)))), h('tbody', {}, Object.entries(r.by_subject).map(([s, v]) => h('tr', {}, h('td', {}, s), h('td', {}, `${v.attempted}/${v.total}`), h('td', {}, v.correct), h('td', {}, v.attempted ? `${Math.round(100 * v.correct / v.attempted)}%` : '—'), h('td', {}, `${Math.round(v.score * 100) / 100}/${v.max}`)))))),
    r.by_topic && r.by_topic.length ? h('div', { class: 'card' }, h('h3', {}, 'Topic performance'), h('p', {}, 'Use this breakdown to decide what to revise next. Topics with fewer than two attempts are early signals, not firm conclusions.'), h('table', {}, h('thead', {}, h('tr', {}, ['Topic', 'Subject', 'Attempted', 'Accuracy', 'Focus'].map(x => h('th', {}, x)))), h('tbody', {}, [...r.by_topic].sort((x, y) => (x.accuracy ?? 101) - (y.accuracy ?? 101)).map(t => h('tr', {}, h('td', {}, t.topic), h('td', {}, t.subject), h('td', {}, `${t.attempted}/${t.total}`), h('td', {}, t.attempted ? `${Math.round(t.accuracy)}%` : '—'), h('td', {}, t.attempted < 2 ? 'Keep practising' : t.accuracy < 50 ? 'Revise first' : t.accuracy < 75 ? 'Practise more' : 'Maintain')))))) : null,
    h('h2', {}, 'Review'), test.questions.map((qn, i) => { const ch = test.answers[qn.id], ok = ch === qn.answer;
      safeStorageRemove(localStorage, 'cea-test-progress-v1:' + S.user.id + ':' + test.id);
      const reviewActions = h('div', { class: 'row wrap' },
        bookmarkBtn('question', qn.id, qn.text),
        reportQuestionButton(qn, test.exam_id, test.id),
        !ok ? h('button', { class: 'btn sm', onclick: () => go('#/practice' + q({ subject: qn.subject, topic: qn.topic, start: 1 })) }, 'Practise this topic') : null,
        !ok ? h('button', { class: 'btn sm accent', onclick: () => go('#/tutor' + q({ ask: 'Explain this question step by step for ' + test.title + '. Question: ' + qn.text + '\nOptions: ' + qn.options.map((option, index) => 'ABCDEF'[index] + '. ' + option).join(' | ') + ' ' + (ch === undefined ? 'I skipped it. ' : 'My answer: ' + qn.options[ch] + '. ') + 'Correct answer: ' + qn.options[qn.answer] + '. Explain the concept and one common trap.' })) }, 'Ask AI to explain') : null);
      return h('div', { class: 'card stack' }, h('div', { class: 'row between' }, h('span', { class: 'row' }, h('b', {}, 'Q' + (i + 1)), srcBadge(qn), h('span', { class: 'badge' }, qn.topic)), h('span', { class: 'badge ' + (ch === undefined ? '' : ok ? 'ok' : 'bad') }, ch === undefined ? 'Skipped' : ok ? 'Correct' : 'Wrong')), h('div', { class: 'q-text' }, questionStemContent(qn)),
        h('div', {}, qn.options.map((o, k) => h('div', { class: 'opt ' + (k === qn.answer ? 'right' : k === ch ? 'wrong' : '') }, h('span', { class: 'k' }, 'ABCDEF'[k]), h('span', {}, questionContent(o))))),
        !ok ? h('div', { class: 'stack' },
          h('div', { class: 'sol badc' },
            h('h4', {}, 'Quick mistake review'),
            ch !== undefined ? h('p', {}, h('b', {}, 'Your answer: '), qn.options[ch]) : h('p', {}, h('b', {}, 'Your answer: '), 'Skipped'),
            mistakeTakeaway({ correct_concept: qn.concept }, qn.explanation) ? h('p', {}, h('b', {}, 'Key takeaway: '), explanationText(mistakeTakeaway({ correct_concept: qn.concept }, qn.explanation))) : null,
            qn.tip && String(qn.tip).trim().length <= 140 ? h('p', {}, h('b', {}, 'Exam tip: '), explanationText(qn.tip)) : null),
          workedExplanation(qn) || h('div', { class: 'sol worked-solution' }, h('h4', {}, 'Simple solution'), h('p', {}, 'A clear worked solution is not available for this question yet. The correct answer is shown above.'))) : workedExplanation(qn),
        reviewActions); }));
}

boot();

// Installable app support. Cache only the public static shell; never cache API or student data.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}), { once: true });
}
