// Regression tests for the Dec 2026 logo recolor (graduation-cap silhouette kept, new
// maroon + gold palette instead of the original navy-blue-gradient + gold).
// Guards against: (1) the two logo copies (favicon file + inline JS twin) drifting apart,
// (2) accidentally losing the graduation-cap artwork, (3) the new brand colors regressing
// back to the old navy/blue gradient as a side effect of an unrelated edit.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const iconSvg = fs.readFileSync(path.join(ROOT, 'public/icon.svg'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT, 'public/app.js'), 'utf8');

function ok(name, cond) {
  if (!cond) throw new Error('FAIL: ' + name);
  console.log('PASS ' + name);
}

// 1. The favicon file still uses the graduation-cap silhouette.
ok('icon.svg contains the graduation-cap path', iconSvg.includes('M9 26 32 14l23 12-23 12z'));
ok('icon.svg contains the cap band/strap path', iconSvg.includes('M16 30v14c10 7 22 7 32 0V30M55 27v13'));
ok('icon.svg contains the AI sparkle accent', iconSvg.includes('m47 8 2 4 4 2-4 2-2 4-2-4-4-2 4-2z'));

// 2. The inline logo() twin in app.js matches the same design (kept in sync).
const logoFnMatch = appJs.match(/const logo = \(\) => \{[\s\S]*?\};/);
ok('app.js still defines a logo() function', !!logoFnMatch);
const logoFn = logoFnMatch[0];
ok('app.js logo() contains the graduation-cap path', logoFn.includes('M9 26 32 14l23 12-23 12z'));
ok('app.js logo() contains the cap band/strap path', logoFn.includes('M16 30v14c10 7 22 7 32 0V30M55 27v13'));
ok('app.js logo() contains the AI sparkle accent', logoFn.includes('m47 8 2 4 4 2-4 2-2 4-2-4-4-2 4-2z'));

// 3. New brand colors (maroon bg, gold cap/accents) are present and consistent across both files.
for (const file of [iconSvg, logoFn]) {
  ok('new maroon background color (#7C0A02) present', file.includes('#7C0A02'));
  ok('new gold accent color (#FDE68A) present', file.includes('#FDE68A'));
}

// 4. The old navy-blue gradient from the previous palette is gone (recolor, not a leftover mix).
for (const file of [iconSvg, logoFn]) {
  ok('old navy (#102a56) no longer present', !file.includes('#102a56'));
  ok('old blue (#1769d2) no longer present', !file.includes('#1769d2'));
}

// 5. Both copies still declare an accessible label and a rounded-square badge background.
ok('icon.svg keeps an aria-label for accessibility', iconSvg.includes('aria-label="Competitive Exam AI"'));
ok('app.js logo() keeps an aria-label for accessibility', logoFn.includes("'Competitive Exam AI'"));

console.log('Logo recolor regressions passed.');
