#!/usr/bin/env node
'use strict';

// Read-only concurrency smoke test for a staging deployment.
// Usage: node scripts/load-test.js https://YOUR-STAGING-HOST
// Optional: LOAD_CONCURRENCY=100 LOAD_ROUNDS=5 LOAD_TIMEOUT_MS=10000
// Sends only GET requests to "/" and "/api/config"; it never writes student data.

const { performance } = require('node:perf_hooks');
const target = process.argv[2];
if (!target) { console.error('Usage: node scripts/load-test.js https://YOUR-STAGING-HOST'); process.exit(2); }

let base;
try { base = new URL(target); } catch { console.error('Target must be a valid absolute URL.'); process.exit(2); }
if (!['http:', 'https:'].includes(base.protocol)) { console.error('Only HTTP(S) targets are supported.'); process.exit(2); }
if (base.hostname === 'web-production-b7a92.up.railway.app') { console.error('Refusing to load-test the production hostname. Use isolated staging.'); process.exit(2); }
if (base.username || base.password || base.search || base.hash) { console.error('Pass a clean base URL without credentials, query, or fragment.'); process.exit(2); }

const concurrency = Math.max(1, Math.min(100, Number(process.env.LOAD_CONCURRENCY) || 100));
const rounds = Math.max(1, Math.min(20, Number(process.env.LOAD_ROUNDS) || 5));
const timeoutMs = Math.max(1000, Math.min(30000, Number(process.env.LOAD_TIMEOUT_MS) || 10000));
const paths = ['/', '/api/config'];

async function request(path) {
  const started = performance.now();
  try {
    const response = await fetch(new URL(path, base), {
      method: 'GET',
      headers: { accept: 'application/json, text/html;q=0.9, */*;q=0.8' },
      signal: AbortSignal.timeout(timeoutMs),
      redirect: 'manual'
    });
    await response.arrayBuffer();
    return { ok: response.status >= 200 && response.status < 400, status: response.status, ms: performance.now() - started };
  } catch (error) {
    return { ok: false, status: 'ERR', ms: performance.now() - started, error: error.name || 'RequestError' };
  }
}
function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)] || 0;
}

async function main() {
  console.log(`Read-only staging smoke test: ${base.origin}`);
  console.log(`Concurrency: ${concurrency}; rounds: ${rounds}; timeout: ${timeoutMs}ms`);
  const results = [];
  await Promise.all(Array.from({ length: Math.min(10, concurrency) }, (_, i) => request(paths[i % paths.length])));
  for (let round = 1; round <= rounds; round++) {
    const started = performance.now();
    const batch = await Promise.all(Array.from({ length: concurrency }, (_, i) => request(paths[i % paths.length])));
    results.push(...batch);
    console.log(`Round ${round}/${rounds}: ${batch.length} requests in ${Math.round(performance.now() - started)}ms; failures: ${batch.filter(x => !x.ok).length}`);
  }
  const durations = results.map(x => x.ms);
  const failures = results.filter(x => !x.ok);
  const statuses = {};
  for (const item of results) statuses[item.status] = (statuses[item.status] || 0) + 1;
  console.log('\nSummary');
  console.log(JSON.stringify({
    target: base.origin, concurrency, rounds, totalRequests: results.length,
    failures: failures.length,
    failureRatePercent: Number((failures.length / results.length * 100).toFixed(2)),
    latencyMs: { p50: Math.round(percentile(durations, .50)), p95: Math.round(percentile(durations, .95)), p99: Math.round(percentile(durations, .99)), max: Math.round(Math.max(...durations)) },
    statuses
  }, null, 2));
  if (failures.length) { console.error('\nFailed request samples:', failures.slice(0, 10)); process.exitCode = 1; }
}
main().catch(error => { console.error('Load test failed:', error); process.exitCode = 1; });
