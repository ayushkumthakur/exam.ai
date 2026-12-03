// End-to-end smoke test. Usage: BASE=http://localhost:3111 node tests/smoke.js
const BASE = process.env.BASE || 'http://localhost:3111';
const { normalizeQuestionStem } = require('../question-normalizer');
let cookie = '', fails = 0;
async function api(method, url, body, opts = {}) {
  const r = await fetch(BASE + url, { method, headers: { 'content-type': 'application/json', origin: BASE, ...(opts.nocookie ? {} : { cookie }) }, body: body ? JSON.stringify(body) : undefined });
  const sc = r.headers.get('set-cookie'); if (sc && !opts.nocookie) cookie = sc.split(';')[0];
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const email = `s${Date.now()}@test.com`;
  ok((await api('GET', '/api/home')).status === 401, 'unauthenticated home blocked');
  const headerCheck = await fetch(BASE + '/api/config');
  ok(headerCheck.headers.get('x-content-type-options') === 'nosniff' && headerCheck.headers.get('x-frame-options') === 'DENY',
    'security headers protect API responses');
  ok(Boolean(headerCheck.headers.get('content-security-policy')), 'content security policy present');
  const malformedPath = await fetch(BASE + '/%E0%A4%A');
  ok(malformedPath.status === 400, 'malformed URL encoding rejected safely');
  const sourceProbe = await fetch(BASE + '/server.js');
  ok(sourceProbe.status === 404, 'server source file is not publicly served');
  // Seed enough admin questions: every test needs at least 20 questions.
  const pw0 = process.env.SMOKE_ADMIN_PASSWORD || 'Test@12345', adminEmail = 'admin@x.com';
  let ar = await api('POST', '/api/auth/signup', { email: adminEmail, password: pw0, confirm_password: pw0 });
  if (ar.status === 409) ar = await api('POST', '/api/auth/login', { email: adminEmail, password: pw0 });
  let seeded = 0;
  for (let i = 0; i < 60; i++) {
    const q = await api('POST', '/api/admin/questions', { exam_id: 'SSC_CHSL', subject: 'Quantitative Aptitude', topic: 'Percentage', difficulty: 'easy', text: `Smoke question ${Date.now()}-${i}: what is ${10 + i}% of 200?`, options: [String(2 * (10 + i)), String(3 * (10 + i)), String(4 * (10 + i)), String(5 * (10 + i))], answer: 0, explanation: `${10 + i}% of 200 equals ${10 + i} x 2 = ${2 * (10 + i)}.`, source_type: 'ADMIN_PRACTICE' });
    if (q.status === 200) seeded++;
  }
  ok(seeded === 60, 'admin can add practice questions (60 seeded)');
  // Custom mock creation must use reviewed questions, not the broader practice-only pool.
  const reviewedQuantIds = [];
  for (let offset = 0; offset < 10000 && reviewedQuantIds.length < 8; offset += 100) {
    const page = await api('GET', '/api/admin/questions?limit=100&offset=' + offset);
    if (page.status !== 200) break;
    const pageQuestions = page.data.questions || [];
    if (!pageQuestions.length) break;
    for (const question of pageQuestions) {
      if (question.subject === 'Quantitative Aptitude' &&
          String(question.concept || '').startsWith('Exam-realism reviewed:') &&
          !reviewedQuantIds.includes(question.id)) reviewedQuantIds.push(question.id);
    }
    if (pageQuestions.length < 100) break;
  }
  ok(reviewedQuantIds.length >= 8, 'smoke fixture locates curated reviewed Quantitative Aptitude questions');
  await api('POST', '/api/auth/logout', {});
  cookie = '';
  const pw = 'Test@12345';
  let r = await api('POST', '/api/auth/signup', { email: 'bad', password: pw, confirm_password: pw }); ok(r.status === 400, 'invalid email rejected');
  r = await api('POST', '/api/auth/signup', { email, password: 'abc', confirm_password: 'abc' }); ok(r.status === 400, 'weak password rejected');
  r = await api('POST', '/api/auth/signup', { email, password: pw, confirm_password: pw + 'x' }); ok(r.status === 400, 'mismatched confirm password rejected');
  // Browser cross-site requests must be rejected even before a session exists.
  const csrf = await fetch(BASE + '/api/auth/signup', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://attacker.invalid', 'sec-fetch-site': 'cross-site' }, body: JSON.stringify({ email: `csrf${Date.now()}@test.com`, password: pw, confirm_password: pw }) });
  ok(csrf.status === 403, 'cross-site signup request rejected before session creation');
  r = await api('POST', '/api/auth/signup', { email, password: pw, confirm_password: pw }); ok(r.status === 200 && r.data.user && r.data.user.email === email, 'signup creates account + session');
  r = await api('POST', '/api/auth/signup', { email, password: pw, confirm_password: pw }, { nocookie: true }); ok(r.status === 409, 'duplicate signup rejected');
  const oldSessionCookie = cookie;
  await api('POST', '/api/auth/logout', {});
  ok((await api('GET', '/api/me')).data.user === null, 'logout clears session cookie');
  cookie = oldSessionCookie;
  ok((await api('GET', '/api/me')).data.user === null, 'logout revokes server-side session token');
  cookie = '';
  r = await api('POST', '/api/auth/login', { email, password: 'Wrong@12345' }); ok(r.status === 401, 'wrong password rejected');
  r = await api('POST', '/api/auth/login', { email, password: pw }); ok(r.status === 200 && r.data.user, 'login with correct password');
  const missingOrigin = await fetch(BASE + '/api/me', {
    method: 'PUT',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ name: 'Should be blocked' })
  });
  ok(missingOrigin.status === 403, 'authenticated mutation without origin is rejected');
  ok((await api('GET', '/api/home')).status === 409, 'home blocked until onboarding');
  ok((await api('GET', '/api/admin/stats')).status === 403, 'student cannot reach admin');
  ok((await api('GET', '/api/admin/ai-health')).status === 403, 'student cannot inspect AI provider configuration');
  ok((await api('GET', '/api/admin/backups/app-2026-01-01T00-00-00.000Z.db')).status === 403, 'student cannot download database backups');
  const fut = new Date(Date.now() + 120 * 864e5).toISOString().slice(0, 10);
  r = await api('POST', '/api/me/onboarding', { name: 'Ayush', exam_id: 'SSC_CHSL', level: 'Intermediate', target_date: fut, daily_minutes: 120 }); ok(r.status === 200 && r.data.user.onboarded, 'onboarding');
  r = await api('GET', '/api/home'); ok(r.data.exam.id === 'SSC_CHSL' && r.data.days_left >= 119 && r.data.recommendation.cta, 'home personalised + one recommendation');
  r = await api('GET', '/api/practice/questions?subject=Mathematics'); ok(r.status === 400, 'SSC CHSL cannot pull Mathematics (not in its pattern)');
  r = await api('GET', '/api/practice/questions?subject=Quantitative%20Aptitude&limit=20'); ok(r.data.questions.length > 0 && !('answer' in r.data.questions[0]), 'practice questions hide answers');
  const qs = r.data.questions;
  const largerPracticeSet = await api('GET', '/api/practice/questions?subject=Quantitative%20Aptitude&limit=30');
  ok(largerPracticeSet.status === 200 && largerPracticeSet.data.questions.length > 0 &&
    largerPracticeSet.data.questions.length <= 30, 'Practice returns up to the requested count after removing duplicate question stems');
  const practiceStems = largerPracticeSet.data.questions.map(q => normalizeQuestionStem(q.text));
  ok(new Set(practiceStems).size === practiceStems.length, 'practice question selection excludes repeated stems');
  r = await api('POST', '/api/practice/answer', { question_id: qs[0].id, choice: 0, time_ms: 5000 }); ok(r.status === 200 && r.data.explanation, 'answer returns explanation');
  // force a wrong answer to test mistake analysis
  let wrong; for (const q of qs) { const a = await api('POST', '/api/practice/answer', { question_id: q.id, choice: 3 }); if (!a.data.correct) { wrong = a.data; break; } }
  ok(wrong && wrong.mistake && wrong.mistake.how_to_avoid, 'mistake analysis present');
  r = await api('GET', '/api/mistakes'); ok(r.data.total >= 1, 'mistake stored');
  r = await api('GET', '/api/practice/smart');
  ok(r.status === 200 && r.data.exam_id === 'SSC_CHSL' && ['easy', 'medium', 'hard'].includes(r.data.difficulty) &&
    ['adaptive', 'baseline'].includes(r.data.strategy) && r.data.subject, 'Smart Practice selects exam-safe adaptive plan');
  const smartQs = await api('GET', '/api/practice/questions' + '?' + new URLSearchParams({
    subject: r.data.subject, ...(r.data.topic ? { topic: r.data.topic } : {}), difficulty: r.data.difficulty, limit: '20'
  }).toString());
  ok(smartQs.status === 200 && smartQs.data.questions.every(q => q.subject === r.data.subject &&
    (!r.data.topic || q.topic === r.data.topic)), 'Smart Practice questions match the recommended topic');
  // NDA user must never see SSC-only content: switch exam, history preserved
  r = await api('PUT', '/api/me', { exam_id: 'NDA' }); ok(r.data.user.exam_id === 'NDA', 'change exam');
  r = await api('GET', '/api/mistakes'); ok(r.data.total === 0, 'exams do not mix: SSC mistakes not shown under NDA');
  r = await api('PUT', '/api/me', { exam_id: 'SSC_CHSL' }); r = await api('GET', '/api/mistakes'); ok(r.data.total >= 1, 'history preserved after switching back');
  // test flow
  r = await api('POST', '/api/tests/create', { kind: 'pyq' }); ok(r.status === 400, 'PYQ test refused when no verified PYQs exist (no mislabelling)');
  const fullMock = await api('POST', '/api/tests/create', { kind: 'full_mock', mode: 'real', difficulty: 'hard', minutes: 5 });
  if (fullMock.status === 200 && Number.isInteger(fullMock.data.id)) {
    const fullMockTest = await api('GET', '/api/tests/' + fullMock.data.id);
    const pattern = (await api('GET', '/api/exams/SSC_CHSL')).data.exam.pattern;
    const expectedCount = pattern.sections.reduce((n, s) => n + s.questions, 0);
    ok(fullMockTest.status === 200 && fullMockTest.data.test.questions.length === expectedCount,
      'full mock contains the complete exam pattern');
    ok(fullMockTest.data.test.blueprint?.questionCount === expectedCount && fullMockTest.data.test.blueprint.sections.length === pattern.sections.length,
      'full mock returns a persisted section-by-section paper blueprint');
    ok(fullMockTest.data.test.blueprint.mode === 'real' && fullMockTest.data.test.blueprint.timedSections === false,
      'real mock defaults to fixed difficulty and only uses verified sectional timers');
    ok(fullMockTest.data.test.minutes === pattern.minutes, 'real mock ignores custom duration and keeps the official paper duration');
    await api('POST', '/api/tests/' + fullMock.data.id + '/submit', { answers: {} });
  } else {
    ok(fullMock.status === 400 && /complete|repeated question/i.test(fullMock.data.error || ''),
      'incomplete or duplicate-filled full mock is rejected instead of being mislabeled');
  }
  // Practice includes unreviewed material; a mock must select only reviewed/verified rows.
  // Intersect admin-reviewed IDs with the active CHSL practice pool so other exams cannot leak in.
  const flowIds = [];
  for (let offset = 0; offset < 1000 && flowIds.length < 2; offset += 100) {
    const page = await api('GET', '/api/practice/questions?subject=Quantitative%20Aptitude&limit=100&offset=' + offset);
    if (page.status !== 200) break;
    for (const question of page.data.questions || []) {
      if (reviewedQuantIds.includes(question.id) && !flowIds.includes(question.id)) flowIds.push(question.id);
    }
    if (flowIds.length >= 2 || (page.data.questions || []).length < 100) break;
  }
  ok(flowIds.length >= 2, 'custom mock fixture selects only reviewed questions visible to the active CHSL exam');
  r = flowIds.length > 0
    ? await api('POST', '/api/tests/create', { kind: 'custom', question_ids: flowIds, title: 'Smoke test flow' })
    : { status: 400, data: { error: 'No unique practice questions available for test-flow smoke coverage.' } };
  ok(r.status === 200 && Number.isInteger(r.data.id), `create exam-fit-reviewed custom test (HTTP ${r.status}${r.data.error ? `: ${r.data.error}` : ''})`);
  if (r.status !== 200 || !Number.isInteger(r.data.id)) {
    console.error('Unique-question test creation response:', JSON.stringify(r.data));
  } else {
  const tid = r.data.id;
  r = await api('GET', '/api/tests/' + tid); ok(r.status === 200 && r.data.test?.questions?.length > 0 && !('answer' in r.data.test.questions[0]), 'test hides answers while active');
  const q0 = r.data.test.questions[0];
  r = await api('PUT', `/api/tests/${tid}/save`, { answers: { [q0.id]: 1 }, marked: [q0.id], current_idx: 0, times: { [q0.id]: 4000 } }); ok(r.data.ok, 'autosave');
  r = await api('GET', '/api/tests/' + tid); ok(r.data.test.answers[q0.id] === 1 && r.data.test.marked.map(String).includes(String(q0.id)), 'resume preserves answers + marks');
  const [s1, s2] = await Promise.all([api('POST', `/api/tests/${tid}/submit`, { answers: { [q0.id]: 1 } }), api('POST', `/api/tests/${tid}/submit`, { answers: { [q0.id]: 1 } })]);
  ok(s1.status === 200 && s2.status === 200 && s1.data.test.result.score === s2.data.test.result.score, 'duplicate submit is idempotent');
  const cnt = (await api('GET', '/api/progress')).data; ok(cnt.analyst.length > 0, 'progress analyst');
  ok(s1.data.test.result.coaching.went_well.length > 0 && s1.data.test.questions[0].explanation, 'result has coaching + review');
  r = await api('GET', '/api/plan'); ok(r.data.plan.tasks.length >= 2, 'daily plan');
  r = await api('GET', '/api/search?q=percent'); ok(r.data.topics.length > 0, 'search finds topics');
  r = await api('POST', '/api/ai/ask', { message: 'hi' }); ok(r.status === 502 && /not configured/.test(r.data.error), 'AI unconfigured fails gracefully');
  r = await api('GET', '/api/pyq/analysis'); ok(r.data.sufficient === false, 'no trend claims from insufficient PYQ data');
  }
  r = await api('POST', '/api/auth/logout', {}); r = await api('GET', '/api/me'); ok(r.data.user === null, 'logout');
  // An authenticated password change keeps the current device signed in and revokes other devices.
  const recoveryEmail = `recovery-${Date.now()}@test.com`;
  const oldRecoveryPassword = 'Recover@12345', newRecoveryPassword = 'Changed@12345';
  r = await api('POST', '/api/auth/signup', { email: recoveryEmail, password: oldRecoveryPassword, confirm_password: oldRecoveryPassword });
  ok(r.status === 200 && r.data.user?.email === recoveryEmail, 'password-change fixture account created');
  const ownerSessionCookie = cookie;
  const secondDeviceLogin = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json', origin: BASE }, body: JSON.stringify({ email: recoveryEmail, password: oldRecoveryPassword }) });
  const secondDeviceCookie = (secondDeviceLogin.headers.get('set-cookie') || '').split(';')[0];
  ok(secondDeviceLogin.status === 200 && secondDeviceCookie.startsWith('sid='), 'same account can establish a separate device session');
  cookie = ownerSessionCookie;
  r = await api('POST', '/api/auth/set-password', { password: newRecoveryPassword, confirm_password: newRecoveryPassword });
  ok(r.status === 200 && r.data.user?.email === recoveryEmail, 'authenticated password reset succeeds without old password');
  r = await api('GET', '/api/me');
  ok(r.data.user?.email === recoveryEmail, 'password change preserves the device that changed it');
  const revokedDevice = await fetch(BASE + '/api/me', { headers: { cookie: secondDeviceCookie } });
  const revokedData = await revokedDevice.json().catch(() => ({}));
  ok(revokedData.user === null, 'password change revokes other device sessions');
  await api('POST', '/api/auth/logout', {});
  r = await api('POST', '/api/auth/login', { email: recoveryEmail, password: newRecoveryPassword });
  ok(r.status === 200 && r.data.user?.email === recoveryEmail, 'new password works for subsequent login');
  await api('POST', '/api/auth/logout', {});
  // admin
  cookie = ''; const ae = 'admin@x.com'; r = await api('POST', '/api/auth/login', { email: ae, password: process.env.SMOKE_ADMIN_PASSWORD || pw });
  ok(r.data.user && r.data.user.role === 'admin', 'admin role via ADMIN_EMAILS');
  r = await api('GET', '/api/admin/mock-bank-audit');
  ok(r.status === 200 && Array.isArray(r.data.exams) &&
    ['UPSC_CSE', 'UPSC_CSAT', 'SSC_CGL', 'RBI_B'].every(id => r.data.exams.some(exam => exam.id === id)),
    'admin mock-bank audit covers UPSC Prelims, CSAT, SSC CGL and RBI Grade B');
  ok(r.status === 200 && r.data.exams.every(exam => Array.isArray(exam.sections) &&
    exam.sections.every(section => Number.isInteger(section.uniqueQuestionCount) &&
      Number.isInteger(section.shortfall) && typeof section.questionCoverageReady === 'boolean')) &&
    r.data.exams.every(exam => typeof exam.patternVerified === 'boolean' && typeof exam.realExamReady === 'boolean'),
    'mock-bank audit reports unique question coverage separately from official pattern verification');
  r = await api('GET', '/api/admin/pyq-provenance-audit');
  ok(r.status === 200 && Number.isInteger(r.data.summary?.labelledCount) &&
    Number.isInteger(r.data.summary?.metadataValidCount) && Number.isInteger(r.data.summary?.invalidLabelCount),
    'admin PYQ provenance audit returns numeric label-quality counts');
  ok(r.status === 200 && ['UPSC_CSE','UPSC_CSAT','SSC_CGL','RBI_B'].every(id => r.data.exams?.some(exam => exam.id === id)) &&
    r.data.exams.every(exam => Array.isArray(exam.sections) && Number.isInteger(exam.invalidLabelCount)),
    'admin PYQ audit reports priority exam coverage and invalid labels');
  ok(r.status === 200 && /does not fetch or independently inspect linked PDF contents/i.test(r.data.note || ''),
    'admin PYQ audit discloses that metadata checks are not independent PDF verification');
    r = await api('GET', '/api/admin/ai-health');
  ok(r.status === 200 && typeof r.data.integration?.enabled === 'boolean' &&
    ['gemini', 'groq', 'anthropic', null].includes(r.data.integration?.activeProvider),
    'admin AI health exposes provider readiness without secret values');
  ok(r.status === 200 && r.data.integration?.providers &&
    ['gemini','groq','anthropic'].every(name => typeof r.data.integration.providers[name] === 'boolean'),
    'admin AI health lists only configured status for supported providers');
  r = await api('GET', '/api/admin/backups');
  ok(r.status === 200 && ['fresh', 'stale', 'missing'].includes(r.data.health?.freshness), 'admin backup endpoint reports freshness health');
  ok(r.status === 200 && typeof r.data.health?.offsiteConfigured === 'boolean' && typeof r.data.health?.offsite?.configured === 'boolean' && Array.isArray(r.data.backups), 'backup health reports cloud configuration, last-upload state, and local snapshots');
  const backupCreated = await api('POST', '/api/admin/backups/create', {});
  ok(backupCreated.status === 200 && backupCreated.data.ok && backupCreated.data.bytes > 0,
    'admin can create an integrity-checked SQLite snapshot on demand');
  if (backupCreated.status === 200 && backupCreated.data.file) {
    const download = await fetch(BASE + '/api/admin/backups/' + encodeURIComponent(backupCreated.data.file), { headers: { cookie } });
    const bytes = await download.arrayBuffer();
    ok(download.status === 200 && download.headers.get('content-type') === 'application/vnd.sqlite3' &&
      download.headers.get('content-disposition')?.includes(backupCreated.data.file) && bytes.byteLength === backupCreated.data.bytes,
      'admin can download the exact generated SQLite snapshot');
  }
  r = await api('POST', '/api/admin/questions', { exam_id: 'SSC_CHSL', subject: 'English', topic: 'Grammar', difficulty: 'easy', text: 'Pick the correct spelling:', options: ['Recieve', 'Receive'], answer: 1, explanation: 'i before e except after c.', source_type: 'VERIFIED_PYQ' }); ok(r.data.errors.length === 1, 'VERIFIED_PYQ without source metadata rejected');
  r = await api('POST', '/api/admin/questions', { exam_id: 'SSC_CHSL', subject: 'English', topic: 'Grammar', difficulty: 'easy', text: 'Pick the correct spelling:', options: ['Recieve', 'Receive', 'Recieved', 'Receeve'], answer: 1, explanation: 'Receive is the correct spelling; i comes after c.', source_type: 'VERIFIED_PYQ', pyq_year: 2024, pyq_paper: 'Tier-I', source_ref: 'javascript:alert(1)' }); ok(r.data.errors.length === 1 && /official-source|official exam-authority host/i.test(r.data.errors[0].error), 'verified PYQ rejects non-official source links');
  r = await api('POST', '/api/admin/exams', { id: 'MY_EXAM', name: 'My Exam', category: 'Other', minutes: 30, sections: [{ subject: 'Reasoning', questions: 20, marks: 1, negative: 0.25 }] }); ok(r.data.ok, 'admin can add exam');
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})();