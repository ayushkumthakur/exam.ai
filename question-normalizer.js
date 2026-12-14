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

function vocabularyTarget(question) {
  const text = String(question?.text || '');
  const open = '<u>', close = '</u>';
  const openAt = text.toLowerCase().indexOf(open);
  const closeAt = openAt < 0 ? -1 : text.toLowerCase().indexOf(close, openAt + open.length);
  const marked = openAt >= 0 && closeAt > openAt ? text.slice(openAt + open.length, closeAt) : '';
  const metadata = question?.underlined_word || question?.underline_word ||
    question?.target_word || question?.highlight_word || question?.formatting?.underlined_word;
  const explicit = String(metadata || marked || '').trim();
  if (explicit) return normalizeQuestionStem(explicit);
  if (!/english|vocab/i.test(String(question?.subject || '') + ' ' + String(question?.topic || ''))) return '';
  const match = text.match(/(?:synonym|closest in meaning|nearest in meaning|same meaning)\s+(?:of|to)\s+(?:the word\s+)?[“"']?([\p{L}][\p{L}'-]*)/iu);
  return match ? normalizeQuestionStem(match[1]) : '';
}

function findDuplicateQuestionGroups(questions) {
  const grouped = new Map();
  for (const question of questions || []) {
    const stem = normalizeQuestionStem(question?.text);
    const target = vocabularyTarget(question);
    const identity = target ? 'vocabulary:' + target : stem;
    if (!identity) continue;
    const key = [String(question?.exam_id || ''), String(question?.subject || ''), identity].join('\\u0000');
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

module.exports = { normalizeQuestionStem, findDuplicateQuestionGroups, vocabularyTarget };
