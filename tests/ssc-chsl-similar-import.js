'use strict';
const assert = require('node:assert/strict');
const data = require('../content/ssc_chsl_similar_practice_papers_2025.json');
const { TOPICS } = require('../data/catalog');
assert.equal(data.exam_id, 'SSC_CHSL');
assert.equal(data.source_type, 'ADMIN_PRACTICE');
assert.equal(data.papers.length, 3);
assert.equal(data.papers.reduce((n,p)=>n+p.questions.length,0), 294);
for (const paper of data.papers) for (const q of paper.questions) {
  assert.ok(['English','Reasoning','Quantitative Aptitude','General Awareness'].includes(q.subject));
  assert.ok(q.text && q.options.length===4 && q.options.every(Boolean));
  assert.ok(Number.isInteger(q.answer) && q.answer>=0 && q.answer<4);
  assert.ok(q.explanation && q.concept && q.tip);
  assert.ok((TOPICS[q.subject] || []).includes(q.topic), 'topic must be in the CHSL syllabus');
  assert.ok(!q.text.includes('<PARSED TEXT') && q.options.every(x => !x.includes('<PARSED TEXT')), 'PDF page markers must not leak into MCQ text');
}
assert.equal(data.papers.reduce((n,p)=>n+p.omitted_questions.length,0),6);
console.log('CHSL similar-paper import audit passed: 294 MCQs; 6 figure-based questions excluded.');
