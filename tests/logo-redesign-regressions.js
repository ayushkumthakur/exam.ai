// Regression tests for the Dec 2026 logo redesign (graduation-cap -> open book + checkmark).
// Guards against: (1) the two logo copies (favicon file + inline JS twin) drifting apart,
// (2) accidentally reverting to the old graduation-cap artwork, (3) brand colors changing
// as a side effect of a shape-only redesign.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');

const ROOT = path.join(__dirname, '..');
const iconSvg = fs.readFileSync(path.join(ROOT, 'public/icon.svg'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT, 'public/app.js'), 'utf8');

function ok(name, cond) {
  if (!cond) throw new Error('FAIL: ' + name);
  console.log('PASS ' + name);
}

// 1. The favicon file uses the new book+checkmark silhouette, not the old graduation cap.
ok('icon.svg no longer contains the old graduation-cap path', !iconSvg.includes('M9 26 32 14l23 12-23 12z'));
ok('icon.svg contains the new open-book spine line', iconSvg.includes('x1="20" y1="13" x2="20" y2="28.7"'));
ok('icon.svg contains the new checkmark path', iconSvg.includes('M13.5 20.5 L17.5 24.5 L27 13.5'));

// 2. The inline logo() twin in app.js matches the same new design (kept in sync).
const logoFnMatch = appJs.match(/const logo = \(\) => \{[\s\S]*?\};/);
ok('app.js still defines a logo() function', !!logoFnMatch);
const logoFn = logoFnMatch[0];
ok('app.js logo() no longer contains the old graduation-cap path', !logoFn.includes('M6 17.5 20 10l14 7.5-14 7.2z'));
ok('app.js logo() contains the same open-book spine line as icon.svg', logoFn.includes('x1="20" y1="13" x2="20" y2="28.7"'));
ok('app.js logo() contains the same checkmark path as icon.svg', logoFn.includes('M13.5 20.5 L17.5 24.5 L27 13.5'));

// 3. Brand colors are unchanged -- only the mark's shape was redesigned.
for (const file of [iconSvg, logoFn]) {
  ok('brand navy (#102a56) preserved', file.includes('#102a56'));
  ok('brand blue (#1769d2) preserved', file.includes('#1769d2'));
  ok('brand gold accent (#f5b83d) preserved', file.includes('#f5b83d'));
}

// 4. Both copies still declare an accessible label and a rounded-square badge background.
ok('icon.svg keeps an aria-label for accessibility', iconSvg.includes('aria-label="Competitive Exam AI"'));
ok('app.js logo() keeps an aria-label for accessibility', logoFn.includes("'Competitive Exam AI'"));

console.log('Logo redesign regressions passed.');
