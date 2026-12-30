'use strict';
// Regression test for a quality-audit finding: /api/admin/question-bank-quality flagged
// 94.6% of all questions (26,421 of 27,939) as "syllabus mismatch". The actual cause
// wasn't bad question content -- it was that `INSERT OR IGNORE INTO exams (...)` in
// db.js's seeding never set the `syllabus` column, so every exam except RRB_GROUP_D
// (which had a one-off hand-written backfill) had a permanently empty syllabus. The
// admin audit has nothing to compare a question's topic against when an exam's
// syllabus is empty, so it flags everything under that exam as a mismatch regardless
// of whether the question is actually fine.
//
// data/catalog.js already has a generic, exam-agnostic syllabusFor(exam) function
// (trusted and in production use for RRB_GROUP_D's own backfill) that derives a
// syllabus from an exam's own pattern sections plus the shared TOPICS dictionary. This
// test locks in that db.js now runs that same backfill for every exam still missing a
// syllabus, without touching one an admin has already customised.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'syllabus-backfill-'));
process.env.DATA_DIR = dataDir;
process.env.NODE_ENV = 'test';
delete require.cache[require.resolve('../db')];
const db = require('../db');
const { EXAMS, syllabusFor } = require('../data/catalog');

// Every active, catalogued exam should come out of a fresh boot with a non-empty syllabus.
const rows = db.prepare('SELECT id, syllabus FROM exams WHERE active=1').all();
assert.ok(rows.length > 0, 'exams table should be seeded');
const stillEmpty = rows.filter(row => {
  let parsed; try { parsed = JSON.parse(row.syllabus || 'null'); } catch { parsed = null; }
  return !Array.isArray(parsed) || parsed.length === 0;
});
assert.equal(stillEmpty.length, 0,
  `every active exam should have a non-empty syllabus after boot; still empty: ${stillEmpty.map(r => r.id).join(', ')}`);

// Spot-check a previously-affected exam (AFCAT had 573 questions and an empty syllabus
// before this fix) against the catalog's own generic derivation, so this test fails if
// someone changes the backfill to use different data than syllabusFor() itself.
const afcat = db.prepare("SELECT syllabus FROM exams WHERE id='AFCAT'").get();
assert.ok(afcat, 'AFCAT should exist in the seeded exams table');
const afcatSyllabus = JSON.parse(afcat.syllabus);
const expected = syllabusFor(EXAMS.find(exam => exam.id === 'AFCAT'));
assert.deepEqual(afcatSyllabus, expected, "AFCAT's backfilled syllabus should match data/catalog.js's own syllabusFor() output");

// Idempotency: a second boot against the same data dir must not change anything (and
// must not throw), so this migration is safe to run on every server start forever.
delete require.cache[require.resolve('../db')];
const db2 = require('../db');
const rowsAfterSecondBoot = db2.prepare('SELECT id, syllabus FROM exams WHERE active=1').all();
assert.deepEqual(rowsAfterSecondBoot, rows, 'a second boot must not change any exam\'s syllabus (idempotent, and must not clobber admin edits)');

// An admin-customised syllabus (set directly, simulating a prior admin edit) must
// survive a reboot untouched -- the backfill only ever fills in an empty syllabus.
db2.prepare("UPDATE exams SET syllabus=? WHERE id='AFCAT'").run(JSON.stringify([{ subject: 'Custom Subject', topics: ['Custom Topic'] }]));
delete require.cache[require.resolve('../db')];
const db3 = require('../db');
const afcatAfterAdminEdit = db3.prepare("SELECT syllabus FROM exams WHERE id='AFCAT'").get();
assert.deepEqual(JSON.parse(afcatAfterAdminEdit.syllabus), [{ subject: 'Custom Subject', topics: ['Custom Topic'] }],
  'the backfill must never overwrite a syllabus an admin has already set, even a minimal/custom one');

fs.rmSync(dataDir, { recursive: true, force: true });
console.log('PASS exam syllabus backfill: every catalogued exam gets a non-empty syllabus on boot, matches syllabusFor(), is idempotent, and never overwrites an admin-set syllabus.');
