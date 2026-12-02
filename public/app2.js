'use strict';
// Second half of the UI: tutor, current affairs, plan, progress, profile, library, search, admin.

const fileB64 = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res({ media_type: f.type, data: String(r.result).split(',')[1] }); r.onerror = () => rej(new Error('Could not read that file.')); r.readAsDataURL(f); });
const ACCEPT = 'image/png,image/jpeg,image/webp,application/pdf';

// ---------- AI tutor ----------
async function pgTutor(parts, params) {
  let hist = S.config.ai_enabled ? (await get('/api/ai/history')).messages : [];
  const ex = (await get('/api/exams/' + S.user.exam_id)).exam; let tab = 'chat';
  const root = h('div', { class: 'stack' }), view = h('div', { class: 'stack' });
  const tabs = () => h('div', { class: 'chips' }, [['chat', 'Ask AI'], ['write', 'Answer Writing'], ['coach', 'Study Coach'], ['paper', 'Solve Paper'], ['gen', 'Generate Questions'], ['notes', 'Study Material']].map(([k, l]) => h('button', { class: 'chip' + (tab === k ? ' on' : ''), onclick: () => { tab = k; draw(); } }, l)));
  function draw() { root.replaceChildren(h('h1', {}, 'AI Tutor'), h('p', { class: 'small muted' }, 'Recent turns from this exam may be used to understand follow-up questions. Saved chat history can be cleared at any time.'), !S.config.ai_enabled ? h('div', { class: 'note' }, 'AI is not configured on this server yet. An admin needs to configure a supported provider key (GEMINI_API_KEY, GROQ_API_KEY, or ANTHROPIC_API_KEY) in Railway.') : null, tabs(), view); view.replaceChildren(); ({ chat: tChat, write: tWrite, coach: tCoach, paper: tPaper, gen: tGen, notes: tNotes })[tab](); }

  function tChat() {
    const log = h('div', { class: 'chat', 'aria-live': 'polite' }), ta = h('textarea', { rows: 2, placeholder: `Ask a ${ex.name} doubt, paste a question, or attach a photo…`, 'aria-label': 'Your question' });
    const file = h('input', { type: 'file', accept: ACCEPT, hidden: true }), chosen = h('span', { class: 'small muted' }); let picked = null;
    file.onchange = () => { picked = file.files[0] || null; chosen.textContent = picked ? '📎 ' + picked.name : ''; };
    const sendBtn = h('button', { class: 'btn primary' }, 'Ask AI');
    let lastId = null;
    function addMsg(role, text, id) {
      const m = h('div', { class: 'msg ' + role }, role === 'assistant' ? md(text) : text); log.append(m);
      if (role === 'assistant') { if (id) m.append(actions(id, text)); } return m;
    }
    function actions(id, text) {
      const labels = { simple: 'Explain simply', another: 'Show another method' };
      const send = (mode, msg) => ask(msg || `Focus on the previous answer below. Keep the explanation consistent with it, and clearly correct it if you find an error.\n\nPrevious answer:\n${text}`, mode, msg || labels[mode]);
      const B = (l, f) => h('button', { class: 'btn sm', onclick: f }, l);
      // Kept only the actions that do something distinct: two genuinely different re-explanations,
      // one way to get more practice, one save action, and feedback. Everything redundant with these
      // (Explain in Detail/Again, Give Similar Question, Generate Quiz, Add to Revision, Ask Follow-up)
      // was trimmed — the textbox below is always visible, so there's no need for a button just to focus it.
      return h('div', { class: 'row', style: 'margin-top:.7rem' }, B('Explain Simply', () => send('simple')), B('Show Another Method', () => send('another')),
        B('Copy Answer', async () => { try { await navigator.clipboard.writeText(text); toast('Answer copied to clipboard'); } catch { toast('Copy is unavailable in this browser. Select the answer text to copy it.'); } }),
        B('More Practice', () => { tab = 'gen'; draw(); }),
        B('🔖 Bookmark', () => post('/api/bookmarks', { kind: 'ai', ref_id: 'ai' + id, title: 'AI explanation', body: text }).then(r => toast(r.saved ? 'Bookmarked' : 'Removed')).catch(e => toast(e.message))),
        h('span', { class: 'grow' }),
        B('👍 Helpful', () => fb(id, 'helpful')), B('👎 Not Helpful', () => fb(id, 'not_helpful')), B('Report Answer', () => { const n = prompt('What is wrong with this answer? (optional)') ; if (n !== null) fb(id, 'report', n); }));
    }
    const fb = (id, kind, note) => post('/api/ai/feedback', { conversation_id: id, kind, note }).then(() => toast(kind === 'report' ? 'Reported. An admin will review it.' : 'Thanks for the feedback')).catch(e => toast(e.message));
    async function ask(msg, mode, displayMessage) {
      const text = (msg ?? ta.value).trim(); if (!text && !picked && !mode) return;
      let files; try { files = picked ? [await fileB64(picked)] : undefined; } catch (e) { toast(e.message); return; }
      if (!mode) addMsg('user', text || '[uploaded file]'); else if (displayMessage) addMsg('user', displayMessage); else if (msg) addMsg('user', msg); else addMsg('user', { simple: 'Explain simply', detail: 'Explain in detail', another: 'Show another method', again: 'Explain again' }[mode]);
      ta.value = ''; picked = null; file.value = ''; chosen.textContent = '';
      const wait = h('div', { class: 'msg assistant' }, h('span', { class: 'spin' }), ' Thinking carefully…'); log.append(wait); sendBtn.disabled = true; wait.scrollIntoView({ block: 'nearest' });
      try { const r = await post('/api/ai/ask', { message: text, mode, files, display_message: displayMessage, fresh_context: true }); wait.remove(); lastId = r.id; addMsg('assistant', r.reply, r.id).scrollIntoView({ block: 'nearest' }); hist.push({ role: 'user', content: displayMessage || text || (files ? '[uploaded file]' : 'AI request') }, { id: r.id, role: 'assistant', content: r.reply }); drawSavedHistory(); }
      catch (e) { wait.replaceChildren(h('div', {}, e.message), h('button', { class: 'btn sm', style: 'margin-top:.5rem', onclick: () => { wait.remove(); ta.value = text; if (files) toast('Re-attach your file to retry.'); } }, 'Try Again')); }
      sendBtn.disabled = false;
    }
    sendBtn.onclick = () => ask(); ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) ask(); });
    log.append(h('div', { class: 'empty' }, `Ask any ${ex.name} doubt. Recent turns from this exam may help with follow-ups. Answers aim to include a clear explanation, key concept, and exam tip.`));
    const historySlot = h('div');
    function drawSavedHistory() {
      historySlot.replaceChildren();
      if (!hist.length) return;
      const archive = h('div', { class: 'chat saved-history-list' });
      hist.forEach(m => archive.append(h('div', { class: 'msg ' + m.role }, m.role === 'assistant' ? md(m.content) : m.content)));
      historySlot.append(h('details', { class: 'card saved-history' }, h('summary', { style: 'cursor:pointer;font-weight:650' }, `Saved chat history (${hist.length} messages) · recent turns may inform follow-ups`), archive));
    }
    drawSavedHistory();
    view.append(log, h('div', { class: 'card stack' }, ta, h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => file.click() }, '📷 Image / PDF'), file, chosen, h('span', { class: 'grow' }), h('button', { class: 'btn ghost sm', onclick: async () => { if (confirm('Permanently clear saved AI chat history?')) { await post('/api/ai/clear'); hist = []; log.replaceChildren(h('div', { class: 'empty' }, 'Saved history cleared. Previous saved turns are no longer available as tutor context.')); drawSavedHistory(); } } }, 'Clear History'), sendBtn),
      h('p', { class: 'small muted' }, 'Recent turns from this exam may be included for continuity. Use an answer’s follow-up buttons for a focused re-explanation. Ctrl+Enter to send. Verify important facts with your textbook or official sources.')), historySlot);
    if (params.get('ask')) { ta.value = params.get('ask'); history.replaceState(null, '', '#/tutor'); ask(); }
  }

  function tWrite() {
    const q = h('textarea', { rows: 2, placeholder: 'Paste or type the GS / Essay question you are answering…' });
    const wl = h('select', {}, [100, 150, 200, 250, 350].map(n => h('option', { value: n, selected: n === 150 }, n + ' words')));
    const ans = h('textarea', { rows: 8, placeholder: 'Type your answer here, or attach a photo of your handwritten answer below…' });
    const file = h('input', { type: 'file', accept: ACCEPT, hidden: true }), chosen = h('span', { class: 'small muted' }); let picked = null;
    file.onchange = () => { picked = file.files[0] || null; chosen.textContent = picked ? '📎 ' + picked.name : ''; };
    const out = h('div', { class: 'stack' });
    const go_ = h('button', { class: 'btn primary', onclick: async () => {
      const question = q.value.trim(), answer_text = ans.value.trim();
      if (!question) { toast('Enter the question first.'); return; }
      if (!answer_text && !picked) { toast('Write your answer or attach a photo of it.'); return; }
      let files; try { files = picked ? [await fileB64(picked)] : undefined; } catch (e) { toast(e.message); return; }
      go_.disabled = true; out.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Evaluating your answer like an examiner would…'));
      try {
        const r = await post('/api/ai/evaluate-answer', { question, answer_text, files, word_limit: +wl.value });
        out.replaceChildren(h('div', { class: 'card' }, h('span', { class: 'badge ai' }, 'AI Evaluation · a practice aid, not an official UPSC/exam evaluator'), md(r.reply),
          h('div', { class: 'row', style: 'margin-top:.7rem' }, bookmarkBtn('ai', 'answereval' + r.id, 'Answer evaluation: ' + question.slice(0, 60), r.reply))));
      } catch (e) { out.replaceChildren(errBox(e, () => go_.click())); }
      go_.disabled = false;
    } }, 'Evaluate My Answer');
    view.append(h('div', { class: 'card stack' },
      h('p', { class: 'muted' }, 'Write a descriptive answer (UPSC Mains GS/Essay style, or similar for your exam) and get examiner-style feedback: word count, structure, content coverage, presentation and a score — plus what to improve.'),
      h('div', {}, h('label', {}, 'Question'), q),
      h('div', {}, h('label', {}, 'Word limit'), wl),
      h('div', {}, h('label', {}, 'Your answer'), ans),
      h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => file.click() }, '📷 Or attach a photo of your answer'), file, chosen),
      go_), out);
  }

  function subjTopic(onChange) {
    const st = { subject: ex.syllabus[0].subject, topic: ex.syllabus[0].topics[0] }; const holder = h('div', { class: 'grid g2' });
    const d = () => holder.replaceChildren(h('div', {}, h('label', {}, 'Subject'), h('select', { onchange: (e) => { st.subject = e.target.value; st.topic = ex.syllabus.find(s => s.subject === st.subject).topics[0]; d(); } }, ex.syllabus.map(s => h('option', { value: s.subject, selected: s.subject === st.subject }, s.subject)))),
      h('div', {}, h('label', {}, 'Topic'), h('select', { onchange: (e) => st.topic = e.target.value }, ex.syllabus.find(s => s.subject === st.subject).topics.map(t => h('option', { value: t, selected: t === st.topic }, t))))); d(); return [holder, st];
  }
  function tGen() {
    const [pick, st] = subjTopic(); const out = h('div', { class: 'stack' }); const dif = h('select', {}, ['easy', 'medium', 'hard'].map(x => h('option', { value: x, selected: x === 'medium' }, x))), cnt = h('select', {}, [5, 3, 10].map(x => h('option', { value: x }, x + ' questions')));
    const go_ = h('button', { class: 'btn primary', onclick: async () => {
      go_.disabled = true; out.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Generating and validating questions…'));
      try { const r = await post('/api/ai/generate', { subject: st.subject, topic: st.topic, difficulty: dif.value, count: +cnt.value });
        out.replaceChildren(h('div', { class: 'info' }, `${r.questions.length} valid question(s) ready` + (r.dropped_invalid ? ` (${r.dropped_invalid} broken one(s) discarded)` : '') + '. Labelled “AI Generated Practice”.'),
          h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => out.replaceChildren(runSession(r.questions, { title: 'AI Generated Practice', onFinish: () => tGen2() })) }, 'Practice these')),
          h('p', { class: 'small muted' }, 'This short set is for untimed practice. Full timed tests need at least 20 questions.')); }
      catch (e) { out.replaceChildren(errBox(e, () => go_.click())); } go_.disabled = false; } }, 'Generate');
    const tGen2 = () => { view.replaceChildren(); tGen(); };
    view.append(h('div', { class: 'card stack' }, h('p', { class: 'muted' }, 'Questions are generated for your exam and checked for a valid answer and explanation before you see them. Leave it to us: weak topics are used to focus them when you practise a topic you often get wrong.'), pick, h('div', { class: 'grid g2' }, h('div', {}, h('label', {}, 'Difficulty'), dif), h('div', {}, h('label', {}, 'How many'), cnt)), go_), out);
  }
  async function tCoach() {
    const out = h('div', { class: 'stack' });
    view.append(h('div', { class: 'card stack' },
      h('h2', {}, 'Your personal study coach'),
      h('p', { class: 'muted' }, 'A practical plan based on your real practice history, weak topics and daily target—not a generic timetable.'),
      h('div', { class: 'row' }, h('span', { class: 'spin' }), ' Building your plan…'), out));
    try {
      const d = await get('/api/home');
      const weak = Array.isArray(d.weak_topics) ? d.weak_topics.slice(0, 5) : [];
      const todayDone = Math.max(0, Number(d.today && d.today.questions) || 0);
      const goal = Math.max(1, Number(d.target && d.target.questions) || 20);
      const solved = Math.max(0, Number(d.questions_solved) || 0);
      const accuracy = d.accuracy == null ? null : Number(d.accuracy);
      const remaining = Math.max(0, goal - todayDone);
      const actions = [];
      if (weak.length) {
        weak.slice(0, 3).forEach(w => actions.push({
          title: 'Repair ' + w.topic,
          detail: w.subject + ' · ' + (w.accuracy == null ? 'Accuracy not available' : w.accuracy + '% accuracy'),
          button: 'Practise this topic',
          run: () => go('#/practice' + q({ subject: w.subject, topic: w.topic, start: 1 }))
        }));
      } else if (solved < 10) {
        actions.push({ title: 'Build your baseline', detail: 'Complete a short mixed practice set so the coach can identify your strengths and weak areas.', button: 'Start practice', run: () => go('#/practice?start=1') });
      } else {
        actions.push({ title: 'Keep your foundation strong', detail: 'No weak topic is flagged yet. Continue mixed practice and review any question you miss.', button: 'Start practice', run: () => go('#/practice?start=1') });
      }
      actions.push({ title: 'Test exam readiness', detail: 'Use a timed mock to practise pacing and identify gaps under exam conditions.', button: 'Take a mock test', run: () => go('#/tests') });
      actions.push({ title: 'Clear one doubt', detail: 'Ask the AI Tutor to explain a concept or question you got wrong.', button: 'Ask AI Tutor', run: () => { tab = 'chat'; draw(); } });
      out.replaceChildren(
        h('div', { class: 'grid g2' },
          h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Questions solved'), h('h2', {}, String(solved)), h('p', { class: 'small muted' }, 'Across your saved practice history')),
          h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Overall accuracy'), h('h2', {}, accuracy == null ? 'Not enough data' : accuracy + '%'), h('p', { class: 'small muted' }, 'Based on recorded answers')),
          h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Daily goal'), h('h2', {}, todayDone + ' / ' + goal), h('p', { class: 'small muted' }, remaining ? remaining + ' more question' + (remaining === 1 ? '' : 's') + ' to reach today’s target' : 'Daily question target reached')),
          h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Target exam'), h('h2', {}, d.exam && d.exam.name || ex.name), h('p', { class: 'small muted' }, d.days_left == null ? 'Set an exam date in your profile to plan backwards.' : d.days_left > 0 ? d.days_left + ' days until your target date' : d.days_left === 0 ? 'Your target date is today' : 'Your target date has passed'))),
        h('h3', {}, 'Your next best actions'),
        ...actions.map((a, i) => h('div', { class: 'card row between', style: 'align-items:center;gap:1rem;flex-wrap:wrap' },
          h('div', { class: 'stack', style: 'gap:.25rem;min-width:0;flex:1' }, h('b', {}, (i + 1) + '. ' + a.title), h('p', { class: 'small muted' }, a.detail)),
          h('button', { class: 'btn primary sm', onclick: a.run }, a.button))),
        weak.length ? h('p', { class: 'small muted' }, 'Recommendations use your recorded performance. Accuracy is only meaningful after you have attempted questions; the coach does not label practice questions as verified previous-year questions.') : h('div', { class: 'note' }, 'As you answer more questions, this page will use your recorded results to surface specific weak topics. No practice history is changed by opening this page.')
      );
    } catch (e) { out.replaceChildren(errBox(e, () => tCoach())); }
  }
  function tNotes() {
    const [pick, st] = subjTopic(); const out = h('div'); const kind = h('select', {}, [['short', 'Short notes'], ['revision', 'Revision notes'], ['formula', 'Formula sheet'], ['summary', 'Topic summary'], ['facts', 'Important facts'], ['onepage', 'One-page revision sheet'], ['flashcards', 'Flashcards']].map(([v, l]) => h('option', { value: v }, l)));
    const b = h('button', { class: 'btn primary', onclick: async () => { b.disabled = true; out.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Writing…')); try { const r = await post('/api/ai/notes', { kind: kind.value, ...st }); out.replaceChildren(h('div', { class: 'card' }, h('span', { class: 'badge ai' }, 'AI Generated · verify key facts'), md(r.text), h('div', { class: 'row' }, bookmarkBtn('note', 'n' + Date.now(), `${st.topic} (${kind.value})`, r.text)))); } catch (e) { out.replaceChildren(errBox(e, () => b.click())); } b.disabled = false; } }, 'Create');
    view.append(h('div', { class: 'card stack' }, pick, h('div', {}, h('label', {}, 'Type'), kind), b), out);
  }
  function tPaper() {
    const file = h('input', { type: 'file', accept: ACCEPT, multiple: true }), ta = h('textarea', { rows: 4, placeholder: 'Or paste the paper text here (one section at a time for long papers)…' }), out = h('div', { class: 'stack' });
    const read = h('button', { class: 'btn primary', onclick: async () => {
      read.disabled = true; out.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Reading the paper…'));
      try { const files = await Promise.all([...file.files].slice(0, 5).map(fileB64)); const r = await post('/api/ai/paper-parse', { text: ta.value, files }); paper(r, out); } catch (e) { out.replaceChildren(errBox(e, () => read.click())); } read.disabled = false; } }, 'Read Paper');
    view.append(h('div', { class: 'card stack' }, h('h3', {}, 'SOLVE PAPER'), h('p', { class: 'muted' }, 'Upload a question paper (images or PDF). It is read section by section, then you can solve everything or one question at a time. Long papers: upload a section at a time.'), file, ta, read), out);
  }
  function paper(r, out) {
    const results = []; const answers = h('tbody'); const solveBtns = [];
    const key = (txt) => { const m = /\*\*(?:Correct Answer|Final Answer)\*\*[:\s—–-]*([^\n]+)/i.exec(txt); return m ? m[1].trim() : 'See solution'; };
    const cards = [];
    r.sections.forEach(sec => { cards.push(h('h2', {}, sec.name)); sec.questions.forEach((qn, i) => {
      const slot = h('div'); const b = h('button', { class: 'btn sm' + (qn.difficulty === 'hard' ? ' accent' : ''), onclick: () => solve(b, qn, slot) }, 'Solve This Question'); solveBtns.push(b);
      cards.push(h('div', { class: 'card stack' }, h('div', { class: 'row' }, h('b', {}, qn.no || (i + 1)), qn.subject ? h('span', { class: 'badge' }, qn.subject) : null, qn.topic ? h('span', { class: 'badge' }, qn.topic) : null, qn.difficulty === 'hard' ? h('span', { class: 'badge bad' }, 'Difficult') : null), h('div', { class: 'q-text' }, qn.text), qn.options.length ? h('ol', { type: 'A' }, qn.options.map(o => h('li', {}, o))) : null, b, slot)); }); });
    async function solve(b, qn, slot) {
      b.disabled = true; b.replaceChildren(h('span', { class: 'spin' })); slot.replaceChildren();
      try { const x = await post('/api/ai/solve-question', { text: qn.text, options: qn.options }); slot.replaceChildren(h('div', { class: 'sol' }, md(x.reply))); b.textContent = 'Explain This Answer'; b.onclick = () => ask2(qn); answers.append(h('tr', {}, h('td', {}, qn.no), h('td', {}, key(x.reply)))); results.push(1); }
      catch (e) { slot.replaceChildren(errBox(e, () => solve(b, qn, slot))); b.textContent = 'Solve This Question'; } b.disabled = false;
    }
    const ask2 = (qn) => go('#/tutor' + q({ ask: 'Explain this answer in detail, step by step: ' + qn.text }));
    const all = h('button', { class: 'btn primary', onclick: async () => { all.disabled = true; for (const b of solveBtns) { if (b.textContent === 'Solve This Question') { b.click(); await new Promise(r => { const t = setInterval(() => { if (!b.disabled) { clearInterval(t); r(); } }, 300); }); } } all.disabled = false; } }, 'Solve All');
    out.replaceChildren(h('div', { class: 'card stack' }, h('h3', {}, 'Paper overview'), h('p', {}, `${r.sections.length} section(s), ${r.sections.reduce((a, s) => a + s.questions.length, 0)} question(s) detected.`),
      r.important_topics.length ? h('p', {}, h('b', {}, 'Important topics: '), r.important_topics.map(t => `${t.topic} (${t.questions})`).join(', ')) : null, r.hard.length ? h('p', {}, h('b', {}, 'Difficult questions: '), r.hard.join(', ')) : null, all),
      ...cards, h('div', { class: 'card' }, h('h3', {}, 'Answer key (solved so far)'), h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Q'), h('th', {}, 'Answer'))), answers)));
  }
  draw(); return root;
}

// ---------- current affairs ----------
async function pgCA() {
  let cat = '', period = 'daily';
  const list = h('div', { class: 'stack' });

  function renderItems(items) {
    list.replaceChildren();

    const controls = h('div', { class: 'row between', style: 'flex-wrap:wrap;gap:.6rem' });
    const periodChips = h('div', { class: 'chips' });
    for (const [key, label] of [['daily', 'Daily'], ['weekly', 'Weekly']]) {
      periodChips.append(h('button', {
        class: 'chip' + (period === key ? ' on' : ''),
        onclick: () => { period = key; draw(); }
      }, label));
    }
    controls.append(periodChips, h('span', { class: 'small muted' }, 'Official-feed updates • Weekly shows the last 7 days'));
    list.append(controls);
    const feed = items.feed_status || {};
    const lastSync = feed.lastSuccessAt ? new Date(feed.lastSuccessAt).toLocaleString() : 'No successful sync recorded yet';
    const syncMessage = feed.status === 'failed'
      ? 'Official-feed refresh failed. The current list may be stale; an administrator can retry from Admin → Current-affairs feed health.'
      : 'Official-feed refresh: ' + lastSync + (feed.status === 'partial' ? ' · One or more sources failed.' : '');
    list.append(h('div', { class: feed.status === 'failed' ? 'note small' : 'info small' }, syncMessage));

    const chips = h('div', { class: 'chips' });
    chips.append(h('button', {
      class: 'chip' + (!cat ? ' on' : ''),
      onclick: () => { cat = ''; draw(); }
    }, 'All'));
    for (const c of (Array.isArray(items.categories) ? items.categories : [])) {
      chips.append(h('button', {
        class: 'chip' + (cat === c ? ' on' : ''),
        onclick: () => { cat = c; draw(); }
      }, c));
    }
    list.append(chips);

    if (!items.items || !items.items.length) {
      list.append(h('div', { class: 'card empty' },
        period === 'daily'
          ? 'No recent feed items are available yet. Try again later or check the source feeds.'
          : 'No items were found in the last 7 days.'));
      return;
    }

    for (const it of items.items) {
      const slot = h('div');
      const actions = h('div', { class: 'row' });
      actions.append(bookmarkBtn('ca', it.id, it.title, it.summary));
      if (S.config.ai_enabled) {
        actions.append(h('button', {
          class: 'btn',
          onclick: async (e) => {
            e.target.disabled = true;
            slot.replaceChildren(h('span', { class: 'spin' }));
            try {
              const x = await post('/api/ai/ca-explain', { id: it.id });
              slot.replaceChildren(h('div', { class: 'sol' }, md(x.reply)));
            } catch (er) {
              slot.replaceChildren(errBox(er));
            } finally {
              e.target.disabled = false;
            }
          }
        }, 'Explain & connect to my exam'));
      }
      list.append(h('div', { class: 'card stack' },
        h('div', { class: 'row' },
          h('span', { class: 'badge' }, it.category || 'General'),
          it.event_date ? h('span', { class: 'muted small' }, it.event_date) : null
        ),
        h('h3', {}, it.title || 'Current affair'),
        h('p', {}, it.summary || ''),
        it.source ? h('p', { class: 'small muted' }, 'Source: ', /^https?:\/\//i.test(it.source) ? h('a', { href: it.source, target: '_blank', rel: 'noopener noreferrer' }, 'Open original source') : it.source) : null,
        actions,
        slot
      ));
    }
  }

  async function draw() {
    list.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Loading…'));
    try {
      const r = await get('/api/ca' + q({ category: cat, period }));
      renderItems(r);
    } catch (e) {
      list.replaceChildren(errBox(e, draw));
    }
  }

  draw();
  const quiz = h('button', {
    class: 'btn primary',
    onclick: async () => {
      quiz.disabled = true;
      try {
        const r = await post('/api/ai/ca-quiz');
        list.replaceChildren(runSession(r.questions, { title: 'Current Affairs Quiz', onFinish: draw }));
      } catch (e) {
        toast(e.message);
      } finally {
        quiz.disabled = false;
      }
    }
  }, 'Current Affairs Quiz');

  const sourceLinks = [
    ['Press Information Bureau (PIB)', 'Government schemes, ministry announcements and national updates', 'https://www.pib.gov.in/ViewRss.aspx?lang=1&reg=1'],
    ['Reserve Bank of India (RBI)', 'Banking, monetary policy and financial announcements', 'https://www.rbi.org.in/Scripts/rss.aspx'],
    ['Ministry of External Affairs', 'International relations and official diplomatic updates', 'https://www.mea.gov.in/press-releases.htm'],
    ['ISRO', 'Space missions, science and technology updates', 'https://www.isro.gov.in/'],
    ['SEBI', 'Capital markets and securities-regulation updates', 'https://www.sebi.gov.in/media/press-releases.html']
  ];
  const sources = h('div', { class: 'stack' },
    h('h2', {}, 'Trusted Current Affairs Sources'),
    h('p', { class: 'small muted' }, 'Official sources for verification and further reading. Opens in a new tab.'),
    h('div', { class: 'grid g2' }, sourceLinks.map(([name, desc, url]) =>
      h('a', { class: 'card nav stack', href: url, target: '_blank', rel: 'noopener noreferrer' },
        h('div', { class: 'row between' }, h('strong', {}, name), h('span', { class: 'badge' }, 'Official')),
        h('p', { class: 'small muted' }, desc),
        h('span', { class: 'small' }, 'Open source ↗')
      )
    ))
  );

  return h('div', { class: 'stack' },
    h('div', { class: 'row between' }, h('h1', {}, 'Current Affairs'), S.config.ai_enabled ? quiz : null),
    sources,
    list
  );
}

// ---------- study plan ----------
async function pgPlan() {
  const r = await get('/api/plan');
  const p = r.plan || {};
  const tasks = Array.isArray(p.tasks) ? p.tasks : [];
  const done = tasks.filter(t => t.done).length;
  const completion = tasks.length ? Math.round(100 * done / tasks.length) : 0;
  const nextTask = tasks.find(t => !t.done) || null;
  const budget = Math.max(0, Number(p.budget_minutes) || 0);
  const planned = Math.max(0, Number(p.planned_minutes) || 0);
  const remaining = Math.max(0, budget - planned);
  const dayLabel = p.day ? new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(p.day + 'T12:00:00')) : 'Today';
  const daysLeft = r.days_left === null || r.days_left === undefined || !Number.isFinite(Number(r.days_left)) ? null : Number(r.days_left);
  const countdown = daysLeft === null ? 'Exam date not set' : daysLeft < 0 ? 'Target date passed' : daysLeft === 0 ? 'Exam target is today' : daysLeft + ' days to target';
  const typeMeta = {
    revision: { label: 'Revision', number: '01' },
    mistakes: { label: 'Mistake review', number: '02' },
    practice: { label: 'Practice', number: '03' },
    current_affairs: { label: 'Current affairs', number: '04' },
    test: { label: 'Test', number: '05' }
  };
  const act = (t) => t.type === 'revision'
    ? go('#/revision' + q({ subject: t.subject, topic: t.topic }))
    : t.type === 'mistakes' ? go('#/revision?mistakes=1')
    : t.type === 'practice' ? go('#/practice' + q({ subject: t.subject, topic: t.topic, start: 1 }))
    : t.type === 'current_affairs' ? go('#/ca')
    : go('#/tests');
  const stat = (label, value, note) => h('div', { class: 'card plan-stat' },
    h('span', { class: 'small muted' }, label),
    h('strong', {}, value),
    h('span', { class: 'small muted' }, note));
  const taskCards = tasks.map((t, index) => {
    const meta = typeMeta[t.type] || { label: 'Study task', number: String(index + 1).padStart(2, '0') };
    return h('article', { class: 'card plan-task' + (t.done ? ' is-done' : '') },
      h('div', { class: 'row between' },
        h('div', { class: 'row' }, h('span', { class: 'plan-step' }, String(index + 1).padStart(2, '0')), h('span', { class: 'badge' }, meta.label)),
        h('span', { class: 'badge ' + (t.done ? 'ok' : (nextTask && nextTask.key === t.key ? 'warn' : '')) }, t.done ? 'Complete' : (nextTask && nextTask.key === t.key ? 'Next up' : 'Planned'))),
      h('h3', {}, t.title),
      h('div', { class: 'row between plan-task-bottom' },
        h('span', { class: 'small muted' }, '◷ ' + (Number(t.minutes) || 0) + ' minutes'),
        h('button', { class: 'btn sm' + (nextTask && nextTask.key === t.key ? ' primary' : ''), onclick: () => act(t) }, 'Start task →')),
      h('label', { class: 'row plan-complete-toggle' },
        h('input', { type: 'checkbox', checked: !!t.done, onchange: async (e) => {
          const control = e.target, wanted = control.checked;
          control.disabled = true;
          try {
            await post('/api/plan/done', { key: t.key, done: wanted });
            go('#/plan');
          } catch (err) {
            control.checked = !wanted;
            control.disabled = false;
            toast(err.message || 'Could not update this task. Please try again.');
          }
        } }),
        h('span', {}, t.done ? 'Mark as not done' : 'Mark complete')));
  });
  const nextPanel = nextTask
    ? h('section', { class: 'plan-next card' },
        h('div', { class: 'plan-next-copy' },
          h('span', { class: 'plan-kicker' }, 'YOUR NEXT MOVE'),
          h('h2', {}, nextTask.title),
          h('p', {}, 'Start here, then tick the task off to update today’s progress.'),
          h('span', { class: 'small muted' }, (Number(nextTask.minutes) || 0) + ' minutes · ' + ((typeMeta[nextTask.type] || {}).label || 'Study task'))),
        h('button', { class: 'btn accent', onclick: () => act(nextTask) }, 'Start next task →'))
    : h('section', { class: 'plan-next card' },
        h('div', { class: 'plan-next-copy' }, h('span', { class: 'plan-kicker' }, 'DAILY GOAL REACHED'),
          h('h2', {}, tasks.length ? 'You completed today’s plan.' : 'Your plan is being prepared.'),
          h('p', {}, tasks.length ? 'Great work. Keep the streak alive with a short recap or stop here and come back tomorrow.' : 'No tasks are available right now. Visit practice or your profile and check your exam preferences.')),
        h('button', { class: 'btn accent', onclick: () => tasks.length ? go('#/progress') : go('#/profile') }, tasks.length ? 'View progress →' : 'Check profile →'));
  const quickActions = h('section', { class: 'plan-quick-actions' },
    h('h2', {}, 'Quick study actions'),
    h('div', { class: 'grid g2' },
      h('button', { class: 'card plan-quick', onclick: () => go('#/practice?start=1') }, h('b', {}, 'Mixed practice'), h('span', { class: 'small muted' }, 'Build speed across topics')),
      h('button', { class: 'card plan-quick', onclick: () => go('#/revision?mistakes=1') }, h('b', {}, 'Mistake book'), h('span', { class: 'small muted' }, 'Retry unresolved errors')),
      h('button', { class: 'card plan-quick', onclick: () => go('#/tests') }, h('b', {}, 'Mock tests'), h('span', { class: 'small muted' }, 'Check exam readiness')),
      h('button', { class: 'card plan-quick', onclick: () => go('#/tutor') }, h('b', {}, 'Ask AI Tutor'), h('span', { class: 'small muted' }, 'Explain a difficult concept'))));
  return h('div', { class: 'stack daily-plan-page' },
    h('section', { class: 'plan-hero' },
      h('div', { class: 'plan-hero-top' }, h('span', { class: 'plan-kicker' }, 'PERSONALISED STUDY ROUTINE'), h('span', { class: 'badge' }, dayLabel)),
      h('h1', {}, 'Your Daily Study Plan'),
      h('p', {}, 'Small, focused sessions based on your revision queue, open mistakes and exam timeline.'),
      h('div', { class: 'plan-hero-bottom' }, h('span', {}, countdown), h('a', { href: '#/profile' }, 'Adjust daily target →'))),
    h('section', { class: 'plan-stat-grid', 'aria-label': 'Daily plan summary' },
      stat('DAILY BUDGET', budget + ' min', 'Your available study time'),
      stat('PLANNED', planned + ' min', remaining + ' min buffer'),
      stat('COMPLETED', done + ' / ' + tasks.length, 'Tasks finished today')),
    h('section', { class: 'card plan-progress-card' },
      h('div', { class: 'row between' }, h('div', {}, h('b', {}, completion + '% complete'), h('p', { class: 'small muted' }, done === tasks.length && tasks.length ? 'All planned tasks complete' : 'Work through the next task to keep momentum')),
        h('span', { class: 'plan-progress-fraction' }, done + '/' + tasks.length)),
      h('div', { class: 'bar ok plan-progress-track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(completion), 'aria-label': 'Daily study plan completion' }, h('i', { style: 'width:' + completion + '%' }))),
    nextPanel,
    h('section', { class: 'plan-task-section stack' },
      h('div', { class: 'row between' }, h('div', {}, h('h2', {}, 'Today’s checklist'), h('p', { class: 'small muted' }, 'Check tasks off as you finish them. Your progress is saved to your account.')),
        h('span', { class: 'badge' }, tasks.length + ' tasks')),
      tasks.length ? h('div', { class: 'plan-task-list' }, taskCards) : h('div', { class: 'card empty' }, 'No tasks are available today. Try practice or check your target exam in Profile.')),
    quickActions,
    h('div', { class: 'info' }, 'This plan is generated from your saved preparation data. A task marked complete is a personal checklist signal; it does not automatically mark practice questions or tests as completed.'));
}

// ---------- progress + leaderboard ----------
async function pgProgress() {
  const [p, home] = await Promise.all([get('/api/progress'), get('/api/home')]);
  let period = 'weekly';
  const panel = h('div', { class: 'stack' });
  async function loadLeaderboard(next = period) {
    period = next;
    panel.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Loading leaderboard…'));
    try {
      const lb = await get('/api/leaderboard' + q({ period }));
      const tabs = h('div', { class: 'chips' }, [['daily','Today'],['weekly','7 days'],['monthly','30 days'],['overall','Overall']].map(([v,l]) =>
        h('button', { class: 'chip' + (period === v ? ' on' : ''), onclick: () => loadLeaderboard(v) }, l)));
      const rows = (lb.leaderboard || []).map(x =>
        h('tr', { style: x.is_me ? 'background:var(--info-soft);font-weight:700' : '' },
          h('td', {}, x.rank <= 3 ? ['🥇','🥈','🥉'][x.rank - 1] : '#' + x.rank),
          h('td', {}, x.name + (x.is_me ? ' (You)' : '')),
          h('td', {}, x.accuracy + '%'),
          h('td', {}, x.correct),
          h('td', {}, x.attempted)));
      const table = rows.length
        ? h('div', { class: 'table-wrap' }, h('table', {},
            h('thead', {}, h('tr', {}, ['Rank','Student','Accuracy','Correct','Attempted'].map(x => h('th', {}, x)))),
            h('tbody', {}, rows)))
        : h('div', { class: 'empty' }, 'No ranked students yet for this period. Answer at least 5 questions to qualify.');
      panel.replaceChildren(
        h('div', { class: 'row between' },
          h('div', {}, h('h3', {}, '🏆 Leaderboard'), h('p', { class: 'small muted' }, (lb.exam || 'Your exam') + ' · minimum 5 answered questions')),
          h('span', { class: 'badge' }, lb.my_rank ? 'Your rank: #' + lb.my_rank : 'Not ranked yet')),
        tabs, table);
    } catch (e) {
      panel.replaceChildren(errBox(e, () => loadLeaderboard(period)));
    }
  }
  loadLeaderboard();
  const max = Math.max(1, ...p.last7.map(d => d.n));
  const solved = Number(home.questions_solved || 0), accuracy = Number(home.accuracy || 0);
  const weekDelta = Number(p.week.questions || 0) - Number(p.prev_week.questions || 0);
  const accuracyDelta = p.week.accuracy != null && p.prev_week.accuracy != null ? Number(p.week.accuracy) - Number(p.prev_week.accuracy) : null;
  const recommendations = [];
  if (p.weakest && p.weakest.length && p.weakest[0].accuracy < 70) recommendations.push({ title: 'Revise ' + p.weakest[0].topic, detail: p.weakest[0].subject + ' · ' + p.weakest[0].accuracy + '% accuracy', action: () => go('#/revision' + q({ subject: p.weakest[0].subject, topic: p.weakest[0].topic })) });
  if (p.week.accuracy != null && p.week.accuracy < 65) recommendations.push({ title: 'Accuracy-first practice', detail: 'Try a short set and review every incorrect answer.', action: () => go('#/practice') });
  if (p.week.questions < 20) recommendations.push({ title: 'Build a steady routine', detail: 'Aim for a manageable daily set, then review mistakes.', action: () => go('#/practice') });
  if (!recommendations.length) recommendations.push({ title: 'Keep your momentum', detail: 'Take a timed sectional test and compare the next result.', action: () => go('#/tests') });
  const achievements = [
    { title: 'First Step', detail: 'Solve your first question', earned: solved >= 1, icon: '🌱' },
    { title: '10 Questions', detail: 'Solve 10 questions', earned: solved >= 10, icon: '🎯' },
    { title: 'Half Century', detail: 'Solve 50 questions', earned: solved >= 50, icon: '🔥' },
    { title: 'Century Club', detail: 'Solve 100 questions', earned: solved >= 100, icon: '💯' },
    { title: 'Accuracy Ace', detail: 'Reach 80% accuracy with at least 10 answers', earned: solved >= 10 && accuracy >= 80, icon: '🏅' },
    { title: '3-Day Streak', detail: 'Study for 3 consecutive days', earned: Number(p.streak || 0) >= 3, icon: '⚡' },
    { title: 'Mock Finisher', detail: 'Submit your first mock test', earned: p.tests.length >= 1, icon: '🏆' }
  ];
  const weakness = p.weakness_finder || { topics: [], totalTopics: 0 };
  const weaknessPanel = h('div', { class: 'card stack' },
    h('div', { class: 'row between', style: 'flex-wrap:wrap' },
      h('div', {}, h('h3', {}, '🎯 Weakness Finder'), h('p', { class: 'small muted' }, 'Based on your recorded answers in this exam · minimum 3 attempts per topic')),
      h('span', { class: 'badge' }, weakness.topics.length ? weakness.topics.length + ' focus topic(s)' : 'Building your profile')),
    weakness.topics.length
      ? h('div', { class: 'stack' }, weakness.topics.slice(0, 5).map(t =>
          h('div', { class: 'card stack', style: 'padding:.8rem;gap:.45rem' },
            h('div', { class: 'row between', style: 'gap:.5rem;flex-wrap:wrap' },
              h('div', {}, h('b', {}, t.topic), h('div', { class: 'small muted' }, t.subject + ' · ' + t.attempted + ' attempts')),
              h('span', { class: 'badge ' + (t.severity === 'high' ? 'bad' : 'warn') }, t.accuracy + '% accuracy')),
            h('div', { class: 'bar ' + (t.accuracy < 50 ? 'bad' : 'warn') }, h('i', { style: 'width:' + Math.max(0, Math.min(100, t.accuracy)) + '%' })),
            h('div', { class: 'row between', style: 'gap:.5rem;flex-wrap:wrap' },
              h('span', { class: 'small muted' }, t.wrongStreak ? t.wrongStreak + ' wrong in a row' : 'Needs focused revision'),
              h('button', { class: 'btn sm primary', onclick: () => go('#/revision' + q({ subject: t.subject, topic: t.topic })) }, 'Revise topic →')))))
      : h('div', { class: 'empty' }, 'Answer at least 3 questions in a topic. Your weak areas will appear here with a revision shortcut.'),
    h('p', { class: 'small muted' }, 'Priority is based on low accuracy and recent wrong-answer streaks. This is a guide, not a permanent label.'));
  return h('div', { class: 'stack' },
    h('h1', {}, 'Progress'),
    h('div', { class: 'card stack' }, panel),
    h('div', { class: 'card' }, h('h3', {}, 'AI Performance Analyst'), h('ul', {}, p.analyst.map(l => h('li', {}, l)))),
    weaknessPanel,
    h('div', { class: 'card stack' }, h('div', { class: 'row between' }, h('h3', {}, 'Achievements'), h('span', { class: 'badge' }, achievements.filter(a => a.earned).length + '/' + achievements.length + ' unlocked')),
      h('div', { class: 'grid g2' }, achievements.map(a => h('div', { class: 'card', style: 'padding:.85rem;opacity:' + (a.earned ? '1' : '.62') }, h('div', { class: 'row', style: 'align-items:center;gap:.6rem' }, h('span', { style: 'font-size:1.5rem' }, a.icon), h('div', {}, h('b', {}, a.title), h('div', { class: 'small muted' }, a.detail))), h('span', { class: 'badge ' + (a.earned ? 'ok' : '') }, a.earned ? 'Unlocked' : 'In progress'))))),
    h('div', { class: 'grid g3' }, [['This week', p.week.questions + ' questions'], ['Weekly accuracy', pct(p.week.accuracy)], ['Streak', p.streak + ' days']].map(([l, v]) => h('div', { class: 'card stat' }, h('span', { class: 'muted small' }, l), h('b', {}, v)))),
    h('div', { class: 'grid g2' },
      h('div', { class: 'card stack' }, h('h3', {}, 'Week-over-week trend'),
        h('div', { class: 'row between' }, h('span', { class: 'muted' }, 'Questions solved'), h('b', { class: weekDelta > 0 ? 'good' : weekDelta < 0 ? 'bad' : '' }, (weekDelta > 0 ? '+' : '') + weekDelta)),
        h('div', { class: 'small muted' }, `This week ${p.week.questions} · Previous week ${p.prev_week.questions}`),
        h('div', { class: 'row between' }, h('span', { class: 'muted' }, 'Accuracy change'), h('b', { class: accuracyDelta == null ? '' : accuracyDelta > 0 ? 'good' : accuracyDelta < 0 ? 'bad' : '' }, accuracyDelta == null ? 'Need more data' : (accuracyDelta > 0 ? '+' : '') + accuracyDelta + ' pp')),
        h('div', { class: 'small muted' }, p.prev_week.accuracy == null ? 'Keep practising to establish a baseline.' : `Previous week accuracy ${p.prev_week.accuracy}% · Current ${p.week.accuracy}%`)),
      h('div', { class: 'card stack' }, h('h3', {}, 'Your next best moves'),
        recommendations.map(r => h('button', { class: 'recommendation-row', onclick: r.action }, h('span', {}, h('b', {}, r.title), h('span', { class: 'small muted' }, r.detail)), h('span', { class: 'recommendation-arrow' }, '→'))))),
    h('div', { class: 'card' }, h('h3', {}, 'Last 7 days'), h('div', { class: 'cols', role: 'img', 'aria-label': 'Questions per day, last 7 days' }, p.last7.map(d => h('div', { title: `${d.day}: ${d.n}`, style: `height:${Math.round(100 * d.n / max)}%` }))), h('div', { class: 'cols small muted', style: 'height:auto;margin-top:4px' }, p.last7.map(d => h('span', { style: 'text-align:center' }, d.day.slice(8))))),
    h('div', { class: 'grid g2' },
      h('div', { class: 'card' }, h('h3', {}, 'Strongest topics'), p.strongest.length ? p.strongest.map(t => h('div', { class: 'row between' }, t.topic, h('span', { class: 'badge ok' }, t.accuracy + '%'))) : h('p', { class: 'muted' }, 'Needs 3+ answers per topic.')),
      h('div', { class: 'card' }, h('h3', {}, 'Weakest topics'), p.weakest.length ? p.weakest.map(t => h('div', { class: 'row between' }, t.topic, h('span', { class: 'badge ' + (t.accuracy < 50 ? 'bad' : 'warn') }, t.accuracy + '%'))) : h('p', { class: 'muted' }, 'Needs 3+ answers per topic.'))),
    h('div', { class: 'card' }, h('h3', {}, 'Accuracy by subject'), p.by_subject.length ? h('div', { class: 'stack' }, p.by_subject.map(x => h('div', {}, h('div', { class: 'row between small' }, x.subject, h('span', {}, `${pct(x.accuracy)} · ${x.attempted} answered`)), h('div', { class: 'bar ' + (x.accuracy >= 70 ? 'ok' : x.accuracy >= 50 ? 'warn' : 'bad') }, h('i', { style: `width:${x.accuracy}%` }))))) : h('p', { class: 'muted' }, 'No data yet.')),
    h('div', { class: 'card' }, h('h3', {}, 'Test history'), p.tests.length ? h('table', {}, h('tbody', {}, p.tests.map(t => h('tr', {}, h('td', {}, t.title), h('td', {}, `${t.score}/${t.max}`), h('td', {}, pct(t.accuracy)), h('td', {}, h('a', { href: '#/result/' + t.id }, 'View')))))) : h('p', { class: 'muted' }, 'No tests yet.')));
}

// ---------- profile ----------
async function pgProfile() {
  const u = S.user, prog = await get('/api/home'); const f = { exam_id: u.exam_id, level: u.level, target_date: u.target_date, daily_minutes: u.daily_minutes, stage: u.stage }; const msg = h('div');
  const sel = (label, key, opts) => h('div', {}, h('label', {}, label), h('select', { onchange: (e) => f[key] = key === 'daily_minutes' ? +e.target.value : e.target.value }, opts.map(([v, l]) => h('option', { value: v, selected: String(v) === String(f[key]) }, l))));
  const byCat = {}; S.exams.forEach(e => (byCat[e.category] ||= []).push(e));
  const examSel = h('div', {}, h('label', {}, 'Exam'), h('select', { onchange: (e) => f.exam_id = e.target.value }, Object.entries(byCat).map(([c, l]) => h('optgroup', { label: c }, l.map(e => h('option', { value: e.id, selected: e.id === f.exam_id }, e.name))))));
  const date = h('input', { type: 'date', value: f.target_date, min: new Date(Date.now() + 864e5).toISOString().slice(0, 10), onchange: (e) => f.target_date = e.target.value });
  const save = h('button', { class: 'btn primary', onclick: async () => { save.disabled = true; try { const examChanged = f.exam_id !== S.user.exam_id; const r = await put('/api/me', f); S.user = r.user; msg.replaceChildren(h('div', { class: 'info' }, examChanged ? 'Exam changed. Your dashboard, practice, tests, current affairs, tutor, revision and plan now follow the new exam. Your old history is kept.' : 'Saved.')); toast('Saved'); route(); } catch (e) { msg.replaceChildren(errBox(e)); } save.disabled = false; } }, 'Save changes');
  const passwordMsg = h('div');
  const newPassword = h('input', { type: 'password', autocomplete: 'new-password', minlength: 8, maxlength: 128, required: true, placeholder: 'New password', 'aria-label': 'New password' });
  const confirmPassword = h('input', { type: 'password', autocomplete: 'new-password', minlength: 8, maxlength: 128, required: true, placeholder: 'Confirm new password', 'aria-label': 'Confirm new password' });
  const changePassword = h('button', { class: 'btn primary', type: 'submit' }, 'Set new password');
  const passwordForm = h('form', { class: 'stack', onsubmit: async (ev) => {
    ev.preventDefault(); passwordMsg.replaceChildren();
    if (newPassword.value !== confirmPassword.value) {
      passwordMsg.replaceChildren(h('div', { class: 'err', role: 'alert' }, 'The passwords do not match.'));
      confirmPassword.focus(); return;
    }
    changePassword.disabled = true; changePassword.textContent = 'Updating password…';
    try {
      const r = await post('/api/auth/set-password', { password: newPassword.value, confirm_password: confirmPassword.value });
      S.user = r.user; newPassword.value = ''; confirmPassword.value = '';
      passwordMsg.replaceChildren(h('div', { class: 'info', role: 'status' }, 'Password updated. This device stays signed in; other device sessions have been signed out. Save your new password somewhere secure.'));
      toast('Password updated');
    } catch (e) { passwordMsg.replaceChildren(errBox(e)); }
    finally { changePassword.disabled = false; changePassword.textContent = 'Set new password'; }
  } }, h('div', {}, h('label', {}, 'New password'), newPassword), h('div', {}, h('label', {}, 'Confirm new password'), confirmPassword), passwordMsg, changePassword);
  const passwordSection = h('div', { class: 'card stack' }, h('h3', {}, 'Account security'),
    h('p', { class: 'muted small' }, 'Still signed in on this device? You can set a new password without remembering the old one. Use at least 8 characters (up to 128). This device remains signed in, while other device sessions are signed out.'), passwordForm);
  const feedbackCategory = h('select', {}, [['bug','Report a problem'],['content','Question/content issue'],['suggestion','Suggest an improvement'],['other','Other']].map(([v,l]) => h('option', { value: v }, l)));
  const feedbackMessage = h('textarea', { rows: 4, maxlength: 2000, placeholder: 'Tell us what happened or what would make the app better…', 'aria-label': 'Feedback message' });
  const feedbackStatus = h('div');
  const sendFeedback = h('button', { class: 'btn primary', style: 'align-self:flex-start', onclick: async () => {
    sendFeedback.disabled = true; sendFeedback.textContent = 'Sending…';
    try { await post('/api/feedback', { category: feedbackCategory.value, message: feedbackMessage.value });
      feedbackMessage.value = ''; feedbackStatus.replaceChildren(h('div', { class: 'info', role: 'status' }, 'Thanks — your feedback has been sent to the admin team.'));
    } catch (e) { feedbackStatus.replaceChildren(errBox(e)); }
    finally { sendFeedback.disabled = false; sendFeedback.textContent = 'Send feedback'; }
  } }, 'Send feedback');
  const feedbackSection = h('div', { class: 'card stack' }, h('h3', {}, 'Feedback & support'),
    h('p', { class: 'small muted' }, 'Report a bug, incorrect question, content issue or suggest an improvement. Your name and account email will be included so the admin team can follow up.'),
    feedbackCategory, feedbackMessage, feedbackStatus, sendFeedback);
  const wipe = h('input', { type: 'checkbox', style: 'width:20px;min-height:20px' });
  const adminMsg = h('div');
  const adminSection = u.role === 'admin' ? null : (() => {
    const key = h('input', { type: 'password', placeholder: 'Admin setup key', autocomplete: 'off' });
    const claim = h('button', { class: 'btn', style: 'align-self:flex-start', onclick: async () => {
      claim.disabled = true;
      try { const r = await post('/api/auth/claim-admin', { key: key.value }); S.user = r.user; toast('You are now an admin'); route(); }
      catch (e) { adminMsg.replaceChildren(errBox(e)); }
      claim.disabled = false;
    } }, 'Claim admin access');
    return h('div', { class: 'card stack' }, h('h3', {}, 'Become an admin'),
      h('p', { class: 'muted small' }, 'If an admin setup key has been configured for this server, enter it here once to get admin access.'),
      key, adminMsg, claim);
  })();
  return h('div', { class: 'stack' }, h('h1', {}, 'Profile'),
    h('div', { class: 'card' }, h('div', { class: 'grid g2' }, [['Name', u.name], ['Email', u.email], ['Exam', S.exams.find(e => e.id === u.exam_id)?.name], ['Preparation level', u.level], ['Target date', u.target_date + (prog.days_left !== null ? ` (${prog.days_left} days)` : '')], ['Daily study time', u.daily_minutes / 60 + ' h'], ['Stage', u.stage], ['Overall', `${prog.questions_solved} questions · ${pct(prog.accuracy)} accuracy`]].map(([l, v]) => h('div', {}, h('div', { class: 'small muted' }, l), h('b', {}, v))))),
    h('div', { class: 'card stack' }, h('h3', {}, 'Update preferences'), h('div', { class: 'grid g2' }, examSel, sel('Preparation level', 'level', ['Beginner', 'Intermediate', 'Advanced'].map(x => [x, x])), h('div', {}, h('label', {}, 'Target date'), date), sel('Daily study time', 'daily_minutes', [[60, '1 hour'], [120, '2 hours'], [180, '3 hours'], [240, '4 hours'], [300, '5+ hours']]), sel('Stage', 'stage', ['Just Started', 'Preparing', 'Revision'].map(x => [x, x]))), msg, save),
    passwordSection,
    h('div', { class: 'card stack' }, h('h3', {}, 'Reset preferences'), h('p', { class: 'muted small' }, 'Sends you back through setup. Your history stays unless you tick the box.'), h('label', { class: 'row', style: 'font-weight:500' }, wipe, 'Also permanently delete my history (answers, mistakes, tests, bookmarks, AI chats)'),
      h('button', { class: 'btn', style: 'align-self:flex-start', onclick: async () => { if (!confirm(wipe.checked ? 'This permanently deletes your history. Continue?' : 'Reset your preferences?')) return; try { await post('/api/me/reset', { confirm: true, wipe_history: wipe.checked }); S.user = (await get('/api/me')).user; route(); } catch (e) { toast(e.message); } } }, 'Reset preferences')),
    feedbackSection,
     adminSection,
    h('button', { class: 'btn', style: 'align-self:flex-start', onclick: async () => { await post('/api/auth/logout'); S.user = null; location.hash = '#/'; route(); } }, 'Log out'),
    h('p', { class: 'small muted' },
      h('a', { href: '/terms.html', target: '_blank', rel: 'noopener' }, 'Terms of Service'), ' · ',
      h('a', { href: '/privacy.html', target: '_blank', rel: 'noopener' }, 'Privacy Policy')));
}

// ---------- library ----------
async function pgLibrary() {
  const l = await get('/api/library'); let note = null;
  const sec = (title, items, empty) => h('div', { class: 'card' }, h('h3', {}, title), items.length ? h('div', { class: 'list' }, items.map(i => h('div', { class: 'row between' }, h('div', { style: 'min-width:0;flex:1' }, h('b', {}, i.title || i.kind), i.body ? h('div', { class: 'small muted', style: 'white-space:pre-wrap;max-height:4.5em;overflow:hidden' }, i.body) : null), h('button', { class: 'btn sm', onclick: async () => { await api('DELETE', '/api/bookmarks/' + i.id); go('#/library'); } }, 'Remove')))) : h('p', { class: 'muted' }, empty));
  const title = h('input', { placeholder: 'Note title' }), body = h('textarea', { rows: 3, placeholder: 'Write a note…' });
  return h('div', { class: 'stack' }, h('h1', {}, 'My Library'),
    h('div', { class: 'card' }, h('h3', {}, 'Mistakes'), h('p', {}, `${l.mistakes_open} unresolved mistake(s).`), h('a', { class: 'btn sm', href: '#/revision?mistakes=1' }, 'Revise My Mistakes')),
    sec('Bookmarks', l.bookmarks, 'Bookmark questions and AI explanations to find them here.'),
    h('div', { class: 'card stack' }, h('h3', {}, 'Notes'), title, body, h('button', { class: 'btn primary', style: 'align-self:flex-start', onclick: async () => { if (!title.value.trim() && !body.value.trim()) return; await post('/api/bookmarks', { kind: 'note', title: title.value || 'Note', body: body.value }); go('#/library'); } }, 'Save note'), l.notes.length ? h('div', { class: 'list' }, l.notes.map(i => h('div', { class: 'row between' }, h('div', {}, h('b', {}, i.title), h('div', { class: 'small', style: 'white-space:pre-wrap' }, i.body)), h('button', { class: 'btn sm', onclick: async () => { await api('DELETE', '/api/bookmarks/' + i.id); go('#/library'); } }, 'Remove')))) : null),
    sec('Saved Current Affairs', l.saved_ca, 'Save current-affairs items to revise them later.'),
    h('div', { class: 'card' }, h('h3', {}, 'Revision Items'), l.revision_items.length ? h('div', { class: 'list' }, l.revision_items.map(x => h('div', { class: 'row between' }, h('span', {}, h('b', {}, x.topic), h('span', { class: 'muted small' }, ` · ${x.reason}`)), h('button', { class: 'btn sm', onclick: () => go('#/revision' + q({ subject: x.subject, topic: x.topic })) }, 'Revise')))) : h('p', { class: 'muted' }, 'Nothing due.')));
}

// ---------- search ----------
async function pgSearch(parts, params) {
  const term = params.get('q') || ''; const r = await get('/api/search' + q({ q: term }));
  const none = !Object.values(r).some(a => a.length);
  return h('div', { class: 'stack' }, h('h1', {}, `Results for “${term}”`), none ? h('div', { class: 'card empty' }, 'Nothing found. Try another word.') : null,
    r.topics.map(t => h('div', { class: 'card stack' }, h('div', {}, h('h3', {}, t.topic), h('span', { class: 'muted small' }, t.subject)),
      h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => go('#/revision' + q({ subject: t.subject, topic: t.topic })) }, 'Learn ' + t.topic), h('button', { class: 'btn sm', onclick: () => go('#/practice' + q({ subject: t.subject, topic: t.topic, start: 1 })) }, 'Practice'), h('button', { class: 'btn sm', onclick: () => startTest({ kind: 'topic', subject: t.subject, topic: t.topic, count: 10 }) }, 'Tests'), h('a', { class: 'btn sm', href: '#/tutor' + q({ ask: 'Teach me ' + t.topic }) }, 'AI Tutor')))),
    r.questions.length ? h('div', { class: 'card' }, h('h3', {}, 'Questions'), h('div', { class: 'list' }, r.questions.map(x => h('div', {}, srcBadge(x), ' ', x.text)))) : null,
    r.pyqs.length ? h('div', { class: 'card' }, h('h3', {}, 'PYQs'), h('div', { class: 'list' }, r.pyqs.map(x => h('div', {}, srcBadge(x), ' ', x.text)))) : null,
    r.current_affairs.length ? h('div', { class: 'card' }, h('h3', {}, 'Current Affairs'), h('div', { class: 'list' }, r.current_affairs.map(x => h('div', {}, h('span', { class: 'badge' }, x.category), ' ', x.title)))) : null,
    r.tests.length ? h('div', { class: 'card' }, h('h3', {}, 'Tests'), h('div', { class: 'list' }, r.tests.map(x => h('div', {}, h('a', { href: x.status === 'active' ? '#/test/' + x.id : '#/result/' + x.id }, x.title))))) : null,
    r.library.length ? h('div', { class: 'card' }, h('h3', {}, 'My Library'), h('div', { class: 'list' }, r.library.map(x => h('div', {}, x.title)))) : null);
}

// ---------- admin ----------
async function pgAdmin() {
  const st = await get('/api/admin/stats'); const out = h('div'); const reports = h('div'); const health = h('div', { class: 'stack' });
  async function loadAiHealth() {
    try {
      const d = await get('/api/admin/ai-health');
      const t = d.totals || {}, ps = d.providers || {};
      const integration = d.integration || {};
      const metric = (label, value) => h('div', { class: 'card' }, h('div', { class: 'small muted' }, label), h('h2', {}, String(value ?? 0)));
      const keyCards = (d.geminiKeys || []).map(k => h('div', { class: 'row between' },
        h('b', {}, 'Gemini key slot ' + k.slot),
        h('span', { class: 'badge ' + (k.configured ? 'ok' : '') }, k.configured ? 'Configured · secret hidden' : 'Not configured')));
      const providerCards = Object.entries(ps).map(([name, p]) => h('div', { class: 'card stack' },
        h('h3', {}, name.toUpperCase()),
        h('div', { class: 'grid g3' }, metric('Requests', p.requests), metric('Successes', p.successes), metric('Failures', p.failures)),
        h('p', { class: 'small muted' }, 'Token counts · prompt: ' + (p.promptTokens || 0) + ' · output: ' + (p.outputTokens || 0) + ' · total: ' + (p.totalTokens || 0)),
        Object.keys(p.errors || {}).length ? h('p', { class: 'small' }, 'Errors: ' + Object.entries(p.errors).map(([k,v]) => k + ' × ' + v).join(' · ')) : h('p', { class: 'small muted' }, 'No recorded errors')));
      const keyTestPanel = h('div', { class: 'stack' });
      async function testApiKeys(button) {
        button.disabled = true; button.textContent = 'Testing keys…';
        keyTestPanel.replaceChildren(h('p', { class: 'small muted' }, 'Sending small authentication checks to each configured AI provider…'));
        try {
          const result = await post('/api/admin/ai-health/test', {});
          const labels = { working: 'Working', invalid_key: 'Invalid key', permission_error: 'Permission error', quota_exceeded: 'Quota exceeded', provider_error: 'Provider unavailable', request_error: 'Request/model error', timeout: 'Timed out', connection_error: 'Connection error', not_configured: 'Not configured' };
          const classes = { working: 'ok', invalid_key: 'bad', permission_error: 'bad', quota_exceeded: 'warn', provider_error: 'warn', request_error: 'warn', timeout: 'warn', connection_error: 'warn' };
          keyTestPanel.replaceChildren(
            h('div', { class: 'list' }, (result.results || []).map(item => h('div', { class: 'row between', style: 'gap:.7rem;align-items:flex-start;border-bottom:1px solid var(--line);padding:.55rem 0' },
              h('div', { class: 'stack', style: 'gap:.15rem;min-width:0' }, h('b', {}, item.name), h('span', { class: 'small muted' }, item.message || '')),
              h('span', { class: 'badge ' + (classes[item.status] || '') }, labels[item.status] || item.status))),
            h('p', { class: 'small muted' }, result.note || 'Secret values are never shown.'));
        } catch (error) { keyTestPanel.replaceChildren(errBox(error, () => testApiKeys(button))); }
        finally { button.disabled = false; button.textContent = 'Test API Keys'; }
      }
      const testKeysButton = h('button', { class: 'btn sm', onclick: e => testApiKeys(e.currentTarget) }, 'Test API Keys');
      const recent = (d.recent || []).slice(0, 25);
      const logTable = recent.length ? h('div', { class: 'list' }, recent.map(e => h('div', { class: 'row between', style: 'border-bottom:1px solid var(--line);padding:.55rem 0' },
        h('div', { class: 'stack', style: 'gap:.1rem' },
          h('b', {}, String(e.type || 'event').toUpperCase() + ' · ' + String(e.provider || 'unknown')),
          h('span', { class: 'small muted' }, new Date(e.at).toLocaleString() + ' · ' + (e.model || 'model unknown')),
          h('span', { class: 'small' }, e.type === 'rotation' ? ('Key slot ' + e.fromSlot + ' → ' + e.toSlot + ' · ' + e.reason) : (e.error || (e.keySlot ? 'Key slot ' + e.keySlot : '')))),
        h('span', { class: 'badge ' + (e.type === 'success' ? 'ok' : e.type === 'error' ? 'bad' : e.type === 'rotation' ? 'warn' : '') }, e.type)))) : h('p', { class: 'muted' }, 'No AI requests recorded since this server process started.');
      health.replaceChildren(
        h('div', { class: 'card stack' },
          h('h3', {}, 'Provider integration status'),
          h('div', { class: 'row between', style: 'flex-wrap:wrap' }, h('span', {}, 'AI enabled'), h('span', { class: 'badge ' + (integration.enabled ? 'ok' : 'bad') }, integration.enabled ? 'YES' : 'NO')),
          h('p', { class: 'small muted' }, 'Selected provider: ' + String(integration.activeProvider || 'none') + ' · Model: ' + String(integration.activeModel || 'not configured')),
          ...['gemini','groq','anthropic'].map(name => h('div', { class: 'row between' }, h('span', {}, name.toUpperCase()), h('span', { class: 'badge ' + (integration.providers?.[name] ? 'ok' : '') }, integration.providers?.[name] ? 'Configured · secret hidden' : 'Not configured'))),
          h('p', { class: 'small muted' }, integration.fallbackPolicy || 'Provider fallback policy not reported.')),
        h('div', { class: 'card stack' }, h('div', { class: 'row between', style: 'flex-wrap:wrap' }, h('h3', {}, 'Live API key validation'), testKeysButton), h('p', { class: 'small muted' }, 'Checks each Gemini key separately, plus Groq and Cloudflare. A tiny provider request may count toward provider usage. API secrets are never displayed.'), keyTestPanel),
        h('div', { class: 'grid g3' }, metric('AI requests', t.requests), metric('Successful', t.successes), metric('Failed', t.failures), metric('Key rotations', t.rotations), metric('Uptime', Math.floor((d.uptimeSeconds || 0) / 60) + ' min'), metric('Total tokens', t.totalTokens || 0)),
        h('div', { class: 'card stack' }, h('h3', {}, 'Gemini key status'), h('p', { class: 'small muted' }, 'Only configured/not-configured status is shown. API key values are never displayed.'), ...keyCards),
        ...providerCards,
        h('div', { class: 'card stack' }, h('div', { class: 'row between' }, h('h3', {}, 'Recent AI events'), h('button', { class: 'btn sm', onclick: loadAiHealth }, 'Refresh')), h('p', { class: 'small muted' }, 'Latest 25 events; key-rotation records show slot numbers only, never secret values.'), logTable)
      );
    } catch (e) { health.replaceChildren(errBox(e, loadAiHealth)); }
  }
  loadAiHealth();
  const healthTimer = setInterval(loadAiHealth, 30000);
  onLeave(() => clearInterval(healthTimer));
  const duplicateQuestionsPanel = h('div', { class: 'stack' });
  async function loadDuplicateQuestions() {
    duplicateQuestionsPanel.replaceChildren(h('p', { class: 'muted' }, 'Scanning question bank for exact duplicates…'));
    try {
      const data = await get('/api/admin/duplicate-questions');
      const items = Array.isArray(data.items) ? data.items : [];
      const summary = h('div', { class: 'grid g3' });
      summary.append(
        h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Duplicate groups'), h('h2', {}, String(data.duplicateGroups || 0))),
        h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Extra repeated records'), h('h2', {}, String(data.duplicateRecords || 0))),
        h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Questions scanned'), h('h2', {}, String(data.totalQuestions || 0)))
      );
      const list = h('div', { class: 'stack' });
      for (const item of items) {
        const details = h('p', { class: 'small muted' });
        details.textContent = (item.questions || []).map(q => '#' + q.id + (q.topic ? ' · ' + q.topic : '') + ' · ' + (q.sourceType || 'unknown')).join(' | ');
        list.append(h('div', { class: 'card stack', style: 'gap:.35rem' },
          h('div', { class: 'row between', style: 'flex-wrap:wrap' },
            h('b', {}, (item.examId || 'Exam') + ' · ' + (item.subject || 'Subject')),
            h('span', { class: 'badge warn' }, String(item.count || 0) + ' copies')
          ),
          h('p', { style: 'white-space:pre-wrap;overflow-wrap:anywhere' }, item.text || ''),
          details
        ));
      }
      const header = h('div', { class: 'row between', style: 'flex-wrap:wrap' },
        h('span', { class: 'small muted' }, String(data.totalQuestions || 0) + ' questions scanned · exact text matches within the same exam and subject'),
        h('button', { class: 'btn sm', onclick: loadDuplicateQuestions }, 'Rescan')
      );
      duplicateQuestionsPanel.replaceChildren(header, summary);
      if (items.length) duplicateQuestionsPanel.append(list);
      else duplicateQuestionsPanel.append(h('p', { class: 'info' }, 'No exact duplicate questions found.'));
      if (data.truncated) duplicateQuestionsPanel.append(h('p', { class: 'small muted' }, 'Showing first 100 duplicate groups.'));
      duplicateQuestionsPanel.append(h('p', { class: 'small muted' }, data.note || 'Read-only audit. Nothing is automatically deleted.'));
    } catch (error) {
      duplicateQuestionsPanel.replaceChildren(errBox(error, loadDuplicateQuestions));
    }
  }
  loadDuplicateQuestions();
  const questionQualityPanel = h('div', { class: 'stack' });
  async function loadQuestionQuality() {
    questionQualityPanel.replaceChildren(h('p', { class:'muted' }, 'Auditing question quality and topic coverage…'));
    try {
      const d = await get('/api/admin/question-bank-quality');
      const metric = (label,value,note) => h('div',{class:'card stack',style:'gap:.2rem;min-width:0'},h('span',{class:'small muted'},label),h('h2',{},String(value ?? 0)),note?h('span',{class:'small muted'},note):null);
      const select = h('select',{'aria-label':'Filter question coverage by exam',onchange:drawCoverage});
      select.append(h('option',{value:''},'All exams'));
      (d.coverage||[]).forEach(ex=>select.append(h('option',{value:ex.id},ex.name)));
      const coverageTable = h('div',{class:'stack'});
      function drawCoverage() {
        const exams=(d.coverage||[]).filter(ex=>!select.value||ex.id===select.value);
        coverageTable.replaceChildren(...exams.map(ex=>h('div',{class:'card stack',style:'gap:.45rem'},
          h('div',{class:'row between',style:'flex-wrap:wrap'},h('b',{},ex.name),h('span',{class:'small muted'},ex.total+' questions · '+ex.pendingReview+' pending review')),
          ...(ex.subjects||[]).map(sec=>h('div',{class:'stack',style:'gap:.2rem;border-top:1px solid var(--line);padding-top:.4rem'},
            h('div',{class:'row between',style:'flex-wrap:wrap'},h('b',{},sec.subject),h('span',{class:'small muted'},sec.total+' questions')),
            h('div',{class:'small muted'},(sec.topics||[]).map(t=>t.topic+': '+t.count).join(' · ')))))));
      }
      drawCoverage();
      const flagged=(d.flaggedItems||[]).map(item=>h('div',{class:'card stack',style:'gap:.3rem'},
        h('div',{class:'row between',style:'flex-wrap:wrap'},h('b',{},'#'+item.id+' · '+item.examId+' · '+item.subject),h('span',{class:'badge warn'},item.flags.length+' flag(s)')),
        h('p',{class:'small'},item.text||'(Question text missing)'),
        h('p',{class:'small muted'},(item.flags||[]).join(' · ')+' · '+(item.topic||'No topic'))));
      questionQualityPanel.replaceChildren(
        h('div',{class:'row between',style:'flex-wrap:wrap'},h('span',{class:'small muted'},'Read-only quality checks and bank coverage'),h('button',{class:'btn sm',onclick:loadQuestionQuality},'Rescan')),
        h('div',{class:'grid g3'},
          metric('Questions',d.totalQuestions,'Across all active exams'),
          metric('Flagged for review',d.flaggedQuestions,'Heuristic checks only'),
          metric('Pending manual review',d.pendingReview,'No recorded review marker'),
          metric('Duplicate groups',d.duplicateGroups,'Exact normalized matches'),
          metric('Invalid options',d.qualityCounts?.invalidOptions,'Missing / repeated choices'),
          metric('Answer-index issues',d.qualityCounts?.invalidAnswer,'Outside available options'),
          metric('Explanation issues',d.qualityCounts?.missingExplanation,'Missing or very short'),
          metric('Syllabus mismatches',d.qualityCounts?.syllabusMismatch,'Against configured exam syllabus'),
          metric('Reviewed questions',d.reviewedQuestions,'Review marker or verified PYQ attestation')),
        h('p',{class:'small muted'},d.note||''),
        h('div',{class:'card stack'},h('div',{class:'row between',style:'flex-wrap:wrap'},h('h3',{},'Exam-wise topic coverage'),select),coverageTable),
        h('div',{class:'card stack'},h('div',{class:'row between',style:'flex-wrap:wrap'},h('h3',{},'Questions needing attention'),h('span',{class:'badge '+(flagged.length?'warn':'ok')},String(d.flaggedQuestions||0))),
          flagged.length?h('div',{class:'stack'},flagged):h('p',{class:'info'},'No heuristic quality flags found.')),
        d.flaggedItemsTruncated?h('p',{class:'small muted'},'Showing first 150 flagged records; summary counts include all records.'):null
      );
    } catch(e) { questionQualityPanel.replaceChildren(errBox(e,loadQuestionQuality)); }
  }
  loadQuestionQuality();
  const systemHealthPanel = h('div', { class: 'stack' });
  async function loadSystemHealth() {
    systemHealthPanel.replaceChildren(h('p', { class: 'muted' }, 'Checking server and database…'));
    try {
      const d = await get('/api/admin/system-health'), dbh = d.database || {}, mem = d.memory || {};
      const bytes = n => n == null ? '—' : n < 1024*1024 ? Math.round(n/1024) + ' KB' : (n/1024/1024).toFixed(1) + ' MB';
      const metric = (label, value, note) => h('div', { class: 'card stack', style: 'gap:.2rem;min-width:0' }, h('span', { class: 'small muted' }, label), h('b', {}, String(value)), note ? h('span', { class: 'small muted' }, note) : null);
      systemHealthPanel.replaceChildren(
        h('div', { class: 'row between', style: 'flex-wrap:wrap' }, h('span', { class: 'small muted' }, 'Live server + SQLite checks · refresh anytime'), h('button', { class: 'btn sm', onclick: loadSystemHealth }, 'Refresh')),
        h('div', { class: 'grid g3' },
          metric('Application server', d.server?.status === 'online' ? 'Online' : 'Unknown', 'Node ' + (d.server?.nodeVersion || '—')),
          metric('Database', dbh.status || 'Unknown', 'SQLite integrity: ' + (dbh.integrity || '—')),
          metric('Database size', bytes(dbh.sizeBytes), 'Persistent app.db file'),
          metric('Uptime', Math.floor((d.server?.uptimeSeconds || 0)/60) + ' min', 'Since current process start'),
          metric('Memory in use', bytes(mem.rssBytes), 'Process resident memory'),
          metric('Heap used', bytes(mem.heapUsedBytes), 'Of ' + bytes(mem.heapTotalBytes) + ' allocated')),
        h('p', { class: 'small muted' }, d.note || 'AI provider and backup status are displayed in their own panels.'));
    } catch (e) { systemHealthPanel.replaceChildren(errBox(e, loadSystemHealth)); }
  }
  loadSystemHealth();
  const systemHealthTimer = setInterval(loadSystemHealth, 60000);
  onLeave(() => clearInterval(systemHealthTimer));
  const feedbackPanel = h('div', { class: 'stack' });
  async function loadStudentFeedback() {
    feedbackPanel.replaceChildren(h('p', { class: 'muted' }, 'Loading student feedback…'));
    try {
      const d = await get('/api/admin/student-feedback'), items = d.items || [];
      feedbackPanel.replaceChildren(
        h('div', { class: 'row between', style: 'flex-wrap:wrap' }, h('span', { class: 'small muted' }, 'Latest 100 student submissions'), h('button', { class: 'btn sm', onclick: loadStudentFeedback }, 'Refresh')),
        items.length ? h('div', { class: 'stack' }, items.map(item => {
          const status = h('select', { value: item.status || 'open', 'aria-label': 'Feedback status', onchange: async e => {
            try { await put('/api/admin/student-feedback/' + item.id, { status: e.target.value }); toast('Feedback status updated'); }
            catch (err) { e.target.value = item.status || 'open'; toast(err.message); }
          } }, [['open','Open'],['in_review','In review'],['resolved','Resolved']].map(([v,l]) => h('option', { value: v }, l)));
          return h('div', { class: 'card stack', style: 'gap:.45rem' },
            h('div', { class: 'row between', style: 'flex-wrap:wrap' }, h('b', {}, item.category === 'bug' ? 'Bug report' : item.category === 'content' ? 'Content issue' : item.category === 'suggestion' ? 'Suggestion' : 'Other feedback'), status),
            h('p', { class: 'small muted' }, item.name + ' · ' + item.email + ' · ' + new Date(item.createdAt).toLocaleString()),
            h('p', { style: 'white-space:pre-wrap;overflow-wrap:anywhere' }, item.message));
        })) : h('p', { class: 'muted' }, 'No student feedback received yet.'));
    } catch (e) { feedbackPanel.replaceChildren(errBox(e, loadStudentFeedback)); }
  }
  loadStudentFeedback();
  const studentsPanel = h('div', { class: 'stack' });
  async function loadStudents() {
    studentsPanel.replaceChildren(h('p', { class: 'muted' }, 'Loading student accounts…'));
    try {
      const query = studentSearch.value.trim();
      const d = await get('/api/admin/users' + (query ? '?q=' + encodeURIComponent(query) : ''));
      const rows = (d.users || []).map(student => {
        const protectedAccount = student.role === 'admin' && String(student.email || '').trim().toLowerCase() !== 'arnav.shukla.mail@gmail.com';
        const disabledAccount = student.role === 'disabled';
        const disableButton = h('button', {
          class: 'btn sm',
          disabled: protectedAccount || disabledAccount,
          title: protectedAccount ? 'Protected account' : disabledAccount ? 'Account already disabled' : 'Disable this student account',
          onclick: async () => {
            const displayName = student.name || 'Name not added';
            if (!confirm('Disable this student account?\n\nName: ' + displayName + '\nGmail: ' + student.email + '\n\nTheir login will stop and active sessions will be revoked. Learning history will be preserved.')) return;
            const confirmation = prompt('For safety, type this exact Gmail address to confirm:\n' + student.email);
            if (confirmation === null) return;
            if (confirmation.trim().toLowerCase() !== String(student.email || '').trim().toLowerCase()) {
              toast('Email did not match. No changes were made.');
              return;
            }
            disableButton.disabled = true;
            disableButton.textContent = 'Disabling…';
            try {
              const result = await api('POST', '/api/admin/users/' + encodeURIComponent(student.id) + '/delete', { confirm_email: confirmation });
              toast('Account disabled. Student history preserved. Backup: ' + result.backup);
              await loadStudents();
            } catch (e) {
              toast(e.message || 'Could not disable this account.');
              disableButton.disabled = false;
              disableButton.textContent = 'Disable account';
            }
          }
        }, disabledAccount ? 'Disabled' : protectedAccount ? 'Protected' : 'Disable account');
        const deleteButton = h('button', {
          class: 'btn sm danger',
          disabled: protectedAccount,
          title: protectedAccount ? 'Protected account' : 'Permanently delete this account and its linked personal data',
          onclick: async () => {
            const displayName = student.name || 'Name not added';
            if (!confirm('PERMANENTLY DELETE this student account?\\n\\nName: ' + displayName + '\\nGmail: ' + student.email + '\\n\\nThis removes the account, practice history, test records, progress, bookmarks and AI chat history. This cannot be undone from the app. A pre-deletion database backup will be retained.')) return;
            const confirmation = prompt('Type this exact Gmail address to confirm permanent deletion:\\n' + student.email);
            if (confirmation === null) return;
            if (confirmation.trim().toLowerCase() !== String(student.email || '').trim().toLowerCase()) {
              toast('Email did not match. Nothing was deleted.');
              return;
            }
            const finalConfirmation = prompt('Final safety check: type DELETE in capital letters to permanently remove this account and its linked data.');
            if (finalConfirmation === null) return;
            if (finalConfirmation !== 'DELETE') {
              toast('Confirmation did not match. Nothing was deleted.');
              return;
            }
            deleteButton.disabled = true;
            deleteButton.textContent = 'Deleting…';
            try {
              const result = await api('POST', '/api/admin/users/' + encodeURIComponent(student.id) + '/permanent-delete', {
                confirm_email: confirmation, confirm_delete: finalConfirmation
              });
              toast('Account and linked data deleted. Backup: ' + result.backup);
              await loadStudents();
            } catch (e) {
              toast(e.message || 'Could not permanently delete this account.');
              deleteButton.disabled = false;
              deleteButton.textContent = 'Delete permanently';
            }
          }
        }, protectedAccount ? 'Protected' : 'Delete permanently');
        const activityPanel = h('div', { class: 'card stack', style: 'display:none;gap:.55rem' });
        const activityButton = h('button', { class: 'btn sm', onclick: async () => {
          const opening = activityPanel.style.display === 'none';
          if (!opening) { activityPanel.style.display = 'none'; activityButton.textContent = 'View activity'; return; }
          activityPanel.style.display = 'flex'; activityPanel.replaceChildren(h('p', { class: 'small muted' }, 'Loading activity…'));
          activityButton.textContent = 'Hide activity';
          try {
            const report = await get('/api/admin/users/' + encodeURIComponent(student.id) + '/activity');
            const events = report.events || [];
            activityPanel.replaceChildren(
              h('div', { class: 'row between', style: 'flex-wrap:wrap' },
                h('b', {}, 'Activity timeline'),
                h('span', { class: 'small muted' }, events.length + ' recent event(s) · newest first')),
              events.length ? h('div', { class: 'stack', style: 'gap:.55rem' }, ...events.map(event =>
                h('div', { class: 'row', style: 'gap:.65rem;align-items:flex-start;border-bottom:1px solid var(--line);padding:.45rem 0' },
                  h('span', { class: 'badge' }, event.type === 'answer' ? 'Practice' : event.type === 'test_submitted' ? 'Test' : event.type === 'login' ? 'Login' : 'Account'),
                  h('div', { class: 'stack', style: 'gap:.1rem;min-width:0' },
                    h('b', {}, event.label),
                    h('span', { class: 'small muted' }, event.detail || ''),
                    h('span', { class: 'small muted' }, event.at ? new Date(event.at).toLocaleString() : 'Time unavailable'))))) :
                h('p', { class: 'small muted' }, 'No recorded activity is available yet.')) ;
          } catch (e) { activityPanel.replaceChildren(errBox(e, () => activityButton.click())); }
        }}, 'View activity');
        const studentRow = h('div', { class: 'row between', style: 'gap:.8rem;flex-wrap:wrap;border-bottom:1px solid var(--line);padding:.7rem 0' },
          h('div', { class: 'stack', style: 'gap:.15rem;min-width:0' },
            h('b', {}, student.name || 'Name not added'),
            h('span', { class: 'small muted', style: 'overflow-wrap:anywhere' }, student.email),
            h('span', { class: 'small muted' }, (student.exam_id || 'Exam not selected') + ' · Joined ' + (student.created_at ? new Date(student.created_at).toLocaleDateString() : 'Unknown')),
            h('span', { class: 'small muted' }, 'Last active: ' + (student.last_active_at ? (() => { const mins = Math.max(0, Math.floor((Date.now() - student.last_active_at) / 60000)); return mins < 1 ? 'Just now' : mins < 60 ? mins + ' min ago' : mins < 1440 ? Math.floor(mins / 60) + ' hr ago' : Math.floor(mins / 1440) + ' day(s) ago'; })() : student.last_login ? 'No activity recorded · Last login ' + new Date(student.last_login).toLocaleString() : 'Not recorded yet')),
            h('span', { class: 'small muted' }, student.last_device_type ? 'Last device: ' + student.last_device_type + ' · ' + (student.last_device_browser || 'Unknown browser') + ' · ' + (student.last_device_os || 'Unknown OS') : 'Device info: Not recorded yet'),
            h('span', { class: 'small muted' }, student.last_device_at ? 'Device login: ' + new Date(student.last_device_at).toLocaleString() : ''),
            h('span', { class: 'badge ' + (disabledAccount ? 'bad' : student.status === 'Active now' ? 'ok' : '') }, disabledAccount ? 'Account disabled' : student.status)),
          h('div', { class: 'row', style: 'gap:.4rem;flex-wrap:wrap' }, activityButton, disableButton, deleteButton));
        return h('div', { class: 'stack', style: 'gap:.5rem' }, studentRow, activityPanel);
      });
      studentsPanel.replaceChildren(
        h('div', { class: 'row between', style: 'flex-wrap:wrap' }, h('span', { class: 'small muted' }, (d.total || 0) + ' account(s)'), h('button', { class: 'btn sm', onclick: loadStudents }, 'Refresh')),
        rows.length ? h('div', { class: 'list' }, rows) : h('p', { class: 'muted' }, 'No matching student accounts.'));
    } catch (e) { studentsPanel.replaceChildren(errBox(e, loadStudents)); }
  }
  const studentSearch = h('input', { type: 'search', placeholder: 'Search student name or Gmail…', 'aria-label': 'Search student name or Gmail', oninput: () => {
    clearTimeout(studentSearch._searchTimer);
    studentSearch._searchTimer = setTimeout(loadStudents, 250);
  }});
  loadStudents();
  const engagementPanel = h('div', { class: 'stack' });
  async function loadEngagement() {
    engagementPanel.replaceChildren(h('p', { class: 'muted' }, 'Loading student engagement…'));
    try {
      const d = await get('/api/admin/engagement'), s = d.students || {}, p = d.practice || {};
      const metric = (label, value, note) => h('div', { class: 'card stack', style: 'gap:.2rem;min-width:0' },
        h('span', { class: 'small muted' }, label),
        h('h2', {}, String(value ?? '—')),
        note ? h('span', { class: 'small muted' }, note) : null);
      const days = d.dailyActivity || [], maxAttempts = Math.max(1, ...days.map(x => x.attempts || 0));
      const dailyRows = days.map(x => h('div', { class: 'stack', style: 'gap:.25rem' },
        h('div', { class: 'row between' },
          h('span', { class: 'small muted' }, new Date(x.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })),
          h('b', {}, String(x.attempts || 0))),
        h('div', { style: 'height:7px;background:var(--line);border-radius:99px;overflow:hidden' },
          h('div', { style: 'height:100%;width:' + Math.round((x.attempts || 0) / maxAttempts * 100) + '%;background:var(--brand);border-radius:99px' }))));
      const exams = (d.topExams || []).map(x => h('div', { class: 'row between', style: 'gap:.7rem;border-bottom:1px solid var(--line);padding:.55rem 0;flex-wrap:wrap' },
        h('b', {}, x.examId || 'Unassigned exam'),
        h('span', { class: 'small muted' }, (x.attempts || 0) + ' answers · ' + (x.accuracy == null ? '—' : x.accuracy + '% accuracy'))));
      const examAnalytics = (d.examAnalytics || []).map(x => {
        const label = x.examId || 'Unassigned exam';
        const accuracy = x.accuracy == null ? '—' : x.accuracy + '%';
        return h('div', { class: 'stack', style: 'gap:.3rem;border-bottom:1px solid var(--line);padding:.65rem 0' },
          h('div', { class: 'row between', style: 'gap:.5rem;flex-wrap:wrap' },
            h('b', {}, label),
            h('span', { class: 'small muted' }, accuracy + ' accuracy')),
          h('div', { class: 'row', style: 'gap:.45rem;flex-wrap:wrap' },
            h('span', { class: 'small muted' }, (x.attempts || 0) + ' attempts'),
            h('span', { class: 'small muted' }, (x.students || 0) + ' active students'),
            h('span', { class: 'small muted' }, (x.submittedTests || 0) + ' mock tests'),
            h('span', { class: 'small muted' }, (x.enrolledStudents || 0) + ' enrolled')),
          h('div', { style: 'height:7px;background:var(--line);border-radius:99px;overflow:hidden' },
            h('div', { style: 'height:100%;width:' + Math.max(0, Math.min(100, Number(x.accuracy) || 0)) + '%;background:var(--brand);border-radius:99px' })));
      });
      engagementPanel.replaceChildren(
        h('div', { class: 'row between', style: 'flex-wrap:wrap' },
          h('p', { class: 'small muted' }, 'Read-only summary from existing login, answer and mock-test records · last 7 days'),
          h('button', { class: 'btn sm', onclick: loadEngagement }, 'Refresh')),
        h('div', { class: 'grid g3' },
          metric('Registered students', s.total, 'Currently enabled student accounts'),
          metric('Active in last 24 hours', s.activeToday, 'Based on last activity timestamp'),
          metric('New accounts · 7 days', s.newSevenDays, 'Includes disabled accounts'),
          metric('Inactive · 7 days', s.inactiveSevenDays, 'No recorded activity in 7 days'),
          metric('Questions attempted · 7 days', p.answersSevenDays, 'Answer records'),
          metric('Average accuracy · 7 days', p.accuracySevenDays == null ? '—' : p.accuracySevenDays + '%', 'Across recorded answers'),
          metric('Mock tests submitted · 7 days', p.submittedTestsSevenDays, 'Submitted test records'),
          metric('Disabled accounts', s.disabled, 'Account access disabled; history retained')),
        h('div', { class: 'grid g2' },
          h('div', { class: 'card stack' }, h('h3', {}, 'Daily practice activity'), ...dailyRows),
          h('div', { class: 'card stack' }, h('h3', {}, 'Most-practised exams · 7 days'), exams.length ? h('div', { class: 'list' }, exams) : h('p', { class: 'small muted' }, 'No answer activity in the last 7 days.'))),
        h('div', { class: 'card stack' },
          h('div', { class: 'row between', style: 'flex-wrap:wrap' },
            h('h3', {}, 'Exam-wise performance'),
            h('span', { class: 'small muted' }, 'Last 30 days · read-only')),
          examAnalytics.length ? h('div', { class: 'stack' }, examAnalytics) : h('p', { class: 'small muted' }, 'No exam activity recorded in the last 30 days.')),
        h('p', { class: 'small muted' }, 'Activity is approximate and reflects recorded actions only. Students with no last-activity timestamp are counted as inactive.'));
    } catch (e) { engagementPanel.replaceChildren(errBox(e, loadEngagement)); }
  }
  loadEngagement();
  const area = (v, rows = 9) => h('textarea', { rows, style: 'font-family:ui-monospace,monospace;font-size:.85rem' }, v);
  const qa = area(JSON.stringify({ source_type: 'ADMIN_PRACTICE', exam_id: null, questions: [{ subject: 'Mathematics', topic: 'Trigonometry', difficulty: 'easy', text: 'Question text…', options: ['A', 'B', 'C', 'D'], answer: 0, explanation: 'Why…', concept: 'Concept…', tip: 'Tip…' }] }, null, 2), 14);
  const pyqAuditPanel = h('div', { class: 'stack' });
  const officialPyqSources = [
    ['UPSC previous question papers', 'https://www.upsc.gov.in/examinations/previous-question-papers'],
    ['SSC official notices and answer keys', 'https://ssc.gov.in/'],
    ['RBI Grade B recruitment notices', 'https://opportunities.rbi.org.in/Scripts/Vacancies.aspx']
  ];
  async function loadPyqAudit() {
    pyqAuditPanel.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Checking PYQ provenance and paper coverage…'));
    try {
      const d = await get('/api/admin/pyq-provenance-audit'), s = d.summary || {};
      const metric = (label, value, detail) => h('div', { class: 'card stack', style: 'gap:.25rem' },
        h('span', { class: 'small muted' }, label), h('h2', {}, String(value ?? 0)),
        detail ? h('span', { class: 'small muted' }, detail) : null);
      const sourceLinks = h('div', { class: 'row', style: 'flex-wrap:wrap' }, officialPyqSources.map(([label, url]) =>
        h('a', { class: 'btn sm ghost', href: url, target: '_blank', rel: 'noopener noreferrer' }, label)));
      const examCards = (d.exams || []).map(ex => h('div', { class: 'card stack', style: 'gap:.55rem' },
        h('div', { class: 'row between', style: 'flex-wrap:wrap' },
          h('h3', {}, ex.name),
          h('span', { class: 'badge ' + (ex.invalidLabelCount ? 'warn' : 'ok') }, ex.invalidLabelCount ? ex.invalidLabelCount + ' label(s) need review' : 'No invalid labels')),
        h('div', { class: 'grid g3' },
          metric('Metadata-valid PYQs', ex.metadataValidCount, 'Source/review fields pass policy'),
          metric('Question-bank gaps', ex.sections.reduce((n,x) => n + x.shortfall, 0), 'Unique questions below section targets'),
          metric('Duplicate verified stems', ex.duplicateVerifiedStemCount, 'Within metadata-valid claimed PYQs')),
        h('p', { class: 'small muted' }, 'Official exam pattern: ' + (ex.patternVerified ? 'marked verified' : 'not marked verified') + ' · Bank coverage: ' + (ex.questionCoverageReady ? 'targets reached' : 'more unique questions needed')),
        h('div', { class: 'stack', style: 'gap:.45rem' }, ex.sections.map(sec =>
          h('div', { class: 'stack', style: 'gap:.15rem;border-top:1px solid var(--line);padding-top:.45rem' },
            h('div', { class: 'row between', style: 'gap:.75rem;flex-wrap:wrap' },
              h('b', {}, sec.subject),
              h('span', { class: 'small muted' }, sec.uniqueQuestionCount + ' unique / ' + sec.targetQuestions + ' target')),
            h('div', { class: 'small muted' }, 'Verified-provenance: ' + sec.verifiedPyqCount + ' · Practice: ' + sec.practiceQuestionCount + ' · Invalid PYQ labels: ' + sec.invalidLabelCount + ' · Shortfall: ' + sec.shortfall))))));
      const invalidCards = (d.invalidRecords || []).map(q => h('div', { class: 'stack', style: 'gap:.25rem;border-bottom:1px solid var(--line);padding:.6rem 0' },
        h('div', { class: 'row between', style: 'flex-wrap:wrap' },
          h('b', {}, '#' + q.id + ' · ' + (q.exam_id || 'No exam') + ' · ' + (q.subject || 'No subject')),
          h('span', { class: 'badge warn' }, 'Needs review')),
        h('p', { class: 'small' }, q.text || '(Empty question stem)'),
        h('p', { class: 'small muted' }, 'Year: ' + (q.pyq_year || 'missing') + ' · Paper: ' + (q.pyq_paper || 'missing') + ' · Topic: ' + (q.topic || 'missing')),
        h('ul', { class: 'small muted' }, (q.issues || []).map(issue => h('li', {}, issue)))));
      pyqAuditPanel.replaceChildren(
        h('div', { class: 'row between', style: 'flex-wrap:wrap' },
          h('div', { class: 'stack', style: 'gap:.15rem' },
            h('h3', {}, 'Provenance & coverage audit'),
            h('p', { class: 'small muted' }, 'Refresh this report after importing questions or editing review metadata.')),
          h('button', { class: 'btn sm', onclick: loadPyqAudit }, 'Refresh audit')),
        h('div', { class: 'grid g3' },
          metric('PYQ labels', s.labelledCount, 'Rows marked VERIFIED_PYQ in storage'),
          metric('Metadata-valid', s.metadataValidCount, 'Human review attestation recorded'),
          metric('Rejected labels', s.invalidLabelCount, 'Excluded from student PYQ flows')),
        h('p', { class: 'small muted' }, d.note || ''),
        h('h4', {}, 'Official authority pages'),
        sourceLinks,
        h('div', { class: 'stack' }, examCards),
        h('div', { class: 'card stack' },
          h('div', { class: 'row between', style: 'flex-wrap:wrap' },
            h('h3', {}, 'Records needing correction'),
            h('span', { class: 'badge ' + (s.invalidLabelCount ? 'warn' : 'ok') }, String(s.invalidLabelCount || 0))),
          d.invalidRecordsTruncated ? h('p', { class: 'small muted' }, 'Showing the latest 75 invalid labels. The summary count includes every invalid label.') : null,
          invalidCards.length ? h('div', { class: 'list' }, invalidCards) : h('p', { class: 'muted' }, 'No invalid VERIFIED_PYQ labels found. That does not by itself establish that the linked document content was independently checked.')));
    } catch (e) {
      pyqAuditPanel.replaceChildren(errBox(e, loadPyqAudit));
    }
  }
  loadPyqAudit();
  const pyqNote = 'PYQ verification checklist: use VERIFIED_PYQ only after checking the exact question wording, every option, exam/year/paper/shift and correct answer against official sources. Each question must include exam_id, pyq_year, pyq_paper, source_ref (official question paper URL), answer_source_ref (official answer key/answer source URL), review_confirmed: true, and verification_notes describing what you compared. Supported exam IDs include UPSC_CSE, UPSC_CSAT, SSC_CGL and RBI_B. The server checks HTTPS and approved authority hosts plus review metadata, but it does not fetch or independently verify document contents. Never mark AI-generated or memory-based questions as verified; use PYQ_PATTERN or ADMIN_PRACTICE. Keep each question as a separate record with its own evidence. A full paper uploaded together becomes a PYQ test automatically.';
  const ea = area(JSON.stringify({ id: 'MY_EXAM', name: 'My Exam', category: 'Other', minutes: 60, verified: false, sections: [{ subject: 'Reasoning', questions: 25, marks: 1, negative: 0.25 }, { subject: 'English', questions: 25, marks: 1, negative: 0.25 }] }, null, 2), 12);
  const run = (path, ta) => async (e) => { e.target.disabled = true; try { const r = await post(path, JSON.parse(ta.value)); out.replaceChildren(h('div', { class: r.errors && r.errors.length ? 'note' : 'info' }, JSON.stringify(r))); } catch (er) { out.replaceChildren(errBox(er)); } e.target.disabled = false; };
  const ct = h('input', { placeholder: 'Title' }), cs = h('textarea', { rows: 3, placeholder: 'Summary (facts you have verified)' }), cc = h('select', {}, ['National', 'International', 'Defence', 'Economy', 'Science & Technology', 'Environment', 'Sports', 'Awards', 'Appointments', 'Government Schemes', 'Important Days', 'Reports & Indexes', 'Books & Authors', 'Important Persons', 'Defence Exercises'].map(c => h('option', { value: c }, c))), cd = h('input', { type: 'date' }), csrc = h('input', { placeholder: 'Source (publication / URL)' });
  async function loadReports() { try { const r = await get('/api/admin/reports'); reports.replaceChildren(r.reports.length ? h('div', { class: 'list' }, r.reports.map(x => h('div', { class: 'stack' }, h('div', { class: 'row between' }, h('span', { class: 'small muted' }, `${x.email} · ${fmtDate(x.created_at)}`), h('span', { class: 'badge ' + (x.status === 'open' ? 'bad' : 'ok') }, x.status)), h('div', {}, h('b', {}, 'Q: '), x.question || ''), h('div', { class: 'small' }, h('b', {}, 'Note: '), x.note || '–'), x.answer ? h('details', {}, h('summary', {}, 'AI answer'), md(x.answer)) : null, x.status === 'open' ? h('button', { class: 'btn sm', style: 'align-self:flex-start', onclick: async () => { await post('/api/admin/reports/' + x.id + '/resolve'); loadReports(); } }, 'Mark resolved') : null))) : h('p', { class: 'muted' }, 'No reported answers.')); } catch (e) { reports.replaceChildren(errBox(e)); } }
  loadReports();
  const caFeedPanel = h('div', { class: 'stack' });
  async function loadCaFeedStatus() {
    caFeedPanel.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'spin' }), ' Checking official current-affairs feeds…'));
    try {
      const d = await get('/api/admin/ca/status'), s = d.status || {};
      const badge = h('span', { class: 'badge ' + (s.status === 'success' ? 'ok' : s.status === 'partial' || s.status === 'running' ? 'warn' : s.status === 'failed' ? 'bad' : '') },
        String(s.status || 'unknown').toUpperCase());
      const sourceRows = (s.sources || []).map(x => h('div', { class: 'card stack', style: 'gap:.3rem' },
        h('div', { class: 'row between', style: 'flex-wrap:wrap' }, h('b', {}, x.source || x.name || 'Official feed'),
          h('span', { class: 'badge ' + (x.error ? 'bad' : 'ok') }, x.error ? 'Failed' : 'Responded')),
        x.error ? h('p', { class: 'small muted' }, x.error) : h('p', { class: 'small muted' },
          'Fetched ' + (x.fetched || 0) + ' · added ' + (x.added || 0) + ' · skipped ' + (x.skipped || 0) +
          (x.missingDate ? ' · missing date ' + x.missingDate : '') +
          (x.invalidItem ? ' · invalid item ' + x.invalidItem : '')),
        h('a', { class: 'small', href: x.url || (d.sources || []).find(f => f.name === x.source)?.url || '#', target: '_blank', rel: 'noopener noreferrer' }, 'Open official feed ↗')));
      caFeedPanel.replaceChildren(
        h('div', { class: 'row between', style: 'flex-wrap:wrap' },
          h('div', { class: 'row' }, h('b', {}, 'Official-feed status'), badge),
          h('button', { class: 'btn sm', onclick: loadCaFeedStatus }, 'Refresh status')),
        h('div', { class: 'grid g3' },
          h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Last attempt'), h('b', {}, s.lastAttemptAt ? new Date(s.lastAttemptAt).toLocaleString() : 'Never')),
          h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Last successful sync'), h('b', {}, s.lastSuccessAt ? new Date(s.lastSuccessAt).toLocaleString() : 'None yet')),
          h('div', { class: 'card' }, h('span', { class: 'small muted' }, 'Items added last run'), h('b', {}, String(s.added ?? 0)))),
        h('p', { class: 'small muted' }, 'Official RSS refresh is separate from the AI-grounded digest, so Gemini quota errors will not block feed ingestion. Fresh items are stored in the existing database; no user history is changed.'),
        h('button', { class: 'btn primary', style: 'align-self:flex-start', onclick: async (e) => {
          const btn = e.target; btn.disabled = true; btn.textContent = 'Refreshing official feeds…';
          try {
            const result = await post('/api/admin/ca/refresh', {});
            await loadCaFeedStatus();
            toast(result.status === 'success' ? ('Feed refresh complete: ' + (result.added || 0) + ' new item(s).') :
              result.status === 'partial' ? 'Refresh completed with a source failure. Check source details.' :
              result.status === 'running' ? 'A feed refresh is already running.' : 'Feed refresh failed. Check the source details.');
          } catch (err) {
            caFeedPanel.replaceChildren(errBox(err, loadCaFeedStatus));
          } finally { btn.disabled = false; }
        } }, 'Refresh official feeds now'),
        sourceRows.length ? h('div', { class: 'grid g2' }, sourceRows) : h('p', { class: 'small muted' }, 'No per-source run has been recorded yet.'));
    } catch (e) { caFeedPanel.replaceChildren(errBox(e, loadCaFeedStatus)); }
  }
  loadCaFeedStatus();
  const backupsPanel = h('div', { class: 'stack' });
  async function loadBackups() {
    backupsPanel.replaceChildren(h('p', { class: 'muted' }, 'Loading backup status…'));
    try {
      const d = await get('/api/admin/backups');
      const healthStatus = d.health?.freshness || 'unknown';
      const statusBadge = h('span', { class: 'badge ' + (healthStatus === 'fresh' ? 'ok' : healthStatus === 'missing' || healthStatus === 'stale' ? 'warn' : '') }, healthStatus.toUpperCase());
      const items = (d.backups || []).map(b => h('div', { class: 'row between', style: 'gap:1rem;border-bottom:1px solid var(--line);padding:.65rem 0;flex-wrap:wrap' },
        h('div', { class: 'stack', style: 'gap:.15rem;min-width:0' },
          h('b', {}, b.file),
          h('span', { class: 'small muted' }, new Date(b.createdAt).toLocaleString() + ' · ' + Math.max(1, Math.round((b.bytes || 0) / 1024)) + ' KB')),
        h('button', { class: 'btn sm', onclick: () => { window.location.href = '/api/admin/backups/' + encodeURIComponent(b.file); } }, 'Download')));
      backupsPanel.replaceChildren(
        h('div', { class: 'row between', style: 'flex-wrap:wrap' }, h('div', { class: 'row' }, h('b', {}, 'Latest backup'), statusBadge), h('button', { class: 'btn sm', onclick: loadBackups }, 'Refresh')),
        h('p', { class: 'small muted' }, d.health?.latestAgeHours == null ? 'No backup snapshot found.' : 'Latest snapshot age: ' + d.health.latestAgeHours + ' hours. Target: within ' + d.health.freshWithinHours + ' hours.'),
        h('p', { class: 'small muted' }, 'Storage: ' + (d.policy?.storage || 'persistent volume') + '. Automatic cloud backup: ' + (d.health?.offsiteConfigured ? 'configured' : 'not configured') + '. Downloaded files contain student data; store them securely.'),
        h('div', { class: 'small muted', style: 'overflow-wrap:anywhere' },
          d.health?.offsite?.configurationError ? 'Cloud backup setup: ' + d.health.offsite.configurationError :
          d.health?.offsiteConfigured ?
            (d.health.offsite.lastSuccessAt ? 'Last cloud upload: ' + new Date(d.health.offsite.lastSuccessAt).toLocaleString() + (d.health.offsite.lastSuccessFile ? ' · ' + d.health.offsite.lastSuccessFile : '') :
              'Cloud backup is configured; the first successful upload is pending.') :
            'For automatic off-site copies, configure BACKUP_S3_BUCKET, BACKUP_S3_ACCESS_KEY_ID, BACKUP_S3_SECRET_ACCESS_KEY and BACKUP_S3_ENDPOINT (optional on AWS S3).'),
        d.health?.offsite?.lastError ? h('p', { class: 'small', style: 'color:var(--danger, #b91c1c);overflow-wrap:anywhere' }, 'Last cloud upload issue: ' + d.health.offsite.lastError) : null,
        h('button', { class: 'btn primary', style: 'align-self:flex-start', onclick: async (e) => {
          const button = e.target;
          const originalLabel = button.textContent;
          button.disabled = true;
          button.textContent = 'Creating backup…';
          try {
            const backup = await post('/api/admin/backups/create', {});
            if (!backup || !backup.file) throw new Error('Backup was created, but its filename was not returned. Refresh the list and download it there.');
            await loadBackups();
            toast('Verified backup created. Download starting…');
            window.location.href = '/api/admin/backups/' + encodeURIComponent(backup.file);
          } catch (err) { toast(err.message || 'Could not create backup.'); }
          finally { button.disabled = false; button.textContent = originalLabel; }
        } }, 'Create & download backup copy'),
        items.length ? h('div', { class: 'list' }, items) : h('p', { class: 'muted' }, 'No saved snapshots yet.'));
    } catch (e) { backupsPanel.replaceChildren(errBox(e, loadBackups)); }
  }
  loadBackups();
  return h('div', { class: 'stack' }, h('h1', {}, 'Admin'),
    h('div', { class: 'card stack' }, h('h2', {}, 'Student directory'), h('p', { class: 'small muted' }, 'Admin-only list of registered names, Gmail addresses, selected exam, join date and recent login status. Passwords and authentication tokens are never shown.'), studentSearch, studentsPanel),
    h('div', { class: 'card stack' }, h('h2', {}, 'Student engagement & performance'), engagementPanel),
    h('div', { class: 'card stack' }, h('h2', {}, 'Student feedback inbox'), feedbackPanel),
    h('div', { class: 'card stack' }, h('h2', {}, 'Duplicate question detector'), duplicateQuestionsPanel),
    h('div', { class: 'card stack' }, h('h2', {}, 'Question quality & bank coverage'), h('p', { class: 'small muted' }, 'See exam-wise topic counts, review backlog and question issues. All checks are read-only; nothing is automatically changed.'), questionQualityPanel),
     h('div', { class: 'card stack' }, h('h2', {}, 'Site health monitor'), systemHealthPanel),
     h('div', { class: 'card stack' }, h('h2', {}, 'Database backups'), h('p', { class: 'small muted' }, 'Admin-only SQLite snapshots. Create & download makes and verifies a fresh snapshot, then downloads an off-site copy to this device. Store downloaded files securely. Restore drills must use a separate test database—not the live database.'), backupsPanel),
    h('div', { class: 'card stack' }, h('h2', {}, 'AI usage & health'), h('p', { class: 'small muted' }, 'Live in-memory usage counters, API/quota errors and key-rotation events. Counters reset when the server restarts.'), health),
    h('div', { class: 'card stack' }, h('h2', {}, 'Current-affairs feed health'), h('p', { class: 'small muted' }, 'Inspect feed failures and manually sync official sources. This is independent of the quota-dependent AI digest.'), caFeedPanel),
    h('div', { class: 'card' }, h('p', {}, `${st.users} users · ${st.exams} exams · ${st.open_reports} open report(s)`), h('p', { class: 'small muted' }, 'Questions: ' + st.questions.map(x => `${x.source_type} ${x.c}`).join(' · '))), out,
    h('div', { class: 'card stack' }, h('h2', {}, 'Verified PYQ quality control'), h('p', { class: 'small muted' }, 'Use this audit to find missing provenance and coverage gaps before publishing PYQ material.'), pyqAuditPanel),
    h('div', { class: 'card stack' }, h('h3', {}, 'Add questions / PYQ papers'), h('p', { class: 'small muted' }, pyqNote), qa, h('button', { class: 'btn primary', style: 'align-self:flex-start', onclick: run('/api/admin/questions', qa) }, 'Add questions')),
    h('div', { class: 'card stack' }, h('h3', {}, 'Add or update an exam'), h('p', { class: 'small muted' }, 'Syllabus defaults to the standard topic list for each subject. Set verified:true only after checking the official notification.'), ea, h('button', { class: 'btn primary', style: 'align-self:flex-start', onclick: run('/api/admin/exams', ea) }, 'Save exam')),
    h('div', { class: 'card stack' }, h('h3', {}, 'Add a current-affairs item'), ct, cs, h('div', { class: 'grid g3' }, cc, cd, csrc), h('button', { class: 'btn primary', style: 'align-self:flex-start', onclick: async () => { try { await post('/api/admin/ca', { title: ct.value, summary: cs.value, category: cc.value, event_date: cd.value || null, source: csrc.value || null, exams: 'ALL' }); toast('Added'); ct.value = cs.value = ''; } catch (e) { toast(e.message); } } }, 'Publish')),
    h('div', { class: 'card' }, h('h3', {}, 'Reported AI answers'), reports));
}