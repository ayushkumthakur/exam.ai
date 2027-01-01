'use strict';

const MEMORY_PAPERS = Object.freeze([
  require('../content/ssc_chsl_memory_03dec2026_english.json'),
  require('../content/ssc_chsl_memory_04dec2026_english.json'),
  require('../content/ssc_chsl_memory_04dec2026_quant.json'),
  require('../content/upsc_cse_memory_2026_gs1.json')
]);

function findMemoryPaper(examId, paperId) {
  return MEMORY_PAPERS.find(item => item.exam_id === examId && item.paper.id === paperId) || null;
}

function listMemoryPapers(examId) {
  return MEMORY_PAPERS
    .filter(item => item.exam_id === examId)
    .map(item => ({
      id: item.paper.id,
      label: item.paper.label,
      subject: item.paper.subject,
      question_count: item.questions.length,
      source_question_count: item.questions.length + item.paper.held_questions.length,
      full_paper_question_count: item.paper.total_questions_in_source,
      held_questions: item.paper.held_questions,
      minutes: item.paper.minutes || 15,
      provenance_note: item.provenance_note
    }));
}

module.exports = { MEMORY_PAPERS, findMemoryPaper, listMemoryPapers };
