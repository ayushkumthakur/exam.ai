'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { EXAMS, TOPICS } = require('../data/catalog');
const { QUESTIONS } = require('../data/rrb_ntpc_ug_bank');
const { difficultyProfileForExam, difficultyTargets, findDuplicateQuestionStems } = require('../paper-blueprint');

const exam = EXAMS.find(x => x.id === 'RRB_NTPC');
assert.ok(exam, 'RRB NTPC UG exam must exist');
assert.equal(exam.name, 'RRB NTPC Undergraduate (CBT-1)');
assert.equal(exam.pattern.minutes, 90);
assert.deepEqual(exam.pattern.sections.map(s => [s.subject, s.questions, s.marks, s.negative]), [
  ['General Awareness',40,1,1/3], ['Mathematics',30,1,1/3], ['Reasoning',30,1,1/3]
]);
assert.equal(exam.pattern.audit.status, 'verified_baseline');
assert.ok(exam.pattern.audit.approximateFields.includes('difficultyDistribution'));

const counts = Object.fromEntries(['General Awareness','Mathematics','Reasoning'].map(s =>
  [s, QUESTIONS.filter(q => q.subject === s).length]));
const hardCounts = Object.fromEntries(['General Awareness','Mathematics','Reasoning'].map(s =>
  [s, QUESTIONS.filter(q => q.subject === s && q.difficulty === 'hard').length]));
assert.ok(counts['Mathematics'] >= 60, 'at least 60 reviewed maths questions');
assert.ok(counts['Reasoning'] >= 60, 'at least 60 reviewed reasoning questions');
assert.ok(counts['General Awareness'] >= 150, 'at least 150 reviewed GA questions after final GK expansion');
assert.ok(counts['Mathematics'] >= 85, 'at least 85 reviewed Mathematics questions');
assert.ok(counts['Reasoning'] >= 85, 'at least 85 reviewed Reasoning questions');
assert.ok(counts['General Awareness'] > counts['Mathematics'] && counts['General Awareness'] > counts['Reasoning'], 'NTPC bank must give General Awareness the largest share');

for (const q of QUESTIONS) {
  assert.equal(q.exam_id, 'RRB_NTPC');
  assert.equal(q.source_type, 'REVIEWED_PRACTICE', 'reviewed practice must not be mislabeled as a PYQ');
  assert.ok((TOPICS[q.subject] || []).includes(q.topic), 'question topic must be in the NTPC syllabus: '+q.subject+'/'+q.topic);
  assert.ok(['easy','medium','hard'].includes(q.difficulty));
  assert.ok(q.text && Array.isArray(q.options) && q.options.length === 4);
  assert.doesNotMatch(q.text + ' ' + q.options.join(' ') + ' ' + q.explanation, /[\u0900-\u097F]/, 'NTPC reviewed bank must remain English-medium');
  assert.equal(new Set(q.options.map(x => String(x).trim().toLowerCase())).size, 4, 'all four options must be distinct');
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
  assert.ok(q.explanation && q.explanation.length > 20);
  assert.match(q.concept, /^Exam-realism reviewed:/);
}
const circularArrangement = QUESTIONS.find(q => q.text.startsWith('Six people A, B, C, D, E and F sit in a circle'));
assert.ok(circularArrangement, 'reviewed circular-arrangement item must exist');
assert.equal(circularArrangement.difficulty, 'medium');
assert.equal(circularArrangement.options[circularArrangement.answer], 'F',
  'circular arrangement answer must follow all stated clockwise and opposite-seat constraints');
// Regression checks for the 2025-paper-pattern calibration pass. These remain
// original reviewed practice questions and are deliberately not labelled PYQs.
const calibratedItems = [
  ['A shopkeeper marks an article', '12.5%', 'medium'],
  ['An article is sold for ₹54', '₹234', 'medium'],
  ['A sum of ₹12,500 amounts', '20%', 'hard'],
  ['A can complete a work in 12 days', '14⅓ days', 'hard'],
  ['Two employees’ monthly incomes are', '₹7,500', 'hard'],
  ['The average of 12 numbers is 18', '16', 'hard'],
  ['A train 270 m long crosses', '54', 'medium'],
  ['One pipe can fill a tank in 12 hours', '30 hours', 'medium'],
  ['In a code, alternate letters', 'QKBMF', 'medium'],
  ['Seven people D, A, B, C, E, F and G', 'C', 'hard'],
  ['P, Q, R, S, T, U and V have appointments', '3', 'hard'],
  ['If @ means division', '21', 'medium'],
  ['A person walks 8 km north', '√89 km north-east', 'medium'],
  ['In a code language, TRAIN is written', '812', 'medium'],
  ['Find the missing pair: AZ, CX, FU, JQ', 'OL', 'medium'],
  ['In a row, A is 17th from the left', '45', 'medium'],
  ['Ritu says, “The mother of this boy', 'Brother', 'medium']
];
for (const [prefix, expected, difficulty] of calibratedItems) {
  const q = QUESTIONS.find(item => item.text.startsWith(prefix));
  assert.ok(q, 'calibrated RRB item must exist: ' + prefix);
  assert.equal(q.options[q.answer], expected, 'calibrated answer must be independently checked: ' + prefix);
  assert.equal(q.difficulty, difficulty, 'calibrated difficulty label must match reviewed complexity: ' + prefix);
  assert.equal(q.source_type, 'REVIEWED_PRACTICE', 'calibrated originals must not be labelled official PYQs');
}
assert.equal(calibratedItems.length, 17, 'calibration pass must retain all 17 specifically audited items');

// Additional original items calibrated against question structures observed in 2025 UG shift papers.
const shiftPatternItems = [
  ['The present ages of A and B add up to 55 years','20 years','medium'],
  ['The recorded average score of 40 students','52.45','hard'],
  ['₹10,000 amounts to ₹12,100','20%','hard'],
  ['M invests ₹40,000 for 8 months','₹3,200','hard'],
  ['The sides of a triangular field are 13 m','84 m²','medium'],
  ['An open metal box has external dimensions','9.804 kg','hard'],
  ['Six people A, B, C, D, E and F live','C','hard'],
  ['A person walks 8 km north, 6 km east, 3 km south','√89 km north-east','medium'],
  ['Find the next number: 3, 8, 18, 38, 78','158','medium'],
  ['In the number 583726','One','medium'],
  ['In a code, “bright day ahead”','mi','medium'],
  ['Statements: All pens are tools','Only conclusion I follows','medium']
];
for (const [prefix, expected, difficulty] of shiftPatternItems) {
  const q = QUESTIONS.find(item => item.text.startsWith(prefix));
  assert.ok(q, '2025 shift-pattern practice item must exist: ' + prefix);
  assert.equal(q.options[q.answer], expected, 'shift-pattern answer must be checked: ' + prefix);
  assert.equal(q.difficulty, difficulty, 'shift-pattern difficulty must match its reviewed complexity: ' + prefix);
  assert.equal(q.source_type, 'REVIEWED_PRACTICE', 'original shift-pattern items must not be labelled official PYQs');
}
assert.equal(shiftPatternItems.length, 12);
 
const normalizedStems = new Set();
for (const q of QUESTIONS) {
  const normalized = q.text.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  assert.ok(!normalizedStems.has(normalized), 'reviewed RRB bank must not repeat a question stem: ' + q.text);
  normalizedStems.add(normalized);
}
const lastMaurya = QUESTIONS.find(q => q.text.startsWith('Who was the last ruler of the Maurya dynasty?'));
assert.equal(lastMaurya.options[lastMaurya.answer], 'Brihadratha');
const rickets = QUESTIONS.find(q => q.text.startsWith('Deficiency of which vitamin commonly causes rickets'));
assert.equal(rickets.options[rickets.answer], 'Vitamin D');
const duplicateStems = findDuplicateQuestionStems(QUESTIONS);
assert.deepEqual(duplicateStems, [], 'reviewed bank must not contain duplicate stems');
const underlined = QUESTIONS.filter(q => /<u>/i.test(q.text));
assert.ok(underlined.length >= 2, 'bank includes explicit underline-rendering regression cases');
assert.ok(QUESTIONS.length >= 330, 'final expanded RRB bank must contain at least 330 reviewed questions');
assert.ok(hardCounts['General Awareness'] >= difficultyTargets(40, difficultyProfileForExam('RRB_NTPC')).hard, 'GA must have enough genuinely hard items to fill its estimated full-mock hard quota');
assert.ok(hardCounts['Mathematics'] >= difficultyTargets(30, difficultyProfileForExam('RRB_NTPC')).hard, 'Mathematics must have enough genuinely hard items to fill its estimated full-mock hard quota');
assert.ok(hardCounts['Reasoning'] >= difficultyTargets(30, difficultyProfileForExam('RRB_NTPC')).hard, 'Reasoning must have enough genuinely hard items to fill its estimated full-mock hard quota');
for (const q of underlined) assert.match(q.text, /<u>[^<]+<\/u>/i, 'underline tags must be balanced');

const app = fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8');
assert.match(app, /REVIEWED_PRACTICE: \['Answer-Checked Practice'/, 'reviewed practice must have its own honest source badge');
assert.match(app, /examId === 'RRB_NTPC' \? \[\['REVIEWED_PRACTICE', 'Answer-Checked RRB NTPC Practice'\]\] : \[\]/, 'RRB reviewed questions must be selectable as a dedicated practice source');
assert.match(app, /questionStemContent\(qn\)/, 'mock stems must use underline-aware question rendering');
assert.match(app, /h\('u', \{\}, explanationText\(source\.slice\(start \+ open\.length, finish\)\)\)/, 'explicit underline tags must render as underline nodes');

const profile = difficultyProfileForExam('RRB_NTPC');
assert.deepEqual(difficultyTargets(100, profile), {easy:35,medium:50,hard:15});
for (const section of exam.pattern.sections) {
  const required = difficultyTargets(section.questions, profile);
  for (const difficulty of ['easy','medium','hard']) {
    const available = QUESTIONS.filter(q => q.subject === section.subject && q.difficulty === difficulty).length;
    assert.ok(available >= required[difficulty], section.subject + ' needs ' + required[difficulty] + ' ' + difficulty + ' questions for a full mock; found ' + available);
  }
}
const blueprint = fs.readFileSync(path.join(__dirname,'../paper-blueprint.js'),'utf8');
const db = fs.readFileSync(path.join(__dirname,'../db.js'),'utf8');
const server = fs.readFileSync(path.join(__dirname,'../server.js'),'utf8');
assert.match(blueprint, /reviewed_practice: 0/);
assert.match(blueprint, /source === 'REVIEWED_PRACTICE'/);
assert.match(db, /source_type[\s\S]*?REVIEWED_PRACTICE/);
assert.match(db, /row\.name === 'RRB NTPC \(CBT 1\)'/);
assert.match(db, /if \(untouchedDefault\)[\s\S]*?UPDATE exams SET name=\?,category=\?,pattern=\?/);
assert.match(server, /'VERIFIED_PYQ', 'REVIEWED_PRACTICE', 'AI_GENERATED'/, 'practice API must allow the reviewed bank as a source filter');
assert.match(server, /function selectPracticeQuestions[\s\S]*?practiceExamFitSql\('q', exam\.id\)/, 'normal practice must query the exam-fit practice bank');
assert.match(server, /function pickRealModeSectionQuestions[\s\S]*?reviewedOnly: true/, 'real-mode full mocks must prioritise the reviewed question bank');
assert.match(server, /exam.id === 'RRB_NTPC' \? ' ORDER BY q.created_at DESC, q.id DESC'/, 'newer NTPC practice items must appear before older ones');
assert.match(server, /excludeSources: \['VERIFIED_PYQ'\]/, 'mock practice pool must include reviewed practice items');

console.log('PASS RRB NTPC UG reviewed practice bank:', counts, 'total', QUESTIONS.length, 'underlined stems', underlined.length);
