'use strict';
const assert = require('node:assert/strict');
const { EXAMS, TOPICS, syllabusFor } = require('../data/catalog');
const { buildBscmSem1QuestionBank } = require('../data/bscm_sem1_question_bank');

const exam = EXAMS.find(item => item.id === 'BSCM_SEM1');
assert.ok(exam, 'BSCM Semester 1 must be present in the exam catalog');
const syllabus = syllabusFor(exam);
const rows = buildBscmSem1QuestionBank();
assert.equal(rows.length, 45, 'starter bank should contain 45 syllabus-mapped MCQs');
assert.deepEqual(exam.pattern.sections.map(s => s.questions), [15, 15, 15]);
for (const section of exam.pattern.sections) {
  const sectionRows = rows.filter(row => row.subject === section.subject);
  assert.equal(sectionRows.length, section.questions, section.subject + ' question count');
  const allowedTopics = syllabus.find(item => item.subject === section.subject).topics;
  for (const row of sectionRows) {
    assert.ok(allowedTopics.includes(row.topic), 'topic must belong to the course syllabus: ' + row.topic);
    assert.equal(row.options.length, 4);
    assert.ok(Number.isInteger(row.answer) && row.answer >= 0 && row.answer < row.options.length);
    assert.ok(row.explanation && row.concept && row.tip);
    assert.equal(row.source_type, 'ADMIN_PRACTICE', 'authored revision items must not be labelled PYQs');
  }
}
assert.equal(new Set(rows.map(row => row.subject + '|' + row.text)).size, rows.length, 'questions must be unique');
console.log('BSCM Semester 1 bank OK: ' + rows.length + ' MCQs across 3 theory courses.');
