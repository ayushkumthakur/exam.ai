'use strict';

function normalizeText(value) {
  return String(value ?? '').toLocaleLowerCase('en').replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/[^\p{L}\p{N}%]+/gu, ' ')
    .replace(/\s+/g, ' ').trim();
}

function questionFacts(question) {
  const text = String(question?.text || '');
  const statements = [...text.matchAll(/^\s*(?:\(?\d+\)?[.)])\s*(.+?)\s*$/gm)]
    .map(match => normalizeText(match[1])).filter(Boolean);
  return statements.length ? statements : [normalizeText(text)];
}

function hasMixedStatementTruth(question) {
  const explanation = String(question?.explanation || '');
  return /statement\s*\d+\s+is\s+correct/i.test(explanation) && /statement\s*\d+\s+is\s+incorrect/i.test(explanation);
}

function validDemoOptions(options) {
  if (!Array.isArray(options) || options.length !== 4) return false;
  const normalized = options.map(option => String(option ?? '').trim().toLocaleLowerCase('en'));
  return normalized.every(Boolean) && new Set(normalized).size === 4;
}

function questionFormat(question) {
  const text = String(question?.text || '');
  if (/consider the following statements|which statements? (?:given above )?(?:is|are) correct|statements?\s*:\s*\(?1\)?/i.test(text)) return 'statement';
  if (/match (?:the following|list)|correctly matched|match list|which pairs?/i.test(text)) return 'match';
  if (/most likely|best describes|best explains|most directly|immediate effect|which inference|best illustrates|why does|what is the principle/i.test(text)) return 'conceptual';
  return 'direct';
}

function isGenericTip(tip) {
  return !tip || tip.trim().length < 24 ||
    /identify the concept being tested|evaluate each statement independently|review the stated concept|check meaning and grammatical fit|read the passage or condition carefully/i.test(tip);
}

function demoTip(question, usedTips = new Set()) {
  const existing = String(question?.tip || '').trim();
  if (!isGenericTip(existing) && !usedTips.has(existing.toLocaleLowerCase())) {
    usedTips.add(existing.toLocaleLowerCase());
    return existing;
  }
  const topic = String(question?.topic || question?.subject || 'this topic').trim();
  const format = questionFormat(question);
  const suggestions = {
    statement: `For ${topic}, verify every numbered claim independently; one incorrect clause changes the combination.`,
    match: `For ${topic}, check each pair against its defining feature before eliminating an option.`,
    conceptual: `For ${topic}, identify the principle behind the situation and test the cause-and-effect link.`,
    direct: `For ${topic}, recall the precise fact and distinguish it from closely related terms or institutions.`
  };
  let tip = suggestions[format];
  let suffix = 2;
  while (usedTips.has(tip.toLocaleLowerCase())) tip = suggestions[format].replace(/\.$/, ` (review point ${suffix++}).`);
  usedTips.add(tip.toLocaleLowerCase());
  return tip;
}

function demoExplanation(question) {
  const existing = String(question?.explanation || '').trim();
  if (existing.length >= 40 && !/review the stated concept|review the concept and eliminate options|underlying rule/i.test(existing)) return existing;
  const options = Array.isArray(question?.options) ? question.options : [];
  const correct = options[Number(question?.answer)] || 'the selected correct option';
  const concept = String(question?.concept || question?.topic || question?.subject || 'the tested concept').trim();
  const notes = {
    statement: 'Evaluate every numbered statement independently before choosing the combination.',
    match: 'Verify each pairing against its defining feature; one incorrect pair rules out an option.',
    conceptual: 'Focus on the underlying principle and the direction of the cause-and-effect relationship.',
    direct: 'Recall the precise fact and distinguish it from related terms or institutions.'
  };
  return `The correct answer is “${correct}”. This tests ${concept}. ${notes[questionFormat(question)]}`;
}

function isGenericConcept(value) {
  return ['general','miscellaneous','other','general awareness','static gk','quantitative aptitude','mathematics','math','reasoning','english','general ability','general science','science','practice'].includes(value);
}

function selectDemoQuestions(candidates, sections, count = 5) {
  const rows = (Array.isArray(candidates) ? candidates : []).filter(question =>
    question && Number.isSafeInteger(Number(question.id)) && validDemoOptions(question.options) &&
    Number.isInteger(Number(question.answer)) && Number(question.answer) >= 0 && Number(question.answer) < 4 &&
    String(question.text || '').trim().length >= 12 &&
    (questionFormat(question) !== 'statement' || hasMixedStatementTruth(question))
  );
  const selected = [], usedStems = new Set(), usedFacts = new Set(), usedConcepts = new Set(), usedCorrectAnswers = new Set();
  const formatCounts = { conceptual: 0, direct: 0, match: 0, statement: 0 };
  const answerCounts = [0, 0, 0, 0], subjectCounts = new Map();
  const subjects = [...new Set((sections || []).map(section => section?.subject).filter(Boolean))];

  const canAdd = question => {
    const stem = normalizeText(question.text);
    if (!stem || usedStems.has(stem)) return false;
    const facts = questionFacts(question);
    const concept = normalizeText(question.concept || question.topic || '');
    const conceptIsGeneric = isGenericConcept(concept);
    const correctAnswer = normalizeText(question.options[Number(question.answer)]);
    return facts.length && facts.every(fact => fact && !usedFacts.has(fact)) &&
      (!concept || conceptIsGeneric || !usedConcepts.has(concept)) &&
      correctAnswer && !usedCorrectAnswers.has(correctAnswer);
  };
  const add = question => {
    const format = questionFormat(question);
    selected.push(question);
    usedStems.add(normalizeText(question.text));
    questionFacts(question).forEach(fact => usedFacts.add(fact));
    const concept = normalizeText(question.concept || question.topic || '');
    if (concept && !isGenericConcept(concept)) usedConcepts.add(concept);
    usedCorrectAnswers.add(normalizeText(question.options[Number(question.answer)]));
    formatCounts[format]++;
    answerCounts[Number(question.answer)]++;
    subjectCounts.set(question.subject, (subjectCounts.get(question.subject) || 0) + 1);
  };
  const best = pool => pool.filter(canAdd).sort((a, b) => {
    const fa = questionFormat(a), fb = questionFormat(b);
    const formatDelta = formatCounts[fa] - formatCounts[fb];
    if (formatDelta) return formatDelta;
    const answerDelta = answerCounts[Number(a.answer)] - answerCounts[Number(b.answer)];
    if (answerDelta) return answerDelta;
    return (subjectCounts.get(a.subject) || 0) - (subjectCounts.get(b.subject) || 0);
  })[0];

  // First pass: cover distinct syllabus subjects before adding a second question
  // from any subject. This prevents a large History/GA pool dominating a demo.
  for (const subject of subjects) {
    if (selected.length >= count) break;
    const candidate = best(rows.filter(question => question.subject === subject));
    if (candidate) add(candidate);
  }
  // Second pass: balance question formats, answer positions and remaining subjects.
  while (selected.length < count) {
    const candidate = best(rows.filter(question => (subjectCounts.get(question.subject) || 0) ===
      Math.min(...[...new Set(rows.map(row => row.subject))].map(subject => subjectCounts.get(subject) || 0))));
    if (!candidate) break;
    add(candidate);
  }
  // If subject balancing exhausted its pool, use any remaining valid unique item.
  while (selected.length < count) {
    const candidate = best(rows);
    if (!candidate) break;
    add(candidate);
  }
  if (selected.length !== count) return [];
  const usedTips = new Set();
  return selected.map(question => ({ ...question, demo_tip: demoTip(question, usedTips) }));
}

module.exports = { normalizeText, validDemoOptions, questionFormat, demoTip, demoExplanation, hasMixedStatementTruth, isGenericConcept, selectDemoQuestions };
