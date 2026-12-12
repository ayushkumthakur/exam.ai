const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js', 'utf8');


const simpleMathStart = app.indexOf('function lcmOf(values) {');
const simpleMathEnd = app.indexOf('\nfunction compactExplanationSteps', simpleMathStart);
assert.ok(simpleMathStart >= 0 && simpleMathEnd > simpleMathStart, 'simple local maths explanation helpers must exist');
const simpleMathSource = app.slice(simpleMathStart, simpleMathEnd);
const simpleMathExplanation = new Function('h', simpleMathSource + '; return simpleMathExplanation;')(
  (tag, props, ...children) => ({ tag, props, children })
);
const simpleSolution = simpleMathExplanation({
  text: 'If the number 42573*5 is completely divisible by 11, find the missing digit.',
  subject: 'Quantitative Aptitude',
  topic: 'Number System'
});
function flattenNode(node) {
  if (node == null) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(flattenNode).join('');
  return flattenNode(node.children || []);
}
const simpleSolutionText = flattenNode(simpleSolution);
assert.ok(simpleSolutionText.includes('Simple solution'), 'show a simple solution heading');
assert.ok(simpleSolutionText.includes('Odd-place sum = 17'), 'show the odd-place sum');
assert.ok(simpleSolutionText.includes('Even-place sum = x + 9'), 'show the missing digit in the correct place-value sum');
assert.ok(simpleSolutionText.includes('x = 8'), 'derive the missing digit clearly');
assert.ok(simpleSolutionText.includes('17 − (x + 9) = 0'), 'show the equation used to find the missing digit');
assert.ok(simpleSolutionText.includes('Answer: 8'), 'show the final answer once');
assert.equal(simpleMathExplanation({ text: 'What is 42573*5?', subject: 'Quantitative Aptitude' }), null, 'do not apply the divisibility rule to unrelated questions');

const lcmSolution = simpleMathExplanation({
  text: 'What is the least number to be added to 2000 so that it is divisible by 12, 16 and 18?',
  subject: 'Quantitative Aptitude',
  topic: 'Number System',
  options: ['16', '88', '144', '216']
});
assert.ok(flattenNode(lcmSolution).includes('LCM of 12, 16, 18 = 144'), 'explain why LCM is used');
assert.ok(flattenNode(lcmSolution).includes('2000 ÷ 144 leaves remainder 128'), 'show the remainder');
assert.ok(flattenNode(lcmSolution).includes('144 − 128 = 16'), 'show the short final calculation');
assert.ok(flattenNode(lcmSolution).includes('Answer: 16'), 'show the correct final answer');
assert.equal(simpleMathExplanation({
  text: 'What is the least number to be added to 2000 so that it is divisible by 12, 16 and 18?',
  subject: 'Quantitative Aptitude',
  options: ['88', '144', '216', '72']
}), null, 'do not display a calculated answer that conflicts with the supplied options');
const greatestMultipleSolution = simpleMathExplanation({
  text: 'Find the greatest 4-digit number divisible by 15, 25, 40 and 75.',
  subject: 'Quantitative Aptitude',
  options: ['9600', '9800', '9400', '9900']
});
assert.ok(flattenNode(greatestMultipleSolution).includes('Answer: 9600'), 'solve a clear greatest-multiple question from its wording');



const dollar = String.fromCharCode(36);
const powerStart = app.indexOf('function formatNumericPowers(value) {');
const powerEnd = app.indexOf('\nfunction explanationText', powerStart);
assert.ok(powerStart >= 0 && powerEnd > powerStart, 'shared numeric power formatter must exist');
const formatNumericPowers = new Function(app.slice(powerStart, powerEnd) + '; return formatNumericPowers;')();
assert.equal(formatNumericPowers('7^{95} - 3^{58}'), '7⁹⁵ - 3⁵⁸');
assert.equal(formatNumericPowers('x^2+2x'), 'x²+2x');
assert.equal(formatNumericPowers('7^{-2}'), '7⁻²');
const explanationStart = app.indexOf('function explanationText(value) {');
const explanationEnd = app.indexOf('\nfunction questionContent', explanationStart);
assert.ok(explanationStart >= 0 && explanationEnd > explanationStart, 'explanation text renderer must exist');
const explanationText = new Function('h', 'formatNumericPowers', app.slice(explanationStart, explanationEnd) + '; return explanationText;')(
  (tag, props, ...children) => ({ tag, props, children }), formatNumericPowers
);
assert.equal(flattenNode(explanationText('The result is ' + dollar + '7^{95}-3^{58}' + dollar + '.')), 'The result is 7⁹⁵-3⁵⁸.', 'saved explanation powers should render as superscripts');
assert.equal(flattenNode(explanationText('Price changed from ' + dollar + '5 to ' + dollar + '10.')), 'Price changed from $5 to $10.', 'currency symbols must not be mistaken for math delimiters');


const formatterStart = app.indexOf('function questionContent(value) {');
const formatterEnd = app.lastIndexOf('}', app.indexOf('function workedExplanation', formatterStart));
assert.ok(formatterStart >= 0 && formatterEnd > formatterStart, 'question text formatter must exist');
const questionContent = new Function('explanationText', app.slice(formatterStart, formatterEnd + 1) + '; return questionContent;')(explanationText);
const renderedQuestionContent = value => flattenNode(questionContent(value));
assert.equal(renderedQuestionContent('If the number ' + dollar + '42573*5' + dollar + ' is divisible by 11'), 'If the number 42573*5 is divisible by 11');
assert.equal(renderedQuestionContent('Simplify ' + dollar + 'x^2+2x' + dollar), 'Simplify x²+2x', 'format the exponent without consuming the following plus operator');
assert.equal(renderedQuestionContent('Find the unit digit of (7^{95}) - (3^{58}).'), 'Find the unit digit of (7⁹⁵) - (3⁵⁸).', 'numeric powers should render as superscripts');
assert.equal(renderedQuestionContent('Simplify 5^3 + 2^2.'), 'Simplify 5³ + 2².', 'unbraced numeric powers should also render as superscripts');
assert.equal(renderedQuestionContent('The price is ' + dollar + '5 and ' + dollar + '10'), 'The price is ' + dollar + '5 and ' + dollar + '10');
assert.equal(renderedQuestionContent('Calculate ' + dollar + '\\frac{1}{2}' + dollar + ' of 20.'), 'Calculate (1)/(2) of 20.', 'LaTeX fractions should render in question stems');
assert.equal(renderedQuestionContent('Find ' + dollar + '2\\times3' + dollar + '.'), 'Find 2 × 3.', 'LaTeX operators should render in question stems');
assert.equal(renderedQuestionContent('Find 2' + String.fromCharCode(92) + 'times3.'), 'Find 2 × 3.', 'unwrapped LaTeX operators before digits should render');


assert.equal(renderedQuestionContent('Amount: ' + dollar + '500'), 'Amount: ' + dollar + '500');
assert.equal(renderedQuestionContent('Tax revenue rose from ' + dollar + '831 million to ' + dollar + '6 million.'), 'Tax revenue rose from ' + dollar + '831 million to ' + dollar + '6 million.');
assert.equal(renderedQuestionContent('Solve ' + dollar + 'x' + dollar + ' for the given equation.'), 'Solve x for the given equation.');
assert.equal(renderedQuestionContent('The ' + dollar + ' symbol is used in economics.'), 'The ' + dollar + ' symbol is used in economics.');
assert.ok(app.includes('questionContent(qn.text)'), 'question text should use the inline-math formatter');
assert.ok(app.includes('questionContent(o)'), 'answer options should use the inline-math formatter');

const takeawayStart = app.indexOf('function compactExplanationSteps(raw) {');
const takeawayEnd = app.indexOf('\nfunction feedback', takeawayStart);
assert.ok(takeawayStart >= 0 && takeawayEnd > takeawayStart, 'compact mistake takeaway helpers must exist');
const mistakeTakeaway = new Function(app.slice(takeawayStart, takeawayEnd) + '; return mistakeTakeaway;')();
const longMistakeExplanation = 'Step 1: Let the numbers be (2x - 1), (2x + 1), and (2x + 3). Step 2: Their sum is 6x + 3. Step 3: Sum = $3(2x + 1)$. Step 4: The sum is divisible by 3, but not always by 9. Thus, it is divisible by 3 only.';
assert.equal(
  mistakeTakeaway({ correct_concept: longMistakeExplanation }, longMistakeExplanation),
  'Sum = $3(2x + 1)$. Thus, it is divisible by 3 only.',
  'long mistake explanation should be reduced to its concise takeaway'
);
assert.equal(
  mistakeTakeaway({ correct_concept: 'A number divisible by 6 is divisible by 3.' }, 'Long explanation.'),
  'A number divisible by 6 is divisible by 3.',
  'short concepts should be kept as the takeaway'
);
assert.equal(
  mistakeTakeaway({ correct_concept: 'Answer: 9600' }, 'Wait, let us choose another question.'),
  '',
  'answer-only concepts and drafting notes must not appear as mistake takeaways'
);
const compactExplanationSteps = new Function(app.slice(takeawayStart, takeawayEnd) + '; return compactExplanationSteps;')();
const compacted = compactExplanationSteps('Step 1: Use the rule.\nStep 2: Apply the values.\nStep 3: Calculate the result.\nStep 4: Answer: 16.\nStep 5: Wait, let us recheck.');
assert.ok(compacted.length <= 4, 'show no more than four useful explanation steps');
assert.ok(compacted.every(step => !/wait|recheck/i.test(step)), 'remove drafting notes from displayed explanations');


const start = app.indexOf('function feedback(r, qn, options)');
const end = app.indexOf('\nfunction bookmarkBtn', start);
assert.ok(start >= 0 && end > start, 'practice feedback renderer must exist');
const practiceFeedback = app.slice(start, end);
for (const label of ['Correct ✓', 'Not quite ✗', 'Correct Answer:']) {
  assert.ok(practiceFeedback.includes(label), `practice feedback should show ${label}`);
}
assert.ok(practiceFeedback.includes('workedExplanation(explanationQuestion)'), 'practice feedback must use the shared worked-explanation renderer');
assert.ok(practiceFeedback.indexOf('if (solution) wrap.append(solution)') > practiceFeedback.indexOf('Quick mistake review'), 'wrong answers must also append the worked solution after the mistake summary');
assert.ok(practiceFeedback.includes('A clear worked solution is not available for this question yet.'), 'missing explanations must be clearly identified instead of silently omitted');
assert.ok(practiceFeedback.includes('r.explanation'), 'practice feedback must pass through the stored explanation');
assert.ok(practiceFeedback.includes('r.concept'), 'practice feedback must pass through the concept');
assert.ok(practiceFeedback.includes('r.tip'), 'practice feedback must pass through the exam tip');

const mathStart = app.indexOf('function explanationText(value)');
const mathEnd = app.indexOf('\nfunction workedExplanation', mathStart);
assert.ok(mathStart >= 0 && mathEnd > mathStart, 'local maths formatter must exist before worked explanations');
const mathFormatter = app.slice(mathStart, mathEnd);
for (const token of ["' ⇒ '", "' × '", "' ÷ '", "' ≤ '", "' ≥ '", "' ≠ '", "'%'"]) {
  assert.ok(mathFormatter.includes(token), `math formatter should convert ${token}`);
}
assert.ok(mathFormatter.includes('math-inline'), 'math expressions should receive the readable inline maths class');
assert.ok(app.includes('explanationText(qn.explanation)'), 'worked explanations must format stored explanation text');

const workedStart = app.indexOf('function workedExplanation(qn)');
const workedEnd = app.indexOf('\nfunction feedback', workedStart);
assert.ok(workedStart >= 0 && workedEnd > workedStart, 'shared worked-explanation renderer must exist');
const worked = app.slice(workedStart, workedEnd);
for (const label of ['Why this is correct', 'Simple solution', 'Simple reasoning', 'Remember:', 'Exam tip']) {
  assert.ok(worked.includes(label), `worked explanation should support ${label}`);
}

const resultStart = app.indexOf('async function pgResult(parts)');
const resultEnd = app.indexOf('\nboot();', resultStart);
assert.ok(resultStart >= 0 && resultEnd > resultStart, 'mock-test result review must exist');
const resultReview = app.slice(resultStart, resultEnd);
assert.ok(resultReview.includes('Quick mistake review'), 'mock review should show concise mistake feedback');
assert.ok(resultReview.includes('mistakeTakeaway({ correct_concept: qn.concept }, qn.explanation)'), 'mock review should show the concise concept takeaway');
assert.ok(resultReview.includes('workedExplanation(qn) || h('), 'mock review must show worked solutions for wrong answers too');
assert.ok(resultReview.includes('A clear worked solution is not available for this question yet.'), 'mock review must flag questions with no saved explanation');
assert.ok(!resultReview.includes("'Mistake analysis'"), 'legacy verbose mistake heading should be removed');
console.log('PASS instant answer feedback and post-mock explanation coverage.');

const server = fs.readFileSync('server.js', 'utf8');
const answerRouteStart = server.indexOf("route('POST', '/api/tests/:id/answer'");
const answerRouteEnd = server.indexOf("route('PUT', '/api/tests/:id/save'", answerRouteStart);
assert.ok(answerRouteStart >= 0 && answerRouteEnd > answerRouteStart, 'instant-answer route boundaries must exist');
const practiceAnswerRoute = server.slice(answerRouteStart, answerRouteEnd);
assert.ok(practiceAnswerRoute.includes("blueprint.mode !== 'practice'"), 'instant feedback endpoint must reject real exam mode');
assert.ok(practiceAnswerRoute.includes("WHERE id=? AND user_id=?"), 'answer endpoint must scope test lookup to the signed-in student');
assert.ok(practiceAnswerRoute.includes('c.user.id'), 'answer endpoint must use the authenticated student ID');
assert.ok(practiceAnswerRoute.includes('correct_index'), 'answer endpoint must return the correct option');
assert.ok(!practiceAnswerRoute.includes('recordAnswer('), 'checking an answer must not double-count an attempt');
const testTakeStart = app.indexOf('async function pgTestTake(parts)');
const testTakeEnd = app.indexOf('\nasync function pgResult', testTakeStart);
const testTake = app.slice(testTakeStart, testTakeEnd);
assert.ok(testTake.includes("blueprint.mode === 'practice'"), 'mock practice mode must enable instant feedback');
assert.ok(testTake.includes("'/api/tests/' + test.id + '/answer'"), 'mock practice mode must check answers server-side');
assert.ok(testTake.includes('feedback(st.feedback[qn.id], qn, qn.options)'), 'mock practice mode must render detailed answer feedback');
assert.ok(testTake.includes("k === result.correct_index ? ' right'"), 'correct option must be highlighted');
assert.ok(testTake.includes("k === st.answers[qn.id] ? ' wrong'"), 'incorrect selected option must be highlighted');
console.log('PASS instant feedback in Create My Test Practice Mode; real mode is server-protected.');
