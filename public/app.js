const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Inline SVG icons
const ICONS = {
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  volume: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>`,
  stop: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`,
  roadmap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  learn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  brain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  warn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
};

const BYOK_STORAGE_KEY = 'aitherix-byok-keys';
const TTS_STORAGE_KEY = 'aitherix-tts-prefs';
const GUEST_COUNT_KEY = 'aitherix-guest-count-v2';
const GUEST_MAX_MESSAGES = 3;
const GENERAL_PROJECT_DESC = '__general__';

function isGuestMode() {
  return Boolean(state.authRequired && !state.authenticated);
}

function getGuestCount() {
  const n = Number.parseInt(localStorage.getItem(GUEST_COUNT_KEY) || '0', 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function setGuestCount(n) {
  try { localStorage.setItem(GUEST_COUNT_KEY, String(Math.max(0, Number(n) || 0))); } catch { /* ignore */ }
}

function isHiddenProject(project) {
  if (!project) return false;
  return project.description === GENERAL_PROJECT_DESC
    || (project.name === 'My first project' && project.description === 'Your personal workspace project.');
}

function visibleProjects() {
  return state.projects.filter(p => !isHiddenProject(p));
}

async function ensureActiveProject() {
  if (state.activeProject) return state.activeProject;
  const existing = state.projects.find(isHiddenProject) || state.projects[0];
  if (existing) {
    state.activeProject = existing;
    return existing;
  }
  const created = await api('/api/projects', {
    method: 'POST',
    body: JSON.stringify({ name: 'General', description: GENERAL_PROJECT_DESC }),
  });
  state.projects.push(created.project);
  state.activeProject = created.project;
  return created.project;
}

function loadTtsPrefs() {
  try {
    const parsed = JSON.parse(localStorage.getItem(TTS_STORAGE_KEY) || '{}');
    const rate = Number(parsed?.rate);
    return {
      voiceName: typeof parsed?.voiceName === 'string' ? parsed.voiceName : '',
      rate: Number.isFinite(rate) && rate >= 0.75 && rate <= 1.5 ? rate : 1.0,
    };
  } catch {
    return { voiceName: '', rate: 1.0 };
  }
}

function saveTtsPrefs(prefs) {
  try {
    localStorage.setItem(TTS_STORAGE_KEY, JSON.stringify({
      voiceName: prefs?.voiceName || '',
      rate: Number(prefs?.rate) || 1.0,
    }));
  } catch { /* ignore storage errors */ }
}

function loadByokKeys() {
  try {
    const parsed = JSON.parse(localStorage.getItem(BYOK_STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveByokKeys(keys) {
  try {
    localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(keys || {}));
  } catch { /* ignore storage errors */ }
}

function getByokPayload() {
  const raw = state.byokKeys || {};
  const out = {};
  for (const p of ['groq', 'gemini', 'openrouter']) {
    const entry = raw[p];
    const key = typeof entry?.key === 'string' ? entry.key.trim() : '';
    if (key) out[p] = { key, prefer: Boolean(entry.prefer) };
  }
  const c = raw.custom;
  if (c?.key?.trim() && c?.baseUrl?.trim() && c?.model?.trim()) {
    out.custom = {
      key: c.key.trim(),
      baseUrl: c.baseUrl.trim(),
      model: c.model.trim(),
      label: (c.label || 'Custom API').trim(),
      vision: Boolean(c.vision),
      prefer: true,
    };
  }
  return out;
}

function shouldSendByokHeader(path = '') {
  return /^\/api\/(chat(\/|$)|guest\/chat(\/|$)|models(\/|$|\?)|providers(\/|$)|images\/generate(\/|$)|projects\/[^/]+\/memory\/autofill(\/|$))/i.test(String(path));
}

function attachByokHeader(headers, path = '') {
  if (path && !shouldSendByokHeader(path)) return;
  const payload = getByokPayload();
  if (Object.keys(payload).length) {
    try { headers.set('x-aitherix-byok', JSON.stringify(payload)); } catch { /* ignore */ }
  }
}

const state = {
  authRequired: false, authenticated: false, authConfig: null, user: null,
  health: null, providers: [],
  projects: [], activeProject: null, conversations: [], activeConversation: null, messages: [],
  models: [], selectedProvider: 'groq', selectedModel: 'openai/gpt-oss-120b', effort: 'auto',
  modelFilter: '',
  autoFallback: true, showPaidModels: false, zeroCostMode: true,
  view: 'chat', files: [], activeFile: null, fileContent: '', fileDirty: false,
  fileSearch: '', memory: { summary: '', currentTask: '', completed: [], decisions: [], nextSteps: [] },
  memoryDirty: false, attached: [], checkpoints: [], sending: false, abortController: null,
  chatSort: localStorage.getItem('maw-chat-sort') || 'updated',
  chatManualOrder: (() => { try { return JSON.parse(localStorage.getItem('maw-chat-manual-order') || '[]'); } catch { return []; } })(),
  codeBlocks: new Map(), tableData: new Map(), autoScroll: true, speakingMessageId: null,
  ttsRunId: 0, ttsPrefs: loadTtsPrefs(), ttsKeepAliveTimer: null,
  ttsPaused: false, ttsChunkIndex: 0, ttsChunkTotal: 0, ttsCurrentSnippet: '', ttsSearchCursor: 0,
  ttsWordTimer: null, ttsResumeWordStepper: null, ttsBoundarySeen: false, ttsLastScrollAt: 0,
  touchScrolling: false, scrollRafId: null, lastChatScrollTop: 0, isProgrammaticScroll: false, lastTopbarToggleAt: 0,
  activeRecognition: null, voiceStopTimer: null, voiceSessionId: 0,
  activePreviewUrl: null, uploading: [],
  capFilter: 'all', byokKeys: loadByokKeys(),
  vaultKeys: [], customModels: [],
  authMode: 'login', turnstileWidgetId: null, turnstileToken: '',
};

const TEXT_FILE_RE = /\.(txt|md|markdown|json|csv|tsv|html?|css|js|jsx|ts|tsx|mjs|cjs|py|java|c|cpp|h|hpp|cs|go|rs|php|rb|sh|sql|yaml|yml|toml|ini|xml|svg|env|gitignore|log)$/i;

// Helpers
async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData) && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  if (path.startsWith('/api/')) attachByokHeader(headers, path);
  const response = await fetch(path, { ...options, headers, credentials: 'same-origin' });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) {
    if (response.status === 401 && path !== '/api/auth/login' && state.authRequired) {
      showLoginScreen();
    }
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data;
}

function toast(message, type = 'ok', options = {}) {
  const region = $('#toast-region');
  if (!region) return;
  const dedupeKey = options.key || '';
  if (dedupeKey) {
    const existing = region.querySelector(`[data-toast-key="${CSS.escape(dedupeKey)}"]`);
    if (existing) existing.remove();
  }
  // Deduplicate identical messages and cap visible stack so toasts never crowd chat.
  const maxToasts = 2;
  for (const child of [...region.children]) {
    if (child.querySelector('.toast-text')?.textContent === message) child.remove();
  }
  while (region.children.length >= maxToasts) {
    region.firstElementChild?.remove();
  }
  const node = document.createElement('div');
  node.className = `toast ${type === 'error' ? 'error' : ''}`;
  if (dedupeKey) node.dataset.toastKey = dedupeKey;
  const textSpan = document.createElement('span');
  textSpan.className = 'toast-text';
  textSpan.textContent = message;
  node.append(textSpan);
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-dismiss';
  closeBtn.setAttribute('aria-label', 'Dismiss notification');
  closeBtn.textContent = '×';
  let timer = null;
  const dismiss = () => {
    if (timer) clearTimeout(timer);
    node.remove();
  };
  closeBtn.addEventListener('click', dismiss);
  node.append(closeBtn);
  region.append(node);
  const duration = Number(options.duration) || (type === 'error' ? 4600 : 3200);
  timer = setTimeout(dismiss, duration);
}

function setLoading(button, loading, label) {
  if (!button) return;
  button.disabled = loading;
  if (loading) {
    button.dataset.originalHtml = button.innerHTML;
    button.textContent = label || 'Working…';
  } else if (button.dataset.originalHtml) {
    button.innerHTML = button.dataset.originalHtml;
    delete button.dataset.originalHtml;
  }
}

function setSaveStatus(status = 'saved', label = '') {
  const el = $('#save-indicator');
  if (!el) return;
  el.className = `save-indicator ${status}`;
  const text = label || (
    status === 'working' ? 'Working…'
      : status === 'dirty' ? 'Unsaved changes'
        : status === 'error' ? 'Save issue'
          : 'Saved'
  );
  const span = el.querySelector('span');
  if (span) span.textContent = text;
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall back below */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.append(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) throw new Error('Could not copy to clipboard.');
  return true;
}

function stripMarkdownForSpeech(source = '') {
  return String(source)
    // Remove fenced code blocks completely so TTS doesn't read punctuation soup
    .replace(/```[\w.+-]*\n?([\s\S]*?)```/g, ' Code snippet omitted. ')
    .replace(/```[\w.+-]*\n?[\s\S]*$/g, ' Code snippet omitted. ')
    // Images & markdown links
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, (_m, alt) => alt ? ` Image: ${alt}. ` : ' Image. ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Raw URLs & emails
    .replace(/https?:\/\/[^\s)>"']+/gi, ' link ')
    .replace(/\bwww\.[^\s)>"']+/gi, ' link ')
    // Inline code backticks
    .replace(/`([^`]+)`/g, '$1')
    // Markdown table separators & pipes
    .replace(/^[ \t]*\|?[\s:|-]+\|[\s:|-]+\|?[ \t]*$/gm, ' ')
    .replace(/\|/g, ', ')
    // Horizontal rules, headings, blockquotes, list markers
    .replace(/^[ \t]*(?:---|\*\*\*|___)[ \t]*$/gm, '. ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[ \t]*>+\s?/gm, '')
    .replace(/^[ \t]*[-*•▪◦]\s+/gm, '')
    .replace(/^[ \t]*\d+[.)]\s+/gm, '')
    // Bold/italic/strikethrough/HTML tags
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_~`]+/g, '')
    .replace(/&amp;/g, ' and ')
    .replace(/&lt;/g, ' less than ')
    .replace(/&gt;/g, ' greater than ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // Common abbreviations for smoother cadence
    .replace(/\be\.g\.\s*/gi, 'for example, ')
    .replace(/\bi\.e\.\s*/gi, 'that is, ')
    .replace(/\betc\.\b/gi, 'et cetera')
    .replace(/\bvs\.\s*/gi, 'versus ')
    .replace(/\bw\/o\b/gi, 'without')
    .replace(/\bw\/\s*/gi, 'with ')
    .replace(/\s*&\s*/g, ' and ')
    // Remove decorative symbols/emojis
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{200D}\u{FE0F}]/gu, ' ')
    // Natural pause for paragraph breaks
    .replace(/\n{2,}/g, '. ')
    .replace(/\n+/g, ', ')
    .replace(/\s*([.,!?;:])\s*/g, '$1 ')
    .replace(/([.,!?]){2,}/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function detectSpeechLang(text = '') {
  const sample = String(text || '').slice(0, 800);
  if (/[\u0900-\u097F]/.test(sample)) return 'hi-IN';
  if (/[\u0600-\u06FF]/.test(sample)) return 'ar-SA';
  if (/[\u4E00-\u9FFF]/.test(sample)) return 'zh-CN';
  if (/[\u3040-\u30FF]/.test(sample)) return 'ja-JP';
  if (/[\uAC00-\uD7AF]/.test(sample)) return 'ko-KR';
  if (/[\u0400-\u04FF]/.test(sample)) return 'ru-RU';
  if (/[\u0980-\u09FF]/.test(sample)) return 'bn-IN';
  if (/[\u0B80-\u0BFF]/.test(sample)) return 'ta-IN';
  const navLang = String(navigator.language || 'en-US').replace('_', '-');
  return navLang.toLowerCase().startsWith('en') ? 'en-US' : navLang;
}

const ROBOTIC_VOICE_RE = /\b(espeak|espeak-ng|festival|pico|rhvoice|flite|mbrola|klatt|compact|novoice)\b/i;

const NATURAL_VOICE_PATTERNS = [
  /natural/i,
  /neural/i,
  /online\s*\(natural\)/i,
  /enhanced/i,
  /premium/i,
  /wavenet|studio|chirp/i,
  /microsoft\s+(aria|jenny|andrew|emma|guy|brian|ava|sonia|libby|neerja|swara|madhur)/i,
  /google\s+(us\s+english|uk\s+english|हिन्दी|hindi)/i,
  /\b(samantha|ava|zoe|allison|nicky|evan|aaron|karen|daniel|moira|tessa|lekha|veena|rishi)\b/i,
  /microsoft\s+(zira|david|mark)/i,
];

function scoreVoiceForLang(voice, targetLang = 'en-US') {
  const name = String(voice?.name || '');
  const vLang = String(voice?.lang || '').replace('_', '-').toLowerCase();
  const target = String(targetLang || 'en-US').replace('_', '-').toLowerCase();
  const targetBase = target.split('-')[0];
  if (!vLang) return -1;

  let score = -1;
  if (vLang === target) score = 1200;
  else if (vLang.startsWith(`${targetBase}-`)) score = 950;
  else if (vLang === targetBase) score = 900;
  else if (targetBase === 'en' && vLang.startsWith('en')) score = 600;
  else return -1;

  // Strongly penalize robotic fallback synthesizers
  if (ROBOTIC_VOICE_RE.test(name)) score -= 800;

  // Prefer natural, neural, online, enhanced, and studio-quality voices
  for (let i = 0; i < NATURAL_VOICE_PATTERNS.length; i++) {
    if (NATURAL_VOICE_PATTERNS[i].test(name)) {
      score += 550 - i * 25;
      break;
    }
  }
  if (/online/i.test(name) && !ROBOTIC_VOICE_RE.test(name)) score += 120;
  if (voice.localService && /enhanced|premium|natural/i.test(name)) score += 60;
  if (voice.default && vLang.startsWith(targetBase)) score += 15;
  return score;
}

function getRankedVoices(targetLang = 'en-US') {
  if (!('speechSynthesis' in window)) return [];
  const all = speechSynthesis.getVoices() || [];
  const ranked = all
    .map(v => ({ voice: v, score: scoreVoiceForLang(v, targetLang) }))
    .filter(item => item.score > -500)
    .sort((a, b) => b.score - a.score)
    .map(item => item.voice);
  if (ranked.length) return ranked;
  // Fall back to English voices if no matching language voice is installed
  if (!String(targetLang).toLowerCase().startsWith('en')) {
    return all
      .map(v => ({ voice: v, score: scoreVoiceForLang(v, 'en-US') }))
      .filter(item => item.score > -500)
      .sort((a, b) => b.score - a.score)
      .map(item => item.voice);
  }
  return all.filter(v => !ROBOTIC_VOICE_RE.test(v?.name || ''));
}

function splitUserPromptAndFiles(content = '') {
  const raw = String(content || '');
  const match = raw.match(/\n\n(?:===== BEGIN FILE \d+\/\d+:|\[Attached file:)/);
  if (!match || match.index === undefined) return { prompt: raw, filesSuffix: '' };
  return { prompt: raw.slice(0, match.index), filesSuffix: raw.slice(match.index) };
}

function getVisibleUserContent(content = '') {
  return splitUserPromptAndFiles(content).prompt;
}

function getMimeFromDataUrl(dataUrl = '', fallback = '') {
  const m = String(dataUrl || '').match(/^data:([^;]+);base64,/i);
  if (!m) return fallback;
  const mime = m[1].toLowerCase();
  return mime === 'image/jpg' ? 'image/jpeg' : mime;
}

function pickBestVoice(preferredName = '', targetLang = 'en-US') {
  const voices = getRankedVoices(targetLang);
  if (!voices.length) return null;
  if (preferredName) {
    const all = speechSynthesis.getVoices() || [];
    const exact = all.find(v => v.name === preferredName);
    if (exact) {
      const exactBase = String(exact.lang || '').split(/[-_]/)[0].toLowerCase();
      const targetBase = String(targetLang || 'en-US').split(/[-_]/)[0].toLowerCase();
      if (exactBase === targetBase) return exact;
    }
  }
  return voices[0];
}

function splitSpeechChunks(text, maxLen = 190) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.match(/[^.!?;]+[.!?;]+|[^.!?;]+$/g) || [clean];
  const chunks = [];
  let buf = '';
  for (const raw of sentences) {
    const part = raw.trim();
    if (!part) continue;
    if ((buf ? buf.length + 1 : 0) + part.length <= maxLen) {
      buf = buf ? `${buf} ${part}` : part;
    } else {
      if (buf) chunks.push(buf);
      if (part.length <= maxLen) {
        buf = part;
      } else {
        // Break long clauses on commas first, then words, so pacing stays natural.
        const clauses = part.split(/(?<=,)\s+/);
        buf = '';
        for (const clause of clauses) {
          if ((buf ? buf.length + 1 : 0) + clause.length <= maxLen) {
            buf = buf ? `${buf} ${clause}` : clause;
          } else {
            if (buf) chunks.push(buf);
            if (clause.length <= maxLen) {
              buf = clause;
            } else {
              const words = clause.split(/\s+/);
              buf = '';
              for (const w of words) {
                if ((buf ? buf.length + 1 : 0) + w.length <= maxLen) buf = buf ? `${buf} ${w}` : w;
                else { if (buf) chunks.push(buf); buf = w; }
              }
            }
          }
        }
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

function clearTtsKeepAlive() {
  if (state.ttsKeepAliveTimer) {
    clearInterval(state.ttsKeepAliveTimer);
    state.ttsKeepAliveTimer = null;
  }
}

function updateReadAloudButtons() {
  $$('[data-read-message]').forEach(btn => {
    const active = Boolean(state.speakingMessageId && btn.dataset.readMessage === state.speakingMessageId);
    btn.classList.toggle('speaking', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.setAttribute('aria-label', active ? 'Stop reading aloud' : 'Read aloud');
    const label = btn.querySelector('span');
    if (label) label.textContent = active ? 'Stop reading' : 'Read aloud';
  });
}

function clearTtsWordTimer() {
  if (state.ttsWordTimer) {
    clearTimeout(state.ttsWordTimer);
    state.ttsWordTimer = null;
  }
}

function unwrapWordMarks() {
  $$('mark.tts-word-mark').forEach(mark => {
    const parent = mark.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(mark.textContent || ''), mark);
    parent.normalize();
  });
}

function clearSpeakingHighlight() {
  clearTtsWordTimer();
  if (typeof CSS !== 'undefined' && CSS.highlights) {
    try { CSS.highlights.delete('tts-active'); } catch { /* ignore */ }
    try { CSS.highlights.delete('tts-word'); } catch { /* ignore */ }
  }
  unwrapWordMarks();
  $$('.tts-speaking-row').forEach(el => el.classList.remove('tts-speaking-row'));
}

function buildBubbleTextMap(bubble) {
  const walker = document.createTreeWalker(bubble, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_SKIP;
      if (node.parentElement?.closest('pre, .code-block, .md-table-toolbar')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  let flat = '';
  let node;
  while ((node = walker.nextNode())) {
    const val = node.nodeValue;
    nodes.push({ node, start: flat.length, end: flat.length + val.length });
    flat += val;
  }
  return { nodes, flat };
}

function createDomRangeFromFlat(nodes, startIdx, endIdx) {
  const startEntry = nodes.find(n => n.end > startIdx);
  const endEntry = [...nodes].reverse().find(n => n.start < endIdx);
  if (!startEntry || !endEntry) return null;
  try {
    const range = document.createRange();
    range.setStart(startEntry.node, Math.max(0, startIdx - startEntry.start));
    range.setEnd(endEntry.node, Math.min(endEntry.node.nodeValue.length, endIdx - endEntry.start));
    return range;
  } catch {
    return null;
  }
}

function scrollRectIntoChatView(rect) {
  const scroller = $('#chat-scroll');
  if (!scroller || !rect || rect.height <= 0 || state.touchScrolling) return;
  const sRect = scroller.getBoundingClientRect();
  const topPad = 56;
  const bottomPad = Math.max(88, sRect.height * 0.22);
  if (rect.bottom > sRect.bottom - bottomPad || rect.top < sRect.top + topPad) {
    const nowMs = Date.now();
    // Avoid cancelling an in-flight smooth scroll on every spoken word.
    if (nowMs - (state.ttsLastScrollAt || 0) < 420) return;
    state.ttsLastScrollAt = nowMs;
    const targetTop = scroller.scrollTop + (rect.top - sRect.top) - sRect.height * 0.34;
    state.isProgrammaticScroll = true;
    scroller.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    setTimeout(() => { state.isProgrammaticScroll = false; }, 400);
  }
}

function locateChunkInBubble(bubble, chunkText) {
  const { nodes, flat } = buildBubbleTextMap(bubble);
  if (!flat) return null;
  const normalizeForSearch = s => s.replace(/\s+/g, ' ').trim().toLowerCase();
  const needleFull = normalizeForSearch(chunkText);
  if (!needleFull) return null;
  const probes = [
    needleFull.slice(0, 64),
    needleFull.slice(0, 36),
    needleFull.split(' ').slice(0, 5).join(' '),
  ].filter(p => p.length >= 4);

  const cursor = Math.max(0, Math.min(state.ttsSearchCursor || 0, flat.length));
  let matchIdx = -1;
  let matchLen = 0;

  for (const probe of probes) {
    const escaped = probe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
    const re = new RegExp(escaped, 'i');
    const fromCursor = re.exec(flat.slice(cursor));
    if (fromCursor) {
      matchIdx = cursor + fromCursor.index;
      matchLen = Math.min(flat.length - matchIdx, Math.max(fromCursor[0].length, chunkText.length));
      break;
    }
    const fromStart = re.exec(flat);
    if (fromStart) {
      matchIdx = fromStart.index;
      matchLen = Math.min(flat.length - matchIdx, Math.max(fromStart[0].length, chunkText.length));
      break;
    }
  }

  if (matchIdx === -1) return null;
  const matchEnd = Math.min(flat.length, matchIdx + matchLen);
  state.ttsSearchCursor = matchIdx + Math.min(matchLen, chunkText.length);
  return { nodes, flat, matchIdx, matchEnd, wordCursor: 0 };
}

function highlightSpeakingWord(messageId, chunkLoc, charIndex, charLength, wordText = '') {
  if (!messageId || !chunkLoc) return;
  const row = document.querySelector(`[data-message-id="${CSS.escape(messageId)}"]`);
  const bubble = row?.querySelector('.message-bubble');
  if (!bubble) return;

  const canUseCssHighlight = typeof CSS !== 'undefined' && Boolean(CSS.highlights) && typeof Highlight !== 'undefined';
  if (!canUseCssHighlight) unwrapWordMarks();

  const { nodes, flat } = canUseCssHighlight ? chunkLoc : buildBubbleTextMap(bubble);
  const chunkSlice = flat.slice(chunkLoc.matchIdx, chunkLoc.matchEnd);
  let wordStart = -1;
  let wordEnd = -1;

  // Prefer matching wordText forward from wordCursor so stripped markdown and
  // repeated words ("the", "is", "to") always track accurately forward.
  const cleanWord = String(wordText || '').replace(/[^\p{L}\p{N}'’-]/gu, '');
  if (cleanWord) {
    const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchFrom = Math.max(0, Math.min(chunkLoc.wordCursor || 0, chunkSlice.length));
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu');
    const m = re.exec(chunkSlice.slice(searchFrom));
    if (m) {
      wordStart = chunkLoc.matchIdx + searchFrom + m.index;
      wordEnd = wordStart + m[0].length;
      chunkLoc.wordCursor = searchFrom + m.index + m[0].length;
    }
  }

  // Fallback to raw charIndex if wordText wasn't found.
  if (wordStart === -1 && typeof charIndex === 'number' && charIndex >= 0 && charIndex < chunkSlice.length) {
    const localStart = chunkSlice.slice(charIndex).search(/\S/);
    if (localStart !== -1) {
      wordStart = chunkLoc.matchIdx + charIndex + localStart;
      if (charLength && charLength > 0) {
        wordEnd = Math.min(flat.length, wordStart + charLength);
      } else {
        const rest = flat.slice(wordStart);
        const endMatch = rest.match(/^\S+/);
        wordEnd = wordStart + (endMatch ? endMatch[0].length : 1);
      }
      chunkLoc.wordCursor = Math.max(chunkLoc.wordCursor || 0, wordEnd - chunkLoc.matchIdx);
    }
  }

  if (wordStart === -1 || wordEnd <= wordStart) return;
  const range = createDomRangeFromFlat(nodes, wordStart, wordEnd);
  if (!range) return;

  if (canUseCssHighlight) {
    try { CSS.highlights.set('tts-word', new Highlight(range)); } catch { /* ignore */ }
    scrollRectIntoChatView(range.getBoundingClientRect());
    return;
  }

  // Universal mobile/legacy fallback: wrap single word inside <mark class="tts-word-mark">.
  try {
    const mark = document.createElement('mark');
    mark.className = 'tts-word-mark';
    range.surroundContents(mark);
    scrollRectIntoChatView(mark.getBoundingClientRect());
  } catch {
    scrollRectIntoChatView(range.getBoundingClientRect());
  }
}

function highlightSpeakingChunk(messageId, chunkText) {
  clearSpeakingHighlight();
  if (!messageId || !chunkText) return null;
  const row = document.querySelector(`[data-message-id="${CSS.escape(messageId)}"]`);
  if (!row) return null;
  row.classList.add('tts-speaking-row');
  const bubble = row.querySelector('.message-bubble');
  if (!bubble) return null;

  const loc = locateChunkInBubble(bubble, chunkText);
  if (!loc) {
    if (!state.touchScrolling) row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return null;
  }

  const range = createDomRangeFromFlat(loc.nodes, loc.matchIdx, loc.matchEnd);
  if (range) {
    if (typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight !== 'undefined') {
      try { CSS.highlights.set('tts-active', new Highlight(range)); } catch { /* ignore */ }
    }
    scrollRectIntoChatView(range.getBoundingClientRect());
  }
  return loc;
}

function updateTtsPlayerBar() {
  const bar = $('#tts-player-bar');
  if (!bar) return;
  const active = Boolean(state.speakingMessageId);
  bar.classList.toggle('hidden', !active);
  bar.classList.toggle('paused', active && state.ttsPaused);
  if (!active) return;

  const snippetEl = $('#tts-player-snippet');
  const progressEl = $('#tts-player-progress');
  const titleEl = $('#tts-player-title');
  const pauseBtn = $('#tts-pause-btn');

  if (titleEl) titleEl.textContent = state.ttsPaused ? 'Paused' : 'Reading aloud';
  if (snippetEl) snippetEl.textContent = state.ttsCurrentSnippet || '';
  if (progressEl) {
    progressEl.textContent = state.ttsChunkTotal > 1
      ? `${Math.min(state.ttsChunkIndex + 1, state.ttsChunkTotal)}/${state.ttsChunkTotal}`
      : '';
  }
  if (pauseBtn) {
    pauseBtn.title = state.ttsPaused ? 'Resume reading' : 'Pause reading';
    pauseBtn.setAttribute('aria-label', state.ttsPaused ? 'Resume reading' : 'Pause reading');
    pauseBtn.innerHTML = state.ttsPaused
      ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>'
      : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  }
}

function togglePauseReadAloud() {
  if (!('speechSynthesis' in window) || !state.speakingMessageId) return;
  try {
    if (state.ttsPaused) {
      speechSynthesis.resume();
      state.ttsPaused = false;
      if (typeof state.ttsResumeWordStepper === 'function') state.ttsResumeWordStepper();
    } else {
      speechSynthesis.pause();
      state.ttsPaused = true;
      clearTtsWordTimer();
    }
    updateTtsPlayerBar();
  } catch { /* ignore */ }
}

function jumpToSpeakingMessage() {
  if (!state.speakingMessageId) return;
  const row = document.querySelector(`[data-message-id="${CSS.escape(state.speakingMessageId)}"]`);
  row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function stopReadAloud() {
  state.ttsRunId += 1;
  state.speakingMessageId = null;
  state.ttsPaused = false;
  state.ttsChunkIndex = 0;
  state.ttsChunkTotal = 0;
  state.ttsCurrentSnippet = '';
  state.ttsSearchCursor = 0;
  state.ttsResumeWordStepper = null;
  clearTtsKeepAlive();
  clearSpeakingHighlight();
  if ('speechSynthesis' in window) {
    try { speechSynthesis.cancel(); } catch { /* ignore */ }
  }
  updateReadAloudButtons();
  updateTtsPlayerBar();
}

function setVoiceButtonState(active) {
  const btn = $('#voice-button');
  if (!btn) return;
  btn.classList.toggle('active', active);
  btn.setAttribute('aria-pressed', String(active));
  btn.setAttribute('aria-label', active ? 'Stop voice input' : 'Voice input');
  btn.title = active ? 'Stop voice input' : 'Voice input';
}

function stopVoiceInput({ abort = true, refocus = false } = {}) {
  state.voiceSessionId += 1;
  if (state.voiceStopTimer) {
    clearTimeout(state.voiceStopTimer);
    state.voiceStopTimer = null;
  }
  const rec = state.activeRecognition;
  state.activeRecognition = null;
  setVoiceButtonState(false);

  if (rec) {
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    rec.onstart = null;
    rec.onaudiostart = null;
    try {
      if (abort && typeof rec.abort === 'function') rec.abort();
      else if (typeof rec.stop === 'function') rec.stop();
    } catch {
      try { rec.abort?.(); } catch { /* ignore */ }
    }
  }
  if (refocus && state.view === 'chat' && !state.sending && $('#modal-backdrop')?.classList.contains('hidden')) {
    $('#prompt-input')?.focus();
  }
}

function isNearBottom(panel, threshold = 110) {
  return panel.scrollHeight - panel.scrollTop - panel.clientHeight <= threshold;
}

function updateScrollButton() {
  const panel = $('#chat-scroll');
  const btn = $('#scroll-bottom-btn');
  if (!panel || !btn) return;
  const shouldShow = state.view === 'chat' && state.messages.length > 0 && !isNearBottom(panel, 160);
  btn.classList.toggle('hidden', !shouldShow);
}

function scrollToBottom(force = false) {
  const panel = $('#chat-scroll');
  if (!panel) return;
  if (!force && (!state.autoScroll || state.touchScrolling)) return;
  const apply = () => {
    state.isProgrammaticScroll = true;
    panel.scrollTop = panel.scrollHeight;
    state.lastChatScrollTop = panel.scrollTop;
    updateScrollButton();
    requestAnimationFrame(() => { state.isProgrammaticScroll = false; });
  };
  if (force) {
    if (state.scrollRafId) { cancelAnimationFrame(state.scrollRafId); state.scrollRafId = null; }
    apply();
    return;
  }
  if (state.scrollRafId) return;
  state.scrollRafId = requestAnimationFrame(() => {
    state.scrollRafId = null;
    if (!state.autoScroll || state.touchScrolling) return;
    apply();
  });
}

// Markdown rendering
// Code blocks are pulled out before escaping so copy/save keeps raw text.
function renderMarkdown(source, messageId = 'msg') {
  const codeItems = [];
  const inlineItems = [];
  const tableItems = [];
  const nonce = Math.random().toString(36).slice(2, 8);
  const codeToken = idx => `\u0000C${nonce}_${idx}\u0000`;
  const inlToken = idx => `\u0000I${nonce}_${idx}\u0000`;
  const codeRe = new RegExp(`\\u0000C${nonce}_(\\d+)\\u0000`, 'g');
  const codeOnlyRe = new RegExp(`^\\u0000C${nonce}_\\d+\\u0000$`);
  const inlRe = new RegExp(`\\u0000I${nonce}_(\\d+)\\u0000`, 'g');
  let raw = String(source || '').replace(/\r\n/g, '\n');

  // Extract closed fenced code blocks first from RAW text so code stays unescaped for copy/save.
  raw = raw.replace(/```([\w.+-]*)[ \t]*\n?([\s\S]*?)```/g, (_match, language, code) => {
    const idx = codeItems.length;
    const key = `${messageId}:code:${idx}`;
    codeItems.push({ key, language: language || 'text', code: code.replace(/\n$/, '') });
    return `\n${codeToken(idx)}\n`;
  });

  // Also render an open (unclosed) fenced code block cleanly during live streaming.
  raw = raw.replace(/```([\w.+-]*)[ \t]*\n?([\s\S]+)$/, (_match, language, code) => {
    const idx = codeItems.length;
    const key = `${messageId}:code:${idx}`;
    codeItems.push({ key, language: language || 'text', code: code.replace(/\n$/, '') });
    return `\n${codeToken(idx)}\n`;
  });

  // Extract inline code before escaping & formatting.
  raw = raw.replace(/`([^`\n]+)`/g, (_match, code) => {
    const idx = inlineItems.length;
    inlineItems.push(code);
    return inlToken(idx);
  });

  let value = escapeHtml(raw);

  // Links (only safe same-origin file download images allowed), bold, italic, strikethrough
  value = value.replace(/!\[([^\]]*)\]\((\/api\/files\/[a-zA-Z0-9._-]+\/download(?:\?inline=1)?)\)/g, '<img class="inline-md-img" src="$2" alt="$1" loading="lazy" />');
  value = value.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  value = value.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  value = value.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  value = value.replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<em>$2</em>');

  // Horizontal rules & headings & blockquotes
  value = value.replace(/^[ \t]*(?:---|\*\*\*|___)[ \t]*$/gm, '<hr>');
  value = value.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  value = value.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  value = value.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  value = value.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');

  // Tables (with data-label attributes for responsive mobile card view + CSV copy)
  value = value.replace(/((?:^[ \t]*\|?.+\|.+\s*$\n?){2,})/gm, block => {
    const rows = block.trim().split('\n').map(l => l.trim()).filter(Boolean);
    if (rows.length < 2 || !/^\|?[\s:|-]+\|[\s:|-]+\|?$/.test(rows[1]) || !rows[1].includes('-')) return block;
    const splitRow = row => row.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    const unescapeBasic = s => String(s || '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const headers = splitRow(rows[0]);
    const headerPlain = headers.map(h => unescapeBasic(h.replace(/<[^>]+>/g, '').replace(inlRe, (_m, i) => inlineItems[Number(i)] || '')).trim());
    const bodyRows = rows.slice(2).map(splitRow);
    const tableKey = `${messageId}:tbl:${tableItems.length}`;
    tableItems.push({
      key: tableKey,
      headers: headerPlain,
      rows: bodyRows.map(r => r.map(c => unescapeBasic(c.replace(/<[^>]+>/g, '').replace(inlRe, (_m, i) => inlineItems[Number(i)] || '')).trim())),
    });
    const headHtml = headers.map(c => `<th>${c}</th>`).join('');
    const bodyHtml = bodyRows.map(cols => {
      const cells = headers.map((_h, ci) => `<td data-label="${escapeHtml(headerPlain[ci] || `Column ${ci + 1}`)}">${cols[ci] ?? ''}</td>`).join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    const initialToggleLabel = (typeof window !== 'undefined' && window.innerWidth <= 760) ? 'Table view' : 'Card view';
    return `\n<div class="md-table-block" data-table-key="${escapeHtml(tableKey)}"><div class="md-table-toolbar"><span>${bodyRows.length} row${bodyRows.length === 1 ? '' : 's'} · ${headers.length} cols</span><div class="md-table-toolbar-actions"><button type="button" data-table-toggle="${escapeHtml(tableKey)}">${initialToggleLabel}</button><button type="button" data-table-csv="${escapeHtml(tableKey)}">Copy CSV</button></div></div><div class="md-table-wrap"><table class="md-table"><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div></div>\n`;
  });
  for (const t of tableItems) state.tableData.set(t.key, t);

  // Lists
  value = value.replace(/((?:^[ \t]*[-*] .+$(?:\n|$))+)/gm, group => {
    const items = group.trim().split('\n').map(line => `<li>${line.replace(/^[ \t]*[-*] /, '')}</li>`).join('');
    return `<ul>${items}</ul>`;
  });
  value = value.replace(/((?:^[ \t]*\d+\. .+$(?:\n|$))+)/gm, group => {
    const items = group.trim().split('\n').map(line => `<li>${line.replace(/^[ \t]*\d+\. /, '')}</li>`).join('');
    return `<ol>${items}</ol>`;
  });

  // Paragraphs
  value = value.split(/\n{2,}/).map(part => {
    const trimmed = part.trim();
    if (!trimmed) return '';
    if (codeOnlyRe.test(trimmed)) return trimmed;
    if (/^<(h[1-3]|ul|ol|blockquote|pre|div|table|hr|img)/.test(trimmed)) return trimmed;
    return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
  }).filter(Boolean).join('\n');

  // Restore inline code (escape ONCE)
  value = value.replace(inlRe, (_m, index) => `<code class="inline-code">${escapeHtml(inlineItems[Number(index)] || '')}</code>`);

  // Restore code blocks (escape ONCE for display, keep RAW in state.codeBlocks for copy/save)
  value = value.replace(codeRe, (_m, index) => {
    const item = codeItems[Number(index)];
    if (!item) return '';
    state.codeBlocks.set(item.key, item);
    return `<div class="code-block"><div class="code-block-head"><span class="code-lang">${escapeHtml(item.language)}</span><div class="code-block-actions"><button type="button" data-code-copy="${escapeHtml(item.key)}">Copy</button><button type="button" data-code-save="${escapeHtml(item.key)}">Save as file</button></div></div><pre><code>${escapeHtml(item.code)}</code></pre></div>`;
  });

  return value;
}

function providerName(id) {
  if (id === 'custom' && state.byokKeys?.custom?.label) return state.byokKeys.custom.label;
  return ({ gemini: 'Gemini', groq: 'Groq', openrouter: 'OpenRouter', cloudflare: 'Workers AI', custom: 'Custom API' })[id] || id;
}

function parseFallbackInfo(message) {
  if (message.fallbackInfo && typeof message.fallbackInfo === 'object') return message.fallbackInfo;
  if (!message.fallback_json) return null;
  try {
    const parsed = JSON.parse(message.fallback_json);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function renderFallbackBanner(message) {
  if (message.role !== 'assistant') return '';
  const info = parseFallbackInfo(message);
  if (!info) return '';
  const attempts = Array.isArray(info.attempts) ? info.attempts : [];
  const firstFail = attempts[0];
  const isVisionRoute = Boolean(info.routingNote && !attempts.length);
  const actualLabel = `${info.actualProviderName || providerName(info.actualProvider || message.provider)} (${info.actualModel || message.model || ''})`;
  const requestedLabel = `${info.requestedProviderName || providerName(info.requestedProvider)} (${info.requestedModel || ''})`;

  let headline = '';
  if (firstFail) {
    headline = `<strong>Fallback used:</strong> ${escapeHtml(firstFail.providerName || providerName(firstFail.provider))} (${escapeHtml(firstFail.model)}) failed — ${escapeHtml(firstFail.reason || 'Error')}. Answered by <strong>${escapeHtml(actualLabel)}</strong>.`;
  } else if (info.routingNote) {
    headline = `<strong>${escapeHtml(isVisionRoute ? 'Smart routing:' : 'Switched model:')}</strong> ${escapeHtml(info.routingNote)} Answered by <strong>${escapeHtml(actualLabel)}</strong>.`;
  } else {
    headline = `<strong>Switched:</strong> Requested ${escapeHtml(requestedLabel)}, answered by <strong>${escapeHtml(actualLabel)}</strong>.`;
  }

  const hasKeyIssue = attempts.some(a => [401, 402, 403, 413, 429].includes(Number(a.status)));
  const attemptsHtml = attempts.length
    ? `<details class="fallback-attempts"><summary>Why ${attempts.length === 1 ? 'the first model' : `${attempts.length} attempts`} failed</summary>${attempts.map(a => `<div class="fallback-attempt-row">• ${escapeHtml(a.providerName || providerName(a.provider))} / ${escapeHtml(a.model)}${a.keySource === 'byok' ? ' [your key]' : ''}: ${escapeHtml(a.reason || `HTTP ${a.status}`)}</div>`).join('')}</details>`
    : '';

  return `<div class="fallback-banner${isVisionRoute ? ' is-vision-route' : ''}" role="note">
    <div class="fallback-banner-head">
      <div class="fallback-banner-text">${isVisionRoute ? ICONS.image : ICONS.warn}<span>${headline}</span></div>
      ${hasKeyIssue ? `<div class="fallback-banner-actions"><button type="button" data-open-keys="1">Paste API key</button></div>` : ''}
    </div>
    ${attemptsHtml}
  </div>`;
}

function renderGeneratedImages(attachments) {
  const imgs = (attachments || []).filter(a => a?.kind === 'generated_image' && a?.url);
  if (!imgs.length) return '';
  return imgs.map(img => {
    const src = `${img.url}${img.url.includes('?') ? '&' : '?'}inline=1`;
    return `<div class="generated-image-card">
      <button type="button" class="generated-image-btn" data-lightbox-src="${escapeHtml(src)}" data-lightbox-alt="${escapeHtml(img.prompt || img.name || 'Generated image')}">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(img.prompt || img.name || 'Generated image')}" loading="lazy" />
      </button>
      <div class="generated-image-foot">
        <span>Saved in Project Files · ${escapeHtml(img.name || 'image')}</span>
        <div class="generated-image-actions">
          <a href="${escapeHtml(img.url)}" download="${escapeHtml(img.name || 'image.png')}">Download</a>
          ${img.prompt ? `<button type="button" data-copy-text="${escapeHtml(img.prompt)}">Copy prompt</button>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function fileBadgeInfo(file = {}) {
  const rawExt = String(file.format || '').toLowerCase()
    || String(file.name || '').split('.').pop().toLowerCase()
    || 'file';
  const ext = rawExt.replace(/[^a-z0-9]/g, '').slice(0, 6) || 'file';
  if (ext === 'pdf') return { label: 'PDF', cls: 'pdf' };
  if (ext === 'zip') return { label: 'ZIP', cls: 'zip' };
  if (ext === 'csv' || ext === 'tsv') return { label: ext.toUpperCase(), cls: 'csv' };
  if (ext === 'json') return { label: 'JSON', cls: 'json' };
  if (ext === 'html' || ext === 'htm') return { label: 'HTML', cls: 'html' };
  if (ext === 'md' || ext === 'markdown') return { label: 'MD', cls: 'md' };
  if (ext === 'txt' || ext === 'log') return { label: ext.toUpperCase(), cls: 'txt' };
  if (['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'py', 'java', 'c', 'cpp', 'cs', 'go', 'rs', 'php', 'rb', 'sh', 'sql', 'css', 'xml', 'yaml', 'yml', 'toml', 'svg'].includes(ext)) {
    return { label: ext.toUpperCase(), cls: 'code' };
  }
  return { label: ext.toUpperCase(), cls: 'doc' };
}

function renderGeneratedFiles(attachments) {
  const files = (attachments || []).filter(a => a?.kind === 'generated_file' && (a?.downloadUrl || a?.url));
  if (!files.length) return '';
  const cards = files.map(file => {
    const url = file.downloadUrl || file.url;
    const name = file.name || 'download';
    const badge = fileBadgeInfo(file);
    const metaParts = [formatSize(Number(file.size) || 0)];
    if (Number.isFinite(Number(file.entryCount)) && Number(file.entryCount) > 0) {
      metaParts.push(`${file.entryCount} file${Number(file.entryCount) === 1 ? '' : 's'}`);
    }
    const metaText = metaParts.join(' · ');
    return `<div class="file-card" role="group" aria-label="${escapeHtml(name)}">
      <span class="file-card-badge ${escapeHtml(badge.cls)}" aria-hidden="true">${escapeHtml(badge.label)}</span>
      <div class="file-card-info">
        <strong title="${escapeHtml(name)}">${escapeHtml(name)}</strong>
        <small>${escapeHtml(metaText)}</small>
      </div>
      <div class="file-card-actions">
        <a class="subtle-button file-card-download" href="${escapeHtml(url)}" download="${escapeHtml(name)}" aria-label="Download ${escapeHtml(name)}">
          ${ICONS.download}
          <span>Download</span>
        </a>
      </div>
    </div>`;
  }).join('');
  return `<div class="generated-files">${cards}</div>`;
}

function upsertGeneratedFileAttachment(message, fileObj) {
  if (!message || !fileObj) return;
  let current = [];
  try { current = JSON.parse(message.attachments_json || '[]'); } catch { current = []; }
  if (!Array.isArray(current)) current = [];
  const exists = current.some(a => a?.id && fileObj.id && a.id === fileObj.id);
  if (!exists) current.push(fileObj);
  message.attachments_json = JSON.stringify(current);
}

function messageHtml(message, index, total, previousAssistant = null, isNew = false) {
  const role = message.role;
  const label = role === 'user'
    ? 'You'
    : (message.errorCard
      ? (message.errorCard.attempts?.length > 1 ? 'All providers failed' : (message.errorCard.attempts?.[0]?.providerName || (message.provider ? providerName(message.provider) : 'AI assistant')))
      : (message.provider ? providerName(message.provider) : 'AI assistant'));
  const visibleContent = role === 'user' ? getVisibleUserContent(message.content || '') : (message.content || '');
  let content = renderMarkdown(visibleContent, message.id || `msg-${index}`);
  if (role === 'assistant' && message.streaming) {
    content = visibleContent
      ? `${content}<span class="streaming-cursor" aria-label="Generating"></span>`
      : '<div class="typing-indicator" aria-label="Thinking"><i></i><i></i><i></i></div>';
  }
  let attachments = [];
  try { attachments = JSON.parse(message.attachments_json || '[]'); } catch { attachments = []; }
  const generatedHtml = role === 'assistant' ? renderGeneratedImages(attachments) : '';
  const generatedFilesHtml = role === 'assistant' ? renderGeneratedFiles(attachments) : '';
  const regularAttachments = attachments.filter(a => a?.kind !== 'generated_image' && a?.kind !== 'generated_file');
  const filesHtml = regularAttachments.length
    ? `<div class="message-attachments">${regularAttachments.map(a => `<span class="attachment-chip">${ICONS.file}<span class="chip-name">${escapeHtml(a.name || 'Attachment')}</span></span>`).join('')}</div>`
    : '';
  const meta = role === 'assistant' && message.model ? `<small>${escapeHtml(message.model)}</small>` : '';
  const keyInfo = parseFallbackInfo(message);
  const keyBadge = role === 'assistant' && (message.keySource === 'byok' || keyInfo?.keySource === 'byok')
    ? `<span class="key-source-pill">Your key</span>`
    : '';
  const modelDot = role === 'assistant' ? `<span class="model-dot-inline" aria-hidden="true"></span>` : '';
  const statusLabel = message.syncPending ? 'Partial reply · waiting for save confirmation' : 'Partial reply · interrupted';
  const status = role === 'assistant' && message.status === 'interrupted' ? `<span class="message-status">${statusLabel}</span>` : '';
  const isLastAssistant = role === 'assistant' && index === total - 1 && !state.sending && !message.streaming;
  const isSpeaking = state.speakingMessageId && state.speakingMessageId === message.id;

  const fallbackBanner = renderFallbackBanner(message);
  const handoffHtml = !fallbackBanner && role === 'assistant' && previousAssistant?.provider && message.provider && (previousAssistant.provider !== message.provider || (previousAssistant.model && message.model && previousAssistant.model !== message.model))
    ? `<div class="handoff-divider" role="note">handed off to ${escapeHtml(providerName(message.provider))}${message.model ? ` · ${escapeHtml(message.model)}` : ''}</div>`
    : '';

  const errorCardHtml = message.errorCard
    ? `<div class="error-action-card" role="alert">
        <span class="error-title">Could not generate reply</span>
        <span>${escapeHtml(message.errorCard.message)}</span>
        ${Array.isArray(message.errorCard.attempts) && message.errorCard.attempts.length
          ? `<details class="fallback-attempts" open><summary>All ${message.errorCard.attempts.length} attempted model${message.errorCard.attempts.length === 1 ? '' : 's'} failed</summary>${message.errorCard.attempts.map(a => `<div class="fallback-attempt-row">• ${escapeHtml(a.providerName || providerName(a.provider))} / ${escapeHtml(a.model)}${a.keySource === 'byok' ? ' [your key]' : ''}: ${escapeHtml(a.reason || `HTTP ${a.status}`)}</div>`).join('')}</details>`
          : ''}
        <div class="error-action-buttons">
          <button type="button" class="subtle-button" data-retry-prompt="${escapeHtml(message.errorCard.prompt || '')}">Retry</button>
          <button type="button" class="subtle-button" data-open-keys="1">Paste your own API key</button>
          <button type="button" class="subtle-button" data-open-model-picker="1">Switch model</button>
        </div>
      </div>`
    : '';

  const actions = role === 'user'
    ? `<div class="message-actions">
        <button type="button" data-copy-message="${escapeHtml(message.id || '')}">${ICONS.copy}<span>Copy</span></button>
        ${!state.sending && message.id && !message.id.startsWith('pending-') && !message.id.startsWith('guest-') ? `<button type="button" data-edit-message="${escapeHtml(message.id)}">${ICONS.edit}<span>Edit</span></button>` : ''}
      </div>`
    : !message.streaming && !message.errorCard
      ? `<div class="message-actions">
          <button type="button" data-copy-message="${escapeHtml(message.id || '')}">${ICONS.copy}<span>Copy</span></button>
          <button type="button" class="${isSpeaking ? 'speaking' : ''}" data-read-message="${escapeHtml(message.id || '')}">${ICONS.volume}<span>${isSpeaking ? 'Stop reading' : 'Read aloud'}</span></button>
          ${isLastAssistant ? `<button type="button" data-regenerate-message="${escapeHtml(message.id || '')}">${ICONS.refresh}<span>Regenerate</span></button>` : ''}
        </div>`
      : '';

  const avatar = role === 'user' ? 'U' : ICONS.brain;
  return `${handoffHtml}<article class="message-row ${role}${isNew ? ' is-new' : ''}" data-message-id="${escapeHtml(message.id || '')}">
    <div class="message-avatar" aria-hidden="true">${avatar}</div>
    <div class="message-content">
      <div class="message-meta">${modelDot}${escapeHtml(label)}${meta}${keyBadge}${status}</div>
      ${fallbackBanner}
      ${errorCardHtml || `<div class="message-bubble">${content}</div>`}
      ${generatedHtml}
      ${generatedFilesHtml}
      ${filesHtml}
      ${actions}
    </div>
  </article>`;
}

function renderWelcome() {
  // Guests see the original hero welcome screen; logged-in users see the minimal greeting.
  if (!state.authenticated && state.authRequired) {
    const modelObj = state.models.find(m => m.id === state.selectedModel);
    const activeLabel = modelObj?.name || (state.selectedModel ? state.selectedModel : providerName(state.selectedProvider));
    const stops = ['Groq', 'Gemini', 'OpenRouter', 'Workers AI'];
    const activeProviderName = providerName(state.selectedProvider);
    const chainHtml = stops.map((name, i) => {
      const isActive = name === activeProviderName || (i === 0 && !stops.includes(activeProviderName));
      const sep = i < stops.length - 1 ? '<span class="chain-sep" aria-hidden="true"></span>' : '';
      return `<li><span class="${isActive ? 'chain-active' : ''}">${name}</span>${sep}</li>`;
    }).join('');

    return `<div class="welcome">
      <div class="welcome-header-row">
        <div class="welcome-orb" aria-hidden="true">${ICONS.brain}</div>
        <ol class="model-chain" aria-label="Models that can share one conversation">${chainHtml}</ol>
      </div>
      <h1>One conversation. Every model.</h1>
      <p>Start with <span class="welcome-model-name">${escapeHtml(activeLabel)}</span>. If it hits a rate limit, AITHERIX hands the full conversation to the next available model and keeps your Project Brain in sync.</p>
      <div class="suggestion-grid">
        <button type="button" class="suggestion" data-suggestion="Help me plan a new software project. Ask only for the essential details, then create a practical step-by-step roadmap.">
          <span class="suggestion-icon">${ICONS.roadmap}</span>
          <span><strong>Plan a project</strong><small>Turn an idea into a clear build roadmap</small></span>
        </button>
        <button type="button" class="suggestion" data-suggestion="Review my code and help me find bugs, security issues and improvements. Ask me to attach the relevant files if needed.">
          <span class="suggestion-icon">${ICONS.code}</span>
          <span><strong>Review some code</strong><small>Find bugs, risks and cleaner patterns</small></span>
        </button>
        <button type="button" class="suggestion" data-suggestion="Explain this topic clearly, give practical examples and check my understanding with a short quiz.">
          <span class="suggestion-icon">${ICONS.learn}</span>
          <span><strong>Learn something</strong><small>Understand a concept step by step</small></span>
        </button>
        <button type="button" class="suggestion" data-suggestion="Help me research this question. Separate confirmed facts from assumptions and include useful source links where possible.">
          <span class="suggestion-icon">${ICONS.search}</span>
          <span><strong>Research a question</strong><small>Compare ideas and weigh trade-offs</small></span>
        </button>
      </div>
    </div>`;
  }
  return `<div class="welcome welcome-simple">
    <h1>What's on your mind today?</h1>
  </div>`;
}

function renderMessages() {
  state.codeBlocks.clear();
  state.tableData.clear();
  const host = $('#messages');
  if (!host) return;
  if (!state.messages.length) {
    host.innerHTML = renderWelcome();
    updateScrollButton();
    return;
  }
  const total = state.messages.length;
  let lastAssistant = null;
  host.innerHTML = state.messages.map((m, i) => {
    const html = messageHtml(m, i, total, lastAssistant, false);
    if (m.role === 'assistant') lastAssistant = m;
    return html;
  }).join('');
  updateScrollButton();
}

function appendSingleMessageRow(message, isNew = true) {
  const host = $('#messages');
  if (!host) return;
  if (host.querySelector('.welcome')) host.innerHTML = '';
  const idx = state.messages.length - 1;
  const prevAssistant = [...state.messages.slice(0, idx)].reverse().find(m => m.role === 'assistant') || null;
  host.insertAdjacentHTML('beforeend', messageHtml(message, idx, state.messages.length, prevAssistant, isNew));
  updateScrollButton();
}

function updateStreamingBubble(assistantMessage, prevHtmlCache = null) {
  const row = document.querySelector(`[data-message-id="${CSS.escape(assistantMessage.id)}"]`);
  if (!row) { appendSingleMessageRow(assistantMessage, true); return prevHtmlCache; }
  const bubble = row.querySelector('.message-bubble');
  const metaEl = row.querySelector('.message-meta');
  if (metaEl) {
    const label = assistantMessage.provider ? providerName(assistantMessage.provider) : 'AI assistant';
    const meta = assistantMessage.model ? `<small>${escapeHtml(assistantMessage.model)}</small>` : '';
    const keyBadge = assistantMessage.keySource === 'byok' ? `<span class="key-source-pill">Your key</span>` : '';
    const status = assistantMessage.status === 'interrupted'
      ? `<span class="message-status">${assistantMessage.syncPending ? 'Partial reply · waiting for save confirmation' : 'Partial reply · interrupted'}</span>`
      : '';
    const nextMeta = `<span class="model-dot-inline" aria-hidden="true"></span>${escapeHtml(label)}${meta}${keyBadge}${status}`;
    if (metaEl.innerHTML !== nextMeta) metaEl.innerHTML = nextMeta;
  }
  const existingBanner = row.querySelector('.fallback-banner');
  const desiredBannerHtml = renderFallbackBanner(assistantMessage);
  if (desiredBannerHtml && !existingBanner && bubble) {
    bubble.insertAdjacentHTML('beforebegin', desiredBannerHtml);
  }
  if (bubble) {
    const visibleContent = assistantMessage.content || '';
    let content = renderMarkdown(visibleContent, assistantMessage.id);
    if (assistantMessage.streaming) {
      content = visibleContent
        ? `${content}<span class="streaming-cursor" aria-label="Generating"></span>`
        : '<div class="typing-indicator" aria-label="Thinking"><i></i><i></i><i></i></div>';
    }
    if (prevHtmlCache !== null && prevHtmlCache === content) return prevHtmlCache;
    // Preserve horizontal scroll inside code blocks & tables while streaming so mobile never flickers.
    const savedScrolls = [...bubble.querySelectorAll('pre, .md-table-wrap')].map(el => el.scrollLeft);
    bubble.innerHTML = content;
    const nextScrollers = bubble.querySelectorAll('pre, .md-table-wrap');
    nextScrollers.forEach((el, i) => {
      if (savedScrolls[i]) el.scrollLeft = savedScrolls[i];
    });
    return content;
  }
  return prevHtmlCache;
}

function finalizeStreamingRow(assistantMessage) {
  const row = document.querySelector(`[data-message-id="${CSS.escape(assistantMessage.id)}"]`);
  if (!row) { renderMessages(); return; }
  const idx = state.messages.indexOf(assistantMessage);
  const prevAssistant = idx > 0 ? [...state.messages.slice(0, idx)].reverse().find(m => m.role === 'assistant') : null;
  row.outerHTML = messageHtml(assistantMessage, idx >= 0 ? idx : state.messages.length - 1, state.messages.length, prevAssistant, false);
  updateScrollButton();
}

// Sidebar and navigation
function renderProjects() {
  const shown = visibleProjects();
  $('#project-list').innerHTML = shown.map(project => {
    const isActive = project.id === state.activeProject?.id;
    return `<div class="project-row-wrap ${isActive ? 'active' : ''}">
      <button type="button" class="project-row ${isActive ? 'active' : ''}" data-project="${escapeHtml(project.id)}">
        <span class="row-dot" aria-hidden="true"></span>
        <span class="row-name">${escapeHtml(project.name)}</span>
      </button>
      <div class="row-actions">
        <button type="button" class="mini-icon-button" data-edit-project="${escapeHtml(project.id)}" title="Edit project" aria-label="Edit ${escapeHtml(project.name)}">${ICONS.edit}</button>
      </div>
    </div>`;
  }).join('') || '<div class="empty-note">No projects</div>';

  const activeShown = state.activeProject && !isHiddenProject(state.activeProject) ? state.activeProject : null;
  const slashEl = $('#crumb-slash');
  const nameEl = $('#active-project-name');
  if (activeShown) {
    slashEl?.classList.remove('hidden');
    if (nameEl) { nameEl.textContent = activeShown.name; nameEl.classList.remove('hidden'); }
  } else {
    slashEl?.classList.add('hidden');
    if (nameEl) { nameEl.textContent = ''; nameEl.classList.add('hidden'); }
  }
}

function getSortedConversations(list) {
  const arr = [...list];
  if (state.chatSort === 'created') {
    return arr.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }
  if (state.chatSort === 'manual') {
    const orderMap = new Map(state.chatManualOrder.map((id, i) => [id, i]));
    return arr.sort((a, b) => {
      const ia = orderMap.has(a.id) ? orderMap.get(a.id) : Number.MAX_SAFE_INTEGER;
      const ib = orderMap.has(b.id) ? orderMap.get(b.id) : Number.MAX_SAFE_INTEGER;
      if (ia !== ib) return ia - ib;
      return new Date(b.updated_at || b.created_at || 0).getTime() - new Date(a.updated_at || a.created_at || 0).getTime();
    });
  }
  return arr.sort((a, b) => new Date(b.updated_at || b.created_at || 0).getTime() - new Date(a.updated_at || a.created_at || 0).getTime());
}

function syncSortMenuUi() {
  $$('#chat-sort-menu [data-chat-sort]').forEach(btn => {
    const active = btn.dataset.chatSort === state.chatSort;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-checked', String(active));
  });
}

const DRAG_GRIP_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.2"/><circle cx="10.5" cy="3.5" r="1.2"/><circle cx="5.5" cy="8" r="1.2"/><circle cx="10.5" cy="8" r="1.2"/><circle cx="5.5" cy="12.5" r="1.2"/><circle cx="10.5" cy="12.5" r="1.2"/></svg>';

function renderChats() {
  syncSortMenuUi();
  const list = getSortedConversations(state.conversations);
  const isManual = state.chatSort === 'manual';
  $('#chat-list').innerHTML = list.map(chat => {
    const isActive = chat.id === state.activeConversation?.id;
    const dragHandle = isManual
      ? `<span class="chat-drag-handle" data-drag-chat="${escapeHtml(chat.id)}" title="Drag to reorder" aria-label="Drag to reorder">${DRAG_GRIP_SVG}</span>`
      : '';
    return `<div class="chat-row-wrap ${isActive ? 'active' : ''}${isManual ? ' manual-sortable' : ''}" data-chat-wrap="${escapeHtml(chat.id)}">
      ${dragHandle}
      <button type="button" class="chat-row ${isActive ? 'active' : ''}" data-chat="${escapeHtml(chat.id)}">
        <span class="row-icon" aria-hidden="true">${ICONS.chat}</span>
        <span class="row-name">${escapeHtml(chat.title || 'New chat')}</span>
      </button>
      <div class="chat-row-actions">
        <button type="button" class="mini-icon-button" data-rename-chat="${escapeHtml(chat.id)}" title="Rename chat" aria-label="Rename conversation">${ICONS.edit}</button>
        <button type="button" class="mini-icon-button danger" data-delete-chat="${escapeHtml(chat.id)}" title="Delete chat" aria-label="Delete conversation">${ICONS.trash}</button>
      </div>
    </div>`;
  }).join('') || '<div class="empty-note">Your conversations will appear here.</div>';
}

function modelTags(model) {
  const caps = model?.capabilities || {};
  const tags = [];
  if (caps.imageGen || model?.kind === 'image') tags.push('Image Gen');
  else if (caps.vision) tags.push('Vision');
  if (caps.reasoning) tags.push('Reasoning');
  return tags;
}

function renderModelCapSummary() {
  const host = $('#model-cap-summary');
  if (!host) return;
  const model = currentModel();
  const caps = model?.capabilities || {};
  const badges = [];
  if (caps.imageGen || model?.kind === 'image') badges.push('<span class="cap-badge image">Creates images</span>');
  if (caps.vision) badges.push('<span class="cap-badge vision">Reads images</span>');
  if (caps.reasoning) badges.push('<span class="cap-badge reasoning">Reasoning</span>');
  if (!caps.vision && !caps.imageGen && model?.id) badges.push('<span class="cap-badge">Text only (auto-routes images)</span>');
  if (model?.maxTokens) badges.push(`<span class="cap-badge">max ${model.maxTokens} tok</span>`);
  host.innerHTML = badges.join('');
}

async function ensureVisionModelForAttachment() {
  const hasImage = state.attached.some(a => a.dataUrl && /^image\/(png|jpeg|jpg|webp|gif)$/i.test(String(a.type || '')));
  if (!hasImage) return;
  const active = currentModel();
  if (active?.capabilities?.vision) return;

  const previousName = active?.name || state.selectedModel || 'Current model';
  // Prefer a vision-capable model on the currently selected provider first.
  const sameProviderVision = state.models.find(m => m.capabilities?.vision && m.kind !== 'image');
  if (sameProviderVision) {
    state.selectedModel = sameProviderVision.id;
    renderModelSelectOptions();
    if (!getFilteredModels().length && state.capFilter !== 'all') {
      toast(`No ${state.capFilter === 'vision' ? 'vision' : 'image-generation'} models listed for ${providerName(state.selectedProvider)}. Auto-routing will pick one for you.`, 'ok');
    }
    renderEfforts();
    updateModelPickerLabel();
    saveModelPrefs();
    toast(`Switched from ${previousName} to ${sameProviderVision.name || sameProviderVision.id} to read your image.`);
    return;
  }

  // Otherwise switch to the first configured provider that offers a vision model.
  const order = ['gemini', 'groq', 'openrouter', 'cloudflare'].filter(p => p !== state.selectedProvider);
  for (const pid of order) {
    if (!state.providers.some(p => p.id === pid && p.configured)) continue;
    try {
      const paidParam = state.showPaidModels ? '&includePaid=1' : '';
      const data = await api(`/api/models?provider=${encodeURIComponent(pid)}${paidParam}`);
      const list = data.models || [];
      const visionModel = list.find(m => m.capabilities?.vision && m.kind !== 'image');
      if (visionModel) {
        state.selectedProvider = pid;
        state.models = list;
        state.selectedModel = visionModel.id;
        const provSelect = $('#provider-select');
        if (provSelect) provSelect.value = pid;
        renderModelSelectOptions();
        renderEfforts();
        updateModelPickerLabel();
        saveModelPrefs();
        toast(`Switched from ${previousName} to ${providerName(pid)} · ${visionModel.name || visionModel.id} to read your image.`);
        return;
      }
    } catch { /* try next provider */ }
  }
}

function updateVisionRouteHint() {
  const host = $('#vision-route-hint');
  if (!host) return;
  const hasImage = state.attached.some(a => a.dataUrl && /^image\/(png|jpeg|jpg|webp|gif)$/i.test(String(a.type || '')));
  if (!hasImage) {
    host.classList.add('hidden');
    host.textContent = '';
    return;
  }
  const model = currentModel();
  const canRead = Boolean(model?.capabilities?.vision);
  host.classList.remove('hidden');
  host.classList.toggle('warn', !canRead);
  host.textContent = canRead
    ? `✓ ${model.name || model.id} supports reading your attached image.`
    : `${model.name || model.id} is text-only — AITHERIX will automatically route this message to a vision-capable model (e.g. Gemini Flash, Qwen 3.8 Vision, or Llama 3.2 Vision).`;
}

function getFilteredModels() {
  if (state.capFilter === 'vision') return state.models.filter(m => m.capabilities?.vision);
  if (state.capFilter === 'image') return state.models.filter(m => m.capabilities?.imageGen || m.kind === 'image');
  return state.models;
}

function renderModelSelectOptions() {
  const listEl = $('#model-list');
  if (!listEl) return;
  const filtered = getFilteredModels();
  const baseList = filtered.length ? filtered : state.models;
  if (filtered.length && !filtered.some(m => m.id === state.selectedModel)) {
    state.selectedModel = filtered[0].id;
  }

  const filterInput = $('#model-filter-input');
  if (filterInput) filterInput.classList.toggle('hidden', baseList.length < 7);
  const q = state.modelFilter.trim().toLowerCase();
  const visible = q
    ? baseList.filter(m => `${m.name || ''} ${m.id || ''}`.toLowerCase().includes(q))
    : baseList;

  const countEl = $('#model-list-count');
  if (countEl) countEl.textContent = visible.length ? `${visible.length} model${visible.length === 1 ? '' : 's'}` : '';

  if (!visible.length) {
    listEl.innerHTML = '<div class="model-list-empty">No matching models.</div>';
  } else {
    listEl.innerHTML = visible.map(model => {
      const active = model.id === state.selectedModel;
      const tags = modelTags(model);
      if (model.tier === 'paid') tags.push('Paid');
      const badgesHtml = tags.map(tag => {
        const cls = tag === 'Vision' ? 'vision' : (tag === 'Image Gen' ? 'image' : (tag === 'Reasoning' ? 'reasoning' : (tag === 'Paid' ? 'paid' : '')));
        return `<span class="model-item-badge ${cls}">${escapeHtml(tag)}</span>`;
      }).join('');
      const showSub = model.name && model.id && model.name !== model.id;
      return `<button type="button" class="model-list-item${active ? ' active' : ''}" role="option" aria-selected="${active}" data-select-model="${escapeHtml(model.id)}">
        <span class="model-item-main">
          <span class="model-item-name">${escapeHtml(model.name || model.id)}</span>
          ${showSub ? `<span class="model-item-id">${escapeHtml(model.id)}</span>` : ''}
        </span>
        <span class="model-item-meta">${badgesHtml}${active ? `<span class="model-item-check" aria-hidden="true">${ICONS.check}</span>` : ''}</span>
      </button>`;
    }).join('');
  }

  renderModelCapSummary();
  updateVisionRouteHint();
}

function updateModelPickerLabel() {
  const label = $('#model-picker-label');
  const dot = $('#model-picker-dot');
  const configured = state.providers.filter(p => p.configured);
  if (label) {
    const modelObj = state.models.find(m => m.id === state.selectedModel);
    const rawName = modelObj?.name || state.selectedModel || 'Select model';
    const shortName = rawName.length > 26 ? `${rawName.slice(0, 24)}…` : rawName;
    label.textContent = configured.length
      ? `${providerName(state.selectedProvider)} · ${shortName}`
      : 'No providers';
  }
  if (dot) dot.classList.toggle('warning', configured.length === 0);
  updateEffortPickerButton();
}

function positionModelPopover() {
  const popover = $('#model-popover');
  if (!popover || popover.classList.contains('hidden')) return;
  if (window.innerWidth <= 760) {
    // Keep the mobile sheet strictly between the topbar and footer (and above the soft keyboard).
    const topbarBottom = $('.topbar')?.getBoundingClientRect().bottom || 54;
    const footerTop = $('.app-footer')?.getBoundingClientRect().top || window.innerHeight;
    const vv = window.visualViewport;
    const vvBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const safeBottom = Math.min(footerTop, vvBottom);
    const gap = 8;
    const top = Math.max(8, Math.ceil(topbarBottom + gap));
    const maxH = Math.max(200, Math.floor(safeBottom - top - gap));
    popover.style.top = `${top}px`;
    popover.style.bottom = 'auto';
    popover.style.maxHeight = `${maxH}px`;
    popover.style.height = 'auto';
    return;
  }
  popover.style.top = '';
  popover.style.bottom = '';
  const topbarBottom = $('.topbar')?.getBoundingClientRect().bottom || 56;
  const zoneTop = $('.composer-zone')?.getBoundingClientRect().top;
  const composerTop = $('#composer-form')?.getBoundingClientRect().top || window.innerHeight - 110;
  const anchorTop = Number.isFinite(zoneTop) && zoneTop < composerTop ? zoneTop : composerTop;
  const available = Math.max(280, Math.floor(anchorTop - topbarBottom - 10));
  popover.style.maxHeight = `${Math.min(available, 720)}px`;
  popover.style.height = '';
}

function openModelPopover() {
  closeEffortPopover();
  const popover = $('#model-popover');
  const btn = $('#model-picker-btn');
  if (!popover || !btn) return;
  popover.classList.remove('hidden');
  btn.setAttribute('aria-expanded', 'true');
  positionModelPopover();
  const activeItem = popover.querySelector('.model-list-item.active');
  if (activeItem) activeItem.scrollIntoView({ block: 'nearest' });
}

function closeModelPopover() {
  const popover = $('#model-popover');
  const btn = $('#model-picker-btn');
  if (!popover || !btn) return;
  popover.classList.add('hidden');
  btn.setAttribute('aria-expanded', 'false');
}

function toggleModelPopover() {
  const popover = $('#model-popover');
  if (!popover) return;
  if (popover.classList.contains('hidden')) openModelPopover();
  else closeModelPopover();
}

const EFFORT_SHORT = { auto: 'Auto', minimal: 'Min', low: 'Low', medium: 'Med', high: 'High', xhigh: 'XHigh', max: 'Max' };
const EFFORT_FULL = { auto: 'Auto · default', minimal: 'Minimal', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max' };
const EFFORT_DESC = {
  auto: 'Let the provider decide',
  minimal: 'Fastest, lightest thinking',
  low: 'Quick reasoning',
  medium: 'Balanced depth and speed',
  high: 'Deeper reasoning',
  xhigh: 'Extended thinking',
  max: 'Maximum reasoning effort',
};

function updateEffortPickerButton() {
  const btn = $('#effort-picker-btn');
  const label = $('#effort-picker-label');
  if (!btn || !label) return;
  const efforts = currentModel().efforts || [];
  if (!efforts.length) {
    btn.classList.add('hidden');
    closeEffortPopover();
    return;
  }
  btn.classList.remove('hidden');
  label.textContent = EFFORT_SHORT[state.effort] || state.effort || 'Auto';
}

function openEffortPopover() {
  const efforts = currentModel().efforts || [];
  if (!efforts.length) return;
  closeModelPopover();
  const popover = $('#effort-popover');
  const btn = $('#effort-picker-btn');
  if (!popover || !btn) return;
  popover.classList.remove('hidden');
  btn.setAttribute('aria-expanded', 'true');
  // Align right edge of effort popover near the effort button on the right side of the composer.
  const zoneRect = btn.closest('.composer-zone')?.getBoundingClientRect();
  const btnRect = btn.getBoundingClientRect();
  if (zoneRect) {
    const right = Math.max(0, Math.min(zoneRect.right - btnRect.right, zoneRect.width - popover.offsetWidth));
    popover.style.left = 'auto';
    popover.style.right = `${right}px`;
  }
}

function closeEffortPopover() {
  const popover = $('#effort-popover');
  const btn = $('#effort-picker-btn');
  if (!popover || !btn) return;
  popover.classList.add('hidden');
  btn.setAttribute('aria-expanded', 'false');
}

function toggleEffortPopover() {
  const popover = $('#effort-popover');
  if (!popover) return;
  if (popover.classList.contains('hidden')) openEffortPopover();
  else closeEffortPopover();
}

function renderProviderSelect() {
  const select = $('#provider-select');
  const configured = state.providers.filter(p => p.configured);
  if (!state.providers.find(p => p.id === state.selectedProvider && p.configured) && configured.length) {
    state.selectedProvider = configured[0].id;
  }
  select.innerHTML = state.providers.map(provider => {
    const tag = provider.byokPreferred ? ' · Your key' : (provider.byokConfigured && !provider.serverConfigured ? ' · Your key' : (provider.configured ? '' : ' · Not connected'));
    return `<option value="${escapeHtml(provider.id)}" ${provider.id === state.selectedProvider ? 'selected' : ''} ${!provider.configured ? 'disabled' : ''}>${escapeHtml(provider.name + tag)}</option>`;
  }).join('');
  const statusEl = $('#provider-status');
  if (statusEl) {
    statusEl.className = `provider-status ${configured.length ? 'ready' : 'warning'}`;
    statusEl.innerHTML = `<i></i><span>${configured.length} ready</span>`;
  }
  select.value = state.selectedProvider;
  updateModelPickerLabel();
}

function saveModelPrefs() {
  try {
    localStorage.setItem('aitherix-prefs', JSON.stringify({
      provider: state.selectedProvider,
      model: state.selectedModel,
      effort: state.effort,
    }));
  } catch { /* ignore quota errors */ }
}

function loadModelPrefs() {
  try {
    return JSON.parse(localStorage.getItem('aitherix-prefs') || '{}') || {};
  } catch {
    return {};
  }
}

async function loadModels(provider, preserve = false, preferredModel = '') {
  const listEl = $('#model-list');
  if (listEl) listEl.innerHTML = '<div class="model-list-empty">Loading models…</div>';
  state.modelFilter = '';
  const filterInput = $('#model-filter-input');
  if (filterInput) filterInput.value = '';
  try {
    const paidParam = state.showPaidModels ? '&includePaid=1' : '';
    const data = await api(`/api/models?provider=${encodeURIComponent(provider)}${paidParam}`);
    state.models = data.models || [];
  } catch (error) {
    state.models = [];
    toast(error.message, 'error');
  }
  if (!state.models.length) {
    state.models = [{ id: '', name: `No ${providerName(provider)} models available`, efforts: [], defaultEffort: 'auto' }];
  }
  const desired = preferredModel || (preserve ? state.selectedModel : '');
  if (desired && state.models.some(m => m.id === desired)) {
    state.selectedModel = desired;
  } else if (provider === 'groq') {
    const preferredGroq = state.models.find(m => m.id === 'openai/gpt-oss-120b')
      || state.models.find(m => m.id === 'openai/gpt-oss-20b')
      || state.models.find(m => /^openai\//i.test(m.id));
    state.selectedModel = (preferredGroq || state.models[0]).id;
  } else {
    state.selectedModel = state.models[0].id;
  }

  renderModelSelectOptions();
  renderEfforts();
  updateModelPickerLabel();
  saveModelPrefs();
  if (!state.messages.length) renderMessages();
}

function currentModel() {
  return state.models.find(model => model.id === state.selectedModel) || { efforts: [], defaultEffort: 'auto' };
}

function renderEfforts() {
  const model = currentModel();
  const popover = $('#effort-popover');
  const efforts = model.efforts || [];
  if (!efforts.length) {
    state.effort = 'auto';
    if (popover) popover.innerHTML = '';
    updateEffortPickerButton();
    return;
  }
  const options = ['auto', ...efforts];
  if (!options.includes(state.effort)) state.effort = model.defaultEffort || 'auto';
  if (popover) {
    popover.innerHTML = `<div class="effort-popover-head">Thinking effort</div>` + options.map(value => {
      const active = value === state.effort;
      return `<button type="button" class="effort-option${active ? ' active' : ''}" role="option" aria-selected="${active}" data-select-effort="${escapeHtml(value)}">
        <span><strong>${escapeHtml(EFFORT_FULL[value] || value)}</strong><small>${escapeHtml(EFFORT_DESC[value] || '')}</small></span>
        ${active ? `<span class="model-item-check" aria-hidden="true">${ICONS.check}</span>` : ''}
      </button>`;
    }).join('');
  }
  updateEffortPickerButton();
}

function setView(view) {
  if (view !== 'chat' && isGuestMode()) {
    closeMobileSidebar();
    showLoginScreen(`Log in or sign up to access ${view === 'files' ? 'project files' : 'Project Brain'}.`);
    return;
  }
  state.view = view;
  if (view !== 'chat') $('.topbar')?.classList.remove('topbar-hidden');
  ['chat', 'files', 'memory'].forEach(name => {
    $(`#${name}-view`).classList.toggle('hidden', name !== view);
    $$(`[data-view="${name}"]`).forEach(button => button.classList.toggle('active', name === view));
  });
  if (view === 'files') loadFiles();
  if (view === 'memory') { loadMemory(); loadCheckpoints(); }
  updateScrollButton();
  closeMobileSidebar();
}

const SIDEBAR_OPEN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><rect x="3" y="3" width="6.5" height="18" rx="2" fill="currentColor" fill-opacity="0.18" stroke="none"/><line x1="9.5" y1="3" x2="9.5" y2="21"/></svg>';
const SIDEBAR_CLOSED_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="9.5" y1="3" x2="9.5" y2="21"/></svg>';

function syncSidebarButton(btn, isOpen, openLabel = 'Open sidebar', closeLabel = 'Collapse sidebar') {
  if (!btn) return;
  btn.setAttribute('aria-expanded', String(isOpen));
  btn.setAttribute('aria-label', isOpen ? closeLabel : openLabel);
  btn.title = isOpen ? closeLabel : openLabel;
  btn.innerHTML = isOpen ? SIDEBAR_OPEN_SVG : SIDEBAR_CLOSED_SVG;
}

function openMobileSidebar() {
  closeModelPopover();
  closeEffortPopover();
  $('#sidebar').classList.add('open');
  $('#mobile-scrim').classList.add('show');
  syncSidebarButton($('#open-sidebar'), true, 'Open sidebar', 'Close sidebar');
  syncSidebarButton($('#close-sidebar'), true, 'Open sidebar', 'Close sidebar');
}

function closeMobileSidebar() {
  $('#sidebar').classList.remove('open');
  $('#mobile-scrim').classList.remove('show');
  syncSidebarButton($('#open-sidebar'), false, 'Open sidebar', 'Close sidebar');
  syncSidebarButton($('#close-sidebar'), false, 'Open sidebar', 'Close sidebar');
}

function toggleDesktopSidebar() {
  const shell = $('#app');
  const collapsed = shell.classList.toggle('sidebar-collapsed');
  syncSidebarButton($('#toggle-sidebar'), !collapsed, 'Open sidebar', 'Collapse sidebar');
  localStorage.setItem('maw-sidebar-collapsed', String(collapsed));
}

function resetEditor() {
  if (state.activePreviewUrl) {
    URL.revokeObjectURL(state.activePreviewUrl);
    state.activePreviewUrl = null;
  }
  state.activeFile = null;
  state.fileContent = '';
  state.fileDirty = false;
  $('#editor-filename').textContent = 'Select a file';
  $('#editor-language').textContent = 'Plain text';
  $('#editor-status').textContent = '';
  $('#editor-file-dot')?.classList.remove('active', 'dirty');
  $('#code-editor').value = '';
  $('#code-editor').classList.add('hidden');
  $('#editor-preview').classList.add('hidden');
  $('#editor-preview').innerHTML = '';
  $('#editor-empty').classList.remove('hidden');
  $('#editor-empty').innerHTML = `<div class="empty-icon">{ }</div><h2>Your project files</h2><p>Choose a text or code file from the list, upload files, or create a new one.</p>`;
  $('#attach-file').disabled = true;
  $('#show-versions').disabled = true;
  $('#download-file').disabled = true;
  $('#delete-file').disabled = true;
  $('#save-file').disabled = true;
  $('#version-list').classList.add('hidden');
  $('#file-workspace').classList.remove('mobile-editor-open');
  updateLineCount();
}

// Data loading
async function refreshHealth() {
  state.health = await api('/api/health');
  state.providers = state.health.providers || [];
  renderProviderSelect();
}

async function loadProjects() {
  const data = await api('/api/projects');
  state.projects = data.projects || [];
  if (!state.activeProject || !state.projects.some(p => p.id === state.activeProject.id)) {
    state.activeProject = state.projects.find(p => !isHiddenProject(p)) || state.projects.find(isHiddenProject) || null;
  }
  renderProjects();
  if (state.activeProject) {
    await loadProjectData();
  } else {
    state.conversations = [];
    state.activeConversation = null;
    state.messages = [];
    state.files = [];
    renderChats();
    renderFileList();
    updateFileCount();
    renderMessages();
  }
}

async function loadProjectData() {
  if (!state.activeProject) return;
  const [chats, files, memory] = await Promise.all([
    api(`/api/projects/${state.activeProject.id}/conversations`),
    api(`/api/projects/${state.activeProject.id}/files`),
    api(`/api/projects/${state.activeProject.id}/memory`),
  ]);
  state.conversations = chats.conversations || [];
  state.files = files.files || [];
  state.memory = normalizeMemory(memory.memory);
  state.memoryDirty = false;
  fillMemoryForm();
  if (!state.activeConversation || !state.conversations.some(c => c.id === state.activeConversation.id)) {
    if (state.conversations.length) state.activeConversation = state.conversations[0];
    else await createConversation();
  }
  await loadConversationMessages();
  renderProjects();
  renderChats();
  renderFileList();
  updateFileCount();
}

function normalizeMemory(memory) {
  if (!memory) return { summary: '', currentTask: '', completed: [], decisions: [], nextSteps: [] };
  const parse = value => { try { return JSON.parse(value || '[]'); } catch { return []; } };
  return {
    summary: memory.summary || '',
    currentTask: memory.current_task || '',
    completed: parse(memory.completed_json),
    decisions: parse(memory.decisions_json),
    nextSteps: parse(memory.next_steps_json),
  };
}

async function createConversation() {
  stopReadAloud();
  if (!state.authenticated && state.authRequired) {
    state.activeConversation = null;
    state.messages = [];
    state.autoScroll = true;
    renderChats();
    renderMessages();
    return;
  }
  const project = await ensureActiveProject();
  const data = await api(`/api/projects/${project.id}/conversations`, { method: 'POST', body: '{}' });
  state.activeConversation = data.conversation;
  state.conversations.unshift(data.conversation);
  state.messages = [];
  state.autoScroll = true;
  renderProjects();
  renderChats();
  renderMessages();
}

async function loadConversationMessages() {
  if (!state.activeConversation) { state.messages = []; renderMessages(); return; }
  const data = await api(`/api/conversations/${state.activeConversation.id}/messages`);
  state.messages = data.messages || [];
  state.autoScroll = true;
  renderMessages();
  scrollToBottom(true);
}

async function loadProjectConversationsOnly() {
  const data = await api(`/api/projects/${state.activeProject.id}/conversations`);
  state.conversations = data.conversations || [];
  state.activeConversation = state.conversations.find(c => c.id === state.activeConversation?.id) || state.conversations[0] || state.activeConversation;
  renderChats();
}

async function waitForStoppedTurn(conversationId, assistantMessageId, userMessageId, timeoutMs = 25000) {
  if (!conversationId || (!assistantMessageId && !userMessageId)) return null;
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      const data = await api(`/api/conversations/${encodeURIComponent(conversationId)}/messages`);
      const messages = data.messages || [];
      const savedAssistant = assistantMessageId && messages.find(message => message.id === assistantMessageId);
      if (savedAssistant) return { messages, assistant: savedAssistant };

      // With no generated text, the Worker removes the unused user turn instead.
      const userTurnStillExists = userMessageId && messages.some(message => message.id === userMessageId);
      if (userMessageId && !userTurnStillExists) return { messages, assistant: null };
    } catch {
      // A brief read failure should not make us throw away the text already on screen.
    }
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  return null;
}

function updateFileCount() {
  const sidebarBadge = $('#sidebar-file-count');
  if (sidebarBadge) sidebarBadge.textContent = String(state.files.length);
}

// Streaming chat send & stop
function restoreComposerText(text) {
  const input = $('#prompt-input');
  if (!input || !text) return;
  if (input.value.trim()) return;
  input.value = text;
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 190)}px`;
  if (document.activeElement === document.body || document.activeElement === $('#send-button')) {
    input.focus();
  }
}

async function sendGuestMessage(text, { fromComposer = false, skipUserPersistUi = false } = {}) {
  if (state.sending || !text.trim()) return;
  if (getGuestCount() >= GUEST_MAX_MESSAGES) {
    showLoginScreen('Log in or sign up to continue chatting.');
    return;
  }
  const byokPayload = getByokPayload();
  if (fromComposer) {
    const input = $('#prompt-input');
    if (input) {
      input.value = '';
      input.style.height = 'auto';
    }
  }
  state.sending = true;
  state.autoScroll = true;
  state.abortController = new AbortController();
  setSaveStatus('working', 'Generating…');
  const sendBtn = $('#send-button');
  sendBtn.classList.add('stop-mode');
  sendBtn.type = 'button';
  sendBtn.title = 'Stop generating';
  sendBtn.setAttribute('aria-label', 'Stop generating');
  sendBtn.innerHTML = ICONS.stop;

  const history = state.messages
    .filter(m => (m.role === 'user' || m.role === 'assistant') && m.content)
    .slice(-10)
    .map(m => ({ role: m.role, content: m.content }));

  const pendingId = 'guest-' + Date.now();
  if (!skipUserPersistUi) {
    const userMessage = { id: pendingId, role: 'user', content: text, attachments_json: '[]' };
    state.messages.push(userMessage);
    appendSingleMessageRow(userMessage, true);
  }

  const assistantId = `${pendingId}-assistant`;
  const assistantMessage = {
    id: assistantId,
    role: 'assistant',
    content: '',
    provider: state.selectedProvider,
    model: state.selectedModel,
    streaming: true,
    attachments_json: '[]',
  };
  state.messages.push(assistantMessage);
  appendSingleMessageRow(assistantMessage, true);
  scrollToBottom(true);

  const updateGuestStreamBubble = () => {
    const bubble = $(`[data-message-id="${CSS.escape(assistantId)}"] .message-bubble`);
    if (bubble) bubble.innerHTML = renderMarkdown(assistantMessage.content || '', assistantId);
  };

  try {
    const reqHeaders = { 'content-type': 'application/json', 'accept': 'text/event-stream' };
    if (Object.keys(byokPayload).length) reqHeaders['x-aitherix-byok'] = JSON.stringify(byokPayload);
    const response = await fetch('/api/guest/chat/stream', {
      method: 'POST',
      credentials: 'same-origin',
      signal: state.abortController.signal,
      headers: reqHeaders,
      body: JSON.stringify({
        text,
        history,
        provider: state.selectedProvider,
        model: state.selectedModel,
        effort: state.effort,
        autoFallback: state.autoFallback,
        byokKeys: byokPayload,
      }),
    });

    if (response.status === 401) {
      const errData = await response.json().catch(() => ({}));
      state.messages = state.messages.filter(m => m.id !== pendingId && m.id !== assistantId);
      renderMessages();
      if (errData.requireAuth) {
        setGuestCount(GUEST_MAX_MESSAGES);
        showLoginScreen(errData.error || 'Log in or sign up to continue chatting.');
        return;
      }
      throw new Error(errData.error || 'Please log in to continue.');
    }
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Request failed (${response.status})`);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let currentEvent = '';
    let fullText = '';
    let streamErrored = false;
    let finalGuestCount = null;
    const consumeLine = rawLine => {
      const line = rawLine.trimEnd();
      if (line.startsWith('event:')) {
        currentEvent = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        let payload;
        try { payload = JSON.parse(line.slice(5).trim()); } catch { return; }
        if (currentEvent === 'meta') {
          if (payload.provider) assistantMessage.provider = payload.provider;
          if (payload.model) assistantMessage.model = payload.model;
        } else if (currentEvent === 'token') {
          fullText += payload.delta || '';
          assistantMessage.content = fullText;
          updateGuestStreamBubble();
          if (state.autoScroll) scrollToBottom();
        } else if (currentEvent === 'done') {
          if (payload.reply) fullText = payload.reply;
          assistantMessage.content = fullText;
          assistantMessage.streaming = false;
          if (Number.isFinite(payload.guestCount)) finalGuestCount = payload.guestCount;
          updateGuestStreamBubble();
        } else if (currentEvent === 'error') {
          streamErrored = true;
          throw new Error(payload.error || 'Could not generate a response.');
        }
      }
    };
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';
      for (const rawLine of lines) consumeLine(rawLine);
    }
    buffer += decoder.decode();
    if (buffer.trim()) consumeLine(buffer.trim());
    if (!fullText.trim() && !streamErrored) {
      throw new Error('No response was returned. Please try another model.');
    }
    if (Number.isFinite(finalGuestCount)) setGuestCount(finalGuestCount);
    assistantMessage.streaming = false;
    assistantMessage.content = fullText;
    renderMessages();
    scrollToBottom();
  } catch (err) {
    if (err.name === 'AbortError') {
      assistantMessage.streaming = false;
      if (assistantMessage.content.trim()) {
        assistantMessage.status = 'interrupted';
      } else {
        state.messages = state.messages.filter(m => m.id !== assistantId);
      }
      renderMessages();
    } else {
      toast(err.message || 'Could not send message.', 'error');
      state.messages = state.messages.filter(m => m.id !== assistantId);
      renderMessages();
    }
  } finally {
    state.sending = false;
    state.abortController = null;
    sendBtn.classList.remove('stop-mode');
    sendBtn.type = 'submit';
    sendBtn.title = 'Send message';
    sendBtn.setAttribute('aria-label', 'Send message');
    sendBtn.innerHTML = ICONS.send;
    setSaveStatus('saved', 'Saved');
  }
}

async function sendMessage(text, { fromComposer = false, forceImage = false, skipUserPersistUi = false } = {}) {
  if (state.sending || !text.trim()) return;
  if (isGuestMode()) {
    await sendGuestMessage(text, { fromComposer, skipUserPersistUi });
    return;
  }
  if (!state.activeProject) {
    try { await ensureActiveProject(); renderProjects(); } catch (err) { toast(err.message, 'error'); return; }
  }
  const useImage = Boolean(forceImage);
  const byokPayload = getByokPayload();
  const hasAnyProvider = state.providers.some(p => p.configured) || Object.keys(byokPayload).length > 0;
  if (!hasAnyProvider) {
    toast('Connect a provider or add your API key in Settings.', 'error');
    showSettings('keys');
    return;
  }
  if (!state.providers.some(p => p.id === state.selectedProvider && p.configured)) {
    const firstReady = state.providers.find(p => p.configured);
    if (firstReady) {
      state.selectedProvider = firstReady.id;
      await loadModels(firstReady.id);
    }
  }
  if (!useImage && !state.selectedModel) {
    toast('Select a model before sending a message.', 'error');
    return;
  }

  if (fromComposer) {
    const input = $('#prompt-input');
    if (input) {
      input.value = '';
      input.style.height = 'auto';
    }
  }

  state.sending = true;
  state.autoScroll = true;
  state.abortController = new AbortController();
  setSaveStatus('working', useImage ? 'Creating image…' : 'Generating…');
  const sendBtn = $('#send-button');
  sendBtn.classList.add('stop-mode');
  sendBtn.type = 'button';
  sendBtn.title = 'Stop generating';
  sendBtn.setAttribute('aria-label', 'Stop generating');
  sendBtn.innerHTML = ICONS.stop;

  const sentAttachments = [...state.attached];
  const pendingId = 'pending-' + Date.now();
  const userMessage = {
    id: pendingId,
    role: 'user',
    content: text,
    attachments_json: JSON.stringify(sentAttachments.map(a => ({ name: a.name, type: a.type }))),
  };
  if (!skipUserPersistUi) {
    state.messages.push(userMessage);
    appendSingleMessageRow(userMessage, true);
  }
  const assistantId = `${pendingId}-assistant`;
  const assistantMessage = {
    id: assistantId,
    role: 'assistant',
    content: '',
    provider: state.selectedProvider,
    model: state.selectedModel,
    streaming: true,
    fallbackInfo: null,
    keySource: null,
    attachments_json: '[]',
  };
  state.messages.push(assistantMessage);
  appendSingleMessageRow(assistantMessage, true);
  scrollToBottom(true);

  let meta = null;
  let hasGeneratedFile = false;
  let turnTracking = { conversationId: null, userMessageId: null, assistantMessageId: null };
  let fullText = '';
  let displayedLen = 0;
  let carry = 0;
  let lastTick = 0;
  let lastRender = 0;
  let lastHtmlCache = '';
  let drainRafId = null;
  let drainDone = false;
  let resolveDrain = null;
  let drainStoppedByUser = false;

  const stopDrain = () => {
    if (drainRafId !== null) {
      cancelAnimationFrame(drainRafId);
      drainRafId = null;
    }
    lastTick = 0;
    if (resolveDrain) {
      const done = resolveDrain;
      resolveDrain = null;
      done();
    }
  };

  const renderTick = now => {
    drainRafId = null;
    const dt = lastTick ? Math.min((now - lastTick) / 1000, 0.05) : (1 / 60);
    lastTick = now;

    const backlog = fullText.length - displayedLen;
    if (backlog > 0) {
      // Pace output smoothly and throttle DOM updates (~85ms) to prevent mobile screen flicker.
      const charsPerSec = Math.min(260, Math.max(95, 75 + backlog * 0.12));
      carry += charsPerSec * dt;
      const step = Math.floor(carry);
      if (step > 0) {
        carry -= step;
        let nextLen = Math.min(fullText.length, displayedLen + step);
        if (nextLen < fullText.length) {
          const code = fullText.charCodeAt(nextLen - 1);
          if (code >= 0xd800 && code <= 0xdbff) nextLen += 1;
        }
        displayedLen = nextLen;
        assistantMessage.content = fullText.slice(0, displayedLen);
        if (now - lastRender >= 85 || displayedLen === fullText.length) {
          lastRender = now;
          lastHtmlCache = updateStreamingBubble(assistantMessage, lastHtmlCache) ?? lastHtmlCache;
          scrollToBottom(false);
        }
      }
    }

    if (displayedLen < fullText.length) {
      drainRafId = requestAnimationFrame(renderTick);
    } else {
      lastTick = 0;
      if (drainDone && resolveDrain) {
        const done = resolveDrain;
        resolveDrain = null;
        done();
      }
    }
  };

  const ensureDrain = () => {
    if (drainRafId === null && displayedLen < fullText.length) {
      drainRafId = requestAnimationFrame(renderTick);
    }
  };

  const finishDrain = () => {
    drainDone = true;
    if (displayedLen >= fullText.length || document.visibilityState === 'hidden') {
      displayedLen = fullText.length;
      assistantMessage.content = fullText;
      stopDrain();
      return Promise.resolve();
    }
    return new Promise(resolve => {
      resolveDrain = resolve;
      const onAbort = () => {
        drainStoppedByUser = true;
        displayedLen = fullText.length;
        assistantMessage.content = fullText;
        stopDrain();
      };
      if (state.abortController?.signal.aborted) {
        onAbort();
        return;
      }
      state.abortController?.signal.addEventListener('abort', onAbort, { once: true });
      const origResolve = resolveDrain;
      resolveDrain = () => {
        state.abortController?.signal.removeEventListener('abort', onAbort);
        origResolve();
      };
      ensureDrain();
    });
  };

  try {
    const reqHeaders = { 'content-type': 'application/json', 'accept': 'text/event-stream' };
    if (Object.keys(byokPayload).length) reqHeaders['x-aitherix-byok'] = JSON.stringify(byokPayload);
    const response = await fetch('/api/chat/stream', {
      method: 'POST',
      credentials: 'same-origin',
      signal: state.abortController.signal,
      headers: reqHeaders,
      body: JSON.stringify({
        projectId: state.activeProject.id,
        conversationId: state.activeConversation?.id || null,
        text,
        attachments: sentAttachments.map(a => ({
          id: a.id, name: a.name, type: a.type, size: a.size,
          extractedText: a.extractedText, dataUrl: a.dataUrl,
        })),
        provider: state.selectedProvider,
        model: state.selectedModel,
        effort: state.effort,
        autoFallback: state.autoFallback,
        zeroCostMode: state.zeroCostMode,
        forceImage: useImage,
        byokKeys: byokPayload,
      }),
    });
    if (!response.ok) {
      const contentType = response.headers.get('content-type') || '';
      const errorData = contentType.includes('application/json') ? await response.json() : { error: await response.text() };
      const err = new Error(errorData.error || `Request failed (${response.status})`);
      err.attempts = Array.isArray(errorData.attempts) ? errorData.attempts : [];
      throw err;
    }
    const responseConversationId = response.headers.get('x-conversation-id');
    turnTracking = {
      conversationId: responseConversationId,
      userMessageId: response.headers.get('x-user-message-id'),
      assistantMessageId: response.headers.get('x-assistant-message-id'),
    };
    if (responseConversationId) state.activeConversation = { ...(state.activeConversation || {}), id: responseConversationId };
    if (!response.body) throw new Error('The server did not start a readable response stream.');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let streamDone = false;
    const handleEvent = rawEvent => {
      const dataLine = rawEvent.split(/\r?\n/).find(line => line.startsWith('data:'));
      if (!dataLine) return;
      let event;
      try { event = JSON.parse(dataLine.slice(5).trim()); } catch { return; }
      if (event.type === 'meta') {
        meta = event;
        turnTracking = {
          ...turnTracking,
          conversationId: event.conversationId,
          userMessageId: event.userMessageId,
          assistantMessageId: event.assistantMessageId,
        };
        assistantMessage.provider = event.actualProvider;
        assistantMessage.model = event.actualModel;
        assistantMessage.keySource = event.keySource || null;
        assistantMessage.fallbackInfo = event.fallbackInfo || null;
        if (event.generatedImage) {
          assistantMessage.attachments_json = JSON.stringify([event.generatedImage]);
        }
        state.activeConversation = { ...(state.activeConversation || {}), id: event.conversationId };
        lastHtmlCache = updateStreamingBubble(assistantMessage, lastHtmlCache) ?? lastHtmlCache;
      } else if (event.type === 'delta') {
        fullText += event.text || '';
        ensureDrain();
      } else if (event.type === 'file' && event.file) {
        upsertGeneratedFileAttachment(assistantMessage, event.file);
        hasGeneratedFile = true;
      } else if (event.type === 'done') {
        streamDone = true;
        if (event.generatedImage) {
          assistantMessage.attachments_json = JSON.stringify([event.generatedImage]);
        }
        if (Array.isArray(event.generatedFiles) && event.generatedFiles.length) {
          for (const gf of event.generatedFiles) upsertGeneratedFileAttachment(assistantMessage, gf);
          hasGeneratedFile = true;
        }
        if (typeof event.cleanedReply === 'string' && event.cleanedReply.trim()) {
          fullText = event.cleanedReply;
          displayedLen = Math.min(displayedLen, fullText.length);
          assistantMessage.content = fullText.slice(0, displayedLen);
        }
      } else if (event.type === 'error') {
        throw new Error(event.error || 'The response stream failed.');
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || '';
      for (const event of events) handleEvent(event);
    }
    buffer += decoder.decode();
    if (buffer.trim()) handleEvent(buffer);

    if (!meta) throw new Error('The provider stream ended before sending response metadata.');
    if (!streamDone) throw new Error('The stream ended before the model finished its response.');
    if (!fullText.trim()) throw new Error('The provider returned an empty response.');

    await finishDrain();
    assistantMessage.streaming = false;
    assistantMessage.content = fullText;
    // Update the finished row in place (assign real server IDs) to avoid wiping the chat & flickering!
    const oldAssistantDomId = assistantMessage.id;
    const realAssistantId = turnTracking.assistantMessageId || meta.assistantMessageId;
    if (realAssistantId) {
      const domRow = document.querySelector(`[data-message-id="${CSS.escape(oldAssistantDomId)}"]`);
      if (domRow) domRow.setAttribute('data-message-id', realAssistantId);
      assistantMessage.id = realAssistantId;
    }
    if (turnTracking.userMessageId || meta.userMessageId) {
      const realUserId = turnTracking.userMessageId || meta.userMessageId;
      const userDom = document.querySelector(`[data-message-id="${CSS.escape(pendingId)}"]`);
      if (userDom) userDom.setAttribute('data-message-id', realUserId);
      userMessage.id = realUserId;
    }
    finalizeStreamingRow(assistantMessage);
    scrollToBottom(false);

    state.attached = [];
    renderAttachmentPreview();
    if (meta.generatedImage || hasGeneratedFile) loadFiles().catch(() => {});
    await loadProjectConversationsOnly();
    setSaveStatus('saved');
    if (drainStoppedByUser) {
      toast('Display finished early. Full reply saved.');
    }
  } catch (error) {
    stopDrain();
    if (error.name === 'AbortError') {
      assistantMessage.streaming = false;
      assistantMessage.status = 'interrupted';
      updateStreamingBubble(assistantMessage);

      const conversationId = turnTracking.conversationId || meta?.conversationId || state.activeConversation?.id;
      const savedTurn = await waitForStoppedTurn(
        conversationId,
        turnTracking.assistantMessageId || meta?.assistantMessageId,
        turnTracking.userMessageId || meta?.userMessageId
      );

      if (savedTurn) {
        state.messages = savedTurn.messages;
        if (savedTurn.assistant) {
          state.attached = [];
          renderAttachmentPreview();
        }
        await loadProjectConversationsOnly();
        renderMessages();
        scrollToBottom(true);
        setSaveStatus('saved');
        toast(fullText.trim() ? 'Generation stopped. Partial reply saved.' : 'Generation stopped.');
      } else if (turnTracking.assistantMessageId || turnTracking.userMessageId) {
        assistantMessage.syncPending = true;
        renderMessages();
        setSaveStatus('error', 'Save unconfirmed');
        toast('Generation stopped. Partial reply is still visible, but server has not confirmed saving it yet.', 'error');
      } else {
        state.messages = state.messages.filter(message => message.id !== pendingId && message.id !== assistantId);
        renderMessages();
        restoreComposerText(text);
        setSaveStatus('saved');
        toast('Generation stopped before a reply started.');
      }
    } else if (fullText.trim()) {
      // Keep partial text visible if stream broke after tokens arrived.
      assistantMessage.streaming = false;
      assistantMessage.status = 'interrupted';
      assistantMessage.content = fullText;
      finalizeStreamingRow(assistantMessage);
      setSaveStatus('saved');
      toast(`Stream interrupted: ${error.message}`, 'error');
    } else {
      assistantMessage.streaming = false;
      assistantMessage.errorCard = { message: error.message, prompt: text, attempts: error.attempts || [] };
      setSaveStatus('error', 'Error');
      setTimeout(() => { if (!state.sending && !state.fileDirty && !state.memoryDirty) setSaveStatus('saved'); }, 4000);
      finalizeStreamingRow(assistantMessage);
      toast(error.message, 'error');
    }
  } finally {
    stopDrain();
    state.sending = false;
    state.abortController = null;
    sendBtn.classList.remove('stop-mode');
    sendBtn.type = 'submit';
    sendBtn.title = 'Send message';
    sendBtn.setAttribute('aria-label', 'Send message');
    sendBtn.innerHTML = ICONS.send;
    // Ensure regenerate button appears on the latest assistant message cleanly
    if (!state.messages.some(m => m.streaming)) {
      const last = state.messages[state.messages.length - 1];
      if (last?.role === 'assistant' && !last.errorCard) finalizeStreamingRow(last);
    }
  }
}

// Files, uploads, and editor
async function extractFileText(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  const textTypes = ['txt','md','markdown','json','csv','tsv','html','htm','css','js','jsx','ts','tsx','mjs','cjs','py','java','c','cpp','h','hpp','cs','go','rs','php','rb','sh','sql','yaml','yml','toml','ini','xml','svg','env','log'];
  if (textTypes.includes(extension) || file.type.startsWith('text/')) return file.text();
  if (extension === 'pdf') {
    try {
      const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
      const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      let output = '';
      const maxPages = 60;
      const pagesToRead = Math.min(doc.numPages, maxPages);
      for (let page = 1; page <= pagesToRead; page++) {
        const content = await (await doc.getPage(page)).getTextContent();
        output += content.items.map(item => item.str || '').join(' ') + '\n';
      }
      if (doc.numPages > maxPages) {
        output += `\n[Note: extracted first ${maxPages} of ${doc.numPages} pages in browser.]\n`;
      }
      return output;
    } catch {
      toast(`${file.name} uploaded; PDF text extraction unavailable. File can still be downloaded.`, 'error');
      return '';
    }
  }
  if (extension === 'docx') {
    try {
      const mammoth = await import('https://cdn.jsdelivr.net/npm/mammoth@1.9.0/+esm');
      const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      return result.value || '';
    } catch {
      toast(`${file.name} uploaded; DOCX text extraction unavailable. File can still be downloaded.`, 'error');
      return '';
    }
  }
  if (extension === 'zip') {
    // ZIP archives are unpacked server-side so all contained text files reach the model cleanly.
    return '';
  }
  return '';
}

function fileDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// Downscale large images before sending to vision models so mobile uploads are fast
// and avoid 413 Request Too Large errors on Groq/OpenRouter free tiers.
async function compressImageForChat(file, maxEdge = 1280, quality = 0.82) {
  const type = String(file.type || '').toLowerCase();
  if (!/^image\/(png|jpeg|jpg|webp)$/i.test(type) || file.size < 180 * 1024) {
    return fileDataUrl(file);
  }
  try {
    const bitmapUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = bitmapUrl;
      });
      const longest = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);
      const scale = longest > maxEdge ? maxEdge / longest : 1;
      const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
      const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const compressed = canvas.toDataURL('image/jpeg', quality);
      if (compressed && compressed.length < file.size * 1.35) return compressed;
      return fileDataUrl(file);
    } finally {
      URL.revokeObjectURL(bitmapUrl);
    }
  } catch {
    return fileDataUrl(file);
  }
}

function uploadWithProgress(path, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', path, true);
    xhr.withCredentials = true;
    xhr.timeout = 60000;
    xhr.upload.addEventListener('progress', event => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    });
    xhr.addEventListener('load', () => {
      const contentType = xhr.getResponseHeader('content-type') || '';
      let data = xhr.responseText;
      if (contentType.includes('application/json')) {
        try { data = JSON.parse(xhr.responseText); } catch { data = {}; }
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
        return;
      }
      if (xhr.status === 401 && state.authRequired) showLoginScreen();
      reject(new Error(data?.error || `Upload failed (${xhr.status})`));
    });
    xhr.addEventListener('timeout', () => reject(new Error('Upload timed out. Check your connection and try again.')));
    xhr.addEventListener('error', () => reject(new Error('Network error while uploading file.')));
    xhr.addEventListener('abort', () => reject(new Error('Upload cancelled.')));
    xhr.send(formData);
  });
}

function renderUploadStatusBar() {
  const bar = $('#upload-status-bar');
  if (!bar) return;
  const chatItems = state.uploading.filter(item => item.forChat);
  if (!chatItems.length) {
    bar.classList.add('hidden');
    bar.innerHTML = '';
    return;
  }
  const active = chatItems[0];
  const count = chatItems.length;
  const label = count > 1
    ? `Uploading ${count} files… (${escapeHtml(active.name)})`
    : `${uploadStatusLabel(active)} ${escapeHtml(active.name)}`;
  const pct = active.stage === 'uploading' && active.progress > 0 ? active.progress : 0;
  bar.classList.remove('hidden');
  bar.innerHTML = `<span class="upload-spinner" aria-hidden="true"></span>
    <span class="upload-status-bar-text">${label}</span>
    <span class="upload-progress${pct === 0 ? ' indeterminate' : ''}"><i${pct > 0 ? ` style="width:${pct}%"` : ''}></i></span>`;
}

function updateUploadUi() {
  const activeCount = state.uploading.length;
  const chatUploading = state.uploading.some(item => item.forChat);
  const attachBtn = $('#attach-button');
  const attachLabel = $('#attach-label');
  const fileInput = $('#file-input');
  if (attachBtn) attachBtn.classList.toggle('is-uploading', chatUploading);
  if (attachLabel) attachLabel.textContent = chatUploading ? 'Uploading…' : 'Attach';
  if (fileInput) fileInput.disabled = chatUploading;

  const wsBtn = $('#workspace-upload-btn');
  const wsLabel = $('#workspace-upload-label');
  const wsInput = $('#workspace-upload');
  if (wsBtn) wsBtn.classList.toggle('is-uploading', activeCount > 0);
  if (wsLabel) {
    wsLabel.textContent = activeCount > 0
      ? (activeCount === 1 ? 'Uploading…' : `Uploading ${activeCount}…`)
      : 'Upload files';
  }
  if (wsInput) wsInput.disabled = activeCount > 0;

  renderUploadStatusBar();
  renderAttachmentPreview();
  renderFileList();
}

function uploadStatusLabel(item) {
  if (item.stage === 'reading') return 'Reading…';
  if (item.stage === 'saving') return 'Saving…';
  return item.progress > 0 ? `${item.progress}%` : 'Uploading…';
}

async function uploadFiles(fileList, forChat = false) {
  if (!fileList?.length) return;
  if (isGuestMode()) {
    showLoginScreen('Log in or sign up to upload files and images.');
    return;
  }
  if (!state.activeProject) {
    try { await ensureActiveProject(); renderProjects(); } catch (err) { toast(err.message, 'error'); return; }
  }
  const files = [...fileList];
  const validFiles = [];
  const rejected = [];
  for (const file of files) {
    if (file.size > 8 * 1024 * 1024) {
      rejected.push(`${file.name} (> 8 MB)`);
      continue;
    }
    validFiles.push(file);
  }
  if (!validFiles.length) {
    if (rejected.length) toast(`Skipped ${rejected.length} file${rejected.length === 1 ? '' : 's'}: exceeds 8 MB limit.`, 'error', { key: 'upload-batch' });
    return;
  }

  const projectId = state.activeProject.id;
  let uploadedCount = 0;
  const failed = [...rejected];
  const total = validFiles.length;

  for (let i = 0; i < total; i++) {
    const file = validFiles[i];
    const item = {
      id: `up-${Date.now()}-${i}`,
      name: file.name,
      size: file.size,
      stage: 'reading',
      progress: 0,
      forChat,
    };
    state.uploading.push(item);
    setSaveStatus('working', total > 1 ? `Uploading ${i + 1}/${total}…` : `Uploading ${file.name}…`);
    updateUploadUi();
    try {
      const extractedText = await extractFileText(file);
      item.stage = 'uploading';
      item.progress = 0;
      updateUploadUi();

      const form = new FormData();
      form.append('file', file);
      form.append('projectId', projectId);
      const uploaded = await uploadWithProgress(`/api/projects/${projectId}/files`, form, pct => {
        item.progress = pct;
        item.stage = pct >= 100 ? 'saving' : 'uploading';
        setSaveStatus('working', total > 1 ? `Uploading ${i + 1}/${total} (${pct}%)` : (pct >= 100 ? `Saving ${file.name}…` : `Uploading ${pct}%`));
        updateUploadUi();
      });

      const entry = uploaded.file;
      let dataUrl = '';
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      let mime = String(file.type || '').toLowerCase();
      if (mime === 'image/jpg') mime = 'image/jpeg';
      if (!mime && /^(png|jpe?g|webp|gif)$/.test(ext)) mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
      if (ext === 'zip' && !mime) mime = 'application/zip';
      if (/^image\/(png|jpeg|jpg|webp|gif)$/i.test(mime)) {
        dataUrl = await compressImageForChat(file);
        mime = getMimeFromDataUrl(dataUrl, mime);
      }
      if (forChat) {
        state.attached.push({
          id: entry.id, name: file.name, type: mime, size: file.size,
          extractedText, dataUrl,
        });
        if (dataUrl && /^image\/(png|jpeg|jpg|webp|gif)$/i.test(mime)) {
          await ensureVisionModelForAttachment();
        }
      }
      uploadedCount += 1;
    } catch (error) {
      failed.push(`${file.name} (${error.message})`);
    } finally {
      state.uploading = state.uploading.filter(u => u.id !== item.id);
      updateUploadUi();
    }
  }
  await loadFiles();
  updateUploadUi();
  setSaveStatus(state.fileDirty || state.memoryDirty ? 'dirty' : 'saved');

  // Show one compact summary toast instead of stacking one popup per file.
  if (uploadedCount > 0 && failed.length === 0) {
    const msg = uploadedCount === 1
      ? `${validFiles[0].name} attached.`
      : `${uploadedCount} files uploaded.`;
    toast(msg, 'ok', { key: 'upload-batch', duration: 2400 });
  } else if (uploadedCount > 0 && failed.length > 0) {
    toast(`${uploadedCount} uploaded, ${failed.length} failed.`, 'error', { key: 'upload-batch', duration: 4200 });
  } else if (failed.length > 0) {
    toast(`Upload failed: ${failed[0]}${failed.length > 1 ? ` (+${failed.length - 1} more)` : ''}`, 'error', { key: 'upload-batch', duration: 4600 });
  }
}

function renderAttachmentPreview() {
  const host = $('#attachment-preview');
  if (!host) return;
  const uploadingHtml = state.uploading
    .filter(item => item.forChat)
    .map(item => {
      const indeterminate = item.stage !== 'uploading' || item.progress === 0;
      const barStyle = indeterminate ? '' : ` style="width:${item.progress}%"`;
      return `<span class="attachment-chip uploading" role="status" aria-live="polite">
        <span class="upload-spinner" aria-hidden="true"></span>
        <span class="chip-name">${escapeHtml(item.name)}</span>
        <span class="upload-status">${uploadStatusLabel(item)}</span>
        <span class="upload-progress${indeterminate ? ' indeterminate' : ''}"><i${barStyle}></i></span>
      </span>`;
    }).join('');
  const attachedHtml = state.attached.map((file, index) => {
    const isImage = file.dataUrl && String(file.type || '').startsWith('image/');
    const thumb = isImage
      ? `<img class="attachment-thumb" src="${escapeHtml(file.dataUrl)}" alt="" />`
      : ICONS.file;
    return `<span class="attachment-chip">${thumb}<span class="chip-name">${escapeHtml(file.name)}</span><button type="button" data-remove-attachment="${index}" aria-label="Remove ${escapeHtml(file.name)}">×</button></span>`;
  }).join('');
  host.innerHTML = uploadingHtml + attachedHtml;
  updateVisionRouteHint();
}

function renderFileList() {
  const q = state.fileSearch.trim().toLowerCase();
  const list = q ? state.files.filter(f => (f.name || '').toLowerCase().includes(q)) : state.files;
  const uploadingHtml = state.uploading.map(item => {
    const indeterminate = item.stage !== 'uploading' || item.progress === 0;
    const barStyle = indeterminate ? '' : ` style="width:${item.progress}%"`;
    return `<div class="file-row uploading" role="status" aria-live="polite">
      <span class="upload-spinner" aria-hidden="true"></span>
      <span class="file-name">${escapeHtml(item.name)}</span>
      <span class="upload-status">${uploadStatusLabel(item)}</span>
      <span class="upload-progress${indeterminate ? ' indeterminate' : ''}"><i${barStyle}></i></span>
    </div>`;
  }).join('');
  const filesHtml = list.map(file => `
    <div class="file-row ${file.id === state.activeFile?.id ? 'active' : ''}" data-file="${escapeHtml(file.id)}">
      ${ICONS.file}
      <span class="file-name">${escapeHtml(file.name)}</span>
      <small>${formatSize(file.size)}</small>
      <button type="button" class="mini-icon-button danger" data-delete-file-row="${escapeHtml(file.id)}" title="Delete file" aria-label="Delete ${escapeHtml(file.name)}">${ICONS.trash}</button>
    </div>
  `).join('');
  $('#file-list').innerHTML = (uploadingHtml + filesHtml) || `<div class="empty-note">${q ? 'No matching files.' : 'No files yet. Upload or create a file to get started.'}</div>`;
}

async function loadFiles() {
  if (!state.activeProject) return;
  try {
    const data = await api(`/api/projects/${state.activeProject.id}/files`);
    state.files = data.files || [];
    updateFileCount();
    renderFileList();
    if (state.activeFile && !state.files.some(f => f.id === state.activeFile.id)) resetEditor();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function languageFromName(name = '') {
  const ext = name.split('.').pop().toLowerCase();
  return ({
    js: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript', jsx: 'JavaScript React',
    ts: 'TypeScript', tsx: 'TypeScript React', py: 'Python', html: 'HTML', htm: 'HTML',
    css: 'CSS', json: 'JSON', md: 'Markdown', markdown: 'Markdown', sql: 'SQL',
    yml: 'YAML', yaml: 'YAML', sh: 'Shell', go: 'Go', rs: 'Rust', java: 'Java',
    c: 'C', cpp: 'C++', h: 'C Header', cs: 'C#', php: 'PHP', rb: 'Ruby', xml: 'XML', svg: 'SVG',
  })[ext] || 'Plain text';
}

function markFileDirty(dirty) {
  state.fileDirty = dirty;
  $('#editor-file-dot')?.classList.toggle('dirty', dirty);
  if (state.activeFile) {
    $('#editor-status').textContent = dirty ? 'Unsaved' : 'Saved';
  }
  if (!state.sending) setSaveStatus(dirty || state.memoryDirty ? 'dirty' : 'saved');
}

async function openFile(fileId) {
  const file = state.files.find(item => item.id === fileId);
  if (!file) return;
  if (state.fileDirty && state.activeFile && state.activeFile.id !== file.id) {
    const proceed = await confirmModal('Discard unsaved edits?', `You have unsaved changes in "${state.activeFile.name}". Open "${file.name}" without saving?`, 'Discard changes', true);
    if (!proceed) return;
  }
  if (state.activePreviewUrl) {
    URL.revokeObjectURL(state.activePreviewUrl);
    state.activePreviewUrl = null;
  }
  state.activeFile = file;
  state.fileDirty = false;
  renderFileList();
  $('#editor-filename').textContent = file.name;
  $('#editor-language').textContent = languageFromName(file.name);
  $('#editor-file-dot')?.classList.add('active');
  $('#editor-file-dot')?.classList.remove('dirty');
  $('#download-file').disabled = false;
  $('#show-versions').disabled = false;
  $('#attach-file').disabled = false;
  $('#delete-file').disabled = false;
  $('#version-list').classList.add('hidden');
  $('#file-workspace').classList.add('mobile-editor-open');

  const isImage = /^image\/(png|jpeg|jpg|webp|gif|svg\+xml)$/i.test(file.content_type || '') || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
  const textEditable = TEXT_FILE_RE.test(file.name) || (file.content_type || '').startsWith('text/');

  if (isImage && !file.name.toLowerCase().endsWith('.svg')) {
    try {
      const response = await fetch(`/api/files/${file.id}/download`, { credentials: 'same-origin' });
      if (!response.ok) throw new Error('Could not load image preview.');
      const blob = await response.blob();
      state.activePreviewUrl = URL.createObjectURL(blob);
      $('#editor-empty').classList.add('hidden');
      $('#code-editor').classList.add('hidden');
      $('#save-file').disabled = true;
      $('#editor-preview').innerHTML = `<img src="${escapeHtml(state.activePreviewUrl)}" alt="${escapeHtml(file.name)}" />`;
      $('#editor-preview').classList.remove('hidden');
      $('#editor-status').textContent = formatSize(file.size);
      $('#editor-language').textContent = 'Image preview';
      $('#editor-lines').textContent = '';
      $('#editor-chars').textContent = formatSize(file.size);
      return;
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  if (!textEditable) {
    $('#editor-preview').classList.add('hidden');
    $('#editor-empty').classList.remove('hidden');
    $('#editor-empty').innerHTML = `<div class="empty-icon">FILE</div><h2>Stored securely</h2><p>${escapeHtml(file.name)} (${formatSize(file.size)}) can be downloaded or attached to chat.</p>`;
    $('#code-editor').classList.add('hidden');
    $('#save-file').disabled = true;
    $('#editor-status').textContent = formatSize(file.size);
    return;
  }

  try {
    $('#editor-status').textContent = 'Loading…';
    const data = await api(`/api/files/${file.id}/content`);
    state.fileContent = data.content || '';
    $('#code-editor').value = state.fileContent;
    $('#editor-preview').classList.add('hidden');
    $('#editor-empty').classList.add('hidden');
    $('#code-editor').classList.remove('hidden');
    $('#save-file').disabled = false;
    markFileDirty(false);
    updateLineCount();
  } catch (error) {
    $('#editor-status').textContent = 'Error';
    toast(error.message, 'error');
  }
}

function updateLineCount() {
  const value = $('#code-editor').value || '';
  $('#editor-lines').textContent = `${value ? value.split('\n').length : 0} lines`;
  const chars = $('#editor-chars');
  if (chars) chars.textContent = `${value.length.toLocaleString()} chars`;
}

async function saveFile() {
  if (!state.activeFile || $('#code-editor').classList.contains('hidden')) return;
  const button = $('#save-file');
  setLoading(button, true, 'Saving…');
  setSaveStatus('working', 'Saving…');
  try {
    const content = $('#code-editor').value;
    await api(`/api/files/${state.activeFile.id}`, { method: 'PUT', body: JSON.stringify({ content }) });
    state.fileContent = content;
    markFileDirty(false);
    toast('File saved. Previous content added to history.');
    await loadFiles();
  } catch (error) {
    setSaveStatus('error', 'Save failed');
    toast(error.message, 'error');
  } finally {
    setLoading(button, false);
  }
}

async function deleteFileById(fileId) {
  const file = state.files.find(f => f.id === fileId);
  if (!file) return;
  const ok = await confirmModal('Delete file?', `"${file.name}" and its version history will be permanently removed.`, 'Delete file', true);
  if (!ok) return;
  try {
    await api(`/api/files/${file.id}`, { method: 'DELETE' });
    if (state.activeFile?.id === file.id) resetEditor();
    await loadFiles();
    toast(`${file.name} deleted.`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

function downloadFile(file) {
  if (!file) return;
  const link = document.createElement('a');
  link.href = `/api/files/${file.id}/download`;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
}

async function showVersions() {
  if (!state.activeFile) return;
  const panel = $('#version-list');
  panel.classList.toggle('hidden');
  if (panel.classList.contains('hidden')) return;
  try {
    panel.innerHTML = `<div class="version-head"><span>FILE HISTORY</span></div><p class="tiny muted">Loading…</p>`;
    const data = await api(`/api/files/${state.activeFile.id}/versions`);
    const rows = (data.versions || []).map(version =>
      `<div class="version-row"><span>${formatDate(version.created_at)}</span><button type="button" data-restore-version="${escapeHtml(version.id)}">Restore</button></div>`
    ).join('');
    panel.innerHTML = `<div class="version-head"><span>FILE HISTORY</span><button type="button" class="mini-icon-button" id="close-versions" aria-label="Close history">×</button></div>` +
      (rows || '<p class="tiny muted">No previous versions yet. Edit and save the file to create one.</p>');
    $('#close-versions')?.addEventListener('click', () => panel.classList.add('hidden'));
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function restoreVersion(versionId) {
  if (!state.activeFile) return;
  const ok = await confirmModal('Restore this version?', 'The current file content will be saved as another backup first.', 'Restore version');
  if (!ok) return;
  try {
    await api(`/api/files/${state.activeFile.id}/restore/${versionId}`, { method: 'POST', body: '{}' });
    state.fileDirty = false;
    await openFile(state.activeFile.id);
    $('#version-list').classList.add('hidden');
    toast('Previous version restored.');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function createNewFile() {
  if (!state.activeProject) return;
  const filename = await promptModal('Create new file', 'Enter a filename with extension.', 'File name', 'notes.md', 'example: app.js or notes.md', 'Create file');
  if (!filename) return;
  try {
    const data = await api('/api/files/generated', {
      method: 'POST',
      body: JSON.stringify({ projectId: state.activeProject.id, name: filename, content: '', contentType: 'text/plain; charset=utf-8' }),
    });
    await loadFiles();
    await openFile(data.file.id);
    toast('New file created.');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function attachCurrentFile() {
  if (!state.activeFile) return;
  try {
    const file = state.activeFile;
    let extractedText = '';
    let dataUrl = '';
    let mime = String(file.content_type || '').toLowerCase();
    if (TEXT_FILE_RE.test(file.name) || mime.startsWith('text/')) {
      const value = await api(`/api/files/${file.id}/content`);
      extractedText = value.content || '';
    } else {
      const response = await fetch(`/api/files/${file.id}/download`, { credentials: 'same-origin' });
      if (!response.ok) throw new Error('Could not read this project file.');
      const blob = await response.blob();
      const browserFile = new File([blob], file.name, { type: file.content_type || blob.type });
      if (/^image\/(png|jpeg|jpg|webp|gif)$/i.test(mime || blob.type) || /\.(png|jpe?g|webp|gif)$/i.test(file.name)) {
        dataUrl = await compressImageForChat(browserFile);
        mime = getMimeFromDataUrl(dataUrl, mime || blob.type);
      } else {
        extractedText = await extractFileText(browserFile);
      }
    }
    state.attached.push({
      id: file.id, name: file.name, type: mime, size: file.size,
      extractedText, dataUrl,
    });
    if (dataUrl && /^image\/(png|jpeg|jpg|webp|gif)$/i.test(mime)) {
      await ensureVisionModelForAttachment();
    }
    renderAttachmentPreview();
    setView('chat');
    $('#prompt-input').focus();
    toast(`${file.name} attached to your next message.`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

// Project Brain and checkpoints
async function loadMemory() {
  if (!state.activeProject) return;
  try {
    const data = await api(`/api/projects/${state.activeProject.id}/memory`);
    state.memory = normalizeMemory(data.memory);
    state.memoryDirty = false;
    fillMemoryForm();
    if (!state.sending) setSaveStatus(state.fileDirty ? 'dirty' : 'saved');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function updateMemoryCounters() {
  const sLen = ($('#memory-summary')?.value || '').length;
  const cLen = ($('#memory-current')?.value || '').length;
  const sEl = $('#memory-summary-count');
  const cEl = $('#memory-current-count');
  if (sEl) sEl.textContent = sLen ? `${sLen.toLocaleString()} / 12,000` : 'Shared with every AI';
  if (cEl) cEl.textContent = cLen ? `${cLen.toLocaleString()} / 2,000` : '';
}

function fillMemoryForm() {
  $('#memory-summary').value = state.memory.summary || '';
  $('#memory-current').value = state.memory.currentTask || '';
  $('#memory-next').value = (state.memory.nextSteps || []).join('\n');
  $('#memory-completed').value = (state.memory.completed || []).join('\n');
  $('#memory-decisions').value = (state.memory.decisions || []).join('\n');
  updateMemoryCounters();
}

function lines(text) {
  return text.split('\n').map(s => s.trim()).filter(Boolean);
}

async function saveMemory() {
  if (!state.activeProject) return;
  const button = $('#save-memory');
  setLoading(button, true, 'Saving…');
  setSaveStatus('working', 'Saving…');
  const memory = {
    summary: $('#memory-summary').value,
    currentTask: $('#memory-current').value,
    nextSteps: lines($('#memory-next').value),
    completed: lines($('#memory-completed').value),
    decisions: lines($('#memory-decisions').value),
  };
  try {
    await api(`/api/projects/${state.activeProject.id}/memory`, { method: 'PUT', body: JSON.stringify(memory) });
    state.memory = memory;
    state.memoryDirty = false;
    setSaveStatus(state.fileDirty ? 'dirty' : 'saved');
    toast('Project Brain saved.');
  } catch (error) {
    setSaveStatus('error', 'Save failed');
    toast(error.message, 'error');
  } finally {
    setLoading(button, false);
  }
}

async function loadCheckpoints() {
  if (!state.activeProject) return;
  try {
    const data = await api(`/api/projects/${state.activeProject.id}/checkpoints`);
    state.checkpoints = data.checkpoints || [];
    $('#checkpoint-list').innerHTML = state.checkpoints.map(cp =>
      `<div class="checkpoint-card">
        <div><strong>${escapeHtml(cp.label)}</strong><small>${formatDate(cp.created_at)}</small></div>
        <div class="code-block-actions">
          <button type="button" class="subtle-button" data-restore-checkpoint="${escapeHtml(cp.id)}">Restore</button>
          <button type="button" class="subtle-button danger-text" data-delete-checkpoint="${escapeHtml(cp.id)}">Delete</button>
        </div>
      </div>`
    ).join('') || '<div class="empty-note">No checkpoints saved yet.</div>';
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function createCheckpoint() {
  if (!state.activeProject) return;
  const label = await promptModal('Save checkpoint', 'Snapshot both Project Brain notes and current project files.', 'Checkpoint label', `Checkpoint · ${new Date().toLocaleDateString()}`, 'Before refactoring auth…', 'Save checkpoint');
  if (!label) return;
  try {
    await saveMemory();
    const data = await api(`/api/projects/${state.activeProject.id}/checkpoints`, {
      method: 'POST',
      body: JSON.stringify({ label }),
    });
    await loadCheckpoints();
    toast(`Checkpoint saved with ${data.filesIncluded || 0} file(s).`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

// Modal helpers
let modalCloseFn = null;

function closeModal() {
  const backdrop = $('#modal-backdrop');
  if (backdrop) backdrop.classList.add('hidden');
  modalCloseFn = null;
}

function showModal(title, description, content, actionLabel, onAction, options = {}) {
  const host = $('#modal-card');
  const cancelLabel = options.cancelLabel || 'Cancel';
  const dangerClass = options.danger ? ' danger' : '';
  const extraLeft = options.leftAction
    ? `<button type="button" class="subtle-button danger-text left-action" id="modal-left-action">${escapeHtml(options.leftAction.label)}</button>`
    : '';
  const headHtml = options.hideHeader
    ? ''
    : `<div class="modal-head">
      <div><h2 id="modal-title">${escapeHtml(title)}</h2>${description ? `<p>${escapeHtml(description)}</p>` : ''}</div>
      <button type="button" class="modal-close" id="modal-close" aria-label="Close modal">×</button>
    </div>`;
  host.innerHTML = `
    ${headHtml}
    ${content}
    <div class="modal-actions">
      ${extraLeft}
      ${options.hideCancel ? '' : `<button type="button" class="subtle-button" id="modal-cancel">${escapeHtml(cancelLabel)}</button>`}
      ${actionLabel ? `<button type="button" class="primary-button${dangerClass}" id="modal-action">${escapeHtml(actionLabel)}</button>` : ''}
    </div>`;
  $('#modal-backdrop').classList.remove('hidden');

  const close = () => {
    closeModal();
    options.onCancel?.();
  };
  modalCloseFn = close;
  $('#modal-close')?.addEventListener('click', close);
  $('#modal-cancel')?.addEventListener('click', close);
  if (options.leftAction) {
    $('#modal-left-action')?.addEventListener('click', async () => {
      try { await options.leftAction.onClick(close); } catch (err) { toast(err.message, 'error'); }
    });
  }
  if (actionLabel) {
    const run = async () => {
      try { await onAction?.(() => closeModal()); } catch (err) { toast(err.message, 'error'); }
    };
    $('#modal-action').onclick = run;
    host.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    });
  }
  setTimeout(() => {
    const focusable = host.querySelector('input, textarea, #modal-action, #modal-close');
    focusable?.focus();
    if (focusable?.tagName === 'INPUT') focusable.select?.();
  }, 30);
}

function confirmModal(title, description, actionLabel = 'Confirm', danger = false) {
  return new Promise(resolve => {
    let settled = false;
    const finish = val => { if (!settled) { settled = true; resolve(val); } };
    showModal(title, description, '', actionLabel, close => { close(); finish(true); }, {
      danger,
      onCancel: () => finish(false),
    });
  });
}

function promptModal(title, description, label, defaultValue = '', placeholder = '', actionLabel = 'Save') {
  return new Promise(resolve => {
    let settled = false;
    const finish = val => { if (!settled) { settled = true; resolve(val); } };
    showModal(
      title,
      description,
      `<div class="modal-form"><label for="modal-prompt-input">${escapeHtml(label)}</label><input id="modal-prompt-input" class="modal-input" value="${escapeHtml(defaultValue)}" placeholder="${escapeHtml(placeholder)}" /></div>`,
      actionLabel,
      close => {
        const val = ($('#modal-prompt-input')?.value || '').trim();
        if (!val) { toast('Please enter a value.', 'error'); return; }
        close();
        finish(val);
      },
      { onCancel: () => finish(null) }
    );
  });
}

function showProjectModal() {
  if (isGuestMode()) {
    closeMobileSidebar();
    showLoginScreen('Log in or sign up to create projects.');
    return;
  }
  showModal(
    'Create a project',
    'Keep files, conversations and Project Brain memory separate for each project.',
    `<div class="modal-form">
      <label for="project-name-input">Project name</label>
      <input id="project-name-input" class="modal-input" maxlength="90" placeholder="e.g. DriveNova" />
      <label for="project-description-input">Description (optional)</label>
      <textarea id="project-description-input" class="modal-input modal-textarea" placeholder="What are you building?"></textarea>
    </div>`,
    'Create project',
    async close => {
      const name = $('#project-name-input').value.trim();
      if (!name) { toast('Enter a project name.', 'error'); return; }
      const data = await api('/api/projects', {
        method: 'POST',
        body: JSON.stringify({ name, description: $('#project-description-input').value }),
      });
      state.projects.unshift(data.project);
      state.activeProject = data.project;
      state.activeConversation = null;
      resetEditor();
      close();
      await loadProjects();
      toast('Project created.');
    }
  );
}

function showEditProjectModal(projectId) {
  const project = state.projects.find(p => p.id === projectId);
  if (!project) return;
  showModal(
    'Edit project',
    'Update the project name or description, or permanently remove it.',
    `<div class="modal-form">
      <label for="edit-project-name">Project name</label>
      <input id="edit-project-name" class="modal-input" maxlength="90" value="${escapeHtml(project.name)}" />
      <label for="edit-project-desc">Description</label>
      <textarea id="edit-project-desc" class="modal-input modal-textarea">${escapeHtml(project.description || '')}</textarea>
    </div>`,
    'Save changes',
    async close => {
      const name = $('#edit-project-name').value.trim();
      const description = $('#edit-project-desc').value;
      if (!name) { toast('Project name is required.', 'error'); return; }
      await api(`/api/projects/${project.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name, description }),
      });
      project.name = name;
      project.description = description;
      renderProjects();
      close();
      toast('Project updated.');
    },
    {
      leftAction: {
        label: 'Delete project',
        onClick: async () => {
          const ok = await confirmModal('Delete project?', `Permanently delete "${project.name}" along with all its chats, files, versions and checkpoints?`, 'Delete project', true);
          if (!ok) return;
          await api(`/api/projects/${project.id}`, { method: 'DELETE' });
          state.projects = state.projects.filter(p => p.id !== project.id);
          if (state.activeProject?.id === project.id) {
            state.activeProject = state.projects.find(p => !isHiddenProject(p)) || state.projects[0] || null;
            state.activeConversation = null;
            resetEditor();
          }
          await loadProjects();
          toast('Project deleted.');
        },
      },
    }
  );
}

async function showSettings(initialTab = 'keys') {
  if (isGuestMode()) {
    closeMobileSidebar();
    showLoginScreen('Log in or sign up to manage API keys and settings.');
    return;
  }
  // Open immediately using cached provider status; refresh in the background so Settings never feels sluggish.
  const healthPromise = refreshHealth().catch(() => null);
  const isLight = (document.documentElement.getAttribute('data-theme') || 'dark') === 'light';
  const apiProviders = [
    { id: 'groq', name: 'Groq', hint: 'console.groq.com/keys · fast LLMs & Qwen 3.8 Vision' },
    { id: 'gemini', name: 'Google Gemini', hint: 'aistudio.google.com/apikey · chat, vision & image gen' },
    { id: 'openrouter', name: 'OpenRouter', hint: 'openrouter.ai/keys · free & multi-model router' },
  ];

  const renderByokCards = () => {
    const cards = apiProviders.map(p => {
      const server = state.providers.find(sp => sp.id === p.id);
      const entry = state.byokKeys[p.id] || {};
      const hasUserKey = Boolean(entry.key?.trim());
      const badge = hasUserKey
        ? (entry.prefer ? 'Your key active' : (server?.serverConfigured ? 'Fallback key ready' : 'Your key active'))
        : (server?.serverConfigured ? 'Server key ready' : 'Not connected');
      const badgeReady = hasUserKey || Boolean(server?.serverConfigured);
      return `<div class="byok-card" data-byok-card="${p.id}">
        <div class="byok-card-head">
          <div><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(p.hint)}</small></div>
          <span class="status-pill ${badgeReady ? 'ready' : ''}" data-byok-status="${p.id}">${escapeHtml(badge)}</span>
        </div>
        <div class="byok-input-row">
          <input type="password" autocomplete="off" spellcheck="false" data-byok-input="${p.id}" placeholder="Paste your ${escapeHtml(p.name)} API key…" value="${escapeHtml(entry.key || '')}" />
          <button type="button" class="mini-icon-button" data-byok-eye="${p.id}" title="Show or hide key" aria-label="Show or hide key">${ICONS.eye}</button>
        </div>
        <div class="byok-controls">
          <select data-byok-mode="${p.id}" aria-label="Key priority">
            <option value="fallback" ${!entry.prefer ? 'selected' : ''}>Use as fallback (after limit)</option>
            <option value="prefer" ${entry.prefer ? 'selected' : ''}>Use my key first</option>
          </select>
          <div class="byok-btn-group">
            <button type="button" class="subtle-button" data-byok-test="${p.id}">Test</button>
            <button type="button" class="subtle-button" data-byok-save="${p.id}">Save</button>
            ${hasUserKey ? `<button type="button" class="subtle-button danger-text" data-byok-clear="${p.id}">Clear</button>` : ''}
          </div>
        </div>
        <div class="byok-test-result" data-byok-result="${p.id}"></div>
      </div>`;
    }).join('');

    const cfServer = state.providers.find(sp => sp.id === 'cloudflare');
    const custom = state.byokKeys.custom || {};
    const customCard = `<div class="byok-card" data-byok-card="custom">
      <div class="byok-card-head">
        <div><strong>Custom OpenAI-Compatible API</strong><small>DeepSeek, Cerebras, Together, Fireworks, Mistral, OpenAI…</small></div>
        <span class="status-pill ${custom.key && custom.baseUrl && custom.model ? 'ready' : ''}" data-byok-status="custom">${custom.key && custom.baseUrl && custom.model ? 'Active' : 'Optional'}</span>
      </div>
      <div class="byok-custom-grid">
        <input type="text" data-custom-field="label" placeholder="Label (e.g. DeepSeek)" value="${escapeHtml(custom.label || '')}" />
        <input type="text" data-custom-field="model" placeholder="Model ID (e.g. deepseek-chat)" value="${escapeHtml(custom.model || '')}" />
      </div>
      <div class="byok-input-row" style="margin-bottom:7px">
        <input type="url" data-custom-field="baseUrl" placeholder="Base URL (https://api.deepseek.com/v1)" value="${escapeHtml(custom.baseUrl || '')}" />
      </div>
      <div class="byok-input-row">
        <input type="password" autocomplete="off" spellcheck="false" data-custom-field="key" placeholder="Paste API key…" value="${escapeHtml(custom.key || '')}" />
        <button type="button" class="mini-icon-button" data-byok-eye="custom" title="Show or hide key" aria-label="Show or hide key">${ICONS.eye}</button>
      </div>
      <div class="byok-controls">
        <label class="toggle-label" style="font-size:11.5px"><input type="checkbox" data-custom-field="vision" ${custom.vision ? 'checked' : ''}><span class="toggle"></span><span>Supports images</span></label>
        <div class="byok-btn-group">
          <button type="button" class="subtle-button" data-byok-test="custom">Test</button>
          <button type="button" class="subtle-button" data-byok-save="custom">Save</button>
          ${custom.key ? `<button type="button" class="subtle-button danger-text" data-byok-clear="custom">Clear</button>` : ''}
        </div>
      </div>
      <div class="byok-test-result" data-byok-result="custom"></div>
    </div>`;

    const cfRow = `<div class="settings-row" data-byok-card="cloudflare">
      <div><strong>Cloudflare Workers AI</strong><small>Chat, Llama 3.2 Vision &amp; free FLUX.1 image generation</small></div>
      <div class="byok-btn-group" style="align-items:center">
        <span class="status-pill ${cfServer?.serverConfigured ? 'ready' : ''}">${cfServer?.serverConfigured ? 'Connected' : 'Not bound'}</span>
        ${cfServer?.serverConfigured ? `<button type="button" class="subtle-button" data-byok-test="cloudflare" style="min-height:28px;padding:0 9px;font-size:11px">Test</button>` : ''}
      </div>
    </div>
    <div class="byok-test-result" data-byok-result="cloudflare"></div>`;

    return `${cards}${customCard}${cfRow}
      <p class="tiny muted" style="line-height:1.5;margin:10px 0 0">Your pasted keys are stored <strong>only in this browser's localStorage</strong>, never saved in the database, and sent directly over HTTPS when used.</p>`;
  };

  const content = `<div>
    <div class="settings-tabs wide" role="tablist">
      <button type="button" class="settings-tab ${initialTab === 'keys' ? 'active' : ''}" data-settings-tab="keys" role="tab">API Keys</button>
      <button type="button" class="settings-tab ${initialTab === 'models' ? 'active' : ''}" data-settings-tab="models" role="tab">Models</button>
      <button type="button" class="settings-tab ${initialTab === 'security' ? 'active' : ''}" data-settings-tab="security" role="tab">Security</button>
      <button type="button" class="settings-tab ${initialTab === 'prefs' ? 'active' : ''}" data-settings-tab="prefs" role="tab">Prefs</button>
    </div>
    <div id="settings-pane-keys" class="${initialTab === 'keys' ? '' : 'hidden'}">
      <div id="vault-keys-section"><p class="tiny muted">Loading saved cloud API keys…</p></div>
      <details style="margin-top:12px">
        <summary class="tiny muted" style="cursor:pointer;font-weight:600">Quick browser-only keys (optional fallback)</summary>
        <div style="margin-top:10px">${renderByokCards()}</div>
      </details>
    </div>
    <div id="settings-pane-models" class="${initialTab === 'models' ? '' : 'hidden'}">
      <div id="custom-models-section"><p class="tiny muted">Loading models…</p></div>
    </div>
    <div id="settings-pane-security" class="${initialTab === 'security' ? '' : 'hidden'}">
      <div id="security-section"><p class="tiny muted">Loading account &amp; security…</p></div>
    </div>
    <div id="settings-pane-prefs" class="${initialTab === 'prefs' ? '' : 'hidden'}">
      <div class="settings-row">
        <div><strong>Appearance</strong><small>Switch between dark and light themes.</small></div>
        <button type="button" class="subtle-button" id="settings-theme-btn">${isLight ? `${ICONS.moon} Dark mode` : `${ICONS.sun} Light mode`}</button>
      </div>
      <div class="settings-row">
        <div><strong>Automatic fallback</strong><small>Try another model/key on 429, 413 (too large), or service errors.</small></div>
        <label class="toggle-label"><input type="checkbox" id="settings-fallback-toggle" ${state.autoFallback ? 'checked' : ''}><span class="toggle"></span></label>
      </div>
      <div class="settings-row">
        <div><strong>Zero-Cost fallback mode</strong><small>Never auto-switch to paid API keys during fallback.</small></div>
        <label class="toggle-label"><input type="checkbox" id="settings-zerocost-toggle" ${state.zeroCostMode ? 'checked' : ''}><span class="toggle"></span></label>
      </div>
      <div class="settings-row">
        <div><strong>Show paid models</strong><small>Include paid OpenRouter, Gemini &amp; custom models in the picker.</small></div>
        <label class="toggle-label"><input type="checkbox" id="settings-paid-toggle" ${state.showPaidModels ? 'checked' : ''}><span class="toggle"></span></label>
      </div>
      <div class="modal-form" style="margin-top:10px">
        <label for="settings-tts-voice">Read-aloud voice</label>
        <div class="byok-input-row">
          <select id="settings-tts-voice" class="modal-input" style="flex:1"></select>
          <button type="button" class="subtle-button" id="settings-tts-test">Test</button>
        </div>
        <label for="settings-tts-rate">Speaking speed</label>
        <select id="settings-tts-rate" class="modal-input">
          <option value="0.9">0.9x · Relaxed</option>
          <option value="1">1.0x · Natural</option>
          <option value="1.1">1.1x · Brisk</option>
          <option value="1.25">1.25x · Fast</option>
        </select>
      </div>
      <div class="modal-form" style="margin-top:10px">
        <label for="settings-system-instructions">Personal instructions (shared across projects)</label>
        <textarea id="settings-system-instructions" class="modal-input modal-textarea" rows="3" maxlength="2000" placeholder="Optional tone, language, or coding preferences…"></textarea>
        <button type="button" class="subtle-button" id="settings-save-prefs" style="align-self:flex-start;margin-top:6px">Save instructions</button>
      </div>
      <div id="usage-section" style="margin-top:12px"></div>
      <p class="settings-section-label">KEYBOARD SHORTCUTS</p>
      <div class="shortcuts-list">
        <div class="shortcut-item"><span>Send message</span><kbd>Enter</kbd></div>
        <div class="shortcut-item"><span>New line</span><kbd>Shift+Enter</kbd></div>
        <div class="shortcut-item"><span>Save file / memory</span><kbd>Ctrl+S</kbd></div>
        <div class="shortcut-item"><span>Global search</span><kbd>Ctrl+K</kbd></div>
        <div class="shortcut-item"><span>New chat</span><kbd>Alt+N</kbd></div>
        <div class="shortcut-item"><span>Close modal / menu</span><kbd>Esc</kbd></div>
      </div>
    </div>
  </div>`;

  showModal('AITHERIX settings', 'Paste your own API keys, test connections, and customize preferences.', content, 'Done', async close => close(), {
    hideCancel: true,
  });

  const modal = $('#modal-card');
  // Tab switching
  modal.querySelectorAll('[data-settings-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.settingsTab;
      modal.querySelectorAll('[data-settings-tab]').forEach(t => t.classList.toggle('active', t.dataset.settingsTab === target));
      ['keys', 'models', 'security', 'prefs'].forEach(pane => {
        $(`#settings-pane-${pane}`)?.classList.toggle('hidden', pane !== target);
      });
    });
  });

  // Load encrypted cloud vault, models manager, security & usage asynchronously.
  healthPromise.then(() => {
    const cfPill = modal.querySelector('[data-byok-card="cloudflare"] .status-pill');
    const cfServer = state.providers.find(sp => sp.id === 'cloudflare');
    if (cfPill && cfServer) {
      cfPill.className = `status-pill ${cfServer.serverConfigured ? 'ready' : ''}`;
      cfPill.textContent = cfServer.serverConfigured ? 'Connected' : 'Not bound';
    }
  });
  loadVaultSection(modal);
  loadModelsSection(modal);
  loadSecuritySection(modal);
  loadPrefsAndUsage(modal);

  // Eye toggles
  modal.querySelectorAll('[data-byok-eye]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.byokEye;
      const inp = p === 'custom' ? modal.querySelector('[data-custom-field="key"]') : modal.querySelector(`[data-byok-input="${p}"]`);
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
    });
  });

  const readProviderDraft = p => {
    if (p === 'custom') {
      return {
        label: modal.querySelector('[data-custom-field="label"]')?.value.trim() || 'Custom API',
        model: modal.querySelector('[data-custom-field="model"]')?.value.trim() || '',
        baseUrl: modal.querySelector('[data-custom-field="baseUrl"]')?.value.trim() || '',
        key: modal.querySelector('[data-custom-field="key"]')?.value.trim() || '',
        vision: Boolean(modal.querySelector('[data-custom-field="vision"]')?.checked),
        prefer: true,
      };
    }
    return {
      key: modal.querySelector(`[data-byok-input="${p}"]`)?.value.trim() || '',
      prefer: modal.querySelector(`[data-byok-mode="${p}"]`)?.value === 'prefer',
    };
  };

  // Save key
  modal.querySelectorAll('[data-byok-save]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const p = btn.dataset.byokSave;
      const draft = readProviderDraft(p);
      if (p === 'custom') {
        if (!draft.key || !draft.baseUrl || !draft.model) {
          toast('Fill in Base URL, Model ID, and API key for your custom provider.', 'error');
          return;
        }
        if (!/^https:\/\//i.test(draft.baseUrl)) {
          toast('Custom API Base URL must start with https://', 'error');
          return;
        }
        state.byokKeys.custom = draft;
      } else {
        if (!draft.key) { toast('Paste an API key first, or click Clear.', 'error'); return; }
        state.byokKeys[p] = draft;
      }
      saveByokKeys(state.byokKeys);
      await refreshHealth();
      await loadModels(state.selectedProvider, true);
      const pill = modal.querySelector(`[data-byok-status="${CSS.escape(p)}"]`);
      if (pill) {
        pill.className = 'status-pill ready';
        pill.textContent = p === 'custom' ? 'Active' : (draft.prefer ? 'Your key active' : 'Fallback key ready');
      }
      toast(`${providerName(p)} key saved in this browser.`);
    });
  });

  // Clear key
  modal.querySelectorAll('[data-byok-clear]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const p = btn.dataset.byokClear;
      delete state.byokKeys[p];
      saveByokKeys(state.byokKeys);
      await refreshHealth();
      toast(`${providerName(p)} key removed from this browser.`);
      showSettings('keys');
    });
  });

  // Test connection
  modal.querySelectorAll('[data-byok-test]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const p = btn.dataset.byokTest;
      const resEl = modal.querySelector(`[data-byok-result="${CSS.escape(p)}"]`);
      const tempByok = { ...getByokPayload() };
      if (p !== 'cloudflare') {
        const draft = readProviderDraft(p);
        if (p === 'custom') {
          if (draft.key && draft.baseUrl && draft.model) tempByok.custom = draft;
        } else if (draft.key) {
          tempByok[p] = { key: draft.key, prefer: true };
        }
      }
      if (resEl) { resEl.className = 'byok-test-result'; resEl.textContent = 'Testing connection…'; }
      setLoading(btn, true, 'Testing…');
      try {
        const result = await api('/api/providers/test', {
          method: 'POST',
          body: JSON.stringify({ provider: p, byokKeys: tempByok }),
        });
        if (result.ok) {
          if (resEl) {
            resEl.className = 'byok-test-result ok';
            resEl.textContent = `✓ Working · ${result.model} responded in ${result.latencyMs}ms${result.keySource === 'byok' ? ' (your key)' : ''}`;
          }
        } else {
          if (resEl) {
            resEl.className = 'byok-test-result err';
            resEl.textContent = `✗ Failed · ${result.error || 'Unknown error'}`;
          }
        }
      } catch (err) {
        if (resEl) { resEl.className = 'byok-test-result err'; resEl.textContent = `✗ ${err.message}`; }
      } finally {
        setLoading(btn, false);
      }
    });
  });

  $('#settings-theme-btn')?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    $('#settings-theme-btn').innerHTML = next === 'light' ? `${ICONS.moon} Dark mode` : `${ICONS.sun} Light mode`;
  });
  $('#settings-fallback-toggle')?.addEventListener('change', event => {
    state.autoFallback = event.target.checked;
    $('#auto-fallback').checked = state.autoFallback;
    localStorage.setItem('maw-auto-fallback', String(state.autoFallback));
    api('/api/user/settings', { method: 'PUT', body: JSON.stringify({ autoFallback: state.autoFallback }) }).catch(() => {});
  });
  $('#settings-zerocost-toggle')?.addEventListener('change', event => {
    state.zeroCostMode = event.target.checked;
    api('/api/user/settings', { method: 'PUT', body: JSON.stringify({ zeroCostMode: state.zeroCostMode }) }).catch(() => {});
    toast(state.zeroCostMode ? 'Zero-cost fallback mode enabled.' : 'Paid API keys allowed in fallback.');
  });
  $('#settings-paid-toggle')?.addEventListener('change', async event => {
    state.showPaidModels = event.target.checked;
    const paidChk = $('#show-paid-models');
    if (paidChk) paidChk.checked = state.showPaidModels;
    await loadModels(state.selectedProvider, true);
  });
  const voiceSelect = $('#settings-tts-voice');
  const rateSelect = $('#settings-tts-rate');
  const populateVoices = () => {
    if (!voiceSelect) return;
    const voices = getRankedVoices('en-US');
    const cur = state.ttsPrefs.voiceName || '';
    const autoVoice = pickBestVoice('', 'en-US');
    const autoLabel = autoVoice ? `Auto (${autoVoice.name})` : 'Auto (best available)';
    voiceSelect.innerHTML = `<option value="">${escapeHtml(autoLabel)}</option>` +
      voices.map(v => `<option value="${escapeHtml(v.name)}" ${v.name === cur ? 'selected' : ''}>${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`).join('');
  };
  populateVoices();
  if ('speechSynthesis' in window) {
    speechSynthesis.addEventListener?.('voiceschanged', populateVoices, { once: true });
  }
  if (rateSelect) rateSelect.value = String(state.ttsPrefs.rate || 1);
  voiceSelect?.addEventListener('change', () => {
    state.ttsPrefs.voiceName = voiceSelect.value || '';
    saveTtsPrefs(state.ttsPrefs);
  });
  rateSelect?.addEventListener('change', () => {
    state.ttsPrefs.rate = Number(rateSelect.value) || 1;
    saveTtsPrefs(state.ttsPrefs);
  });
  $('#settings-tts-test')?.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) {
      toast('Read aloud is not supported in this browser.', 'error');
      return;
    }
    stopReadAloud();
    const chosen = pickBestVoice(state.ttsPrefs.voiceName, 'en-US');
    const sample = new SpeechSynthesisUtterance('Hey there! Your read-aloud voice is ready to go.');
    sample.lang = chosen?.lang || 'en-US';
    sample.rate = state.ttsPrefs.rate || 1;
    sample.pitch = 1;
    if (chosen) sample.voice = chosen;
    speechSynthesis.speak(sample);
  });
  $('#settings-save-prefs')?.addEventListener('click', async () => {
    const val = $('#settings-system-instructions')?.value || '';
    await api('/api/user/settings', { method: 'PUT', body: JSON.stringify({ systemInstructions: val }) });
    toast('Personal instructions saved.');
  });
}

async function copyHandoff() {
  let prompt;
  if (state.activeProject && (state.authenticated || !state.authRequired)) {
    const data = await api(`/api/projects/${state.activeProject.id}/handoff`);
    const memory = data.memory ? normalizeMemory(data.memory) : state.memory;
    prompt = `You are continuing an existing project in AITHERIX. Read this context first and continue from the current state. Do not repeat completed work.\n\nPROJECT: ${data.project?.name || state.activeProject.name}\nDESCRIPTION: ${data.project?.description || ''}\n\nPROJECT SUMMARY:\n${memory.summary || 'Not recorded'}\n\nCURRENT TASK:\n${memory.currentTask || 'Not recorded'}\n\nCOMPLETED:\n${memory.completed.join('\n') || 'Not recorded'}\n\nIMPORTANT DECISIONS:\n${memory.decisions.join('\n') || 'Not recorded'}\n\nNEXT STEPS:\n${memory.nextSteps.join('\n') || 'Not recorded'}\n\nRECENT CONVERSATION:\n${(data.recentMessages || []).map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n') || 'No recent messages'}\n\nAsk for the relevant files if they are not attached. State what you understand, then continue with the next unfinished task.`;
  } else {
    const recent = (state.messages || []).filter(m => m && m.content).slice(-20);
    if (!recent.length) {
      toast('Start a conversation first to copy context for another AI.', 'error');
      return;
    }
    prompt = `You are continuing a conversation from AITHERIX. Read this context first and continue seamlessly.\n\nRECENT CONVERSATION:\n${recent.map(m => `${String(m.role || 'user').toUpperCase()}: ${m.content}`).join('\n\n')}\n\nState briefly what you understand, then continue helping.`;
  }
  await copyToClipboard(prompt);
  toast('Context copied to clipboard.');

  showModal(
    'Continue with another AI',
    'Your latest project context is copied. Open an AI below and paste it into a new chat.',
    `<div>
      <div class="settings-row"><div><strong>ChatGPT</strong><small>chatgpt.com</small></div><button type="button" class="subtle-button" data-open-ai="chatgpt">Open</button></div>
      <div class="settings-row"><div><strong>Claude</strong><small>claude.ai</small></div><button type="button" class="subtle-button" data-open-ai="claude">Open</button></div>
      <div class="settings-row"><div><strong>Kimi</strong><small>kimi.com</small></div><button type="button" class="subtle-button" data-open-ai="kimi">Open</button></div>
      <p class="tiny muted" style="margin-top:12px;line-height:1.55">External AI websites do not share this workspace's database. Paste the copied context there to continue seamlessly.</p>
    </div>`,
    'Done',
    async close => close(),
    { hideCancel: true }
  );
  $$('[data-open-ai]').forEach(button => {
    button.onclick = () => {
      const urls = { chatgpt: 'https://chatgpt.com/', claude: 'https://claude.ai/new', kimi: 'https://www.kimi.com/' };
      window.open(urls[button.dataset.openAi], '_blank', 'noopener,noreferrer');
    };
  });
}

function exportConversation() {
  if (!state.messages.length) {
    toast('There is no conversation to export.', 'error');
    return;
  }
  const markdown = `# ${state.activeConversation?.title || 'Conversation'}\n\nProject: ${state.activeProject?.name || ''}\n\n` +
    state.messages.map(m => {
      const body = m.role === 'user' ? getVisibleUserContent(m.content) : m.content;
      return `## ${m.role === 'user' ? 'You' : providerName(m.provider || 'AI')}\n\n${body}\n`;
    }).join('\n');
  downloadBlob(
    new Blob([markdown], { type: 'text/markdown' }),
    `${(state.activeConversation?.title || 'conversation').replace(/[^a-z0-9-_]+/gi, '-').toLowerCase()}.md`
  );
  toast('Conversation exported as Markdown.');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function saveGeneratedCode(key) {
  const item = state.codeBlocks.get(key);
  if (!item || !state.activeProject) return;
  const extension = ({
    javascript: 'js', js: 'js', typescript: 'ts', ts: 'ts', tsx: 'tsx', jsx: 'jsx',
    python: 'py', py: 'py', html: 'html', css: 'css', json: 'json', sql: 'sql',
    bash: 'sh', shell: 'sh', sh: 'sh', markdown: 'md', md: 'md', yaml: 'yml', yml: 'yml', text: 'txt',
  })[item.language.toLowerCase()] || 'txt';
  const name = await promptModal('Save code as project file', 'This code block will be saved directly to your project files.', 'File name', `snippet.${extension}`, `example.${extension}`, 'Save file');
  if (!name) return;
  try {
    const data = await api('/api/files/generated', {
      method: 'POST',
      body: JSON.stringify({ projectId: state.activeProject.id, name, content: item.code, contentType: 'text/plain; charset=utf-8' }),
    });
    await loadFiles();
    toast(`${data.file.name} saved to project files.`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

function toggleReadAloud(messageId) {
  if (!('speechSynthesis' in window)) {
    toast('Read aloud is not supported in this browser.', 'error');
    return;
  }
  if (state.speakingMessageId === messageId) {
    stopReadAloud();
    return;
  }
  const message = state.messages.find(m => m.id === messageId);
  if (!message) return;
  stopReadAloud();
  const speechText = stripMarkdownForSpeech(message.content);
  const chunks = splitSpeechChunks(speechText, 190);
  if (!chunks.length) {
    toast('Nothing to read aloud in this message.', 'error');
    return;
  }
  const runId = ++state.ttsRunId;
  const targetLang = detectSpeechLang(speechText);
  const chosenVoice = pickBestVoice(state.ttsPrefs.voiceName, targetLang);
  const baseRate = Number(state.ttsPrefs.rate) || 1.0;
  // Slightly soften speaking rate for long natural voices so it feels calm and conversational.
  const rate = Math.min(1.4, Math.max(0.75, baseRate));
  state.speakingMessageId = messageId;
  state.ttsPaused = false;
  state.ttsChunkIndex = 0;
  state.ttsChunkTotal = chunks.length;
  state.ttsCurrentSnippet = chunks[0] || '';
  state.ttsSearchCursor = 0;
  updateReadAloudButtons();
  updateTtsPlayerBar();

  // Keep Chromium from silently pausing long utterances after ~15s.
  clearTtsKeepAlive();
  state.ttsKeepAliveTimer = setInterval(() => {
    if (state.ttsRunId !== runId || !state.speakingMessageId || state.ttsPaused) {
      if (state.ttsRunId !== runId || !state.speakingMessageId) clearTtsKeepAlive();
      return;
    }
    try {
      if (speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause();
        speechSynthesis.resume();
      }
    } catch { /* ignore */ }
  }, 10000);

  const speakChunk = index => {
    if (state.ttsRunId !== runId) return;
    if (index >= chunks.length) {
      clearTtsKeepAlive();
      clearSpeakingHighlight();
      state.speakingMessageId = null;
      state.ttsPaused = false;
      state.ttsCurrentSnippet = '';
      updateReadAloudButtons();
      updateTtsPlayerBar();
      return;
    }
    const textChunk = chunks[index];
    state.ttsChunkIndex = index;
    state.ttsCurrentSnippet = textChunk;
    state.ttsBoundarySeen = false;
    clearTtsWordTimer();
    updateTtsPlayerBar();
    const chunkLoc = highlightSpeakingChunk(messageId, textChunk);

    const words = [];
    const wordRe = /\S+/g;
    let wm;
    while ((wm = wordRe.exec(textChunk)) !== null) {
      words.push({ text: wm[0], index: wm.index, length: wm[0].length });
    }

    const startFallbackStepper = () => {
      if (state.ttsRunId !== runId || state.ttsBoundarySeen || !chunkLoc || !words.length) return;
      let wi = 0;
      const stepNext = () => {
        if (state.ttsRunId !== runId || state.ttsBoundarySeen || state.ttsPaused) return;
        if (wi >= words.length) { state.ttsResumeWordStepper = null; return; }
        const w = words[wi++];
        highlightSpeakingWord(messageId, chunkLoc, w.index, w.length, w.text);
        const msPerWord = Math.max(150, Math.min(620, (w.length * 46 + 120) / rate));
        state.ttsWordTimer = setTimeout(stepNext, msPerWord);
      };
      state.ttsResumeWordStepper = stepNext;
      stepNext();
    };

    const utterance = new SpeechSynthesisUtterance(textChunk);
    utterance.lang = chosenVoice?.lang || targetLang;
    utterance.rate = rate;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    if (chosenVoice) utterance.voice = chosenVoice;
    utterance.onstart = () => {
      if (state.ttsRunId !== runId) return;
      // Start word stepper only if voice doesn't emit native onboundary events.
      clearTtsWordTimer();
      state.ttsWordTimer = setTimeout(() => {
        if (state.ttsRunId === runId && !state.ttsBoundarySeen) startFallbackStepper();
      }, 280);
    };
    utterance.onboundary = event => {
      if (state.ttsRunId !== runId || !chunkLoc) return;
      if (event.name && event.name !== 'word') return;
      state.ttsBoundarySeen = true;
      clearTtsWordTimer();
      const idx = typeof event.charIndex === 'number' ? event.charIndex : 0;
      const len = typeof event.charLength === 'number' ? event.charLength : 0;
      const sliceWord = textChunk.slice(idx).match(/^\S+/)?.[0] || '';
      highlightSpeakingWord(messageId, chunkLoc, idx, len || sliceWord.length, sliceWord);
    };
    utterance.onend = () => {
      if (state.ttsRunId !== runId) return;
      clearTtsWordTimer();
      // Tiny breathing pause between sentence chunks sounds more natural.
      setTimeout(() => { if (state.ttsRunId === runId) speakChunk(index + 1); }, 90);
    };
    utterance.onerror = event => {
      if (state.ttsRunId !== runId) return;
      clearTtsWordTimer();
      if (event?.error !== 'canceled' && event?.error !== 'interrupted') {
        toast('Could not finish reading aloud.', 'error');
      }
      clearTtsKeepAlive();
      clearSpeakingHighlight();
      state.speakingMessageId = null;
      state.ttsPaused = false;
      state.ttsCurrentSnippet = '';
      updateReadAloudButtons();
      updateTtsPlayerBar();
    };
    try { speechSynthesis.resume(); } catch { /* ignore */ }
    speechSynthesis.speak(utterance);
  };
  // Short delay after cancel() avoids dropped utterances on iOS Safari and mobile Chrome.
  setTimeout(() => { if (state.ttsRunId === runId) speakChunk(0); }, 60);
}

async function guardNotSending() {
  if (!state.sending) return true;
  const stop = await confirmModal('Stop current response?', 'A reply is still generating. Stop it and switch now?', 'Stop & continue', true);
  if (!stop) return false;
  state.abortController?.abort();
  return true;
}

// Theme, auth, and startup
function applyTheme(theme) {
  const value = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', value);
  localStorage.setItem('maw-theme', value);
  const btn = $('#theme-toggle');
  if (btn) {
    btn.innerHTML = value === 'light' ? ICONS.moon : ICONS.sun;
    btn.title = value === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
  }
  const meta = $('#theme-color-meta');
  if (meta) meta.setAttribute('content', value === 'light' ? '#ffffff' : '#000000');
}

function renderAvatarInto(el, avatarUrl, fallbackLetter) {
  if (!el) return;
  el.textContent = '';
  if (avatarUrl && (/^https:\/\//i.test(avatarUrl) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(avatarUrl))) {
    const img = document.createElement('img');
    img.src = avatarUrl;
    img.alt = '';
    img.style.cssText = 'width:100%;height:100%;border-radius:inherit;object-fit:cover;display:block';
    el.append(img);
  } else {
    el.textContent = (fallbackLetter || 'U').charAt(0).toUpperCase();
  }
}

function updateAccountUi() {
  const nameEl = $('#account-name');
  const emailEl = $('#account-email');
  const avatarEl = $('#account-avatar');
  const mNameEl = $('#account-menu-name');
  const mEmailEl = $('#account-menu-email');
  const mAvatarEl = $('#account-menu-avatar');
  if (state.user) {
    const label = state.user.name || state.user.email || 'Account';
    if (nameEl) nameEl.textContent = label;
    if (emailEl) emailEl.textContent = state.user.email || '';
    renderAvatarInto(avatarEl, state.user.avatarUrl, label);
    if (mNameEl) mNameEl.textContent = label;
    if (mEmailEl) mEmailEl.textContent = state.user.email || '';
    renderAvatarInto(mAvatarEl, state.user.avatarUrl, label);
  } else if (state.authRequired && !state.authenticated) {
    if (nameEl) nameEl.textContent = 'Guest';
    if (emailEl) emailEl.textContent = 'Log in / Sign up';
    renderAvatarInto(avatarEl, '', 'G');
    if (mNameEl) mNameEl.textContent = 'Guest';
    if (mEmailEl) mEmailEl.textContent = 'Log in / Sign up';
    renderAvatarInto(mAvatarEl, '', 'G');
  } else {
    if (nameEl) nameEl.textContent = 'Personal workspace';
    if (emailEl) emailEl.textContent = 'Private instance';
    renderAvatarInto(avatarEl, '', 'P');
    if (mNameEl) mNameEl.textContent = 'Personal workspace';
    if (mEmailEl) mEmailEl.textContent = 'Private instance';
    renderAvatarInto(mAvatarEl, '', 'P');
  }
}

function closeAccountMenu() {
  const menu = $('#account-menu');
  const btn = $('#account-menu-btn');
  menu?.classList.add('hidden');
  btn?.setAttribute('aria-expanded', 'false');
}

function toggleAccountMenu() {
  if (state.authRequired && !state.authenticated) {
    closeMobileSidebar();
    showLoginScreen();
    return;
  }
  const menu = $('#account-menu');
  const btn = $('#account-menu-btn');
  if (!menu) return;
  const open = menu.classList.toggle('hidden') === false;
  btn?.setAttribute('aria-expanded', String(open));
}

function showProfileModal() {
  const user = state.user || {};
  let draftAvatar = user.avatarUrl || '';
  const initialName = user.name || '';
  const initialEmail = user.email || '';

  const content = `<div class="modal-form">
    <div class="profile-avatar-row">
      <div class="avatar profile-avatar-preview" id="profile-avatar-preview"></div>
      <div class="profile-avatar-actions">
        <div class="profile-avatar-btns">
          <label class="subtle-button" for="profile-avatar-file">Change image</label>
          <input id="profile-avatar-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
          <button type="button" class="subtle-button danger-text" id="profile-avatar-remove">Remove</button>
        </div>
        <input id="profile-avatar-url" class="modal-input" type="url" placeholder="Or paste https:// image URL…" value="${escapeHtml(/^https:\/\//i.test(draftAvatar) ? draftAvatar : '')}" />
      </div>
    </div>
    <label for="profile-name-input">Name</label>
    <input id="profile-name-input" class="modal-input" type="text" maxlength="80" placeholder="Your name" value="${escapeHtml(initialName)}" />
    <label for="profile-email-input">Email ID</label>
    <input id="profile-email-input" class="modal-input" type="email" maxlength="160" placeholder="you@example.com" value="${escapeHtml(initialEmail)}" />
    <div id="profile-pw-group" class="hidden">
      <label for="profile-current-pw">Current password (required to change email)</label>
      <input id="profile-current-pw" class="modal-input" type="password" autocomplete="current-password" placeholder="Enter your current password" />
    </div>
  </div>`;

  showModal('Profile', 'Update your profile picture, name, and email address.', content, 'Update', async close => {
    const name = $('#profile-name-input')?.value.trim() || '';
    const email = $('#profile-email-input')?.value.trim() || '';
    const currentPassword = $('#profile-current-pw')?.value || '';
    if (!name) { toast('Name is required.', 'error'); return; }
    if (!email) { toast('Email ID is required.', 'error'); return; }
    const emailChanged = email.toLowerCase() !== initialEmail.toLowerCase();
    if (emailChanged && user.hasPassword && !currentPassword) {
      toast('Enter your current password to change your email address.', 'error');
      $('#profile-current-pw')?.focus();
      return;
    }
    const res = await api('/api/user/profile', {
      method: 'PATCH',
      body: JSON.stringify({ name, email, avatarUrl: draftAvatar, ...(emailChanged ? { currentPassword } : {}) }),
    });
    state.user = res.user || { ...state.user, name, email, avatarUrl: draftAvatar };
    updateAccountUi();
    close();
    toast('Profile updated.');
  });

  const emailInputEl = $('#profile-email-input');
  const pwGroupEl = $('#profile-pw-group');
  const syncEmailPwPrompt = () => {
    const changed = (emailInputEl?.value.trim().toLowerCase() || '') !== initialEmail.toLowerCase();
    pwGroupEl?.classList.toggle('hidden', !(changed && user.hasPassword));
  };
  emailInputEl?.addEventListener('input', syncEmailPwPrompt);

  const previewEl = $('#profile-avatar-preview');
  const urlInput = $('#profile-avatar-url');
  const fileInput = $('#profile-avatar-file');
  const removeBtn = $('#profile-avatar-remove');
  const refreshPreview = () => renderAvatarInto(previewEl, draftAvatar, $('#profile-name-input')?.value || initialName || 'U');
  refreshPreview();

  fileInput?.addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 180 * 1024) {
      toast('Please choose an image under 180 KB.', 'error');
      fileInput.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      draftAvatar = String(reader.result || '');
      if (urlInput) urlInput.value = '';
      refreshPreview();
    };
    reader.readAsDataURL(file);
  });
  urlInput?.addEventListener('input', () => {
    const v = urlInput.value.trim();
    if (!v || /^https:\/\//i.test(v)) {
      draftAvatar = v;
      refreshPreview();
    }
  });
  removeBtn?.addEventListener('click', () => {
    draftAvatar = '';
    if (urlInput) urlInput.value = '';
    if (fileInput) fileInput.value = '';
    refreshPreview();
  });
  $('#profile-name-input')?.addEventListener('input', refreshPreview);
}

let turnstileScriptPromise = null;
function loadTurnstileScript() {
  if (window.turnstile) return Promise.resolve();
  if (turnstileScriptPromise) return turnstileScriptPromise;
  turnstileScriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not load security check.'));
    document.head.append(s);
  });
  return turnstileScriptPromise;
}

async function renderTurnstileWidget(action = 'login') {
  const host = $('#turnstile-container');
  const cfg = state.authConfig;
  state.turnstileToken = '';
  if (!host) return;
  if (!cfg?.turnstileEnabled || !cfg.turnstileSiteKey || state.authMode === 'legacy') {
    host.classList.add('hidden');
    host.innerHTML = '';
    state.turnstileWidgetId = null;
    return;
  }
  host.classList.remove('hidden');
  try {
    await loadTurnstileScript();
    host.innerHTML = '';
    state.turnstileWidgetId = window.turnstile.render(host, {
      sitekey: cfg.turnstileSiteKey,
      action,
      theme: (document.documentElement.getAttribute('data-theme') || 'dark') === 'light' ? 'light' : 'dark',
      callback: token => { state.turnstileToken = token; },
      'expired-callback': () => { state.turnstileToken = ''; },
      'error-callback': () => { state.turnstileToken = ''; },
    });
  } catch { /* handled on submit */ }
}

function resetTurnstileWidget() {
  state.turnstileToken = '';
  if (window.turnstile && state.turnstileWidgetId !== null) {
    try { window.turnstile.reset(state.turnstileWidgetId); } catch { /* ignore */ }
  }
}

function setAuthMode(mode) {
  state.authMode = mode;
  const heading = $('#auth-heading');
  const sub = $('#auth-subheading');
  const nameGrp = $('#auth-name-group');
  const emailGrp = $('#auth-email-group');
  const pwGrp = $('#auth-password-group');
  const pwLabel = $('#login-password-label');
  const codeGrp = $('#auth-code-group');
  const submitLbl = $('#login-submit-label');
  const forgotLink = $('#auth-forgot-link');
  const legacyToggle = $('#auth-legacy-toggle');
  const backLink = $('#auth-back-login');
  const errEl = $('#login-error');
  const infoEl = $('#login-info');
  if (errEl) errEl.textContent = '';
  if (infoEl) { infoEl.textContent = ''; infoEl.classList.add('hidden'); }

  const cfg = state.authConfig || {};

  nameGrp?.classList.toggle('hidden', mode !== 'signup');
  emailGrp?.classList.toggle('hidden', mode === 'legacy');
  pwGrp?.classList.toggle('hidden', !['login', 'signup', 'reset', 'legacy'].includes(mode));
  codeGrp?.classList.toggle('hidden', mode !== 'reset');
  forgotLink?.classList.toggle('hidden', !((mode === 'email' || mode === 'login') && cfg.emailEnabled));
  legacyToggle?.classList.toggle('hidden', !(mode === 'email' && cfg.legacyPasswordEnabled));
  backLink?.classList.toggle('hidden', !['login', 'signup', 'forgot', 'reset', 'legacy'].includes(mode));
  if (backLink) backLink.textContent = mode === 'login' || mode === 'signup' ? 'Use a different email' : 'Back to log in';

  const setSubmitLabel = text => { if (submitLbl) submitLbl.textContent = text; };

  if (mode === 'email') {
    heading.textContent = 'Log in or sign up';
    sub.textContent = "You'll get smarter responses and can upload files, images, and more.";
    setSubmitLabel('Continue');
    renderTurnstileWidget('login');
  } else if (mode === 'login') {
    heading.textContent = 'Welcome back';
    sub.textContent = 'Enter your password to log in.';
    pwLabel.textContent = 'Password';
    setSubmitLabel('Log in');
    renderTurnstileWidget('login');
    setTimeout(() => $('#login-password')?.focus(), 40);
  } else if (mode === 'signup') {
    heading.textContent = 'Create your account';
    sub.textContent = 'Add your name and a password to finish signing up.';
    pwLabel.textContent = 'Password (min 8 chars)';
    setSubmitLabel('Create account');
    renderTurnstileWidget('signup');
    setTimeout(() => $('#login-name')?.focus(), 40);
  } else if (mode === 'forgot') {
    heading.textContent = 'Reset your password';
    sub.textContent = 'Enter your account email to receive a 6-digit reset OTP.';
    setSubmitLabel('Send reset code');
    renderTurnstileWidget('reset');
  } else if (mode === 'reset') {
    heading.textContent = 'Set a new password';
    sub.textContent = 'Enter the 6-digit OTP sent to your email.';
    pwLabel.textContent = 'New password';
    setSubmitLabel('Update password');
    renderTurnstileWidget('reset');
  } else if (mode === 'legacy') {
    heading.textContent = 'Workspace password';
    sub.textContent = 'Sign in with the configured owner password.';
    pwLabel.textContent = 'Workspace password';
    setSubmitLabel('Unlock workspace');
    renderTurnstileWidget('login');
  }
}

function closeLoginScreen() {
  $('#login-screen')?.classList.add('hidden');
}

function showLoginScreen(notice = '') {
  $('#app')?.classList.remove('hidden');
  $('#login-screen')?.classList.remove('hidden');
  $('#login-password').value = '';
  $('#login-error').textContent = '';
  const infoEl = $('#login-info');
  const cfg = state.authConfig || {};
  const hasOauth = Boolean(cfg.googleEnabled || cfg.githubEnabled);
  $('#oauth-buttons')?.classList.toggle('hidden', !hasOauth);
  $('#auth-divider')?.classList.toggle('hidden', !hasOauth);
  $('#oauth-google')?.classList.toggle('hidden', !cfg.googleEnabled);
  $('#oauth-github')?.classList.toggle('hidden', !cfg.githubEnabled);
  setAuthMode(cfg.googleEnabled || cfg.githubEnabled || cfg.emailEnabled || state.authConfig?.authEnabled ? 'email' : 'legacy');
  if (notice && infoEl) {
    infoEl.textContent = notice;
    infoEl.classList.remove('hidden');
  }
  setTimeout(() => ($('#login-email')?.offsetParent ? $('#login-email') : $('#login-password'))?.focus(), 80);
}

function clearWorkspaceSessionState() {
  stopReadAloud();
  stopVoiceInput();
  state.authenticated = false;
  state.user = null;
  state.vaultKeys = [];
  state.activeProject = null;
  state.activeConversation = null;
  state.messages = [];
  state.projects = [];
  state.conversations = [];
  state.files = [];
  state.attached = [];
  state.uploading = [];
  state.memoryDirty = false;
  updateUploadUi();
  updateAccountUi();
  resetEditor();
  renderProjects();
  renderChats();
  renderMessages();
}

async function logout() {
  try { await api('/api/auth/logout', { method: 'POST', body: '{}' }); } catch { /* ignore */ }
  clearWorkspaceSessionState();
  showLoginScreen();
  toast('Logged out.');
}

async function loadVaultSection(modal) {
  const host = modal.querySelector('#vault-keys-section');
  if (!host) return;
  try {
    const data = await api('/api/vault');
    state.vaultKeys = data.keys || [];
    const listHtml = state.vaultKeys.length
      ? state.vaultKeys.map(k => `
        <div class="vault-item" data-vault-id="${escapeHtml(k.id)}">
          <div class="vault-item-head">
            <div><strong>${escapeHtml(k.label)}</strong> <span class="vault-badge">${escapeHtml(k.provider)}</span> <span class="vault-badge ${k.isPaid ? 'paid' : 'free'}">${k.isPaid ? 'Paid' : 'Free'}</span> <span class="vault-badge ${k.status === 'valid' ? 'valid' : (k.status === 'error' ? 'error' : '')}">${escapeHtml(k.status)}</span></div>
            <div class="byok-btn-group">
              <button type="button" class="subtle-button" data-vault-test="${escapeHtml(k.id)}" data-vault-provider="${escapeHtml(k.provider)}" data-vault-model="${escapeHtml(k.defaultModel || '')}">Test</button>
              <button type="button" class="subtle-button danger-text" data-vault-del="${escapeHtml(k.id)}">Delete</button>
            </div>
          </div>
          <div class="vault-item-meta">
            <span>Key: ••••${escapeHtml(k.last4)}</span>
            ${k.defaultModel ? `<span>Model: ${escapeHtml(k.defaultModel)}</span>` : ''}
            ${k.baseUrl ? `<span>${escapeHtml(k.baseUrl)}</span>` : ''}
          </div>
          <div class="byok-test-result" data-vault-result="${escapeHtml(k.id)}"></div>
        </div>`).join('')
      : '<p class="tiny muted" style="margin:6px 0 10px">No cloud API keys saved yet. Add free or paid keys below — encrypted with AES-256-GCM so you never have to paste them again.</p>';

    host.innerHTML = `
      <p class="settings-section-label" style="margin-top:0">SAVED CLOUD API KEYS (ENCRYPTED)</p>
      ${listHtml}
      <div class="byok-card" style="margin-top:10px">
        <div class="byok-card-head"><div><strong>Add a new API key</strong><small>Save multiple keys per provider (free or paid)</small></div></div>
        <div class="byok-custom-grid">
          <select id="vault-add-provider" class="modal-input">
            <option value="groq">Groq</option>
            <option value="gemini">Google Gemini</option>
            <option value="openrouter">OpenRouter</option>
            <option value="openai">OpenAI (Paid)</option>
            <option value="deepseek">DeepSeek</option>
            <option value="mistral">Mistral</option>
            <option value="together">Together AI</option>
            <option value="fireworks">Fireworks AI</option>
            <option value="cerebras">Cerebras</option>
            <option value="custom">Custom OpenAI-Compatible</option>
          </select>
          <input id="vault-add-label" class="modal-input" type="text" placeholder="Label (e.g. My Paid OpenRouter)" />
        </div>
        <div class="byok-custom-grid">
          <input id="vault-add-model" class="modal-input" type="text" placeholder="Default model ID (optional)" />
          <input id="vault-add-baseurl" class="modal-input" type="url" placeholder="Base URL (required for Custom)" />
        </div>
        <div class="byok-input-row">
          <input id="vault-add-key" type="password" autocomplete="off" spellcheck="false" placeholder="Paste API key…" />
        </div>
        <div class="byok-controls">
          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <label class="toggle-label" style="font-size:11.5px"><input type="checkbox" id="vault-add-paid"><span class="toggle"></span><span>Paid key</span></label>
            <label class="toggle-label" style="font-size:11.5px"><input type="checkbox" id="vault-add-prefer" checked><span class="toggle"></span><span>Prefer over server key</span></label>
            <label class="toggle-label" style="font-size:11.5px"><input type="checkbox" id="vault-add-vision"><span class="toggle"></span><span>Supports vision</span></label>
          </div>
          <button type="button" class="primary-button small" id="vault-add-submit">Save to vault</button>
        </div>
      </div>`;

    host.querySelector('#vault-add-submit')?.addEventListener('click', async () => {
      const payload = {
        provider: host.querySelector('#vault-add-provider').value,
        label: host.querySelector('#vault-add-label').value.trim(),
        defaultModel: host.querySelector('#vault-add-model').value.trim(),
        baseUrl: host.querySelector('#vault-add-baseurl').value.trim(),
        apiKey: host.querySelector('#vault-add-key').value.trim(),
        isPaid: host.querySelector('#vault-add-paid').checked,
        prefer: host.querySelector('#vault-add-prefer').checked,
        vision: host.querySelector('#vault-add-vision').checked,
      };
      if (!payload.apiKey) { toast('Paste an API key first.', 'error'); return; }
      try {
        await api('/api/vault', { method: 'POST', body: JSON.stringify(payload) });
        toast('API key encrypted and saved.');
        await refreshHealth();
        await loadVaultSection(modal);
        await loadModels(state.selectedProvider, true);
      } catch (err) { toast(err.message, 'error'); }
    });

    host.querySelectorAll('[data-vault-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const ok = await confirmModal('Delete saved API key?', 'This encrypted key will be permanently removed from your vault.', 'Delete', true);
        if (!ok) return;
        try {
          await api(`/api/vault/${encodeURIComponent(btn.dataset.vaultDel)}`, { method: 'DELETE' });
          toast('API key deleted.');
          await refreshHealth();
          await loadVaultSection(modal);
        } catch (err) { toast(err.message, 'error'); }
      });
    });

    host.querySelectorAll('[data-vault-test]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const vid = btn.dataset.vaultTest;
        const resEl = host.querySelector(`[data-vault-result="${CSS.escape(vid)}"]`);
        if (resEl) { resEl.className = 'byok-test-result'; resEl.textContent = 'Testing…'; }
        try {
          const r = await api('/api/providers/test', {
            method: 'POST',
            body: JSON.stringify({ provider: btn.dataset.vaultProvider, model: btn.dataset.vaultModel || undefined, vaultKeyId: vid }),
          });
          if (resEl) {
            resEl.className = `byok-test-result ${r.ok ? 'ok' : 'err'}`;
            resEl.textContent = r.ok ? `✓ Working · ${r.model} (${r.latencyMs}ms)` : `✗ ${r.error}`;
          }
        } catch (err) {
          if (resEl) { resEl.className = 'byok-test-result err'; resEl.textContent = `✗ ${err.message}`; }
        }
      });
    });
  } catch (err) {
    host.innerHTML = `<p class="tiny muted">${escapeHtml(err.message)}</p>`;
  }
}

async function loadModelsSection(modal) {
  const host = modal.querySelector('#custom-models-section');
  if (!host) return;
  try {
    const data = await api('/api/custom-models');
    state.customModels = data.models || [];
    const listHtml = state.customModels.length
      ? state.customModels.map(m => `
        <div class="vault-item">
          <div class="vault-item-head">
            <div><strong>${escapeHtml(m.display_name || m.model_id)}</strong> <span class="vault-badge">${escapeHtml(m.provider)}</span> <span class="vault-badge ${m.tier === 'paid' ? 'paid' : 'free'}">${escapeHtml(m.tier)}</span></div>
            <div class="byok-btn-group">
              <button type="button" class="subtle-button" data-cmodel-toggle="${escapeHtml(m.id)}" data-enabled="${m.enabled ? '1' : '0'}">${m.enabled ? 'Disable' : 'Enable'}</button>
              <button type="button" class="subtle-button danger-text" data-cmodel-del="${escapeHtml(m.id)}">Delete</button>
            </div>
          </div>
          <div class="vault-item-meta"><span>${escapeHtml(m.model_id)}</span>${m.vision ? '<span>Vision</span>' : ''}${m.reasoning ? '<span>Reasoning</span>' : ''}${m.kind === 'image' ? '<span>Image Gen</span>' : ''}</div>
        </div>`).join('')
      : '<p class="tiny muted">No custom models added yet. Add any free or paid model below.</p>';

    host.innerHTML = `
      <p class="settings-section-label" style="margin-top:0">CUSTOM &amp; PAID MODELS</p>
      ${listHtml}
      <div class="byok-card" style="margin-top:10px">
        <div class="byok-card-head"><div><strong>Add a model</strong><small>Add any free or paid model ID to your picker</small></div></div>
        <div class="byok-custom-grid">
          <select id="cm-provider" class="modal-input">
            <option value="groq">Groq</option>
            <option value="gemini">Google Gemini</option>
            <option value="openrouter">OpenRouter</option>
            <option value="cloudflare">Cloudflare Workers AI</option>
            <option value="openai">OpenAI</option>
            <option value="deepseek">DeepSeek</option>
            <option value="mistral">Mistral</option>
            <option value="together">Together AI</option>
            <option value="fireworks">Fireworks AI</option>
            <option value="cerebras">Cerebras</option>
            <option value="custom">Custom API</option>
          </select>
          <select id="cm-tier" class="modal-input">
            <option value="free">Free tier</option>
            <option value="paid">Paid model</option>
            <option value="byok">BYOK</option>
          </select>
        </div>
        <div class="byok-custom-grid">
          <input id="cm-id" class="modal-input" type="text" placeholder="Model ID (e.g. gpt-4o)" />
          <input id="cm-name" class="modal-input" type="text" placeholder="Display name (e.g. GPT-4o)" />
        </div>
        <div class="byok-controls">
          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <label class="toggle-label" style="font-size:11.5px"><input type="checkbox" id="cm-vision"><span class="toggle"></span><span>Vision</span></label>
            <label class="toggle-label" style="font-size:11.5px"><input type="checkbox" id="cm-reasoning"><span class="toggle"></span><span>Reasoning</span></label>
            <label class="toggle-label" style="font-size:11.5px"><input type="checkbox" id="cm-image"><span class="toggle"></span><span>Image Gen</span></label>
          </div>
          <button type="button" class="primary-button small" id="cm-add-btn">Add model</button>
        </div>
      </div>`;

    host.querySelector('#cm-add-btn')?.addEventListener('click', async () => {
      const modelId = host.querySelector('#cm-id').value.trim();
      if (!modelId) { toast('Enter a model ID.', 'error'); return; }
      try {
        await api('/api/custom-models', {
          method: 'POST',
          body: JSON.stringify({
            provider: host.querySelector('#cm-provider').value,
            tier: host.querySelector('#cm-tier').value,
            modelId,
            displayName: host.querySelector('#cm-name').value.trim() || modelId,
            vision: host.querySelector('#cm-vision').checked,
            reasoning: host.querySelector('#cm-reasoning').checked,
            kind: host.querySelector('#cm-image').checked ? 'image' : 'chat',
          }),
        });
        toast('Model added.');
        await loadModelsSection(modal);
        await loadModels(state.selectedProvider, true);
      } catch (err) { toast(err.message, 'error'); }
    });
    host.querySelectorAll('[data-cmodel-toggle]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          const next = btn.dataset.enabled !== '1';
          await api(`/api/custom-models/${encodeURIComponent(btn.dataset.cmodelToggle)}`, { method: 'PATCH', body: JSON.stringify({ enabled: next }) });
          await loadModelsSection(modal);
          await loadModels(state.selectedProvider, true);
        } catch (err) { toast(err.message, 'error'); }
      });
    });
    host.querySelectorAll('[data-cmodel-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/custom-models/${encodeURIComponent(btn.dataset.cmodelDel)}`, { method: 'DELETE' });
          toast('Model removed.');
          await loadModelsSection(modal);
          await loadModels(state.selectedProvider, true);
        } catch (err) { toast(err.message, 'error'); }
      });
    });
  } catch (err) {
    host.innerHTML = `<p class="tiny muted">${escapeHtml(err.message)}</p>`;
  }
}

async function loadSecuritySection(modal) {
  const host = modal.querySelector('#security-section');
  if (!host) return;
  try {
    const [accountsData, sessionsData] = await Promise.all([
      api('/api/auth/accounts'),
      api('/api/auth/sessions'),
    ]);
    const linkedSet = new Set((accountsData.accounts || []).map(a => a.provider));
    const cfg = state.authConfig || {};

    const oauthRows = ['google', 'github'].map(p => {
      const linked = linkedSet.has(p);
      const label = p === 'google' ? 'Google' : 'GitHub';
      const available = p === 'google' ? cfg.googleEnabled : cfg.githubEnabled;
      const action = linked
        ? `<button type="button" class="subtle-button danger-text" data-unlink-provider="${p}">Unlink</button>`
        : (available ? `<a class="subtle-button" href="/api/auth/oauth/${p}?mode=link">Link ${label}</a>` : `<span class="tiny muted">Not configured</span>`);
      return `<div class="security-row"><div><strong>${label}</strong><small>${linked ? 'Connected' : 'Not linked'}</small></div>${action}</div>`;
    }).join('');

    const sessRows = (sessionsData.sessions || []).map(s => `
      <div class="security-row">
        <div><strong>${escapeHtml(s.auth_method)}${s.current ? ' · This device' : ''}</strong><small>${escapeHtml((s.user_agent || 'Unknown device').slice(0, 68))} · ${formatDate(s.created_at)}</small></div>
        ${s.current ? '' : `<button type="button" class="subtle-button danger-text" data-revoke-session="${escapeHtml(s.id)}">Revoke</button>`}
      </div>`).join('') || '<p class="tiny muted">No active sessions listed.</p>';

    host.innerHTML = `
      <p class="settings-section-label" style="margin-top:0">CONNECTED ACCOUNTS</p>
      ${oauthRows}
      <p class="settings-section-label">PASSWORD</p>
      <div class="byok-card">
        <div class="byok-custom-grid">
          ${accountsData.hasPassword ? '<input id="sec-cur-pw" class="modal-input" type="password" placeholder="Current password" />' : '<span class="tiny muted" style="align-self:center">No password set yet</span>'}
          <input id="sec-new-pw" class="modal-input" type="password" placeholder="New password (min 8 chars)" />
        </div>
        <button type="button" class="subtle-button" id="sec-save-pw">${accountsData.hasPassword ? 'Change password' : 'Set password'}</button>
      </div>
      <p class="settings-section-label">ACTIVE SESSIONS</p>
      ${sessRows}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button type="button" class="subtle-button" id="sec-export-data">Export my data</button>
        <button type="button" class="subtle-button danger-text" id="sec-logout-all">Log out all devices</button>
        <button type="button" class="subtle-button danger-text" id="sec-delete-account">Delete account</button>
      </div>`;

    host.querySelectorAll('[data-unlink-provider]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/auth/accounts/${btn.dataset.unlinkProvider}`, { method: 'DELETE' });
          toast('Account unlinked.');
          loadSecuritySection(modal);
        } catch (err) { toast(err.message, 'error'); }
      });
    });
    host.querySelector('#sec-save-pw')?.addEventListener('click', async () => {
      try {
        await api('/api/auth/password/change', {
          method: 'POST',
          body: JSON.stringify({
            currentPassword: host.querySelector('#sec-cur-pw')?.value || '',
            newPassword: host.querySelector('#sec-new-pw')?.value || '',
          }),
        });
        toast('Password updated. Other devices were signed out.');
        loadSecuritySection(modal);
      } catch (err) { toast(err.message, 'error'); }
    });
    host.querySelectorAll('[data-revoke-session]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/auth/sessions/${encodeURIComponent(btn.dataset.revokeSession)}`, { method: 'DELETE' });
          toast('Session revoked.');
          loadSecuritySection(modal);
        } catch (err) { toast(err.message, 'error'); }
      });
    });
    host.querySelector('#sec-logout-all')?.addEventListener('click', async () => {
      const ok = await confirmModal('Log out all devices?', 'Every active session including this one will be revoked.', 'Log out all', true);
      if (!ok) return;
      await api('/api/auth/logout-all', { method: 'POST', body: '{}' });
      closeModal();
      clearWorkspaceSessionState();
      showLoginScreen();
      toast('Signed out of all devices.');
    });
    host.querySelector('#sec-export-data')?.addEventListener('click', () => {
      window.location.href = '/api/user/export';
    });
    host.querySelector('#sec-delete-account')?.addEventListener('click', async () => {
      const ok = await confirmModal('Delete your account?', 'This permanently deletes your profile, projects, chats, files, and saved API keys.', 'Delete forever', true);
      if (!ok) return;
      await api('/api/user/account', { method: 'DELETE' });
      closeModal();
      clearWorkspaceSessionState();
      showLoginScreen();
      toast('Account deleted.');
    });
  } catch (err) {
    host.innerHTML = `<p class="tiny muted">${escapeHtml(err.message)}</p>`;
  }
}

async function loadPrefsAndUsage(modal) {
  try {
    const [settingsRes, usageRes] = await Promise.all([api('/api/user/settings'), api('/api/usage')]);
    const s = settingsRes.settings || {};
    state.zeroCostMode = s.zero_cost_mode !== 0;
    if (s.auto_fallback !== undefined) {
      state.autoFallback = s.auto_fallback !== 0;
      const fbChk = $('#auto-fallback');
      if (fbChk) fbChk.checked = state.autoFallback;
      const sfbChk = modal.querySelector('#settings-fallback-toggle');
      if (sfbChk) sfbChk.checked = state.autoFallback;
    }
    const zToggle = modal.querySelector('#settings-zerocost-toggle');
    if (zToggle) zToggle.checked = state.zeroCostMode;
    const inst = modal.querySelector('#settings-system-instructions');
    if (inst) inst.value = s.system_instructions || '';
    const host = modal.querySelector('#usage-section');
    if (host) {
      const hasOwn = Boolean(usageRes.hasOwnKeys || state.vaultKeys.length || Object.keys(getByokPayload()).length);
      const pct = usageRes.dailyServerLimit ? Math.min(100, Math.round((usageRes.todayServerRequests / usageRes.dailyServerLimit) * 100)) : 0;
      const limitLabel = !usageRes.dailyServerLimit
        ? `${usageRes.todayServerRequests} today (unlimited)`
        : hasOwn
          ? `Own keys: Unlimited · Shared: ${usageRes.todayServerRequests}/${usageRes.dailyServerLimit}`
          : `${usageRes.todayServerRequests} / ${usageRes.dailyServerLimit} today (shared keys)`;
      host.innerHTML = `<p class="settings-section-label">USAGE</p>
        <div class="security-row" style="flex-direction:column;align-items:stretch">
          <div style="display:flex;justify-content:space-between;font-size:12px;gap:8px;flex-wrap:wrap"><span>Chat quota</span><strong>${escapeHtml(limitLabel)}</strong></div>
          ${usageRes.dailyServerLimit ? `<div class="usage-bar"><i style="width:${pct}%"></i></div>` : ''}
          <small class="muted">Own API keys are unlimited. Switching back to shared keys still enforces the daily shared quota. Today (own keys): ${usageRes.todayOwnRequests || 0} · Total: ${usageRes.totalRequests}</small>
        </div>`;
    }
  } catch { /* non-fatal */ }
}

async function showPromptsModal() {
  if (isGuestMode()) {
    closeMobileSidebar();
    showLoginScreen('Log in or sign up to use the Prompt Library.');
    return;
  }
  const render = async () => {
    const data = await api('/api/prompts');
    const items = data.prompts || [];
    const listHtml = items.length
      ? items.map(p => `<div class="prompt-card">
          <div style="min-width:0;flex:1"><strong>${escapeHtml(p.title)} <span class="vault-badge">${escapeHtml(p.category)}</span></strong><p>${escapeHtml(p.content.slice(0, 220))}</p></div>
          <div class="byok-btn-group">
            <button type="button" class="subtle-button" data-use-prompt="${escapeHtml(p.id)}">Use</button>
            <button type="button" class="subtle-button danger-text" data-del-prompt="${escapeHtml(p.id)}">Delete</button>
          </div>
        </div>`).join('')
      : '<p class="tiny muted">No saved prompts yet. Create reusable templates below.</p>';
    showModal(
      'Prompt Library',
      'Save reusable prompts and insert them into chat with one click.',
      `<div>${listHtml}
        <div class="byok-card" style="margin-top:10px">
          <div class="byok-custom-grid">
            <input id="pl-title" class="modal-input" type="text" placeholder="Title (e.g. Code review)" />
            <input id="pl-category" class="modal-input" type="text" placeholder="Category (e.g. Coding)" value="General" />
          </div>
          <textarea id="pl-content" class="modal-input modal-textarea" rows="3" placeholder="Prompt template…"></textarea>
          <button type="button" class="primary-button small" id="pl-save-btn" style="margin-top:8px">Save prompt</button>
        </div>
      </div>`,
      'Close',
      async close => close(),
      { hideCancel: true }
    );
    const modal = $('#modal-card');
    modal.querySelector('#pl-save-btn')?.addEventListener('click', async () => {
      const title = modal.querySelector('#pl-title').value.trim();
      const content = modal.querySelector('#pl-content').value.trim();
      if (!title || !content) { toast('Title and prompt text are required.', 'error'); return; }
      await api('/api/prompts', { method: 'POST', body: JSON.stringify({ title, category: modal.querySelector('#pl-category').value.trim() || 'General', content }) });
      toast('Prompt saved.');
      render();
    });
    modal.querySelectorAll('[data-use-prompt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = items.find(i => i.id === btn.dataset.usePrompt);
        if (p) {
          const inp = $('#prompt-input');
          if (inp) {
            inp.value = p.content;
            inp.dispatchEvent(new Event('input'));
            inp.focus();
          }
          setView('chat');
          closeModal();
        }
      });
    });
    modal.querySelectorAll('[data-del-prompt]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await api(`/api/prompts/${btn.dataset.delPrompt}`, { method: 'DELETE' });
        render();
      });
    });
  };
  await render();
}

function highlightQueryText(text, query) {
  const safe = escapeHtml(text || '');
  const q = String(query || '').trim();
  if (q.length < 2) return safe;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="gs-hl">$1</mark>');
}

async function showGlobalSearchModal() {
  if (isGuestMode()) {
    closeMobileSidebar();
    showLoginScreen('Log in or sign up to search your chats and files.');
    return;
  }
  let timer = null;
  showModal(
    '',
    '',
    `<div class="gs-modal-wrap">
      <div class="gs-top-row">
        <div class="gs-input-wrap">
          <input id="gs-input" class="modal-input gs-input" type="text" placeholder="Search chats, messages, or files…" autocomplete="off" />
          <button type="button" id="gs-clear-btn" class="gs-clear-btn hidden" aria-label="Clear search">Clear</button>
        </div>
        <button type="button" class="modal-close" id="modal-close" aria-label="Close modal">×</button>
      </div>
      <div class="gs-filter-tabs" role="tablist" aria-label="Filter search results">
        <button type="button" class="gs-filter-tab active" data-gs-filter="all">All</button>
        <button type="button" class="gs-filter-tab" data-gs-filter="chats">Chats</button>
        <button type="button" class="gs-filter-tab" data-gs-filter="messages">Messages</button>
        <button type="button" class="gs-filter-tab" data-gs-filter="files">Files</button>
      </div>
      <div id="gs-results" class="gs-results-scroll"><p class="tiny muted">Start typing to search your workspace.</p></div>
    </div>`,
    '',
    async close => close(),
    { hideCancel: true, hideHeader: true, onCancel: () => clearTimeout(timer) }
  );
  const inp = $('#gs-input');
  const clearBtn = $('#gs-clear-btn');
  const resEl = $('#gs-results');
  clearBtn?.addEventListener('click', () => {
    if (inp) {
      inp.value = '';
      inp.dispatchEvent(new Event('input'));
      inp.focus();
    }
  });
  let activeFilter = 'all';
  let lastData = null;
  let lastQuery = '';
  const projName = id => state.projects.find(p => p.id === id)?.name || '';

  const rankByQuery = (text, q) => {
    const val = String(text || '').trim().toLowerCase();
    const query = String(q || '').trim().toLowerCase();
    if (!query) return 99;
    if (val === query) return 0;
    if (val.startsWith(query)) return 1;
    const esc = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${esc}`, 'i').test(val)) return 2;
    const idx = val.indexOf(query);
    if (idx !== -1) return 3 + Math.min(idx / 1000, 0.99);
    return 10;
  };

  const renderResults = () => {
    if (!lastData) return;
    const convs = (activeFilter === 'all' || activeFilter === 'chats')
      ? [...(lastData.conversations || [])].sort((a, b) => rankByQuery(a.title, lastQuery) - rankByQuery(b.title, lastQuery))
      : [];
    const msgs = (activeFilter === 'all' || activeFilter === 'messages')
      ? [...(lastData.messages || [])].sort((a, b) => rankByQuery(a.snippet || a.conversation_title, lastQuery) - rankByQuery(b.snippet || b.conversation_title, lastQuery))
      : [];
    const files = (activeFilter === 'all' || activeFilter === 'files')
      ? [...(lastData.files || [])].sort((a, b) => rankByQuery(a.name, lastQuery) - rankByQuery(b.name, lastQuery))
      : [];
    let html = '';

    if (convs.length) {
      html += `<div class="search-result-group"><h4><span>Chats</span><span>${convs.length}</span></h4>${convs.map(c => {
        const p = projName(c.project_id);
        return `<button type="button" class="search-result-row" data-gs-chat="${escapeHtml(c.id)}" data-gs-proj="${escapeHtml(c.project_id)}">
          <div class="search-result-top"><strong>${highlightQueryText(c.title || 'Untitled chat', lastQuery)}</strong>${p ? `<span class="search-result-badge">${escapeHtml(p)}</span>` : ''}</div>
        </button>`;
      }).join('')}</div>`;
    }
    if (msgs.length) {
      html += `<div class="search-result-group"><h4><span>Messages</span><span>${msgs.length}</span></h4>${msgs.map(m => {
        const roleLabel = m.role === 'user' ? 'You' : 'AI';
        return `<button type="button" class="search-result-row" data-gs-chat="${escapeHtml(m.conversation_id)}" data-gs-proj="${escapeHtml(m.project_id)}">
          <div class="search-result-top"><strong>${highlightQueryText(m.conversation_title || 'Chat', lastQuery)}</strong><span class="search-result-badge">${roleLabel}</span></div>
          <small>${highlightQueryText(m.snippet || '', lastQuery)}</small>
        </button>`;
      }).join('')}</div>`;
    }
    if (files.length) {
      html += `<div class="search-result-group"><h4><span>Files</span><span>${files.length}</span></h4>${files.map(f => {
        const p = projName(f.project_id);
        return `<button type="button" class="search-result-row" data-gs-file="${escapeHtml(f.id)}" data-gs-proj="${escapeHtml(f.project_id)}">
          <div class="search-result-top"><strong>${highlightQueryText(f.name, lastQuery)}</strong><span class="search-result-badge">${escapeHtml(formatSize(f.size))}</span></div>
          ${p ? `<small>${escapeHtml(p)}</small>` : ''}
        </button>`;
      }).join('')}</div>`;
    }

    resEl.innerHTML = html || `<p class="tiny muted">No matches for “${escapeHtml(lastQuery)}”.</p>`;
    resEl.querySelectorAll('[data-gs-chat]').forEach(btn => btn.addEventListener('click', async () => {
      const proj = state.projects.find(p => p.id === btn.dataset.gsProj);
      if (proj && proj.id !== state.activeProject?.id) { state.activeProject = proj; await loadProjectData(); }
      state.activeConversation = state.conversations.find(c => c.id === btn.dataset.gsChat) || { id: btn.dataset.gsChat };
      await loadConversationMessages();
      renderChats();
      setView('chat');
      closeModal();
    }));
    resEl.querySelectorAll('[data-gs-file]').forEach(btn => btn.addEventListener('click', async () => {
      const proj = state.projects.find(p => p.id === btn.dataset.gsProj);
      if (proj && proj.id !== state.activeProject?.id) { state.activeProject = proj; await loadProjectData(); }
      setView('files');
      await openFile(btn.dataset.gsFile);
      closeModal();
    }));
  };

  $$('.gs-filter-tab').forEach(tab => tab.addEventListener('click', () => {
    activeFilter = tab.dataset.gsFilter || 'all';
    $$('.gs-filter-tab').forEach(t => t.classList.toggle('active', t === tab));
    renderResults();
  }));

  setTimeout(() => inp?.focus(), 40);
  inp?.addEventListener('input', () => {
    clearTimeout(timer);
    const q = inp.value.trim();
    clearBtn?.classList.toggle('hidden', !inp.value.length);
    lastQuery = q;
    if (q.length < 2) {
      lastData = null;
      resEl.innerHTML = '<p class="tiny muted">Type at least 2 characters.</p>';
      return;
    }
    resEl.innerHTML = '<p class="tiny muted">Searching…</p>';
    timer = setTimeout(async () => {
      try {
        const data = await api(`/api/search?q=${encodeURIComponent(q)}`);
        if (!resEl.isConnected) return;
        lastData = data;
        renderResults();
      } catch (err) {
        if (resEl.isConnected) resEl.innerHTML = `<p class="tiny muted">${escapeHtml(err.message)}</p>`;
      }
    }, 200);
  });
}

async function showCompareModal() {
  if (isGuestMode()) {
    showLoginScreen('Log in or sign up to compare models side by side.');
    return;
  }
  const ready = state.providers.filter(p => p.configured);
  if (!ready.length) { toast('Configure at least one provider first.', 'error'); return; }
  if (!state.activeProject) {
    try { await ensureActiveProject(); renderProjects(); } catch (err) { toast(err.message, 'error'); return; }
  }
  const opts = ready.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join('');
  showModal(
    'Compare models',
    'Send the same prompt to two models side by side.',
    `<div>
      <div class="byok-custom-grid">
        <div><label class="tiny muted">Model A provider</label><select id="cmp-p1" class="modal-input">${opts}</select><input id="cmp-m1" class="modal-input" style="margin-top:5px" placeholder="Model ID (optional)" /></div>
        <div><label class="tiny muted">Model B provider</label><select id="cmp-p2" class="modal-input">${opts}</select><input id="cmp-m2" class="modal-input" style="margin-top:5px" placeholder="Model ID (optional)" /></div>
      </div>
      <textarea id="cmp-prompt" class="modal-input modal-textarea" rows="3" placeholder="Enter your prompt to compare…" style="margin-top:8px;width:100%"></textarea>
      <div id="cmp-results"></div>
    </div>`,
    'Compare',
    async () => {
      const prompt = $('#cmp-prompt').value.trim();
      if (!prompt) { toast('Enter a prompt first.', 'error'); return; }
      const p1 = $('#cmp-p1').value;
      const p2 = $('#cmp-p2').value;
      const defaults = { groq: 'openai/gpt-oss-120b', gemini: 'gemini-3.5-flash-lite', openrouter: 'openrouter/free', cloudflare: '@cf/meta/llama-3.3-70b-instruct-fp8-fast' };
      const m1 = $('#cmp-m1').value.trim() || defaults[p1] || state.selectedModel;
      const m2 = $('#cmp-m2').value.trim() || defaults[p2] || state.selectedModel;
      const resEl = $('#cmp-results');
      resEl.innerHTML = '<p class="tiny muted" style="margin-top:10px">Running both models…</p>';
      const data = await api('/api/chat/compare', {
        method: 'POST',
        body: JSON.stringify({ projectId: state.activeProject.id, prompt, targets: [{ provider: p1, model: m1 }, { provider: p2, model: m2 }] }),
      });
      resEl.innerHTML = `<div class="compare-grid">${(data.results || []).map(r => `
        <div class="compare-col">
          <div class="compare-col-head"><span>${escapeHtml(r.providerName || r.provider)} · ${escapeHtml(r.model)}</span><span class="tiny muted">${r.latencyMs ? `${r.latencyMs}ms` : ''}</span></div>
          <div class="compare-body">${r.error ? `<span style="color:var(--red)">${escapeHtml(r.error)}</span>` : escapeHtml(r.reply || '')}</div>
        </div>`).join('')}</div>`;
    }
  );
  if (ready.length > 1) $('#cmp-p2').value = ready[1].id;
}

async function init() {
  const yearEl = $('#copyright-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  applyTheme(localStorage.getItem('maw-theme') || 'dark');
  if (localStorage.getItem('maw-sidebar-collapsed') === 'true') {
    $('#app').classList.add('sidebar-collapsed');
    syncSidebarButton($('#toggle-sidebar'), false, 'Open sidebar', 'Collapse sidebar');
  }

  // Handle OAuth redirect query notices.
  const urlParams = new URLSearchParams(window.location.search);
  const authErr = urlParams.get('auth_error');
  const linked = urlParams.get('linked');
  if (authErr || linked) {
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, '', cleanUrl);
    const messages = {
      account_exists_link_required: 'An account with this email already exists. Sign in with your existing method and link this provider from Settings → Security.',
      oauth_email_unverified: 'Your provider account does not have a verified email address.',
      oauth_invalid_state: 'Sign-in session expired or was invalid. Please try again.',
      oauth_expired: 'Sign-in took too long. Please try again.',
      account_suspended: 'This account has been suspended.',
      invite_only: 'This workspace is currently invite-only.',
      oauth_already_linked_other: 'This provider account is already linked to a different AITHERIX user.',
      oauth_token_failed: 'Could not exchange the sign-in code. Check the OAuth callback URL and client secret.',
      oauth_profile_failed: 'Could not load your profile from the sign-in provider.',
      oauth_failed: 'Sign-in failed unexpectedly. Please try again.',
      db_not_migrated: 'Database setup is incomplete. Apply the latest D1 migrations.',
      link_session_mismatch: 'Your session changed during account linking. Please sign in and try again.',
    };
    if (authErr) toast(messages[authErr] || 'Could not complete sign-in. Please try again.', 'error');
    if (linked) toast(`${linked === 'google' ? 'Google' : 'GitHub'} account linked.`);
  }
  const resetFlag = urlParams.get('reset');
  const resetEmail = urlParams.get('email');

  $('#toggle-password')?.addEventListener('click', () => {
    const inp = $('#login-password');
    const showing = inp.type === 'text';
    inp.type = showing ? 'password' : 'text';
    $('#toggle-password').innerHTML = showing ? ICONS.eye : ICONS.eyeOff;
    $('#toggle-password').setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  });

  $('#close-login-screen')?.addEventListener('click', closeLoginScreen);
  $('#login-screen')?.addEventListener('click', e => {
    if (e.target === $('#login-screen')) closeLoginScreen();
  });
  $('#auth-forgot-link')?.addEventListener('click', () => setAuthMode('forgot'));
  $('#auth-legacy-toggle')?.addEventListener('click', () => setAuthMode('legacy'));
  $('#auth-back-login')?.addEventListener('click', () => setAuthMode('email'));

  $('#login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const errEl = $('#login-error');
    const infoEl = $('#login-info');
    errEl.textContent = '';
    infoEl.classList.add('hidden');
    const submitBtn = $('#login-submit');
    setLoading(submitBtn, true, 'Please wait…');
    try {
      const email = ($('#login-email')?.value || '').trim();
      const name = ($('#login-name')?.value || '').trim();
      const password = $('#login-password')?.value || '';
      const code = ($('#login-code')?.value || '').trim();
      const turnstileToken = state.turnstileToken || '';

      if (state.authMode === 'email') {
        const res = await api('/api/auth/check-email', { method: 'POST', body: JSON.stringify({ email }) });
        setLoading(submitBtn, false);
        setAuthMode(res.exists ? 'login' : 'signup');
        return;
      } else if (state.authMode === 'legacy') {
        const res = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ password }) });
        state.user = res.user || null;
      } else if (state.authMode === 'login') {
        const res = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password, turnstileToken }) });
        state.user = res.user || null;
      } else if (state.authMode === 'signup') {
        const res = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, turnstileToken }) });
        state.user = res.user || null;
      } else if (state.authMode === 'forgot') {
        await api('/api/auth/password/forgot', { method: 'POST', body: JSON.stringify({ email, turnstileToken }) });
        setLoading(submitBtn, false);
        setAuthMode('reset');
        infoEl.textContent = 'If an account exists, a reset OTP has been sent.';
        infoEl.classList.remove('hidden');
        return;
      } else if (state.authMode === 'reset') {
        const res = await api('/api/auth/password/reset', { method: 'POST', body: JSON.stringify({ email, code, password }) });
        state.user = res.user || null;
      }

      state.authenticated = true;
      updateAccountUi();
      $('#login-screen').classList.add('hidden');
      $('#app').classList.remove('hidden');
      await startWorkspace();
    } catch (error) {
      errEl.textContent = error.message;
      resetTurnstileWidget();
    } finally {
      setLoading(submitBtn, false);
    }
  });

  try {
    const auth = await api('/api/auth/status');
    state.authConfig = auth;
    state.authRequired = Boolean(auth.authRequired);
    state.authenticated = Boolean(auth.authenticated);
    state.user = auth.user || null;
    updateAccountUi();
    if (auth.authRequired && !auth.authenticated) {
      if (resetFlag === '1') {
        showLoginScreen();
        setAuthMode('reset');
        if (resetEmail && $('#login-email')) $('#login-email').value = resetEmail;
        window.history.replaceState({}, '', window.location.pathname);
        return;
      }
      // Let guests chat freely for 3 messages before showing login/signup.
      $('#app').classList.remove('hidden');
      await startGuestWorkspace();
      return;
    }
    $('#app').classList.remove('hidden');
    await startWorkspace();
  } catch (error) {
    $('#app').classList.remove('hidden');
    $('#messages').innerHTML = `<div class="empty-note">${escapeHtml(error.message)}<br><br>Follow SETUP.md, configure D1 and the FILE_KV namespace, then refresh this page.</div>`;
  }
}

async function initProviderAndModels() {
  await refreshHealth();
  const prefs = loadModelPrefs();
  const configured = state.providers.filter(p => p.configured);
  if (prefs.provider && configured.some(p => p.id === prefs.provider)) {
    state.selectedProvider = prefs.provider;
    state.effort = prefs.effort || 'auto';
  } else if (configured.some(p => p.id === 'groq')) {
    state.selectedProvider = 'groq';
  } else {
    state.selectedProvider = configured[0]?.id || 'groq';
  }
  $('#provider-select').value = state.selectedProvider;
  await loadModels(state.selectedProvider, false, prefs.model || '');
  state.autoFallback = localStorage.getItem('maw-auto-fallback') !== 'false';
  $('#auto-fallback').checked = state.autoFallback;
  return configured;
}

async function startGuestWorkspace() {
  try {
    await initProviderAndModels();
  } catch { /* show welcome screen anyway */ }
  state.projects = [];
  state.activeProject = null;
  state.conversations = [];
  state.activeConversation = null;
  state.messages = [];
  renderProjects();
  renderChats();
  renderMessages();
}

async function startWorkspace() {
  try {
    const [configured] = await Promise.all([
      initProviderAndModels(),
      api('/api/user/settings').then(res => {
        const s = res?.settings;
        if (!s) return;
        state.zeroCostMode = s.zero_cost_mode !== 0;
        if (s.auto_fallback !== undefined) {
          state.autoFallback = s.auto_fallback !== 0;
          $('#auto-fallback').checked = state.autoFallback;
        }
      }).catch(() => {}),
    ]);
    await loadProjects();
    if (!configured.length) toast('Connect at least one AI provider in Cloudflare Secrets.', 'error');
  } catch (error) {
    toast(error.message, 'error');
  }
}

// Event listeners
$('#provider-select').addEventListener('change', async event => {
  state.selectedProvider = event.target.value;
  await loadModels(state.selectedProvider);
  if (!state.messages.length) renderMessages();
});
$('#model-filter-input')?.addEventListener('input', event => {
  state.modelFilter = event.target.value || '';
  renderModelSelectOptions();
});
$('#model-list')?.addEventListener('click', event => {
  const item = event.target.closest('[data-select-model]');
  if (!item) return;
  const nextId = item.dataset.selectModel;
  if (!nextId) return;
  state.selectedModel = nextId;
  renderModelSelectOptions();
  renderEfforts();
  updateModelPickerLabel();
  saveModelPrefs();
  if (!state.messages.length) renderMessages();
  closeModelPopover();
});
$('#effort-picker-btn')?.addEventListener('click', event => {
  event.stopPropagation();
  toggleEffortPopover();
});
$('#effort-popover')?.addEventListener('click', event => {
  const item = event.target.closest('[data-select-effort]');
  if (!item) return;
  state.effort = item.dataset.selectEffort || 'auto';
  renderEfforts();
  updateModelPickerLabel();
  saveModelPrefs();
  closeEffortPopover();
});
$('#show-paid-models')?.addEventListener('change', async event => {
  state.showPaidModels = event.target.checked;
  await loadModels(state.selectedProvider, true);
});
$('#compare-button')?.addEventListener('click', () => showCompareModal().catch(err => toast(err.message, 'error')));
$('#open-prompts-nav')?.addEventListener('click', () => showPromptsModal().catch(err => toast(err.message, 'error')));
$('#global-search-btn')?.addEventListener('click', () => showGlobalSearchModal().catch(err => toast(err.message, 'error')));
$('#autofill-memory')?.addEventListener('click', async () => {
  if (!state.activeProject) return;
  const btn = $('#autofill-memory');
  setLoading(btn, true, 'Summarizing…');
  try {
    const data = await api(`/api/projects/${state.activeProject.id}/memory/autofill`, {
      method: 'POST',
      body: JSON.stringify({ conversationId: state.activeConversation?.id || null, provider: state.selectedProvider, model: state.selectedModel }),
    });
    if (data.memory) {
      state.memory = data.memory;
      fillMemoryForm();
      state.memoryDirty = true;
      setSaveStatus('dirty');
      toast('Project Brain drafted from chat. Click Save to keep it.');
    }
  } catch (err) { toast(err.message, 'error'); }
  finally { setLoading(btn, false); }
});
$('#auto-fallback').addEventListener('change', event => {
  state.autoFallback = event.target.checked;
  localStorage.setItem('maw-auto-fallback', String(state.autoFallback));
});
$('#refresh-models').addEventListener('click', () => {
  loadModels(state.selectedProvider, true).then(() => toast('Model list refreshed.'));
});
$('#open-keys-from-popover')?.addEventListener('click', () => {
  closeModelPopover();
  showSettings('keys').catch(err => toast(err.message, 'error'));
});
$$('.cap-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    state.capFilter = tab.dataset.capFilter || 'all';
    $$('.cap-tab').forEach(t => {
      const active = t.dataset.capFilter === state.capFilter;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderModelSelectOptions();
    if (!getFilteredModels().length && state.capFilter !== 'all') {
      toast(`No ${state.capFilter === 'vision' ? 'vision' : 'image-generation'} models listed for ${providerName(state.selectedProvider)}. Auto-routing will pick one for you.`, 'ok');
    }
    renderEfforts();
    updateModelPickerLabel();
  });
});
$('#lightbox-close')?.addEventListener('click', () => $('#image-lightbox')?.classList.add('hidden'));
$('#image-lightbox')?.addEventListener('click', e => {
  if (e.target === $('#image-lightbox')) $('#image-lightbox').classList.add('hidden');
});
$('#model-picker-btn')?.addEventListener('click', event => {
  event.stopPropagation();
  toggleModelPopover();
});
$('#close-model-popover')?.addEventListener('click', closeModelPopover);
$('#provider-status')?.addEventListener('click', () => showSettings('keys').catch(err => toast(err.message, 'error')));

$('#send-button').addEventListener('click', event => {
  if (state.sending && state.abortController) {
    event.preventDefault();
    state.abortController.abort();
  }
});

$('#chat-scroll')?.addEventListener('wheel', event => {
  // Any upward wheel immediately unlocks auto-scroll so streaming never fights the user.
  if (event.deltaY < -2) {
    state.autoScroll = false;
    updateScrollButton();
  }
}, { passive: true });
$('#chat-scroll')?.addEventListener('scroll', () => {
  const panel = $('#chat-scroll');
  if (!panel) return;
  const curTop = panel.scrollTop;
  const maxScroll = Math.max(0, panel.scrollHeight - panel.clientHeight);
  const delta = curTop - state.lastChatScrollTop;
  const topbar = $('.topbar');
  if (topbar && state.view === 'chat') {
    if (window.innerWidth <= 760) {
      topbar.classList.remove('topbar-hidden');
    } else {
      const nowMs = Date.now();
      if (curTop <= 24) {
        topbar.classList.remove('topbar-hidden');
        state.lastTopbarToggleAt = nowMs;
      } else if (!state.isProgrammaticScroll && curTop < maxScroll - 8 && (nowMs - (state.lastTopbarToggleAt || 0) > 180)) {
        if (delta > 16 && curTop > 90 && !topbar.classList.contains('topbar-hidden')) {
          topbar.classList.add('topbar-hidden');
          state.lastTopbarToggleAt = nowMs;
        } else if (delta < -16 && topbar.classList.contains('topbar-hidden')) {
          topbar.classList.remove('topbar-hidden');
          state.lastTopbarToggleAt = nowMs;
        }
      }
    }
  }
  if (!state.isProgrammaticScroll) {
    if (curTop < state.lastChatScrollTop - 3) {
      state.autoScroll = false;
    } else if (isNearBottom(panel, 48)) {
      state.autoScroll = true;
    }
  }
  state.lastChatScrollTop = curTop;
  updateScrollButton();
}, { passive: true });
$('#chat-scroll')?.addEventListener('touchstart', () => {
  state.touchScrolling = true;
}, { passive: true });
$('#chat-scroll')?.addEventListener('touchend', () => {
  state.touchScrolling = false;
  const panel = $('#chat-scroll');
  if (panel) {
    state.autoScroll = isNearBottom(panel, 48);
    state.lastChatScrollTop = panel.scrollTop;
    updateScrollButton();
  }
}, { passive: true });
$('#chat-scroll')?.addEventListener('touchcancel', () => {
  state.touchScrolling = false;
}, { passive: true });
$('#chat-scroll')?.addEventListener('click', event => {
  if (state.view !== 'chat' || window.innerWidth <= 760) return;
  if (event.target.closest('button, a, input, textarea, select, label, pre, code, .code-block, .md-table-block, .file-card, .generated-image-card, .error-action-card, summary')) return;
  const sel = window.getSelection?.();
  if (sel && sel.toString().trim().length > 0) return;
  const topbar = $('.topbar');
  if (topbar) topbar.classList.toggle('topbar-hidden');
});

$('#scroll-bottom-btn')?.addEventListener('click', () => {
  state.autoScroll = true;
  scrollToBottom(true);
});

$('#chat-sort-btn')?.addEventListener('click', event => {
  event.stopPropagation();
  const menu = $('#chat-sort-menu');
  const btn = $('#chat-sort-btn');
  if (!menu || !btn) return;
  const willOpen = menu.classList.contains('hidden');
  menu.classList.toggle('hidden', !willOpen);
  btn.setAttribute('aria-expanded', String(willOpen));
  syncSortMenuUi();
});
$('#chat-sort-menu')?.addEventListener('click', event => {
  const item = event.target.closest('[data-chat-sort]');
  if (!item) return;
  const mode = item.dataset.chatSort || 'updated';
  state.chatSort = mode;
  localStorage.setItem('maw-chat-sort', mode);
  if (mode === 'manual' && !state.chatManualOrder.length) {
    state.chatManualOrder = getSortedConversations(state.conversations).map(c => c.id);
    localStorage.setItem('maw-chat-manual-order', JSON.stringify(state.chatManualOrder));
  }
  $('#chat-sort-menu')?.classList.add('hidden');
  $('#chat-sort-btn')?.setAttribute('aria-expanded', 'false');
  renderChats();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.chat-sort-wrap')) {
    $('#chat-sort-menu')?.classList.add('hidden');
    $('#chat-sort-btn')?.setAttribute('aria-expanded', 'false');
  }
});

// Pointer-based drag-to-reorder for manual chat sorting (works on desktop & mobile).
(() => {
  let dragId = null;
  let dragWrap = null;
  let overWrap = null;
  let insertAfter = false;

  const clearIndicators = () => {
    $$('#chat-list .drag-over-top, #chat-list .drag-over-bottom').forEach(el => {
      el.classList.remove('drag-over-top', 'drag-over-bottom');
    });
  };

  document.addEventListener('pointerdown', event => {
    const handle = event.target.closest('[data-drag-chat]');
    if (!handle || state.chatSort !== 'manual') return;
    const wrap = handle.closest('[data-chat-wrap]');
    if (!wrap) return;
    event.preventDefault();
    dragId = handle.dataset.dragChat;
    dragWrap = wrap;
    dragWrap.classList.add('is-dragging');
    handle.setPointerCapture?.(event.pointerId);
  });

  document.addEventListener('pointermove', event => {
    if (!dragId || !dragWrap) return;
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const targetWrap = el?.closest?.('#chat-list [data-chat-wrap]');
    clearIndicators();
    if (!targetWrap || targetWrap === dragWrap) {
      overWrap = null;
      return;
    }
    const rect = targetWrap.getBoundingClientRect();
    insertAfter = event.clientY > rect.top + rect.height / 2;
    targetWrap.classList.add(insertAfter ? 'drag-over-bottom' : 'drag-over-top');
    overWrap = targetWrap;
  });

  const finishDrag = () => {
    if (!dragId || !dragWrap) return;
    const targetId = overWrap?.dataset?.chatWrap || null;
    dragWrap.classList.remove('is-dragging');
    clearIndicators();
    if (targetId && targetId !== dragId) {
      const ordered = getSortedConversations(state.conversations).map(c => c.id);
      const fromIdx = ordered.indexOf(dragId);
      if (fromIdx !== -1) {
        ordered.splice(fromIdx, 1);
        let toIdx = ordered.indexOf(targetId);
        if (toIdx !== -1) {
          if (insertAfter) toIdx += 1;
          ordered.splice(toIdx, 0, dragId);
          state.chatManualOrder = ordered;
          localStorage.setItem('maw-chat-manual-order', JSON.stringify(ordered));
          renderChats();
        }
      }
    }
    dragId = null;
    dragWrap = null;
    overWrap = null;
  };

  document.addEventListener('pointerup', finishDrag);
  document.addEventListener('pointercancel', finishDrag);
})();

$('#file-search')?.addEventListener('input', event => {
  state.fileSearch = event.target.value || '';
  renderFileList();
});

$('#theme-toggle')?.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

$('#composer-form').addEventListener('submit', event => {
  event.preventDefault();
  stopVoiceInput();
  const input = $('#prompt-input');
  const text = input.value.trim();
  if (!text) {
    if (state.attached.length) toast('Add a short message describing what to do with your attached file(s).', 'error');
    return;
  }
  sendMessage(text, { fromComposer: true });
});

$('#prompt-input').addEventListener('input', event => {
  event.target.style.height = 'auto';
  event.target.style.height = `${Math.min(event.target.scrollHeight, 190)}px`;
  const countEl = $('#composer-char-count');
  if (countEl) {
    const len = event.target.value.length;
    countEl.classList.toggle('hidden', len < 300);
    if (len >= 300) countEl.textContent = `${len.toLocaleString()} chars`;
  }
});

$('#tts-stop-btn')?.addEventListener('click', () => stopReadAloud());
$('#tts-pause-btn')?.addEventListener('click', () => togglePauseReadAloud());
$('#tts-jump-btn')?.addEventListener('click', () => jumpToSpeakingMessage());
$('#prompt-input').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    if (event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    $('#composer-form').requestSubmit();
  }
});
// Paste images straight into the composer!
$('#prompt-input').addEventListener('paste', async event => {
  const files = [...(event.clipboardData?.files || [])];
  if (files.length) {
    event.preventDefault();
    await uploadFiles(files, true);
  }
});

// Drag-and-drop onto chat stage
const chatStage = $('.chat-stage');
let chatDragDepth = 0;
chatStage?.addEventListener('dragenter', e => {
  if (!e.dataTransfer?.types?.includes('Files')) return;
  e.preventDefault();
  chatDragDepth++;
  $('#chat-drop-overlay')?.classList.remove('hidden');
});
chatStage?.addEventListener('dragover', e => {
  if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
});
chatStage?.addEventListener('dragleave', () => {
  chatDragDepth = Math.max(0, chatDragDepth - 1);
  if (chatDragDepth === 0) $('#chat-drop-overlay')?.classList.add('hidden');
});
chatStage?.addEventListener('drop', async e => {
  e.preventDefault();
  chatDragDepth = 0;
  $('#chat-drop-overlay')?.classList.add('hidden');
  if (e.dataTransfer?.files?.length) await uploadFiles(e.dataTransfer.files, true);
});

// Drag-and-drop onto files workspace
const fileWs = $('#file-workspace');
fileWs?.addEventListener('dragover', e => {
  if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
});
fileWs?.addEventListener('drop', async e => {
  if (!e.dataTransfer?.files?.length) return;
  e.preventDefault();
  await uploadFiles(e.dataTransfer.files, false);
});

$('#file-input').addEventListener('change', async event => { await uploadFiles(event.target.files, true); event.target.value = ''; });
$('#workspace-upload').addEventListener('change', async event => { await uploadFiles(event.target.files, false); event.target.value = ''; });

$('#new-chat').addEventListener('click', async () => {
  if (!(await guardNotSending())) return;
  try { await createConversation(); setView('chat'); $('#prompt-input').focus(); } catch (error) { toast(error.message, 'error'); }
});
$('#brand-home')?.addEventListener('click', e => { e.preventDefault(); setView('chat'); });
$('#add-project').addEventListener('click', showProjectModal);
$('#account-menu-btn')?.addEventListener('click', e => { e.stopPropagation(); toggleAccountMenu(); });
$('#account-menu-profile')?.addEventListener('click', () => { closeAccountMenu(); closeMobileSidebar(); showProfileModal(); });
$('#account-menu-settings')?.addEventListener('click', () => { closeAccountMenu(); closeMobileSidebar(); showSettings().catch(err => toast(err.message, 'error')); });
$('#account-menu-logout')?.addEventListener('click', () => { closeAccountMenu(); closeMobileSidebar(); logout(); });
$('#settings-top').addEventListener('click', () => showSettings().catch(err => toast(err.message, 'error')));
document.addEventListener('click', e => {
  if (!e.target.closest('.account-menu-wrap')) closeAccountMenu();
});
$('#handoff-button').addEventListener('click', () => copyHandoff().catch(error => toast(error.message, 'error')));
$('#export-chat').addEventListener('click', exportConversation);

$('#save-file').addEventListener('click', saveFile);
$('#download-file').addEventListener('click', () => downloadFile(state.activeFile));
$('#delete-file').addEventListener('click', () => { if (state.activeFile) deleteFileById(state.activeFile.id); });
$('#show-versions').addEventListener('click', showVersions);
$('#attach-file').addEventListener('click', attachCurrentFile);
$('#new-file').addEventListener('click', createNewFile);
$('#new-file-top')?.addEventListener('click', createNewFile);
$('#mobile-files-back')?.addEventListener('click', () => $('#file-workspace').classList.remove('mobile-editor-open'));

$('#save-memory').addEventListener('click', saveMemory);
$('#create-checkpoint').addEventListener('click', createCheckpoint);

$('#open-sidebar').addEventListener('click', openMobileSidebar);
$('#close-sidebar').addEventListener('click', () => {
  if (window.innerWidth <= 760) closeMobileSidebar();
  else toggleDesktopSidebar();
});
$('#toggle-sidebar')?.addEventListener('click', toggleDesktopSidebar);
$('#mobile-scrim').addEventListener('click', closeMobileSidebar);
$$('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));

// Code editor dirty state + Tab indentation
$('#code-editor').addEventListener('input', () => {
  updateLineCount();
  if (state.activeFile) markFileDirty($('#code-editor').value !== state.fileContent);
});
$('#code-editor').addEventListener('keydown', event => {
  if (event.key === 'Tab') {
    event.preventDefault();
    const el = event.target;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    el.value = el.value.slice(0, start) + '  ' + el.value.slice(end);
    el.selectionStart = el.selectionEnd = start + 2;
    el.dispatchEvent(new Event('input'));
  }
});

// Project Brain dirty state & live character counts
['#memory-summary', '#memory-current', '#memory-next', '#memory-completed', '#memory-decisions'].forEach(sel => {
  $(sel)?.addEventListener('input', () => {
    state.memoryDirty = true;
    updateMemoryCounters();
    if (!state.sending) setSaveStatus('dirty');
  });
});

// Modal backdrop click closes modal
$('#modal-backdrop')?.addEventListener('click', event => {
  if (event.target === $('#modal-backdrop')) modalCloseFn?.();
});

// Global keyboard shortcuts
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (!$('#login-screen')?.classList.contains('hidden')) { closeLoginScreen(); return; }
    if (!$('#account-menu')?.classList.contains('hidden')) { closeAccountMenu(); return; }
    if (!$('#image-lightbox')?.classList.contains('hidden')) { $('#image-lightbox').classList.add('hidden'); return; }
    if (!$('#modal-backdrop').classList.contains('hidden')) { modalCloseFn?.(); return; }
    if (!$('#effort-popover')?.classList.contains('hidden')) { closeEffortPopover(); return; }
    if (!$('#model-popover')?.classList.contains('hidden')) { closeModelPopover(); return; }
    if (!$('#version-list').classList.contains('hidden')) { $('#version-list').classList.add('hidden'); return; }
    if ($('#sidebar').classList.contains('open')) { closeMobileSidebar(); return; }
  }
  if (event.key === 'Tab' && !$('#modal-backdrop')?.classList.contains('hidden')) {
    const card = $('#modal-card');
    if (card) {
      const focusables = [...card.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.offsetParent !== null);
      if (focusables.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
  }
  const mod = event.ctrlKey || event.metaKey;
  if (mod && event.key.toLowerCase() === 's') {
    if (state.view === 'files' && state.activeFile && !$('#code-editor').classList.contains('hidden')) {
      event.preventDefault();
      saveFile();
    } else if (state.view === 'memory') {
      event.preventDefault();
      saveMemory();
    }
  }
  if (mod && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    showGlobalSearchModal().catch(err => toast(err.message, 'error'));
  }
  if (event.altKey && event.key.toLowerCase() === 'n') {
    event.preventDefault();
    $('#new-chat')?.click();
  }
});

// Close mobile drawer automatically when resizing to desktop and keep open popover fitted
window.addEventListener('resize', () => {
  if (window.innerWidth > 760 && $('#sidebar').classList.contains('open')) closeMobileSidebar();
  if (window.innerWidth <= 760) $('.topbar')?.classList.remove('topbar-hidden');
  positionModelPopover();
});
window.visualViewport?.addEventListener('resize', positionModelPopover);

// Delegated click handler
document.addEventListener('click', async event => {
  if (!$('#model-popover')?.classList.contains('hidden')
    && !event.target.closest('#model-popover')
    && !event.target.closest('#model-picker-btn')) {
    closeModelPopover();
  }
  if (!$('#effort-popover')?.classList.contains('hidden')
    && !event.target.closest('#effort-popover')
    && !event.target.closest('#effort-picker-btn')) {
    closeEffortPopover();
  }
  const editProjectBtn = event.target.closest('[data-edit-project]');
  if (editProjectBtn) {
    event.stopPropagation();
    showEditProjectModal(editProjectBtn.dataset.editProject);
    return;
  }
  const projectButton = event.target.closest('[data-project]');
  if (projectButton) {
    if (projectButton.dataset.project === state.activeProject?.id) { closeMobileSidebar(); return; }
    if (!(await guardNotSending())) return;
    try {
      state.activeProject = state.projects.find(p => p.id === projectButton.dataset.project);
      state.activeConversation = null;
      resetEditor();
      await loadProjectData();
      if (state.view === 'memory') await loadCheckpoints();
      closeMobileSidebar();
    } catch (error) {
      toast(error.message, 'error');
    }
    return;
  }
  const renameChat = event.target.closest('[data-rename-chat]');
  if (renameChat) {
    event.stopPropagation();
    const target = state.conversations.find(c => c.id === renameChat.dataset.renameChat);
    if (!target) return;
    const title = await promptModal('Rename conversation', '', 'Conversation title', target.title || 'New chat', 'Enter a title', 'Rename');
    if (title) {
      try {
        await api(`/api/conversations/${target.id}`, { method: 'PATCH', body: JSON.stringify({ title }) });
        target.title = title;
        renderChats();
        toast('Conversation renamed.');
      } catch (error) {
        toast(error.message, 'error');
      }
    }
    return;
  }
  const deleteChat = event.target.closest('[data-delete-chat]');
  if (deleteChat) {
    event.stopPropagation();
    const target = state.conversations.find(c => c.id === deleteChat.dataset.deleteChat);
    if (!target) return;
    const ok = await confirmModal('Delete conversation?', `Delete "${target.title || 'New chat'}" permanently?`, 'Delete', true);
    if (ok) {
      try {
        await api(`/api/conversations/${target.id}`, { method: 'DELETE' });
        state.conversations = state.conversations.filter(c => c.id !== target.id);
        if (state.activeConversation?.id === target.id) {
          state.activeConversation = state.conversations[0] || null;
          await loadConversationMessages();
        }
        renderChats();
        toast('Conversation deleted.');
      } catch (error) {
        toast(error.message, 'error');
      }
    }
    return;
  }
  const restoreCp = event.target.closest('[data-restore-checkpoint]');
  if (restoreCp && state.activeProject) {
    const ok = await confirmModal('Restore checkpoint?', 'Your Project Brain and project files will be restored to this snapshot.', 'Restore checkpoint');
    if (!ok) return;
    try {
      const result = await api(`/api/projects/${state.activeProject.id}/checkpoints/${restoreCp.dataset.restoreCheckpoint}/restore`, { method: 'POST', body: '{}' });
      await loadMemory();
      await loadFiles();
      resetEditor();
      toast(result.filesRestored ? `Project Brain and ${result.restoredFiles} file(s) restored.` : 'Project Brain restored.');
    } catch (error) {
      toast(error.message, 'error');
    }
    return;
  }
  const deleteCp = event.target.closest('[data-delete-checkpoint]');
  if (deleteCp && state.activeProject) {
    const ok = await confirmModal('Delete checkpoint?', 'This snapshot will be permanently removed.', 'Delete', true);
    if (!ok) return;
    try {
      await api(`/api/projects/${state.activeProject.id}/checkpoints/${deleteCp.dataset.deleteCheckpoint}`, { method: 'DELETE' });
      await loadCheckpoints();
      toast('Checkpoint deleted.');
    } catch (error) {
      toast(error.message, 'error');
    }
    return;
  }
  const deleteFileRow = event.target.closest('[data-delete-file-row]');
  if (deleteFileRow) {
    event.stopPropagation();
    await deleteFileById(deleteFileRow.dataset.deleteFileRow);
    return;
  }
  const chatButton = event.target.closest('[data-chat]');
  if (chatButton) {
    if (chatButton.dataset.chat !== state.activeConversation?.id && !(await guardNotSending())) return;
    stopReadAloud();
    state.activeConversation = state.conversations.find(c => c.id === chatButton.dataset.chat);
    await loadConversationMessages();
    renderChats();
    setView('chat');
    return;
  }
  const fileButton = event.target.closest('[data-file]');
  if (fileButton) { await openFile(fileButton.dataset.file); return; }
  const suggestion = event.target.closest('[data-suggestion]');
  if (suggestion) {
    const input = $('#prompt-input');
    input.value = suggestion.dataset.suggestion;
    input.focus();
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 190)}px`;
    return;
  }
  const removeAttachment = event.target.closest('[data-remove-attachment]');
  if (removeAttachment) {
    state.attached.splice(Number(removeAttachment.dataset.removeAttachment), 1);
    renderAttachmentPreview();
    return;
  }
  const codeCopy = event.target.closest('[data-code-copy]');
  if (codeCopy) {
    const item = state.codeBlocks.get(codeCopy.dataset.codeCopy);
    if (item) {
      await copyToClipboard(item.code);
      codeCopy.textContent = 'Copied!';
      setTimeout(() => { codeCopy.textContent = 'Copy'; }, 1600);
    }
    return;
  }
  const codeSave = event.target.closest('[data-code-save]');
  if (codeSave) { await saveGeneratedCode(codeSave.dataset.codeSave); return; }
  const restore = event.target.closest('[data-restore-version]');
  if (restore) { await restoreVersion(restore.dataset.restoreVersion); return; }
  const copyMessage = event.target.closest('[data-copy-message]');
  if (copyMessage) {
    const message = state.messages.find(m => m.id === copyMessage.dataset.copyMessage);
    if (message) {
      const content = message.role === 'user' ? getVisibleUserContent(message.content) : message.content;
      await copyToClipboard(content);
      const label = copyMessage.querySelector('span');
      if (label) {
        const orig = label.textContent;
        label.textContent = 'Copied!';
        setTimeout(() => { label.textContent = orig; }, 1600);
      }
    }
    return;
  }
  const openKeysBtn = event.target.closest('[data-open-keys]');
  if (openKeysBtn) {
    showSettings('keys').catch(err => toast(err.message, 'error'));
    return;
  }
  const openModelPickerBtn = event.target.closest('[data-open-model-picker]');
  if (openModelPickerBtn) {
    openModelPopover();
    return;
  }
  const retryPromptBtn = event.target.closest('[data-retry-prompt]');
  if (retryPromptBtn && !state.sending) {
    const prompt = retryPromptBtn.dataset.retryPrompt || '';
    const errRow = retryPromptBtn.closest('[data-message-id]');
    const errId = errRow?.dataset?.messageId;
    const errIdx = state.messages.findIndex(m => m.id === errId);
    const prevUser = errIdx > 0 && state.messages[errIdx - 1]?.role === 'user' ? state.messages[errIdx - 1] : null;
    if (errId) state.messages = state.messages.filter(m => m.id !== errId);
    if (prevUser?.id?.startsWith('pending-')) state.messages = state.messages.filter(m => m.id !== prevUser.id);
    renderMessages();
    if (prompt) sendMessage(prompt);
    return;
  }
  const lightboxBtn = event.target.closest('[data-lightbox-src]');
  if (lightboxBtn) {
    const lb = $('#image-lightbox');
    const img = $('#lightbox-img');
    if (lb && img) {
      img.src = lightboxBtn.dataset.lightboxSrc;
      img.alt = lightboxBtn.dataset.lightboxAlt || 'Generated image';
      lb.classList.remove('hidden');
    }
    return;
  }
  const copyTextBtn = event.target.closest('[data-copy-text]');
  if (copyTextBtn) {
    await copyToClipboard(copyTextBtn.dataset.copyText || '');
    toast('Prompt copied to clipboard.');
    return;
  }
  const tableToggleBtn = event.target.closest('[data-table-toggle]');
  if (tableToggleBtn) {
    const block = tableToggleBtn.closest('.md-table-block');
    if (block) {
      const isMobile = window.innerWidth <= 760;
      requestAnimationFrame(() => {
        if (isMobile) {
          const forced = block.classList.toggle('force-table');
          tableToggleBtn.textContent = forced ? 'Card view' : 'Table view';
        } else {
          const cardMode = block.classList.toggle('card-mode');
          tableToggleBtn.textContent = cardMode ? 'Table view' : 'Card view';
        }
      });
    }
    return;
  }
  const tableCsvBtn = event.target.closest('[data-table-csv]');
  if (tableCsvBtn) {
    const table = state.tableData.get(tableCsvBtn.dataset.tableCsv);
    if (table) {
      const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const csv = [table.headers.map(esc).join(','), ...table.rows.map(r => r.map(esc).join(','))].join('\n');
      await copyToClipboard(csv);
      tableCsvBtn.textContent = 'Copied!';
      setTimeout(() => { tableCsvBtn.textContent = 'Copy CSV'; }, 1600);
    }
    return;
  }
  const editMsgBtn = event.target.closest('[data-edit-message]');
  if (editMsgBtn && !state.sending) {
    const msgId = editMsgBtn.dataset.editMessage;
    const msg = state.messages.find(m => m.id === msgId);
    if (!msg) return;
    const { prompt: currentText, filesSuffix } = splitUserPromptAndFiles(msg.content);
    showModal(
      'Edit message',
      'Update this message and save it.',
      `<div class="edit-msg-box"><textarea id="edit-msg-textarea">${escapeHtml(currentText)}</textarea></div>`,
      'Save changes',
      async close => {
        const nextPrompt = ($('#edit-msg-textarea')?.value || '').trim();
        if (!nextPrompt) { toast('Message cannot be empty.', 'error'); return; }
        const nextFullContent = `${nextPrompt}${filesSuffix}`;
        close();
        if (state.activeConversation?.id) {
          try {
            await api(`/api/conversations/${state.activeConversation.id}/messages/${msgId}`, {
              method: 'PATCH', body: JSON.stringify({ content: nextFullContent }),
            });
          } catch (err) { toast(err.message, 'error'); return; }
        }
        msg.content = nextFullContent;
        renderMessages();
        toast('Message updated.');
      }
    );
    return;
  }
  const readMessage = event.target.closest('[data-read-message]');
  if (readMessage) { toggleReadAloud(readMessage.dataset.readMessage); return; }
  const regen = event.target.closest('[data-regenerate-message]');
  if (regen && !state.sending) {
    const targetId = regen.dataset.regenerateMessage;
    const idx = state.messages.findIndex(m => m.id === targetId);
    const prevUser = [...state.messages.slice(0, idx)].reverse().find(m => m.role === 'user');
    if (prevUser) {
      const prompt = getVisibleUserContent(prevUser.content).trim();
      if (prompt) {
        // Keep the old turn intact until the new reply succeeds, then remove the replaced pair.
        await sendMessage(prompt, { skipUserPersistUi: true });
        const lastMsg = state.messages[state.messages.length - 1];
        if (lastMsg?.role === 'assistant' && !lastMsg.errorCard) {
          if (state.activeConversation?.id) {
            if (targetId && !targetId.startsWith('pending-') && !targetId.startsWith('guest-')) {
              try { await api(`/api/conversations/${state.activeConversation.id}/messages/${targetId}`, { method: 'DELETE' }); } catch { /* ignore */ }
            }
            if (prevUser.id && !prevUser.id.startsWith('pending-') && !prevUser.id.startsWith('guest-')) {
              try { await api(`/api/conversations/${state.activeConversation.id}/messages/${prevUser.id}`, { method: 'DELETE' }); } catch { /* ignore */ }
            }
          }
          state.messages = state.messages.filter(m => m.id !== targetId && m.id !== prevUser.id);
          renderMessages();
        }
      }
    }
  }
});

// Voice input with reliable stop/cleanup on desktop and mobile
$('#voice-button').addEventListener('click', () => {
  if (state.activeRecognition || $('#voice-button').classList.contains('active')) {
    stopVoiceInput({ abort: true, refocus: true });
    return;
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    toast('Voice input is not supported in this browser. Try Chrome, Edge, or Safari.', 'error');
    return;
  }
  stopReadAloud();
  const input = $('#prompt-input');
  const baseText = input.value;
  const separator = baseText && !/\s$/.test(baseText) ? ' ' : '';
  const sessionId = ++state.voiceSessionId;

  const recognition = new Recognition();
  recognition.lang = navigator.language || 'en-US';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;
  state.activeRecognition = recognition;
  setVoiceButtonState(true);

  // Safety timeout prevents a stuck listening indicator if a mobile browser drops onend.
  if (state.voiceStopTimer) clearTimeout(state.voiceStopTimer);
  state.voiceStopTimer = setTimeout(() => {
    if (state.voiceSessionId === sessionId && state.activeRecognition === recognition) {
      stopVoiceInput({ abort: true });
    }
  }, 60000);

  recognition.onresult = event => {
    if (state.voiceSessionId !== sessionId || state.activeRecognition !== recognition) return;
    // Rebuild from index 0 so Android Chrome never duplicates repeated final segments.
    const parts = [];
    for (let i = 0; i < event.results.length; i++) {
      const piece = (event.results[i][0]?.transcript || '').trim();
      if (piece) parts.push(piece);
    }
    const combined = parts.join(' ').trim();
    if (!combined) return;
    const formatted = !baseText && combined.length > 0
      ? combined.charAt(0).toUpperCase() + combined.slice(1)
      : combined;
    input.value = `${baseText}${separator}${formatted}`;
    input.dispatchEvent(new Event('input'));
  };
  recognition.onerror = event => {
    if (state.voiceSessionId !== sessionId || state.activeRecognition !== recognition) return;
    const messages = {
      'not-allowed': 'Microphone permission was denied. Allow mic access in your browser settings.',
      'service-not-allowed': 'Voice input is blocked by this browser.',
      'audio-capture': 'No microphone was found.',
      'no-speech': 'Did not hear anything. Tap the mic and try again.',
      network: 'Voice input needs an internet connection.',
    };
    const errCode = event?.error;
    stopVoiceInput({ abort: true });
    if (errCode && errCode !== 'aborted') {
      toast(messages[errCode] || 'Voice input could not be completed.', 'error');
    }
  };
  recognition.onend = () => {
    if (state.voiceSessionId !== sessionId || state.activeRecognition !== recognition) return;
    stopVoiceInput({ abort: false, refocus: true });
  };
  try {
    recognition.start();
  } catch {
    stopVoiceInput({ abort: true });
    toast('Could not start the microphone. Try again.', 'error');
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    if (state.activeRecognition) stopVoiceInput({ abort: true });
  }
});

window.addEventListener('beforeunload', () => {
  stopReadAloud();
  stopVoiceInput({ abort: true });
});

if ('speechSynthesis' in window) {
  // Warm up voices early so American English voices are ready on the first tap.
  try { speechSynthesis.getVoices(); } catch { /* ignore */ }
}

init();
