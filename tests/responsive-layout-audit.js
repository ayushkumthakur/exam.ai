'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('public/index.html');
const versionedCssHref = html.match(/<link rel="stylesheet" href="(\/styles\.bundle\.css\?v=\d+)">/)?.[1];
assert.ok(versionedCssHref, 'index.html loads a versioned stylesheet bundle');
const bundle = read('public/styles.bundle.css');
const mobile = read('public/mobile-reference.css');
const desktop = read('public/full-site-premium.css');
const base = read('public/style.css');
const mockTest = read('public/mock-test-responsive.css');
const upgrade = read('public/site-upgrade-v3.css');

assert.match(html, /name="viewport"[^>]*width=device-width[^>]*viewport-fit=cover/i);
assert.ok(html.includes(versionedCssHref));
assert.match(bundle, /\.mock-brand-hero/);
assert.match(bundle, /\.landing-nav-wrap/);

assert.match(mobile, /@media\s*\(max-width:\s*820px\)/);
assert.match(mobile, /@media\s*\(max-width:\s*520px\)/);
assert.match(mobile, /\.mock-brand-hero/);
assert.match(mobile, /\.mock-hero-copy h1/);
assert.match(mobile, /flex-wrap:\s*wrap/);
assert.match(mobile, /min-height:\s*44px/);
assert.match(mobile, /env\(safe-area-inset-bottom\)/);

assert.match(desktop, /@media\s*\(min-width:\s*821px\)/);
assert.match(desktop, /\.dashboard-hero/);
assert.match(base, /\.shell\s*\{/);
assert.match(bundle, /\.test-sticky-header/);
assert.match(mockTest, /\.test-sticky-header/);
assert.match(mockTest, /\.test-palette-summary/);
assert.match(mockTest, /\.pal\s*\{[\s\S]*grid-template-columns/);
assert.match(mockTest, /@media\s*\(max-width:\s*820px\)/);
assert.match(mockTest, /@media\s*\(max-width:\s*520px\)/);
assert.match(mockTest, /@media\s*\(min-width:\s*821px\)/);
assert.match(mockTest, /min-height:\s*44px/);
const profileUi = read('public/app2.js');
assert.match(profileUi, /Account security/);
assert.match(profileUi, /pyq-provenance-audit/);
assert.match(profileUi, /Provenance & coverage audit/);
assert.match(profileUi, /Records needing correction/);
console.log('PASS admin PYQ provenance dashboard hooks and correction review section.');
assert.match(profileUi, /\/api\/auth\/set-password/);
assert.match(profileUi, /This device remains signed in/);
assert.match(profileUi, /other device sessions are signed out/);
console.log('PASS account-security profile UI and authenticated password-change path audit.');

const app = read('public/app.js');
const app2 = read('public/app2.js');
const navLine = app.split('\n').find(line => line.startsWith('const NAV ='));
assert.ok(navLine, 'primary navigation definition exists');
assert.doesNotMatch(navLine, /vocabulary/);
assert.doesNotMatch(app, /\{ label: 'Vocabulary Lab'/);
assert.ok(app.includes("['vocabulary', 'Vocabulary Lab']"), 'More page includes Vocabulary Lab');

console.log('PASS Vocabulary Lab is grouped under More, not primary or desktop sidebar navigation.');

const homeSource = app.slice(app.indexOf('async function pgHome()'), app.indexOf('// ---------- question session runner'));
assert.doesNotMatch(homeSource, /get\('\/api\/progress'\)/, 'home avoids loading a duplicate detailed progress panel');
assert.doesNotMatch(homeSource, /dash-ai-action/, 'AI Tutor remains in navigation without a duplicate home hero button');
assert.doesNotMatch(homeSource, /dash-panel-foot/, 'recommendation panel has no duplicate practice/PYQ shortcuts');
assert.match(homeSource, /return h\('div', \{ class: 'dashboard stack' \}, hero, examPicker, stats, recommendPanel, columns, recentBlock\)/);
console.log('PASS home dashboard cleanup removes duplicated shortcuts and repeated progress panel while preserving core dashboard sections.');
const vocabData = read('public/vocab_words.json');
const styles = read('public/style.css');
assert.match(app, /Vocabulary Lab/);
assert.match(app, /vocabulary: pgVocabulary/);
assert.match(app, /const VOCAB_WORDS = await loadVocabWords\(\)/);
assert.match(app, /fetch\('\/vocab_words\.json'\)/);
assert.match(vocabData, /"word":"Misogynist"/);
assert.match(vocabData, /"word":"Misanthrope"/);
assert.match(vocabData, /"hindi"/);
assert.match(vocabData, /"synonyms"/);
assert.match(vocabData, /"antonyms"/);
assert.match(app, /Memory trick/);
assert.match(app, /Start quiz/);
assert.match(styles, /\.vocab-layout/);
assert.match(styles, /\.vocab-options/);
assert.match(styles, /@media\(max-width:760px\)/);
console.log('PASS responsive + Vocabulary Lab regression audit: viewport, mobile breakpoints, Mock Test Arena wrapping, safe-area spacing, mock timer/header wrapping, responsive question palette, desktop styling.');

// ---- Product Hunt launch-readiness regressions ----

// 1. Static files served with the correct MIME type (previously robots.txt,
//    sitemap.xml and manifest.webmanifest were all served as
//    application/octet-stream, hurting Google indexing and PWA installability).
const serverSrc = read('server.js');
const mimeLine = serverSrc.split('\n').find(line => line.includes('const MIME ='));
assert.ok(mimeLine, 'server.js defines a MIME map');
assert.match(mimeLine, /'\.txt':\s*'text\/plain/);
assert.match(mimeLine, /'\.xml':\s*'application\/xml/);
assert.match(mimeLine, /'\.webmanifest':\s*'application\/manifest\+json/);
assert.match(mimeLine, /'\.jpg':\s*'image\/jpeg/);
console.log('PASS static MIME map serves robots.txt/sitemap.xml/manifest.webmanifest/og-image.jpg with correct content types.');

// 2. Onboarding exam-picker screen must not overflow narrow phone viewports.
//    Root cause was a CSS-grid `.auth > div` wrapper with the browser default
//    min-width:auto, which let the exam-card content force the wrapper (and
//    the whole .examgrid) wider than the viewport. Guard both parts of the fix.
assert.match(app, /h\('div', \{ style: 'width:100%;max-width:760px;min-width:0' \}, card\)/,
  'onboarding wrapper div sets min-width:0 so it cannot overflow its grid track');
const brandRefresh = read('public/brand-color-refresh.css');
assert.match(brandRefresh, /@media \(max-width: 480px\) \{[\s\S]*\.examgrid,[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*!important/,
  'narrow phones collapse .examgrid back to a single column');
console.log('PASS onboarding exam-picker no longer overflows narrow phone viewports (360-430px).');

// 3. Social sharing metadata for Product Hunt link previews.
assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+\/og-image\.jpg">/);
assert.match(html, /<meta property="og:image:width" content="1200">/);
assert.match(html, /<meta property="og:image:height" content="630">/);
assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
assert.match(html, /<meta name="twitter:image" content="https:\/\/[^"]+\/og-image\.jpg">/);
assert.match(html, /"@type":"WebApplication"/);
assert.doesNotMatch(html, /aggregateRating|reviewCount|ratingValue/, 'structured data must not invent ratings/reviews');
assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'og-image.jpg')), 'og-image.jpg asset exists');
console.log('PASS Open Graph/Twitter image metadata and honest WebApplication structured data are present.');

// 4. Service worker precache list must stay in sync with index.html's actual
//    stylesheet versions, so it doesn't silently go stale again.
const swSrc = read('public/sw.js');
const cssLinks = [...html.matchAll(/<link rel="stylesheet" href="(\/[^"]+\.css\?v=\d+)">/g)].map(m => m[1]);
assert.equal(cssLinks.length, 1, 'index.html loads one versioned stylesheet bundle');
for (const href of cssLinks) {
  assert.ok(swSrc.includes(`'${href}'`), `sw.js precache list includes ${href}`);
}
console.log('PASS service worker precache list includes the single bundled stylesheet.');

// 5. Logged-out homepage has a real hero/conversion section (Product Hunt),
//    not just a bare login form, and names the exams it actually supports.
assert.match(app, /function authHero\(/);
assert.match(app, /Sign Up \/ Sign In/);
assert.match(app, /Sign In/);
assert.match(app, /Sign Up/);
assert.doesNotMatch(app, /Try a Mock Test/, 'the signed-out page must not promise guest mock access');
for (const exam of ['UPSC CSE', 'SSC CGL', 'SSC CHSL', 'RRB NTPC']) {
  assert.ok(app.includes(exam), `homepage hero names a supported exam: ${exam}`);
}
assert.match(app, /h\('div', \{ class: 'auth-wrap' \}, hero, card\)/,
  'hero and account card remain together in the semantic landing main');
assert.match(app, /h\('main', \{ class: 'landing-main' \}/);
assert.match(app, /siteFooter\('landing-footer'\)/);
console.log('PASS logged-out homepage shows a real hero section with supported exams and honest signup/login CTAs.');

assert.match(app, /upsc-mock-hero/);
assert.match(app, /upsc-paper-card/);
assert.match(app, /upsc-paper-gs/);
assert.match(app, /upsc-paper-csat/);
assert.match(app, /Start Paper I Practice/);
assert.match(app, /Start CSAT Practice/);
assert.doesNotMatch(app, /Explore Paper I/);
assert.doesNotMatch(app, /Explore CSAT/);

assert.match(styles, /\.upsc-mock-grid\s*\{[\s\S]*grid-template-columns:\s*repeat\(2,minmax\(0,1fr\)\)/);
assert.match(styles, /upsc-mock-grid[\s\S]*grid-template-columns:minmax\(0,1fr\)/);
assert.match(styles, /\.upsc-paper-card:focus-visible/);
assert.match(app, /class: 'card stack mock-builder'/);
assert.match(app, /kid\.replace\(\/nullnull\/g, 'Your exam is ready! Start your test and give it your best\.'/);
assert.doesNotMatch(app, /kid\.replace\(\/\\\\bnullnull\\\\b\/g/);
assert.match(styles, /\.mock-builder\s*\{/);
assert.match(styles, /\.mock-builder \.blueprint-mode-picker/);
assert.match(styles, /@media\(max-width:420px\)/);

assert.ok(bundle.includes('overflow-x: clip'));
assert.match(upgrade, /@media \(max-width: 820px\)/);
assert.match(upgrade, /overflow-x: clip/);
assert.match(upgrade, /font-size: 16px !important/);
assert.match(upgrade, /\.opt \{[\s\S]*?overflow-wrap: anywhere/);

console.log('PASS UPSC mock picker premium cards + responsive mobile layout audit.');

const dashboardPolish = read('public/mobile-dashboard-polish.css');
assert.ok(bundle.includes('dash-exam-chiprow'));
assert.match(dashboardPolish, /@media \(max-width: 820px\)/);
assert.match(dashboardPolish, /env\(safe-area-inset-bottom\)/);
assert.match(dashboardPolish, /dash-exam-chiprow/);
assert.match(dashboardPolish, /prefers-reduced-motion/);
console.log('PASS mobile dashboard polish regression audit.');

const dashboardMarkup = read('public/app.js');
const dashboardPolishCss = read('public/mobile-dashboard-polish.css');
assert.match(dashboardMarkup, /class: 'dashboard stack'/);
assert.match(dashboardMarkup, /class: 'dash-stat-grid'/);
assert.match(dashboardMarkup, /class: 'card dash-panel(?: dash-focus-panel)?'/);
assert.match(dashboardPolishCss, /\.dashboard\.stack/);
assert.match(dashboardPolishCss, /\.dash-stat-grid/);
assert.match(dashboardPolishCss, /\.dash-panel/);
assert.match(dashboardPolishCss, /\.dash-exam-chiprow/);
console.log('PASS dashboard CSS selectors match actual rendered dashboard markup.');


const homeDashboard = read('public/app.js');
const homeProgressCss = read('public/mobile-dashboard-polish.css');
const homeFunction = homeDashboard.slice(homeDashboard.indexOf('async function pgHome()'), homeDashboard.indexOf('// ---------- question session runner'));
assert.doesNotMatch(homeFunction, /get\('\/api\/progress'\)/);
assert.doesNotMatch(homeFunction, /Your progress at a glance/);
assert.doesNotMatch(homeFunction, /dash-progress-metrics/);
assert.doesNotMatch(homeFunction, /progressSnapshot/);
assert.match(homeProgressCss, /@media\s*\(max-width:\s*820px\)/);
console.log('PASS home page no longer duplicates the dedicated Progress page.');
 
const mobileHome = read('public/mobile-home-compact.css');
assert.ok(bundle.includes('.dash-goal'));
assert.match(mobileHome, /\.dashboard-hero \{[\s\S]*?min-height:\s*0 !important/);
assert.match(mobileHome, /\.dash-goal \{[\s\S]*?margin:\s*0 !important/);
assert.match(mobileHome, /grid-template-columns:\s*minmax\(0, 1fr\)/);
assert.match(mobileHome, /env\(safe-area-inset-bottom\)/);
console.log('PASS screenshot-led mobile home compact layout and bottom navigation clearance audit.');

const testTakingApp = read('public/app.js');
const testTakingCss = read('public/mobile-test-taking-focus.css');
assert.match(testTakingApp, /class: 'stack test-taking-screen'/);
assert.match(testTakingApp, /class: 'split test-layout'/);
assert.match(testTakingApp, /class: 'card test-palette-card'/);
assert.ok(bundle.includes('test-taking-screen'));
assert.ok(testTakingApp.includes('test-progress-card'));
assert.ok(testTakingApp.includes('onTestKeydown'));
assert.ok(testTakingApp.includes('Shortcuts: 1–4 choose'));
assert.match(testTakingApp, /const answeredCount = test\.questions\.filter\(question => st\.answers\[question\.id\] !== undefined\)\.length/);
assert.match(testTakingApp, /delete st\.answers\[qn\.id\]; delete st\.feedback\[qn\.id\]/);
assert.match(testTakingApp, /disabled: !!st\.feedbackLoading\[qn\.id\]/);
assert.match(testTakingApp, /'aria-valuenow': String\(answeredCount\)/);
assert.ok(testTakingCss.includes('.test-question-actions{position:sticky;bottom:8px'));
assert.ok(testTakingCss.includes('.test-progress-track'));
assert.ok(testTakingCss.includes('body:has(.test-taking-screen) { padding-bottom: 0 !important; }'));
assert.ok(testTakingCss.includes('.shell:has(.test-taking-screen) .bottom { display: none !important; }'));
assert.ok(testTakingCss.includes('grid-template-columns: repeat(6, minmax(0, 1fr)) !important;'));
assert.match(testTakingCss, /#submitBtn/);
console.log('PASS focused mobile test-taking layout: hides global bottom nav during exam, compacts header, stacks question and palette, and keeps controls touch-sized.');

const mobileComfort = read('public/mobile-app-comfort.css');
assert.ok(bundle.includes('grid-template-columns: repeat(5, minmax(0, 1fr))'));
assert.ok(mobileComfort.includes('grid-template-columns: repeat(5, minmax(0, 1fr))'));
assert.ok(mobileComfort.includes('env(safe-area-inset-bottom)'));
assert.ok(mobileComfort.includes('min-height: 50px'));
assert.ok(mobileComfort.includes('font-size: 16px !important'));
assert.ok(mobileComfort.includes('overflow-x: auto'));
assert.ok(mobileComfort.includes('prefers-reduced-motion'));
console.log('PASS mobile app navigation, touch targets, reading comfort and overflow audit.');

const premiumHomeCss = read('public/home-dashboard-premium.css');
assert.ok(bundle.includes('.dashboard.stack'));
assert.match(premiumHomeCss, /\.dashboard\.stack/);
assert.match(premiumHomeCss, /\.dashboard-hero::after/);
assert.match(premiumHomeCss, /:root\[data-theme="dark"\]/);
assert.match(premiumHomeCss, /@media\s*\(max-width:\s*820px\)/);
assert.match(premiumHomeCss, /prefers-reduced-motion/);
const themeRuntime = read('public/app.js');
assert.match(themeRuntime, /localStorage\.getItem\('cea-theme'\)/);
assert.match(themeRuntime, /localStorage\.setItem\('cea-theme', theme\)/);
assert.match(themeRuntime, /Switch to light mode/);
assert.match(themeRuntime, /Switch to dark mode/);
assert.match(themeRuntime, /aria-pressed/);
console.log('PASS premium home dashboard responsive styles and persistent accessible light/dark theme control.');

const landingCss = read('public/auth-account-upgrade.css');
assert.match(html, /<html lang="en">/);
assert.match(html, /name="description"/);
assert.match(html, /property="og:title"/);
assert.match(html, /name="twitter:card"/);
assert.match(html, /viewport-fit=cover/);
assert.match(html, /boot-shell/);
assert.match(html, /app-config\.js/);
assert.ok(html.includes(versionedCssHref), 'landing shell loads the current versioned stylesheet bundle');
assert.match(landingCss, /\.landing-nav-wrap[^{]*\{[^}]*flex-wrap:wrap/);
assert.match(landingCss, /\.landing-faq-grid[^{]*\{[^}]*minmax\(0,1fr\)/);
assert.match(landingCss, /@media\(max-width:380px\)/);
assert.match(landingCss, /overflow-x:clip/);
assert.match(landingCss, /\.auth-all-exams\[hidden\]/);
assert.match(landingCss, /\.boot-hero[^{]*\{[^}]*minmax\(0,1fr\)/);
assert.match(swSrc, /'\/app-config\.js'/);
assert.ok(swSrc.includes(`'${versionedCssHref}'`), 'service worker precaches the current versioned stylesheet');
console.log('PASS landing shell, mobile-safe grids, 360px breakpoint, legal/contact config and service-worker cache audit.');

// Contrast regression: the submitted-test result page's score banner (the one place
// that renders a bare `.hero` -- see the `h('div', { class: 'hero' }` call in app.js's
// result-page renderer) used to lose its white text to light-mode-polish.css's generic
// `:root[data-theme="light"] h1` / `...p` rules. Those have equal-or-higher specificity
// than style.css's plain `.hero h1` / `.hero p` and load after them (light-mode-polish.css
// is bundled near the end, see scripts/build-css-bundle.js's stylesheet order), so in
// light mode -- the default theme -- a student's own score rendered in dark navy/grey on
// the same dark blue gradient background right after they submitted a test: almost
// unreadable. The same bug was already fixed once for `.mock-brand-hero` and separately
// for `.upsc-mock-hero` (both forcing `color:#fff !important`); `.hero` was the one
// variant that was missed. Guard that the fix stays in place in the bundle source and
// isn't silently dropped again.
const fullSitePremium = read('public/full-site-premium.css');
assert.match(fullSitePremium, /\.hero h1,\s*\n\.hero p \{\s*\n\s*color:\s*#ffffff\s*!important;/,
  'the plain .hero h1/.hero p (test-result score banner) must force white text the same way .mock-brand-hero and .upsc-mock-hero already do');
const stylesBundle = read('public/styles.bundle.css');
assert.match(stylesBundle, /\.hero h1,\s*\n\.hero p \{\s*\n\s*color:\s*#ffffff\s*!important;/,
  'the built styles.bundle.css must carry the .hero contrast fix too, not just the unbundled source file');
console.log('PASS test-result score banner (.hero) keeps its white-text contrast fix against light-mode-polish.css\'s generic h1/p color rules, in both the source file and the built bundle.');

// Contrast regression: the Vocabulary Lab hero's subtitle (`.vocab-hero p`, set to #d6eceb
// in style.css) had the same bug class as `.hero`/`.mock-brand-hero`/`.upsc-mock-hero` above --
// light-mode-polish.css's generic `:root[data-theme="light"] p` rule has higher specificity
// and loads later, so in light mode the subtitle silently rendered in muted grey instead of
// the intended near-white, against the dark teal gradient. Only the h1 had been protected
// before; guard that the p fix stays in place too, in both the source file and the built bundle.
const vocabCss = read('public/style.css');
assert.match(vocabCss, /\.vocab-lab \.vocab-hero p,\s*\n\.vocab-hero p \{\s*\n\s*color:\s*#d6eceb\s*!important;/,
  '.vocab-hero p (Vocabulary Lab subtitle) must force its near-white color the same way .vocab-hero h1 already does');
assert.match(stylesBundle, /\.vocab-lab \.vocab-hero p,\s*\n\.vocab-hero p \{\s*\n\s*color:\s*#d6eceb\s*!important;/,
  'the built styles.bundle.css must carry the .vocab-hero p contrast fix too, not just the unbundled source file');
console.log('PASS Vocabulary Lab hero subtitle (.vocab-hero p) keeps its near-white contrast fix, in both the source file and the built bundle.');

// Performance regression: static assets that are actually content-hash-versioned via a
// hand-bumped `?v=N` query string (styles.bundle.css, api-client.js, app2.js, app.js) must be
// served with a long, immutable Cache-Control -- the referencing ?v=N already changes on every
// deploy that changes their content, so there is nothing to revalidate. Non-versioned static
// files (app-config.js, icon.svg, etc.) must NOT get this treatment, since their content can
// change without any version bump and must stay revalidate-prone.
const serverSrcPerf = read('server.js');
assert.match(serverSrcPerf, /VERSIONED_IMMUTABLE_ASSETS\s*=\s*new Set\(\[['"]\/styles\.bundle\.css['"],\s*['"]\/api-client\.js['"],\s*['"]\/app2\.js['"],\s*['"]\/app\.js['"]\]\)/,
  'the versioned-immutable asset allowlist must list exactly styles.bundle.css, api-client.js, app2.js and app.js');
assert.match(serverSrcPerf, /max-age=31536000,\s*immutable/,
  'versioned static assets must be served with a one-year immutable Cache-Control');
console.log('PASS static asset cache headers: versioned bundles get long immutable caching, scoped to an explicit allowlist.');

// Performance regression: the service worker's fetch handler for js/css/svg/webmanifest must be
// cache-first with background revalidation (stale-while-revalidate), not network-first -- a
// network-first strategy makes every repeat visit wait on a full round-trip before ever touching
// the cache, even though these assets are already version-busted and safe to serve instantly.
const swFullSrc = read('public/sw.js');
assert.match(swFullSrc, /caches\.match\(request\)\.then\(cached\s*=>/,
  'the service worker must check the cache first for js/css/svg/webmanifest requests');
assert.match(swFullSrc, /event\.waitUntil\(revalidate\)/,
  'the service worker must keep refreshing the cache in the background after serving the cached response');
console.log('PASS service worker uses cache-first-with-background-revalidation for js/css/svg/webmanifest, instead of network-first.');

// Growth regression: the cookieless Plausible analytics snippet must be present on the main
// shell and on every static SEO landing page, and the CSP must allow exactly that one
// third-party origin for script-src/connect-src -- otherwise the browser silently blocks the
// script and analytics never load.
const landingPages = ['public/ssc-chsl-practice.html', 'public/rrb-ntpc-practice.html', 'public/upsc-cse-practice.html'];
for (const page of landingPages) {
  const pageSrc = read(page);
  assert.match(pageSrc, /data-domain="web-production-b7a92\.up\.railway\.app" src="https:\/\/plausible\.io\/js\/script\.js"/,
    `${page} must include the Plausible analytics snippet`);
}
assert.match(html, /data-domain="web-production-b7a92\.up\.railway\.app" src="https:\/\/plausible\.io\/js\/script\.js"/,
  'index.html must include the Plausible analytics snippet');
assert.match(serverSrcPerf, /script-src 'self' https:\/\/plausible\.io/,
  "the CSP's script-src must allow https://plausible.io");
assert.match(serverSrcPerf, /connect-src 'self' https:\/\/plausible\.io/,
  "the CSP's connect-src must allow https://plausible.io");
console.log('PASS Plausible analytics snippet is present on the shell and all landing pages, and the CSP allows exactly that origin.');


// Mobile glass regression: the final, highest-cascade glass stylesheet must remain enabled
// even when the OS requests reduced transparency. Keep a translucent fallback for browsers
// that do not understand color-mix(), and ensure the built bundle contains the same rules.
const mobileGlassSource = read('public/mobile-bottom-nav-glass.css');
assert.match(mobileGlassSource, /background:\s*rgba\(255,\s*255,\s*255,\s*\.72\)\s*!important;/,
  'mobile glass navigation must have a translucent fallback background');
assert.match(mobileGlassSource, /-webkit-backdrop-filter:\s*blur\(24px\)\s+saturate\(165%\)\s*!important;/,
  'mobile glass navigation must include the WebKit backdrop-filter');
assert.match(mobileGlassSource, /backdrop-filter:\s*blur\(24px\)\s+saturate\(165%\)\s*!important;/,
  'mobile glass navigation must include the standard backdrop-filter');
assert.doesNotMatch(mobileGlassSource, /prefers-reduced-transparency:\s*reduce/,
  'a reduced-transparency media override must not silently disable the requested glass treatment');
assert.match(stylesBundle, /background:\s*rgba\(255,\s*255,\s*255,\s*\.72\)\s*!important;/,
  'the built stylesheet bundle must include the translucent fallback');
assert.match(stylesBundle, /backdrop-filter:\s*blur\(24px\)\s+saturate\(165%\)\s*!important;/,
  'the built stylesheet bundle must include the final glass blur');
console.log('PASS mobile bottom navigation glass treatment is preserved in source and built bundle.');
