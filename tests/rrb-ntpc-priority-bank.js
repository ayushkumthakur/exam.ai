'use strict';
const assert = require('node:assert/strict');
const { EXAMS, TOPICS } = require('../data/catalog');
const { buildPriorityQuestionBank } = require('../data/priority_question_bank');
const exam = EXAMS.find(x => x.id === 'RRB_NTPC');
assert.ok(exam, 'RRB NTPC CBT-1 must exist');
assert.deepEqual(exam.pattern.sections.map(s => s.subject), ['General Awareness','Mathematics','Reasoning']);
const bank = buildPriorityQuestionBank(EXAMS, TOPICS).filter(q => q.exam_id === 'RRB_NTPC');
assert.ok(bank.filter(q => q.subject === 'Mathematics').length >= 120,
  'NTPC Mathematics bank must contain at least 120 questions across syllabus topics');
for (const topic of ['Percentage','Profit & Loss','Ratio & Proportion','Simple & Compound Interest','Averages','Time & Work','Time Speed Distance','Number System','Algebra','Data Interpretation']) {
  assert.ok(bank.filter(q => q.subject === 'Mathematics' && q.topic === topic).length >= 12,
    'Mathematics/' + topic + ' needs at least 12 questions');
}
for (const [subject, topic, min] of [
  ['Mathematics','Percentage',12],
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
const mathDifficulty = Object.fromEntries(['easy','medium','hard'].map(level =>
  [level, bank.filter(q => q.subject === 'Mathematics' && q.difficulty === level).length]));
const reasoningDifficulty = Object.fromEntries(['easy','medium','hard'].map(level =>
  [level, bank.filter(q => q.subject === 'Reasoning' && q.difficulty === level).length]));
assert.ok(mathDifficulty.easy >= 35 && mathDifficulty.medium >= 45 && mathDifficulty.hard >= 18,
  'RRB NTPC Mathematics needs a mixed, exam-like difficulty range: ' + JSON.stringify(mathDifficulty));
assert.ok(reasoningDifficulty.easy >= 40 && reasoningDifficulty.medium >= 50 && reasoningDifficulty.hard >= 18,
  'RRB NTPC Reasoning needs a mixed, exam-like difficulty range: ' + JSON.stringify(reasoningDifficulty));
assert.ok(bank.some(q => q.subject === 'Mathematics' && q.difficulty === 'hard' && /successive discounts|incomes of A and B|average of 12 numbers/i.test(q.text)),
  'RRB NTPC Mathematics must include genuine multi-step items, not only direct formula recall');
assert.ok(bank.some(q => q.subject === 'Reasoning' && q.difficulty === 'hard' && /written in reverse order|Some railway employees are graduates|immediately right of P/i.test(q.text)),
  'RRB NTPC Reasoning must include multi-condition items, not only one-rule templates');
const remainderItem = bank.find(q => q.text.startsWith('What is the smallest number greater than 5'));
assert.ok(remainderItem, 'RRB NTPC remainder item must exist');
assert.equal(remainderItem.options[remainderItem.answer], '35', 'remainder item answer must satisfy all divisibility conditions');
const seatingItem = bank.find(q => q.text.startsWith('Five people P, Q, R, S and T sit in a row. Q is immediately right'));
assert.ok(seatingItem, 'RRB NTPC arrangement item must exist');
assert.equal(seatingItem.options[seatingItem.answer], 'P', 'the only valid middle seat is P');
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
