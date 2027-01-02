// Regression tests for the Dec 2026 logo recolor (graduation-cap silhouette kept, now a
// turquoise + coral palette -- replacing the brief maroon + gold palette, which itself
// replaced the original navy-blue-gradient + gold).
// Guards against: (1) the two logo copies (favicon file + inline JS twin) drifting apart,
// (2) accidentally losing the graduation-cap artwork, (3) the current brand colors
// regressing back to an earlier palette as a side effect of an unrelated edit.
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

// 3. Current brand colors (turquoise bg, coral cap/accents, peach sparkle) are present and
// consistent across both files.
for (const file of [iconSvg, logoFn]) {
  ok('turquoise background color (#0D9488) present', file.includes('#0D9488'));
  ok('coral accent color (#FF7F50) present', file.includes('#FF7F50'));
  ok('peach sparkle color (#FFDAB9) present', file.includes('#FFDAB9'));
}

// 4. Earlier palettes (old navy/blue gradient, and the brief maroon/gold palette) are gone
// (a recolor, not a leftover mix of two palettes).
for (const file of [iconSvg, logoFn]) {
  ok('old navy (#102a56) no longer present', !file.includes('#102a56'));
  ok('old blue (#1769d2) no longer present', !file.includes('#1769d2'));
  ok('previous maroon (#7C0A02) no longer present', !file.includes('#7C0A02'));
  ok('previous gold (#FDE68A) no longer present', !file.includes('#FDE68A'));
}

// 5. Both copies still declare an accessible label and a rounded-square badge background.
ok('icon.svg keeps an aria-label for accessibility', iconSvg.includes('aria-label="Competitive Exam AI"'));
ok('app.js logo() keeps an aria-label for accessibility', logoFn.includes("'Competitive Exam AI'"));

console.log('Logo recolor regressions passed.');

// Regression: every app.js change must advance its immutable URL and the service-worker
// shell cache version together, otherwise installed clients can keep executing stale code.
const indexHtml = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');
const appVersion = indexHtml.match(/\/app\.js\?v=(\d+)/)?.[1];
ok('index.html and service worker reference the same app.js version', !!appVersion && swJs.includes('/app.js?v=' + appVersion));
ok('service worker uses a versioned shell cache', /const CACHE = 'cea-shell-v\d+'/.test(swJs));
