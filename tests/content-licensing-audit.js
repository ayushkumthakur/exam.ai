'use strict';
// Regression tests for content-licensing-audit.js, the classifier behind
// /api/admin/content-licensing-audit. This endpoint exists to let an admin see,
// before ever turning on payments, which question content this app authored
// itself or pulled straight from an official government paper (safe to sell)
// versus which content was reproduced from a named third-party coaching site's
// own compilation (REVIEWED_ANSWERS -- fine for free practice use, a licensing
// risk if resold without that site's permission).
const assert = require('node:assert/strict');
const { auditContentLicensing, extractThirdPartyDomains } = require('../content-licensing-audit');

// --- domain extraction ---
assert.deepEqual(
  extractThirdPartyDomains("sourced from bharatnotes.com and clearias.com, not upsc.gov.in"),
  ['bharatnotes.com', 'clearias.com'],
  'must extract named coaching-site domains and drop an official .gov.in domain entirely, not leave a stray "gov.in" fragment'
);
assert.deepEqual(extractThirdPartyDomains('transcribed from the user-provided PDF'), [],
  'a provenance note naming no website must yield no domains');
assert.deepEqual(extractThirdPartyDomains('cross-checked against ssc.nic.in'), [],
  'an official .nic.in domain must also be excluded, the same as .gov.in');
assert.deepEqual(extractThirdPartyDomains(''), [], 'an empty/missing provenance note must not throw and must yield no domains');

// --- full audit: a representative mix of source types and memory papers ---
const counts = [
  { source_type: 'ADMIN_PRACTICE', c: 100 },
  { source_type: 'VERIFIED_PYQ', c: 20 },
  { source_type: 'REVIEWED_PRACTICE', c: 10 },
  { source_type: 'REVIEWED_ANSWERS', c: 5 },
  { source_type: 'SOME_FUTURE_TYPE', c: 2 },
];
const memoryPapers = [
  {
    exam_id: 'UPSC_CSE',
    paper: { id: 'PAPER_A', label: 'Paper A' },
    questions: [1, 2, 3],
    provenance_note: 'Sourced from bharatnotes.com and clearias.com, not from upsc.gov.in directly.'
  },
  {
    exam_id: 'SSC_CHSL',
    paper: { id: 'PAPER_B', label: 'Paper B' },
    questions: [1, 2],
    provenance_note: 'Transcribed from the user-provided PDF. Not an official SSC paper.'
  },
];
const result = auditContentLicensing(counts, memoryPapers);

assert.equal(result.summary.totalQuestions, 137, 'totalQuestions must sum every source_type row, including an unrecognised future one');
assert.equal(result.summary.safeToMonetizeCount, 130, 'safeToMonetizeCount must sum ADMIN_PRACTICE + VERIFIED_PYQ + REVIEWED_PRACTICE (100+20+10), excluding REVIEWED_ANSWERS and any unclassified type');
assert.equal(result.summary.thirdPartySourcedCount, 5, 'thirdPartySourcedCount must equal the REVIEWED_ANSWERS count');
assert.deepEqual(result.summary.unclassifiedSourceTypes, ['SOME_FUTURE_TYPE'], 'a source_type this classifier does not yet recognise must be called out explicitly rather than silently counted as safe');

assert.equal(result.memoryPapers.length, 2);
const paperA = result.memoryPapers.find(p => p.paper_id === 'PAPER_A');
assert.deepEqual(paperA.third_party_domains, ['bharatnotes.com', 'clearias.com']);
assert.equal(paperA.provenance_describes_a_pdf_of_unstated_origin, false, 'a paper that names its source domains must not also be flagged as an unstated-origin PDF');
const paperB = result.memoryPapers.find(p => p.paper_id === 'PAPER_B');
assert.deepEqual(paperB.third_party_domains, []);
assert.equal(paperB.provenance_describes_a_pdf_of_unstated_origin, true, 'a paper transcribed from a PDF with no named source website must be flagged for manual provenance review');

// --- guard against this app's real content silently losing its documented provenance ---
const { MEMORY_PAPERS } = require('../data/memory_papers');
const realCounts = [{ source_type: 'ADMIN_PRACTICE', c: 1 }, { source_type: 'REVIEWED_ANSWERS', c: 1 }];
const real = auditContentLicensing(realCounts, MEMORY_PAPERS);
const gs1 = real.memoryPapers.find(p => p.paper_id === 'UPSC_CSE_MEMORY_2026_GS1');
assert.ok(gs1, 'the real UPSC GS1 memory paper must appear in the audit');
assert.deepEqual(gs1.third_party_domains.sort(), ['bharatnotes.com', 'clearias.com'],
  'the real UPSC GS1 paper must report exactly its two known third-party source domains, with no stray fragment like a bare "gov.in"');
for (const paper of real.memoryPapers) {
  assert.ok(paper.third_party_domains.length > 0 || paper.provenance_describes_a_pdf_of_unstated_origin,
    `memory paper ${paper.paper_id} must either name its third-party source domain(s) or be flagged as an unstated-origin PDF -- it cannot silently report neither`);
}

console.log('PASS content-licensing-audit: domain extraction, source-type classification, and real memory-paper provenance all report correctly.');
