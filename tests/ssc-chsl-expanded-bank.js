'use strict';
const assert = require('node:assert/strict');
const { EXAMS, TOPICS } = require('../data/catalog');
const { buildPriorityQuestionBank } = require('../data/priority_question_bank');
const { difficultyProfileForExam, difficultyTargets } = require('../paper-blueprint');
const fs = require('node:fs');
const path = require('node:path');
const exam = EXAMS.find(x => x.id === 'SSC_CHSL');
assert.ok(exam, 'SSC CHSL must exist');
assert.deepEqual(exam.pattern.sections.map(s => s.subject), ['English','Reasoning','Quantitative Aptitude','General Awareness']);
assert.deepEqual(exam.pattern.sections.map(s => s.questions), [25,25,25,25]);
const profile = difficultyProfileForExam('SSC_CHSL');
assert.deepEqual([profile.easy, profile.medium, profile.hard], [0.30,0.50,0.20], 'CHSL practice and full mocks must use a calibrated SSC-style difficulty mix');
assert.deepEqual(difficultyTargets(100, profile), {easy:30, medium:50, hard:20});
assert.match(fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8'), /examId === 'SSC_CHSL' \? \[\['REVIEWED_PRACTICE', 'Answer-Checked CHSL Practice'\]\] : \[\]/, 'CHSL reviewed bank must be selectable in Practice');
assert.match(fs.readFileSync(path.join(__dirname,'../server.js'),'utf8'), /function pickRealModeSectionQuestions[\s\S]*?difficultyProfileForExam\(exam\.id\)/, 'full mocks must use the exam-specific difficulty profile');
const bank = buildPriorityQuestionBank(EXAMS, TOPICS).filter(q => q.exam_id === 'SSC_CHSL');
for (const [subject, topic, min] of [
  ['Quantitative Aptitude','Percentage',12],
  ['Reasoning','Series',24],
  ['English','Grammar',40],
  ['General Awareness','Static GK',15],
  ['General Awareness','Science',15]
]) {
  assert.ok(bank.filter(q => q.subject === subject && q.topic === topic).length >= min,
    subject + '/' + topic + ' should have an expanded CHSL question pool');
}
assert.ok(bank.filter(q => q.subject === 'General Awareness').length >= 100,
  'CHSL General Awareness must have at least 100 syllabus-mapped questions across its allowed topics');
for (const q of bank) {
  assert.equal(q.source_type, 'ADMIN_PRACTICE');
  assert.equal(q.pyq_year ?? null, null);
  assert.ok(q.text && Array.isArray(q.options) && q.options.length === 4);
  assert.ok(q.answer >= 0 && q.answer < 4);
  assert.ok(q.explanation && q.explanation.length > 10);
  assert.ok((TOPICS[q.subject] || []).includes(q.topic), 'topic must match CHSL syllabus: ' + q.topic);
}
assert.ok(bank.length >= 500, 'CHSL expanded bank should contain a substantial authored question pool across all four sections');
console.log('SSC CHSL expanded authored practice bank audit passed (' + bank.length + ' questions).');
