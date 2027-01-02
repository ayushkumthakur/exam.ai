'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const publicDir = path.join(root, 'public');
// Keep this list in the exact cascade order formerly used by index.html.
const stylesheets = [
  'style.css',
  'dashboard-theme.css',
  'mobile-reference.css',
  'advanced-premium-v2.css',
  'full-site-premium.css',
  'mobile-bottom-clearance.css',
  'dark-mode-contrast.css',
  'quality-pass.css',
  'distinct-identity.css',
  'mobile-drawer-fix.css',
  'mock-test-responsive.css',
  'study-command-center.css',
  'site-upgrade-v3.css',
  'mobile-test-series-redesign.css',
  'mobile-dashboard-polish.css',
  'mobile-home-compact.css',
  'mobile-app-comfort.css',
  'mobile-test-taking-focus.css',
  'home-dashboard-premium.css',
  'light-mode-polish.css',
  'brand-color-refresh.css',
  'auth-account-upgrade.css',
  'resilience.css',
  'mobile-bottom-nav-glass.css',
  'glass-exam-chips.css'
];

const bundle = stylesheets.map((file, index) =>
  `/* Source ${index + 1}: /${file} */\n${fs.readFileSync(path.join(publicDir, file), 'utf8')}\n`
).join('\n');
fs.writeFileSync(path.join(publicDir, 'styles.bundle.css'), bundle);
console.log(`Bundled ${stylesheets.length} stylesheets into public/styles.bundle.css (${Buffer.byteLength(bundle)} bytes).`);
