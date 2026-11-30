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

    // Permanent deletion: require exact Gmail and DELETE phrase, back up first,
    // remove linked personal data, and leave shared exam content untouched.
    const deleteEmail = 'student-hard-delete-test@example.test';
    const deleteSignup = await request('POST', '/api/auth/signup', { email: deleteEmail, password: studentPassword, confirm_password: studentPassword });
    assert.equal(deleteSignup.status, 200, 'hard-delete student fixture signup');
    const deleteCookie = deleteSignup.cookie;
    const deleteId = deleteSignup.data.user.id;
    const ownQuestionId = (() => {
      const r = spawnSync(process.execPath, ['-e', `
        const db=require('./db'); const id=${deleteId}; const t=Date.now();
        const q=db.prepare("INSERT INTO questions (exam_id,subject,topic,difficulty,text,options,answer,explanation,source_type,owner_user_id,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
          .run('SSC_CHSL','English','Grammar','easy','Owned test question?','["A","B","C","D"]',0,'Test explanation','ADMIN_PRACTICE',id,t);
        const qid=Number(q.lastInsertRowid);
        db.prepare('INSERT INTO answers (user_id,exam_id,question_id,subject,topic,choice,correct,mode,created_at) VALUES (?,?,?,?,?,?,?,?,?)').run(id,'SSC_CHSL',qid,'English','Grammar',0,1,'practice',t);
        db.prepare('INSERT INTO mistakes (user_id,question_id,exam_id,last_choice,wrong_count,weakness,resolved,updated_at) VALUES (?,?,?,?,?,?,?,?)').run(id,qid,'SSC_CHSL',1,1,1,0,t);
        db.prepare('INSERT INTO topic_stats (user_id,exam_id,subject,topic,attempted,correct,last_at) VALUES (?,?,?,?,?,?,?)').run(id,'SSC_CHSL','English','Grammar',1,1,t);
        db.prepare("INSERT INTO tests (user_id,exam_id,kind,title,question_ids,minutes,marking,blueprint,status,answers,marked,times,current_idx,remaining_sec,result,started_at,submitted_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
          .run(id,'SSC_CHSL','mock','Test mock','[]',60,'{}','{}','submitted','{}','[]','{}',0,0,'{}',t,t,t);
        db.prepare('INSERT INTO bookmarks (user_id,kind,ref_id,title,body,created_at) VALUES (?,?,?,?,?,?)').run(id,'note','test','Saved note','private',t);
        const convo=db.prepare('INSERT INTO ai_conversations (user_id,exam_id,role,content,created_at) VALUES (?,?,?,?,?)').run(id,'SSC_CHSL','user','private chat',t);
        db.prepare('INSERT INTO ai_feedback (user_id,conversation_id,kind,note,status,created_at) VALUES (?,?,?,?,?,?)').run(id,Number(convo.lastInsertRowid),'report','private feedback','open',t);
        db.prepare('INSERT INTO plan_done (user_id,day,task_key) VALUES (?,?,?)').run(id,'2026-11-30','revision');
        db.prepare('INSERT INTO otps (email,code_hash,expires_at,attempts,sent_at) VALUES (?,?,?,?,?)').run('student-hard-delete-test@example.test','hash',t+60000,0,t);
        console.log(qid); db.close();
      `], { cwd: root, env, encoding: 'utf8' });
      if (r.status !== 0) throw new Error(r.stderr);
      return Number(r.stdout.trim());
    })();

    const otherStudent = await request('POST', '/api/auth/signup', { email: 'other-hard-delete-test@example.test', password: studentPassword, confirm_password: studentPassword });
    assert.equal(otherStudent.status, 200, 'second student fixture signup');
    const otherStudentId = otherStudent.data.user.id;
    sql("const db=require('./db'); db.prepare('INSERT INTO answers (user_id,exam_id,question_id,subject,topic,choice,correct,mode,created_at) VALUES (?,?,?,?,?,?,?,?,?)').run(" + otherStudentId + ",'SSC_CHSL'," + ownQuestionId + ",'English','Grammar',1,0,'practice',Date.now()); db.close();");

    let hardDelete = await request('POST', '/api/admin/users/' + deleteId + '/permanent-delete',
      { confirm_email: deleteEmail, confirm_delete: 'NO' }, adminCookie);
    assert.equal(hardDelete.status, 400, 'permanent delete requires exact DELETE phrase');
    hardDelete = await request('POST', '/api/admin/users/' + deleteId + '/permanent-delete',
      { confirm_email: 'wrong@example.test', confirm_delete: 'DELETE' }, adminCookie);
    assert.equal(hardDelete.status, 400, 'permanent delete requires exact email');
    hardDelete = await request('POST', '/api/admin/users/' + deleteId + '/permanent-delete',
      { confirm_email: deleteEmail, confirm_delete: 'DELETE' }, deleteCookie);
    assert.equal(hardDelete.status, 403, 'non-admin cannot permanently delete accounts');

    // If backup fails, every row must remain unchanged.
    fs.rmSync(path.join(dataDir, 'backups'), { recursive: true, force: true });
    fs.writeFileSync(path.join(dataDir, 'backups'), 'not a directory');
    hardDelete = await request('POST', '/api/admin/users/' + deleteId + '/permanent-delete',
      { confirm_email: deleteEmail, confirm_delete: 'DELETE' }, adminCookie);
    assert.equal(hardDelete.status, 500, 'backup failure aborts permanent deletion');
    fs.rmSync(path.join(dataDir, 'backups'), { force: true });
    const remains = spawnSync(process.execPath, ['-e', "const db=require('./db'); console.log(db.prepare('SELECT COUNT(*) n FROM users WHERE id=" + deleteId + "').get().n); db.close();"], { cwd: root, env, encoding: 'utf8' });
    assert.equal(remains.status, 0, remains.stderr);
    assert.equal(Number(remains.stdout.trim()), 1, 'account remains after backup failure');

    hardDelete = await request('POST', '/api/admin/users/' + deleteId + '/permanent-delete',
      { confirm_email: deleteEmail, confirm_delete: 'DELETE' }, adminCookie);
    assert.equal(hardDelete.status, 200, 'admin can permanently delete confirmed student account');
    assert.equal(hardDelete.data.deleted, true, 'success response confirms permanent deletion');
    assert.ok(hardDelete.data.backup, 'pre-deletion backup is reported');

    const remaining = spawnSync(process.execPath, ['-e', `
      const db=require('./db'); const id=${deleteId}; const email='student-hard-delete-test@example.test';
      const counts = {
        user: db.prepare('SELECT COUNT(*) n FROM users WHERE id=?').get(id).n,
        sessions: db.prepare('SELECT COUNT(*) n FROM sessions WHERE user_id=?').get(id).n,
        answers: db.prepare('SELECT COUNT(*) n FROM answers WHERE user_id=?').get(id).n,
        mistakes: db.prepare('SELECT COUNT(*) n FROM mistakes WHERE user_id=?').get(id).n,
        topics: db.prepare('SELECT COUNT(*) n FROM topic_stats WHERE user_id=?').get(id).n,
        tests: db.prepare('SELECT COUNT(*) n FROM tests WHERE user_id=?').get(id).n,
        bookmarks: db.prepare('SELECT COUNT(*) n FROM bookmarks WHERE user_id=?').get(id).n,
        chats: db.prepare('SELECT COUNT(*) n FROM ai_conversations WHERE user_id=?').get(id).n,
        feedback: db.prepare('SELECT COUNT(*) n FROM ai_feedback WHERE user_id=?').get(id).n,
        plan: db.prepare('SELECT COUNT(*) n FROM plan_done WHERE user_id=?').get(id).n,
        ownedQuestions: db.prepare('SELECT COUNT(*) n FROM questions WHERE owner_user_id=?').get(id).n,
        otp: db.prepare('SELECT COUNT(*) n FROM otps WHERE lower(email)=lower(?)').get(email).n,
        ownedQuestion: db.prepare('SELECT COUNT(*) n FROM questions WHERE id=${ownQuestionId}').get().n,
        ownedQuestionOwner: db.prepare('SELECT owner_user_id FROM questions WHERE id=${ownQuestionId}').get()?.owner_user_id ?? null,
        otherLearnerAnswer: db.prepare("SELECT COUNT(*) n FROM answers WHERE user_id=(SELECT id FROM users WHERE email='other-hard-delete-test@example.test') AND question_id=${ownQuestionId}").get().n
      };
      console.log(JSON.stringify(counts)); db.close();
    `], { cwd: root, env, encoding: 'utf8' });
    assert.equal(remaining.status, 0, remaining.stderr);
    const removed = JSON.parse(remaining.stdout.trim());
    for (const key of ['user','sessions','answers','mistakes','topics','tests','bookmarks','chats','feedback','plan','ownedQuestions','otp']) assert.equal(removed[key], 0, key + ' should be removed');
    assert.equal(removed.ownedQuestion, 1, 'question used by another learner remains available');
    assert.equal(removed.ownedQuestionOwner, null, 'deleted student ownership reference is removed');
    assert.equal(removed.otherLearnerAnswer, 1, 'another learner history remains intact');
    assert.equal((await request('GET', '/api/me', undefined, deleteCookie)).data.user, null, 'deleted account session is no longer valid');
    console.log('PASS admin account deactivation and permanent deletion security tests');
  } catch (error) {
    console.error('FAIL admin account deactivation tests:', error);
    process.exitCode = 1;
  } finally {
    await stopServer();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
})();
