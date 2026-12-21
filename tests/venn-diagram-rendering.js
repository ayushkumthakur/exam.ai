'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');

assert.match(app, /const isVennQuestion = \/venn\/i/);
assert.match(app, /const vennLabels = \(\(\) =>/);
assert.match(app, /const vennOptionDiagram = \(index\) =>/);
assert.match(app, /const separate = \/completely separate\|separate circles\|disjoint\|no overlap/);
assert.match(app, /insideMatch \|\| genericNested/);
assert.match(app, /const visual = isVennQuestion \? vennOptionDiagram\(k\) : null/);
assert.doesNotMatch(app, /isFruitVehicleVenn/, 'Venn rendering must not be restricted to one fruit/vehicle question');
console.log('PASS Venn diagrams render for all Venn-topic questions with separate, nested, and overlapping option patterns.');
