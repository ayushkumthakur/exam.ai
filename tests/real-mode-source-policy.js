'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');

const server = fs.readFileSync(require.resolve('../server.js'), 'utf8');
const selector = server.match(/function pickRealModeSectionQuestions[\\s\\S]*?\\n}\\n\\nasync function buildTest/);
assert.ok(selector, 'real-mode selector must exist');
const source = selector[0];
assert.match(source, /source:\s*'VERIFIED_PYQ'/, 'real mocks must select source-verified PYQs first');
assert.match(source, /reviewedOnly:\s*true/, 'only exam-realism-reviewed practice may supplement PYQs');
assert.doesNotMatch(source, /difficulty:\s*'any'/, 'real mocks must not pad from arbitrary difficulty/unreviewed bank');
assert.doesNotMatch(source, /excludeSources:\s*\\[\\s*'VERIFIED_PYQ'\\s*\\][\\s\\S]*?limit:\s*Math\\.max/, 'real mocks must not use the old unrestricted fallback');

const build = server.match(/async function buildTest[\\s\\S]*?\\nfunction /);
assert.ok(build, 'buildTest body must be present');
assert.match(build[0], /got\.length < target && !realMode/, 'AI-generated filler must remain disabled in real mode');
assert.match(build[0], /Cannot create an exam-realistic full mock yet/, 'shortage must be explained instead of silently lowering realism');

console.log('PASS real-mode mock source policy: verified PYQs first, reviewed practice only, no AI/unreviewed filler.');
