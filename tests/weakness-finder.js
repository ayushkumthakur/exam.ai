'use strict';
const assert = require('node:assert/strict');
const { buildWeaknessReport } = require('../weakness-finder');
const report = buildWeaknessReport([
  { subject: 'Maths', topic: 'Algebra', attempted: 10, correct: 3, wrong_streak: 4 },
  { subject: 'English', topic: 'Grammar', attempted: 8, correct: 5, wrong_streak: 3 },
  { subject: 'Reasoning', topic: 'Series', attempted: 2, correct: 0, wrong_streak: 2 },
  { subject: 'GK', topic: 'History', attempted: 12, correct: 11, wrong_streak: 0 },
  { subject: 'Maths', topic: 'Geometry', attempted: 5, correct: 4, wrong_streak: 3 }
]);
assert.equal(report.minimumAttempts, 3);
assert.equal(report.topics.length, 3);
assert.equal(report.topics[0].topic, 'Algebra');
assert.equal(report.topics[0].accuracy, 30);
assert.equal(report.topics[0].severity, 'high');
assert.match(report.topics[0].recommendation, /basics/);
assert.ok(report.topics.some(topic => topic.topic === 'Grammar'));
assert.ok(!report.topics.some(topic => topic.topic === 'Series'));
assert.ok(!report.topics.some(topic => topic.topic === 'History'));
assert.equal(buildWeaknessReport(null).topics.length, 0);
console.log('PASS weakness finder prioritisation, sample threshold and empty-state tests');
