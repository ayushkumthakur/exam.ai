'use strict';
const assert = require('node:assert/strict');
const { selectDemoQuestions, validDemoOptions, questionFormat, demoTip, demoExplanation, hasMixedStatementTruth, normalizeText, isGenericConcept } = require('../demo-question-selection');
const { EXAMS, TOPICS, syllabusFor } = require('../data/catalog');
const { buildPriorityQuestionBank } = require('../data/priority_question_bank');

const sections = ['Polity','Geography','Economics','Environment','History','General Awareness'].map(subject => ({ subject }));
const make = (id, subject, text, answer = id % 4, options = null, topic = subject) => {
  const choices = options || ['Correct '+id,'Wrong A '+id,'Wrong B '+id,'Wrong C '+id];
  const correct = choices[0];
  choices[0] = choices[answer];
  choices[answer] = correct;
  return ({
  id, subject, topic, text, options: choices, answer, explanation: 'A question-specific explanation with enough detail to support the answer.',
  tip: 'Identify the concept being tested and eliminate options that contradict it.'
});
};
const candidates = [
  make(1,'Polity','With reference to a Money Bill, which statement is correct?'),
  make(2,'Geography','A rain-shadow region is most likely to occur on which side of a mountain range?',1),
  make(3,'Economics','If the repo rate rises, what is the most direct transmission effect?',2),
  make(4,'Environment','Which situation best illustrates biomagnification?',3),
  make(5,'History','The main political significance of the Gandhi–Irwin Pact was that it:',0),
  make(6,'General Awareness','The Finance Commission of India is constituted under which Article?',1),
  { ...make(7,'History','Consider the following statements:\n1. The Revolt of 1857 began at Meerut.\n2. The INC was founded in 1884.\n3. Quit India began in 1942.\nWhich statements are correct?',2), explanation:'Statement 1 is correct. Statement 2 is incorrect. Statement 3 is correct.' },
  { ...make(8,'History','Consider the following statements:\n1. The Revolt of 1857 began at Meerut.\n2. The Jallianwala Bagh massacre occurred in 1918.\n3. Quit India began in 1942.\nWhich statements are correct?',3), explanation:'Statement 1 is correct. Statement 2 is incorrect. Statement 3 is correct.' },
  make(9,'Polity','Which constitutional article establishes the Finance Commission?',0),
  make(10,'Geography','Match the following rivers with their drainage basins.',1),
  make(11,'Economics','Which statement best explains the difference between nominal and real GDP?',2),
  make(12,'Environment','Which is the correct example of a food-chain transfer?',3),
  make(13,'History','Which event is associated with the Cabinet Mission?',0),
  make(14,'General Awareness','Which of the following institutions is a constitutional body?',1),
  make(15,'Polity','Invalid option sample: which body is established by the Constitution? ',0,['Same',' same ','Third','Fourth'])
];

assert.equal(validDemoOptions(['A','B','C','D']), true);
assert.equal(validDemoOptions(['A',' a ','C','D']), false);
assert.equal(validDemoOptions(['A','B','C']), false);
assert.equal(questionFormat(candidates[6]), 'statement');
assert.equal(questionFormat(candidates[9]), 'match');
assert.equal(hasMixedStatementTruth(candidates[6]), true);

const selected = selectDemoQuestions(candidates, sections, 5);
assert.equal(selected.length, 5, 'returns exactly five valid questions');
assert.equal(new Set(selected.map(q => q.subject)).size, 5, 'covers five distinct subjects');
assert.ok(selected.every(q => validDemoOptions(q.options)), 'all selected questions have four unique options');
assert.ok(selected.every(q => Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4));
const allFacts = selected.flatMap(q => {
  const matches = [...q.text.matchAll(/^\s*(?:\(?\d+\)?[.)])\s*(.+?)\s*$/gm)];
  return matches.length ? matches.map(m => m[1].toLowerCase().replace(/[^a-z0-9 ]/g,'').trim()) : [];
});
assert.equal(new Set(allFacts).size, allFacts.length, 'numbered facts do not repeat in a quiz');
assert.equal(new Set(selected.map(q => q.demo_tip)).size, selected.length, 'exam tips are distinct within a quiz');
assert.ok(selected.some(q => q.demo_tip.includes(q.topic)), 'tips are topic-specific');
assert.equal(new Set(selected.map(q => q.concept || q.topic)).size, 5, 'concepts do not repeat within the quiz');
assert.ok(new Set(selected.map(q => q.answer)).size >= 3, 'correct answer positions are varied');
assert.equal(new Set(selected.map(q => q.options[q.answer].toLowerCase())).size, 5, 'correct answer text does not repeat');
assert.match(demoExplanation({ ...candidates[0], explanation: 'Review the stated concept and eliminate options using the underlying rule.' }), /The correct answer is/);

const duplicateConcept = selectDemoQuestions([
  { ...make(30,'Polity','Which constitutional provision applies?'), concept:'Constitutional bodies' },
  { ...make(31,'History','Which event occurred first?'), concept:'Constitutional bodies' }
], [{subject:'Polity'},{subject:'History'}], 2);
assert.equal(duplicateConcept.length, 0, 'repeated concepts are not allowed even across subjects');

const priorityBank = buildPriorityQuestionBank(EXAMS, TOPICS);
for (const examId of ['UPSC_CSE','SSC_CGL']) {
  const exam = EXAMS.find(item => item.id === examId);
  const realCandidates = priorityBank.filter(question => question.exam_id === examId).map((question, index) => ({ ...question, id: index + 1 }));
  const realSet = selectDemoQuestions(realCandidates, syllabusFor(exam), 5);
  assert.equal(realSet.length, 5, examId + ' priority bank can produce five demo questions');
  assert.equal(new Set(realSet.map(question => question.subject)).size, Math.min(5, syllabusFor(exam).length), examId + ' sample covers every available subject before repeating one');
  assert.ok(realSet.every(question => validDemoOptions(question.options)), examId + ' sample has four unique options per question');
  assert.equal(new Set(realSet.map(question => question.text.toLowerCase().trim())).size, 5, examId + ' sample has no repeated question stems');
  assert.equal(new Set(realSet.map(question => question.options[question.answer].toLowerCase().trim())).size, 5, examId + ' sample has no repeated correct answer text');
  const specificConcepts = realSet.map(question => normalizeText(question.concept || question.topic)).filter(concept => concept && !isGenericConcept(concept));
  assert.equal(new Set(specificConcepts).size, specificConcepts.length, examId + ' sample has no repeated specific concepts');
  assert.ok(new Set(realSet.map(question => question.answer)).size >= 3, examId + ' sample varies correct answer positions');
  assert.ok(new Set(realSet.map(question => questionFormat(question))).size >= 2, examId + ' sample mixes question formats');
  const statementFacts = realSet.flatMap(question => [...question.text.matchAll(/^\s*(?:\(?\d+\)?[.)])\s*(.+?)\s*$/gm)].map(match => match[1].toLowerCase().trim()));
  assert.equal(new Set(statementFacts).size, statementFacts.length, examId + ' sample does not repeat numbered statements');
  assert.equal(new Set(realSet.map(question => question.demo_tip)).size, 5, examId + ' sample has distinct tips');
  console.log('PASS ' + examId + ' demo sample:', realSet.map(question => question.subject + '/' + questionFormat(question) + '/answer-' + String.fromCharCode(65 + question.answer)).join(', '));
}

const badOnly = selectDemoQuestions([candidates[14]], [{subject:'Polity'}], 1);
assert.equal(badOnly.length, 0, 'duplicate options are rejected rather than displayed');
const tipSet = new Set();
assert.notEqual(demoTip(candidates[0], tipSet), demoTip(candidates[0], tipSet));

console.log('PASS demo question selection: subject diversity, statement deduplication, option uniqueness, format detection and distinct topic-specific tips.');
