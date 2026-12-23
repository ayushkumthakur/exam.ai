'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const app = fs.readFileSync('public/app.js', 'utf8');
const keyHelper = app.match(/function activeTestStorageKey\\(userId\\) \\{[\\s\\S]*?\\n\\}/);
const routeHelper = app.match(/function shouldAutoResumeActiveTest\\(hash\\) \\{[\\s\\S]*?\\n\\}/);
assert.ok(keyHelper, 'activeTestStorageKey helper must exist');
assert.ok(routeHelper, 'shouldAutoResumeActiveTest helper must exist');
const context = {};
vm.runInNewContext(
  keyHelper[0] + '\\n' + routeHelper[0] +
  '\\nthis.activeTestStorageKey = activeTestStorageKey; this.shouldAutoResumeActiveTest = shouldAutoResumeActiveTest;',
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
