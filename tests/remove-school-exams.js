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
  db.prepare('INSERT INTO answers (user_id,exam_id,question_id,subject,topic,choice,correct,mode,created_at) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(userId, 'CBSE_X', questionId, 'Science', 'Life Processes', 0, 1, 'practice', Date.now());
  db.close();

  const check = spawnSync(process.execPath, ['-e', `
    const db = require('./db');
    const exam = db.prepare("SELECT active FROM exams WHERE id='CBSE_X'").get();
    const user = db.prepare("SELECT exam_id,onboarded,selected_subjects FROM users WHERE email='legacy-school-learner@example.test'").get();
    const questions = db.prepare("SELECT COUNT(*) AS n FROM questions WHERE exam_id='CBSE_X'").get().n;
    const answers = db.prepare("SELECT COUNT(*) AS n FROM answers WHERE exam_id='CBSE_X'").get().n;
    console.log(JSON.stringify({exam,user,questions,answers}));
    db.close();
  `], { cwd: root, env, encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr);
  const state = JSON.parse(check.stdout.trim());
  assert.equal(state.exam.active, 0, 'legacy school exam is deactivated');
  assert.equal(state.user.exam_id, null, 'affected learner is returned to exam selection');
  assert.equal(state.user.onboarded, 0, 'affected learner can complete the competitive-exam onboarding again');
  assert.equal(state.user.selected_subjects, '[]', 'old school subject selection is cleared');
  assert.equal(state.questions, 0, 'school-linked practice questions are removed');
  assert.equal(state.answers, 1, 'student answer history is preserved');
  console.log('PASS school exam retirement and linked practice-bank cleanup');
} finally {
  fs.rmSync(dataDir, { recursive: true, force: true });
}
