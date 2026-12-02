const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js', 'utf8');

const start = app.indexOf('function feedback(r, qn, options)');
const end = app.indexOf('\nfunction bookmarkBtn', start);
assert.ok(start >= 0 && end > start, 'practice feedback renderer must exist');
const practiceFeedback = app.slice(start, end);
for (const label of ['Correct ✓', 'Not quite ✗', 'Correct Answer:', 'Why the correct answer is right', 'Concept to remember', 'Exam tip']) {
  assert.ok(practiceFeedback.includes(label), `practice feedback should show ${label}`);
}
assert.ok(practiceFeedback.includes('r.explanation'), 'practice feedback must show the stored explanation');
assert.ok(practiceFeedback.includes('r.concept'), 'practice feedback must show the concept');
assert.ok(practiceFeedback.includes('r.tip'), 'practice feedback must show the exam tip');

const resultStart = app.indexOf('async function pgResult(parts)');
const resultEnd = app.indexOf('\nboot();', resultStart);
assert.ok(resultStart >= 0 && resultEnd > resultStart, 'mock-test result review must exist');
const resultReview = app.slice(resultStart, resultEnd);
for (const label of ['Mistake analysis', 'Why this is correct', 'Concept to remember', 'Exam tip']) {
  assert.ok(resultReview.includes(label), `mock review should show ${label}`);
}
assert.ok(resultReview.includes('qn.explanation'), 'mock review must show the stored explanation');
assert.ok(resultReview.includes('qn.concept'), 'mock review must show the concept');
assert.ok(resultReview.includes('qn.tip'), 'mock review must show the exam tip');
console.log('PASS instant answer feedback and post-mock explanation coverage.');
