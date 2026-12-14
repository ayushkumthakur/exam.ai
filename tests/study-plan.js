// Regression tests for the Personalised Study Plan feature: daily tasks, weekly targets,
// missed-task carry-over and the Progress dashboard's study-plan-completion percentage.
// Uses an isolated temporary SQLite database and never touches production data.
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-ai-study-plan-'));
const port = 32000 + Math.floor(Math.random() * 20000);
const base = 'http://127.0.0.1:' + port;
const env = { ...process.env, NODE_ENV: 'test', PORT: String(port), DATA_DIR: dataDir, APP_SECRET: 'isolated-study-plan-test-secret', ADMIN_EMAILS: '', BOOTSTRAP_ADMIN_EMAIL: '', BOOTSTRAP_ADMIN_PASSWORD: '' };
let server, output = '';
function startServer() { output = ''; server = spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] }); for (const s of [server.stdout, server.stderr]) s.on('data', b => { output = (output + b.toString()).slice(-5000); }); }
async function stopServer() { if (!server || server.exitCode !== null || server.signalCode !== null) return; server.kill('SIGTERM'); await new Promise(r => { const t = setTimeout(r, 1500); server.once('exit', () => { clearTimeout(t); r(); }); }); }
async function ready() { const until = Date.now() + 20000; while (Date.now() < until) { if (server.exitCode !== null) throw new Error('Server exited: ' + output); try { if ((await fetch(base + '/api/config')).ok) return; } catch {} await new Promise(r => setTimeout(r, 150)); } throw new Error('Server did not become ready: ' + output); }
async function request(method, url, body, cookie = '') {
  // Several fixture calls use blocking spawnSync in between requests, which can leave a
  // pooled keep-alive socket stale by the time it is reused; force a fresh connection per call.
  const response = await fetch(base + url, { method, headers: { origin: base, 'content-type': 'application/json', connection: 'close', ...(cookie ? { cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: response.status, data: await response.json().catch(() => ({})), cookie: (response.headers.get('set-cookie') || '').split(';')[0] };
}
function sql(source) { const r = spawnSync(process.execPath, ['-e', source], { cwd: root, env, encoding: 'utf8' }); if (r.error || r.status !== 0) throw new Error('SQLite fixture operation failed: ' + (r.stderr || r.error?.message || r.status)); }
function tomorrow() { return new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10); }

(async () => {
  try {
    startServer(); await ready();

    const email = 'study-plan-test@example.test', password = 'StudyPlanTest@12345';
    let r = await request('POST', '/api/auth/signup', { email, password, confirm_password: password });
    assert.equal(r.status, 200, 'fixture signup');
    const cookie = r.cookie, userId = r.data.user.id;

    // A student with no exam selected yet cannot reach the plan (onboarding gate), confirming
    // the existing onboarding requirement is untouched by this feature.
    r = await request('GET', '/api/plan', undefined, cookie);
    assert.equal(r.status, 409, 'plan requires onboarding to be complete, as before');

    r = await request('POST', '/api/me/onboarding', { name: 'Study Plan Student', exam_id: 'SSC_CHSL', level: 'Beginner', target_date: tomorrow(), daily_minutes: 60, stage: 'Preparing' }, cookie);
    assert.equal(r.status, 200, 'onboarding completes');

    // --- No practice history yet: the plan must still produce at least a baseline task, and no
    // "missed" tasks should ever be shown for a brand-new account (it has no history to miss). ---
    r = await request('GET', '/api/plan', undefined, cookie);
    assert.equal(r.status, 200, 'plan is reachable once onboarded');
    assert.ok(Array.isArray(r.data.plan.tasks) && r.data.plan.tasks.length >= 1, 'a new student still gets at least one planned task');
    assert.ok(r.data.plan.tasks.every(t => t.done === false), 'no tasks are pre-marked done for a new account');
    assert.deepEqual(r.data.missed, [], 'a brand-new account has no missed tasks from a day before it existed');
    const weekly = r.data.plan.weekly;
    assert.equal(weekly.question_target, Math.round(60 / 2) * 7, 'weekly question target is 7x the daily question target');
    assert.ok(weekly.revision_target >= 1, 'weekly revision target is always at least one topic');
    assert.ok(weekly.mock_target >= 1, 'weekly mock target is always at least one test');

    // --- Marking a task complete persists and is reflected back. ---
    const firstKey = r.data.plan.tasks[0].key;
    r = await request('POST', '/api/plan/done', { key: firstKey, done: true }, cookie);
    assert.equal(r.status, 200, 'marking a task done succeeds');
    r = await request('GET', '/api/plan', undefined, cookie);
    assert.ok(r.data.plan.tasks.find(t => t.key === firstKey).done, 'the marked task is reported done on refetch');
    r = await request('POST', '/api/plan/done', { key: firstKey, done: false }, cookie);
    assert.equal(r.status, 200, 'un-marking a task done succeeds');

    // --- Incomplete history: give the student a couple of attempts in one topic (not enough to
    // register as a tracked topic for the revision queue, since that needs real attempts) and
    // confirm the plan still responds sensibly rather than erroring. ---
    sql("const db=require('./db'); const t=Date.now(); db.prepare('INSERT INTO answers(user_id,exam_id,question_id,subject,topic,choice,correct,mode,created_at) VALUES(?,?,?,?,?,?,?,?,?)').run(" + userId + ",'SSC_CHSL',1,'Quantitative Aptitude','Percentage',1,0,'practice',t); db.prepare('INSERT INTO topic_stats(user_id,exam_id,subject,topic,attempted,correct,last_at) VALUES(?,?,?,?,?,?,?)').run(" + userId + ",'SSC_CHSL','Quantitative Aptitude','Percentage',1,0,t); db.close();");
    r = await request('GET', '/api/plan', undefined, cookie);
    assert.equal(r.status, 200, 'plan still responds for a student with incomplete (too-few-attempts) history');
    assert.ok(Array.isArray(r.data.plan.tasks) && r.data.plan.tasks.length >= 1, 'plan still has tasks for incomplete history');

    // --- Missed tasks: an account that existed yesterday, with no plan_done rows recorded for
    // yesterday, should show yesterday's un-done tasks as missed. Backdating created_at
    // simulates "this account existed yesterday" without altering any other student's data. ---
    sql("const db=require('./db'); db.prepare('UPDATE users SET created_at=? WHERE id=?').run(Date.now() - 3*86400000, " + userId + "); db.close();");
    r = await request('GET', '/api/plan', undefined, cookie);
    assert.equal(r.status, 200, 'plan still responds after backdating the account');
    assert.ok(r.data.missed.length >= 1, 'an account that existed yesterday with nothing marked done shows missed tasks');
    const missedKey = r.data.missed[0].key, missedDay = r.data.missed[0].day;
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(missedDay), 'each missed task reports the day it was due');

    // Marking that same task key done for yesterday's date retroactively clears it from "missed".
    sql("const db=require('./db'); db.prepare('INSERT OR IGNORE INTO plan_done VALUES (?,?,?)').run(" + userId + ",'" + missedDay + "','" + missedKey.replace(/'/g, "''") + "'); db.close();");
    r = await request('GET', '/api/plan', undefined, cookie);
    assert.ok(!r.data.missed.some(t => t.key === missedKey), 'a task marked done for its own day is no longer reported missed');

    // --- Study Plan completion percentage on the Progress dashboard. ---
    r = await request('GET', '/api/progress', undefined, cookie);
    assert.equal(r.status, 200, 'progress is reachable');
    const pc = r.data.plan_completion;
    assert.ok(Array.isArray(pc.days) && pc.days.length === 7, 'plan completion reports a 7-day series');
    assert.ok(pc.days.every(d => d.completion === null || (d.completion >= 0 && d.completion <= 100)), 'each day is either null (account did not exist) or a 0-100 percentage');
    assert.ok(pc.average === null || (pc.average >= 0 && pc.average <= 100), 'the average, if present, is a valid percentage');

    // --- Data preservation + existing authentication: this feature must not disturb other
    // students' rows, and auth must still gate the new/changed routes exactly as before. ---
    const otherEmail = 'study-plan-other@example.test';
    r = await request('POST', '/api/auth/signup', { email: otherEmail, password, confirm_password: password });
    const otherCookie = r.cookie;
    r = await request('GET', '/api/plan', undefined, otherCookie);
    assert.equal(r.status, 409, 'a different, non-onboarded student cannot see this student\'s plan via the same route');
    r = await request('GET', '/api/plan');
    assert.equal(r.status, 401, 'the plan route still requires authentication');
    r = await request('POST', '/api/plan/done', { key: firstKey, done: true });
    assert.equal(r.status, 401, 'marking a task done still requires authentication');
    const answersAfter = spawnSync(process.execPath, ['-e', "const db=require('./db'); console.log(db.prepare('SELECT COUNT(*) n FROM answers WHERE user_id=" + userId + "').get().n); db.close();"], { cwd: root, env, encoding: 'utf8' });
    assert.equal(Number(answersAfter.stdout.trim()), 1, 'the student\'s existing answer history is untouched by any plan/progress call');

    console.log('PASS Personalised Study Plan: daily tasks, weekly targets, missed-task carry-over, completion %, data preservation and auth');
  } catch (e) {
    console.error(output);
    throw e;
  } finally {
    await stopServer();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
