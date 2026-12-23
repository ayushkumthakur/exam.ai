'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const app = fs.readFileSync('public/app.js', 'utf8');
const match = app.match(/function timestampMillis\(value\) \{[\s\S]*?\n\}/);
assert.ok(match, 'timestampMillis helper must exist in the app');
const context = {};
vm.runInNewContext(match[0] + '\nthis.timestampMillis = timestampMillis;', context);
const timestampMillis = context.timestampMillis;

const iso = '2026-12-21T14:10:00.000Z';
const epoch = Date.parse(iso);
assert.equal(timestampMillis(epoch), epoch, 'numeric millisecond timestamps stay numeric');
assert.equal(timestampMillis(String(epoch)), epoch, 'numeric strings are supported');
assert.equal(timestampMillis(iso), epoch, 'ISO timestamps parse to milliseconds');
assert.equal(timestampMillis(''), 0, 'empty timestamps safely become zero');
assert.equal(timestampMillis(null), 0, 'missing timestamps safely become zero');
assert.equal(timestampMillis('not-a-date'), 0, 'invalid timestamps safely become zero');

const localSavedAt = epoch + 5000;
const serverUpdatedAt = iso;
assert.ok(timestampMillis(localSavedAt) > timestampMillis(serverUpdatedAt),
  'a newer local snapshot must win over an older ISO server timestamp');
assert.ok(!(timestampMillis(epoch - 5000) > timestampMillis(serverUpdatedAt)),
  'an older local snapshot must not overwrite newer server progress');

assert.match(app, /timestampMillis\(test\.updated_at \|\| test\.started_at\)/,
  'refresh recovery must normalize the server timestamp before comparing');
console.log('PASS refresh-resume regressions: numeric/ISO timestamp parsing and local-vs-server progress precedence.');
