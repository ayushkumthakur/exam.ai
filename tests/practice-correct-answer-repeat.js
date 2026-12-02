const assert = require('node:assert/strict');
const fs = require('node:fs');

const server = fs.readFileSync('server.js', 'utf8');
const start = server.indexOf("route('GET', '/api/practice/questions'");
const end = server.indexOf("route('POST', '/api/practice/answer'", start);
assert.ok(start >= 0 && end > start, 'practice question route must exist');
const route = server.slice(start, end);

assert.ok(route.includes("a.mode IN ('practice','pyq','mistake')"), 'only practice-mode answers may affect practice eligibility');
assert.ok(route.includes('a.correct IN (0,1)'), 'answered practice questions must be excluded from unseen pool');
assert.ok(route.includes("a2.mode IN ('practice','pyq','mistake')"), 'retry status must use the latest practice-mode attempt only');
assert.ok(route.includes('AND a.correct=0'), 'only questions whose latest practice attempt was wrong may be retried');
assert.ok(!route.includes('a2.mode IN (\'practice\',\'pyq\',\'mistake\') AND a2.correct=1'), 'mock-test answers must not mark practice questions complete');

const answerStart = server.indexOf("route('POST', '/api/practice/answer'");
const answerEnd = server.indexOf('// Mistakes', answerStart);
assert.ok(answerStart >= 0 && answerEnd > answerStart, 'practice answer route must exist');
assert.ok(server.slice(answerStart, answerEnd).includes('recordAnswer('), 'practice answer submissions must be recorded');

console.log('PASS practice pool excludes previously answered questions, retries latest wrong answers, and ignores mock-test history.');
