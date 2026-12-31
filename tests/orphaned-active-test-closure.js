'use strict';
// Regression test for a real production report: "test start nahi ho raha, practice ho
// ja raha hai, test could not be loaded keh raha hai" (tests won't start; practice
// works; it keeps saying the test could not be loaded).
//
// tests/test-take-malformed-questions-guard.js already covers the crash fix: when an
// active test has no loadable questions, pgTestTake() bails out instead of throwing.
// But testView() filters question_ids down to rows that still belong to the test's own
// exam_id (isQuestionInTestExam), so ANY active test can lose all its questions later --
// not just a stale offline snapshot -- if a referenced question is ever deleted or its
// exam_id changed by an unrelated content fix. That test then stays 'active' forever,
// because it was never submitted.
//
// restoreActiveTestAfterRefresh() auto-resumes ANY of the account's active tests
// whenever the person lands on Home or Tests, independent of local state (see
// public/app.js: it falls back to GET /api/tests and picks the first status==='active'
// row). So the original bailout -- clearing only the client-side remembered id, toasting,
// and going to #/tests -- wasn't enough: landing on #/tests immediately re-triggered the
// same auto-resume into the same unloadable test, trapping the account in a loop where
// no new test could ever be started (while Practice, which doesn't go through this
// resume path, kept working fine -- exactly matching the report).
//
// Fix: when the bailout fires, also submit the test (with no answers) so it's no longer
// 'active' server-side. scoreTest() already skips any question that fails the same
// exam-match filter used by testView(), so this is safe even with zero loadable
// questions -- it just closes the test out with a 0/0 result instead of leaving it
// stuck. This test asserts that call is still present.
const assert = require('node:assert/strict');
const fs = require('node:fs');

const app = fs.readFileSync('public/app.js', 'utf8');

assert.match(
  app,
  /if \(!Array\.isArray\(test\.questions\) \|\| test\.questions\.length === 0\) \{[\s\S]{0,600}?await post\('\/api\/tests\/' \+ test\.id \+ '\/submit', \{ answers: \{\}, times: \{\} \}\);[\s\S]{0,300}?go\('#\/tests'\);/,
  'the empty-questions bailout must submit the test server-side (closing it out of \'active\' status) before sending the person back to their test list, or restoreActiveTestAfterRefresh() will just resume the same unloadable test again'
);

console.log('PASS orphaned active-test closure: an unloadable active test is submitted server-side so it stops being auto-resumed.');
