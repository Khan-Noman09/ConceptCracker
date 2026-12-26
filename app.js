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

async function requestDeconstruction(input, depth, detectedTag) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 45000);
  const byok = loadByokConfig();

  const headers = { 'Content-Type': 'application/json' };
  if (byok.apiKey) {
    headers['X-User-Api-Key'] = byok.apiKey;
    headers['X-Provider'] = byok.provider || 'gemini';
    if (byok.model) headers['X-Model'] = byok.model;
  }

  try {
    const response = await fetch('/api/deconstruct', {
      method: 'POST',
      headers,
      body: JSON.stringify({ input, depth, detectedTag }),
      signal: controller.signal,
    });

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
          title
