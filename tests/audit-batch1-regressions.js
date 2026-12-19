// Regression tests for the December 2026 audit, batch 1.
// Usage: node tests/audit-batch1-regressions.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const app = read('public/app.js');
const app2 = read('public/app2.js');

function sliceSource(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, 'expected source between ' + startMarker + ' and ' + endMarker);
  return source.slice(start, end);
}
function flatten(node) {
  if (node == null || node === false) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(flatten).join('\n');
  return flatten(node.children || []);
}

// 1. Empty children must never be printed as the text "null" (Practice and Mock Test
//    screens showed "nullnullnull" under the page heading).
{
  const shim = sliceSource(app, 'function withoutEmptyKids(nodes)', 'function h(tag, attrs, ...kids) {');
  const calls = [];
  class FakeElement {
    append(...nodes) { calls.push(['append', nodes]); }
    prepend(...nodes) { calls.push(['prepend', nodes]); }
    replaceChildren(...nodes) { calls.push(['replaceChildren', nodes]); }
  }
  const withoutEmptyKids = new Function('Element', shim + '; return withoutEmptyKids;')(FakeElement);
  assert.deepEqual(withoutEmptyKids(['a', null, undefined, false, 0, '', 'b']), ['a', 0, '', 'b']);
  const el = new FakeElement();
  el.replaceChildren('heading', null, 'intro', undefined, false);
  el.append(null);
  el.prepend('first', null);
  assert.deepEqual(calls, [['replaceChildren', ['heading', 'intro']], ['append', []], ['prepend', ['first']]],
    'append/prepend/replaceChildren must drop null, undefined and false children');
  // Applying the shim twice must not wrap the methods twice.
  const once = FakeElement.prototype.append;
  new Function('Element', shim)(FakeElement);
  assert.equal(FakeElement.prototype.append, once, 'the shim is applied only once');
}

// 2. Explanation steps: abbreviations must not be cut into separate steps, and a
//    "no worked explanation in the source" note must not be shown as a solution.
{
  const source = sliceSource(app, 'function isPlaceholderExplanation(raw)', '\nfunction mistakeTakeaway');
  const helpers = new Function('h', 'explanationText', 'simpleMathExplanation',
    source + '; return { isPlaceholderExplanation, splitExplanationSteps, workedExplanation };')(
    (tag, props, ...children) => ({ tag, props, children }), value => value, () => null);
  const { isPlaceholderExplanation, splitExplanationSteps, workedExplanation } = helpers;

  assert.deepEqual(
    splitExplanationSteps('Cost price = 44000/1.10 = 40000; new selling price at 25% profit = 40000 × 1.25 = Rs. 50,000.'),
    ['Cost price = 44000/1.10 = 40000', 'new selling price at 25% profit = 40000 × 1.25 = Rs. 50,000.'],
    '"Rs. 50,000" stays in one step');
  assert.deepEqual(
    splitExplanationSteps('Let CP=100. Required SP for 5% gain = 105. If marked price is M, then M×0.75 = 105, so M = 140, i.e. 40% above cost price.'),
    ['Let CP=100.', 'Required SP for 5% gain = 105.', 'If marked price is M, then M×0.75 = 105, so M = 140, i.e. 40% above cost price.'],
    '"i.e. 40%" stays in one step');
  assert.deepEqual(splitExplanationSteps('S.I. Formula gives 250. Then rate = 20%.'), ['S.I. Formula gives 250.', 'Then rate = 20%.'],
    'dotted abbreviations such as S.I. do not end a step');
  assert.deepEqual(splitExplanationSteps('Step 1: add.\nStep 2: divide by Rs. 5.'), ['Step 1: add.', 'Step 2: divide by Rs. 5.'],
    'real line breaks are still used as the step boundaries');
  assert.deepEqual(splitExplanationSteps('Total = 36. So 6/36 = 1/6.'), ['Total = 36.', 'So 6/36 = 1/6.'], 'ordinary sentences still split');
  assert.deepEqual(splitExplanationSteps(''), []);

  const placeholder = 'Correct option is marked in the answer key of the supplied PDF; a worked explanation was not provided in the source.';
  assert.equal(isPlaceholderExplanation(placeholder), true);
  assert.equal(isPlaceholderExplanation('Total parts = 3+5 = 8. B gets 5/8 of 1200 = 750.'), false);
  for (const subject of ['Quantitative Aptitude', 'Reasoning', 'General Awareness']) {
    assert.equal(workedExplanation({ subject, topic: 'Any', explanation: placeholder }), null,
      subject + ': a placeholder note is not rendered as a solution');
  }
  const solved = flatten(workedExplanation({ subject: 'Mathematics', topic: 'Profit & Loss', explanation: 'CP = 40000; SP = Rs. 50,000.' }));
  assert.ok(solved.includes('Step-by-step solution') && solved.includes('SP = Rs. 50,000.'), 'real solutions are still shown in full');
}

// 3. Question data: every seeded question must have distinct options and a valid answer.
{
  const normalise = value => String(value).trim().toLowerCase();
  const banks = {
    seed_questions: require('../data/seed_questions'),
    csat_questions: require('../data/csat_questions')
  };
  for (const [name, questions] of Object.entries(banks)) {
    assert.ok(Array.isArray(questions) && questions.length, name + ' exports questions');
    for (const question of questions) {
      const options = question.options.map(normalise);
      assert.equal(new Set(options).size, options.length, name + ': duplicate options in "' + question.text + '"');
      assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < options.length,
        name + ': answer index out of range in "' + question.text + '"');
    }
  }
}

// 4. Light mode: the Study Plan banner is dark, so its heading must stay light.
{
  const light = read('public/light-mode-polish.css');
  assert.match(light, /:root\[data-theme="light"\] \.plan-hero h1\s*\{\s*color:#fff;?\s*\}/);
  assert.match(light, /:root\[data-theme="light"\] \.plan-hero p\s*\{\s*color:rgba\(246,251,255,\.86\);?\s*\}/);
}

// 5. Admin: student details stack, and advanced health panels load on demand once.
{
  assert.match(app2, /class: 'admin-student-details', style: 'display:flex;flex-direction:column;/);
  assert.match(app2, /const lazySection = \(title, description, panel, loader\) =>/);
  assert.match(app2, /section\.addEventListener\('toggle', \(\) => \{\s*if \(section\.open && !loaded\) \{ loaded = true; loader\(\); \}\s*\}\)/);
  assert.match(app2, /lazySection\('AI usage & health',[\s\S]*?health, loadAiHealth\)/);
  assert.match(app2, /lazySection\('Site health monitor',[\s\S]*?systemHealthPanel, loadSystemHealth\)/);
  assert.doesNotMatch(app2, /setInterval\([^\n]*loadAiHealth/);
  assert.doesNotMatch(app2, /setInterval\([^\n]*loadSystemHealth/);
}

// 6. Changed files must be re-downloaded: the page and the offline cache agree on versions.
{
  const html = read('public/index.html');
  const sw = read('public/sw.js');
  for (const asset of ['app.js', 'app2.js']) {
    const version = html.match(new RegExp('/' + asset.replace('.', '\\.') + '\\?v=(\\d+)'));
    assert.ok(version, asset + ' is versioned in index.html');
    assert.ok(sw.includes('/' + asset + '?v=' + version[1]), 'sw.js caches the same ' + asset + ' version as index.html');
  }
}

// 7. Legacy sentence-improvement questions: if underline metadata is absent but option A
//    exactly appears in the stem, the renderer must use that phrase as the visible underline.
assert.match(app, /improve the underlined part[\s\S]*?question\.options\[0\]/i);
assert.match(app, /target = firstOption/);

console.log('audit batch 1 regressions: all checks passed');
