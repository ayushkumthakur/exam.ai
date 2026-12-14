// Regression tests for "Practice My Weak Areas" (Weakness-Based Practice).
// Uses an isolated temporary SQLite database and never touches production data.
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-ai-weak-areas-'));
const port = 32000 + Math.floor(Math.random() * 20000);
const base = 'http://127.0.0.1:' + port;
const env = { ...process.env, NODE_ENV: 'test', PORT: String(port), DATA_DIR: dataDir, APP_SECRET: 'isolated-weak-areas-test-secret', ADMIN_EMAILS: '', BOOTSTRAP_ADMIN_EMAIL: '', BOOTSTRAP_ADMIN_PASSWORD: '' };
let server, output = '';
const logPath = path.join(dataDir, 'server.log');
function startServer() { output = ''; const logFd = fs.openSync(logPath, 'a'); server = spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: ['ignore', logFd, logFd] }); fs.closeSync(logFd); }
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

// Inserts `count` distinct ADMIN_PRACTICE questions for the given exam/subject/topic, so the
// weak-area pool has real, exam-fit-eligible questions to draw from.
function insertQuestions(examId, subject, topic, count) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const text = (subject + ' ' + topic + ' fixture question ' + i + '?').replace(/'/g, "''");
    const options = JSON.stringify(['A', 'B', 'C', 'D']).replace(/'/g, "''");
    parts.push(`db.prepare("INSERT INTO questions(exam_id,subject,topic,difficulty,text,options,answer,explanation,source_type,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)").run('${examId}','${subject.replace(/'/g, "''")}','${topic.replace(/'/g, "''")}','medium','${text}','${options}',0,'Because A is correct.','ADMIN_PRACTICE',Date.now());`);
  }
  sql("const db=require('./db'); " + parts.join(' ') + " db.close();");
}

(async () => {
  try {
    startServer(); await ready();

    const email = 'weak-areas-test@example.test', password = 'WeakAreasTest@12345';
    let r = await request('POST', '/api/auth/signup', { email, password, confirm_password: password });
    assert.equal(r.status, 200, 'fixture signup');
    const cookie = r.cookie, userId = r.data.user.id;
    r = await request('POST', '/api/me/onboarding', { name: 'Weak Areas Student', exam_id: 'SSC_CHSL', level: 'Beginner', target_date: tomorrow(), daily_minutes: 60, stage: 'Preparing' }, cookie);
    assert.equal(r.status, 200, 'onboarding completes');

    // --- No practice history at all: must fall back to a baseline set, never error, and never
    // claim a weak topic from zero data. ---
    r = await request('GET', '/api/practice/weak-areas', undefined, cookie);
    assert.equal(r.status, 200, 'weak-areas route responds for a student with no practice history');
    assert.equal(r.data.strategy, 'baseline', 'with no history the route falls back to a baseline set rather than inventing a weak topic');
    assert.deepEqual(r.data.topics, [], 'no topics are labelled weak with zero attempts');
    assert.match(r.data.message, /at least 3 attempts/, 'the fallback explains the minimum-sample-size rule');
    assert.ok(Array.isArray(r.data.questions), 'a questions array is always returned, even on the baseline fallback');

    // --- Incomplete history: a topic attempted only once or twice, even with a terrible score,
    // must NOT be labelled weak (the explicit "do not label a topic weak from too few attempts"
    // requirement). ---
    insertQuestions('SSC_CHSL', 'Quantitative Aptitude', 'Percentage', 3);
    sql("const db=require('./db'); const t=Date.now(); db.prepare('INSERT INTO topic_stats(user_id,exam_id,subject,topic,attempted,correct,last_at) VALUES(?,?,?,?,?,?,?)').run(" + userId + ",'SSC_CHSL','Quantitative Aptitude','Percentage',2,0,t); db.close();");
    r = await request('GET', '/api/practice/weak-areas', undefined, cookie);
    assert.equal(r.data.strategy, 'baseline', '2 attempts (below the minimum of 3) is still not enough to call a topic weak');
    assert.ok(!r.data.topics.some(t => t.topic === 'Percentage'), 'Percentage is not listed as a weak topic with only 2 attempts');

    // --- Weak-topic detection: two topics with >=3 attempts and low accuracy must be detected,
    // ranked worst-first, and used to build the mixed practice set; a strong topic must not
    // appear. ---
    insertQuestions('SSC_CHSL', 'Quantitative Aptitude', 'Percentage', 12); // top up to a real pool
    sql("const db=require('./db'); db.prepare('UPDATE topic_stats SET attempted=10, correct=2 WHERE user_id=? AND exam_id=? AND subject=? AND topic=?').run(" + userId + ",'SSC_CHSL','Quantitative Aptitude','Percentage'); db.close();");
    insertQuestions('SSC_CHSL', 'Reasoning', 'Series', 12);
    sql("const db=require('./db'); const t=Date.now(); db.prepare('INSERT INTO topic_stats(user_id,exam_id,subject,topic,attempted,correct,last_at) VALUES(?,?,?,?,?,?,?)').run(" + userId + ",'SSC_CHSL','Reasoning','Series',10,4,t); db.close();");
    insertQuestions('SSC_CHSL', 'General Awareness', 'Static GK', 12);
    sql("const db=require('./db'); const t=Date.now(); db.prepare('INSERT INTO topic_stats(user_id,exam_id,subject,topic,attempted,correct,last_at) VALUES(?,?,?,?,?,?,?)').run(" + userId + ",'SSC_CHSL','General Awareness','Static GK',10,9,t); db.close();");

    r = await request('GET', '/api/practice/weak-areas', undefined, cookie);
    assert.equal(r.status, 200, 'weak-areas route responds once weak topics exist');
    assert.equal(r.data.strategy, 'weak_areas', 'weak topics are now detected');
    assert.ok(r.data.topics.length >= 2, 'at least the two low-accuracy topics are surfaced');
    assert.ok(r.data.topics.some(t => t.topic === 'Percentage'), 'the 20%-accuracy topic is flagged weak');
    assert.ok(r.data.topics.some(t => t.topic === 'Series'), 'the 40%-accuracy topic is flagged weak');
    assert.ok(!r.data.topics.some(t => t.topic === 'Static GK'), 'the 90%-accuracy (strong) topic is not flagged weak');
    assert.ok(r.data.topics[0].accuracy <= r.data.topics[1].accuracy, 'weak topics are ranked worst-accuracy-first');
    assert.ok(r.data.questions.length > 0, 'a mixed practice set is returned for the weak topics');
    const ids = r.data.questions.map(q => q.id);
    assert.equal(new Set(ids).size, ids.length, 'the mixed set contains no duplicate questions');
    assert.ok(r.data.questions.every(q => ['Percentage', 'Series'].includes(q.topic)), 'every returned question belongs to one of the detected weak topics');
    assert.ok(r.data.questions.every(q => q.answer === undefined), 'weak-area practice questions hide the answer, like ordinary practice questions');

    // --- "Show improvement over time" leans on the existing, unmodified progress analyst and
    // weakness finder (minimum 3 attempts), which this feature reuses rather than duplicates. ---
    r = await request('GET', '/api/progress', undefined, cookie);
    assert.equal(r.status, 200, 'progress (used for "improvement over time") still works');
    assert.ok(r.data.weakness_finder.topics.some(t => t.topic === 'Percentage'), 'the Weakness Finder (shared logic) agrees Percentage is weak');
    assert.equal(r.data.weakness_finder.minimumAttempts, 3, 'the existing minimum-sample-size rule is unchanged');

    // --- Data preservation + existing authentication. ---
    r = await request('GET', '/api/practice/weak-areas');
    assert.equal(r.status, 401, 'weak-areas route still requires authentication');
    const statsAfter = spawnSync(process.execPath, ['-e', "const db=require('./db'); console.log(db.prepare('SELECT attempted,correct FROM topic_stats WHERE user_id=? AND subject=? AND topic=?').get(" + userId + ",'Quantitative Aptitude','Percentage').attempted); db.close();"], { cwd: root, env, encoding: 'utf8' });
    assert.equal(Number(statsAfter.stdout.trim()), 10, 'topic_stats (production performance data) is untouched by reading the weak-areas route');

    console.log('PASS Weakness-Based Practice: baseline fallback, minimum sample size, weak-topic detection/ranking, mixed practice set, data preservation and auth');
  } catch (e) {
    await stopServer();
    try { console.error('--- server log (' + logPath + ') ---\n' + fs.readFileSync(logPath, 'utf8').slice(-4000)); } catch (readErr) { console.error('could not read server log:', readErr.message); }
    throw e;
  } finally {
    await stopServer();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
