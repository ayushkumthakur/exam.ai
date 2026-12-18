'use strict';

const { isVerifiedPyq, VERIFIED_PYQ_WHERE } = require('./pyq-record-policy');

const EXAM_FIT_REVIEW_PREFIX = 'Exam-realism reviewed:';
const EXAM_FIT_SHARED_MARKER = '|exam-fit-shared:';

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

// Only item-level reviewed questions (including REVIEWED_PRACTICE), fully source-verified
// PYQs, and admin-curated practice content enter normal Practice and Mock selection. ADMIN_PRACTICE is
// human/admin-authored (not arbitrary user or raw AI output) and goes through its
// own provenance/schema checks before being added, so it is trusted the same way
// VERIFIED_PYQ is, without needing the per-item AI independent-review marker that
// AI_GENERATED questions require. Exact exam ID and hard syllabus exclusions apply.
function examFitSql(alias = 'q', targetExamId) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(alias)) throw new Error('Invalid SQL alias');
  const examId = String(targetExamId || '');
  if (!/^[A-Z0-9_]+$/.test(examId)) throw new Error('Invalid target exam ID');
  const rule = EXAM_FIT_HARD_EXCLUSIONS[examId];
  const checks = [];
  if (rule?.subjects?.length) checks.push(`${alias}.subject IN (${rule.subjects.map(x => "'" + x.replace(/'/g, "''") + "'").join(',')})`);
  for (const [subject, topics] of Object.entries(rule?.topicsBySubject || {})) {
    checks.push(`(${alias}.subject='${subject.replace(/'/g, "''")}' AND ${alias}.topic IN (${topics.map(x => "'" + x.replace(/'/g, "''") + "'").join(',')}))`);
  }
  const exclusions = checks.length ? `NOT (${checks.join(' OR ')}) AND` : '';
  return `(${alias}.exam_id=? OR ${alias}.concept LIKE '%${EXAM_FIT_SHARED_MARKER}${examId}|%') AND ${exclusions} (
    ${alias}.concept LIKE '${EXAM_FIT_REVIEW_PREFIX}%'
    OR ${alias}.source_type='ADMIN_PRACTICE'
    OR ${alias}.id IN (SELECT id FROM questions WHERE ${VERIFIED_PYQ_WHERE})
  )`;
}


function practiceExamFitSql(alias = 'q', targetExamId) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(alias)) throw new Error('Invalid SQL alias');
  const examId = String(targetExamId || '');
  if (!/^[A-Z0-9_]+$/.test(examId)) throw new Error('Invalid target exam ID');
  const shared = ['SSC_CHSL', 'RRB_NTPC'].includes(examId)
    ? (examId === 'SSC_CHSL' ? 'RRB_NTPC' : 'SSC_CHSL') : null;
  const ids = shared ? [examId, shared] : [examId];
  const rule = EXAM_FIT_HARD_EXCLUSIONS[examId];
  const checks = [];
  if (rule?.subjects?.length) checks.push(`${alias}.subject IN (${rule.subjects.map(x => "'" + x.replace(/'/g, "''") + "'").join(',')})`);
  for (const [subject, topics] of Object.entries(rule?.topicsBySubject || {})) {
    checks.push(`(${alias}.subject='${subject.replace(/'/g, "''")}' AND ${alias}.topic IN (${topics.map(x => "'" + x.replace(/'/g, "''") + "'").join(',')}))`);
  }
  const exclusions = checks.length ? `NOT (${checks.join(' OR ')}) AND` : '';
  return { sql: `(${alias}.exam_id IN (${ids.map(() => '?').join(',')}) AND ${exclusions} 1=1)`, params: ids };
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

function examFitSharedConcept(concept, examIds, reviewed) {
  if (reviewed !== true || !Array.isArray(examIds)) return String(concept || '');
  const ids = [...new Set(examIds.map(id => String(id || '').trim()).filter(id => /^[A-Z0-9_]+$/.test(id)))];
  if (!ids.length) return String(concept || '');
  const value = String(concept || '').trim();
  const base = value.startsWith(EXAM_FIT_REVIEW_PREFIX) ? value : examFitConcept(value, true);
  const withoutMarkers = base.replace(/\s*\|exam-fit-shared:[A-Z0-9_]+\|/g, '').trim();
  return withoutMarkers + ' ' + ids.map(id => EXAM_FIT_SHARED_MARKER + id + '|').join(' ');
}

function isExamFitHardExcluded(record, targetExamId) {
  if (!record) return true;
  const rule = EXAM_FIT_HARD_EXCLUSIONS[targetExamId];
  if (!rule) return false;
  if ((rule.subjects || []).includes(record.subject)) return true;
  return !!(rule.topicsBySubject || {})[record.subject]?.includes(record.topic);
}

function isExamFitApprovedForExam(record, targetExamId) {
  if (!record || !String(targetExamId || '').trim()) return false;
  const shared = typeof record.concept === 'string' && record.concept.includes(EXAM_FIT_SHARED_MARKER + targetExamId + '|');
  if (record.exam_id !== targetExamId && !shared) return false;
  const rule = EXAM_FIT_HARD_EXCLUSIONS[targetExamId];
  if (rule) {
    if ((rule.subjects || []).includes(record.subject)) return false;
    if ((rule.topicsBySubject || {})[record.subject]?.includes(record.topic)) return false;
  }
  if (isVerifiedPyq(record)) return true;
  if (record.source_type === 'ADMIN_PRACTICE') return true;
  return typeof record.concept === 'string' &&
    record.concept.startsWith(EXAM_FIT_REVIEW_PREFIX);
}

function isExamFitApproved(record) {
  return !!record && isExamFitApprovedForExam(record, record.exam_id);
}

module.exports = {
  EXAM_FIT_REVIEW_PREFIX,
  EXAM_FIT_SHARED_MARKER,
  EXAM_FIT_HARD_EXCLUSIONS,
  isExamFitHardExcluded,
  examFitSql,
  practiceExamFitSql,
  examFitConcept,
  examFitSharedConcept,
  isExamFitApproved,
  isExamFitApprovedForExam,
  isQuestionInTestExam
};
