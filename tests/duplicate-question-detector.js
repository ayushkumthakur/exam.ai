'use strict';
const assert = require('node:assert/strict');
const {
  normalizeQuestionStem, findDuplicateQuestionGroups, findExactDuplicateQuestionGroups
} = require('../question-normalizer');

assert.equal(normalizeQuestionStem('  What is 2 + 2? '), 'what is 2 2');
assert.equal(normalizeQuestionStem('भारत\u093f का संविधान'), normalizeQuestionStem('भारत\u093f का संविधान'));

const rows = [
  { id: 1, exam_id: 'SSC_CHSL', subject: 'Reasoning', text: 'What is the value of 2 + 2?', source_type: 'ADMIN_PRACTICE' },
  { id: 2, exam_id: 'SSC_CHSL', subject: 'Reasoning', text: 'WHAT IS THE VALUE OF 2 + 2 !', source_type: 'AI_GENERATED' },
  { id: 3, exam_id: 'SSC_CHSL', subject: 'Maths', text: 'What is the value of 2 + 2?', source_type: 'ADMIN_PRACTICE' },
  { id: 4, exam_id: 'UPSC_CSE', subject: 'Reasoning', text: 'What is the value of 2 + 2?', source_type: 'ADMIN_PRACTICE' },
  { id: 5, exam_id: 'SSC_CHSL', subject: 'Reasoning', text: 'A different question entirely', source_type: 'ADMIN_PRACTICE' }
];
const duplicates = findDuplicateQuestionGroups(rows);
assert.equal(duplicates.length, 1, 'only exact normalized matches within the same exam and subject are grouped');
assert.deepEqual(duplicates[0].questions.map(q => q.id), [1, 2]);
assert.equal(duplicates[0].examId, 'SSC_CHSL');
assert.equal(duplicates[0].subject, 'Reasoning');
assert.equal(findDuplicateQuestionGroups([]).length, 0);
const vocabDuplicates = findDuplicateQuestionGroups([
  { id: 10, exam_id: 'SSC_CHSL', subject: 'English', topic: 'Vocabulary', text: 'Choose the synonym of ABUNDANT:' },
  { id: 11, exam_id: 'SSC_CHSL', subject: 'English', topic: 'Vocabulary', text: 'Choose the word closest in meaning to “abundant”.' },
  { id: 12, exam_id: 'SSC_CHSL', subject: 'English', topic: 'Vocabulary', text: 'Choose the synonym of baffled:' }
]);
assert.equal(vocabDuplicates.length, 1, 'reworded synonym questions for the same target word are duplicates');
assert.deepEqual(vocabDuplicates[0].questions.map(q => q.id), [10, 11]);
const genericTemplateRows = [
  { id: 20, exam_id: 'SSC_CHSL', subject: 'English', text: 'Choose the correctly spelt word:', options: ['accommodate', 'acommodate', 'accomodate', 'accommodatte'] },
  { id: 21, exam_id: 'SSC_CHSL', subject: 'English', text: 'Choose the correctly spelt word:', options: ['necessary', 'neccessary', 'necesary', 'necessery'] }
];
assert.equal(findDuplicateQuestionGroups(genericTemplateRows).length, 0,
  'same generic instruction with different options must not be treated as a duplicate');
const sameContentDifferentOrder = findDuplicateQuestionGroups([
  { id: 30, exam_id: 'SSC_CHSL', subject: 'English', text: 'Choose the correctly spelt word:', options: ['right', 'wrong', 'wroong', 'wronng'] },
  { id: 31, exam_id: 'SSC_CHSL', subject: 'English', text: 'Choose the correctly spelt word:', options: ['wronng', 'right', 'wrong', 'wroong'] }
]);
assert.equal(sameContentDifferentOrder.length, 1, 'same question and options in a different order are duplicates');
const exactBase = {
  exam_id: 'SSC_CHSL', subject: 'English', topic: 'Vocabulary', difficulty: 'easy',
  text: 'Choose the synonym of abundant:', options: ['plentiful', 'scarce', 'empty', 'small'],
  answer: 0, explanation: 'Abundant means plentiful.', concept: 'Vocabulary', tip: 'Recall the meaning.',
  source_type: 'VERIFIED_PYQ', pyq_year: 2024, pyq_paper: 'Tier-I', pyq_shift: 'Shift 1',
  source_ref: 'https://exam.example/paper.pdf', answer_source_ref: 'https://exam.example/key.pdf',
  verification_notes: 'Compared with the official key.'
};
const exactRows = [
  { ...exactBase, id: 40, options: JSON.stringify(exactBase.options) },
  { ...exactBase, id: 41, text: 'CHOOSE THE SYNONYM OF ABUNDANT!', options: ['small', 'empty', 'scarce', 'plentiful'], answer: 3 }
];
assert.equal(findExactDuplicateQuestionGroups(exactRows).length, 1,
  'strict duplicates accept normalized wording and reordered options when the answer meaning matches');
for (const [field, changed] of [
  ['options', ['plentiful', 'rare', 'empty', 'small']], ['answer', 1],
  ['explanation', 'Abundant means very large in quantity.'],
  ['topic', 'Word Usage'], ['source_type', 'REVIEWED_ANSWERS'], ['source_ref', 'different-paper.pdf'],
  ['exam_id', 'UPSC_CSE']
]) {
  assert.equal(findExactDuplicateQuestionGroups([exactBase, { ...exactBase, id: 42, [field]: changed }]).length, 0,
    `strict duplicate comparison preserves differing ${field}`);
}
assert.equal(findExactDuplicateQuestionGroups([
  exactBase, { ...exactBase, id: 43, exam_id: 'UPSC_CSE' }
], { includeExam: false }).length, 1,
'cross-exam reuse can be audited separately without treating it as same-exam duplicate');
console.log('PASS duplicate question detector normalization, exact-content matching and vocabulary concept matching');
