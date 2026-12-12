'use strict';
const assert = require('node:assert/strict');
const { EXAMS, TOPICS } = require('../data/catalog');
const { buildPriorityQuestionBank } = require('../data/priority_question_bank');

const rows = buildPriorityQuestionBank(EXAMS, TOPICS);
const reviewed = rows.filter(q => String(q.concept || '').startsWith('Exam-realism reviewed:'));
const gs = reviewed.filter(q => q.exam_id === 'UPSC_CSE');
const csat = reviewed.filter(q => q.exam_id === 'UPSC_CSAT');

assert.ok(gs.length >= 12, 'UPSC CSE GS-I should include the reviewed expansion batch');
assert.ok(csat.length >= 8, 'UPSC CSAT Paper II should include the reviewed expansion batch');
assert.deepEqual(new Set(gs.map(q => q.subject)), new Set([
  'History','Geography','Polity','Economics','Environment','General Awareness'
]));
assert.deepEqual(new Set(csat.map(q => q.subject)), new Set([
  'Quantitative Aptitude','Reasoning','English'
]));
for (const q of [...gs, ...csat]) {
  assert.equal(q.source_type, 'ADMIN_PRACTICE',
    'authored expansion must not be misrepresented as an official PYQ');
  assert.equal(q.pyq_year ?? null, null);
  assert.equal(q.source_ref ?? null, null);
  assert.ok(Array.isArray(q.options) && q.options.length === 4);
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
  assert.ok(q.explanation && q.explanation.length > 40);
}
assert.ok(csat.some(q => q.topic === 'Data Interpretation'));
assert.ok(csat.some(q => q.subject === 'English' && q.topic === 'Comprehension'));
assert.ok(gs.some(q => q.topic === 'Ancient India'));
assert.ok(gs.some(q => q.topic === 'Medieval India'));
console.log('PASS UPSC CSE GS-I and CSAT reviewed practice coverage and PYQ provenance safeguards');
