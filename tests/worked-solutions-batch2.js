'use strict';
const assert = require('node:assert/strict');
const { quantitativeQuestions, reasoningQuestions } = require('../data/priority_question_bank');

const math = quantitativeQuestions('SSC_CHSL', 'Quantitative Aptitude', 10, 91000);
assert.equal(math.length, 10);
for (const q of math) {
  const steps = q.explanation.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  assert.ok(steps.length >= 2, 'Math explanation must show at least two worked steps: ' + q.text);
  assert.ok(steps.every(s => /^Step \d+:/.test(s)), 'Math steps must be explicitly numbered: ' + q.text);
  assert.ok(q.explanation.length > 45, 'Math explanation must contain meaningful working: ' + q.text);
}

const reasoning = reasoningQuestions('RRB_NTPC', 'Reasoning', 5, 92000);
assert.equal(reasoning.length, 5);
for (const q of reasoning) {
  const steps = q.explanation.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  assert.ok(steps.length >= 2, 'Reasoning explanation must show the rule and its application: ' + q.text);
  assert.ok(steps.every(s => /^Step \d+:/.test(s)), 'Reasoning steps must be explicitly numbered: ' + q.text);
}
console.log('Worked-solution regression passed (10 quantitative and 5 reasoning generator families).');
