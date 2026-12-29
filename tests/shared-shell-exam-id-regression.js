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

// Regression: after a full reload, the boot sequence must validate the saved exam
// against the freshly loaded catalogue and repair stale IDs before route rendering.
assert.match(app, /S\.user = \(await get\('\/api\/me'\)\)\.user;[\s\S]*?S\.exams\.some\(exam => exam\.id === S\.user\.exam_id\)[\s\S]*?put\('\/api\/me', \{ exam_id: fallbackExam\.id \}\)/);

// Regression: malformed catalogue rows must be removed before refresh routing or
// Home's shortcut builder reads an exam id. The route lookup is also defensive.
assert.match(app, /function normalizeExamCatalogue\(value\) \{[\s\S]*?if \(!Array\.isArray\(value\)\) return \[\];[\s\S]*?exam && typeof exam === 'object'[\s\S]*?typeof exam\.id === 'string'[\s\S]*?typeof exam\.name === 'string'/);
assert.match(app, /S\.exams = normalizeExamCatalogue\(\(await get\('\/api\/exams'\)\)\?\.exams\)/);
assert.match(app, /S\.exam = S\.exams\.find\(exam => exam\?\.id === S\.user\.exam_id\) \|\| null/);

// Regression: a late Home response must not replace a newer More route, and
// incomplete recent-test records must not be dereferenced while building Home.
assert.match(app, /const loadVersions = new WeakMap\(\);[\s\S]*?if \(loadVersions\.get\(box\) !== version\) return;[\s\S]*?box\.replaceChildren\(n\)/);
assert.match(app, /const recentTests = \(Array\.isArray\(d\.recent_tests\) \? d\.recent_tests : \[\]\)[\s\S]*?\.filter\(test => test && typeof test === 'object' && test\.id != null\)[\s\S]*?recentTests\.slice\(0, 5\)/);

// Regression: the shared shell's admin navigation must tolerate an incomplete user
// payload while auth/session state is being refreshed.
assert.match(app, /const isAdmin = S\.user\?\.role === 'admin';/);
assert.match(app, /S\.user\?\.role === 'admin' \?/);
console.log('PASS shared Home/More runtime regressions: unavailable exam recovery and defensive shell role access.');
