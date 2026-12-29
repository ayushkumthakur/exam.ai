'use strict';
// Regression test for a reported production crash: "Cannot read properties of undefined
// (reading 'id')", seen while on an active mock test (the bottom nav highlights "More" for
// any page outside the core mobile tabs, including #/test/:id and #/result/:id -- which is
// what made the crash look unrelated to the actual page). The user reported it happening
// specifically on refresh.
//
// Root cause: pgTestTake() falls back to a locally-cached offline test snapshot when the
// primary fetch fails on a refresh (see restoredOffline handling just above). If that
// snapshot -- or, in principle, any test record -- ever had an empty `questions` array, the
// unclamped `Math.min(test.current_idx || 0, test.questions.length - 1)` produced a negative
// index, so `test.questions[st.idx]` was `undefined` and the very next `.id` access
// (in bank(), the "mark for review" keybinding, etc.) threw exactly that TypeError, crashing
// the whole page into the generic error box.
//
// This test asserts the source still contains the defensive guards added to fix it, so a
// future edit to pgTestTake can't silently drop them.
const assert = require('node:assert/strict');
const fs = require('node:fs');

const app = fs.readFileSync('public/app.js', 'utf8');

// 1. An active test with no questions (or a malformed non-array) must bail out to the test
// list with a friendly message, rather than proceeding to build the test-taking UI.
assert.match(
  app,
  /if \(!Array\.isArray\(test\.questions\) \|\| test\.questions\.length === 0\) \{[\s\S]{0,300}?go\('#\/tests'\);/,
  'pgTestTake must redirect to #/tests when a test has no questions, instead of crashing'
);

// 2. The initial current-question index must be clamped to a non-negative value, even when
// test.questions.length is 0 (Math.min alone can go negative there).
assert.match(
  app,
  /idx: Math\.max\(0, Math\.min\(test\.current_idx \|\| 0, test\.questions\.length - 1\)\)/,
  'the initial test-taking index must be floored at 0 (Math.min alone can go negative)'
);

// 3. bank() (called on every answer/navigation and on page hide) must not assume
// test.questions[st.idx] exists.
assert.match(
  app,
  /const bank = \(\) => \{ const current = test\.questions\[st\.idx\]; if \(!current\) return;/,
  'bank() must guard against a missing current question before reading its id'
);

// 4. The "mark for review" (m) keyboard shortcut must have the same guard.
assert.match(
  app,
  /const current = test\.questions\[st\.idx\]; if \(!current\) return; const key = String\(current\.id\);/,
  "the 'mark for review' keybinding must guard against a missing current question"
);

console.log('PASS test-take malformed-questions guard: empty-questions bailout, clamped index, and guarded id reads.');
