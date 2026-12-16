'use strict';

const GROUP_SEPARATOR = '\u0000';

// Normalize stems without discarding meaningful Unicode letters or combining marks.
function normalizeQuestionStem(value) {
  return String(value || '').normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function normalizeQuestionOptions(options) {
  if (!Array.isArray(options) || !options.length) return '';
  return options.map(option => String(option ?? '').normalize('NFKC').toLowerCase()
    .replace(/\s+/g, ' ').trim()).sort().join('\u001f');
}

function vocabularyTarget(question) {
  const text = String(question?.text || '');
  const isEnglishVocabulary = /english|vocab/i.test(String(question?.subject || '') + ' ' + String(question?.topic || ''));
  const asksForMeaning = /synonym|closest in meaning|nearest in meaning|same meaning/i.test(text);
  if (!isEnglishVocabulary || !asksForMeaning) return '';

  const open = '<u>', close = '</u>';
  const openAt = text.toLowerCase().indexOf(open);
  const closeAt = openAt < 0 ? -1 : text.toLowerCase().indexOf(close, openAt + open.length);
  const marked = openAt >= 0 && closeAt > openAt ? text.slice(openAt + open.length, closeAt) : '';
  const metadata = question?.underlined_word || question?.underline_word ||
    question?.target_word || question?.highlight_word || question?.formatting?.underlined_word;
  const explicit = String(metadata || marked || '').trim();
  if (explicit) return normalizeQuestionStem(explicit);

  const match = text.match(/(?:synonym|closest in meaning|nearest in meaning|same meaning)\s+(?:of|to)\s+(?:the word\s+)?[“"']?([\p{L}][\p{L}'-]*)/iu);
  const target = normalizeQuestionStem(match?.[1] || '');
  return ['the', 'word', 'following', 'given', 'underlined', 'highlighted'].includes(target) ? '' : target;
}

function findDuplicateQuestionGroups(questions) {
  const grouped = new Map();
  for (const question of questions || []) {
    const stem = normalizeQuestionStem(question?.text);
    const target = vocabularyTarget(question);
    const options = normalizeQuestionOptions(question?.options);
    const identity = target ? 'vocabulary:' + target : (stem ? 'stem:' + stem + '\u0001options:' + options : '');
    if (!identity) continue;
    const key = [String(question?.exam_id || ''), String(question?.subject || ''), identity].join(GROUP_SEPARATOR);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(question);
  }
  return [...grouped.entries()]
    .filter(([, items]) => items.length > 1)
    .map(([key, items]) => {
      const [examId, subject, identity] = key.split(GROUP_SEPARATOR);
      return { examId, subject, identity, text: items[0]?.text || '', questions: items };
    })
    .sort((a, b) => b.questions.length - a.questions.length || a.examId.localeCompare(b.examId) || a.subject.localeCompare(b.subject));
}

module.exports = { normalizeQuestionStem, normalizeQuestionOptions, findDuplicateQuestionGroups, vocabularyTarget };
