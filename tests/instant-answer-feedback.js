const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js', 'utf8');

const questionFormatterMatch = app.match(/function questionContent\\(value\\) \\{[\\s\\S]*?\\n\\}/);
assert.ok(questionFormatterMatch, 'question text formatter must exist');
const questionContent = new Function(questionFormatterMatch[0] + '; return questionContent;')();
assert.equal(questionContent('If the number $42573*5$ is divisible by 11'), 'If the number 42573*5 is divisible by 11');
assert.equal(questionContent('Simplify $x^2+2x
const start = app.indexOf('function feedback(r, qn, options)');
const end = app.indexOf('\nfunction bookmarkBtn', start);
assert.ok(start >= 0 && end > start, 'practice feedback renderer must exist');
const practiceFeedback = app.slice(start, end);
for (const label of ['Correct ✓', 'Not quite ✗', 'Correct Answer:']) {
  assert.ok(practiceFeedback.includes(label), `practice feedback should show ${label}`);
}
assert.ok(practiceFeedback.includes('workedExplanation(explanationQuestion)'), 'practice feedback must use the shared worked-explanation renderer');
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
for (const label of ['Why this is correct', 'Why the correct answer is right', 'Step-by-step solution', 'Reasoning breakdown', 'Concept to remember', 'Exam tip']) {
  assert.ok(worked.includes(label), `worked explanation should support ${label}`);
}

const resultStart = app.indexOf('async function pgResult(parts)');
const resultEnd = app.indexOf('\nboot();', resultStart);
assert.ok(resultStart >= 0 && resultEnd > resultStart, 'mock-test result review must exist');
const resultReview = app.slice(resultStart, resultEnd);
assert.ok(resultReview.includes('Mistake analysis'), 'mock review should show mistake analysis');
assert.ok(resultReview.includes('workedExplanation(qn)'), 'mock review must use the shared worked-explanation renderer');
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
), 'Simplify x^2+2x');
assert.equal(questionContent('The price is $5 and $10'), 'The price is $5 and $10', 'ordinary currency must remain unchanged');
assert.equal(questionContent('Amount: $500'), 'Amount: $500', 'unpaired currency must remain unchanged');
assert.equal(questionContent('Tax revenue rose from $831 million to $6 million.'), 'Tax revenue rose from $831 million to $6 million.', 'paired currency amounts in passages must remain unchanged');
assert.equal(questionContent('Solve $x$ for the given equation.'), 'Solve x for the given equation.', 'single-variable inline maths should be formatted');
assert.equal(questionContent('The $ symbol is used in economics.'), 'The $ symbol is used in economics.', 'unpaired dollar signs must remain unchanged');
assert.ok(app.includes('questionContent(qn.text)'), 'question cards and review should format inline maths in question text');
assert.ok(app.includes('questionContent(o)'), 'answer options should format inline maths');

const start = app.indexOf('function feedback(r, qn, options)');
const end = app.indexOf('\nfunction bookmarkBtn', start);
assert.ok(start >= 0 && end > start, 'practice feedback renderer must exist');
const practiceFeedback = app.slice(start, end);
for (const label of ['Correct ✓', 'Not quite ✗', 'Correct Answer:']) {
  assert.ok(practiceFeedback.includes(label), `practice feedback should show ${label}`);
}
assert.ok(practiceFeedback.includes('workedExplanation(explanationQuestion)'), 'practice feedback must use the shared worked-explanation renderer');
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
for (const label of ['Why this is correct', 'Why the correct answer is right', 'Step-by-step solution', 'Reasoning breakdown', 'Concept to remember', 'Exam tip']) {
  assert.ok(worked.includes(label), `worked explanation should support ${label}`);
}

const resultStart = app.indexOf('async function pgResult(parts)');
const resultEnd = app.indexOf('\nboot();', resultStart);
assert.ok(resultStart >= 0 && resultEnd > resultStart, 'mock-test result review must exist');
const resultReview = app.slice(resultStart, resultEnd);
assert.ok(resultReview.includes('Mistake analysis'), 'mock review should show mistake analysis');
assert.ok(resultReview.includes('workedExplanation(qn)'), 'mock review must use the shared worked-explanation renderer');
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
