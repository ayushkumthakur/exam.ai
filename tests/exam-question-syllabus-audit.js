'use strict';
const assert = require('node:assert/strict');
const { EXAMS, TOPICS, syllabusFor } = require('../data/catalog');
const { buildPriorityQuestionBank } = require('../data/priority_question_bank');
const { buildCatalogQuestionBank } = require('../data/catalog_question_bank');
const { buildExamQuestionBank } = require('../data/question_bank');
const SEED = require('../data/seed_questions');
const EXPANDED = require('../data/expanded_question_bank');
const CSAT = require('../data/csat_questions');
const audit = require('../data/exam_question_audit.json');

const upsc = EXAMS.find(x => x.id === 'UPSC_CSE');
const csat = EXAMS.find(x => x.id === 'UPSC_CSAT');
assert.ok(upsc && csat, 'UPSC Prelims GS-I and CSAT Paper II must exist');
const upscHistory = syllabusFor(upsc).find(s => s.subject === 'History');
assert.ok(upscHistory);
assert.ok(!upscHistory.topics.includes('World History'),
  'UPSC CSE Prelims must not expose the Mains World History topic');

const csatSyllabus = syllabusFor(csat);
assert.ok(csatSyllabus.find(s => s.subject === 'Reasoning').topics.includes('Logical Reasoning'));
assert.ok(csatSyllabus.find(s => s.subject === 'English').topics.includes('Comprehension'));
assert.ok(csatSyllabus.find(s => s.subject === 'English').topics.includes('Reading Comprehension'));

const priority = buildPriorityQuestionBank(EXAMS, TOPICS);
const catalog = buildCatalogQuestionBank(EXAMS, TOPICS, SEED, EXPANDED);
const mapped = buildExamQuestionBank(EXAMS, TOPICS, SEED, EXPANDED);
for (const [name, rows] of [['priority', priority], ['catalog', catalog], ['mapped', mapped]]) {
  for (const q of rows) {
    assert.equal(q.source_type, 'ADMIN_PRACTICE', name + ' must not fabricate PYQ provenance');
    assert.equal(q.pyq_year ?? null, null);
    assert.equal(q.source_ref ?? null, null);
  }
}
for (const q of CSAT) {
  assert.ok(['Reasoning', 'English'].includes(q.subject));
  assert.ok(q.text && Array.isArray(q.options) && q.options.length === 4);
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
}
assert.equal(audit.safety.pyq_labels_promoted, 0);
assert.equal(audit.safety.student_data_modified, false);
assert.equal(audit.safety.question_rows_deleted_or_rewritten, false);
assert.equal(audit.confirmed_findings.find(x => x.id === 'SEMANTIC_CONTENT_REVIEW').status, 'pending_manual_item_review');
console.log('PASS exam syllabus visibility, CSAT topic mapping, question shape and PYQ provenance safety.');
