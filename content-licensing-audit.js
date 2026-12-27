'use strict';

// Pure logic for /api/admin/content-licensing-audit: classifies this app's question
// content by commercial-licensing risk before any paid tier is introduced.
//
// "Safe to monetize" covers content this app authored itself (ADMIN_PRACTICE,
// AI_GENERATED, PYQ_PATTERN, REVIEWED_PRACTICE) or transcribed from an official
// government paper (VERIFIED_PYQ) -- a public record, not a third party's own
// creative work. REVIEWED_ANSWERS is the one source_type reproduced from a named
// coaching site's own compiled/annotated question set (see data/memory_papers.js);
// that's fine for a free, non-commercial practice tool, but reselling it without
// the source sites' permission carries real licensing/copyright exposure.
const SAFE_SOURCE_TYPES = ['VERIFIED_PYQ', 'ADMIN_PRACTICE', 'AI_GENERATED', 'PYQ_PATTERN', 'REVIEWED_PRACTICE'];
const THIRD_PARTY_SOURCE_TYPE = 'REVIEWED_ANSWERS';

// Matches a full dotted hostname ending in a common TLD (upsc.gov.in, bharatnotes.com,
// clearias.com, ...) rather than a bare trailing label, so a government subdomain like
// "upsc.gov.in" is captured and filtered out whole instead of leaving a stray "gov.in".
const DOMAIN_PATTERN = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|in|org|net)\b/gi;

function extractThirdPartyDomains(provenanceNote) {
  const found = [...String(provenanceNote || '').matchAll(DOMAIN_PATTERN)].map(m => m[0].toLowerCase());
  return [...new Set(found)].filter(host => !host.endsWith('.gov.in') && !host.endsWith('.nic.in'));
}

// `sourceTypeCounts` is an array of { source_type, c } rows (as returned by
// `SELECT source_type, COUNT(*) c FROM questions GROUP BY source_type`).
function auditContentLicensing(sourceTypeCounts, memoryPapers) {
  const bySourceType = Object.fromEntries((sourceTypeCounts || []).map(row => [row.source_type, row.c]));
  const safeCount = SAFE_SOURCE_TYPES.reduce((n, type) => n + (bySourceType[type] || 0), 0);
  const thirdPartyCount = bySourceType[THIRD_PARTY_SOURCE_TYPE] || 0;
  const unclassifiedSourceTypes = Object.keys(bySourceType)
    .filter(type => !SAFE_SOURCE_TYPES.includes(type) && type !== THIRD_PARTY_SOURCE_TYPE);

  const papers = (memoryPapers || []).map(paper => {
    const domains = extractThirdPartyDomains(paper.provenance_note);
    return {
      exam_id: paper.exam_id,
      paper_id: paper.paper.id,
      label: paper.paper.label,
      question_count: paper.questions.length,
      third_party_domains: domains,
      provenance_describes_a_pdf_of_unstated_origin: /user-provided PDF/.test(paper.provenance_note || '') && domains.length === 0,
      provenance_note: paper.provenance_note
    };
  });

  return {
    summary: {
      totalQuestions: (sourceTypeCounts || []).reduce((n, row) => n + row.c, 0),
      safeToMonetizeCount: safeCount,
      thirdPartySourcedCount: thirdPartyCount,
      unclassifiedSourceTypes
    },
    bySourceType,
    memoryPapers: papers,
    note: "safeToMonetizeCount covers questions this app authored itself (ADMIN_PRACTICE/AI_GENERATED/PYQ_PATTERN/REVIEWED_PRACTICE) or transcribed from an official government paper (VERIFIED_PYQ) -- these carry no third-party licensing exposure. thirdPartySourcedCount (REVIEWED_ANSWERS) was reproduced from named coaching-site compilations for free, non-commercial practice use; review each listed paper's source domains before including it in anything paid. A paper flagged provenance_describes_a_pdf_of_unstated_origin names no domain because it was transcribed from a PDF rather than a named website -- its actual source and licensing status needs manual confirmation before any commercial use."
  };
}

module.exports = { auditContentLicensing, extractThirdPartyDomains, SAFE_SOURCE_TYPES, THIRD_PARTY_SOURCE_TYPE };
