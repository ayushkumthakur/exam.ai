'use strict';
// Regression test for a recurring user-reported confusion: "refresh karne par ye apne
// aap More wale option pe le jata hai" (refreshing takes me to the "More" option).
//
// The app never actually navigates to #/more in this situation. What was really
// happening: the bottom nav bar (mobile) only has 5 tabs -- Home/Practice/Tests/AI
// Tutor/More -- and it decided which one lights up by comparing the current page key
// literally. But the test-taking page is #/test/:id (page key "test", singular) and
// the mock-test result page is #/result/:id (page key "result"); neither equals
// "tests" (plural), so neither matched any real tab and the nav fell back to
// highlighting "More" -- even while actively on a test. The desktop sidebar already
// gets this right (see sideItems' `active: page === 'tests' || page === 'test' ||
// page === 'result'`); the bottom nav didn't.
//
// Combined with the test-taking crash fixed in tests/test-take-malformed-questions-guard.js,
// this made it look like a crash or a refresh had "sent" the person to the More menu,
// when really they were still on the test page the whole time with just a mislabelled
// nav highlight.
//
// This test asserts the bottom nav maps #/test and #/result pages onto the "Tests" tab
// before deciding which tab to highlight, so a future edit can't silently regress it.
const assert = require('node:assert/strict');
const fs = require('node:fs');

const app = fs.readFileSync('public/app.js', 'utf8');

assert.match(
  app,
  /const bottomNavPage = \(page === 'test' \|\| page === 'result'\) \? 'tests' : page;/,
  'renderShell must map the test-taking (#/test/:id) and result (#/result/:id) pages onto the "tests" bottom-nav tab'
);

assert.match(
  app,
  /const navItem = \(\[k, label\], cls = ''\) => h\('a', \{ class: 'nav' \+ \(k === bottomNavPage \|\| \(k === 'more' && !MOBILE\.some\(m => m\[0\] === bottomNavPage\)\) \? ' on' : ''\) \+ cls,/,
  'the bottom nav\'s active-tab check must use bottomNavPage, not the raw page key, so #/test and #/result highlight "Tests" instead of falling through to "More"'
);

console.log('PASS bottom-nav tests-tab highlight: #/test and #/result pages light up "Tests", not "More".');
