'use strict';
// Regression tests for the December 2026 expansion of the UPSC CSE memory-based GS
// Paper I practice set (content/upsc_cse_memory_2026_gs1.json) from its original 20
// questions to 40, per the user's "content/exam expansion" request. The 20 new
// questions were sourced and cross-verified the same way as the original batch
// (bharatnotes.com + clearias.com, matched by topic content since the two sites use
// different internal numbering), and one additional question (source_question_no 6,
// the Forward Bloc 1939 causes) was deliberately held out because the two sources
// disagreed on the marked answer -- the same policy already applied to question 89
// in the original batch.
const assert = require('node:assert/strict');
const gs1 = require('../content/upsc_cse_memory_2026_gs1.json');

assert.equal(gs1.questions.length, 40, 'the GS Paper I memory set should now have 40 questions (20 original + 20 from the Dec 2026 expansion)');

const nos = gs1.questions.map(q => q.question_no);
assert.equal(new Set(nos).size, nos.length, 'every question_no must be unique -- a duplicate would mean two different source questions collapsed into one id');

const refs = gs1.questions.map(q => q.source_ref);
assert.equal(new Set(refs).size, refs.length, 'every source_ref must stay unique, or db.js\'s idempotent (exam_id, source_type, source_ref) upsert will silently collapse distinct questions');

for (const q of gs1.questions) {
  assert.equal(q.source_type, 'REVIEWED_ANSWERS', `question ${q.question_no} must stay REVIEWED_ANSWERS, never an official PYQ, since the underlying source is a third-party reproduction`);
  assert.ok(Array.isArray(q.options) && q.options.length === 4, `question ${q.question_no} must have exactly 4 options`);
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `question ${q.question_no} must have a valid answer index`);
  assert.ok(q.explanation && q.explanation.length > 20, `question ${q.question_no} must have a real explanation`);
  assert.ok(q.tip && q.tip.length > 10, `question ${q.question_no} must have a revision tip, like every other question in this set`);
  assert.ok(q.verification_notes && q.verification_notes.length > 60, `question ${q.question_no} must document how its answer was independently verified`);
}

// Two questions must be explicitly held out rather than guessed at -- the original
// Q89 (ambiguous answer key) and the newly found Q6 (sources disagree on the answer).
const heldNos = gs1.paper.held_questions.map(h => h.source_question_no).sort((a, b) => a - b);
assert.deepEqual(heldNos, [6, 89], 'held_questions must list both ambiguous source questions (6 and 89), and neither should appear among the imported questions');
for (const heldNo of heldNos) {
  assert.ok(!nos.includes(heldNo), `held-out source question ${heldNo} must not also appear as an imported question_no`);
}

assert.equal(gs1.paper.imported_questions, 40, 'paper.imported_questions must match the actual question count, or the Mock Hub\'s displayed question count will be stale');
assert.match(gs1.provenance_note, /\b40\b/, 'the provenance note\'s stated question count must be kept in sync with the actual array length');

console.log('PASS UPSC GS Paper I memory-based set expansion: 40 unique, cross-verified questions, both ambiguous source questions correctly held out, counts and provenance note in sync.');
