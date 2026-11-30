'use strict';
const assert = require('node:assert/strict');
const { EXAMS, TOPICS } = require('../data/catalog');
const bank = require('../content/ssc_chsl_uploaded_papers.json');
assert.equal(bank.exam_id, 'SSC_CHSL');
assert.equal(bank.source_type, 'ADMIN_PRACTICE');
assert.match(bank.source_note, /not official SSC/i);
assert.equal(bank.questions.length, 283, 'three supplied papers should yield 283 unique text-readable MCQs');
const subjects = ['English','Reasoning','Quantitative Aptitude','General Awareness'];
for (const subject of subjects) {
  const rows = bank.questions.filter(q => q.subject === subject);
  assert.ok(rows.length >= 60, subject + ' should have a substantial imported practice set');
}
for (const q of bank.questions) {
  assert.ok(subjects.includes(q.subject));
  assert.ok((TOPICS[q.subject] || []).includes(q.topic), 'topic must be in the SSC CHSL syllabus');
  assert.ok(q.text && Array.isArray(q.options) && q.options.length === 4);
  assert.ok(q.options.every(x => typeof x === 'string' && x.trim()));
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
  assert.equal(typeof q.explanation, 'string');
  assert.match(q.concept, /Similar Practice Paper/);
  assert.match(q.concept, /not an official SSC-verified PYQ/i);
}
assert.ok(EXAMS.some(e => e.id === 'SSC_CHSL'));
console.log('SSC CHSL uploaded-paper import audit passed (' + bank.questions.length + ' unique ADMIN_PRACTICE MCQs).');
