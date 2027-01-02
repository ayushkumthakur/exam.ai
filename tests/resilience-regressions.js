'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
const api = read('public/api-client.js'), app = read('public/app.js'), server = read('server.js'), db = read('db.js'), html = read('public/index.html'), sw = read('public/sw.js'), css = read('public/resilience.css');
const stylesheetAsset = html.match(/href="(\/styles\.bundle\.css\?v=\d+)"/)?.[1];
assert.match(api, /AbortController/); assert.match(api, /DEFAULT_TIMEOUT_MS/); assert.match(api, /AI_TIMEOUT_MS/); assert.match(api, /credentials: 'same-origin'/); assert.match(api, /pending\.has\(key\)/);
assert.match(app, /window\.CEAApi\.request/); assert.match(app, /DEMO_SESSION_KEY/); assert.match(app, /safeStorageWrite\(sessionStorage/); assert.match(app, /cea-test-progress-v1/); assert.match(app, /persistLocal/); assert.match(app, /testSnapshot/); assert.match(app, /restoredOffline/); assert.match(app, /reportQuestionButton/);
assert.match(server, /route\('POST', '\/api\/question-reports'/); assert.match(server, /question_reports/); assert.match(server, /status='submitted'.*WHERE id=\? AND status='active'/s);
assert.match(db, /CREATE TABLE IF NOT EXISTS question_reports/); assert.match(html, /api-client\.js\?v=1/); assert.ok(stylesheetAsset && sw.includes(`'${stylesheetAsset}'`), 'service worker precaches the current versioned stylesheet'); assert.match(css, /max-width:430px/); assert.match(css, /min-height:44px/);
console.log('PASS resilience regressions: API timeout/coalescing, local recovery, question reporting and mobile touch targets.');

// Refresh-during-Practice-Mode-answer regression: clicking an option used to wait for the
// POST /api/tests/:id/answer feedback request to resolve before recording `st.answers[qn.id]`
// and calling touch() (which persists to localStorage). If the student refreshed in the gap
// between clicking and that response arriving -- very plausible on a slow/flaky mobile
// connection -- the click was silently lost: not saved locally, not saved server-side (that
// endpoint only returns feedback; it never writes to the test's answers column), so the
// question showed "Not answered" again after reload even though the student had answered it.
// The option's onclick handler must set st.answers[qn.id] and call touch() synchronously, in
// the same statement, before issuing any network request for Practice Mode feedback.
assert.match(app, /onclick:\s*\(\)\s*=>\s*\{\s*\n\s*if \(practiceMode && \(st\.feedback\[qn\.id\] \|\| st\.feedbackLoading\[qn\.id\]\)\) return;\s*\n(?:[^\n]*\n)*?\s*st\.answers\[qn\.id\] = k; touch\(\); draw\(\);\s*\n\s*\} \}, h\('span', \{ class: 'k' \}/,
  'the option click handler must set st.answers[qn.id] and call touch() synchronously (before any network request), in both Practice Mode and Real Exam Mode, so a refresh mid-request cannot silently drop an answered question');
console.log('PASS practice-mode answers are recorded (and saved locally) synchronously on click, closing the refresh-drops-the-answer race.');
