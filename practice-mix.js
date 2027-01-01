'use strict';

// Build a mixed RRB NTPC practice set in the same indicative section ratio as CBT-1.
// The source list may be ordered by database insertion time; taking its first N rows
// can therefore hide an entire section (especially in a 10-question set).
function balancePracticeMix(questions, sections, limit) {
  const rows = Array.isArray(questions) ? questions : [];
  const configured = Array.isArray(sections) ? sections.filter(s => s && s.subject && Number(s.questions) > 0) : [];
  const target = Math.max(0, Math.floor(Number(limit) || 0));
  if (!target || !configured.length) return rows.slice(0, target);

  const totalWeight = configured.reduce((sum, section) => sum + Number(section.questions), 0);
  if (!totalWeight) return rows.slice(0, target);

  const allocations = configured.map(section => {
    const exact = target * Number(section.questions) / totalWeight;
    return { subject: section.subject, quota: Math.floor(exact), remainder: exact - Math.floor(exact) };
  });
  let remaining = target - allocations.reduce((sum, item) => sum + item.quota, 0);
  const byRemainder = allocations.slice().sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < remaining; i++) byRemainder[i % byRemainder.length].quota++;

  const buckets = new Map(allocations.map(item => [item.subject, []]));
  const used = new Set();
  for (const question of rows) {
    const bucket = buckets.get(question.subject);
    if (bucket && !used.has(question.id)) {
      bucket.push(question);
      used.add(question.id);
    }
  }

  const selected = [];
  const cursors = new Map(allocations.map(item => [item.subject, 0]));
  for (const item of allocations) {
    const bucket = buckets.get(item.subject);
    const take = Math.min(item.quota, bucket.length);
    item.actual = take;
  }
  const maxQuota = Math.max(0, ...allocations.map(item => item.actual));
  for (let round = 0; round < maxQuota && selected.length < target; round++) {
    for (const item of allocations) {
      if (selected.length >= target) break;
      if (round < item.actual) selected.push(buckets.get(item.subject)[round]);
    }
  }

  if (selected.length < target) {
    const selectedIds = new Set(selected.map(q => q.id));
    for (const question of rows) {
      if (selected.length >= target) break;
      if (!selectedIds.has(question.id)) {
        selected.push(question);
        selectedIds.add(question.id);
      }
    }
  }
  return selected.slice(0, target);
}

module.exports = { balancePracticeMix };
