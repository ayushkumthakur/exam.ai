'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const manifest = fs.readFileSync(path.join(root, 'public/manifest.webmanifest'), 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
assert(index.includes('rel="manifest" href="/manifest.webmanifest"'), 'PWA manifest must be linked from the page');
assert(app.includes("window.addEventListener('beforeinstallprompt'"), 'Install prompt must be handled');
assert(app.includes("window.addEventListener('appinstalled'"), 'Successful installation must be acknowledged');
assert(app.includes("function isIosInstallHelp()"), 'iOS users need an Add to Home Screen fallback');
assert(app.includes("window.addEventListener('offline'") && app.includes("window.addEventListener('online'"), 'Connection changes must be announced');
assert(sw.includes("const CACHE = 'cea-shell-v20'"), 'PWA shell cache version must be bumped');
assert(sw.includes("'/manifest.webmanifest'"), 'Manifest must be cached with the app shell');
assert(sw.includes("'/mobile-app-comfort.css?v=4'"), 'Updated mobile install styling must be cached');
assert(sw.includes("url.pathname.startsWith('/api/')"), 'Authenticated API requests must never be cached');
assert(manifest.includes('"display": "standalone"'), 'Manifest must request standalone app display');
console.log('PWA install and offline-shell audit passed.');
