// Integration tests for student feedback inbox and admin system health.
// Uses a disposable SQLite database; production student data is never accessed.
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-ai-feedback-health-'));
const port = 35000 + Math.floor(Math.random() * 12000);
const base = 'http://127.0.0.1:' + port;
const password = 'TestPassword@12345';
const adminEmail = 'feedback-admin@example.test';
const studentEmail = 'feedback-student@example.test';
const env = { ...process.env, NODE_ENV: 'test', PORT: String(port), DATA_DIR: dataDir,
  APP_SECRET: 'isolated-feedback-health-test-secret', ADMIN_EMAILS: '',
  BOOTSTRAP_ADMIN_EMAIL: '', BOOTSTRAP_ADMIN_PASSWORD: '' };
let server, output = '';
function start() {
  output = '';
  server = spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const stream of [server.stdout, server.stderr]) stream.on('data', b => { output = (output + b.toString()).slice(-5000); });
}
async function stop() {
  if (!server || server.exitCode !== null || server.signalCode !== null) return;
  server.kill('SIGTERM');
  await new Promise(resolve => { const timer = setTimeout(resolve, 1500); server.once('exit', () => { clearTimeout(timer); resolve(); }); });
}
async function ready() {
  const until = Date.now() + 20000;
  while (Date.now() < until) {
    if (server.exitCode !== null) throw new Error('Server exited: ' + output);
    try { if ((await fetch(base + '/api/config')).ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new Error('Server did not become ready: ' + output);
}
async function request(method, url, body, cookie = '') {
  const response = await fetch(base + url, { method,
    headers: { origin: base, 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: response.status, data: await response.json().catch(() => ({})),
    cookie: (response.headers.get('set-cookie') || '').split(';')[0] };
}
function sql(source) {
  const r = spawnSync(process.execPath, ['-e', source], { cwd: root, env, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('SQLite fixture failed: ' + (r.stderr || r.error?.message || r.status));
}
(async () => {
  try {
    start(); await ready();
    let adminSignup = await request('POST', '/api/auth/signup', { email: adminEmail, password, confirm_password: password });
    assert.equal(adminSignup.status, 200, 'admin fixture signup');
    await stop();
    sql("const db=require('./db'); db.prepare(\"UPDATE users SET role='admin' WHERE email=?\").run('" + adminEmail + "'); db.close();");
    start(); await ready();
    const admin = await request('POST', '/api/auth/login', { email: adminEmail, password });
    assert.equal(admin.status, 200, 'admin fixture login');
    const student = await request('POST', '/api/auth/signup', { email: studentEmail, password, confirm_password: password });
    assert.equal(student.status, 200, 'student fixture signup');
    const studentCookie = student.cookie, adminCookie = admin.cookie;
    const onboarding = await request('POST', '/api/me/onboarding', { name: 'Feedback Test Student', exam_id: 'SSC_CHSL', level: 'Beginner', target_date: '2027-06-01', daily_minutes: 60, stage: 'Preparing' }, studentCookie);
    assert.equal(onboarding.status, 200, 'student fixture completes onboarding');

    let r = await request('POST', '/api/feedback', { category: 'suggestion', message: 'Please add a better explanation filter.' }, studentCookie);
    assert.equal(r.status, 200, 'student can submit feedback');
    r = await request('POST', '/api/feedback', { category: 'unknown', message: 'This should be rejected.' }, studentCookie);
    assert.equal(r.status, 400, 'invalid feedback category is rejected');
    r = await request('GET', '/api/admin/student-feedback', undefined, adminCookie);
    assert.equal(r.status, 200, 'admin can view student feedback');
    assert.equal(r.data.items.length, 1, 'feedback is stored and returned');
    assert.equal(r.data.items[0].email, studentEmail, 'feedback is linked to the submitting student');
    assert.equal(r.data.items[0].category, 'suggestion', 'feedback category is preserved');
    assert.equal(r.data.items[0].message, 'Please add a better explanation filter.', 'feedback message is preserved');
    const feedbackId = r.data.items[0].id;
    r = await request('PUT', '/api/admin/student-feedback/' + feedbackId, { status: 'resolved' }, adminCookie);
    assert.equal(r.status, 200, 'admin can update feedback status');
    r = await request('GET', '/api/admin/student-feedback', undefined, adminCookie);
    assert.equal(r.data.items[0].status, 'resolved', 'feedback status is persisted');
    r = await request('GET', '/api/admin/student-feedback', undefined, studentCookie);
    assert.equal(r.status, 403, 'students cannot read feedback inbox');
    r = await request('GET', '/api/admin/system-health', undefined, adminCookie);
    assert.equal(r.status, 200, 'admin can read system health');
    assert.equal(r.data.server.status, 'online', 'system health reports online server');
    assert.equal(r.data.database.integrity, 'ok', 'SQLite quick_check reports healthy database');
    r = await request('GET', '/api/admin/system-health', undefined, studentCookie);
    assert.equal(r.status, 403, 'students cannot read system health');
    console.log('PASS student feedback inbox and admin system health tests');
  } catch (error) {
    console.error('FAIL feedback and health tests:', error);
    process.exitCode = 1;
  } finally {
    await stop();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
})();
