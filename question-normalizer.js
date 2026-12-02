'use strict';

// Canonicalize question stems so duplicate detection works across punctuation,
// whitespace, Unicode scripts and compatibility characters. Include combining
// marks: many Indic letters are represented by a base letter plus a mark.
function normalizeQuestionStem(value) {
  return String(value || '').normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function findDuplicateQuestionGroups(questions) {
  const grouped = new Map();
  for (const question of questions || []) {
    const stem = normalizeQuestionStem(question?.text);
    if (!stem) continue;
    const key = [String(question?.exam_id || ''), String(question?.subject || ''), stem].join('\\u0000');
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(question);
  }
  return [...grouped.entries()]
    .filter(([, items]) => items.length > 1)
    .map(([key, items]) => ({
      examId: key.split('\\u0000')[0],
      subject: key.split('\\u0000')[1],
      text: items[0]?.text || '',
      questions: items
    }))
    .sort((a, b) => b.questions.length - a.questions.length || a.examId.localeCompare(b.examId) || a.subject.localeCompare(b.subject));
}

module.exports = { normalizeQuestionStem, findDuplicateQuestionGroups };
