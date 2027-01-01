'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js', 'utf8');
const app2 = fs.readFileSync('public/app2.js', 'utf8');
const server = fs.readFileSync('server.js', 'utf8');

assert.doesNotMatch(app, /\['ca',\s*'Current Affairs'\]/, 'Current Affairs must not appear in primary navigation');
assert.doesNotMatch(app, /label:\s*'Current Affairs'/, 'Current Affairs must not appear in sidebar navigation');
assert.doesNotMatch(app, /ca:\s*pgCA|async function pgCA\s*\(/, 'Current Affairs page must not be routable');
assert.doesNotMatch(app.match(/function pgMore\(\)[\s\S]*?\n\}/)?.[0] || '', /Current Affairs|href:\s*'#\/ca'/, 'Current Affairs must not appear in More navigation');
assert.doesNotMatch(app2, /async function pgCA\s*\(|caFeedPanel|Current-affairs feed health|Saved Current Affairs/, 'Current Affairs page, saved-items section and admin feed panel must be removed');
assert.doesNotMatch(server, /server\.listen\([\s\S]*?startCurrentAffairsAutoRefresh\s*\(/, 'Server startup must not start automatic Current Affairs updates');

console.log('PASS Current Affairs UI removed and scheduled refresh disabled');
