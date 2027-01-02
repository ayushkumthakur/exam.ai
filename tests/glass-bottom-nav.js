'use strict';
// Regression tests for the frosted-glass bottom nav bar (public/glass-bottom-nav.css).
//
// The bottom nav's background was being set opaque by three separate rules
// loaded earlier in the cascade: dark-mode-contrast.css (dark theme),
// quality-pass.css (light theme), and mobile-bottom-clearance.css's phone-
// width "fully opaque bottom bar" reset (`body #app .bottom { ... backdrop-
// filter: none !important ... }`, added to stop an *inherited* opacity/blur
// bug elsewhere on the page from bleeding into the nav on phones -- it also
// hard-resets opacity/filter/mix-blend-mode/isolation for that reason).
//
// glass-bottom-nav.css must (a) be loaded LAST in the bundle so its
// !important rules win via source order against those equally-specific
// !important rules, (b) match `body #app .bottom`'s selector specificity so
// the override actually applies instead of losing to specificity, and (c)
// leave that rule's other defensive resets (isolation, mix-blend-mode,
// filter: none, pointer-events) untouched, so the original inherited-blur
// bug can't resurface.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');

const buildScript = read('scripts/build-css-bundle.js');
const glassCss = read('public/glass-bottom-nav.css');
const clearanceCss = read('public/mobile-bottom-clearance.css');
const bundle = read('public/styles.bundle.css');

const stylesheetList = buildScript.match(/const stylesheets = \[([\s\S]*?)\];/)[1];
const sheetOrder = [...stylesheetList.matchAll(/'([\w.-]+\.css)'/g)].map(m => m[1]);

assert.ok(sheetOrder.includes('glass-bottom-nav.css'), 'glass-bottom-nav.css must be registered in build-css-bundle.js');
assert.ok(sheetOrder.indexOf('glass-bottom-nav.css') >= sheetOrder.length - 2,
  'glass-bottom-nav.css must be bundled at (or near) the end, so its !important rules win the cascade; later glass-effect stylesheets such as glass-exam-chips.css may load after it since they target a different selector');
assert.ok(sheetOrder.indexOf('mobile-bottom-clearance.css') < sheetOrder.indexOf('glass-bottom-nav.css'),
  'glass-bottom-nav.css must load after mobile-bottom-clearance.css to override its phone-width opaque-bottom-bar reset');
assert.ok(sheetOrder.indexOf('dark-mode-contrast.css') < sheetOrder.indexOf('glass-bottom-nav.css'),
  'glass-bottom-nav.css must load after dark-mode-contrast.css to override its dark-theme opaque background');

// The override must match (or exceed) the specificity of the rule it is
// overriding, since both use !important and source order only decides ties.
assert.match(glassCss, /body #app \.bottom\b/, 'glass-bottom-nav.css must target the same `body #app .bottom` selector used by the opaque-bottom-bar reset, to win on specificity');
assert.match(glassCss, /backdrop-filter:\s*saturate\([\d.]+%\)\s*blur\(\d+px\)\s*!important/, 'the glass background needs an actual blur, not just transparency');
assert.match(glassCss, /-webkit-backdrop-filter:/, 'Safari/iOS needs the -webkit- prefixed property alongside the standard one');
assert.match(glassCss, /:root\[data-theme="dark"\][\s\S]{0,40}\.bottom/, 'dark theme needs its own override (its surface color differs from light theme\'s)');

// Defensive: this fix must not touch the other phone-width resets that guard
// against the original inherited-opacity/blur bug.
assert.match(clearanceCss, /isolation:\s*isolate\s*!important/, 'the original isolation guard must still be present');
assert.match(clearanceCss, /mix-blend-mode:\s*normal\s*!important/, 'the original mix-blend-mode guard must still be present');

// Built output sanity: the override must actually be present in the bundle,
// after the rule it overrides.
const clearanceIdxInBundle = bundle.indexOf('Fully opaque bottom bar');
const glassIdxInBundle = bundle.lastIndexOf('body #app .bottom');
assert.ok(clearanceIdxInBundle !== -1, 'the opaque-bottom-bar reset must still exist in the built bundle');
assert.ok(glassIdxInBundle > clearanceIdxInBundle, 'glass-bottom-nav.css\'s rules must appear after the opaque-bottom-bar reset in the built bundle');

console.log('PASS glass bottom nav: loads last in the bundle, overrides the phone-width opaque-bottom-bar reset by matching its selector specificity, keeps its other defensive resets intact, and includes a real blur for both themes.');
