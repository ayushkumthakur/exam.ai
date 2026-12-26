'use strict';
// Regression tests for the Lighthouse performance/quality audit fixes:
//  1. A WCAG color-contrast failure on the landing hero (.auth-eyebrow and
//     .auth-hero-copy.muted both rendered in light mode's generic #64748b
//     "muted text" color, instead of their own intended colors, because
//     light-mode-polish.css's `:root[data-theme="light"] p, .muted { color:#64748b }`
//     rule has higher specificity and loads after them -- the same recurring
//     cascade bug already fixed elsewhere for .vocab-hero and .hero, see the
//     comment in public/style.css). Confirmed via Lighthouse: accessibility
//     score went from 0.96 (color-contrast failing at 4.43:1) to 1.0 after
//     this fix. These checks guard against the override being removed, or a
//     future edit reusing one of these class names elsewhere and re-breaking
//     the cascade without reapplying the fix.
//  2. app-config.js/api-client.js/app2.js/app.js moved from plain, parser-
//     blocking <script> tags to `defer`, which cut Lighthouse's measured
//     render-blocking wasted time from ~970ms to ~390ms. Order matters here:
//     app.js's very first line reads `window.CEA_CONFIG` (set by
//     app-config.js), so all four MUST stay in this exact relative order for
//     `defer` to preserve the dependency -- deferred scripts execute in
//     document order, immediately before DOMContentLoaded.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');

const html = read('public/index.html');
const style = read('public/style.css');
const bundle = read('public/styles.bundle.css');
const appJs = read('public/app.js');
const configJs = read('public/app-config.js');

// --- color-contrast fix ---
assert.match(style, /\.auth-eyebrow\s*\{\s*color:\s*var\(--brand\)\s*!important;\s*\}/,
  'auth-eyebrow must keep its brand-color !important override (light-mode-polish.css otherwise wins the cascade and renders it grey)');
assert.match(style, /\.auth-hero-copy\.muted\s*\{\s*color:\s*#55667c\s*!important;\s*\}/,
  'auth-hero-copy.muted must keep its darkened, WCAG-AA-passing color override');
// Same fix must have made it into the bundle actually served to browsers.
assert.match(bundle, /\.auth-eyebrow\s*\{\s*color:\s*var\(--brand\)\s*!important;\s*\}/,
  'styles.bundle.css is stale -- run `node scripts/build-css-bundle.js` after editing style.css');
assert.match(bundle, /\.auth-hero-copy\.muted\s*\{\s*color:\s*#55667c\s*!important;\s*\}/,
  'styles.bundle.css is stale -- run `node scripts/build-css-bundle.js` after editing style.css');

// --- render-blocking fix ---
assert.match(html, /<script defer src="\/app-config\.js">/,
  'app-config.js must stay deferred (render-blocking-insight regression)');
assert.match(html, /<script defer src="\/api-client\.js\?v=\d+">/,
  'api-client.js must stay deferred');
assert.match(html, /<script defer src="\/app2\.js\?v=\d+">/,
  'app2.js must stay deferred');
assert.match(html, /<script defer src="\/app\.js\?v=\d+">/,
  'app.js must stay deferred');

// Deferred scripts run in DOCUMENT ORDER, so app-config.js (which sets
// window.CEA_CONFIG) must still appear before the three body-end scripts,
// and app.js (which reads window.CEA_CONFIG on its very first line) must
// still come after api-client.js/app2.js in that same relative order.
const idx = name => html.indexOf('src="/' + name);
assert.ok(idx('app-config.js') < idx('api-client.js?'), 'app-config.js must load before api-client.js');
assert.ok(idx('api-client.js?') < idx('app2.js?'), 'api-client.js must load before app2.js');
assert.ok(idx('app2.js?') < idx('app.js?'), 'app2.js must load before app.js');
assert.match(appJs, /window\.CEA_CONFIG\.contactEmail/, 'app.js still depends on window.CEA_CONFIG being set by app-config.js first');
assert.match(configJs, /root\.CEA_CONFIG = Object\.freeze/, 'app-config.js still sets window.CEA_CONFIG synchronously');

console.log('PASS perf/quality audit regressions: color-contrast fix present in source + bundle, script defer order preserved');
