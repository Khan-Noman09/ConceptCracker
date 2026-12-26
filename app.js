/* ==========================================================================
   1. STATE, CONSTANTS & PERSISTENCE (Future: js/state.js)
   ========================================================================== */

const STORAGE_KEYS = {
  theme: 'conceptcracker_theme_v1',
  vault: 'conceptcracker_vault_v1',
  byok: 'conceptcracker_byok_v1',
};

const DEPTH_META = {
  intuitive: {
    label: 'Intuitive Mode',
    hint: 'Analogy-first plain English for building a clear mental model from scratch.',
  },
  exam: {
    label: 'Exam-Ready Mode',
    hint: 'Structured definitions, crisp execution steps, and common viva or test traps.',
  },
  systems: {
    label: 'Deep Systems Mode',
    hint: 'Memory layout, hardware or runtime behavior, boundary conditions, and trade-offs.',
  },
};

const SAMPLES = {
  'c-pointers': `void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main() {
    int x = 10, y = 20;
    swap(&x, &y);
    return 0;
}`,
  'java-recursion': `public static int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}`,
  'full-adder': `Full Adder Boolean Equations:
Sum   = A XOR B XOR Cin
Carry = (A AND B) OR (Cin AND (A XOR B))

Explain how two half adders and one OR gate combine to handle carry-in from the previous bit position.`,
};
const DEMO_RESULTS = {
  'c-pointers': {
    id: 'demo_c_pointers',
    depth: 'intuitive',
    title: 'Pointer Swap in C',
    category: 'C / C++ · Code (Demo)',
    intuition: {
      summary: 'Passing `&x` and `&y` gives `swap` the memory addresses of the caller variables so dereferencing `*a` and `*b` mutates the original values in place.',
      mentalModel: 'Addresses are like locker numbers on a sticky note; swapping items inside the lockers changes what the owner sees.',
      annotatedCode: {
        language: 'C · Key Mechanism',
        snippet: 'int temp = *a;\n*a = *b;\n*b = temp;',
      },
    },
    trace: [
      { title: 'Pass addresses', code: 'swap(&x, &y)', note: 'Copies address values rather than integers.' },
      { title: 'Save first value', code: 'int temp = *a;', note: 'Preserves the initial value before overwrite.' },
      { title: 'Swap in place', code: '*a = *b; *b = temp;', note: 'Updates both caller variables.' },
    ],
    complexity: { time: 'O(1)', space: 'O(1)', paradigm: 'Call by Reference (Simulated)' },
    traps: [
      { badge: 'Exam Trap', title: 'NULL dereference', explanation: 'Passing NULL crashes on `*a`.', fix: 'Guard with `if (!a || !b) return;`.' },
      { badge: 'Common Mistake', title: 'Swapping pointers locally', explanation: 'Swapping `a` and `b` without `*` leaves `x` and `y` unchanged.', fix: 'Dereference with `*`.' },
    ],
    recall: [
      { question: 'What happens on `swap(&x, &x)`?', answer: 'With a temp variable, `x` stays unchanged.' },
      { question: 'Why is `void swap(int a, int b)` insufficient?', answer: 'C passes arguments by value, so only copies change.' },
    ],
  },
  'java-recursion': {
    id: 'demo_java_recursion',
    depth: 'intuitive',
    title: 'Naive Fibonacci Recursion',
    category: 'Java · Code (Demo)',
    intuition: {
      summary: 'Each call branches into two smaller subproblems until hitting the base case `n <= 1`, recomputing overlapping states repeatedly.',
      mentalModel: 'Asking two friends to solve overlapping halves of a puzzle without sharing notes multiplies the same work.',
      annotatedCode: {
        language: 'Java · Recurrence',
        snippet: 'if (n <= 1) return n;\nreturn fib(n - 1) + fib(n - 2);',
      },
    },
    trace: [
      { title: 'Base case check', code: 'n <= 1', note: 'Stops recursion and returns 0 or 1.' },
      { title: 'Branch calls', code: 'fib(n-1) + fib(n-2)', note: 'Pushes two child frames onto the call stack.' },
      { title: 'Unwind & sum', code: 'return sum', note: 'Adds returned values back up the tree.' },
    ],
    complexity: { time: 'O(2^n)', space: 'O(n)', paradigm: 'Tree Recursion' },
    traps: [
      { badge: 'Exam Trap', title: 'Exponential blowup', explanation: 'Duplicate subtrees grow rapidly for `n > 35`.', fix: 'Use memoization or bottom-up DP.' },
      { badge: 'Edge Case', title: 'Negative input', explanation: 'Negative `n` skips `n <= 1` and risks stack overflow.', fix: 'Validate `n >= 0`.' },
    ],
    recall: [
      { question: 'What bounds recursion stack depth?', answer: 'The longest root-to-leaf path, O(n).' },
      { question: 'How do you eliminate repeated work?', answer: 'Cache computed `fib(k)` values.' },
    ],
  },
  'full-adder': {
    id: 'demo_full_adder',
    depth: 'intuitive',
    title: 'Full Adder Logic',
    category: 'Digital Logic (Demo)',
    intuition: {
      summary: 'Combines three single-bit inputs (`A`, `B`, `Cin`) into a `Sum` bit and a `Carry` output for multi-bit ripple addition.',
      mentalModel: 'Like adding one column on paper while carrying overflow to the next column left.',
      annotatedCode: {
        language: 'Boolean Logic',
        snippet: 'Sum = A ^ B ^ Cin\nCarry = (A & B) | (Cin & (A ^ B))',
      },
    },
    trace: [
      { title: 'First XOR/AND', code: 's1 = A ^ B', note: 'Computes partial sum and half-carry.' },
      { title: 'Fold carry-in', code: 'Sum = s1 ^ Cin', note: 'Produces final bit sum.' },
      { title: 'Combine carries', code: 'Cout = c2 | c1', note: 'Asserts carry-out if either stage overflows.' },
    ],
    complexity: { time: 'O(1)', space: 'O(1)', paradigm: 'Combinational Logic' },
    traps: [
      { badge: 'Exam Trap', title: 'Dropping Cin in Carry', explanation: 'Using only `A & B` misses carry propagation.', fix: 'Include `Cin & (A ^ B)`.' },
      { badge: 'Systems Note', title: 'Ripple delay', explanation: 'Chaining `n` adders scales carry delay with `n`.', fix: 'Consider carry-lookahead for wide buses.' },
    ],
    recall: [
      { question: 'How many half adders form a full adder?', answer: 'Two half adders plus one OR gate.' },
      { question: 'What is `Sum` when all three inputs are 1?', answer: '1 (odd parity), with `Cout = 1`.' },
    ],
  },
};

const state = {
  theme: 'light',
  depth: 'intuitive',
  activeTab: 'intuition',
  isLoading: false,
  currentInput: '',
  currentResult: null,
  vault: [],
  toastTimer: null,
};

// Cached DOM References
const dom = {
  html: document.documentElement,
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  themeLabel: document.getElementById('theme-label'),

  byokToggleBtn: document.getElementById('byok-toggle-btn'),
  byokStatusLabel: document.getElementById('byok-status-label'),
  byokCloseBtn: document.getElementById('byok-close-btn'),
  byokDrawer: document.getElementById('byok-drawer'),
  byokBackdrop: document.getElementById('byok-backdrop'),
  byokForm: document.getElementById('byok-form'),
  byokProvider: document.getElementById('byok-provider'),
  byokKeyInput: document.getElementById('byok-key-input'),
  byokModelInput: document.getElementById('byok-model-input'),
  byokClearBtn: document.getElementById('byok-clear-btn'),

  vaultToggleBtn: document.getElementById('vault-toggle-btn'),
  vaultCloseBtn: document.getElementById('vault-close-btn'),
  vaultDrawer: document.getElementById('vault-drawer'),
  vaultBackdrop: document.getElementById('vault-backdrop'),
  vaultList: document.getElementById('vault-list'),
  vaultCount: document.getElementById('vault-count'),

  inputTag: document.getElementById('input-tag'),
  conceptInput: document.getElementById('concept-input'),
  charCount: document.getElementById('char-count'),
  clearInputBtn: document.getElementById('clear-input-btn'),
  sampleChips: document.querySelectorAll('.sample-chip'),

  depthOptions: document.querySelectorAll('.depth-option'),
  depthHint: document.getElementById('depth-hint'),

  errorBanner: document.getElementById('error-banner'),
  errorMessage: document.getElementById('error-message'),
  deconstructBtn: document.getElementById('deconstruct-btn'),
  deconstructLabel: document.querySelector('#deconstruct-btn .btn-primary-label'),

  conceptCategory: document.getElementById('concept-category'),
  conceptDepthBadge: document.getElementById('concept-depth-badge'),
  conceptTitle: document.getElementById('concept-title'),

  btnCopyMd: document.getElementById('btn-copy-md'),
  btnSaveVault: document.getElementById('btn-save-vault'),
  btnPrint: document.getElementById('btn-print'),

  tabButtons: document.querySelectorAll('.tab-btn'),
  tabPanels: document.querySelectorAll('.tab-panel'),

  emptyState: document.getElementById('empty-state'),
  loadingState: document.getElementById('loading-state'),
  outputPanels: document.getElementById('output-panels'),

  renderIntuition: document.getElementById('render-intuition'),
  renderTrace: document.getElementById('render-trace'),
  renderComplexity: document.getElementById('render-complexity'),
  renderTraps: document.getElementById('render-traps'),
  renderRecall: document.getElementById('render-recall'),

  toast: document.getElementById('toast'),
};

function loadVaultFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.vault);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveVaultToStorage() {
  try {
    localStorage.setItem(STORAGE_KEYS.vault, JSON.stringify(state.vault));
  } catch {
    showToast('Local storage is full — remove an older saved item first.');
  }
}

function loadByokConfig() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.byok);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object') {
      return { provider: 'gemini', apiKey: '', model: '' };
    }
    return {
      provider: parsed.provider === 'nebius' ? 'nebius' : 'gemini',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
      model: typeof parsed.model === 'string' ? parsed.model.trim() : '',
    };
  } catch {
    return { provider: 'gemini', apiKey: '', model: '' };
  }
}

function saveByokConfig(config) {
  try {
    sessionStorage.setItem(STORAGE_KEYS.byok, JSON.stringify(config));
  } catch {
    showToast('Unable to save API key in this browser session.');
  }
}

function clearByokConfig() {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.byok);
  } catch {
    // Ignore storage access errors
  }
}

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors in private browsing
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function detectInputTag(text) {
  const value = text.trim();
  if (!value) return 'Auto-Detect';

  if (/\b(#include|printf|scanf|malloc|struct\b|int\s*\*\s*\w+|void\s+\w+\s*\()/i.test(value)) {
    return 'C / C++ · Code';
  }
  if (/\b(public\s+static|System\.out|ArrayList|HashMap|implements|extends)\b/.test(value)) {
    return 'Java · Code';
  }
  if (/\b(def\s+\w+|import\s+\w+|elif\b|lambda\b|__\w+__)\b/.test(value)) {
    return 'Python · Code';
  }
  if (/\b(const\s+\w+|async\s+function|=>|document\.|fetch\()\b/.test(value)) {
    return 'JavaScript · Code';
  }
  if (/\b(XOR|NAND|NOR|flip-flop|truth table|full adder|half adder|boolean|k-map|mux)\b/i.test(value)) {
    return 'Digital Logic';
  }
  if (/\b(SELECT\b.+\bFROM\b|JOIN\b|GROUP BY\b|PRIMARY KEY)\b/i.test(value)) {
    return 'SQL · Databases';
  }
  if (/\b(O\(|big-o|recurrence|theorem|integral|derivative|matrix|eigen|probability)\b/i.test(value)) {
    return 'CS Theory / Math';
  }
  if (/\b(Exception|Traceback|Segmentation fault|NullPointer|SyntaxError|TypeError)\b/i.test(value)) {
    return 'Error / Stack Trace';
  }
  return 'Engineering Notes';
}


/* ==========================================================================
   2. API LAYER & SCHEMA NORMALIZATION (Future: js/api.js)
   ========================================================================== */

async function handleDeconstruct() {
  if (state.isLoading) return;

  const input = dom.conceptInput.value.trim();
  if (input.length < 4) {
    showError('Please paste a code snippet, formula, or engineering concept first.');
    dom.conceptInput.focus();
    return;
  }

  if (input.length > 8000) {
    showError('Input is longer than 8,000 characters. Trim it to the core snippet or section.');
    return;
  }

  clearError();

  // Serve offline demo sheets for the 3 built-in presets when no API key is set
  const matchedSampleKey = Object.keys(SAMPLES).find(
    (key) => SAMPLES[key].trim() === input
  );
  const byok = loadByokConfig();

  if (!byok.apiKey && matchedSampleKey && DEMO_RESULTS[matchedSampleKey]) {
    renderResult(
      normalizeResult(
        { ...DEMO_RESULTS[matchedSampleKey], depth: state.depth },
        state.depth
      )
    );
    showToast('Showing offline sample sheet. Add an API key for custom prompts.');
    return;
  }

  setWorkspaceView('loading');

  try {
    const detectedTag = detectInputTag(input);
    const result = await requestDeconstruction(input, state.depth, detectedTag);
    renderResult(result);
  } catch (err) {
    setWorkspaceView(state.currentResult ? 'output' : 'empty');
    showError(
      err.message || 'Unable to deconstruct this concept right now. Please try again.'
    );
  }
}
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        payload?.error || `Request failed with status ${response.status}. Please try again.`
      );
    }

    if (!payload || typeof payload !== 'object') {
      throw new Error('Server returned an empty or invalid JSON response.');
    }

    return normalizeResult(payload, depth);
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('The analysis timed out after 45 seconds. Try a shorter snippet or retry.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeResult(raw, depth) {
  const intuition = raw?.intuition || {};
  const annotated = intuition?.annotatedCode || {};
  const complexity = raw?.complexity || {};

  return {
    id: raw?.id || `cc_${Date.now()}`,
    savedAt: raw?.savedAt || new Date().toISOString(),
    depth: raw?.depth || depth,
    title: String(raw?.title || 'Concept Deconstruction').trim(),
    category: String(raw?.category || 'Engineering Concept').trim(),
    intuition: {
      summary: String(
        intuition.summary || 'No summary was returned for this input.'
      ).trim(),
      mentalModel: String(
        intuition.mentalModel || ''
      ).trim(),
      annotatedCode: {
        language: String(annotated.language || 'Annotated Key Idea').trim(),
        snippet: String(annotated.snippet || '').trim(),
      },
    },
    trace: Array.isArray(raw?.trace)
      ? raw.trace.map((step, i) => ({
          title: String(step?.title || `Step ${i + 1}`).trim(),
          code: String(step?.code || '').trim(),
          note: String(step?.note || '').trim(),
        }))
      : [],
    complexity: {
      time: String(complexity.time || 'N/A').trim(),
      space: String(complexity.space || 'N/A').trim(),
      paradigm: String(complexity.paradigm || 'Concept Analysis').trim(),
    },
    traps: Array.isArray(raw?.traps)
      ? raw.traps.map((trap) => ({
          badge: String(trap?.badge || 'Exam Trap').trim(),
          title: String(trap?.title || 'Watch Out').trim(),
          explanation: String(trap?.explanation || '').trim(),
          fix: String(trap?.fix || '').trim(),
        }))
      : [],
    recall: Array.isArray(raw?.recall)
      ? raw.recall.map((item) => ({
          question: String(item?.question || '').trim(),
          answer: String(item?.answer || '').trim(),
        }))
      : [],
  };
}


/* ==========================================================================
   3. SAFE DOM RENDERING & MARKDOWN EXPORT (Future: js/render.js)
   ========================================================================== */

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Safely escape text first, then upgrade inline `backticks` into <code> elements
function formatInlineCode(text) {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function padTwo(num) {
  return String(num).padStart(2, '0');
}

function applyTheme(theme) {
  state.theme = theme;
  dom.html.setAttribute('data-theme', theme);
  dom.themeLabel.textContent = theme === 'dark' ? 'Warm Paper' : 'Midnight';
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // Ignore storage restrictions
  }
}

function showError(message) {
  dom.errorMessage.textContent = message;
  dom.errorBanner.hidden = false;
}

function clearError() {
  dom.errorBanner.hidden = true;
}

function showToast(message) {
  clearTimeout(state.toastTimer);
  dom.toast.textContent = message;
  dom.toast.hidden = false;
  state.toastTimer = setTimeout(() => {
    dom.toast.hidden = true;
  }, 2600);
}

function setWorkspaceView(mode) {
  dom.emptyState.hidden = mode !== 'empty';
  dom.loadingState.hidden = mode !== 'loading';
  dom.outputPanels.hidden = mode !== 'output';

  const hasOutput = mode === 'output' && Boolean(state.currentResult);
  dom.btnCopyMd.disabled = !hasOutput;
  dom.btnSaveVault.disabled = !hasOutput;
  dom.btnPrint.disabled = !hasOutput;

  state.isLoading = mode === 'loading';
  dom.deconstructBtn.disabled = state.isLoading;
  dom.deconstructLabel.textContent = state.isLoading
    ? 'Deconstructing…'
    : 'Deconstruct Concept';
}

function setActiveTab(tabKey) {
  state.activeTab = tabKey;

  dom.tabButtons.forEach((btn) => {
    const isMatch = btn.dataset.tab === tabKey;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-selected', String(isMatch));
  });

  dom.tabPanels.forEach((panel) => {
    const isMatch = panel.id === `panel-${tabKey}`;
    panel.classList.toggle('is-active', isMatch);
    panel.hidden = !isMatch;
  });
}

function setDepth(depthKey) {
  if (!DEPTH_META[depthKey]) return;
  state.depth = depthKey;

  dom.depthOptions.forEach((btn) => {
    const isMatch = btn.dataset.depth === depthKey;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-checked', String(isMatch));
  });

  dom.depthHint.textContent = DEPTH_META[depthKey].hint;
}

function renderResult(data) {
  state.currentResult = data;

  // Header metadata
  dom.conceptTitle.textContent = data.title;
  dom.conceptCategory.textContent = data.category;
  dom.conceptDepthBadge.textContent =
    DEPTH_META[data.depth]?.label || 'Structured Mode';
  dom.conceptDepthBadge.hidden = false;

  // Tab 01: Core Intuition
  const intuitionParts = [
    `<p class="intuition-lead">${formatInlineCode(data.intuition.summary)}</p>`,
  ];

  if (data.intuition.mentalModel) {
    intuitionParts.push(`
      <div class="mental-model-card">
        <span class="callout-label">Mental Model</span>
        <p>${formatInlineCode(data.intuition.mentalModel)}</p>
      </div>
    `);
  }

  if (data.intuition.annotatedCode.snippet) {
    intuitionParts.push(`
      <div class="code-block">
        <div class="code-block-header">
          <span class="code-lang">${escapeHtml(data.intuition.annotatedCode.language)}</span>
          <button type="button" class="code-copy-btn">Copy</button>
        </div>
        <pre><code>${escapeHtml(data.intuition.annotatedCode.snippet)}</code></pre>
      </div>
    `);
  }
  dom.renderIntuition.innerHTML = intuitionParts.join('');

  // Tab 02: Step-by-Step Trace
  if (data.trace.length > 0) {
    dom.renderTrace.innerHTML = data.trace
      .map(
        (step, idx) => `
        <li class="trace-step">
          <span class="trace-step-num">${padTwo(idx + 1)}</span>
          <div class="trace-step-body">
            <h4 class="trace-step-title">${escapeHtml(step.title)}</h4>
            ${
              step.code
                ? `<code class="trace-step-code">${escapeHtml(step.code)}</code>`
                : ''
            }
            <p class="trace-step-note">${formatInlineCode(step.note)}</p>
          </div>
        </li>
      `
      )
      .join('');
  } else {
    dom.renderTrace.innerHTML = `
      <li class="trace-step">
        <span class="trace-step-num">01</span>
        <div class="trace-step-body">
          <h4 class="trace-step-title">No sequential trace applicable</h4>
          <p class="trace-step-note">Try switching to Exam-Ready or Deep Systems mode for a granular breakdown.</p>
        </div>
      </li>
    `;
  }

  // Tab 03: Complexity Strip & Traps
  dom.renderComplexity.innerHTML = `
    <div class="complexity-item">
      <span class="complexity-label">Time Complexity</span>
      <span class="complexity-value">${escapeHtml(data.complexity.time)}</span>
    </div>
    <div class="complexity-item">
      <span class="complexity-label">Auxiliary Space</span>
      <span class="complexity-value">${escapeHtml(data.complexity.space)}</span>
    </div>
    <div class="complexity-item">
      <span class="complexity-label">Core Paradigm</span>
      <span class="complexity-value">${escapeHtml(data.complexity.paradigm)}</span>
    </div>
  `;

  if (data.traps.length > 0) {
    dom.renderTraps.innerHTML = data.traps
      .map(
        (trap) => `
        <div class="trap-card">
          <div class="trap-card-header">
            <span class="trap-badge">${escapeHtml(trap.badge)}</span>
            <h4 class="trap-title">${escapeHtml(trap.title)}</h4>
          </div>
          <p>${formatInlineCode(trap.explanation)}</p>
          ${
            trap.fix
              ? `<p class="trap-fix"><strong>Guardrail:</strong> ${formatInlineCode(trap.fix)}</p>`
              : ''
          }
        </div>
      `
      )
      .join('');
  } else {
    dom.renderTraps.innerHTML = `<p class="recall-intro">No critical edge cases flagged for this snippet.</p>`;
  }

  // Tab 04: Active Recall Cards
  if (data.recall.length > 0) {
    dom.renderRecall.innerHTML = data.recall
      .map(
        (item, idx) => `
        <div class="recall-card">
          <span class="recall-q-num">Question ${padTwo(idx + 1)}</span>
          <p class="recall-question">${formatInlineCode(item.question)}</p>
          <button type="button" class="recall-reveal-btn" aria-expanded="false">
            Reveal Explanation
          </button>
          <div class="recall-answer" hidden>
            <span class="recall-verified-tag">Verified Answer</span>
            <p>${formatInlineCode(item.answer)}</p>
          </div>
        </div>
      `
      )
      .join('');
  } else {
    dom.renderRecall.innerHTML = `<p class="recall-intro">No recall questions generated for this concept.</p>`;
  }

  setWorkspaceView('output');
  setActiveTab('intuition');
}

function renderVault() {
  dom.vaultCount.textContent = String(state.vault.length);

  if (state.vault.length === 0) {
    dom.vaultList.innerHTML = `
      <div class="vault-empty">
        <p>No concepts saved yet.</p>
        <span>Deconstruct a snippet and click <strong>Save</strong> to build your personal revision archive.</span>
      </div>
    `;
    return;
  }

  dom.vaultList.innerHTML = state.vault
    .map((entry) => {
      const dateStr = new Date(entry.savedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      return `
        <div class="vault-item" data-vault-id="${escapeHtml(entry.id)}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="tag-pill tag-pill--subtle">${escapeHtml(entry.result.category)}</span>
            <button
              type="button"
              class="btn-text-sm vault-delete-btn"
              data-delete-id="${escapeHtml(entry.id)}"
              aria-label="Remove ${escapeHtml(entry.result.title)} from Study Vault"
            >
              Remove
            </button>
          </div>
          <button
            type="button"
            class="vault-load-btn"
            data-load-id="${escapeHtml(entry.id)}"
            style="border:none;background:transparent;padding:4px 0 0;text-align:left;width:100%;"
          >
            <strong style="display:block;font-family:var(--font-serif);font-size:1.05rem;color:var(--text-ink);font-weight:500;">
              ${escapeHtml(entry.result.title)}
            </strong>
            <span style="font-size:0.75rem;color:var(--text-muted);">
              ${escapeHtml(DEPTH_META[entry.result.depth]?.label || 'Study Note')} · Saved ${escapeHtml(dateStr)}
            </span>
          </button>
        </div>
      `;
    })
    .join('');
}

function buildMarkdownExport(data) {
  const lines = [
    `# ${data.title}`,
    `**Category:** ${data.category} | **Mode:** ${DEPTH_META[data.depth]?.label || data.depth}`,
    '',
    '## 01. Core Intuition',
    data.intuition.summary,
    '',
  ];

  if (data.intuition.mentalModel) {
    lines.push(`> **Mental Model:** ${data.intuition.mentalModel}`, '');
  }

  if (data.intuition.annotatedCode.snippet) {
    lines.push(
      '```',
      data.intuition.annotatedCode.snippet,
      '```',
      ''
    );
  }

  if (data.trace.length > 0) {
    lines.push('## 02. Step-by-Step Trace');
    data.trace.forEach((step, i) => {
      lines.push(`${i + 1}. **${step.title}**`);
      if (step.code) lines.push(`   \`${step.code}\``);
      if (step.note) lines.push(`   ${step.note}`);
    });
    lines.push('');
  }

  lines.push(
    '## 03. Traps & Edge Cases',
    `- **Time Complexity:** ${data.complexity.time}`,
    `- **Auxiliary Space:** ${data.complexity.space}`,
    `- **Core Paradigm:** ${data.complexity.paradigm}`,
    ''
  );

  data.traps.forEach((trap) => {
    lines.push(`- **[${trap.badge}] ${trap.title}:** ${trap.explanation}`);
    if (trap.fix) lines.push(`  - *Guardrail:* ${trap.fix}`);
  });
  lines.push('');

  if (data.recall.length > 0) {
    lines.push('## 04. Quick Check (Active Recall)');
    data.recall.forEach((item, i) => {
      lines.push(`**Q${i + 1}:** ${item.question}`);
      lines.push(`**A${i + 1}:** ${item.answer}`, '');
    });
  }

  return lines.join('\n').trim();
}

function toggleVaultDrawer(open) {
  dom.vaultDrawer.classList.toggle('is-open', open);
  dom.vaultDrawer.setAttribute('aria-hidden', String(!open));
  dom.vaultToggleBtn.setAttribute('aria-expanded', String(open));
  dom.vaultBackdrop.hidden = !open;
}

function toggleByokDrawer(open) {
  if (!dom.byokDrawer || !dom.byokBackdrop || !dom.byokToggleBtn) return;
  dom.byokDrawer.classList.toggle('is-open', open);
  dom.byokDrawer.setAttribute('aria-hidden', String(!open));
  dom.byokToggleBtn.setAttribute('aria-expanded', String(open));
  dom.byokBackdrop.hidden = !open;
}

function updateByokBadge() {
  if (!dom.byokStatusLabel) return;
  const { apiKey, provider } = loadByokConfig();
  dom.byokStatusLabel.textContent = apiKey
    ? `API Key (${provider === 'nebius' ? 'Nebius' : 'Gemini'})`
    : 'API Key';
}


/* ==========================================================================
   4. EVENTS & INITIALIZATION (Future: js/app.js)
   ========================================================================== */

function updateEditorMetadata() {
  const value = dom.conceptInput.value;
  state.currentInput = value;
  const count = value.length;
  dom.charCount.textContent = `${count.toLocaleString()} ${count === 1 ? 'character' : 'characters'}`;
  dom.inputTag.textContent = detectInputTag(value);
}

async function handleDeconstruct() {
  if (state.isLoading) return;

  const input = dom.conceptInput.value.trim();
  if (input.length < 4) {
    showError('Please paste a code snippet, formula, or engineering concept first.');
    dom.conceptInput.focus();
    return;
  }

  if (input.length > 8000) {
    showError('Input is longer than 8,000 characters. Trim it to the core snippet or section.');
    return;
  }

  clearError();
  setWorkspaceView('loading');

  try {
    const matchedSampleKey = Object.keys(SAMPLES).find(
  (key) => SAMPLES[key].trim() === input
);
const byok = loadByokConfig();

if (!byok.apiKey && matchedSampleKey && DEMO_RESULTS[matchedSampleKey]) {
  renderResult(normalizeResult({ ...DEMO_RESULTS[matchedSampleKey], depth: state.depth }, state.depth));
  showToast('Showing offline sample sheet. Add an API key for custom prompts.');
  return;
}
}

function handleSaveToVault() {
  if (!state.currentResult) return;

  const existingIndex = state.vault.findIndex(
    (item) => item.id === state.currentResult.id
  );

  const record = {
    id: state.currentResult.id,
    savedAt: new Date().toISOString(),
    input: state.currentInput,
    result: state.currentResult,
  };

  if (existingIndex >= 0) {
    state.vault[existingIndex] = record;
    showToast('Updated concept in your Study Vault.');
  } else {
    state.vault.unshift(record);
    showToast('Saved to your Study Vault.');
  }

  saveVaultToStorage();
  renderVault();
}

async function copyTextToClipboard(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch {
    showToast('Clipboard permission blocked by browser.');
  }
}

function bindByokEvents() {
  if (!dom.byokToggleBtn || !dom.byokForm) return;

  const current = loadByokConfig();
  if (dom.byokProvider) dom.byokProvider.value = current.provider;
  if (dom.byokKeyInput) dom.byokKeyInput.value = current.apiKey;
  if (dom.byokModelInput) dom.byokModelInput.value = current.model;
  updateByokBadge();

  dom.byokToggleBtn.addEventListener('click', () => toggleByokDrawer(true));
  dom.byokCloseBtn?.addEventListener('click', () => toggleByokDrawer(false));
  dom.byokBackdrop?.addEventListener('click', () => toggleByokDrawer(false));

  dom.byokForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const apiKey = (dom.byokKeyInput?.value || '').trim();
    if (!apiKey) {
      showToast('Paste an API key before saving.');
      dom.byokKeyInput?.focus();
      return;
    }

    saveByokConfig({
      provider: dom.byokProvider?.value || 'gemini',
      apiKey,
      model: (dom.byokModelInput?.value || '').trim(),
    });
    updateByokBadge();
    clearError();
    toggleByokDrawer(false);
    showToast('API key saved for this session.');
  });

  dom.byokClearBtn?.addEventListener('click', () => {
    clearByokConfig();
    if (dom.byokKeyInput) dom.byokKeyInput.value = '';
    if (dom.byokModelInput) dom.byokModelInput.value = '';
    updateByokBadge();
    toggleByokDrawer(false);
    showToast('API key cleared.');
  });
}

function bindEvents() {
  // Theme switcher
  dom.themeToggleBtn.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  // Editor live feedback + clear
  dom.conceptInput.addEventListener('input', () => {
    updateEditorMetadata();
    if (!dom.errorBanner.hidden) clearError();
  });

  dom.conceptInput.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      handleDeconstruct();
    }
  });

  dom.clearInputBtn.addEventListener('click', () => {
    dom.conceptInput.value = '';
    updateEditorMetadata();
    clearError();
    dom.conceptInput.focus();
  });

  // One-click sample chips
  dom.sampleChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const sample = SAMPLES[chip.dataset.sample];
      if (!sample) return;
      dom.conceptInput.value = sample;
      updateEditorMetadata();
      clearError();
      dom.deconstructBtn.focus();
    });
  });

  // Depth calibration radio buttons
  dom.depthOptions.forEach((btn) => {
    btn.addEventListener('click', () => setDepth(btn.dataset.depth));
  });

  // Primary CTA
  dom.deconstructBtn.addEventListener('click', handleDeconstruct);

  // 4-Layer Tab switching + Left/Right keyboard navigation
  dom.tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
    btn.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      const nextBtn =
        dom.tabButtons[(index + delta + dom.tabButtons.length) % dom.tabButtons.length];
      nextBtn.focus();
      setActiveTab(nextBtn.dataset.tab);
    });
  });

  // Event delegation for dynamically rendered code copy & recall reveal buttons
  dom.outputPanels.addEventListener('click', (event) => {
    const copyBtn = event.target.closest('.code-copy-btn');
    if (copyBtn) {
      const codeEl = copyBtn.closest('.code-block')?.querySelector('pre code');
      if (codeEl) {
        copyTextToClipboard(codeEl.textContent, 'Snippet copied to clipboard.');
      }
      return;
    }

    const revealBtn = event.target.closest('.recall-reveal-btn');
    if (revealBtn) {
      const answerEl = revealBtn.closest('.recall-card')?.querySelector('.recall-answer');
      if (!answerEl) return;
      const willShow = answerEl.hidden;
      answerEl.hidden = !willShow;
      revealBtn.setAttribute('aria-expanded', String(willShow));
      revealBtn.textContent = willShow ? 'Hide Explanation' : 'Reveal Explanation';
    }
  });

  // Studio actions (Copy MD, Save, Print)
  dom.btnCopyMd.addEventListener('click', () => {
    if (!state.currentResult) return;
    copyTextToClipboard(
      buildMarkdownExport(state.currentResult),
      'Markdown study sheet copied.'
    );
  });

  dom.btnSaveVault.addEventListener('click', handleSaveToVault);
  dom.btnPrint.addEventListener('click', () => window.print());

  // Study Vault drawer controls
  dom.vaultToggleBtn.addEventListener('click', () => toggleVaultDrawer(true));
  dom.vaultCloseBtn.addEventListener('click', () => toggleVaultDrawer(false));
  dom.vaultBackdrop.addEventListener('click', () => toggleVaultDrawer(false));

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (dom.vaultDrawer.classList.contains('is-open')) {
      toggleVaultDrawer(false);
    }
    if (dom.byokDrawer?.classList.contains('is-open')) {
      toggleByokDrawer(false);
    }
  });

  // Load or delete items inside Study Vault
  dom.vaultList.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('.vault-delete-btn');
    if (deleteBtn) {
      const id = deleteBtn.dataset.deleteId;
      state.vault = state.vault.filter((item) => item.id !== id);
      saveVaultToStorage();
      renderVault();
      showToast('Removed from Study Vault.');
      return;
    }

    const loadBtn = event.target.closest('.vault-load-btn');
    if (loadBtn) {
      const id = loadBtn.dataset.loadId;
      const entry = state.vault.find((item) => item.id === id);
      if (!entry) return;
      dom.conceptInput.value = entry.input || '';
      updateEditorMetadata();
      setDepth(entry.result.depth || 'intuitive');
      renderResult(entry.result);
      toggleVaultDrawer(false);
      showToast(`Loaded "${entry.result.title}"`);
    }
  });
}

function init() {
  applyTheme(loadInitialTheme());
  state.vault = loadVaultFromStorage();
  renderVault();
  updateEditorMetadata();
  setWorkspaceView('empty');
  bindEvents();
  bindByokEvents();
}

init();
