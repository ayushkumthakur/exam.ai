// Integration/security tests for admin student-account deactivation.
// Uses an isolated temporary SQLite database and never touches production data.
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-ai-disable-account-'));
const port = 32000 + Math.floor(Math.random() * 20000);
const base = 'http://127.0.0.1:' + port;
const adminEmail = 'admin-disable-test@example.test';
const adminPassword = 'AdminTest@12345';
const studentEmail = 'student-disable-test@example.test';
const studentPassword = 'StudentTest@12345';
const unprotectedStudentEmail = 'arnav.shukla.mail@gmail.com';
const env = {
  ...process.env, NODE_ENV: 'test', PORT: String(port), DATA_DIR: dataDir,
  APP_SECRET: 'isolated-admin-disable-test-secret', ADMIN_EMAILS: '',
  BOOTSTRAP_ADMIN_EMAIL: '', BOOTSTRAP_ADMIN_PASSWORD: ''
};
let server;
let output = '';
function startServer() {
  output = '';
  server = spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const stream of [server.stdout, server.stderr]) stream.on('data', b => { output = (output + b.toString()).slice(-5000); });
}
async function stopServer() {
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
  const response = await fetch(base + url, {
    method, headers: { origin: base, 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, data: await response.json().catch(() => ({})), cookie: (response.headers.get('set-cookie') || '').split(';')[0] };
}
function sql(source) {
  const r = spawnSync(process.execPath, ['-e', source], { cwd: root, env, encoding: 'utf8' });
  if (r.error || r.status !== 0) throw new Error('SQLite fixture operation failed: ' + (r.stderr || r.error?.message || r.status));
}
(async () => {
  try {
    startServer(); await ready();
    let r = await request('POST', '/api/auth/signup', { email: adminEmail, password: adminPassword, confirm_password: adminPassword });
    assert.equal(r.status, 200, 'admin fixture signup');
    await stopServer();
    sql("const db=require('./db'); const r=db.prepare(\"UPDATE users SET role='admin' WHERE email=?\").run('" + adminEmail + "'); if(!r.changes) process.exit(1); db.close();");
    startServer(); await ready();

    const adminLogin = await request('POST', '/api/auth/login', { email: adminEmail, password: adminPassword });
    assert.equal(adminLogin.status, 200, 'admin fixture login');
    const adminCookie = adminLogin.cookie;
    const adminId = adminLogin.data.user.id;

    const studentSignup = await request('POST', '/api/auth/signup', { email: studentEmail, password: studentPassword, confirm_password: studentPassword });
    assert.equal(studentSignup.status, 200, 'student fixture signup');
    const studentCookie1 = studentSignup.cookie;
    const studentLogin2 = await request('POST', '/api/auth/login', { email: studentEmail, password: studentPassword });
    assert.equal(studentLogin2.status, 200, 'second student session');
    const studentCookie2 = studentLogin2.cookie;
    const studentId = studentSignup.data.user.id;

    let target = await request('POST', '/api/admin/users/' + adminId + '/delete', { confirm_email: adminEmail }, adminCookie);
    assert.equal(target.status, 403, 'admin accounts cannot be disabled');

    target = await request('POST', '/api/admin/users/' + studentId + '/delete', { confirm_email: 'wrong@example.test' }, adminCookie);
    assert.equal(target.status, 400, 'incorrect confirmation email rejected');

    target = await request('POST', '/api/admin/users/' + studentId + '/delete', { confirm_email: studentEmail }, studentCookie1);
    assert.equal(target.status, 403, 'non-admin cannot disable a student');

    const targetSignup = await request('POST', '/api/auth/signup', { email: unprotectedStudentEmail, password: studentPassword, confirm_password: studentPassword });
    assert.equal(targetSignup.status, 200, 'target student fixture signup');
    target = await request('POST', '/api/admin/users/' + targetSignup.data.user.id + '/delete', { confirm_email: unprotectedStudentEmail }, adminCookie);
    assert.equal(target.status, 200, 'the specified student account can be disabled by an admin');
    assert.equal(target.data.disabled, true, 'specified student account is soft-disabled');
    assert.ok(target.data.backup, 'verified backup is created before disabling the specified account');
    assert.equal((await request('POST', '/api/auth/login', { email: unprotectedStudentEmail, password: studentPassword })).status, 403, 'disabled specified account cannot log in');

    // Simulate existing learning history; all rows must survive deactivation.
    sql("const db=require('./db'); const id=" + studentId + "; const t=Date.now(); db.prepare('INSERT INTO answers(user_id,exam_id,question_id,subject,topic,choice,correct,mode,created_at) VALUES(?,?,?,?,?,?,?,?,?)').run(id,'SSC_CHSL',999,'Quantitative Aptitude','Percentage',1,0,'practice',t); db.prepare('INSERT INTO topic_stats(user_id,exam_id,subject,topic,attempted,correct,last_at) VALUES(?,?,?,?,?,?,?)').run(id,'SSC_CHSL','Quantitative Aptitude','Percentage',1,0,t); db.close();");
    const historyBefore = (() => {
      const r = spawnSync(process.execPath, ['-e', "const db=require('./db'); console.log(db.prepare('SELECT COUNT(*) n FROM answers WHERE user_id=" + studentId + "').get().n); db.close();"], { cwd: root, env, encoding: 'utf8' });
      if (r.status !== 0) throw new Error(r.stderr); return Number(r.stdout.trim());
    })();

    // A failed snapshot must leave the account and sessions untouched.
    // Earlier successful backup checks create this directory, so replace it with a file.
    fs.rmSync(path.join(dataDir, 'backups'), { recursive: true, force: true });
    fs.writeFileSync(path.join(dataDir, 'backups'), 'not a directory');
    target = await request('POST', '/api/admin/users/' + studentId + '/delete', { confirm_email: studentEmail }, adminCookie);
    assert.equal(target.status, 500, 'backup failure aborts deactivation');
    fs.rmSync(path.join(dataDir, 'backups'), { force: true });
    const stillActive = await request('POST', '/api/auth/login', { email: studentEmail, password: studentPassword });
    assert.equal(stillActive.status, 200, 'account remains active after backup failure');

    target = await request('POST', '/api/admin/users/' + studentId + '/delete', { confirm_email: studentEmail }, adminCookie);
    assert.equal(target.status, 200, 'valid admin deactivation succeeds');
    assert.equal(target.data.disabled, true, 'success response confirms disabled state');
    assert.ok(target.data.backup, 'verified backup filename returned');

    const userState = spawnSync(process.execPath, ['-e', "const db=require('./db'); const u=db.prepare('SELECT role FROM users WHERE id=" + studentId + "').get(); const s=db.prepare('SELECT COUNT(*) n FROM sessions WHERE user_id=" + studentId + "').get().n; const a=db.prepare('SELECT COUNT(*) n FROM answers WHERE user_id=" + studentId + "').get().n; const t=db.prepare('SELECT COUNT(*) n FROM topic_stats WHERE user_id=" + studentId + "').get().n; console.log(JSON.stringify({role:u.role,sessions:s,answers:a,topics:t})); db.close();"], { cwd: root, env, encoding: 'utf8' });
    assert.equal(userState.status, 0, userState.stderr);
    const state = JSON.parse(userState.stdout.trim());
    assert.equal(state.role, 'disabled', 'account is soft-disabled');
    assert.equal(state.sessions, 0, 'all active sessions are revoked');
    assert.equal(state.answers, historyBefore, 'answer history is preserved');
    assert.equal(state.topics, 1, 'topic progress is preserved');

    assert.equal((await request('GET', '/api/me', undefined, studentCookie1)).data.user, null, 'old session one no longer works');
    assert.equal((await request('GET', '/api/me', undefined, studentCookie2)).data.user, null, 'old session two no longer works');
    assert.equal((await request('POST', '/api/auth/login', { email: studentEmail, password: studentPassword })).status, 403, 'disabled account cannot log in');
    console.log('PASS admin account deactivation security and data-retention tests');
  } catch (error) {
    console.error('FAIL admin account deactivation tests:', error);
    process.exitCode = 1;
  } finally {
    await stopServer();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
})();
