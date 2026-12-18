'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync(require('node:path').join(__dirname, '../public/app.js'), 'utf8');
const responsive = fs.readFileSync(require('node:path').join(__dirname, '../public/mock-test-responsive.css'), 'utf8');
const server = fs.readFileSync(require('node:path').join(__dirname, '../server.js'), 'utf8');
assert.match(app, /questionStemContent\(qn\)/, 'mock-test stems must render through the formatting-aware renderer');
assert.match(app, /question\?\.underlined_word|question\?\.underline_word/, 'underlined-word metadata must be supported');
assert.match(app, /h\('u', \{\}, explanationText\(source\.slice\(start \+ open\.length, finish\)\)\)/, 'explicit underline tags must render as underline elements');
assert.match(app, /question-format-warning/, 'missing underline metadata must be surfaced rather than silently hidden');
assert.match(responsive, /\.test-layout\s*\{\s*grid-template-columns:\s*minmax\(0, 1fr\) minmax\(230px, 280px\)/);
assert.match(responsive, /\.test-palette-card \.pal\s*\{\s*grid-template-columns:\s*repeat\(5, minmax\(0, 1fr\)\)/);
assert.match(responsive, /@media \(max-width: 820px\)[\s\S]*?\.test-layout\s*\{\s*grid-template-columns:\s*minmax\(0, 1fr\)/);
assert.match(server, /const repeatedConcepts = findDuplicateQuestionGroups\(qs\)/, 'test creation must reject reworded vocabulary duplicates');
console.log('PASS mock question formatting, missing-underline warning, palette sizing and semantic duplicate guard');

// Data regression: every question bank file under content/ that asks about
// "the underlined word(s)" must actually mark which word(s) are underlined,
// either with an explicit <u>...</u> tag or an underlined_word-style metadata
// field. Found 17 SSC CHSL vocabulary/grammar questions in
// content/ssc_chsl_batch3.json that referenced "the underlined word" with no
// underline anywhere in the question, so every student just saw the
// "Underline formatting is missing" warning instead of a real question.
const path = require('node:path');
const contentDir = path.join(__dirname, '..', 'content');
const contentFiles = fs.readdirSync(contentDir).filter(f => f.endsWith('.json'));
assert.ok(contentFiles.length > 0, 'question bank content files exist');
const brokenUnderlineQuestions = [];
for (const file of contentFiles) {
  const data = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8'));
  const qs = Array.isArray(data) ? data
    : Array.isArray(data.questions) ? data.questions
    : Array.isArray(data.papers) ? data.papers.flatMap(p => p.questions || [])
    : [];
  for (const q of qs) {
    if (!q || typeof q.text !== 'string' || !/underlined word/i.test(q.text)) continue;
    const hasTag = /<u>/i.test(q.text);
    const hasMeta = !!(q.underlined_word || q.underline_word || q.target_word || q.highlight_word || (q.formatting && q.formatting.underlined_word));
    if (!hasTag && !hasMeta) brokenUnderlineQuestions.push(file + ': ' + q.text.slice(0, 70));
  }
}
assert.deepEqual(brokenUnderlineQuestions, [], 'every question mentioning "the underlined word(s)" must mark the word with <u> or underlined_word metadata');
console.log('PASS every "underlined word" question across all content/*.json banks actually underlines a word.');
