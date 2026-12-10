// ============================================================
// Study Buddy — Practice Labs Engine v2.2
// Interactions: ClickMatch, ClickOrder, FillBlank, IDE CodeLab
//
// Python Runtime (two modes, selected automatically):
//   DOCKER mode  — when window.SB_ORCH_URL is set, provisions an
//                  isolated Docker container via the Lab Orchestrator.
//                  Real server-side execution; supports pandas, numpy, etc.
//   SKULPT mode  — in-browser Skulpt 1.2.0 when offline or no orchestrator.
//                  Zero-config fallback; no installation required.
// ============================================================

// ---- IDE State ----
var _ideState = {};

// ---- Docker session map  actId → session_id ----
var _dockerSessions = {};

// ---- IDE Code Lab Renderer ----
function renderCodeLab(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const container = document.getElementById('lab-body-' + actId);
  if (!container) return;

  // Separate markdown instruction cells and runnable code cells
  const codeCells = act.cells.filter(c => c.type === 'code');

  if (codeCells.length === 0) { container.innerHTML = '<p style="color:var(--text-muted)">No code cells defined.</p>'; return; }

  // Build tab labels (filename style)
  const tabLabels = codeCells.map((_, i) => {
    if (codeCells.length === 1) return 'main.py';
    if (i === 0) return 'setup.py';
    return 'exercise_' + i + '.py';
  });

  // Pair each code cell with the markdown block that precedes it in `cells` order
  let pendingMd = '';
  const instructions = [];
  for (const c of act.cells) {
    if (c.type === 'markdown') pendingMd = c.content;
    if (c.type === 'code') {
      instructions.push(pendingMd);
      pendingMd = '';
    }
  }

  // Init IDE state
  _ideState[actId] = {
    activeTab: 0,
    cells: codeCells.map(c => ({ code: c.code })),  // mutable copies
    origCells: codeCells.map(c => c.code),           // originals for reset
    tabLabels: tabLabels,
    instructions: instructions
  };

  // Runtime status badge — Docker takes priority over Skulpt
  const isDocker   = typeof SbLabs !== 'undefined' && SbLabs.isDockerMode();
  const skulptReady = typeof Sk !== 'undefined';
  const statusHtml = isDocker
    ? '<span class="ide-status-dot" style="color:#1a73e8">🐳 Docker lab</span>'
    : skulptReady
      ? '<span class="ide-status-dot" style="color:#2da44e">● Python 3 ready</span>'
      : '<span class="ide-status-dot" style="color:#cf222e">⚠ Runtime loading…</span>';

  // Build tabs HTML
  const tabsHtml = tabLabels.length > 1
    ? `<div class="ide-tabs" id="ide-tabs-${actId}">${tabLabels.map((label, i) =>
        `<span class="ide-tab${i === 0 ? ' active' : ''}" onclick="ideShowTab('${actId}',${i})">${label}</span>`
      ).join('')}</div>`
    : `<div class="ide-tabs" id="ide-tabs-${actId}"><span class="ide-tab active">${tabLabels[0]}</span></div>`;

  // Build instruction box (shown above IDE, changes per tab)
  const instrLabel = '<span class="ide-instr-label">📋 Exercise Instructions</span>';
  const firstInstr = instructions[0]
    ? `<div class="cl-md" id="ide-instr-${actId}">${instrLabel}${instructions[0]}</div>`
    : `<div class="cl-md" id="ide-instr-${actId}" style="display:none">${instrLabel}</div>`;

  // Build the IDE window
  const lineCount = (codeCells[0].code.match(/\n/g) || []).length + 1;
  const lineNums  = Array.from({length: lineCount}, (_, i) => i + 1).join('\n');
  const editorRows = Math.max(8, lineCount + 2);

  container.innerHTML = firstInstr + `
    <div class="ide-lab" id="ide-${actId}">
      <div class="ide-lab-header">
        <span class="ide-lab-badge">🧪 Lab Activity</span>
        <span class="ide-lab-title">${act.title}</span>
        <span class="ide-lab-counter" id="ide-counter-${actId}">${codeCells.length > 1 ? '1 / ' + codeCells.length : 'Python'}</span>
      </div>
      <div class="ide-toolbar">
        <button class="ide-run-btn" id="ide-run-${actId}" onclick="ideRun('${actId}')">▶ Run</button>
        <button class="ide-reset-btn" onclick="ideReset('${actId}')">↺ Reset</button>
        <div class="ide-toolbar-right">${statusHtml}</div>
      </div>
      ${tabsHtml}
      <div class="ide-editor-wrap">
        <div class="ide-line-nums" id="ide-lnum-${actId}">${lineNums}</div>
        <textarea class="ide-editor" id="ide-code-${actId}"
          spellcheck="false" rows="${editorRows}"
          oninput="ideUpdateLines('${actId}')"
          onscroll="ideSync('${actId}')"
          onkeydown="ideKeyDown(event,'${actId}')">${codeCells[0].code}</textarea>
      </div>
      <div class="ide-console">
        <div class="ide-console-header">
          <span class="ide-console-label">Console</span>
          <span class="ide-console-meta" id="ide-meta-${actId}">Click ▶ Run to execute</span>
        </div>
        <div class="ide-console-output idle" id="ide-out-${actId}">— output will appear here —</div>
      </div>
    </div>`;
}

// ---- IDE Helper Functions ----

function ideUpdateLines(actId) {
  const editor  = document.getElementById('ide-code-' + actId);
  const lineDiv = document.getElementById('ide-lnum-' + actId);
  if (!editor || !lineDiv) return;
  const count = (editor.value.match(/\n/g) || []).length + 1;
  lineDiv.textContent = Array.from({length: count}, (_, i) => i + 1).join('\n');
  lineDiv.scrollTop = editor.scrollTop;
}

function ideSync(actId) {
  const editor  = document.getElementById('ide-code-' + actId);
  const lineDiv = document.getElementById('ide-lnum-' + actId);
  if (editor && lineDiv) lineDiv.scrollTop = editor.scrollTop;
}

function ideKeyDown(e, actId) {
  // Tab key → insert 4 spaces instead of losing focus
  if (e.key === 'Tab') {
    e.preventDefault();
    const ta = e.target;
    const start = ta.selectionStart, end = ta.selectionEnd;
    ta.value = ta.value.substring(0, start) + '    ' + ta.value.substring(end);
    ta.selectionStart = ta.selectionEnd = start + 4;
    ideUpdateLines(actId);
  }
}

function ideShowTab(actId, tabIdx) {
  const st = _ideState[actId];
  if (!st) return;
  const editor = document.getElementById('ide-code-' + actId);
  // Save current cell's edited code
  if (editor) st.cells[st.activeTab].code = editor.value;
  st.activeTab = tabIdx;
  // Update tab highlights
  const tabsEl = document.getElementById('ide-tabs-' + actId);
  if (tabsEl) tabsEl.querySelectorAll('.ide-tab').forEach((t, i) => t.classList.toggle('active', i === tabIdx));
  // Load new cell code
  if (editor) { editor.value = st.cells[tabIdx].code; ideUpdateLines(actId); }
  // Update counter
  const counter = document.getElementById('ide-counter-' + actId);
  if (counter && st.cells.length > 1) counter.textContent = (tabIdx + 1) + ' / ' + st.cells.length;
  // Update instruction box
  const instrEl = document.getElementById('ide-instr-' + actId);
  if (instrEl) {
    const instrText = st.instructions[tabIdx] || '';
    instrEl.innerHTML = instrText
      ? '<span class="ide-instr-label">📋 Exercise Instructions</span>' + instrText
      : '';
    instrEl.style.display = instrText ? 'block' : 'none';
  }
  // Clear console
  const out  = document.getElementById('ide-out-'  + actId);
  const meta = document.getElementById('ide-meta-' + actId);
  if (out)  { out.className  = 'ide-console-output idle'; out.textContent = '— output will appear here —'; }
  if (meta) meta.textContent = 'Click ▶ Run to execute';
}

function ideRun(actId) {
  const btn    = document.getElementById('ide-run-'  + actId);
  const editor = document.getElementById('ide-code-' + actId);
  const output = document.getElementById('ide-out-'  + actId);
  const meta   = document.getElementById('ide-meta-' + actId);
  if (!editor || !output) return;

  const code = editor.value;
  btn.innerHTML = '⏳ Running…';
  btn.disabled  = true;
  output.className  = 'ide-console-output running';
  output.textContent = '';
  if (meta) meta.textContent = 'executing…';

  // ── Docker path ───────────────────────────────────────────────────────────
  // Use the Lab Orchestrator for real server-side execution when configured.

  if (typeof SbLabs !== 'undefined' && SbLabs.isDockerMode()) {
    ideRunDocker(actId, code, btn, output, meta);
    return;
  }

  // ── Skulpt path (offline / no orchestrator) ───────────────────────────────

  if (typeof Sk === 'undefined') {
    output.className  = 'ide-console-output error';
    output.textContent = '❌ Python runtime not loaded. Check your internet connection and refresh the page.';
    btn.innerHTML = '▶ Run'; btn.disabled = false;
    if (meta) meta.textContent = 'runtime error';
    return;
  }

  let outText = '';
  function outf(text) {
    outText += text;
    output.textContent = outText;
    output.className = 'ide-console-output ok';
    output.scrollTop = output.scrollHeight;
  }
  function builtinRead(x) {
    if (Sk.builtinFiles === undefined || Sk.builtinFiles['files'][x] === undefined)
      throw "File not found: '" + x + "'";
    return Sk.builtinFiles['files'][x];
  }

  Sk.configure({ output: outf, read: builtinRead, __future__: Sk.python3, execLimit: 15000 });
  Sk.misceval.asyncToPromise(() =>
    Sk.importMainWithBody('<stdin>', false, code, true)
  ).then(() => {
    if (!outText.trim()) { output.className = 'ide-console-output idle'; output.textContent = '(program ran — no output)'; }
    btn.innerHTML = '▶ Run'; btn.disabled = false;
    if (meta) meta.textContent = 'last run: ' + new Date().toLocaleTimeString();
  }).catch(err => {
    const msg = (err.toString ? err.toString() : String(err)).replace(/^.*?Error:/,'Error:');
    output.textContent = '❌ ' + msg;
    output.className   = 'ide-console-output error';
    btn.innerHTML = '▶ Run'; btn.disabled = false;
    if (meta) meta.textContent = '⚠ error — check code above';
  });
}

/**
 * Docker execution path for ideRun().
 * Provisions a container on first run (or reuses existing session),
 * forwards the code, and streams the result back into the console UI.
 */
async function ideRunDocker(actId, code, btn, output, meta) {
  try {
    // ── Ensure a session exists ──────────────────────────────────────────────
    let sessionId = _dockerSessions[actId];

    if (!sessionId) {
      if (meta) meta.textContent = '🐳 provisioning lab…';
      output.textContent = '⏳ Starting your isolated lab environment…';

      // Start an LMS attempt so the orchestrator can report back completion
      const attempt = typeof SbLabs !== 'undefined'
        ? await SbLabs.startAttempt(actId)
        : null;

      const provResult = await SbLabs.provision(
        actId,
        'python',
        attempt?.attempt_id || null
      );

      if (!provResult || !provResult.session_id) {
        throw new Error('Lab environment could not be started. Running in browser fallback instead.');
      }

      sessionId = provResult.session_id;
      _dockerSessions[actId] = sessionId;
      if (meta) meta.textContent = '🐳 container ready';
    }

    // ── Execute ───────────────────────────────────────────────────────────────
    if (meta) meta.textContent = 'executing…';
    const result = await SbLabs.execCode(sessionId, code, 30);

    // ── Display result ────────────────────────────────────────────────────────
    const hasOut    = result.stdout && result.stdout.trim().length > 0;
    const hasErr    = result.stderr && result.stderr.trim().length > 0;
    const succeeded = result.exit_code === 0;

    if (!hasOut && !hasErr) {
      output.className  = 'ide-console-output idle';
      output.textContent = '(program ran — no output)';
    } else {
      output.className  = succeeded ? 'ide-console-output ok' : 'ide-console-output error';
      output.textContent = (hasOut ? result.stdout : '') +
                           (hasErr ? (hasOut ? '\n' : '') + result.stderr : '');
      output.scrollTop  = output.scrollHeight;
    }

    btn.innerHTML = '▶ Run';
    btn.disabled  = false;
    if (meta) meta.textContent = 'last run: ' + new Date().toLocaleTimeString();

    // Log the run event to the LMS (best-effort)
    const attempt = typeof SbLabs !== 'undefined'
      ? null  // attempt_id stored in orchestrator session; not needed here
      : null;
    if (typeof SbLabs !== 'undefined') {
      SbLabs.logEvent(null, 'docker_code_run', {
        actId, exit_code: result.exit_code,
        stdout_len: (result.stdout || '').length
      });
    }

  } catch (err) {
    // Graceful fallback to Skulpt if Docker provisioning fails
    console.warn('[ideRunDocker] Docker exec failed, falling back to Skulpt:', err.message);
    delete _dockerSessions[actId];

    output.className  = 'ide-console-output error';
    output.textContent = '❌ Docker: ' + err.message + '\n↩ Falling back to browser runtime…';
    btn.innerHTML = '▶ Run';
    btn.disabled  = false;
    if (meta) meta.textContent = '⚠ docker error — retrying locally';

    // Re-run in Skulpt after a brief delay so user can read the message
    setTimeout(() => ideRun(actId), 1200);
  }
}

function ideReset(actId) {
  const st = _ideState[actId];
  if (!st) return;
  const tabIdx = st.activeTab;
  // Restore original code for current tab
  st.cells[tabIdx].code = st.origCells[tabIdx];
  const editor = document.getElementById('ide-code-' + actId);
  if (editor) { editor.value = st.origCells[tabIdx]; ideUpdateLines(actId); }
  // Clear console
  const out  = document.getElementById('ide-out-'  + actId);
  const meta = document.getElementById('ide-meta-' + actId);
  if (out)  { out.className = 'ide-console-output idle'; out.textContent = '— output will appear here —'; }
  if (meta) meta.textContent = 'Click ▶ Run to execute';
  // Wipe Docker workspace so files written in previous runs are removed
  const sessionId = _dockerSessions[actId];
  if (sessionId && typeof SbLabs !== 'undefined') {
    SbLabs.resetSession(sessionId);
  }
}

// Clean up Docker sessions when the user navigates away
window.addEventListener('beforeunload', function () {
  for (const actId in _dockerSessions) {
    const sid = _dockerSessions[actId];
    if (sid && typeof SbLabs !== 'undefined') SbLabs.cleanupSession(sid);
  }
});

// ---- Click-Match Engine ----
// Click an item from the bank to select it, then click a zone to place it.
// Click a placed item to return it to the bank.
let _cmState = {};

function initClickMatch(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const shuffled = [...act.items].sort(() => Math.random() - 0.5);
  _cmState[actId] = { placed: {}, selected: null, shuffled };
  _renderClickMatch(actId);
}

function _renderClickMatch(actId) {
  const act = _getActivity(actId);
  const st = _cmState[actId];
  const container = document.getElementById('lab-body-' + actId);
  if (!container) return;

  const placed = st.placed;
  const inZone = {};
  act.categories.forEach(c => inZone[c] = []);
  const unplaced = [];
  st.shuffled.forEach((item, i) => {
    if (placed[i] !== undefined) inZone[placed[i]].push({ item, i });
    else unplaced.push({ item, i });
  });

  const selClass = (i) => st.selected === i ? ' cm-selected' : '';

  container.innerHTML = `
    <p class="lab-hint">${_escapeHtml(act.instructions || 'Click a card to select it, then click a category zone to place it. Click a placed card to return it.')}</p>
    <div class="cm-bank" id="cm-bank-${actId}">
      ${unplaced.length === 0
        ? '<em class="cm-empty">All cards placed!</em>'
        : unplaced.map(({ item, i }) => `
          <div class="cm-card${selClass(i)}" onclick="cmSelectCard('${actId}',${i})" id="cm-card-${actId}-${i}">
            ${item.text}
          </div>`).join('')}
    </div>
    <div class="cm-zones">
      ${act.categories.map(cat => `
        <div class="cm-zone ${st.selected !== null ? 'cm-zone-active' : ''}" onclick="cmPlaceCard('${actId}','${cat.replace(/'/g,"\\'")}')">
          <div class="cm-zone-label">${cat}</div>
          <div class="cm-zone-items">
            ${(inZone[cat] || []).map(({ item, i }) => `
              <div class="cm-card placed${selClass(i)}" onclick="event.stopPropagation();cmReturnCard('${actId}',${i})" id="cm-card-${actId}-${i}">
                ${item.text}
              </div>`).join('')}
          </div>
        </div>`).join('')}
    </div>
    <div class="lab-actions">
      <button class="btn btn-primary" onclick="checkClickMatch('${actId}')">✓ Check Answers</button>
      <button class="btn btn-outline" onclick="initClickMatch('${actId}')">↺ Reset</button>
    </div>
    <div class="lab-feedback" id="cm-feedback-${actId}" style="display:none"></div>`;
}

function cmSelectCard(actId, idx) {
  const st = _cmState[actId];
  st.selected = (st.selected === idx) ? null : idx;
  _renderClickMatch(actId);
}

function cmPlaceCard(actId, cat) {
  const st = _cmState[actId];
  if (st.selected === null) return;
  // Remove from any previous zone
  if (st.placed[st.selected] !== undefined) {
    delete st.placed[st.selected];
  }
  st.placed[st.selected] = cat;
  st.selected = null;
  _renderClickMatch(actId);
}

function cmReturnCard(actId, idx) {
  const st = _cmState[actId];
  delete st.placed[idx];
  st.selected = null;
  _renderClickMatch(actId);
}

function checkClickMatch(actId) {
  const act = _getActivity(actId);
  const st = _cmState[actId];
  const fb = document.getElementById('cm-feedback-' + actId);
  if (!fb) return;

  const total = st.shuffled.length;
  let unplaced = 0, correct = 0, wrong = 0;

  st.shuffled.forEach((item, i) => {
    if (st.placed[i] === undefined) { unplaced++; return; }
    if (st.placed[i] === item.category) correct++;
    else wrong++;
  });

  if (unplaced > 0) {
    fb.style.display = 'block';
    fb.className = 'lab-feedback warn';
    fb.textContent = `⚠️ ${unplaced} card(s) not placed yet. Click all cards into a category first.`;
    return;
  }

  fb.style.display = 'block';
  if (wrong === 0) {
    fb.className = 'lab-feedback success';
    fb.textContent = `✅ Perfect! All ${correct} cards correctly placed!`;
    // Show green on all placed cards
    st.shuffled.forEach((item, i) => {
      const card = document.getElementById(`cm-card-${actId}-${i}`);
      if (card) { card.classList.remove('wrong', 'right'); card.classList.add('right'); }
    });
  } else {
    fb.className = 'lab-feedback error';
    fb.innerHTML = `❌ ${correct} correct, ${wrong} incorrect. Wrong cards are highlighted — click them back and try again.`;
    st.shuffled.forEach((item, i) => {
      const card = document.getElementById(`cm-card-${actId}-${i}`);
      if (!card) return;
      card.classList.remove('wrong', 'right');
      if (st.placed[i] !== undefined) {
        card.classList.add(st.placed[i] === item.category ? 'right' : 'wrong');
      }
    });
  }
}

// ---- Click-Order Engine ----
// Each item has ↑ ↓ buttons to reorder. No drag needed.
let _coState = {};

function initClickOrder(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const shuffled = [...act.items].sort(() => Math.random() - 0.5);
  // Make sure shuffled differs from correct order
  let attempts = 0;
  while (shuffled.every((item, i) => item === act.answer[i]) && attempts < 10) {
    shuffled.sort(() => Math.random() - 0.5);
    attempts++;
  }
  _coState[actId] = { order: shuffled };
  _renderClickOrder(actId);
}

function _renderClickOrder(actId) {
  const act = _getActivity(actId) || {};
  const st = _coState[actId];
  const container = document.getElementById('lab-body-' + actId);
  if (!container) return;
  const n = st.order.length;

  container.innerHTML = `
    <p class="lab-hint">${_escapeHtml(act.instructions || 'Use the ↑ ↓ buttons to arrange the items in the correct sequence.')}</p>
    <div class="co-list" id="co-list-${actId}">
      ${st.order.map((item, i) => `
        <div class="co-card" id="co-card-${actId}-${i}">
          <span class="co-num">${i + 1}</span>
          <span class="co-text">${item}</span>
          <div class="co-btns">
            <button class="co-btn" ${i === 0 ? 'disabled' : ''} onclick="coMove('${actId}',${i},-1)" title="Move up">↑</button>
            <button class="co-btn" ${i === n - 1 ? 'disabled' : ''} onclick="coMove('${actId}',${i},1)" title="Move down">↓</button>
          </div>
        </div>`).join('')}
    </div>
    <div class="lab-actions">
      <button class="btn btn-primary" onclick="checkClickOrder('${actId}')">✓ Check Order</button>
      <button class="btn btn-outline" onclick="initClickOrder('${actId}')">↺ Shuffle & Reset</button>
    </div>
    <div class="lab-feedback" id="co-feedback-${actId}" style="display:none"></div>`;
}

function coMove(actId, idx, dir) {
  const st = _coState[actId];
  const arr = st.order;
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= arr.length) return;
  [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
  _renderClickOrder(actId);
}

function checkClickOrder(actId) {
  const act = _getActivity(actId);
  const st = _coState[actId];
  const fb = document.getElementById('co-feedback-' + actId);
  const current = st.order;
  const correct = act.answer;
  const allCorrect = current.every((item, i) => item === correct[i]);

  fb.style.display = 'block';
  if (allCorrect) {
    fb.className = 'lab-feedback success';
    fb.textContent = '✅ Correct order! ' + (act.explanation || '');
    document.querySelectorAll(`#co-list-${actId} .co-card`).forEach(c => {
      c.classList.remove('wrong', 'right'); c.classList.add('right');
    });
  } else {
    const correctCount = current.filter((item, i) => item === correct[i]).length;
    fb.className = 'lab-feedback error';
    fb.innerHTML = `❌ ${correctCount}/${correct.length} in the right position. Keep adjusting!<br><em>Hint: ${act.explanation || ''}</em>`;
    document.querySelectorAll(`#co-list-${actId} .co-card`).forEach((card, i) => {
      card.classList.remove('right', 'wrong');
      card.classList.add(current[i] === correct[i] ? 'right' : 'wrong');
    });
  }
}

// ---- Fill-in-the-Blank Engine ----
function initFillBlank(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const container = document.getElementById('lab-body-' + actId);
  if (!container) return;
  container.innerHTML = `
    <p class="lab-hint">${_escapeHtml(act.instructions || 'Type the missing word in each blank, then check your answers.')}</p>
    <div class="fb-list">
      ${act.questions.map((q, i) => `
        <div class="fb-item" id="fb-item-${actId}-${i}">
          <div class="fb-prompt">${_formatBlankPrompt(q.prompt, actId, i)}</div>
          <div class="fb-hint" id="fb-hint-${actId}-${i}" style="display:none">💡 Hint: starts with "${q.hints ? q.hints[0] : q.answer[0] + '...'}"</div>
        </div>`).join('')}
    </div>
    <div class="lab-actions">
      <button class="btn btn-primary" onclick="checkFillBlank('${actId}')">✓ Check All</button>
      <button class="btn btn-outline" onclick="initFillBlank('${actId}')">↺ Reset</button>
      <button class="btn btn-outline" onclick="showFbHints('${actId}')">💡 Show Hints</button>
    </div>
    <div class="lab-feedback" id="fb-feedback-${actId}" style="display:none"></div>`;
}

function _formatBlankPrompt(prompt, actId, qIdx) {
  return prompt.replace('_____', `<input class="fb-input" type="text" id="fb-ans-${actId}-${qIdx}" placeholder="type answer…" autocomplete="off" spellcheck="false" onkeydown="if(event.key==='Enter')checkFillBlank('${actId}')">`);
}

function checkFillBlank(actId) {
  const act = _getActivity(actId);
  let correct = 0;
  act.questions.forEach((q, i) => {
    const input = document.getElementById(`fb-ans-${actId}-${i}`);
    const item = document.getElementById(`fb-item-${actId}-${i}`);
    if (!input) return;
    const val = input.value.trim().toLowerCase();
    const ans = q.answer.toLowerCase();
    input.classList.remove('right', 'wrong');
    item.classList.remove('fb-correct', 'fb-wrong');
    if (val === ans) {
      input.classList.add('right'); item.classList.add('fb-correct'); correct++;
    } else {
      input.classList.add('wrong'); item.classList.add('fb-wrong');
      const hint = document.getElementById(`fb-hint-${actId}-${i}`);
      if (hint) { hint.style.display = 'block'; hint.textContent = `✓ Answer: ${q.answer}`; }
    }
  });
  const fb = document.getElementById('fb-feedback-' + actId);
  fb.style.display = 'block';
  if (correct === act.questions.length) {
    fb.className = 'lab-feedback success';
    fb.textContent = `✅ All ${correct} correct! Excellent work!`;
  } else {
    fb.className = 'lab-feedback error';
    fb.textContent = `${correct}/${act.questions.length} correct. Incorrect answers shown above.`;
  }
}

function showFbHints(actId) {
  const act = _getActivity(actId);
  act.questions.forEach((q, i) => {
    const hint = document.getElementById(`fb-hint-${actId}-${i}`);
    if (hint && hint.style.display === 'none') {
      hint.style.display = 'block';
      hint.textContent = `💡 Hint: "${q.hints ? q.hints[0] : q.answer.substring(0, 2) + '...'}"`;
    }
  });
}

// ---- Helpers ----
function _slugify(str) { return str.toLowerCase().replace(/[^a-z0-9]/g, '-'); }

function _escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _getActivity(actId) {
  for (const ch in LABS) {
    const found = LABS[ch].activities.find(a => a.id === actId);
    if (found) return found;
  }
  return null;
}

// ---- Lab Section Renderer ----
function renderLabSection(ch) {
  const chData = LABS[ch];
  if (!chData) return;
  const container = document.getElementById('lab-section-' + ch);
  if (!container) return;

  chData.activities.forEach(act => {
    const card = document.getElementById('lab-card-' + act.id);
    if (!card) return;

    // ── Upgrade card to immersive workspace layout (runs once) ─────────────
    if (!card.dataset.wsInit) {
      card.dataset.wsInit = '1';
      _upgradeLabCard(act, card);
    }

    // ── Render exercise body ───────────────────────────────────────────────
    if (act.type === 'click-match')  initClickMatch(act.id);
    else if (act.type === 'click-order') initClickOrder(act.id);
    else if (act.type === 'fill-blank')  initFillBlank(act.id);
    else if (act.type === 'code-lab')    renderCodeLab(act.id);
  });
}

/**
 * Rebuild a lab card's inner HTML to use the immersive workspace layout:
 *   header bar (title + badges)
 *   zones row  (objectives | attempt history)
 *   body       (existing lab-body-* div)
 */
function _upgradeLabCard(act, card) {
  const isGraded   = act.graded === true;
  const typeLbl    = { 'click-match':'Click & Match','click-order':'Click & Order',
                       'fill-blank':'Fill in Blanks','code-lab':'Code Lab' }[act.type] || act.type;
  const typeCss    = { 'click-match':'badge-drag','click-order':'badge-drag',
                       'fill-blank':'badge-fill','code-lab':'badge-code' }[act.type] || 'badge-drag';
  const gradedCss  = isGraded ? 'graded' : 'practice';
  const gradedLbl  = isGraded ? '🏆 Graded' : '🟣 Practice';
  const gradedBadgeCss = isGraded ? 'badge-graded' : 'badge-practice';

  card.classList.add(gradedCss);

  // Objectives (optional field on activity)
  const objs = act.objectives || [];
  const objHtml = objs.length
    ? '<ul class="lab-objective-list">' +
        objs.map((o) => `<li>${_escapeHtml(o)}</li>`).join('') + '</ul>'
    : '<span style="font-size:12px;color:var(--text-muted)">Complete the exercise below.</span>';

  const instr = typeof act.instructions === 'string' ? act.instructions.trim() : '';
  const codeRunHint =
    act.type === 'code-lab'
      ? `<p class="lab-code-runtime-note">Use <strong>▶ Run</strong> to execute the active tab (in-browser Python, or Docker if your environment uses the lab orchestrator). Switch tabs to move between exercises. <strong>↺ Reset</strong> restores starter code. When a notebook is listed for this chapter, download it from the chapter header to do the same work in Jupyter.</p>`
      : '';

  // Attempt history placeholder (populated async by SbLabs if signed in)
  const histHtml = `<div class="lab-attempt-history" id="lab-history-${act.id}">
    <div class="attempt-row" style="font-style:italic">No attempts yet</div>
  </div>`;

  // Grab the existing lab-body div before overwriting innerHTML
  const bodyDiv = card.querySelector('#lab-body-' + act.id) || (() => {
    const d = document.createElement('div');
    d.id = 'lab-body-' + act.id;
    return d;
  })();
  bodyDiv.remove(); // detach before innerHTML wipe

  const instructionsBlock =
    instr || codeRunHint
      ? `<div class="lab-workspace-instructions">
          <div class="lab-zone-label">How to complete this lab</div>
          ${instr ? `<p class="lab-instructions">${_escapeHtml(instr)}</p>` : ''}
          ${codeRunHint}
        </div>`
      : '';

  card.innerHTML = `
    <div class="lab-workspace-header">
      <h3>${act.title || act.id}</h3>
      <div class="lab-workspace-badges">
        <span class="lab-type-badge ${typeCss}">${typeLbl}</span>
        <span class="lab-type-badge ${gradedBadgeCss}">${gradedLbl}</span>
      </div>
    </div>
    ${instructionsBlock}
    <div class="lab-zones">
      <div class="lab-zone">
        <div class="lab-zone-label">🎯 Objectives</div>
        ${objHtml}
      </div>
      <div class="lab-zone">
        <div class="lab-zone-label">📋 Attempt History</div>
        ${histHtml}
      </div>
    </div>
    <div class="lab-workspace-body" id="lab-workspace-body-${act.id}"></div>`;

  // Re-attach body div
  const ws = card.querySelector('#lab-workspace-body-' + act.id);
  if (ws) ws.appendChild(bodyDiv);

  // Async: populate attempt history from SbLabs if the user is signed in
  if (typeof SbLabs !== 'undefined') {
    _loadLabAttemptHistory(act.id);
  }
}

async function _loadLabAttemptHistory(actId) {
  try {
    const histEl = document.getElementById('lab-history-' + actId);
    if (!histEl) return;
    // SbLabs.getAttempts is a lightweight helper we add in db-client.js
    if (typeof SbLabs.getAttempts !== 'function') return;
    const attempts = await SbLabs.getAttempts(actId);
    if (!attempts || !attempts.length) return;
    histEl.innerHTML = attempts.slice(0, 4).map((a, i) => {
      const passed = a.passed ? '<span class="attempt-pass">✓ Pass</span>' : '<span class="attempt-fail">✗ Fail</span>';
      const score  = a.score != null ? ` ${Math.round(a.score)}%` : '';
      const when   = a.submitted_at ? new Date(a.submitted_at).toLocaleDateString() : '';
      return `<div class="attempt-row">#${i+1} ${passed}${score} <span style="margin-left:auto">${when}</span></div>`;
    }).join('');
  } catch {}
}

// ---- Download Notebook ----
function downloadNotebook(ch) {
  const nb = LABS[ch] && LABS[ch].notebook;
  if (!nb) { alert('No notebook available for this chapter yet.'); return; }
  const a = document.createElement('a');
  a.href = nb.filename;
  a.download = nb.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ============================================================
// ACTIVITY DEFINITIONS
// ============================================================
var LABS = {
  "ch1": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch1-lab-fhs",
        "title": "🎯 Where Does It Live?",
        "instructions": "Click a card, then click the directory it belongs in.",
        "categories": [
          "/etc",
          "/var",
          "/boot",
          "/proc"
        ],
        "items": [
          {
            "text": "sshd_config",
            "category": "/etc"
          },
          {
            "text": "The fstab file",
            "category": "/etc"
          },
          {
            "text": "System log files",
            "category": "/var"
          },
          {
            "text": "Package manager cache",
            "category": "/var"
          },
          {
            "text": "vmlinuz kernel image",
            "category": "/boot"
          },
          {
            "text": "grub.cfg menu",
            "category": "/boot"
          },
          {
            "text": "cpuinfo and meminfo",
            "category": "/proc"
          },
          {
            "text": "The running kernel's command line",
            "category": "/proc"
          }
        ]
      },
      {
        "type": "click-order",
        "id": "ch1-lab-boot",
        "title": "🧠 Order the Boot Process",
        "instructions": "Put the stages in the order they happen, from power-on to login.",
        "items": [
          "systemd (PID 1) starts",
          "Firmware (UEFI/BIOS) runs POST",
          "Kernel and initramfs load",
          "Login prompt appears",
          "GRUB2 bootloader runs",
          "Real root filesystem is mounted"
        ],
        "answer": [
          "Firmware (UEFI/BIOS) runs POST",
          "GRUB2 bootloader runs",
          "Kernel and initramfs load",
          "Real root filesystem is mounted",
          "systemd (PID 1) starts",
          "Login prompt appears"
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch1-lab-fill",
        "title": "✏️ Boot and Distribution Terms",
        "instructions": "Type the missing word. Answers are case-insensitive.",
        "questions": [
          {
            "prompt": "Debian and Ubuntu use the _____ package format.",
            "answer": "dpkg"
          },
          {
            "prompt": "The temporary root filesystem loaded with the kernel is the _____.",
            "answer": "initramfs"
          },
          {
            "prompt": "GRUB2 default settings are kept in /etc/default/_____.",
            "answer": "grub"
          },
          {
            "prompt": "Network booting uses DHCP and TFTP through _____.",
            "answer": "PXE"
          },
          {
            "prompt": "The 64-bit ARM architecture is called _____.",
            "answer": "AArch64"
          }
        ]
      }
    ]
  },
  "ch2": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch2-lab-tools",
        "title": "🎯 Match the Storage Tool to its Job",
        "instructions": "Click a command, then click what it does.",
        "categories": [
          "Partitioning",
          "LVM",
          "Filesystem",
          "RAID"
        ],
        "items": [
          {
            "text": "gdisk",
            "category": "Partitioning"
          },
          {
            "text": "parted",
            "category": "Partitioning"
          },
          {
            "text": "vgextend",
            "category": "LVM"
          },
          {
            "text": "lvcreate",
            "category": "LVM"
          },
          {
            "text": "xfs_growfs",
            "category": "Filesystem"
          },
          {
            "text": "resize2fs",
            "category": "Filesystem"
          },
          {
            "text": "mdadm",
            "category": "RAID"
          },
          {
            "text": "/proc/mdstat",
            "category": "RAID"
          }
        ]
      },
      {
        "type": "click-order",
        "id": "ch2-lab-lvm",
        "title": "🧠 Build a New LVM Volume",
        "instructions": "Order the steps to turn a new disk into a mounted logical volume.",
        "items": [
          "mount -a",
          "lvcreate -n applv -L 50G datavg",
          "pvcreate /dev/sdb",
          "Add the UUID entry to /etc/fstab",
          "mkfs.xfs /dev/datavg/applv",
          "vgcreate datavg /dev/sdb"
        ],
        "answer": [
          "pvcreate /dev/sdb",
          "vgcreate datavg /dev/sdb",
          "lvcreate -n applv -L 50G datavg",
          "mkfs.xfs /dev/datavg/applv",
          "Add the UUID entry to /etc/fstab",
          "mount -a"
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch2-lab-fill",
        "title": "✏️ Devices and Storage Commands",
        "instructions": "Type the command or word. Answers are case-insensitive.",
        "questions": [
          {
            "prompt": "Load a module together with its dependencies: _____",
            "answer": "modprobe"
          },
          {
            "prompt": "Show disks and partitions as a tree: _____",
            "answer": "lsblk"
          },
          {
            "prompt": "Show filesystem UUIDs and types: _____",
            "answer": "blkid"
          },
          {
            "prompt": "Grow a mounted XFS filesystem: _____",
            "answer": "xfs_growfs"
          },
          {
            "prompt": "Mount option that stops programs running from a filesystem: _____",
            "answer": "noexec"
          }
        ]
      }
    ]
  },
  "ch3": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch3-lab-tools",
        "title": "🎯 Pick the Right Network Tool",
        "instructions": "Click a task, then click the tool you would use.",
        "categories": [
          "dig",
          "ss",
          "mtr",
          "tcpdump",
          "ethtool"
        ],
        "items": [
          {
            "text": "Which DNS server answered, and with what TTL?",
            "category": "dig"
          },
          {
            "text": "Which process listens on port 8080?",
            "category": "ss"
          },
          {
            "text": "Packet loss at each hop over time",
            "category": "mtr"
          },
          {
            "text": "Capture DHCP packets on eth0",
            "category": "tcpdump"
          },
          {
            "text": "Did the link negotiate 1000 Mb/s full duplex?",
            "category": "ethtool"
          }
        ]
      },
      {
        "type": "click-order",
        "id": "ch3-lab-nmcli",
        "title": "🧠 Set a Static Address with nmcli",
        "instructions": "Order the steps.",
        "items": [
          "nmcli con up ens192",
          "nmcli con mod ens192 ipv4.method manual",
          "nmcli connection show",
          "ip a show ens192 to confirm",
          "nmcli con mod ens192 ipv4.addresses 10.0.0.20/24 ipv4.gateway 10.0.0.1"
        ],
        "answer": [
          "nmcli connection show",
          "nmcli con mod ens192 ipv4.addresses 10.0.0.20/24 ipv4.gateway 10.0.0.1",
          "nmcli con mod ens192 ipv4.method manual",
          "nmcli con up ens192",
          "ip a show ens192 to confirm"
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch3-lab-fill",
        "title": "✏️ Network Files and Commands",
        "instructions": "Type the missing file or command.",
        "questions": [
          {
            "prompt": "The file that sets the lookup order for hosts: /etc/_____",
            "answer": "nsswitch.conf"
          },
          {
            "prompt": "DNS servers are listed in /etc/_____",
            "answer": "resolv.conf"
          },
          {
            "prompt": "Apply Netplan config with automatic rollback: netplan _____",
            "answer": "try"
          },
          {
            "prompt": "Show the routing table: ip _____",
            "answer": "route"
          }
        ]
      }
    ]
  },
  "ch4": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch4-lab-redirect",
        "title": "🎯 Match the Redirection",
        "instructions": "Click an operator, then click what it does.",
        "categories": [
          "Overwrite stdout",
          "Append stdout",
          "Redirect stderr",
          "Feed next command"
        ],
        "items": [
          {
            "text": ">",
            "category": "Overwrite stdout"
          },
          {
            "text": "1>",
            "category": "Overwrite stdout"
          },
          {
            "text": ">>",
            "category": "Append stdout"
          },
          {
            "text": "2>",
            "category": "Redirect stderr"
          },
          {
            "text": "2>/dev/null",
            "category": "Redirect stderr"
          },
          {
            "text": "|",
            "category": "Feed next command"
          }
        ]
      },
      {
        "type": "click-match",
        "id": "ch4-lab-backup",
        "title": "🎯 Choose the Backup Tool",
        "instructions": "Click a task, then click the best tool.",
        "categories": [
          "tar",
          "rsync",
          "dd",
          "zgrep"
        ],
        "items": [
          {
            "text": "Bundle /etc into one compressed file",
            "category": "tar"
          },
          {
            "text": "Mirror a directory to another server, sending only changes",
            "category": "rsync"
          },
          {
            "text": "Make a bit-for-bit image of a whole disk",
            "category": "dd"
          },
          {
            "text": "Search a rotated .gz log without unpacking it",
            "category": "zgrep"
          }
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch4-lab-fill",
        "title": "✏️ Shell and Virtualization Commands",
        "instructions": "Type the missing command or option.",
        "questions": [
          {
            "prompt": "Reload .bashrc in the current shell: _____ ~/.bashrc",
            "answer": "source"
          },
          {
            "prompt": "Extract a gzip tar archive: tar -_____f backup.tar.gz",
            "answer": "xz"
          },
          {
            "prompt": "List all libvirt VMs, including stopped ones: virsh list --_____",
            "answer": "all"
          },
          {
            "prompt": "Convert a VM disk image format: qemu-img _____",
            "answer": "convert"
          }
        ]
      }
    ]
  },
  "ch5": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch5-lab-signals",
        "title": "🎯 Match the Signal",
        "instructions": "Click a description, then click the signal.",
        "categories": [
          "SIGHUP (1)",
          "SIGKILL (9)",
          "SIGTERM (15)",
          "SIGTSTP (Ctrl+Z)"
        ],
        "items": [
          {
            "text": "Ask a daemon to reload its configuration",
            "category": "SIGHUP (1)"
          },
          {
            "text": "Cannot be caught or ignored",
            "category": "SIGKILL (9)"
          },
          {
            "text": "Default signal sent by kill",
            "category": "SIGTERM (15)"
          },
          {
            "text": "Lets a process clean up before exiting",
            "category": "SIGTERM (15)"
          },
          {
            "text": "Suspends the foreground job",
            "category": "SIGTSTP (Ctrl+Z)"
          }
        ]
      },
      {
        "type": "click-order",
        "id": "ch5-lab-nice",
        "title": "🧠 Order by Scheduling Priority",
        "instructions": "Order the nice values from highest CPU priority to lowest.",
        "items": [
          "19",
          "0",
          "-20",
          "10",
          "-5"
        ],
        "answer": [
          "-20",
          "-5",
          "0",
          "10",
          "19"
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch5-lab-fill",
        "title": "✏️ Accounts and Processes",
        "instructions": "Type the missing command or file.",
        "questions": [
          {
            "prompt": "Template files for new home directories are in /etc/_____",
            "answer": "skel"
          },
          {
            "prompt": "Password hashes are stored in /etc/_____",
            "answer": "shadow"
          },
          {
            "prompt": "Set password ageing and account expiry: _____",
            "answer": "chage"
          },
          {
            "prompt": "Change the priority of a running process: _____",
            "answer": "renice"
          },
          {
            "prompt": "Create a symbolic link: ln -_____ target link",
            "answer": "s"
          }
        ]
      }
    ]
  },
  "ch6": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch6-lab-pkg",
        "title": "🎯 RPM or Debian Command?",
        "instructions": "Click a task, then click the command that does it.",
        "categories": [
          "rpm -qf",
          "dpkg -S",
          "dnf provides",
          "apt update"
        ],
        "items": [
          {
            "text": "Which installed package owns /usr/bin/ssh? (RHEL)",
            "category": "rpm -qf"
          },
          {
            "text": "Which installed package owns /usr/bin/ssh? (Ubuntu)",
            "category": "dpkg -S"
          },
          {
            "text": "Which repo package would provide a missing file? (RHEL)",
            "category": "dnf provides"
          },
          {
            "text": "Refresh the package index (Ubuntu)",
            "category": "apt update"
          }
        ]
      },
      {
        "type": "click-match",
        "id": "ch6-lab-systemctl",
        "title": "🎯 systemctl Verbs",
        "instructions": "Click a goal, then click the verb.",
        "categories": [
          "enable --now",
          "mask",
          "reload",
          "daemon-reload"
        ],
        "items": [
          {
            "text": "Start now and at every boot",
            "category": "enable --now"
          },
          {
            "text": "Make a unit impossible to start",
            "category": "mask"
          },
          {
            "text": "Re-read the service's own config without a restart",
            "category": "reload"
          },
          {
            "text": "Pick up an edited unit file",
            "category": "daemon-reload"
          }
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch6-lab-fill",
        "title": "✏️ Containers and systemd",
        "instructions": "Type the missing word.",
        "questions": [
          {
            "prompt": "Dockerfile instruction that sets the base image: _____",
            "answer": "FROM"
          },
          {
            "prompt": "Run a command inside a running container: podman _____ -it web sh",
            "answer": "exec"
          },
          {
            "prompt": "Remove all stopped containers: podman container _____",
            "answer": "prune"
          },
          {
            "prompt": "List systemd timers and their next run: systemctl list-_____",
            "answer": "timers"
          },
          {
            "prompt": "Find the slowest units at boot: systemd-analyze _____",
            "answer": "blame"
          }
        ]
      }
    ]
  },
  "ch7": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch7-lab-aaa",
        "title": "🎯 Authentication, Authorization or Accounting?",
        "instructions": "Click a technology, then click the function it mainly provides.",
        "categories": [
          "Authentication",
          "Authorization",
          "Accounting"
        ],
        "items": [
          {
            "text": "Kerberos ticket",
            "category": "Authentication"
          },
          {
            "text": "PAM auth stack with OTP",
            "category": "Authentication"
          },
          {
            "text": "polkit rules",
            "category": "Authorization"
          },
          {
            "text": "sudoers entries",
            "category": "Authorization"
          },
          {
            "text": "auditd records",
            "category": "Accounting"
          },
          {
            "text": "Central rsyslog server",
            "category": "Accounting"
          }
        ]
      },
      {
        "type": "click-order",
        "id": "ch7-lab-firewalld",
        "title": "🧠 Open HTTPS Permanently with firewalld",
        "instructions": "Order the steps.",
        "items": [
          "firewall-cmd --reload",
          "firewall-cmd --get-active-zones",
          "firewall-cmd --list-services to verify",
          "firewall-cmd --permanent --zone=public --add-service=https"
        ],
        "answer": [
          "firewall-cmd --get-active-zones",
          "firewall-cmd --permanent --zone=public --add-service=https",
          "firewall-cmd --reload",
          "firewall-cmd --list-services to verify"
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch7-lab-fill",
        "title": "✏️ Logging and Firewall Terms",
        "instructions": "Type the missing word.",
        "questions": [
          {
            "prompt": "Directory holding per-service PAM files: /etc/_____",
            "answer": "pam.d"
          },
          {
            "prompt": "Join a host to an AD domain: _____ join ad.example.com",
            "answer": "realm"
          },
          {
            "prompt": "Show journal messages for one unit: journalctl -_____ sshd",
            "answer": "u"
          },
          {
            "prompt": "Tool that rotates and compresses old logs: _____",
            "answer": "logrotate"
          },
          {
            "prompt": "Rewriting the destination address for port forwarding is _____",
            "answer": "DNAT"
          }
        ]
      }
    ]
  },
  "ch8": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch8-lab-bits",
        "title": "🎯 Match the Permission Feature",
        "instructions": "Click a requirement, then click the feature that meets it.",
        "categories": [
          "SUID",
          "SGID",
          "Sticky bit",
          "ACL",
          "Immutable attribute"
        ],
        "items": [
          {
            "text": "Program must run with its owner's rights",
            "category": "SUID"
          },
          {
            "text": "New files in a folder inherit the folder's group",
            "category": "SGID"
          },
          {
            "text": "Only the owner may delete files in a shared folder",
            "category": "Sticky bit"
          },
          {
            "text": "Give one extra user read access without changing the group",
            "category": "ACL"
          },
          {
            "text": "Not even root may modify the file until the flag is removed",
            "category": "Immutable attribute"
          }
        ]
      },
      {
        "type": "click-order",
        "id": "ch8-lab-selinux",
        "title": "🧠 Fix an SELinux Label Permanently",
        "instructions": "Order the steps to troubleshoot and fix a wrong file context.",
        "items": [
          "restorecon -Rv /srv/web",
          "Check the AVC denial with ausearch -m avc or sealert",
          "Confirm the page loads and no new AVC appears",
          "ls -Z /srv/web to compare the context",
          "semanage fcontext -a -t httpd_sys_content_t \"/srv/web(/.*)?\""
        ],
        "answer": [
          "Check the AVC denial with ausearch -m avc or sealert",
          "ls -Z /srv/web to compare the context",
          "semanage fcontext -a -t httpd_sys_content_t \"/srv/web(/.*)?\"",
          "restorecon -Rv /srv/web",
          "Confirm the page loads and no new AVC appears"
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch8-lab-fill",
        "title": "✏️ Hardening and Crypto Commands",
        "instructions": "Type the missing command or word.",
        "questions": [
          {
            "prompt": "Safely edit the sudoers file: _____",
            "answer": "visudo"
          },
          {
            "prompt": "Make an SELinux boolean persistent: setsebool -_____",
            "answer": "P"
          },
          {
            "prompt": "Encrypt a block device: cryptsetup _____ /dev/sdb",
            "answer": "luksFormat"
          },
          {
            "prompt": "File integrity checker that keeps a hash database: _____",
            "answer": "AIDE"
          },
          {
            "prompt": "Banner shown to remote users before login: /etc/_____",
            "answer": "issue.net"
          }
        ]
      }
    ]
  },
  "ch9": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch9-lab-tools",
        "title": "🎯 Match the Automation Tool",
        "instructions": "Click a description, then click the tool.",
        "categories": [
          "Ansible",
          "Puppet",
          "OpenTofu",
          "cloud-init",
          "Kickstart"
        ],
        "items": [
          {
            "text": "Agentless, YAML playbooks pushed over SSH",
            "category": "Ansible"
          },
          {
            "text": "Agents pull catalogs from a server using certificates",
            "category": "Puppet"
          },
          {
            "text": "Providers, resources and a state file",
            "category": "OpenTofu"
          },
          {
            "text": "Configures a cloud image at first boot from user data",
            "category": "cloud-init"
          },
          {
            "text": "Answer file for unattended RHEL installs",
            "category": "Kickstart"
          }
        ]
      },
      {
        "type": "click-match",
        "id": "ch9-lab-tests",
        "title": "🎯 Bash Test Operators",
        "instructions": "Click an operator, then click what it tests.",
        "categories": [
          "File exists",
          "Is a directory",
          "String is empty",
          "Numbers equal"
        ],
        "items": [
          {
            "text": "-f",
            "category": "File exists"
          },
          {
            "text": "-d",
            "category": "Is a directory"
          },
          {
            "text": "-z",
            "category": "String is empty"
          },
          {
            "text": "-eq",
            "category": "Numbers equal"
          }
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch9-lab-fill",
        "title": "✏️ Scripting and Orchestration",
        "instructions": "Type the missing symbol or word.",
        "questions": [
          {
            "prompt": "Exit code of the last command: $_____",
            "answer": "?"
          },
          {
            "prompt": "Number of arguments passed to a script: $_____",
            "answer": "#"
          },
          {
            "prompt": "Keep a variable inside a function: _____ var=1",
            "answer": "local"
          },
          {
            "prompt": "Kubernetes object that keeps N replicas of a Pod running: _____",
            "answer": "Deployment"
          },
          {
            "prompt": "Preview infrastructure changes: tofu _____",
            "answer": "plan"
          }
        ]
      }
    ]
  },
  "ch10": {
    "notebook": null,
    "activities": [
      {
        "type": "click-order",
        "id": "ch10-lab-git",
        "title": "🧠 Order a Feature-Branch Workflow",
        "instructions": "Order the Git steps to publish a change from a new branch.",
        "items": [
          "git push origin fix-ntp",
          "git add chrony.yml",
          "git checkout -b fix-ntp",
          "git clone https://git.example.com/infra.git",
          "git commit -m \"Fix NTP servers\""
        ],
        "answer": [
          "git clone https://git.example.com/infra.git",
          "git checkout -b fix-ntp",
          "git add chrony.yml",
          "git commit -m \"Fix NTP servers\"",
          "git push origin fix-ntp"
        ]
      },
      {
        "type": "click-match",
        "id": "ch10-lab-python",
        "title": "🎯 Python Data Types",
        "instructions": "Click a value, then click its type.",
        "categories": [
          "str",
          "int",
          "list",
          "dict",
          "bool"
        ],
        "items": [
          {
            "text": "\"web01\"",
            "category": "str"
          },
          {
            "text": "443",
            "category": "int"
          },
          {
            "text": "[\"web1\", \"web2\"]",
            "category": "list"
          },
          {
            "text": "{\"ssh\": 22}",
            "category": "dict"
          },
          {
            "text": "True",
            "category": "bool"
          }
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch10-lab-fill",
        "title": "✏️ Python, Git and AI",
        "instructions": "Type the missing word.",
        "questions": [
          {
            "prompt": "Create a virtual environment: python3 -m _____ .venv",
            "answer": "venv"
          },
          {
            "prompt": "Python's style guide: PEP _____",
            "answer": "8"
          },
          {
            "prompt": "Download remote commits without merging: git _____",
            "answer": "fetch"
          },
          {
            "prompt": "Park uncommitted changes: git _____",
            "answer": "stash"
          },
          {
            "prompt": "File listing patterns Git should not track: _____",
            "answer": ".gitignore"
          }
        ]
      }
    ]
  },
  "ch11": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch11-lab-sl",
        "title": "🎯 SLA, SLO or SLI?",
        "instructions": "Click a statement, then click the term it describes.",
        "categories": [
          "SLA",
          "SLO",
          "SLI"
        ],
        "items": [
          {
            "text": "Contract promising 99.9% uptime with service credits",
            "category": "SLA"
          },
          {
            "text": "Internal target of 99.95% to stay safely inside the contract",
            "category": "SLO"
          },
          {
            "text": "Measured: 99.97% of requests succeeded this month",
            "category": "SLI"
          },
          {
            "text": "Measured 95th-percentile response time of 180 ms",
            "category": "SLI"
          }
        ]
      },
      {
        "type": "click-match",
        "id": "ch11-lab-symptom",
        "title": "🎯 Match the Symptom to the First Check",
        "instructions": "Click a symptom, then click the first command you would run.",
        "categories": [
          "df -i",
          "lsof +L1",
          "journalctl -u",
          "echo $PATH"
        ],
        "items": [
          {
            "text": "\"No space left on device\" while df -h shows free space",
            "category": "df -i"
          },
          {
            "text": "Deleted a 20 GB log but df still shows the disk full",
            "category": "lsof +L1"
          },
          {
            "text": "A service shows \"failed\" in systemctl",
            "category": "journalctl -u"
          },
          {
            "text": "\"command not found\" for a tool you know is installed",
            "category": "echo $PATH"
          }
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch11-lab-fill",
        "title": "✏️ Troubleshooting Commands",
        "instructions": "Type the missing word.",
        "questions": [
          {
            "prompt": "Repair an unmounted XFS filesystem: _____",
            "answer": "xfs_repair"
          },
          {
            "prompt": "List failed systemd units: systemctl --_____",
            "answer": "failed"
          },
          {
            "prompt": "SNMP messages sent by a device when an event occurs: _____",
            "answer": "traps"
          },
          {
            "prompt": "Show a quota report for all users: _____ -a",
            "answer": "repquota"
          }
        ]
      }
    ]
  },
  "ch12": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch12-lab-metric",
        "title": "🎯 Read the Performance Metric",
        "instructions": "Click a symptom, then click the resource that is the bottleneck.",
        "categories": [
          "CPU",
          "Memory",
          "Disk",
          "Network"
        ],
        "items": [
          {
            "text": "Load average 12 on a 4-vCPU VM, %us 95",
            "category": "CPU"
          },
          {
            "text": "vmstat shows si/so in the hundreds every second",
            "category": "Memory"
          },
          {
            "text": "top shows 40% wa; iostat await 120 ms",
            "category": "Disk"
          },
          {
            "text": "ip -s link shows rising RX drops",
            "category": "Network"
          },
          {
            "text": "OOM killer entries in dmesg",
            "category": "Memory"
          },
          {
            "text": "mtr shows 300 ms jitter at the first hop",
            "category": "Network"
          }
        ]
      },
      {
        "type": "click-order",
        "id": "ch12-lab-net",
        "title": "🧠 Troubleshoot \"Server Unreachable\" Bottom-Up",
        "instructions": "Order the checks from the lowest layer to the highest.",
        "items": [
          "Test the port with nc -zv and check the firewall",
          "Check the link with ip link / ethtool",
          "Check the address and mask with ip addr",
          "Ping the default gateway",
          "Resolve the name with dig"
        ],
        "answer": [
          "Check the link with ip link / ethtool",
          "Check the address and mask with ip addr",
          "Ping the default gateway",
          "Resolve the name with dig",
          "Test the port with nc -zv and check the firewall"
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch12-lab-fill",
        "title": "✏️ Troubleshooting Tools",
        "instructions": "Type the missing command.",
        "questions": [
          {
            "prompt": "Show every directory's permissions along a path: _____ -l /srv/web/index.html",
            "answer": "namei"
          },
          {
            "prompt": "Find recent SELinux denials: ausearch -m _____",
            "answer": "avc"
          },
          {
            "prompt": "Per-device disk latency and utilisation: _____ -x",
            "answer": "iostat"
          },
          {
            "prompt": "Show the route used for a destination: ip route _____ 8.8.8.8",
            "answer": "get"
          }
        ]
      }
    ]
  }
};
