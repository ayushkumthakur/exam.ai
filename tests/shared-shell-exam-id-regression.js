'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const server = fs.readFileSync('server.js', 'utf8');
const app = fs.readFileSync('public/app.js', 'utf8');

// Regression: a user's saved exam can become inactive or disappear from the supported
// catalogue. The dashboard must recover to a valid active exam instead of dereferencing
// exam.id on a missing value and breaking the shared Home/More shell.
assert.match(server, /let exam = loadExam\(u\.exam_id\);[\s\S]*?if \(!exam\) \{[\s\S]*?const fallback = listExams\(\)\[0\];[\s\S]*?if \(!fallback\) throw new HttpError\(503/);
assert.match(server, /UPDATE users SET exam_id=\? WHERE id=\?/);
assert.match(server, /u\.exam_id = fallback\.id;[\s\S]*?exam = fallback;/);

// Regression: the shared shell's admin navigation must tolerate an incomplete user
// payload while auth/session state is being refreshed.
assert.match(app, /const isAdmin = S\.user\?\.role === 'admin';/);
assert.match(app, /S\.user\?\.role === 'admin' \?/);
console.log('PASS shared Home/More runtime regressions: unavailable exam recovery and defensive shell role access.');
