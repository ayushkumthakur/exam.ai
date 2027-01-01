// Integration tests for the read-only admin student engagement report.
// Uses a disposable SQLite database; production student data is never accessed.
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-ai-admin-engagement-'));
let port = 34000 + Math.floor(Math.random() * 15000);
let base = 'http://127.0.0.1:' + port;
const adminEmail = 'admin-engagement@example.test';
const password = 'TestPassword@12345';
const env = { ...process.env, NODE_ENV: 'test', PORT: String(port), DATA_DIR: dataDir,
  APP_SECRET: 'isolated-admin-engagement-test-secret', ADMIN_EMAILS: '',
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
  let attempts = 0;
  while (attempts < 6) {
    const until = Date.now() + 20000;
    while (Date.now() < until) {
      if (server.exitCode !== null) {
        if (/EADDRINUSE/.test(output) && attempts < 5) {
          attempts++;
          port = 34000 + Math.floor(Math.random() * 15000);
          base = 'http://127.0.0.1:' + port;
          env.PORT = String(port);
          start();
          break;
        }
        throw new Error('Server exited: ' + output);
      }
      try { if ((await fetch(base + '/api/config')).ok) return; } catch {}
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    if (server.exitCode === null) throw new Error('Server did not become ready: ' + output);
  }
  throw new Error('Could not acquire an unused test port after retries: ' + output);
}
async function request(method, url, body, cookie = '', extraHeaders = {}) {
  const response = await fetch(base + url, { method,
    headers: { origin: base, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), ...extraHeaders },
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
    let r = await request('POST', '/api/auth/signup', { email: adminEmail, password, confirm_password: password });
    assert.equal(r.status, 200, 'admin fixture signup');
    await stop();
    sql("const db=require('./db'); db.prepare(\"UPDATE users SET role='admin' WHERE email=?\").run('" + adminEmail + "'); db.close();");
    start(); await ready();
    const admin = await request('POST', '/api/auth/login', { email: adminEmail, password });
    assert.equal(admin.status, 200, 'admin fixture login');
    const adminCookie = admin.cookie;
    const student = await request('POST', '/api/auth/signup', { email: 'learner-engagement@example.test', password, confirm_password: password });
    assert.equal(student.status, 200, 'student fixture signup');
    const second = await request('POST', '/api/auth/signup', { email: 'inactive-engagement@example.test', password, confirm_password: password });
    assert.equal(second.status, 200, 'inactive student fixture signup');
    const studentId = student.data.user.id, inactiveId = second.data.user.id;
    const deviceLogin = await request('POST', '/api/auth/login', { email: 'learner-engagement@example.test', password }, '', {
      'user-agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36'
    });
    assert.equal(deviceLogin.status, 200, 'student can sign in from a mobile browser');
    const t = Date.now(), day = 86400000;
    sql(`
      const db=require('./db'); const id=${studentId}, old=${inactiveId}, t=${t}, day=86400000;
      db.prepare('UPDATE users SET last_active_at=? WHERE id=?').run(t, id);
      db.prepare('UPDATE users SET exam_id=? WHERE id=?').run('SSC_CHSL', id);
      db.prepare('UPDATE users SET last_active_at=? WHERE id=?').run(t-9*day, old);
      const ins=db.prepare('INSERT INTO answers(user_id,exam_id,question_id,subject,topic,choice,correct,mode,created_at) VALUES(?,?,?,?,?,?,?,?,?)');
      ins.run(id,'SSC_CHSL',9001,'English','Grammar',1,1,'practice',t-1000);
      ins.run(id,'SSC_CHSL',9002,'English','Grammar',0,0,'practice',t-2*day);
      ins.run(id,'UPSC_CSE',9003,'Polity','Parliament',1,1,'practice',t-3*day);
      db.prepare("INSERT INTO tests(user_id,exam_id,kind,title,question_ids,minutes,marking,status,answers,marked,times,current_idx,remaining_sec,started_at,submitted_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .run(id,'SSC_CHSL','mock','Engagement mock','[]',60,'{}','submitted','{}','[]','{}',0,0,t-10000,t-5000,t-5000);
      db.close();
    `);
    const report = await request('GET', '/api/admin/engagement', undefined, adminCookie);
    assert.equal(report.status, 200, 'admin can read engagement report');
    const d = report.data;
    assert.equal(d.students.total, 2, 'enabled student total');
    assert.equal(d.students.activeToday, 1, 'active today uses last activity');
    assert.equal(d.students.inactiveSevenDays, 1, 'inactive seven day count');
    assert.equal(d.students.newSevenDays, 2, 'new accounts in seven days');
    assert.equal(d.practice.answersSevenDays, 3, 'weekly answer count');
    assert.equal(d.practice.accuracySevenDays, 66.7, 'weekly accuracy is computed');
    assert.equal(d.practice.submittedTestsSevenDays, 1, 'submitted mock test count');
    assert.equal(d.topExams[0].examId, 'SSC_CHSL', 'most practised exam ranks first');
    assert.equal(d.examAnalytics[0].examId, 'SSC_CHSL', '30-day exam analytics ranks by answer volume');
    assert.equal(d.examAnalytics[0].students, 1, 'exam analytics counts unique active students');
    assert.equal(d.examAnalytics[0].submittedTests, 1, 'exam analytics counts submitted mocks by exam');
    assert.equal(d.examAnalytics[0].enrolledStudents, 1, 'exam analytics counts enrolled students');
    assert.equal(d.dailyActivity.length, 7, 'seven day activity series');
    const directory = await request('GET', '/api/admin/users', undefined, adminCookie);
    assert.equal(directory.status, 200, 'admin can read the student directory');
    const directoryStudent = directory.data.users.find(row => row.id === studentId);
    assert.equal(directoryStudent.last_device_type, 'Mobile', 'directory shows the most recent device type');
    assert.equal(directoryStudent.last_device_browser, 'Chrome', 'directory shows the browser');
    assert.equal(directoryStudent.last_device_os, 'Android', 'directory shows the operating system');
    const timeline = await request('GET', '/api/admin/users/' + studentId + '/activity', undefined, adminCookie);
    assert.equal(timeline.status, 200, 'admin can read an individual student timeline');
    assert.ok(timeline.data.events.some(event => event.type === 'account_created'), 'timeline includes account creation');
    assert.ok(timeline.data.events.some(event => event.type === 'answer'), 'timeline includes practice answers');
    assert.ok(timeline.data.events.some(event => event.type === 'test_submitted'), 'timeline includes submitted tests');
    const deviceEvent = timeline.data.events.find(event => event.type === 'device_login');
    assert.ok(deviceEvent, 'timeline includes device login history');
    assert.equal(deviceEvent.label, 'Login from Mobile', 'device history identifies mobile login');
    assert.match(deviceEvent.detail, /Chrome.*Android/, 'device history includes browser and OS');
    const deniedTimeline = await request('GET', '/api/admin/users/' + studentId + '/activity', undefined, student.cookie);
    assert.equal(deniedTimeline.status, 403, 'students cannot access another account timeline');
    const missingTimeline = await request('GET', '/api/admin/users/999999/activity', undefined, adminCookie);
    assert.equal(missingTimeline.status, 404, 'unknown student timeline returns not found');
    const denied = await request('GET', '/api/admin/engagement', undefined, student.cookie);
    assert.equal(denied.status, 403, 'students cannot access admin analytics');
    console.log('PASS admin student engagement analytics and access-control tests');
  } catch (error) {
    console.error('FAIL admin engagement tests:', error);
    process.exitCode = 1;
  } finally {
    await stop();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
})();
