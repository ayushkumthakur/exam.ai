'use strict';
const assert = require('node:assert/strict');
const { EXAMS, TOPICS } = require('../data/catalog');
const { buildPriorityQuestionBank } = require('../data/priority_question_bank');
const exam = EXAMS.find(x => x.id === 'SSC_CHSL');
assert.ok(exam, 'SSC CHSL must exist');
assert.deepEqual(exam.pattern.sections.map(s => s.subject), ['English','Reasoning','Quantitative Aptitude','General Awareness']);
const bank = buildPriorityQuestionBank(EXAMS, TOPICS).filter(q => q.exam_id === 'SSC_CHSL');
for (const [subject, topic, min] of [
  ['Quantitative Aptitude','Percentage',24],
  ['Reasoning','Series',48],
  ['English','Grammar',60],
  ['General Awareness','Static GK',15],
  ['General Awareness','Indian History',15],
  ['General Awareness','Indian Geography',15],
  ['General Awareness','Indian Polity',15],
  ['General Awareness','Indian Economy',15],
  ['General Awareness','Science',15]
]) {
  assert.ok(bank.filter(q => q.subject === subject && q.topic === topic).length >= min,
    subject + '/' + topic + ' should have an expanded CHSL question pool');
}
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
