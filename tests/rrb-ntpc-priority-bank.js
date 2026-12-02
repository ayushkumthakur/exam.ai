'use strict';
const assert = require('node:assert/strict');
const { EXAMS, TOPICS } = require('../data/catalog');
const { buildPriorityQuestionBank } = require('../data/priority_question_bank');
const exam = EXAMS.find(x => x.id === 'RRB_NTPC');
assert.ok(exam, 'RRB NTPC CBT-1 must exist');
assert.deepEqual(exam.pattern.sections.map(s => s.subject), ['General Awareness','Mathematics','Reasoning']);
const bank = buildPriorityQuestionBank(EXAMS, TOPICS).filter(q => q.exam_id === 'RRB_NTPC');
for (const [subject, topic, min] of [
  ['Mathematics','Percentage',120],
  ['Reasoning','Series',24],
  ['Reasoning','Coding-Decoding',24],
  ['General Awareness','Static GK',25],
  ['General Awareness','Indian History',25],
  ['General Awareness','Indian Geography',25],
  ['General Awareness','Indian Polity',25],
  ['General Awareness','Indian Economy',25],
  ['General Awareness','Science',25]
]) {
  assert.ok(bank.filter(q => q.subject === subject && q.topic === topic).length >= min, subject+'/'+topic+' needs at least '+min+' questions');
}
for (const q of bank) {
  assert.equal(q.source_type, 'ADMIN_PRACTICE');
  assert.equal(q.pyq_year ?? null, null);
  assert.ok(q.text && Array.isArray(q.options) && q.options.length === 4);
  assert.ok(q.answer >= 0 && q.answer < 4);
  assert.ok(q.explanation && q.explanation.length > 20);
  assert.ok((TOPICS[q.subject] || []).includes(q.topic), 'topic must be in NTPC syllabus: '+q.topic);
}
assert.ok(bank.length >= 300, 'NTPC should have a substantial additional authored practice bank');
console.log('RRB NTPC CBT-1 authored practice bank audit passed ('+bank.length+' questions).');
