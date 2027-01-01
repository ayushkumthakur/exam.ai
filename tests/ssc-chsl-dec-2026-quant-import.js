'use strict';
const assert = require('node:assert/strict');
const data = require('../content/ssc_chsl_memory_04dec2026_quant.json');
const { TOPICS } = require('../data/catalog');

assert.equal(data.exam_id, 'SSC_CHSL');
assert.equal(data.source_type, 'REVIEWED_ANSWERS');
assert.equal(data.paper.exam_date, '2026-12-04');
assert.equal(data.questions.length, 13);
assert.deepEqual(data.paper.held_questions, [54, 55]);
assert.equal(data.paper.imported_questions, data.questions.length);
assert.match(data.provenance_note, /interleaves SSC CHSL content with a separate IBPS\/RRB PO reasoning section/);
for (const q of data.questions) {
  assert.equal(q.subject, 'Quantitative Aptitude');
  assert.ok((TOPICS['Quantitative Aptitude'] || []).includes(q.topic), 'unsupported topic: ' + q.topic);
  assert.ok(q.text && q.options.length === 4 && q.options.every(Boolean));
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
  assert.ok(q.explanation && q.concept && q.tip);
  assert.equal(q.source_type, 'REVIEWED_ANSWERS');
  assert.match(q.source_ref, /Q\d+$/);
}
console.log('CHSL 04 Dec 2026 Quant review set passed: 13 questions; ambiguous Q54–55 held; practice-only provenance.');
