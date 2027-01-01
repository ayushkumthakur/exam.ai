'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js', 'utf8');

// UPSC Practice must preserve the paper -> subject -> topic selection flow,
// even when a dashboard/recommendation link includes start=1.
assert.match(app, /if \(S\.user\.exam_id === 'UPSC_CSE' && !paperId\)[\s\S]*?Choose which Prelims paper/);
assert.match(app, /const subj = h\('select', \{ 'aria-label': 'Subject'[\s\S]*?const top = h\('select', \{ 'aria-label': 'Topic'/);
assert.match(app, /Select a subject and then a topic to practise focused UPSC Prelims questions/);
assert.match(app, /params\.get\('start'\) && S\.user\.exam_id !== 'UPSC_CSE'/);
console.log('PASS UPSC Practice keeps Paper, Subject and Topic selection visible before starting.');
