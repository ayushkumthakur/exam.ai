const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const { EXAMS } = require('./data/catalog');
const SEED = require('./data/seed_questions');
const CA_SEED = require('./data/current_affairs');
const CSAT_SEED = require('./data/csat_questions');

const dir = process.env.DATA_DIR || path.join(__dirname, 'storage');
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const dbPath = path.join(dir, 'app.db');

// A persistent volume can retain restrictive permissions across deployments. Normalize
// the existing SQLite files for the current non-root app user before opening the DB.
// Keep owner-only permissions because the database contains private student records.
try { fs.chmodSync(dir, 0o700); }
catch (error) { console.error('[db] Could not normalize DATA_DIR permissions:', error.message); }
for (const suffix of ['', '-wal', '-shm', '-journal']) {
  const filePath = dbPath + suffix;
  if (!fs.existsSync(filePath)) continue;
  try { fs.chmodSync(filePath, 0o600); }
  catch (error) { console.error('[db] Could not normalize SQLite file permissions for ' + path.basename(filePath) + ':', error.message); }
}
const db = new DatabaseSync(dbPath);
try { fs.chmodSync(dbPath, 0o600); }
catch (error) { console.error('[db] Could not set app.db permissions:', error.message); }
// Without a busy_timeout, any other process briefly holding a write lock (the
// db-backup snapshot job, or the outgoing container during a Railway deploy
// overlapping with the incoming one) makes SQLite throw "database is locked"
// immediately instead of waiting — which crashed the whole server on boot
// during migrations on 2026-12-01 and 2026-12-02. Wait up to 8s instead.
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 8000;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT, password_hash TEXT, role TEXT NOT NULL DEFAULT 'student',
  exam_id TEXT, level TEXT, target_date TEXT, daily_minutes INTEGER, stage TEXT,
  onboarded INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS otps (
  email TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0, sent_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL
);
-- Keep only parsed device categories for successful sign-ins; do not store raw user-agent strings or IP addresses.
CREATE TABLE IF NOT EXISTS device_logins (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_type TEXT NOT NULL, browser TEXT NOT NULL, os TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS device_logins_user_time ON device_logins(user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS exams (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, pattern TEXT NOT NULL,
  syllabus TEXT, verified INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1
);
-- source_type: VERIFIED_PYQ | REVIEWED_PRACTICE | AI_GENERATED | PYQ_PATTERN | ADMIN_PRACTICE
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY, exam_id TEXT, subject TEXT NOT NULL, topic TEXT NOT NULL, difficulty TEXT NOT NULL,
  text TEXT NOT NULL, options TEXT NOT NULL, answer INTEGER NOT NULL, explanation TEXT NOT NULL,
  concept TEXT, tip TEXT, source_type TEXT NOT NULL,
  pyq_year INTEGER, pyq_paper TEXT, pyq_shift TEXT, source_ref TEXT,
  answer_source_ref TEXT, verification_notes TEXT, verified_by TEXT, verified_at INTEGER,
  owner_user_id INTEGER, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS q_idx ON questions(subject, topic, source_type);
CREATE INDEX IF NOT EXISTS q_exam ON questions(exam_id, source_type);
CREATE TABLE IF NOT EXISTS answers (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, exam_id TEXT NOT NULL, question_id INTEGER NOT NULL,
  subject TEXT NOT NULL, topic TEXT NOT NULL, choice INTEGER, correct INTEGER NOT NULL,
  time_ms INTEGER, mode TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS a_user ON answers(user_id, exam_id, created_at);
-- Practice feeds repeatedly check whether a student has answered a question and fetch the latest attempt.
CREATE INDEX IF NOT EXISTS a_user_exam_question_id ON answers(user_id, exam_id, question_id, id);
CREATE TABLE IF NOT EXISTS mistakes (
  user_id INTEGER NOT NULL, question_id INTEGER NOT NULL, exam_id TEXT NOT NULL,
  last_choice INTEGER, wrong_count INTEGER NOT NULL DEFAULT 1, weakness REAL NOT NULL DEFAULT 1,
  resolved INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, question_id)
);
-- Accelerate the unresolved Mistake Book and revision-queue queries on existing databases.
CREATE INDEX IF NOT EXISTS m_user_exam_resolved ON mistakes(user_id, exam_id, resolved, weakness DESC, updated_at DESC);
CREATE TABLE IF NOT EXISTS topic_stats (
  user_id INTEGER NOT NULL, exam_id TEXT NOT NULL, subject TEXT NOT NULL, topic TEXT NOT NULL,
  attempted INTEGER NOT NULL DEFAULT 0, correct INTEGER NOT NULL DEFAULT 0, wrong_streak INTEGER NOT NULL DEFAULT 0,
  rev_stage INTEGER NOT NULL DEFAULT 0, next_rev_at INTEGER, last_rev_at INTEGER, last_at INTEGER,
  PRIMARY KEY (user_id, exam_id, subject, topic)
);
CREATE TABLE IF NOT EXISTS tests (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, exam_id TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL,
  question_ids TEXT NOT NULL, minutes INTEGER NOT NULL, marking TEXT NOT NULL, blueprint TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active', answers TEXT NOT NULL DEFAULT '{}', marked TEXT NOT NULL DEFAULT '[]',
  times TEXT NOT NULL DEFAULT '{}', current_idx INTEGER NOT NULL DEFAULT 0, remaining_sec INTEGER NOT NULL,
  result TEXT, started_at INTEGER NOT NULL, submitted_at INTEGER, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS t_user ON tests(user_id, status);
CREATE TABLE IF NOT EXISTS bookmarks (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, kind TEXT NOT NULL, ref_id TEXT, title TEXT, body TEXT, created_at INTEGER NOT NULL,
  UNIQUE(user_id, kind, ref_id)
);
CREATE TABLE IF NOT EXISTS current_affairs (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, summary TEXT NOT NULL, category TEXT NOT NULL,
  exams TEXT NOT NULL DEFAULT 'ALL', event_date TEXT, source TEXT, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_conversations (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, exam_id TEXT, role TEXT NOT NULL, content TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ai_feedback (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, conversation_id INTEGER, kind TEXT NOT NULL, note TEXT,
  status TEXT NOT NULL DEFAULT 'open', created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS question_reports (
  id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  exam_id TEXT NOT NULL, question_id INTEGER NOT NULL, question_text TEXT NOT NULL,
  reason TEXT NOT NULL, request_key TEXT UNIQUE, status TEXT NOT NULL DEFAULT 'open',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS question_reports_status_time ON question_reports(status, created_at DESC);
CREATE TABLE IF NOT EXISTS plan_done (
  user_id INTEGER NOT NULL, day TEXT NOT NULL, task_key TEXT NOT NULL, PRIMARY KEY(user_id, day, task_key)
);
CREATE TABLE IF NOT EXISTS app_state (
  key TEXT PRIMARY KEY, value TEXT NOT NULL
);
`);

// Backward-compatible PYQ provenance migration for existing Railway databases.
let questionColumns = db.prepare('PRAGMA table_info(questions)').all();
for (const [name, type] of [
  ['answer_source_ref', 'TEXT'],
  ['verification_notes', 'TEXT'],
  ['verified_by', 'TEXT'],
  ['verified_at', 'INTEGER']
]) {
  if (!questionColumns.some(c => c.name === name)) {
    db.exec('ALTER TABLE questions ADD COLUMN ' + name + ' ' + type);
    questionColumns = db.prepare('PRAGMA table_info(questions)').all();
  }
}

// Backward-compatible user schema migrations for existing Railway databases.
let userColumns = db.prepare('PRAGMA table_info(users)').all();
if (!userColumns.some(c => c.name === 'password_hash')) db.exec('ALTER TABLE users ADD COLUMN password_hash TEXT');
userColumns = db.prepare('PRAGMA table_info(users)').all();
if (!userColumns.some(c => c.name === 'selected_subjects')) db.exec("ALTER TABLE users ADD COLUMN selected_subjects TEXT NOT NULL DEFAULT '[]'");
userColumns = db.prepare('PRAGMA table_info(users)').all();
if (!userColumns.some(c => c.name === 'last_login')) db.exec('ALTER TABLE users ADD COLUMN last_login INTEGER');
userColumns = db.prepare('PRAGMA table_info(users)').all();
if (!userColumns.some(c => c.name === 'last_active_at')) db.exec('ALTER TABLE users ADD COLUMN last_active_at INTEGER');
let testColumns = db.prepare('PRAGMA table_info(tests)').all();
if (!testColumns.some(c => c.name === 'blueprint')) db.exec("ALTER TABLE tests ADD COLUMN blueprint TEXT NOT NULL DEFAULT '{}'");

 
// Retire school-level exams (CBSE IX-XII and any admin-created School category exams).
// Keep historical answers, submitted tests, topic statistics and conversations intact.
// Remove only their linked question-bank rows and return affected learners to exam selection.
{
  const schoolIds = db.prepare("SELECT id FROM exams WHERE category LIKE 'School%' OR id GLOB 'CBSE_*'").all().map(row => row.id);
  if (schoolIds.length) {
    const marks = schoolIds.map(() => '?').join(',');
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('UPDATE exams SET active=0 WHERE id IN (' + marks + ')').run(...schoolIds);
      db.prepare("UPDATE users SET exam_id=NULL, level=NULL, target_date=NULL, daily_minutes=NULL, stage=NULL, onboarded=0, selected_subjects='[]' WHERE exam_id IN (" + marks + ')').run(...schoolIds);
      db.prepare('DELETE FROM questions WHERE exam_id IN (' + marks + ')').run(...schoolIds);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}

// ---- Seed ----
const now = () => Date.now();

for (const x of CA_SEED) {
  const exists = db.prepare('SELECT id FROM current_affairs WHERE title=? AND event_date=?').get(x.title, x.event_date);
  if (!exists) {
    db.prepare('INSERT INTO current_affairs (title,summary,category,exams,event_date,source,created_at) VALUES (?,?,?,?,?,?,?)')
      .run(x.title, x.summary, x.category, x.exams || 'ALL', x.event_date || null, x.source || null, now());
  }
}
const examCount = db.prepare('SELECT COUNT(*) c FROM exams').get().c;
if (examCount === 0) {
  const ins = db.prepare('INSERT INTO exams (id,name,category,pattern,verified) VALUES (?,?,?,?,?)');
  for (const e of EXAMS) ins.run(e.id, e.name, e.category, JSON.stringify(e.pattern), 0);
}
// Add newly introduced catalog entries to existing databases without overwriting admin edits.
{
  const ins = db.prepare('INSERT OR IGNORE INTO exams (id,name,category,pattern,verified) VALUES (?,?,?,?,?)');
  for (const e of EXAMS) ins.run(e.id, e.name, e.category, JSON.stringify(e.pattern), 0);
}
// Keep UPSC Prelims Paper I and CSAT Paper II as separate choices within the UPSC category.
{
  const row = db.prepare("SELECT pattern FROM exams WHERE id='UPSC_CSE'").get();
  if (row) {
    const current = JSON.parse(row.pattern || '{}');
    const subjects = (current.sections || []).map(s => s.subject);
    const oldCombinedDefault = current.minutes === 240 &&
      subjects.join('|') === 'History|Geography|Polity|Economics|Environment|General Awareness|Quantitative Aptitude|Reasoning|English';
    const target = EXAMS.find(e => e.id === 'UPSC_CSE');
    if (oldCombinedDefault && target) db.prepare("UPDATE exams SET name=?, category=?, pattern=? WHERE id='UPSC_CSE'")
      .run(target.name, target.category, JSON.stringify(target.pattern));
  }
  // Restore the separate CSAT exam option. Keep its existing questions and test history.
  const csat = EXAMS.find(e => e.id === 'UPSC_CSAT');
  if (csat) db.prepare("UPDATE exams SET name=?, category=?, active=1 WHERE id='UPSC_CSAT'")
    .run(csat.name, csat.category);
}

// Additively refresh the RRB Group D syllabus on persistent databases.
// Preserve admin-added subjects/topics while ensuring newly catalogued CEN 09/2025
// sections and topics are visible to the question selector and question visibility filter.
{
  const target = EXAMS.find(exam => exam.id === 'RRB_GROUP_D');
  const row = db.prepare("SELECT syllabus FROM exams WHERE id='RRB_GROUP_D'").get();
  if (target && row) {
    // Replace only the exact untouched legacy catalog default (25/30/45).
    // Any administrator-customised RRB paper blueprint is left intact.
    const savedPatternRow = db.prepare("SELECT pattern FROM exams WHERE id='RRB_GROUP_D'").get();
    const savedPattern = JSON.parse(savedPatternRow.pattern || '{}');
    const savedSections = (savedPattern.sections || []).map(section =>
      [section.subject, section.questions, section.marks, Math.round(Number(section.negative || 0) * 1000) / 1000]
    );
    const legacyDefault = savedPattern.minutes === 90 &&
      JSON.stringify(savedSections) === JSON.stringify([
        ['Mathematics',25,1,0.333], ['Reasoning',30,1,0.333], ['General Awareness',45,1,0.333]
      ]);
    if (legacyDefault) {
      db.prepare("UPDATE exams SET pattern=? WHERE id='RRB_GROUP_D'").run(JSON.stringify(target.pattern));
    }
    const { syllabusFor } = require('./data/catalog');
    const current = Array.isArray(JSON.parse(row.syllabus || 'null')) ? JSON.parse(row.syllabus) : [];
    const seeded = syllabusFor(target);
    const merged = seeded.map(section => {
      const existing = current.find(item => item.subject === section.subject);
      return existing
        ? { ...existing, topics: [...new Set([...(section.topics || []), ...(existing.topics || [])])] }
        : section;
    });
    for (const extra of current) {
      if (!merged.some(section => section.subject === extra.subject)) merged.push(extra);
    }
    if (JSON.stringify(current) !== JSON.stringify(merged)) {
      db.prepare("UPDATE exams SET syllabus=? WHERE id='RRB_GROUP_D'").run(JSON.stringify(merged));
    }
  }
  // Existing RRB Group D learners may have saved the old three-subject selection.
  // Add the newly separated General Science section without removing their choices.
  const learners = db.prepare("SELECT id, selected_subjects FROM users WHERE exam_id='RRB_GROUP_D'").all();
  const updateLearner = db.prepare("UPDATE users SET selected_subjects=? WHERE id=?");
  for (const learner of learners) {
    let selected = [];
    try { selected = JSON.parse(learner.selected_subjects || '[]'); } catch { selected = []; }
    if (!Array.isArray(selected) || selected.length === 0) continue;
    if (!selected.includes('General Science')) {
      updateLearner.run(JSON.stringify([...selected, 'General Science']), learner.id);
    }
  }
}

// Backfill a missing syllabus for any catalogued exam. INSERT OR IGNORE (above) never
// sets the syllabus column, so until now only RRB_GROUP_D (handled separately above)
// had ever had one written -- every other exam's `syllabus` stayed NULL forever, even
// though data/catalog.js's syllabusFor() can derive a perfectly good one generically
// from each exam's own pattern sections and the shared TOPICS dictionary (this is the
// exact function already trusted for RRB_GROUP_D above). That gap is why the admin
// question-bank-quality audit flagged the vast majority of the question bank as
// "syllabus mismatch": the check has nothing to compare against for an exam with no
// syllabus row at all. Only ever touches exams whose syllabus is still empty, so it
// never overwrites an admin-edited syllabus, and is a no-op once a row has one.
{
  const catalogById = new Map(EXAMS.map(exam => [exam.id, exam]));
  const rows = db.prepare('SELECT id, syllabus FROM exams').all();
  const update = db.prepare('UPDATE exams SET syllabus=? WHERE id=?');
  for (const row of rows) {
    let current; try { current = JSON.parse(row.syllabus || 'null'); } catch { current = null; }
    if (Array.isArray(current) && current.length > 0) continue;
    const exam = catalogById.get(row.id);
    if (!exam) continue;
    const { syllabusFor } = require('./data/catalog');
    const seeded = syllabusFor(exam);
    if (seeded.length > 0) update.run(JSON.stringify(seeded), row.id);
  }
}

// Priority-exam pattern audit migration. Update only untouched catalog defaults; preserve admin-customized patterns.
{
  const catalogById = new Map(EXAMS.map(exam => [exam.id, exam]));
  const sameCorePattern = (left, right) => left && right && left.minutes === right.minutes &&
    JSON.stringify((left.sections || []).map(s => [s.subject, s.questions, s.marks, s.negative, s.paper || null])) ===
    JSON.stringify((right.sections || []).map(s => [s.subject, s.questions, s.marks, s.negative, s.paper || null]));
  const select = db.prepare('SELECT pattern FROM exams WHERE id=?');
  const update = db.prepare('UPDATE exams SET pattern=? WHERE id=?');
  for (const id of ['UPSC_CSE', 'UPSC_CSAT', 'SSC_CGL', 'SSC_CHSL', 'RBI_B']) {
    const seeded = catalogById.get(id);
    const row = select.get(id);
    if (!seeded || !row) continue;
    const current = JSON.parse(row.pattern || '{}');
    if (sameCorePattern(current, seeded.pattern)) {
      // Preserve any admin-authored note while recording the official audit metadata.
      update.run(JSON.stringify({ ...current, note: seeded.pattern.note, audit: seeded.pattern.audit }), id);
    } else if (current.audit && ['verified_baseline', 'verified_baseline_with_runtime_gap', 'partially_verified'].includes(current.audit.status)) {
      // A prior audited default has since been customized: keep all admin edits and flag the review state.
      update.run(JSON.stringify({ ...current, audit: { ...current.audit, status: 'custom_pattern_requires_review', lastCheckedAt: '2026-10-10', reviewReason: 'The saved section counts or timing differ from the audited catalog baseline. Review this custom pattern before presenting it as official.' } }), id);
    }
  }
}

const qCount = db.prepare('SELECT COUNT(*) c FROM questions').get().c;
if (qCount === 0) {
  const ins = db.prepare(`INSERT INTO questions (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,created_at)
    VALUES (NULL,?,?,?,?,?,?,?,?,?, 'ADMIN_PRACTICE', ?)`);
  for (const s of SEED) ins.run(s.subject, s.topic, s.difficulty, s.text, JSON.stringify(s.options), s.answer, s.explanation, s.concept, s.tip, now());
}

/*
 * Idempotent UPSC practice-bank migration.
 * These authored practice questions are not official UPSC PYQs. Seed them into
 * existing persistent Railway databases too; the original seed ran only when
 * the entire questions table was empty.
 */
{
  const upscSubjects = new Set(['History', 'Geography', 'Polity', 'Economics', 'Environment', 'General Awareness']);
  const ins = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'ADMIN_PRACTICE',?
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE exam_id=? AND text=?)`);
  for (const s of SEED) {
    if (!upscSubjects.has(s.subject)) continue;
    // Only add the explicitly curated UPSC set; do not relabel unrelated legacy seed items.
    if (!String(s.concept || '').startsWith('UPSC-style:') && ![
      'Which Harappan site is especially known for its dockyard?',
      'Ashoka’s major rock edicts were primarily issued to communicate his:',
      'The construction of the Qutub Minar was begun by:',
      'The Permanent Settlement of Bengal was introduced in 1793 under:',
      'The Coriolis force is caused by the:',
      'Which river is commonly described as flowing through a rift valley between the Vindhya and Satpura ranges?',
      'The Strait of Malacca connects the Andaman Sea with the:',
      'Fundamental Rights are primarily contained in which Part of the Constitution of India?',
      'A Money Bill can be introduced in the Lok Sabha only on the recommendation of the:',
      'The power of judicial review enables courts to:',
      'Which Article guarantees equality before the law and equal protection of the laws?',
      'Inflation refers to a sustained increase in the:',
      'In India, the Monetary Policy Committee is responsible for decisions relating primarily to the:',
      'A rise in the repo rate, other things remaining equal, is generally intended to:',
      'In a food chain, organisms that make their own food using sunlight are called:',
      'Which gas is the largest contributor to human-caused long-term global warming among these options?',
      'A biodiversity hotspot is identified using high endemism and:',
      'Which institution publishes the World Economic Outlook report?',
      'The Indian Space Research Organisation (ISRO) functions under the:',
      'The Comptroller and Auditor General of India is appointed by the:'
    ].includes(s.text)) continue;
    ins.run('UPSC_CSE', s.subject, s.topic, s.difficulty, s.text, JSON.stringify(s.options),
      s.answer, s.explanation, s.concept, s.tip, now(), 'UPSC_CSE', s.text);
  }
}

/* Idempotently seed CSAT Paper II questions under the separate UPSC_CSAT exam option.
 * Questions are original ADMIN_PRACTICE content, never labelled as official PYQs.
 * Quantitative Aptitude items reuse the existing authored aptitude bank.
 *
 * Also previously insert-only, with the same consequence as every other loader of
 * this shape: a correction to one of these questions in data/seed_questions.js or
 * data/csat_questions.js (an options/answer/explanation fix that leaves the text
 * unchanged) would silently never reach an already-seeded database. Confirmed
 * concretely: data/seed_questions.js's Averages question ("The average of 8
 * numbers is 15...") once had two identical options ('14' appeared twice) and
 * was corrected in commit 1c44dc3, but its CSAT copy -- reusing the same
 * Quantitative Aptitude pool -- had no update step to ever receive that fix.
 * Add the missing sync, matched the same way the insert above always has
 * (exam_id, text), scoped to this exam/source_type so it can't touch anything
 * this loader didn't itself create.
 */
{
  const csatSeed = SEED.filter(s => s.subject === 'Quantitative Aptitude').concat(CSAT_SEED);
  const ins = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'ADMIN_PRACTICE',?
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE exam_id=? AND text=?)`);
  const upd = db.prepare(`UPDATE questions SET subject=?,topic=?,difficulty=?,options=?,answer=?,explanation=?,concept=?,tip=?
    WHERE exam_id='UPSC_CSAT' AND text=? AND source_type='ADMIN_PRACTICE'`);
  for (const s of csatSeed) {
    ins.run('UPSC_CSAT', s.subject, s.topic, s.difficulty, s.text, JSON.stringify(s.options),
      s.answer, s.explanation, s.concept, s.tip, now(), 'UPSC_CSAT', s.text);
    upd.run(s.subject, s.topic, s.difficulty, JSON.stringify(s.options), s.answer, s.explanation, s.concept, s.tip, s.text);
  }
}

/*
 * Idempotent SSC CHSL practice-bank migration.
 * These authored practice questions are not official SSC PYQs (source_type stays
 * ADMIN_PRACTICE). Covers all 4 CHSL subjects across their syllabus topics so that
 * a 20-question subject test can be built without relying on an AI fill call.
 */
{
  const CHSL1 = require('./content/ssc_chsl_batch1.json');
  const CHSL2 = require('./content/ssc_chsl_batch2.json');
  const CHSL3 = require('./content/ssc_chsl_batch3.json');
  const CHSL4 = require('./content/ssc_chsl_batch4.json');
  const ins = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'ADMIN_PRACTICE',?
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE exam_id=? AND text=?)`);
  // These batches sometimes need a content correction after being seeded (e.g. a wrong
  // answer-key or a garbled explanation found during a later quality pass). The text is
  // the only stable key we have for already-seeded rows, so on every boot also sync the
  // editable fields for existing rows to whatever the JSON currently says, instead of only
  // inserting brand-new ones. Scoped to source_type='ADMIN_PRACTICE' so this never touches
  // a verified PYQ or AI-generated row that happens to share the same question text.
  const upd = db.prepare(`UPDATE questions SET subject=?,topic=?,difficulty=?,options=?,answer=?,explanation=?,concept=?,tip=?
    WHERE exam_id=? AND text=? AND source_type='ADMIN_PRACTICE'`);
  for (const batch of [CHSL1, CHSL2, CHSL3, CHSL4]) {
    for (const q of batch.questions) {
      ins.run('SSC_CHSL', q.subject, q.topic, q.difficulty, q.text, JSON.stringify(q.options),
        q.answer, q.explanation, q.concept, q.tip, now(), 'SSC_CHSL', q.text);
      upd.run(q.subject, q.topic, q.difficulty, JSON.stringify(q.options), q.answer, q.explanation, q.concept, q.tip, 'SSC_CHSL', q.text);
    }
  }
}

/*
 * Idempotent SSC CHSL Similar Practice Paper import.
 * These are Similar Practice Papers, not verified official SSC PYQs.
 * Figure-only questions with incomplete text extraction are listed in the manifest and skipped.
 */
{
  const source = require('./content/ssc_chsl_similar_practice_papers_2025.json');
  const insert = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'ADMIN_PRACTICE',?
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE exam_id=? AND text=? AND source_type='ADMIN_PRACTICE')`);
  // Same reasoning as the batch1-4 loader above: a question with this exact text may
  // already have been seeded earlier in this boot sequence (e.g. from ssc_chsl_batch1-4.json,
  // or from an earlier paper in this same file -- a few questions here reuse a generic stem
  // like "Find the odd one out." across different papers), in which case the INSERT above is
  // a no-op for it. Without a matching UPDATE, any later correction made to this file's
  // explanation/topic/answer (such as replacing the "answer key of the supplied PDF"
  // placeholder with a real worked explanation) would never reach an already-seeded production
  // row. This sync keeps every already-seeded row's editable fields in step with the JSON on
  // every boot, scoped to source_type='ADMIN_PRACTICE' so it never touches a verified PYQ or
  // AI-generated row that happens to share the same text. It deliberately skips any question
  // whose explanation here is still the known "not provided in the source" placeholder, so a
  // text-duplicate row that was already seeded with a real explanation from another source
  // (e.g. the batch1-4 loader above) is never overwritten back to the placeholder.
  const PLACEHOLDER_MARKER = 'answer key of the supplied PDF';
  const update = db.prepare(`UPDATE questions SET subject=?,topic=?,difficulty=?,options=?,answer=?,explanation=?,concept=?,tip=?
    WHERE exam_id=? AND text=? AND source_type='ADMIN_PRACTICE'`);
  for (const paper of source.papers) for (const q of paper.questions) {
    insert.run(source.exam_id,q.subject,q.topic,q.difficulty,q.text,JSON.stringify(q.options),q.answer,
      q.explanation,q.concept,q.tip,now(),source.exam_id,q.text);
    if (!q.explanation.includes(PLACEHOLDER_MARKER)) {
      update.run(q.subject,q.topic,q.difficulty,JSON.stringify(q.options),q.answer,q.explanation,q.concept,q.tip,
        source.exam_id,q.text);
    }
  }
}

/*
 * Idempotent exam-wise question-bank expansion.
 * This copies compatible authored practice questions into every catalog exam and
 * subject, with topics constrained to that exam's syllabus. It never labels
 * generated/adapted questions as VERIFIED_PYQ.
 */
{
  const EXPANDED_SEED = require('./data/expanded_question_bank');
  const { buildExamQuestionBank } = require('./data/question_bank');
  const bankRows = buildExamQuestionBank(EXAMS, require('./data/catalog').TOPICS, SEED, EXPANDED_SEED);
  const insert = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,
     pyq_year,pyq_paper,pyq_shift,source_ref,owner_user_id,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'ADMIN_PRACTICE',NULL,NULL,NULL,NULL,NULL,?
    WHERE NOT EXISTS (
      SELECT 1 FROM questions
      WHERE exam_id=? AND subject=? AND topic=? AND text=? AND source_type='ADMIN_PRACTICE'
    )`);
  for (const item of bankRows) {
    insert.run(item.exam_id, item.subject, item.topic, item.difficulty, item.text, JSON.stringify(item.options),
      item.answer, item.explanation, item.concept, item.tip, now(),
      item.exam_id, item.subject, item.topic, item.text);
  }
}


// Refresh the untouched legacy RRB NTPC CBT-1 catalog row to the UG-specific
// CEN 07/2025 verified baseline. Preserve administrator-customised names/patterns.
{
  const target = EXAMS.find(exam => exam.id === 'RRB_NTPC');
  const row = db.prepare("SELECT name,pattern FROM exams WHERE id='RRB_NTPC'").get();
  if (target && row && row.name === 'RRB NTPC (CBT 1)') {
    const saved = JSON.parse(row.pattern || '{}');
    const sections = (saved.sections || []).map(section =>
      [section.subject, section.questions, section.marks, Math.round(Number(section.negative || 0) * 1000) / 1000]
    );
    const untouchedDefault = saved.minutes === 90 && JSON.stringify(sections) === JSON.stringify([
      ['General Awareness',40,1,0.333],
      ['Mathematics',30,1,0.333],
      ['Reasoning',30,1,0.333]
    ]);
    if (untouchedDefault) db.prepare("UPDATE exams SET name=?,category=?,pattern=? WHERE id='RRB_NTPC'")
      .run(target.name,target.category,JSON.stringify(target.pattern));
  }
}

/*
 * Priority exam banks: deterministic, authored practice questions for UPSC CSE,
 * CSAT, SSC CGL Tier-I, RBI Grade B Phase-I and RRB Group D. Idempotent on persistent Railway
 * volumes and deliberately separate from source-verified PYQ records.
 */
{
  const { buildPriorityQuestionBank } = require('./data/priority_question_bank');
  const priorityRows = buildPriorityQuestionBank(EXAMS, require('./data/catalog').TOPICS);
  const insertPriority = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,
     pyq_year,pyq_paper,pyq_shift,source_ref,owner_user_id,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'ADMIN_PRACTICE',NULL,NULL,NULL,NULL,NULL,?
    WHERE NOT EXISTS (
      SELECT 1 FROM questions
      WHERE exam_id=? AND subject=? AND text=? AND source_type='ADMIN_PRACTICE'
    )`);
  for (const item of priorityRows) {
    insertPriority.run(item.exam_id, item.subject, item.topic, item.difficulty, item.text, JSON.stringify(item.options),
      item.answer, item.explanation, item.concept || item.topic, item.tip || 'Check each statement and eliminate unsupported options.',
      now(), item.exam_id, item.subject, item.text);
  }
}


/*
 * RRB NTPC Undergraduate CBT-1 answer-reviewed original practice bank.
 * These are REVIEWED_PRACTICE items, not official previous-year questions.
 * Idempotent on persistent Railway volumes; no student records are modified.
 *
 * This loader used to be insert-only: a later correction to an already-seeded
 * question's options/answer/explanation (an answer-key fix, say) never reached
 * an already-running database, since nothing here ever re-synced an existing
 * row. Add the same ins/upd pair the SSC CHSL batch loader uses, matched the
 * same way the insert above always has (exam_id, subject, text), so every
 * future correction that doesn't also change the question's text now self-heals
 * on every boot. Scoped to source_type='REVIEWED_PRACTICE' so it can never
 * touch a verified PYQ or another bank's row that happens to share the text.
 */
{
  const { QUESTIONS } = require('./data/rrb_ntpc_ug_bank');
  const insertReviewed = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,
     pyq_year,pyq_paper,pyq_shift,source_ref,owner_user_id,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'REVIEWED_PRACTICE',NULL,NULL,NULL,NULL,NULL,?
    WHERE NOT EXISTS (
      SELECT 1 FROM questions
      WHERE exam_id=? AND subject=? AND text=? AND source_type='REVIEWED_PRACTICE'
    )`);
  const updateReviewed = db.prepare(`UPDATE questions SET topic=?,difficulty=?,options=?,answer=?,explanation=?,concept=?,tip=?
    WHERE exam_id=? AND subject=? AND text=? AND source_type='REVIEWED_PRACTICE'`);
  for (const q of QUESTIONS) {
    insertReviewed.run(q.exam_id,q.subject,q.topic,q.difficulty,q.text,JSON.stringify(q.options),
      q.answer,q.explanation,q.concept,q.tip,now(),q.exam_id,q.subject,q.text);
    updateReviewed.run(q.topic,q.difficulty,JSON.stringify(q.options),q.answer,q.explanation,q.concept,q.tip,
      q.exam_id,q.subject,q.text);
  }
}

/*
 * One-time repair: several RRB NTPC reviewed-bank questions were corrected by
 * editing their text directly (e.g. adding a missing <u> underline tag, fixing
 * a typo, or rewording an ambiguous stem) -- the same class of bug fixed for
 * SSC CHSL above. Because the loader just above matches an already-seeded row
 * by its *exact* (subject, text), and was insert-only with no update at all
 * until this same change, every one of these historical text corrections left
 * the original, uncorrected row behind in any database that was already
 * running, while silently inserting a second, corrected duplicate.
 *
 * Repair the confirmed, verified-unique cases below the same way as the CHSL
 * fix: find a row still on an old (subject, text) pair, rewrite every mutable
 * field to the final, current correct values, and remove any duplicate the
 * insert-only loader already created, keeping whichever row already has
 * recorded answer/mistake history. A couple of other historical text changes
 * in this file are deliberately NOT repaired here: their old stem text (e.g.
 * "Choose the odd one out.") was reused verbatim by more than one distinct
 * question at different points in this file's history, so a (subject, text)
 * match could silently overwrite or delete an unrelated, still-valid question
 * sharing that same generic stem. Those are low-severity (cosmetic rewording,
 * not a correctness bug) and are left alone rather than risk that.
 */
{
  const FIXED_RRB_NTPC_PAIRS = [
    {
      oldSubject: 'Reasoning', oldText: 'Which relation best represents Doctors, Women and Mothers?',
      subject: 'Reasoning', topic: 'Venn Diagrams', difficulty: 'medium',
      text: 'Which statement must be true about the sets Women and Mothers?',
      options: ['All mothers are women', 'All women are mothers', 'No mother is a woman', 'All women are doctors'],
      answer: 0, explanation: 'Mother is a subset of Woman: every mother is a woman, but not every woman is a mother.',
      concept: 'Set relationships'
    },
    {
      oldSubject: 'Reasoning', oldText: 'If 7 # 3 = 40 and 6 # 2 = 40, using a # b = a\u00b2 \u2212 b\u00b2 + 24, find 5 # 1.',
      subject: 'Reasoning', topic: 'Mathematical Operations', difficulty: 'medium',
      text: 'An operation # is defined by a # b = a\u00b2 \u2212 b\u00b2 + 24. Find 5 # 1.',
      options: ['40', '44', '48', '52'], answer: 2,
      explanation: 'Using the stated rule: 5\u00b2 \u2212 1\u00b2 + 24 = 25 \u2212 1 + 24 = 48.', concept: 'Defined operation'
    },
    {
      oldSubject: 'Reasoning', oldText: 'If 7 # 3 = 40 and 6 # 2 = 40, where a # b = a\u00b2 \u2212 b\u00b2 + 24, find 5 # 1.',
      subject: 'Reasoning', topic: 'Mathematical Operations', difficulty: 'medium',
      text: 'An operation # is defined by a # b = a\u00b2 \u2212 b\u00b2 + 24. Find 5 # 1.',
      options: ['40', '44', '48', '52'], answer: 2,
      explanation: 'Using the stated rule: 5\u00b2 \u2212 1\u00b2 + 24 = 25 \u2212 1 + 24 = 48.', concept: 'Defined operation'
    },
    {
      oldSubject: 'Reasoning', oldText: 'In a queue, R is 17th from the front and 21st from the back. How many people are between the two ends of the queue excluding R?',
      subject: 'Reasoning', topic: 'Order & Ranking', difficulty: 'hard',
      text: 'In a queue, R is 17th from the front and 21st from the back. How many people are in the queue altogether?',
      options: ['35', '36', '37', '38'], answer: 2,
      explanation: 'Total people = 17 + 21 \u2212 1 = 37. Excluding R leaves 36 other people.', concept: 'Queue count'
    },
    {
      oldSubject: 'Reasoning', oldText: 'In a row of  treinta 30 students, Neha is 9th from the left. What is her position from the right?',
      subject: 'Reasoning', topic: 'Order & Ranking', difficulty: 'medium',
      text: 'In a row of 30 students, Neha is 9th from the left. What is her position from the right?',
      options: ['20th', '21st', '22nd', '23rd'], answer: 2,
      explanation: 'Position from right = 30 \u2212 9 + 1 = 22nd.', concept: 'Ranking'
    },
    {
      oldSubject: 'Reasoning', oldText: '7 : 350 :: 9 : ?',
      subject: 'Reasoning', topic: 'Analogy', difficulty: 'medium',
      text: '7 : 343 :: 9 : ?',
      options: ['729', '7290', '81', '512'], answer: 0,
      explanation: 'The second number is the cube of the first: 7\u00b3=343 and 9\u00b3=729.', concept: 'Number analogy'
    },
    {
      oldSubject: 'General Awareness', oldText: 'The 73rd Constitutional Amendment is principally associated with which institution?',
      subject: 'General Awareness', topic: 'Indian Polity', difficulty: 'hard',
      text: 'The <u>73rd Constitutional Amendment</u> is principally associated with which institution?',
      options: ['Municipalities', 'Panchayati Raj institutions', 'Co-operative societies', 'Fundamental Duties'], answer: 1,
      explanation: 'The 73rd Amendment gave constitutional status to Panchayati Raj institutions and added Part IX.',
      concept: 'Local self-government'
    }
  ];
  const findRrb = db.prepare(`SELECT id FROM questions WHERE exam_id='RRB_NTPC' AND source_type='REVIEWED_PRACTICE' AND subject=? AND text=?`);
  const historyOfRrb = db.prepare(`SELECT
      (SELECT COUNT(*) FROM answers WHERE question_id=?) + (SELECT COUNT(*) FROM mistakes WHERE question_id=?) AS c`);
  const setRow = db.prepare(`UPDATE questions SET subject=?,topic=?,difficulty=?,text=?,options=?,answer=?,explanation=?,concept=? WHERE id=?`);
  const deleteRrbQuestion = db.prepare(`DELETE FROM questions WHERE id=?`);
  for (const p of FIXED_RRB_NTPC_PAIRS) {
    const oldRow = findRrb.get(p.oldSubject, p.oldText);
    const newRow = (p.oldSubject === p.subject && p.oldText === p.text) ? null : findRrb.get(p.subject, p.text);
    const newValues = [p.subject, p.topic, p.difficulty, p.text, JSON.stringify(p.options), p.answer, p.explanation, p.concept];
    if (oldRow && newRow && oldRow.id !== newRow.id) {
      const oldHistory = historyOfRrb.get(oldRow.id, oldRow.id).c;
      const newHistory = historyOfRrb.get(newRow.id, newRow.id).c;
      const [surviveId, removeId] = newHistory >= oldHistory ? [newRow.id, oldRow.id] : [oldRow.id, newRow.id];
      setRow.run(...newValues, surviveId);
      deleteRrbQuestion.run(removeId);
    } else if (oldRow && !newRow) {
      setRow.run(...newValues, oldRow.id);
    }
  }
}

/*
 * SSC CHSL memory-based English subsets.
 * Human-reviewed answers are surfaced as Verified Answers (Memory-Based), never
 * as official SSC PYQs; ambiguous questions are deliberately held out.
 * Idempotent on persistent Railway volumes.
 *
 * The update step used to require exam_id+subject+text+source_ref to match an
 * already-seeded row, while the insert above only ever keyed on exam_id+source_ref.
 * That meant a future correction to one of these questions' text (fixing a typo,
 * clarifying an ambiguous stem the way question 18 of the 03 Dec paper was later
 * reworded, say) would silently stop reaching an already-seeded row: the insert's
 * NOT EXISTS check would still find the row (same source_ref) so no duplicate was
 * created, but the update's extra `text=?` condition would never match it either,
 * so the fix would just never land. Match the update the same way the insert
 * always has -- exam_id+source_type+source_ref -- so every future correction,
 * including a text change, now self-heals on every boot. (Checked concretely: no
 * row has ever actually gone stale this way yet, since the one historical content
 * edit that held out ambiguous questions 6, 9 and 18 of the 03 Dec paper happened
 * before this loader was ever wired up, so those rows were never seeded in the
 * first place -- but the next text correction would have hit exactly this gap.)
 */
{
  const { MEMORY_PAPERS } = require('./data/memory_papers');
  const examNameById = new Map(EXAMS.map(exam => [exam.id, exam.name]));
  const insertMemory = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,
     source_ref,verification_notes,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'REVIEWED_ANSWERS',?,?,?
    WHERE NOT EXISTS (
      SELECT 1 FROM questions
      WHERE exam_id=? AND source_type='REVIEWED_ANSWERS' AND source_ref=?
    )`);
  const updateMemory = db.prepare(`UPDATE questions SET subject=?,topic=?,difficulty=?,text=?,options=?,answer=?,explanation=?,
    concept=?,tip=?,verification_notes=? WHERE exam_id=? AND source_type='REVIEWED_ANSWERS' AND source_ref=?`);
  for (const paper of MEMORY_PAPERS) for (const q of paper.questions) {
    // The prefix used to hardcode "SSC CHSL" for every memory paper regardless of
    // exam_id -- harmless while SSC_CHSL was the only exam seeded this way, but
    // factually wrong once a second exam (UPSC_CSE) started using this same loader:
    // a UPSC question's concept/explanation would literally say "SSC CHSL memory-
    // based answer". Derive the exam's display name from the catalog instead so the
    // label stays correct for every exam that uses this pattern, now and in future.
    const examName = examNameById.get(paper.exam_id) || paper.exam_id;
    const concept = `Exam-realism reviewed: Human-reviewed ${examName} memory-based answer; practice-only, not an official PYQ. ` + q.concept;
    insertMemory.run(paper.exam_id, q.subject, q.topic, q.difficulty, q.text, JSON.stringify(q.options),
      q.answer, q.explanation, concept, q.tip, q.source_ref, q.verification_notes, now(),
      paper.exam_id, q.source_ref);
    updateMemory.run(q.subject, q.topic, q.difficulty, q.text, JSON.stringify(q.options), q.answer, q.explanation,
      concept, q.tip, q.verification_notes, paper.exam_id, q.source_ref);
  }
}

/*
 * Broad catalog expansion: populate remaining exams with syllabus-topic mapped
 * ADMIN_PRACTICE material. This is idempotent and intentionally skips the four
 * priority banks which are seeded by the dedicated priority bank builder.
 */
{
  const { buildCatalogQuestionBank } = require('./data/catalog_question_bank');
  const catalogRows = buildCatalogQuestionBank(
    EXAMS,
    require('./data/catalog').TOPICS,
    SEED,
    require('./data/expanded_question_bank')
  );
  const insertCatalog = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,
     pyq_year,pyq_paper,pyq_shift,source_ref,owner_user_id,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'ADMIN_PRACTICE',NULL,NULL,NULL,NULL,NULL,?
    WHERE NOT EXISTS (
      SELECT 1 FROM questions
      WHERE exam_id=? AND subject=? AND text=? AND source_type='ADMIN_PRACTICE'
    )`);
  for (const item of catalogRows) {
    insertCatalog.run(item.exam_id, item.subject, item.topic, item.difficulty, item.text, JSON.stringify(item.options),
      item.answer, item.explanation, item.concept || item.topic, item.tip || 'Review each statement and the explanation.',
      now(), item.exam_id, item.subject, item.text);
  }
}

/*
 * Idempotent UPSC CSE practice-bank top-up migration.
 * These authored practice questions are not official UPSC PYQs (source_type stays
 * ADMIN_PRACTICE). Tops up Geography, Environment and General Awareness, which had
 * fewer than 20 visible questions, plus a few more History/Economics questions.
 */
{
  const UPSC1 = require('./content/upsc_cse_batch1.json');
  const ins = db.prepare(`INSERT INTO questions
    (exam_id,subject,topic,difficulty,text,options,answer,explanation,concept,tip,source_type,created_at)
    SELECT ?,?,?,?,?,?,?,?,?,?,'ADMIN_PRACTICE',?
    WHERE NOT EXISTS (SELECT 1 FROM questions WHERE exam_id=? AND text=?)`);
  for (const q of UPSC1.questions) {
    ins.run('UPSC_CSE', q.subject, q.topic, q.difficulty, q.text, JSON.stringify(q.options),
      q.answer, q.explanation, q.concept, q.tip, now(), 'UPSC_CSE', q.text);
  }
}

/*
 * One-time cleanup: validateQuestion() in ai.js now rejects a generated question whose
 * explanation is model self-talk/an abandoned, wrong-turn recompute ("Wait, let's
 * recompute.", "Let me check options...") or is unreasonably long - but that check only
 * ever ran at generation time, so AI_GENERATED rows created before this guard existed
 * can still be sitting in the DB and get served to students exactly as broken as they
 * were generated. Sweep existing AI_GENERATED rows and delete any whose explanation
 * fails today's rule; a gap-fill will regenerate a clean replacement next time one is
 * needed. Mirrors the school-exam cleanup above: only the question-bank row is removed,
 * any historical answers/mistakes referencing it are left alone. Idempotent: nothing
 * left to delete on later boots once a row has been removed once.
 */
{
  const selfTalkRe = /\b(?:wait[,!]?\s*(?:let'?s|let me)|let'?s\s+(?:recheck|recompute|choose another|rewrite the question|make it medium)|another question|no, wait|ah,\s*)/i;
  const isBrokenExplanation = explanation => {
    const text = String(explanation || '').trim();
    return text.length < 15 || text.length > 700 || selfTalkRe.test(text);
  };
  const rows = db.prepare(`SELECT id,explanation FROM questions WHERE source_type='AI_GENERATED'`).all();
  const del = db.prepare(`DELETE FROM questions WHERE id=?`);
  for (const row of rows) {
    if (isBrokenExplanation(row.explanation)) del.run(row.id);
  }
}

/*
 * One-time cleanup: a handful of Non-verbal Reasoning practice questions
 * (authored in content/ssc_chsl_batch3.json, content/ssc_chsl_batch4.json and
 * content/ssc_chsl_similar_practice_papers_2025.json) ask students to count
 * triangles in, mirror-image or complete a series from "the given figure" --
 * but this app has no image-rendering support, so no figure is ever actually
 * shown. Some of these have no description at all; the rest substitute a
 * vague prose guess at what the figure might look like, which is not a
 * verifiable basis for a definite numeric/visual answer. Serving them means
 * a student sees an unanswerable question with no way to check the claimed
 * answer themselves -- exactly the "don't mark an unverified answer as
 * verified" problem. Removing them here (rather than editing every source
 * JSON file) mirrors the AI_GENERATED cleanup above: only the question-bank
 * row is removed, any historical answers/mistakes referencing it are left
 * alone. Idempotent: nothing left to delete on later boots once a row has
 * been removed once, and a source file reinserting the same exact text on a
 * later boot (its loader has no way to know this row was deliberately
 * retired) is swept again by this same block before it reaches a student.
 */
{
  const noFigureAvailable = [
    'How many triangles are there in the given figure?',
    "How many triangles are there in the given figure?\n[A cross-shaped figure made of four overlapping triangular arrow-like shapes]",
    "Identify the figure given in the options which when put in place of ? will logically complete the series.\n[A series of boxes with circle, star, and corner-bracket symbols in rotating positions]",
    "Select the correct mirror image of the given figure when the mirror is placed at MN as shown.\n[Figure: word 'HELP' inside a circle, mirror line MN horizontal below]",
    "How many triangles are there in the given figure (a shape resembling a zigzag 'M/W' pattern with internal diagonal lines)?",
    "How many triangles are there in the given figure (a rectangle divided by diagonals and a vertical/horizontal line)?",
  ];
  const del = db.prepare(`DELETE FROM questions WHERE text=? AND source_type='ADMIN_PRACTICE'`);
  for (const text of noFigureAvailable) del.run(text);
}

/*
 * One-time repair: data/priority_question_bank.js's statementQuestions()
 * generator (used for "Consider the following statements: 1. ... 2. ... 3.
 * ... Which of the statements given above are correct?" questions across
 * almost every exam in the catalog -- UPSC, SSC, RRB, banking, teaching,
 * defence, CUET/CLAT and more) used a literal two-character "\n" in its
 * string-building instead of an actual newline, so every one of these rows
 * was seeded with the raw backslash-n sequence sitting in the middle of the
 * question text instead of a line break, e.g. a student would see
 * "Consider the following statements:\n1. The United Nations was founded in
 * 1945...." verbatim with no formatting. Affected roughly 7,800 questions
 * (about a quarter of the whole bank) the first time this was audited.
 * The generator itself is now fixed, so a fresh install never creates this,
 * but an already-seeded row's stored text never gets touched by the
 * insert-only priority-bank loader above, so repair it here in place: swap
 * the literal "\n" back to a real newline character for every row that still
 * has it. Scoped to source_type='ADMIN_PRACTICE' and this generator's exact
 * known template prefix, so it can never touch a verified PYQ, a
 * human-reviewed row, or any question this generator didn't create.
 * Idempotent: once a row's text has a real newline instead of the literal
 * sequence, this UPDATE is a no-op for it on every later boot.
 */
{
  const broken = db.prepare(`SELECT id, text FROM questions
    WHERE source_type='ADMIN_PRACTICE'
      AND text LIKE 'Consider the following statements%'
      AND text LIKE '%' || char(92) || 'n%'`).all();
  const fixText = db.prepare(`UPDATE questions SET text=? WHERE id=?`);
  for (const row of broken) {
    const fixed = row.text.split('\\n').join('\n');
    if (fixed !== row.text) fixText.run(fixed, row.id);
  }
}

/*
 * One-time repair: the 32-question "underlined word/part/segment" fix (plus one
 * unrelated "figure" -> "term" stem correction) landed by editing
 * content/ssc_chsl_batch1-3.json's text field directly. But the CHSL batch loader
 * above matches an already-seeded row by its *exact current* text (the ins/upd pair),
 * so once a question's text changed, neither query matched the original seeded row
 * any more: the INSERT fired (nothing had the new text yet) and created a brand-new
 * row with the corrected text, while the ORIGINAL row -- still missing its <u> tag --
 * was left behind untouched. Both rows then coexisted in the practice pool, and since
 * practice serves unseen questions in ascending id order, the lower-id original
 * (still-broken) row kept surfacing to students. So the content fix never actually
 * reached anyone already running against a live database that was seeded before it
 * shipped -- only a brand-new install ever saw the corrected text. This is exactly
 * why a student could still report no underline after the "fix" was merged.
 *
 * Repair this in place for every row still holding an old pre-fix text: rewrite that
 * row's text to the corrected version (preserving its id and any answer/mistake
 * history already recorded against it), then remove any separate, newly-inserted
 * duplicate row carrying the exact corrected text -- keeping whichever of the two
 * rows already has recorded answers/mistakes (if either does), so no student's
 * history is ever lost. Scoped to exam_id='SSC_CHSL' and source_type='ADMIN_PRACTICE',
 * and matched against this exact, known list of old/new text pairs, so it can never
 * touch anything this specific fix didn't create.
 */
{
  const FIXED_TEXT_PAIRS = [
    [
      "Improve the underlined part: 'He is working in this company since 2015.'",
      "Improve the underlined part: 'He <u>is working</u> in this company since 2015.'"
    ],
    [
      "Improve the underlined part: 'He has gone to market to buy some vegetables.'",
      "Improve the underlined part: 'He <u>has gone to market</u> to buy some vegetables.'"
    ],
    [
      "Select the most appropriate option that can substitute the underlined segment in the following sentence.\nAlthough he was exhausted from working all day, John continues to study for his upcoming exam.",
      "Select the most appropriate option that can substitute the underlined segment in the following sentence.\nAlthough he was exhausted from working all day, John <u>continues to study for his upcoming exam</u>."
    ],
    [
      "Select the most appropriate ANTONYM of the underlined word in the given sentence.\nOne needs to be free of prejudices while dealing with judicial cases.",
      "Select the most appropriate ANTONYM of the underlined word in the given sentence.\nOne needs to be free of <u>prejudices</u> while dealing with judicial cases."
    ],
    [
      "Select the most appropriate synonym of the underlined word.\nAccess to safe water, sanitation and hygiene is a human right—fundamental to everyone's health, dignity and prosperity.",
      "Select the most appropriate synonym of the underlined word.\nAccess to safe water, sanitation and hygiene is a human right—fundamental to everyone's health, <u>dignity</u> and prosperity."
    ],
    [
      "Select the most appropriate option that can substitute the underlined words in the following sentence.\nMy parents had not call me yesterday.",
      "Select the most appropriate option that can substitute the underlined words in the following sentence.\nMy parents <u>had not call</u> me yesterday."
    ],
    [
      "Select the most appropriate option that can substitute the underlined word in the given sentence.\nOne cannot exactly predict the way she behaves in public gatherings.",
      "Select the most appropriate option that can substitute the underlined word in the given sentence.\nOne cannot exactly <u>predict</u> the way she behaves in public gatherings."
    ],
    [
      "Select the most appropriate idiom for the underlined segment in the following sentence.\nWe should protect ourselves from jealous people.",
      "Select the most appropriate idiom for the underlined segment in the following sentence.\nWe should protect ourselves from <u>jealous</u> people."
    ],
    [
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nThe most important fruit in Kinnaur is apricot. It is possible to get it at everyplace in huge amount.",
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nThe most important fruit in Kinnaur is apricot. It is <u>possible to get it at everyplace in huge amount</u>."
    ],
    [
      "Select the most appropriate ANTONYM of the underlined word in the given sentence.\nIt is a misconception that the more you learn, the more likely you are to succeed.",
      "Select the most appropriate ANTONYM of the underlined word in the given sentence.\nIt is a <u>misconception</u> that the more you learn, the more likely you are to succeed."
    ],
    [
      "Select the most appropriate synonym of the underlined word.\nAll the employees feel that continuing working there is perilous to their careers.",
      "Select the most appropriate synonym of the underlined word.\nAll the employees feel that continuing working there is <u>perilous</u> to their careers."
    ],
    [
      "Select the most appropriate ANTONYM of the underlined word in the following sentence.\nThe doctor assured the patient that the tumour was benign and could be easily removed",
      "Select the most appropriate ANTONYM of the underlined word in the following sentence.\nThe doctor assured the patient that the tumour was <u>benign</u> and could be easily removed"
    ],
    [
      "Select the most appropriate option that can substitute the underlined segment in the following sentence.\nCan you please make sure that all the guest are gathered on the stage before the performance begins?",
      "Select the most appropriate option that can substitute the underlined segment in the following sentence.\nCan you please make sure that all the <u>guest are gathered on</u> the stage before the performance begins?"
    ],
    [
      "Select the most appropriate option that can be used as a one-word substitute for the underlined segment in the following sentence.\nThe king's coronation ceremony was a grand affair, with all the nobles and dignitaries dressed in their finest insignia of royalty.",
      "Select the most appropriate option that can be used as a one-word substitute for the underlined segment in the following sentence.\nThe king's coronation ceremony was a grand affair, with all the nobles and dignitaries dressed in their finest <u>insignia of royalty</u>."
    ],
    [
      "Select the most appropriate synonym of the underlined word.\nShe was completely baffled by his strange behaviour.",
      "Select the most appropriate synonym of the underlined word.\nShe was completely <u>baffled</u> by his strange behaviour."
    ],
    [
      "Select the most appropriate synonym of the underlined word.\nThe decision of the committee may mitigate the growth of the organisation.",
      "Select the most appropriate synonym of the underlined word.\nThe decision of the committee may <u>mitigate</u> the growth of the organisation."
    ],
    [
      "Identify the correct spelling of the underlined word.\nThose friends meet occassionaly.",
      "Identify the correct spelling of the underlined word.\nThose friends meet <u>occassionaly</u>."
    ],
    [
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nShe makes sure that all the newly realised books are available in her personal library.",
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nShe makes sure that all <u>the newly realised books</u> are available in her personal library."
    ],
    [
      "Select the most appropriate synonym of the underlined word in the given sentence.\nThe children did not like the abominable table manners of old aunt.",
      "Select the most appropriate synonym of the underlined word in the given sentence.\nThe children did not like the <u>abominable</u> table manners of old aunt."
    ],
    [
      "Select the most appropriate ANTONYM to replace the underlined word in the following sentence.\nDarwin drew our attention to the gradual accumulation of unfavourable traits and its direct relationship with the survival of those presumed lucky species, which then serve as breeding grounds for more desirable traits.",
      "Select the most appropriate ANTONYM to replace the underlined word in the following sentence.\nDarwin drew our attention to the gradual accumulation of <u>unfavourable</u> traits and its direct relationship with the survival of those presumed lucky species, which then serve as breeding grounds for more desirable traits."
    ],
    [
      "Select the appropriate ANTONYM of the underlined word to fill in the blank.\nOur administration uses _____ techniques to get their work done. They do not rely on overt tactics.",
      "Select the appropriate ANTONYM of the underlined word to fill in the blank.\nOur administration uses _____ techniques to get their work done. They do not rely on <u>overt</u> tactics."
    ],
    [
      "Select the most appropriate option that can substitute the underlined segment in the given sentence. If there is no need to substitute it, select 'No substitution required'.\nIf I was you, I would not have appeared for the entrance exam.",
      "Select the most appropriate option that can substitute the underlined segment in the given sentence. If there is no need to substitute it, select 'No substitution required'.\nIf I <u>was</u> you, I would not have appeared for the entrance exam."
    ],
    [
      "Select the most appropriate ANTONYM of the underlined word in the following sentence.\nConducting in-depth research and analysis of a startup as part of creating an investment memo is an important step for potential investors to evaluate the viability and potential of the startup.",
      "Select the most appropriate ANTONYM of the underlined word in the following sentence.\nConducting in-depth research and analysis of a startup as part of creating an investment memo is an important step for potential investors to evaluate the <u>viability</u> and potential of the startup."
    ],
    [
      "Select the most appropriate ANTONYM of the underlined word.\nMy friend believes in supernatural elements in the universe.",
      "Select the most appropriate ANTONYM of the underlined word.\nMy friend believes in <u>supernatural</u> elements in the universe."
    ],
    [
      "Select the most appropriate idiom for the underlined segment in the sentence given below.\nRicha was provoking her neighbours against her maid Shanta who spoke against her but none of them responded.",
      "Select the most appropriate idiom for the underlined segment in the sentence given below.\nRicha was <u>provoking</u> her neighbours against her maid Shanta who spoke against her but none of them responded."
    ],
    [
      "Select the most appropriate synonym of the underlined word in the given sentence.\nThe chubby player was clearly told to bring his corpulent body into a good shape.",
      "Select the most appropriate synonym of the underlined word in the given sentence.\nThe chubby player was clearly told to bring his <u>corpulent</u> body into a good shape."
    ],
    [
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nTourists from all around the world visit Agra to see the Taj mahal.",
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nTourists from <u>all around the world</u> visit Agra to see the Taj mahal."
    ],
    [
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nThe old castle, with its towering walls, creaky gates, and secret passages, was the perfect example of a medieval fortress.",
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nThe old castle, with its towering walls, creaky gates, and secret passages, was the <u>perfect example</u> of a medieval fortress."
    ],
    [
      "Select the most appropriate option that can substitute the underlined words in the given sentence.\nShe was not allowed for going outside by her mother.",
      "Select the most appropriate option that can substitute the underlined words in the given sentence.\nShe was <u>not allowed for going</u> outside by her mother."
    ],
    [
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nHer determination impressed all of the other colleagues and inspires them to continue pursuing their dreams.",
      "Select the most appropriate option that can substitute the underlined segment in the given sentence.\nHer determination impressed all of the other colleagues and <u>inspires them to continue pursuing their</u> dreams."
    ],
    [
      "Select the most appropriate ANTONYM of the underlined word in the following sentence.\nThe singer's performance captivated the audience and left them mesmerised.",
      "Select the most appropriate ANTONYM of the underlined word in the following sentence.\nThe singer's performance <u>captivated</u> the audience and left them mesmerised."
    ],
    [
      "Select the option with the correct spellings to replace the underlined words in the given sentence.\nHis charesmatic attitude is admirble.",
      "Select the option with the correct spellings to replace the underlined words in the given sentence.\nHis <u>charesmatic</u> attitude is <u>admirble</u>."
    ],
    [
      "Identify the figure given in the options which when put in place of the question mark (?) will logically complete the series.\nPENCIL, LPENCI, ILPENC, CILPEN, ?",
      "Identify the term given in the options which when put in place of the question mark (?) will logically complete the series.\nPENCIL, LPENCI, ILPENC, CILPEN, ?"
    ]
  ];
  const findByText = db.prepare(`SELECT id FROM questions WHERE exam_id='SSC_CHSL' AND source_type='ADMIN_PRACTICE' AND text=?`);
  const historyOf = db.prepare(`SELECT
      (SELECT COUNT(*) FROM answers WHERE question_id=?) + (SELECT COUNT(*) FROM mistakes WHERE question_id=?) AS c`);
  const setText = db.prepare(`UPDATE questions SET text=? WHERE id=?`);
  const deleteQuestion = db.prepare(`DELETE FROM questions WHERE id=?`);
  for (const [oldText, newText] of FIXED_TEXT_PAIRS) {
    const oldRow = findByText.get(oldText);
    const newRow = oldText === newText ? null : findByText.get(newText);
    if (oldRow && newRow && oldRow.id !== newRow.id) {
      const oldHistory = historyOf.get(oldRow.id, oldRow.id).c;
      const newHistory = historyOf.get(newRow.id, newRow.id).c;
      const [surviveId, removeId] = newHistory >= oldHistory ? [newRow.id, oldRow.id] : [oldRow.id, newRow.id];
      setText.run(newText, surviveId);
      deleteQuestion.run(removeId);
    } else if (oldRow && !newRow) {
      setText.run(newText, oldRow.id);
    }
  }
}

module.exports = db;