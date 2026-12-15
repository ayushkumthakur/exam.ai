'use strict';
const assert = require('node:assert/strict');
const data = require('../content/ssc_chsl_memory_03dec2026_english.json');
const { TOPICS } = require('../data/catalog');

assert.equal(data.exam_id, 'SSC_CHSL');
assert.equal(data.source_type, 'REVIEWED_ANSWERS');
assert.equal(data.paper.exam_date, '2026-12-03');
assert.equal(data.questions.length, 22);
assert.deepEqual(data.paper.held_questions, [6, 9, 18]);
assert.equal(data.paper.imported_questions, data.questions.length);
assert.match(data.provenance_note, /Not an official SSC question paper/);
const expectedQuestionNumbers = Array.from({ length: data.paper.total_questions_in_source }, (_, i) => i + 1)
  .filter(n => !data.paper.held_questions.includes(n));
for (const [i, q] of data.questions.entries()) {
  assert.equal(q.question_no, expectedQuestionNumbers[i]);
  assert.equal(q.subject, 'English');
  assert.ok((TOPICS.English || []).includes(q.topic), 'unsupported English topic: ' + q.topic);
  assert.ok(q.text && q.options.length === 4 && q.options.every(Boolean));
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
  assert.ok(q.explanation && q.concept && q.tip);
  assert.equal(q.source_type, 'REVIEWED_ANSWERS');
  assert.match(q.source_ref, /Q\d+$/);
}
console.log('CHSL 03 Dec 2026 English review set passed: 22 questions; 3 ambiguous items held; practice-only provenance.');
