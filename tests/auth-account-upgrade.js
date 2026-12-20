'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js', 'utf8');
const app2 = fs.readFileSync('public/app2.js', 'utf8');
const server = fs.readFileSync('server.js', 'utf8');
const privacy = fs.readFileSync('public/privacy.html', 'utf8');
assert.match(app, /Create your account/);
assert.match(app, /auth-exam-tag/);
assert.match(app, /pendingExamId/);
assert.match(app, /Contact support/);
assert.match(app, /for: 'auth-email'/);
assert.doesNotMatch(app, /Try a Mock Test/);
assert.match(app2, /Permanently delete account/);
assert.match(app2, /confirm_text: deleteWord\.value\.trim\(\)/);
assert.match(server, /route\('POST', '\/api\/me\/delete', A/);
assert.match(server, /verifyPassword\(c\.user\.password_hash, password\)/);
assert.match(server, /new HttpError\(403, 'Your current password is incorrect\.'\)/, 'a wrong deletion password must not be treated as an expired login session');
assert.match(server, /DELETE FROM questions WHERE owner_user_id=\?/);
assert.match(server, /DELETE FROM otps WHERE email=\?/);
assert.match(privacy, /Profile → Delete account/);

assert.match(app, /Try Demo Quiz/);
assert.match(app, /Sign Up \/ Sign In/);
assert.match(app, /Start free demo/);
assert.match(app, /Sign Up/);
assert.match(app, /Sign In/);

assert.match(app, /\/api\/demo\/questions/);
assert.match(app, /\/api\/demo\/submit/);
assert.match(app, /Your attempt will not be saved/);
assert.match(server, /route\('GET', '\/api\/demo\/questions'/);
assert.match(server, /route\('POST', '\/api\/demo\/submit'/);
assert.match(server, /demoQuestionScope\(exam\)/);
assert.match(server, /rateLimit\('demo-submit:'/);
assert.match(server, /owner_user_id IS NULL/);

console.log('Auth/account upgrade regression checks passed.');
