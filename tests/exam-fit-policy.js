'use strict';
const assert = require('node:assert/strict');
const { isExamFitApproved, isQuestionInTestExam, examFitSql, EXAM_FIT_REVIEW_PREFIX } = require('../exam-fit-policy');

const reviewed = { exam_id: 'SSC_CHSL', source_type: 'ADMIN_PRACTICE', concept: EXAM_FIT_REVIEW_PREFIX + ' Tier-I level and syllabus checked' };
assert.equal(isExamFitApproved(reviewed), true);
assert.equal(isExamFitApproved({ ...reviewed, exam_id: null }), false);
assert.equal(isExamFitApproved({ ...reviewed, concept: 'Grammar' }), false);
assert.equal(isExamFitApproved({ ...reviewed, concept: EXAM_FIT_REVIEW_PREFIX + ' reviewed', exam_id: 'RRB_NTPC' }), true,
  'review approval is scoped to the exact exam_id stored on the question');
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSE', source_type: 'ADMIN_PRACTICE', concept: 'Static GK', subject: 'Polity', topic: 'Constitution' }), false);
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSE', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'English', topic: 'Comprehension' }), false,
  'UPSC CSE Prelims GS-I must not accept CSAT/English questions');
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSE', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'History', topic: 'World History' }), false,
  'World History is not part of UPSC CSE Prelims GS-I');
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSAT', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'English', topic: 'Comprehension' }), true,
  'CSAT comprehension remains eligible in the separate CSAT paper');
assert.equal(isExamFitApproved({ exam_id: 'RRB_NTPC', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'Mathematics', topic: 'Differential Calculus' }), false);
assert.equal(isExamFitApproved({ exam_id: 'RRB_NTPC', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'Mathematics', topic: 'Percentage' }), true);
assert.match(examFitSql('q'), /q\.exam_id=\?/);
assert.match(examFitSql('q'), /q\.concept LIKE 'Exam-realism reviewed:%'/);
assert.match(examFitSql('q'), /VERIFIED_PYQ/);
assert.match(examFitSql('q'), /q\.subject IN \('Quantitative Aptitude','Reasoning','English'\)/);
assert.match(examFitSql('q'), /Differential Calculus/);
assert.throws(() => examFitSql('q; DROP TABLE questions'), /Invalid SQL alias/);
console.log('PASS exam-fit policy: exact exam, reviewed/verified gate and hard syllabus exclusions');
