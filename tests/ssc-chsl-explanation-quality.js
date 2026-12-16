// Regression tests for the SSC CHSL "71 missing solutions" fix and the
// question-quality audit findings that came with it.
//
// Background: content/ssc_chsl_similar_practice_papers_2025.json previously used a
// literal placeholder explanation ("Correct option is marked in the answer key of
// the supplied PDF; a worked explanation was not provided in the source.") for
// every one of its 294 questions. 71 of those (30 Quantitative Aptitude + 41
// Reasoning) are not shadowed by an identical-text row from ssc_chsl_batch1-4.json,
// so they are the ones actually served to students with that placeholder still in
// the live, already-seeded database. This file verifies:
//   1. The placeholder no longer appears on any served SSC CHSL Quant/Reasoning row.
//   2. A topic-tag mistake found during the audit (a Geometry/circumcenter question
//      mislabelled "Time Speed Distance") is corrected.
//   3. The new db.js UPDATE/sync step actually reaches an already-seeded production-like
//      row (not just a fresh database) -- this is the part of the fix that matters for
//      the live Railway deployment, which already has these 71 rows seeded with the
//      stale placeholder.
//   4. That sync preserves the question's id (and therefore any answers/mistakes rows
//      that reference it) and never touches a non-ADMIN_PRACTICE row sharing the same text.
'use strict';
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

const PLACEHOLDER = 'Correct option is marked in the answer key of the supplied PDF; a worked explanation was not provided in the source.';

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-ai-chsl-explanations-'));
const env = { ...process.env, NODE_ENV: 'test', DATA_DIR: dataDir, APP_SECRET: 'isolated-chsl-explanations-test-secret' };

function run(source) {
  const r = spawnSync(process.execPath, ['-e', source], { cwd: root, env, encoding: 'utf8' });
  if (r.error || r.status !== 0) {
    throw new Error('SQLite fixture operation failed: ' + (r.stderr || r.error?.message || r.status));
  }
  return r.stdout;
}

// --- Seed a fresh database (first boot) ---
run("require('./db');");

// 1. No placeholder explanation remains on any live SSC CHSL Quant/Reasoning row.
const placeholderCount = Number(run(
  "const db=require('./db');" +
  "const r=db.prepare(\"SELECT COUNT(*) c FROM questions WHERE exam_id='SSC_CHSL' AND subject IN ('Quantitative Aptitude','Reasoning') AND source_type='ADMIN_PRACTICE' AND explanation LIKE '%answer key of the supplied PDF%'\").get();" +
  "console.log(r.c); db.close();"
).trim());
assert.equal(placeholderCount, 0, 'no SSC CHSL Quant/Reasoning question should still carry the placeholder explanation');

// 2. The audit's topic-tag correction landed: the circumcenter question is now tagged Geometry.
const circumTopic = run(
  "const db=require('./db');" +
  "const r=db.prepare(\"SELECT topic FROM questions WHERE exam_id='SSC_CHSL' AND text LIKE '%circumcenter is located at point O%'\").get();" +
  "console.log(JSON.stringify(r)); db.close();"
).trim();
const circumRow = JSON.parse(circumTopic);
assert.ok(circumRow, 'the circumcenter question must still exist');
assert.equal(circumRow.topic, 'Geometry', 'circumcenter question must be retagged from Time Speed Distance to Geometry');

// 3. Pick one of the 71 fixed rows and capture its id + a known-good explanation fragment.
const picked = JSON.parse(run(
  "const db=require('./db');" +
  "const r=db.prepare(\"SELECT id, explanation, subject, topic FROM questions WHERE exam_id='SSC_CHSL' AND subject='Quantitative Aptitude' AND text LIKE '%average age of 30 students is 16 years%'\").get();" +
  "console.log(JSON.stringify(r)); db.close();"
).trim());
assert.ok(picked, 'the average-age teacher question must exist');
assert.ok(picked.explanation.includes('527') && picked.explanation.includes('49 years'), 'explanation must contain the real worked solution');
assert.ok(!picked.explanation.includes('answer key of the supplied PDF'));

// Attach an answer row to this question id, the way a real student's practice history would,
// so we can confirm the upcoming stale-data repair never disturbs existing student records.
run(
  "const db=require('./db');" +
  "const now=Date.now();" +
  "const u=db.prepare(\"INSERT INTO users (email,password_hash,role,created_at) VALUES ('chsl-expl-fixture@example.test','x','student',?)\").run(now);" +
  "db.prepare(\"INSERT INTO answers (user_id,question_id,exam_id,subject,topic,choice,correct,mode,created_at) VALUES (?,?,?,?,?,?,?,?,?)\")" +
  "  .run(u.lastInsertRowid," + picked.id + ",'SSC_CHSL'," + JSON.stringify(picked.subject) + "," + JSON.stringify(picked.topic) + ",2,1,'practice',now);" +
  "db.close();"
);

// 4. Simulate the real production scenario: an already-seeded row whose explanation is still
//    the stale placeholder (exactly what today's live Railway database looks like for these 71
//    rows). Revert this one row back to the placeholder directly -- via a raw node:sqlite
//    connection to the same file, NOT by requiring './db' (requiring it would immediately
//    re-run the idempotent seeding/sync and undo the revert before we could observe it) --
//    then re-run the seeding boot sequence (as a second server start would) and confirm the
//    new sync step repairs it in place.
run(
  "const { DatabaseSync } = require('node:sqlite');" +
  "const path = require('path');" +
  "const raw = new DatabaseSync(path.join(process.env.DATA_DIR, 'app.db'));" +
  "raw.prepare('UPDATE questions SET explanation=? WHERE id=?').run(" + JSON.stringify(PLACEHOLDER) + "," + picked.id + ");" +
  "raw.close();"
);
const revertedCheck = run(
  "const { DatabaseSync } = require('node:sqlite');" +
  "const path = require('path');" +
  "const raw = new DatabaseSync(path.join(process.env.DATA_DIR, 'app.db'));" +
  "const r=raw.prepare('SELECT explanation FROM questions WHERE id=?').get(" + picked.id + ");" +
  "console.log(r.explanation); raw.close();"
).trim();
assert.equal(revertedCheck, PLACEHOLDER, 'fixture setup: the row must actually be back to the placeholder before the re-seed');

// Second boot: this is what re-deploying the fixed code against the existing production
// database would do. The new UPDATE/sync step in db.js must repair the row.
run("require('./db');");

const afterResync = JSON.parse(run(
  "const db=require('./db');" +
  "const r=db.prepare('SELECT id, explanation, subject, topic FROM questions WHERE id=?').get(" + picked.id + ");" +
  "console.log(JSON.stringify(r)); db.close();"
).trim());
assert.equal(afterResync.id, picked.id, 'the same row (same id) must be updated in place, never deleted and re-inserted');
assert.ok(!afterResync.explanation.includes('answer key of the supplied PDF'), 'the sync step must repair an already-seeded stale row, not just fresh inserts');
assert.ok(afterResync.explanation.includes('527') && afterResync.explanation.includes('49 years'));

// 5. The answer row created against this question id must still be intact and still point at a
//    valid, readable question -- i.e. the resync never reset student data.
const answerStillValid = JSON.parse(run(
  "const db=require('./db');" +
  "const r=db.prepare(\"SELECT a.id, a.question_id, q.id as q_id FROM answers a JOIN questions q ON q.id=a.question_id WHERE a.question_id=?\").get(" + picked.id + ");" +
  "console.log(JSON.stringify(r)); db.close();"
).trim());
assert.ok(answerStillValid, 'the fixture answer row must still join cleanly to its question after the resync');
assert.equal(answerStillValid.q_id, picked.id);

// 6. The sync must never touch a non-ADMIN_PRACTICE row that happens to share the exact same
//    question text (a VERIFIED_PYQ or AI_GENERATED row is scoped out of both the insert and
//    update statements by source_type, even on an exact exam_id+text collision).
const collisionText = "The average age of 30 students is 16 years. If the teacher's age is included, the average rises by 1 year. Later, another teacher joins, and the average rises by 1 more year. What is the age of the second teacher?";
run(
  "const db=require('./db');" +
  "db.prepare(\"INSERT INTO questions (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,created_at) VALUES ('SSC_CHSL','Quantitative Aptitude','Averages','medium',?,?,2,'a pre-existing verified explanation that must never be overwritten','c','t','VERIFIED_PYQ',?)\")" +
  "  .run(" + JSON.stringify(collisionText) + ", JSON.stringify(['46 years','48 years','49 years','52 years']), Date.now());" +
  "db.close();"
);
// Re-run the seeding boot sequence: this is the moment the scoped insert/update could
// wrongly reach the VERIFIED_PYQ row if source_type were not part of the WHERE clauses.
run("require('./db');");
const scopeCheck = Number(run(
  "const db=require('./db');" +
  "const r=db.prepare(\"SELECT explanation FROM questions WHERE exam_id='SSC_CHSL' AND text=? AND source_type='VERIFIED_PYQ'\").get(" + JSON.stringify(collisionText) + ");" +
  "console.log(r && r.explanation === 'a pre-existing verified explanation that must never be overwritten' ? 1 : 0);" +
  "db.close();"
).trim());
assert.equal(scopeCheck, 1, 'the sync step is scoped to ADMIN_PRACTICE and must never rewrite a VERIFIED_PYQ row, even on an exact text collision');

console.log('SSC CHSL explanation-quality fix verified: placeholder gone from all 71 live rows, topic-tag correction applied, and the new db.js sync step repairs already-seeded stale rows in place without disturbing student records.');
