'use strict';
const assert = require('node:assert/strict');
const { isExamFitApproved, isExamFitApprovedForExam, isQuestionInTestExam, isExamFitHardExcluded, examFitSql, practiceExamFitSql, examFitSharedConcept, EXAM_FIT_REVIEW_PREFIX } = require('../exam-fit-policy');

const reviewed = { exam_id: 'SSC_CHSL', source_type: 'ADMIN_PRACTICE', concept: EXAM_FIT_REVIEW_PREFIX + ' Tier-I level and syllabus checked' };
assert.equal(isExamFitApproved(reviewed), true);
assert.equal(isExamFitApproved({ ...reviewed, exam_id: null }), false);
assert.equal(isExamFitApproved({ ...reviewed, source_type: 'AI_GENERATED', concept: 'Grammar' }), false,
  'unreviewed AI-generated questions must not pass the exam-fit gate');
assert.equal(isExamFitApproved({ ...reviewed, concept: EXAM_FIT_REVIEW_PREFIX + ' reviewed', exam_id: 'RRB_NTPC' }), true,
  'review approval is scoped to the exact exam_id stored on the question');
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSE', source_type: 'AI_GENERATED', concept: 'Static GK', subject: 'Polity', topic: 'Constitution' }), false,\n  'unreviewed AI-generated static GK must not pass the exam-fit gate');
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSE', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'English', topic: 'Comprehension' }), false,
  'UPSC CSE Prelims GS-I must not accept CSAT/English questions');
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSE', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'History', topic: 'World History' }), false,
  'World History is not part of UPSC CSE Prelims GS-I');
assert.equal(isExamFitApproved({ exam_id: 'UPSC_CSAT', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'English', topic: 'Comprehension' }), true,
  'CSAT comprehension remains eligible in the separate CSAT paper');
assert.equal(isExamFitApproved({ exam_id: 'RRB_NTPC', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'Mathematics', topic: 'Differential Calculus' }), false);
assert.equal(isExamFitApproved({ exam_id: 'RRB_NTPC', concept: EXAM_FIT_REVIEW_PREFIX, subject: 'Mathematics', topic: 'Percentage' }), true);
assert.equal(isExamFitHardExcluded({ subject: 'English', topic: 'Comprehension' }, 'UPSC_CSE'), true);
assert.equal(isExamFitHardExcluded({ subject: 'Mathematics', topic: 'Differential Calculus' }, 'RRB_NTPC'), true);
assert.equal(isExamFitHardExcluded({ subject: 'Mathematics', topic: 'Percentage' }, 'RRB_NTPC'), false);
assert.match(examFitSql('q', 'UPSC_CSE'), /q\.exam_id=\?/);
assert.match(examFitSql('q', 'UPSC_CSE'), /q\.concept LIKE 'Exam-realism reviewed:%'/);
assert.match(examFitSql('q', 'UPSC_CSE'), /VERIFIED_PYQ/);
assert.match(examFitSql('q', 'UPSC_CSE'), /q\.subject IN \('Quantitative Aptitude','Reasoning','English'\)/);
assert.match(examFitSql('q', 'RRB_NTPC'), /Differential Calculus/);
const chslPractice = practiceExamFitSql('q', 'SSC_CHSL');
assert.deepEqual(chslPractice.params, ['SSC_CHSL', 'RRB_NTPC']);
assert.match(chslPractice.sql, /q\.exam_id IN \(\?,\?\)/);
assert.doesNotMatch(chslPractice.sql, /Exam-realism reviewed/);
const ntpcPractice = practiceExamFitSql('q', 'RRB_NTPC');
assert.deepEqual(ntpcPractice.params, ['RRB_NTPC', 'SSC_CHSL']);
assert.match(ntpcPractice.sql, /Differential Calculus/);
assert.deepEqual(practiceExamFitSql('q', 'UPSC_CSE').params, ['UPSC_CSE']);
assert.throws(() => practiceExamFitSql('q; DROP TABLE questions', 'SSC_CHSL'), /Invalid SQL alias/);
const sharedConcept = examFitSharedConcept('Percentage', ['SSC_CHSL', 'RRB_NTPC'], true);
const sharedQuestion = { exam_id: 'SSC_CHSL', subject: 'Mathematics', topic: 'Percentage', concept: sharedConcept, source_type: 'ADMIN_PRACTICE' };
assert.equal(isExamFitApprovedForExam(sharedQuestion, 'SSC_CHSL'), true);
const sharedAgain = examFitSharedConcept(sharedConcept, ['SSC_CHSL', 'RRB_NTPC'], true);
assert.equal((sharedAgain.match(/\|exam-fit-shared:RRB_NTPC\|/g) || []).length, 1,
  're-sharing a question must not duplicate eligibility markers');
assert.equal(isExamFitApprovedForExam(sharedQuestion, 'RRB_NTPC'), true,
  'an explicitly reviewed shared question can be used by more than one suitable exam');
assert.equal(isQuestionInTestExam(sharedQuestion, 'RRB_NTPC'), false,
  'multi-exam practice eligibility must not rewrite legacy saved-test exam ownership');
assert.equal(isExamFitApprovedForExam(sharedQuestion, 'UPSC_CSE'), false,
  'shared eligibility must be explicit, not inferred from similar exam labels');
assert.equal(isExamFitApprovedForExam({ ...sharedQuestion, topic: 'Differential Calculus' }, 'RRB_NTPC'), false,
  'target exam hard exclusions still apply to shared questions');
assert.equal(isExamFitApprovedForExam({ ...sharedQuestion, concept: 'Percentage' }, 'RRB_NTPC'), false,
  'unreviewed questions cannot be shared');
assert.match(examFitSql('q', 'RRB_NTPC'), /exam-fit-shared:RRB_NTPC/);
assert.throws(() => examFitSql('q; DROP TABLE questions', 'UPSC_CSE'), /Invalid SQL alias/);
assert.throws(() => examFitSql('q', 'bad-id'), /Invalid target exam ID/);
console.log('PASS exam-fit policy: exact exam, reviewed/verified gate and hard syllabus exclusions');
