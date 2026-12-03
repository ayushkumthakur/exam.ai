'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { EXAMS, TOPICS, syllabusFor } = require('../data/catalog');
const { buildPriorityQuestionBank } = require('../data/priority_question_bank');
const upsc = require('../content/upsc_cse_batch1.json');
const chsl = require('../content/ssc_chsl_similar_practice_papers_2025.json');
const report = require('../data/exam_question_fit_audit.json');

const byId = id => EXAMS.find(exam => exam.id === id);
assert.ok(byId('UPSC_CSE'), 'UPSC CSE Prelims must be in catalog');
assert.ok(byId('SSC_CHSL'), 'SSC CHSL Tier-I must be in catalog');
assert.ok(byId('RRB_NTPC'), 'RRB NTPC CBT-1 must be in catalog');

// Catalog subject allocations must match the exam paper sections.
for (const id of ['UPSC_CSE','SSC_CHSL','RRB_NTPC']) {
  const exam = byId(id);
  assert.ok(exam.pattern.sections.length > 0, id + ' must define paper sections');
  for (const section of exam.pattern.sections) {
    assert.ok(TOPICS[section.subject], id + ' section must have a topic tree: ' + section.subject);
  }
}

// UPSC CSE is explicitly the Prelims GS-I MCQ account. World History is Mains GS-I,
// so source rows must not become visible as Prelims questions.
const worldHistory = upsc.questions.filter(q => q.subject === 'History' && q.topic === 'World History');
assert.ok(worldHistory.length >= 2, 'audit fixture should retain the two identified Mains-only examples');
const upscPrelimsHistory = syllabusFor(byId('UPSC_CSE')).find(s => s.subject === 'History');
assert.ok(upscPrelimsHistory, 'UPSC CSE Prelims must retain its History section');
assert.ok(!upscPrelimsHistory.topics.includes('World History'),
  'World History must not be exposed by the UPSC CSE Prelims syllabus filter');

// CHSL imported sets are similar practice, not official SSC question papers.
// Keep explicit date/shift conflicts and temporal inconsistencies visible for review.
assert.equal(chsl.exam_id, 'SSC_CHSL');
assert.equal(chsl.source_type, 'ADMIN_PRACTICE');
assert.equal(chsl.papers.reduce((n,p) => n + p.questions.length, 0), 294);
const paperLabels = chsl.papers.map(p => String(p.label || ''));
assert.ok(paperLabels.some(label => /filename.*printed header/i.test(label)),
  'conflicting filename/printed-header labels must remain disclosed');
const futureDated = chsl.papers.flatMap(p => p.questions.map(q => ({paper:p,q})))
  .filter(({paper,q}) => /December 2025/i.test(q.text || '') && /Nov 2025/i.test(paper.label || ''));
assert.ok(futureDated.length >= 1, 'November 2025-labelled set must flag its December 2025 event question');

// NTPC now has a small curated reviewed layer in the priority bank; keep it explicitly exam-scoped.
const priority = buildPriorityQuestionBank(EXAMS, TOPICS);
const ntpcPriority = priority.filter(q => q.exam_id === 'RRB_NTPC');
assert.ok(ntpcPriority.length >= 7, 'NTPC priority bank must retain its curated reviewed questions');
assert.ok(ntpcPriority.every(q => q.source_type === 'ADMIN_PRACTICE'), 'NTPC reviewed originals must remain practice, not verified PYQs');
assert.ok(ntpcPriority.every(q => TOPICS[q.subject]?.includes(q.topic)), 'NTPC reviewed questions must stay within its syllabus');
for (const q of priority.filter(q => ['UPSC_CSE','SSC_CHSL'].includes(q.exam_id))) {
  assert.equal(q.source_type, 'ADMIN_PRACTICE');
  assert.equal(q.pyq_year ?? null, null);
}
assert.equal(report.safety.student_data_modified, false);
assert.equal(report.safety.question_rows_deleted_or_rewritten, false);
assert.equal(report.safety.verified_pyq_labels_added, 0);
assert.ok(report.limitations.some(s => /Production SQLite/.test(s)));
console.log('Exam question-fit audit checks passed: UPSC scope, CHSL provenance/date conflict, NTPC dedicated-bank gap.');
