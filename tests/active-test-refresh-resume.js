'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const app = fs.readFileSync('public/app.js', 'utf8');
function extract(name, nextName) {
  const start = app.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, name + ' helper must exist');
  const end = app.indexOf('function ' + nextName + '(', start + 1);
  assert.notEqual(end, -1, 'next helper boundary must exist');
  return app.slice(start, end);
}
const context = {};
vm.runInNewContext(
  extract('activeTestStorageKey', 'isValidSavedDemo') +
  extract('shouldAutoResumeActiveTest', 'restoreActiveTestAfterRefresh') +
  '\nthis.activeTestStorageKey = activeTestStorageKey; this.shouldAutoResumeActiveTest = shouldAutoResumeActiveTest;',
  context
);

assert.equal(context.activeTestStorageKey(42), 'cea-active-test-v1:42');
for (const hash of ['', '#', '#/home', '#/tests', '#/tests?paper=UPSC_CSE']) {
  assert.equal(context.shouldAutoResumeActiveTest(hash), true, hash + ' should recover an active test');
}
for (const hash of ['#/test/123', '#/result/123', '#/practice', '#/profile', '#/login']) {
  assert.equal(context.shouldAutoResumeActiveTest(hash), false, hash + ' must not hijack another route');
}

assert.match(app, /if \(await restoreActiveTestAfterRefresh\(\)\) return;\s*route\(\);/,
  'boot must restore an active test before rendering the default route');
assert.match(app, /rememberActiveTest\(r\.id\)/,
  'creating a test must remember its ID for a later refresh');
assert.match(app, /clearRememberedActiveTest\(test\.id\); location\.hash = '#\/result\//,
  'submitting a test must clear the remembered active-test pointer');
assert.match(app, /const \{ tests \} = await get\('\/api\/tests'\)/,
  'refresh recovery must find active server tests if the local pointer is missing');
console.log('PASS active-test refresh regressions: route scope, per-user pointer, boot recovery, and cleanup.');
