'use strict';

const { isVerifiedPyq, VERIFIED_PYQ_WHERE } = require('./pyq-record-policy');

const EXAM_FIT_REVIEW_PREFIX = 'Exam-realism reviewed:';

// Only item-level reviewed questions and fully source-verified PYQs enter normal
// Practice and Mock selection. Exam ID is always exact; null/shared rows are excluded.
function examFitSql(alias = 'q') {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(alias)) throw new Error('Invalid SQL alias');
  return `${alias}.exam_id=? AND (
    ${alias}.concept LIKE '${EXAM_FIT_REVIEW_PREFIX}%'
    OR ${alias}.id IN (SELECT id FROM questions WHERE ${VERIFIED_PYQ_WHERE})
  )`;
}

function examFitConcept(concept, examFitReviewed) {
  const value = String(concept || '').trim();
  return examFitReviewed === true
    ? EXAM_FIT_REVIEW_PREFIX + ' AI independent answer-key and exam-fit review passed: ' + (value || 'exam scope checked')
    : value;
}

function isExamFitApproved(record) {
  if (!record || !String(record.exam_id || '').trim()) return false;
  if (isVerifiedPyq(record)) return true;
  return typeof record.concept === 'string' &&
    record.concept.startsWith(EXAM_FIT_REVIEW_PREFIX);
}

module.exports = { EXAM_FIT_REVIEW_PREFIX, examFitSql, examFitConcept, isExamFitApproved };
