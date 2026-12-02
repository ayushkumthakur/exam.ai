'use strict';
const assert = require('node:assert/strict');
const { isExamFitApproved, examFitSql, EXAM_FIT_REVIEW_PREFIX } = require('../exam-fit-policy');

const reviewed = { exam_id: 'SSC_CHSL', source_type: 'ADMIN_PRACTICE', concept: EXAM_FIT_REVIEW_PREFIX + ' Tier-I level and syllabus checked' };
assert.equal(isExamFitApproved(reviewed), true);
assert.equal(isExamFitApproved({ ...reviewed, exam_id: null }), false);
assert.equal(isExamFitApproved({ ...reviewed, concept: 'Grammar' }), false);
assert.equal(isExamFitApproved({ ...reviewed, concept: EXAM_FIT_REVIEW_PREFIX + ' reviewed', exam_id: 'RRB_NTPC' }), true,
  'review approval is scoped to the exact exam_id stored on the question');
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSE', source_type: 'ADMIN_PRACTICE', concept: 'Static GK' }), false);
assert.match(examFitSql('q'), /q\.exam_id=\?/);
assert.match(examFitSql('q'), /q\.concept LIKE 'Exam-realism reviewed:%'/);
assert.match(examFitSql('q'), /VERIFIED_PYQ/);
assert.throws(() => examFitSql('q; DROP TABLE questions'), /Invalid SQL alias/);
console.log('PASS exam-fit policy: exact exam, item-level reviewed marker and fully verified PYQ only');
