'use strict';
const assert = require('node:assert/strict');
const { balancePracticeMix } = require('../practice-mix');

const sections = [
  { subject: 'General Awareness', questions: 40 },
  { subject: 'Mathematics', questions: 30 },
  { subject: 'Reasoning', questions: 30 }
];
const questions = [];
for (const subject of ['General Awareness', 'Mathematics', 'Reasoning']) {
  for (let i = 0; i < 100; i++) questions.push({ id: subject + '-' + i, subject, text: subject + ' question ' + i });
}

for (const [limit, expected] of [
  [10, { 'General Awareness': 4, Mathematics: 3, Reasoning: 3 }],
  [20, { 'General Awareness': 8, Mathematics: 6, Reasoning: 6 }],
  [30, { 'General Awareness': 12, Mathematics: 9, Reasoning: 9 }],
  [50, { 'General Awareness': 20, Mathematics: 15, Reasoning: 15 }]
]) {
  const selected = balancePracticeMix(questions, sections, limit);
  assert.equal(selected.length, limit, 'mixed RRB practice must return the requested count');
  const counts = Object.fromEntries(sections.map(section => [section.subject, selected.filter(q => q.subject === section.subject).length]));
  assert.deepEqual(counts, expected, 'mixed RRB practice must follow the CBT-1 section allocation for ' + limit);
  assert.equal(new Set(selected.map(q => q.id)).size, limit, 'mixed RRB practice must not repeat questions');
}
const scarce = balancePracticeMix(questions.filter(q => q.subject !== 'Reasoning').concat([{ id: 'r1', subject: 'Reasoning' }]), sections, 10);
assert.ok(scarce.some(q => q.subject === 'Reasoning'), 'available Reasoning questions must not be hidden by earlier GK/Maths rows');
assert.equal(balancePracticeMix(questions, sections, 0).length, 0);
console.log('PASS RRB NTPC mixed practice includes Reasoning and follows the 40:30:30 CBT-1 allocation.');
