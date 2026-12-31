'use strict';
// Regression test for a quality-audit finding: server.js declared an `ADMIN_EMAILS`
// env var but never read it anywhere -- it was dead code left over from an old,
// OTP-based auth design (the now-deleted server/index.js, server/db.js, server/seed.js
// files), superseded long ago by the live server.js's password-based auth and its
// explicit, more secure admin-provisioning flow: a logged-in user can self-promote only
// by presenting a secret ADMIN_SETUP_KEY via POST /api/auth/claim-admin (see the comment
// right above it: "Administrator privileges must be provisioned explicitly ... Do not
// promote accounts ... automatically from environment variables at startup").
//
// Confirmed nothing outside server/ referenced those files, and production had no
// ADMIN_EMAILS variable set at all -- the account that is admin today was promoted by a
// one-off direct DB update, same as tests/run-smoke.js does for its own admin test user.
// "Wiring up" ADMIN_EMAILS to auto-grant admin on signup/login would have been a
// security regression (exactly what the comment above says not to do), so the fix is to
// delete the dead declaration and the orphaned legacy files, not to make them do
// something.
//
// This test locks in: the dead env var is gone, the legacy files are gone, and the
// actual (claim-admin) admin-provisioning flow is still intact.
const assert = require('node:assert/strict');
const fs = require('node:fs');

const server = fs.readFileSync('server.js', 'utf8');

assert.ok(!/ADMIN_EMAILS/.test(server),
  'server.js must not declare or reference ADMIN_EMAILS -- it was unused dead code from a superseded auth design, and wiring it up to auto-grant admin would be a security regression');

for (const legacyFile of ['server/index.js', 'server/db.js', 'server/seed.js']) {
  assert.ok(!fs.existsSync(legacyFile), `the orphaned legacy OTP-auth file ${legacyFile} should have been removed (nothing outside server/ ever required it)`);
}

assert.match(server, /const ADMIN_SETUP_KEY = process\.env\.ADMIN_SETUP_KEY \|\| '';/,
  'the real, intentional admin-provisioning secret (ADMIN_SETUP_KEY) must still be present');
assert.match(server, /route\('POST', '\/api\/auth\/claim-admin', A, \(c\) => \{/,
  'the claim-admin endpoint -- the only supported way to grant admin privileges -- must still be present');
assert.match(server, /Administrator privileges must be provisioned explicitly in the database or through a reviewed migration\./,
  'the comment documenting the deliberate "no auto-admin from env vars" policy must still be present');

console.log('PASS admin-emails dead code removed: ADMIN_EMAILS and the orphaned legacy server/ auth files are gone; the real claim-admin flow is intact.');
