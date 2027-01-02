'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');

const html = read('public/index.html');
const app = read('public/app.js');
const app2 = read('public/app2.js');
const css = read('public/auth-account-upgrade.css');
const sw = read('public/sw.js');
const config = read('public/app-config.js');
const terms = read('public/terms.html');
const privacy = read('public/privacy.html');
const catalog = read('data/catalog.js');

assert.match(html, /<html lang="en">/);
assert.match(html, /name="description"/);
assert.match(html, /property="og:title"/);
assert.match(html, /property="og:description"/);
assert.match(html, /name="twitter:card"/);
assert.match(html, /viewport-fit=cover/);
assert.match(html, /boot-shell/);
assert.doesNotMatch(html, /Loading…|Loading\.\.\./);
assert.match(html, /<header class="boot-header">/);
assert.match(html, /<nav aria-label="Homepage">/);
assert.match(html, /<main class="boot-main">/);
assert.match(html, /<footer class="boot-footer">/);

assert.match(app, /h\('header', \{ class: 'landing-header' \}/);
assert.match(app, /h\('nav', \{ class: 'landing-nav'/);
assert.match(app, /h\('main', \{ class: 'landing-main' \}/);
assert.match(app, /siteFooter\('landing-footer'\)/);
assert.match(app, /h\('main', \{ class: 'page', id: 'page' \}/);
assert.match(app, /siteFooter\('app-footer'\)/);
for (const label of ['Features', 'Exams', 'FAQ', 'Try Demo', 'Sign In']) assert.ok(app.includes(label), 'landing navigation includes ' + label);
assert.match(app, /scrollIntoView\(\{ behavior: 'smooth' \}\)/);

assert.match(app, /const DEMO_EXAM_PRESETS = Object\.freeze/);
assert.match(app, /'UPSC CSE': 'UPSC_CSE'/);
assert.match(app, /'SSC CGL': 'SSC_CGL'/);
assert.match(app, /'SSC CHSL': 'SSC_CHSL'/);
assert.match(app, /'RRB NTPC': 'RRB_NTPC'/);
assert.match(app, /Banking: 'SBI_PO'/);
assert.match(app, /Defence: 'NDA'/);
assert.match(app, /onExam\(name, DEMO_EXAM_PRESETS\[name\]\)/);
assert.match(app, /S\.exams\.filter\(ex => ex\.id !== 'UPSC_CSAT'\)/);
assert.match(app, /onExam\(ex\.name, ex\.id\)/);
assert.match(app, /function showDemoSetup\(preselectedExamId = ''\)/);
assert.match(app, /examSelect\.value = S\.exams\.some/);
assert.match(app, /aria-controls': 'all-supported-exams'/);
assert.match(app, /allExamsList\.hidden = !expanded/);

for (const q of [
  'Is Competitive Exam AI free to try?',
  'Do I need an account to take the demo quiz?',
  'Which exams are supported?',
  'How can I delete my account and data?'
]) assert.ok(app.includes(q), 'FAQ includes: ' + q);
assert.match(app, /Profile → Delete account/);
for (const exam of ['NDA','JEE_MAIN','JEE_ADV','NEET']) assert.ok(catalog.includes("'" + exam + "'"), 'exam catalog includes ' + exam);

assert.match(config, /contactEmail/);
assert.match(config, /ayush1503008@gmail\.com/);
assert.match(app, /const CONTACT_EMAIL = window\.CEA_CONFIG\.contactEmail/);
assert.doesNotMatch(app, /ayush1503008@gmail\.com/);
assert.doesNotMatch(terms, /ayush1503008@gmail\.com/);
assert.doesNotMatch(privacy, /ayush1503008@gmail\.com/);
assert.match(terms, /data-contact-email/);
assert.match(privacy, /data-contact-email/);
assert.match(terms, /href="\/privacy\.html"/);
assert.match(privacy, /href="\/terms\.html"/);
assert.match(app, /Need help accessing your account\? Contact support/);
assert.match(app, /Competitive%20Exam%20AI%20-%20Password%20Recovery/);
assert.match(app, /\/api\/auth\/login/);
assert.match(app, /\/api\/auth\/signup/);
assert.match(app2, /Permanently delete account/);
assert.match(app2, /confirm_text: deleteWord\.value\.trim\(\)/);

assert.match(css, /\.landing-nav-wrap[^{]*\{[^}]*flex-wrap:wrap/);
assert.match(css, /\.landing-faq-grid[^{]*\{[^}]*minmax\(0,1fr\)/);
assert.match(css, /@media\(max-width:380px\)/);
assert.match(css, /overflow-x:clip/);
assert.match(css, /\.auth-all-exams\[hidden\]/);
assert.match(css, /\.boot-hero[^{]*\{[^}]*minmax\(0,1fr\)/);
assert.match(sw, /'\/app-config\.js'/);
const stylesheetAsset = html.match(/href="(\/styles\.bundle\.css\?v=\d+)"/)?.[1];
assert.ok(stylesheetAsset, 'homepage should load a versioned stylesheet bundle');
assert.ok(sw.includes(stylesheetAsset), 'service worker should precache the exact stylesheet URL used by the homepage');
assert.equal((html.match(/<link rel="stylesheet"/g) || []).length, 1, 'homepage should load a single stylesheet bundle');
assert.match(html, /app\.js\?v=40/);

console.log('PASS landing polish: shell, semantic landmarks, demo selection/reporting/restoration, FAQ, contact config, protected account flows and responsive layout checks.');

assert.doesNotMatch(app, /prompt\s*\(/, 'question reporting must not use native prompt');
assert.match(app, /Wrong answer key/);
assert.match(app, /Outdated info/);
assert.match(app, /Unclear question/);
assert.match(app, /Typo\/Formatting/);
assert.match(app, /reason\.value === 'Other'/);
assert.match(app, /Not saved to an account \(stored only on this device until submitted\)/);
assert.match(app, /Previous attempt restored/);
assert.match(app, /Resume unfinished demo/);
assert.match(app, /const resumableDemo =/);
assert.match(app, /function isValidSavedDemo\(saved\)/);
assert.doesNotMatch(app, /showDemoQuestions\(savedDemo\.data/, 'saved demo must not hijack the homepage');
assert.match(app, /5 questions · No timer/);
assert.match(app, /5 questions · Previous attempt restored/);
assert.match(app, /Please answer all 5 questions before submitting/);
assert.match(app, /report-actions/);
assert.match(app, /'Cancel'/);
assert.match(app, /width:fit-content/);
assert.match(app, /selected\.size === data\.questions\.length/);
assert.match(app, /demo-option-letter/);
assert.match(app, /demo-actions/);
assert.match(app, /demo-active/);
assert.match(app, /function stepLogin\(\) \{\s*email = '';\s*card\.classList\.remove\('demo-active'\)/);
assert.match(app, /function stepSignup\(\) \{\s*email = '';\s*card\.classList\.remove\('demo-active'\)/);
assert.match(css, /\.demo-option\.selected/);
assert.match(css, /\.demo-option-letter/);
assert.match(css, /top:50%;transform:translateY\(-50%\)/);
assert.match(css, /\.landing-faq-grid\{align-items:start\}/);
assert.match(css, /\.demo-actions\{[^}]*gap:/);
assert.match(css, /\.boot-feature-row span\{height:auto/);
assert.match(css, /\.question-report-panel/);
assert.match(css, /\.demo-progress\s*\{\s*display:flex;\s*flex-wrap:wrap;\s*align-items:center;\s*gap:6px;/);
assert.match(css, /\.demo-submit-error/);
assert.match(css, /\.demo-actions\.result-actions/);
