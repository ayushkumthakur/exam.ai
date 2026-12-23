'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const server = fs.readFileSync(require.resolve('../server.js'), 'utf8');
const adminUi = fs.readFileSync(require.resolve('../public/app2.js'), 'utf8');
assert.ok(server.includes("'/api/admin/question-bank-quality'"), 'admin question quality endpoint must exist');
assert.ok(server.includes('findDuplicateQuestionGroups(rows)'), 'audit must reuse duplicate detector');
assert.ok(server.includes('findExactDuplicateQuestionGroups(rows)'), 'audit must separately identify strict exact duplicates');
assert.ok(server.includes('nearDuplicateGroups'), 'audit must report near-duplicate candidates separately');
assert.ok(server.includes('options,answer,explanation,concept,tip'), 'duplicate report must compare question content and answer metadata');
assert.ok(server.includes('cannot be deleted.'), 'question deletion must be blocked when student history references it');
assert.ok(server.includes('Review-pending means no recorded exam-realism review marker'), 'review backlog definition must be explicit');
assert.ok(adminUi.includes('Question quality & bank coverage'), 'admin dashboard must expose quality and coverage');
assert.ok(adminUi.includes('Pending manual review'), 'dashboard must show review backlog');
assert.ok(adminUi.includes('Exact duplicate candidates') && adminUi.includes('Near-duplicate candidates'),
  'dashboard must distinguish strict duplicates from review-only near-duplicate candidates');
assert.ok(!adminUi.includes('Exam-wise topic coverage'), 'removed exam-wise topic coverage panel must stay absent');
console.log('Admin question-bank quality and coverage integration checks passed.');
