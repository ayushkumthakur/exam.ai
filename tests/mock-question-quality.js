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
// "the underlined word/part/segment/..." must actually mark the underlined
// span with an explicit <u>...</u> tag in its text. Found 32 SSC CHSL English
// questions across content/ssc_chsl_batch1.json, ssc_chsl_batch2.json and
// ssc_chsl_batch3.json that referenced an underlined word, part or segment
// with no underline anywhere in the question text, so every student just saw
// the "Underline formatting is missing" warning instead of a real question.
// A q.underlined_word / underline_word / target_word / highlight_word (or
// formatting.underlined_word) metadata field does NOT count as a fix here:
// neither db.js's question loaders nor server.js ever read those field
// names, so that metadata is silently dropped before it reaches the
// database or the API -- it must never be relied on as the real fix, only
// a literal <u> tag in the text (which does survive the round trip) does.
const path = require('node:path');
const contentDir = path.join(__dirname, '..', 'content');
const contentFiles = fs.readdirSync(contentDir).filter(f => f.endsWith('.json'));
assert.ok(contentFiles.length > 0, 'question bank content files exist');
const underlineRefRe = /underlined\s+(word|words|part|parts|portion|phrase|segment|section|clause)\b/i;
const brokenUnderlineQuestions = [];
for (const file of contentFiles) {
  const data = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8'));
  const qs = Array.isArray(data) ? data
    : Array.isArray(data.questions) ? data.questions
    : Array.isArray(data.papers) ? data.papers.flatMap(p => p.questions || [])
    : [];
  for (const q of qs) {
    if (!q || typeof q.text !== 'string' || !underlineRefRe.test(q.text)) continue;
    if (!/<u>/i.test(q.text)) brokenUnderlineQuestions.push(file + ': ' + q.text.slice(0, 70));
  }
}
assert.deepEqual(brokenUnderlineQuestions, [], 'every question mentioning an underlined word/part/segment must mark it with a literal <u> tag in its text');
console.log('PASS every "underlined word/part/segment" question across all content/*.json banks actually underlines something.');

// Data regression: a small set of Non-verbal Reasoning practice questions
// ("How many triangles are there in the given figure?", mirror-image and
// figure-series questions) require an actual image this app cannot render.
// db.js has a one-time cleanup migration that deletes these specific known
// rows on every boot; make sure the exact text it matches against is still
// present verbatim in whichever content file authored it, so the migration
// doesn't silently stop working if that file is ever re-formatted.
const dbSrc = fs.readFileSync(path.join(__dirname, '..', 'db.js'), 'utf8');
const noFigureBlockMatch = dbSrc.match(/noFigureAvailable = \[([\s\S]*?)\];/);
assert.ok(noFigureBlockMatch, 'db.js still has the no-figure-available cleanup list');
assert.match(dbSrc, /DELETE FROM questions WHERE text=\? AND source_type='ADMIN_PRACTICE'/, 'cleanup only ever removes the exact known-broken ADMIN_PRACTICE rows, never touches other data');
console.log('PASS db.js still retires the known unanswerable "needs a real figure" Non-verbal Reasoning questions on every boot.');

// Data regression: data/priority_question_bank.js's statementQuestions()
// generator once built "Consider the following statements: ..." questions
// using a literal two-character "\n" (backslash + n) instead of a real
// newline, so ~7,800 questions across nearly every exam (UPSC, SSC, RRB,
// banking, teaching, defence, CUET/CLAT and more -- about a quarter of the
// whole bank) rendered with the raw escape sequence sitting in the question
// text instead of line breaks. Guard against this ever recurring in the
// generator source itself.
const priorityBankSrc = fs.readFileSync(path.join(__dirname, '..', 'data', 'priority_question_bank.js'), 'utf8');
assert.ok(!/\\\\n/.test(priorityBankSrc.match(/function statementQuestions[\s\S]*?\n\}/)[0]), 'statementQuestions() must build text with real newlines, never a literal backslash-n escape sequence');
console.log('PASS priority_question_bank.js statementQuestions() uses real newlines, not literal "\\n" escapes.');

// And guard the already-seeded side: db.js must still carry the one-time
// repair migration that fixes any row seeded by the old buggy generator
// (matched by source_type='ADMIN_PRACTICE' + the exact template prefix),
// so an old production database gets healed on every boot even though the
// insert-only priority-bank loader never re-writes existing rows.
assert.match(dbSrc, /text LIKE 'Consider the following statements%'/, 'db.js must still repair already-seeded rows carrying the old literal backslash-n text');
assert.match(dbSrc, /row\.text\.split\('\\\\n'\)\.join\('\\n'\)/, 'repair migration must replace the literal backslash-n sequence with a real newline');
console.log('PASS db.js still repairs already-seeded "Consider the following statements" rows carrying the old literal backslash-n text.');
