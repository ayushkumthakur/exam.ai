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
assert.ok(mathDifficulty.easy >= 35 && mathDifficulty.medium >= 50 && mathDifficulty.hard >= 18,
  'RRB NTPC Mathematics must contain calibrated easy, medium and multi-step hard items: ' + JSON.stringify(mathDifficulty));
assert.ok(reasoningDifficulty.easy >= 35 && reasoningDifficulty.medium >= 50 && reasoningDifficulty.hard >= 8,
  'RRB NTPC Reasoning must contain calibrated easy, medium and multi-condition hard items: ' + JSON.stringify(reasoningDifficulty));
assert.ok(bank.some(q => q.subject === 'Mathematics' && q.difficulty === 'hard' && /successive discounts|incomes of A and B|compound interest and simple interest/i.test(q.text)),
  'RRB NTPC Mathematics hard pool must contain multi-step calculations');
assert.ok(bank.some(q => q.subject === 'Reasoning' && q.difficulty === 'hard' && /reverse order|missing term: 3, 8, 18|Some railway employees are graduates/i.test(q.text)),
  'RRB NTPC Reasoning hard pool must contain multi-rule or multi-statement questions');
const mathDifficulty = Object.fromEntries(['easy','medium','hard'].map(level =>
  [level, bank.filter(q => q.subject === 'Mathematics' && q.difficulty === level).length]));
const reasoningDifficulty = Object.fromEntries(['easy','medium','hard'].map(level =>
  [level, bank.filter(q => q.subject === 'Reasoning' && q.difficulty === level).length]));
assert.ok(mathDifficulty.easy >= 35 && mathDifficulty.medium >= 50 && mathDifficulty.hard >= 18,
  'RRB NTPC Mathematics must include calibrated easy, medium and multi-step hard items: ' + JSON.stringify(mathDifficulty));
assert.ok(reasoningDifficulty.easy >= 35 && reasoningDifficulty.medium >= 50 && reasoningDifficulty.hard >= 8,
  'RRB NTPC Reasoning must include calibrated easy, medium and multi-rule hard items: ' + JSON.stringify(reasoningDifficulty));
for (const [prefix, expected] of [
  ["The incomes of A and B are in the ratio 5:7", "₹5,000"],
  ["The incomes of A and B are in the ratio 4:7", "₹3,000"],
  ["The difference between compound interest and simple interest", "₹12,000"],
  ["A train 180 m long crosses a 220 m platform", "72"],
  ["Find the missing term: 3, 8, 18, 38, 78", "158"]
]) {
  const q = bank.find(row => row.text.startsWith(prefix));
  assert.ok(q, 'expected RRB NTPC calibration item: ' + prefix);
  assert.equal(q.options[q.answer], expected, 'answer key mismatch for: ' + prefix);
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
