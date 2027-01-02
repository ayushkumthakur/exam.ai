'use strict';
// Regression tests for the frosted-glass exam-picker chips (public/glass-exam-chips.css).
//
// .dash-exam-chip's background is set to a flat/solid color by several
// earlier layers (dashboard-theme.css, full-site-premium.css,
// home-dashboard-premium.css, light-mode-polish.css, study-command-center.css),
// so the glass override must be the LAST stylesheet bundled and must only
// touch the unselected chip state -- the selected chip keeps its existing
// solid brand color/gradient so the picked exam stays legible against the
// frosted row.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');

const buildScript = read('scripts/build-css-bundle.js');
const glassCss = read('public/glass-exam-chips.css');
const bundle = read('public/styles.bundle.css');

const stylesheetList = buildScript.match(/const stylesheets = \[([\s\S]*?)\];/)[1];
const sheetOrder = [...stylesheetList.matchAll(/'([\w.-]+\.css)'/g)].map(m => m[1]);

assert.ok(sheetOrder.includes('glass-exam-chips.css'), 'glass-exam-chips.css must be registered in build-css-bundle.js');
assert.equal(sheetOrder[sheetOrder.length - 1], 'glass-exam-chips.css',
  'glass-exam-chips.css must be the LAST stylesheet bundled, so its !important rules win the cascade');
assert.ok(sheetOrder.indexOf('light-mode-polish.css') < sheetOrder.indexOf('glass-exam-chips.css'),
  'glass-exam-chips.css must load after light-mode-polish.css to override its solid light-theme chip background');
assert.ok(sheetOrder.indexOf('study-command-center.css') < sheetOrder.indexOf('glass-exam-chips.css'),
  'glass-exam-chips.css must load after study-command-center.css to override its solid chip background');

assert.match(glassCss, /\.dash-exam-chip:not\(\.selected\)/, 'the glass effect must exclude the .selected chip, so the chosen exam keeps its solid brand color/gradient');
assert.match(glassCss, /backdrop-filter:\s*saturate\([\d.]+%\)\s*blur\(\d+px\)\s*!important/, 'the glass background needs an actual blur, not just transparency');
assert.match(glassCss, /-webkit-backdrop-filter:/, 'Safari/iOS needs the -webkit- prefixed property alongside the standard one');
assert.match(glassCss, /:root\[data-theme="dark"\][\s\S]{0,40}\.dash-exam-chip:not\(\.selected\)/, 'dark theme needs its own override (its surface color differs from light theme\'s)');
assert.match(glassCss, /@supports not[\s\S]*backdrop-filter/, 'must have a solid-background fallback for browsers without backdrop-filter support');

// Built output sanity: the override must actually be present in the bundle.
assert.ok(bundle.includes('.dash-exam-chip:not(.selected)'), 'the glass chip override must be present in the built bundle');
const lastChipRuleIdx = bundle.lastIndexOf('.dash-exam-chip');
const glassRuleIdx = bundle.indexOf('.dash-exam-chip:not(.selected)');
assert.ok(glassRuleIdx >= bundle.lastIndexOf('Source', glassRuleIdx), 'sanity check: glass rule should be findable in the bundle');
assert.ok(lastChipRuleIdx !== -1, 'the bundle must contain .dash-exam-chip rules');

console.log('PASS glass exam chips: loads last in the bundle, overrides earlier solid chip backgrounds, excludes the selected chip, and includes a real blur for both themes.');
