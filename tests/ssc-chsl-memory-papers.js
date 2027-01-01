'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { TOPICS } = require('../data/catalog');
const { findMemoryPaper, listMemoryPapers } = require('../data/memory_papers');
const paper = require('../content/ssc_chsl_memory_04dec2026_english.json');

assert.equal(paper.exam_id, 'SSC_CHSL');
assert.equal(paper.source_type, 'REVIEWED_ANSWERS');
assert.equal(paper.paper.exam_date, '2026-12-04');
assert.equal(paper.paper.total_questions_in_source, 100);
assert.equal(paper.questions.length, 24);
assert.deepEqual(paper.paper.held_questions, [9]);
assert.equal(paper.paper.imported_questions, paper.questions.length);
assert.match(paper.provenance_note, /Not an official SSC paper/);
assert.match(paper.provenance_note, /conflicting, garbled date text/);
assert.deepEqual(paper.questions.map(q => q.question_no), Array.from({ length: 25 }, (_, i) => i + 1).filter(n => n !== 9));

const answerKey = [0, 1, 2, 0, 0, 0, 3, 3, 2, 3, 0, 0, 2, 1, 3, 1, 3, 0, 3, 0, 0, 0, 0, 2, 1];
for (const q of paper.questions) {
  assert.equal(q.subject, 'English');
  assert.ok((TOPICS.English || []).includes(q.topic), 'unsupported English topic: ' + q.topic);
  assert.ok(q.text && q.options.length === 4 && q.options.every(Boolean));
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
  assert.equal(q.answer, answerKey[q.question_no - 1], 'answer differs from the printed key for Q' + q.question_no);
  assert.ok(q.explanation && q.concept && q.tip);
  assert.equal(q.source_type, 'REVIEWED_ANSWERS');
  assert.match(q.source_ref, /Q\d+$/);
  assert.match(q.verification_notes, /independently solved and matched to the printed key/);
}

assert.equal(findMemoryPaper('SSC_CHSL', paper.paper.id), paper);
assert.equal(findMemoryPaper('SSC_CGL', paper.paper.id), null);
assert.deepEqual(listMemoryPapers('SSC_CHSL').map(p => [p.id, p.question_count]), [
  ['CHSL_MEMORY_03DEC2026_ENGLISH', 23],
  ['CHSL_MEMORY_04DEC2026_ENGLISH', 24],
  ['CHSL_MEMORY_04DEC2026_QUANT', 13]
]);
const server = fs.readFileSync(path.join(__dirname, '../server.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8');
assert.match(server, /'memory_paper'/);
assert.match(server, /\/api\/memory-papers/);
assert.match(app, /Memory-Based Paper/);
assert.match(app, /memory_paper/);
console.log('CHSL memory-paper imports passed: Dec 3 has 23 reviewed answers; Dec 4 has 24; printed keys match.');
