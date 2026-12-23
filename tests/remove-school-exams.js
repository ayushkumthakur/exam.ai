const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-ai-remove-school-'));
const root = path.resolve(__dirname, '..');
const env = { ...process.env, DATA_DIR: dataDir, NODE_ENV: 'test' };
try {
  process.env.DATA_DIR = dataDir;
  const db = require('../db');
  const catalog = require('../data/catalog');
  assert.equal(catalog.EXAMS.some(exam => exam.category.startsWith('School') || exam.id.startsWith('CBSE_')), false,
    'school exams are removed from the seed catalog');

  db.prepare('INSERT INTO exams (id,name,category,pattern,verified,active) VALUES (?,?,?,?,?,1)')
    .run('CBSE_X', 'CBSE Class X', 'School · CBSE · Class 10', JSON.stringify({ minutes: 180, sections: [{ subject: 'Science', questions: 1, marks: 1, negative: 0 }] }), 0);
  const userResult = db.prepare("INSERT INTO users (email,role,exam_id,level,target_date,daily_minutes,stage,onboarded,selected_subjects,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
    .run('legacy-school-learner@example.test', 'student', 'CBSE_X', 'Intermediate', '2027-03-01', 120, 'Preparing', 1, '["Science"]', Date.now());
  const userId = Number(userResult.lastInsertRowid);
  const questionResult = db.prepare("INSERT INTO questions (exam_id,subject,topic,difficulty,text,options,answer,explanation,source_type,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
    .run('CBSE_X', 'Science', 'Life Processes', 'easy', 'Legacy school practice question?', '["A","B","C","D"]', 0, 'Explanation', 'ADMIN_PRACTICE', Date.now());
  const questionId = Number(questionResult.lastInsertRowid);
  const brokenAiQuestionId = Number(db.prepare("INSERT INTO questions (exam_id,subject,topic,difficulty,text,options,answer,explanation,source_type,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
    .run('CBSE_X', 'Science', 'Life Processes', 'easy', 'Legacy generated question?', '["A","B","C","D"]', 0, 'Wait, let me recompute.', 'AI_GENERATED', Date.now()).lastInsertRowid);
  const unreferencedBrokenAiQuestionId = Number(db.prepare("INSERT INTO questions (exam_id,subject,topic,difficulty,text,options,answer,explanation,source_type,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
    .run('CBSE_X', 'Science', 'Life Processes', 'easy', 'Unreferenced generated question?', '["A","B","C","D"]', 0, 'Wait, let me recompute.', 'AI_GENERATED', Date.now()).lastInsertRowid);
  db.prepare('INSERT INTO answers (user_id,exam_id,question_id,subject,topic,choice,correct,mode,created_at) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(userId, 'CBSE_X', questionId, 'Science', 'Life Processes', 0, 1, 'practice', Date.now());
  db.prepare('INSERT INTO answers (user_id,exam_id,question_id,subject,topic,choice,correct,mode,created_at) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(userId, 'CBSE_X', brokenAiQuestionId, 'Science', 'Life Processes', 0, 0, 'practice', Date.now());
  db.prepare('INSERT INTO mistakes (user_id,question_id,exam_id,updated_at) VALUES (?,?,?,?)')
    .run(userId, questionId, 'CBSE_X', Date.now());
  db.prepare('INSERT INTO mistakes (user_id,question_id,exam_id,updated_at) VALUES (?,?,?,?)')
    .run(userId, brokenAiQuestionId, 'CBSE_X', Date.now());
  db.prepare('INSERT INTO bookmarks (user_id,kind,ref_id,title,body,created_at) VALUES (?,?,?,?,?,?)')
    .run(userId, 'question', String(questionId), 'Saved question', 'Question bookmark', Date.now());
  db.prepare('INSERT INTO bookmarks (user_id,kind,ref_id,title,body,created_at) VALUES (?,?,?,?,?,?)')
    .run(userId, 'question', String(brokenAiQuestionId), 'Saved generated question', 'Question bookmark', Date.now());
  db.prepare(`INSERT INTO tests (user_id,exam_id,kind,title,question_ids,minutes,marking,remaining_sec,started_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .run(userId, 'CBSE_X', 'mock', 'Legacy mock', JSON.stringify([questionId, brokenAiQuestionId]), 30, '{}', 1800, Date.now(), Date.now());
  db.close();

  const check = spawnSync(process.execPath, ['-e', `
    const db = require('./db');
    const exam = db.prepare("SELECT active FROM exams WHERE id='CBSE_X'").get();
    const user = db.prepare("SELECT exam_id,onboarded,selected_subjects FROM users WHERE email='legacy-school-learner@example.test'").get();
    const questions = db.prepare("SELECT COUNT(*) AS n FROM questions WHERE exam_id='CBSE_X'").get().n;
    const retainedAiQuestion = db.prepare('SELECT id FROM questions WHERE id=? AND source_type=?').get(${brokenAiQuestionId}, 'AI_GENERATED');
    const deletedUnreferencedAiQuestion = !db.prepare('SELECT id FROM questions WHERE id=?').get(${unreferencedBrokenAiQuestionId});
    const answers = db.prepare("SELECT COUNT(*) AS n FROM answers WHERE exam_id='CBSE_X'").get().n;
    const mistakes = db.prepare("SELECT COUNT(*) AS n FROM mistakes WHERE exam_id='CBSE_X'").get().n;
    const bookmarks = db.prepare("SELECT COUNT(*) AS n FROM bookmarks WHERE kind='question' AND ref_id IN (SELECT CAST(id AS TEXT) FROM questions WHERE exam_id='CBSE_X')").get().n;
    const tests = db.prepare("SELECT question_ids FROM tests WHERE exam_id='CBSE_X'").all().map(row => JSON.parse(row.question_ids));
    console.log(JSON.stringify({exam,user,questions,retainedAiQuestion,deletedUnreferencedAiQuestion,answers,mistakes,bookmarks,tests}));
    db.close();
  `], { cwd: root, env, encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr);
  const state = JSON.parse(check.stdout.trim());
  assert.equal(state.exam.active, 0, 'legacy school exam is deactivated');
  assert.equal(state.user.exam_id, null, 'affected learner is returned to exam selection');
  assert.equal(state.user.onboarded, 0, 'affected learner can complete the competitive-exam onboarding again');
  assert.equal(state.user.selected_subjects, '[]', 'old school subject selection is cleared');
  assert.equal(state.questions, 2, 'school-linked question content is retained for historical references');
  assert.equal(state.retainedAiQuestion.id, brokenAiQuestionId, 'broken AI questions referenced by learners remain available for history');
  assert.equal(state.deletedUnreferencedAiQuestion, true, 'unreferenced broken AI questions are still cleaned up');
  assert.equal(state.answers, 2, 'student answer history is preserved');
  assert.equal(state.mistakes, 2, 'student mistake history is preserved');
  assert.equal(state.bookmarks, 2, 'question bookmarks remain resolvable');
  assert.deepEqual(state.tests, [[questionId, brokenAiQuestionId]], 'submitted mock tests retain their question references');
  console.log('PASS school exam retirement preserves linked question content and student history');
} finally {
  fs.rmSync(dataDir, { recursive: true, force: true });
}
