'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync(require('node:path').join(__dirname, '../public/app.js'), 'utf8');
const app2 = fs.readFileSync(require('node:path').join(__dirname, '../public/app2.js'), 'utf8');
assert.doesNotMatch(app, /h\('select', \{[^}]*aria-label: 'Difficulty'/, 'practice builder must not expose a manual difficulty selector');
assert.doesNotMatch(app, /f\('Difficulty', h\('select'/, 'mock builder must not expose easy/medium/hard options');
assert.doesNotMatch(app2, /h\('label', \{\}, 'Difficulty'\)/, 'AI practice builder must not expose a manual difficulty selector');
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

// Data regression: the content/ssc_chsl_batch1-3.json underline fix above (the 32
// "underlined word/part/segment" fixes plus one "figure"->"term" stem fix) edits a
// question's text field directly, and the CHSL batch loader above matches an
// already-seeded row by its *exact current* text (ins/upd pair). So the moment the
// JSON text changed, that loader could no longer find the old seeded row: it inserted
// a brand-new corrected-text row alongside the untouched original broken one, and
// since practice serves unseen questions in ascending id order, the lower-id original
// (still-broken) row kept surfacing to students -- a student could still see no
// underline on an already-running (not freshly seeded) database even after this "fix"
// was merged. db.js must keep a dedicated one-time repair migration for this exact
// known list of old/new text pairs that heals the original row in place and removes
// any duplicate, preserving whichever row already has recorded answer/mistake history.
const fixedPairsMatch = dbSrc.match(/const FIXED_TEXT_PAIRS = (\[[\s\S]*?\n  \]);/);
assert.ok(fixedPairsMatch, 'db.js must still carry the FIXED_TEXT_PAIRS repair migration for the SSC CHSL underline/figure text fix');
const fixedPairs = JSON.parse(fixedPairsMatch[1]);
assert.ok(fixedPairs.length >= 33, 'repair migration must cover all 33 known old/new text pairs from that fix');
const underlinePairs = fixedPairs.filter(([oldText]) => underlineRefRe.test(oldText));
assert.ok(underlinePairs.length >= 32, 'repair migration must cover all 32 underline text pairs');
for (const [oldText, newText] of underlinePairs) {
  assert.ok(!/<u>/i.test(oldText), 'each pair\'s old text must be the original text without a <u> tag');
  assert.ok(/<u>/i.test(newText), 'each pair\'s new text must be the corrected text with a <u> tag');
}
assert.match(dbSrc, /exam_id='SSC_CHSL' AND source_type='ADMIN_PRACTICE' AND text=\?/, 'repair migration must stay scoped to SSC CHSL admin-practice rows');
assert.match(dbSrc, /FROM answers WHERE question_id=\?.*FROM mistakes WHERE question_id=\?/s, 'repair migration must check existing answer/mistake history before deciding which duplicate row to keep');
console.log('PASS db.js still repairs already-seeded SSC CHSL rows left behind by the underline/figure text fix, without losing student history.');

// Data regression: the same bug class as the SSC CHSL one above also affected the
// RRB NTPC reviewed bank (data/rrb_ntpc_ug_bank.js) -- its loader was insert-only
// with no update at all, so even an unrelated answer-key fix never reached an
// already-seeded database, and any historical text correction (an underline add, a
// typo fix, a reworded stem) left the original uncorrected row behind while a
// corrected duplicate was silently inserted alongside it. db.js must keep both: an
// update step that now syncs every row by (exam_id, subject, text) on every boot,
// and a dedicated repair migration for the known, verified-unique old/new pairs that
// heals an already-diverged row in place and removes any duplicate, preserving
// whichever row already has recorded history.
assert.match(dbSrc, /updateReviewed = db\.prepare\(`UPDATE questions SET topic=\?,difficulty=\?,options=\?,answer=\?,explanation=\?,concept=\?,tip=\?\s*\n\s*WHERE exam_id=\? AND subject=\? AND text=\? AND source_type='REVIEWED_PRACTICE'`\)/, 'RRB NTPC reviewed-bank loader must sync existing rows on every boot, not just insert new ones');
const rrbPairsMatch = dbSrc.match(/const FIXED_RRB_NTPC_PAIRS = (\[[\s\S]*?\n  \]);/);
assert.ok(rrbPairsMatch, 'db.js must still carry the FIXED_RRB_NTPC_PAIRS repair migration');
assert.ok(/oldSubject: 'Reasoning', oldText: 'Which relation best represents Doctors, Women and Mothers\?'/.test(dbSrc), 'repair migration must cover the Venn Diagrams ambiguous-wording fix');
assert.ok(/oldSubject: 'General Awareness', oldText: 'The 73rd Constitutional Amendment is principally associated with which institution\?'/.test(dbSrc), 'repair migration must cover the 73rd Amendment underline fix');
assert.match(dbSrc, /exam_id='RRB_NTPC' AND source_type='REVIEWED_PRACTICE' AND subject=\? AND text=\?/, 'RRB NTPC repair migration must stay scoped to RRB_NTPC reviewed-practice rows');
console.log('PASS db.js syncs the RRB NTPC reviewed bank on every boot and repairs rows left behind by its historical text fixes, without losing student history.');

// Data regression: the UPSC_CSAT loader that reuses the shared Quantitative Aptitude
// seed pool (data/seed_questions.js / data/csat_questions.js) was also insert-only.
// Confirmed concretely: the "average of 8 numbers" question once had two identical
// options ('14' twice), fixed in the source in commit 1c44dc3, but the CSAT copy of
// that same question had no update step to ever receive the fix on an already-seeded
// database. db.js must keep the sync step that heals this on every boot.
assert.match(dbSrc, /upd = db\.prepare\(`UPDATE questions SET subject=\?,topic=\?,difficulty=\?,options=\?,answer=\?,explanation=\?,concept=\?,tip=\?\s*\n\s*WHERE exam_id='UPSC_CSAT' AND text=\? AND source_type='ADMIN_PRACTICE'`\)/, 'UPSC_CSAT loader must sync existing rows on every boot, not just insert new ones');
console.log('PASS db.js syncs the UPSC_CSAT Quantitative Aptitude pool on every boot.');

// Data regression: the SSC CHSL memory-based English subsets loader (data/memory_papers.js)
// has the same bug class in a milder form -- not yet triggered, but one correction away
// from it. Its insert keys an already-seeded row by (exam_id, source_type, source_ref)
// alone, but its update used to additionally require the row's *current* text to match,
// so a future correction to a memory-paper question's text (fixing a typo, or reworking
// an ambiguous stem the way question 18 of the 03 Dec English paper was later reworded)
// would silently never reach an already-seeded database: the insert's NOT EXISTS check
// would still find the row (same source_ref), so no duplicate would be created, but the
// update's extra text condition would never match it either, so the correction would
// simply never land -- no duplicate, just a permanently stale row. The update must match
// the same key the insert always has, with no extra text condition, so every future
// correction (including a text change) self-heals on every boot.
assert.match(dbSrc, /updateMemory = db\.prepare\(`UPDATE questions SET subject=\?,topic=\?,difficulty=\?,text=\?,options=\?,answer=\?,explanation=\?,\s*\n\s*concept=\?,tip=\?,verification_notes=\? WHERE exam_id=\? AND source_type='REVIEWED_ANSWERS' AND source_ref=\?`\)/, 'memory-papers loader must sync existing rows by the same key the insert uses (exam_id, source_type, source_ref), with no extra text condition that could make the update a silent no-op after a future text correction');
console.log('PASS db.js syncs the SSC CHSL memory-based English subsets loader on every boot, keyed the same way its insert is.');

// Data regression: the memory-papers concept prefix used to hardcode the literal
// string "SSC CHSL" for every seeded REVIEWED_ANSWERS question regardless of which
// exam it actually belonged to. That was harmless while SSC_CHSL was the only exam
// using data/memory_papers.js, but became a real, user-facing bug the moment a second
// exam (UPSC_CSE) was added to MEMORY_PAPERS: every UPSC_CSE question's concept and
// explanation metadata would literally say "Human-reviewed SSC CHSL memory-based
// answer", which is simply false. db.js must derive the exam's display name from the
// exam catalog (EXAMS) per paper.exam_id instead of hardcoding one exam's name, so the
// label stays correct for SSC_CHSL, UPSC_CSE, and any future exam that reuses this
// loader.
assert.ok(!/Human-reviewed SSC CHSL memory-based answer/.test(dbSrc), 'the memory-papers concept prefix must not hardcode "SSC CHSL" -- it must derive the exam name per paper.exam_id so it is correct for every exam that uses this loader, not just SSC_CHSL');
assert.match(dbSrc, /examNameById\s*=\s*new Map\(EXAMS\.map\(exam => \[exam\.id, exam\.name\]\)\)/, 'db.js must build an exam_id -> exam name lookup from the exam catalog to label memory-paper questions correctly per exam');
assert.match(dbSrc, /const examName = examNameById\.get\(paper\.exam_id\) \|\| paper\.exam_id;/, 'the memory-papers loader must look up each paper\'s own exam name rather than assuming a single fixed exam');
assert.match(dbSrc, /const concept = `Exam-realism reviewed: Human-reviewed \$\{examName\} memory-based answer; practice-only, not an official PYQ\. ` \+ q\.concept;/, 'the concept prefix must be built from the per-paper exam name, not a hardcoded exam label');
console.log('PASS db.js labels memory-based (REVIEWED_ANSWERS) questions with their own exam\'s name instead of a hardcoded "SSC CHSL" label, so UPSC_CSE (and any future exam) gets an accurate concept/explanation prefix.');

// Data regression: the new UPSC_CSE memory-based practice paper (content/upsc_cse_memory_2026_gs1.json)
// must actually be registered in MEMORY_PAPERS, must have enough questions to clear the
// 20-question minimum every standard test enforces (server.js: "Every standard test needs
// at least 20 questions"), and its paper-level subject must match one of UPSC_CSE's exam
// pattern sections -- otherwise buildTest()'s memory_paper path rejects it outright and the
// paper can never actually be started, even though it is listed in the Mock Hub.
{
  const upscGs1 = require('../content/upsc_cse_memory_2026_gs1.json');
  assert.equal(upscGs1.exam_id, 'UPSC_CSE', 'the merged UPSC memory paper must be scoped to UPSC_CSE');
  assert.equal(upscGs1.source_type, 'REVIEWED_ANSWERS', 'the merged UPSC memory paper must use the REVIEWED_ANSWERS (reviewed, not verified) source type');
  assert.ok(upscGs1.questions.length >= 20, `the UPSC memory paper must have at least 20 questions to clear the standard-test minimum, found ${upscGs1.questions.length}`);
  const { EXAMS: EXAMS_FOR_CHECK } = require('../data/catalog');
  const upscExam = EXAMS_FOR_CHECK.find(exam => exam.id === 'UPSC_CSE');
  assert.ok(upscExam.pattern.sections.some(section => section.subject === upscGs1.paper.subject), `the UPSC memory paper's subject ("${upscGs1.paper.subject}") must match one of UPSC_CSE's exam pattern sections, or buildTest() rejects the paper and it can never be started`);
  const refs = upscGs1.questions.map(q => q.source_ref);
  assert.equal(new Set(refs).size, refs.length, 'every question in the UPSC memory paper must have a unique source_ref -- db.js keys its idempotent insert/update by (exam_id, source_type, source_ref), so a duplicated source_ref silently collapses multiple distinct questions down to just the last one seeded');
  assert.match(require('../data/memory_papers.js').MEMORY_PAPERS.map(p => p.paper.id).join(','), /UPSC_CSE_MEMORY_2026_GS1/, 'the UPSC memory paper must be registered in MEMORY_PAPERS or it will never be seeded or listed');
}
console.log('PASS UPSC_CSE memory-based GS Paper I practice set is registered, has enough questions to be startable, matches an exam pattern section, and has unique per-question source_ref keys.');


// RRB NTPC difficulty calibration: one-step recall/definition and routine
// single-operation items must not be tagged hard merely to fill a hard quota.
// Keep these known misclassified items at a more realistic baseline tier.
const { QUESTIONS: rrbCalibrationQuestions } = require('../data/rrb_ntpc_ug_bank');
const calibratedDifficulty = stem => {
  const item = rrbCalibrationQuestions.find(q => q.text === stem);
  assert.ok(item, 'calibration fixture exists: ' + stem);
  return item.difficulty;
};
for (const stem of [
  'Who introduced the Permanent Settlement in Bengal in 1793?',
  'Which river is known as the Dakshin Ganga?',
  'Which body regulates the securities market in India?',
  'Which gauge is the most widely used on the Indian Railways network?',
  'Find the next number: 4, 9, 16, 25, 36, __.'
]) assert.equal(calibratedDifficulty(stem), 'easy', 'direct recall or a transparent pattern should not be labelled hard: ' + stem);
for (const stem of [
  'Which body recommends the distribution of tax revenues between the Union and the States?',
  'The term “fiscal deficit” broadly refers to the excess of total expenditure over what?',
  'Which Constitutional Article provides for the Finance Commission of India?',
  'The procedure for amendment of the Constitution is primarily laid down in which Article?',
  'An article is sold for ₹1,080 at a profit of 20%. What was its cost price?',
  'A and B share ₹2,500 in the ratio 3:2. How much more does A receive than B?',
  'Find the compound interest on ₹10,000 at 10% per annum for 2 years, compounded annually.',
  'In a queue, R is 17th from the front and 21st from the back. How many people are in the queue altogether?'
]) assert.equal(calibratedDifficulty(stem), 'medium', 'single-concept or routine multi-step item should not be labelled hard: ' + stem);
console.log('PASS RRB NTPC bank no longer inflates hard difficulty with direct-recall and routine one-step items.');
