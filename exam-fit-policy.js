'use strict';

const { isVerifiedPyq, VERIFIED_PYQ_WHERE } = require('./pyq-record-policy');

const EXAM_FIT_REVIEW_PREFIX = 'Exam-realism reviewed:';

// Definite stage/syllabus exclusions. CSAT is a separate UPSC paper; these
// GS-I exclusions must never leak into UPSC_CSE Prelims, even if mis-tagged.
const EXAM_FIT_HARD_EXCLUSIONS = {
  UPSC_CSE: {
    subjects: ['Quantitative Aptitude', 'Reasoning', 'English'],
    topicsBySubject: { History: ['World History'] }
  },
  // NTPC Mathematics covers school-level arithmetic, elementary algebra,
// geometry, trigonometry and statistics, not degree-level mathematics.
  RRB_NTPC: {
    topicsBySubject: {
      Mathematics: [
        'Differential Calculus',
        'Integral Calculus',
        'Vector Algebra',
        'Matrices & Determinants',
        'Complex Numbers',
        'Binomial Theorem'
      ]
    }
  }
};

function examFitHardExclusionSql(alias) {
  const clauses = [];
  for (const [examId, rule] of Object.entries(EXAM_FIT_HARD_EXCLUSIONS)) {
    const checks = [];
    if (rule.subjects && rule.subjects.length) {
      checks.push(`${alias}.subject IN (${rule.subjects.map(x => "'" + x.replace(/'/g, "''") + "'").join(',')})`);
    }
    for (const [subject, topics] of Object.entries(rule.topicsBySubject || {})) {
      checks.push(`(${alias}.subject='${subject.replace(/'/g, "''")}' AND ${alias}.topic IN (${topics.map(x => "'" + x.replace(/'/g, "''") + "'").join(',')}))`);
    }
    if (checks.length) clauses.push(`(${alias}.exam_id='${examId}' AND (${checks.join(' OR ')}))`);
  }
  return clauses.length ? `NOT (${clauses.join(' OR ')})` : '1=1';
}

// Only item-level reviewed questions and fully source-verified PYQs enter normal
// Practice and Mock selection. Exact exam ID and hard syllabus exclusions apply.
function examFitSql(alias = 'q') {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(alias)) throw new Error('Invalid SQL alias');
  return `${alias}.exam_id=? AND ${examFitHardExclusionSql(alias)} AND (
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

function isQuestionInTestExam(record, examId) {
  return !!record && !!String(examId || '').trim() && record.exam_id === examId;
}

function isExamFitApproved(record) {
  if (!record || !String(record.exam_id || '').trim()) return false;
  const rule = EXAM_FIT_HARD_EXCLUSIONS[record.exam_id];
  if (rule) {
    if ((rule.subjects || []).includes(record.subject)) return false;
    if ((rule.topicsBySubject || {})[record.subject]?.includes(record.topic)) return false;
  }
  if (isVerifiedPyq(record)) return true;
  return typeof record.concept === 'string' &&
    record.concept.startsWith(EXAM_FIT_REVIEW_PREFIX);
}

module.exports = {
  EXAM_FIT_REVIEW_PREFIX,
  EXAM_FIT_HARD_EXCLUSIONS,
  examFitSql,
  examFitConcept,
  isExamFitApproved,
  isQuestionInTestExam
};
