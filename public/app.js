const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Inline SVG icons
const ICONS = {
  spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>`,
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
};

const state = {
  authRequired: false, authenticated: false, health: null, providers: [],
  projects: [], activeProject: null, conversations: [], activeConversation: null, messages: [],
  models: [], selectedProvider: 'groq', selectedModel: 'openai/gpt-oss-120b', effort: 'auto',
  autoFallback: true, view: 'chat', files: [], activeFile: null, fileContent: '', fileDirty: false,
  fileSearch: '', memory: { summary: '', currentTask: '', completed: [], decisions: [], nextSteps: [] },
  memoryDirty: false, attached: [], checkpoints: [], sending: false, abortController: null,
  chatSearch: '', codeBlocks: new Map(), autoScroll: true, speakingMessageId: null,
  activeRecognition: null, activePreviewUrl: null, uploading: [],
};

const TEXT_FILE_RE = /\.(txt|md|markdown|json|csv|tsv|html?|css|js|jsx|ts|tsx|mjs|cjs|py|java|c|cpp|h|hpp|cs|go|rs|php|rb|sh|sql|yaml|yml|toml|ini|xml|svg|env|gitignore|log)$/i;

// Helpers
async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData) && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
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

function toast(message, type = 'ok') {
  const region = $('#toast-region');
  if (!region) return;
  const node = document.createElement('div');
  node.className = `toast ${type === 'error' ? 'error' : ''}`;
  node.textContent = message;
  region.append(node);
  setTimeout(() => node.remove(), type === 'error' ? 4600 : 3400);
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
    .replace(/```[\w.+-]*\n?([\s\S]*?)```/g, ' Code snippet omitted. ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>]+/g, '')
    .replace(/\n+/g, ' ')
    .trim();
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
  if (!force && !state.autoScroll) return;
  requestAnimationFrame(() => {
    panel.scrollTop = panel.scrollHeight;
    updateScrollButton();
  });
}

// Markdown rendering
// Code blocks are pulled out before escaping so copy/save keeps raw text.
function renderMarkdown(source, messageId = 'msg') {
  const codeItems = [];
  const inlineItems = [];
  let raw = String(source || '').replace(/\r\n/g, '\n');

  // Extract closed fenced code blocks first from RAW text so code stays unescaped for copy/save.
  raw = raw.replace(/```([\w.+-]*)[ \t]*\n?([\s\S]*?)```/g, (_match, language, code) => {
    const idx = codeItems.length;
    const key = `${messageId}:code:${idx}`;
    codeItems.push({ key, language: language || 'text', code: code.replace(/\n$/, '') });
    return `\n@@CODE_${idx}@@\n`;
  });

  // Also render an open (unclosed) fenced code block cleanly during live streaming.
  raw = raw.replace(/```([\w.+-]*)[ \t]*\n?([\s\S]+)$/, (_match, language, code) => {
    const idx = codeItems.length;
    const key = `${messageId}:code:${idx}`;
    codeItems.push({ key, language: language || 'text', code: code.replace(/\n$/, '') });
    return `\n@@CODE_${idx}@@\n`;
  });

  // Extract inline code before escaping & formatting.
  raw = raw.replace(/`([^`\n]+)`/g, (_match, code) => {
    const idx = inlineItems.length;
    inlineItems.push(code);
    return `@@INL_${idx}@@`;
  });

  let value = escapeHtml(raw);

  // Links, bold, italic, strikethrough
  value = value.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  value = value.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  value = value.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  value = value.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

  // Horizontal rules & headings & blockquotes
  value = value.replace(/^[ \t]*(?:---|\*\*\*|___)[ \t]*$/gm, '<hr>');
  value = value.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  value = value.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  value = value.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  value = value.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');

  // Tables
  value = value.replace(/((?:^\|.+\|\s*$\n?){2,})/gm, block => {
    const rows = block.trim().split('\n').map(l => l.trim());
    if (rows.length < 2 || !/^\|?[\s:-]+(\|[\s:-]+)+\|?$/.test(rows[1])) return block;
    const splitRow = row => row.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    const head = splitRow(rows[0]).map(c => `<th>${c}</th>`).join('');
    const body = rows.slice(2).map(r => `<tr>${splitRow(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
    return `<div class="md-table-wrap"><table class="md-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  });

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
    if (/^@@CODE_\d+@@$/.test(trimmed)) return trimmed;
    if (/^<(h[1-3]|ul|ol|blockquote|pre|div|table|hr)/.test(trimmed)) return trimmed;
    return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
  }).filter(Boolean).join('\n');

  // Restore inline code (escape ONCE)
  value = value.replace(/@@INL_(\d+)@@/g, (_m, index) => `<code class="inline-code">${escapeHtml(inlineItems[Number(index)] || '')}</code>`);

  // Restore code blocks (escape ONCE for display, keep RAW in state.codeBlocks for copy/save)
  value = value.replace(/@@CODE_(\d+)@@/g, (_m, index) => {
    const item = codeItems[Number(index)];
    if (!item) return '';
    state.codeBlocks.set(item.key, item);
    return `<div class="code-block"><div class="code-block-head"><span class="code-lang">${escapeHtml(item.language)}</span><div class="code-block-actions"><button type="button" data-code-copy="${escapeHtml(item.key)}">Copy</button><button type="button" data-code-save="${escapeHtml(item.key)}">Save as file</button></div></div><pre><code>${escapeHtml(item.code)}</code></pre></div>`;
  });

  return value;
}

function providerName(id) {
  return ({ gemini: 'Gemini', groq: 'Groq', openrouter: 'OpenRouter', cloudflare: 'Workers AI' })[id] || id;
}

function messageHtml(message, index, total, previousAssistant = null) {
  const role = message.role;
  const label = role === 'user' ? 'You' : (message.provider ? providerName(message.provider) : 'AI assistant');
  const visibleContent = role === 'user' ? String(message.content || '').split(/\n\n\[Attached file:/)[0] : (message.content || '');
  let content = renderMarkdown(visibleContent, message.id || `msg-${index}`);
  if (role === 'assistant' && message.streaming) {
    content = visibleContent
      ? `${content}<span class="streaming-cursor" aria-label="Generating"></span>`
      : '<div class="typing-indicator" aria-label="Thinking"><i></i><i></i><i></i></div>';
  }
  let attachments = [];
  try { attachments = JSON.parse(message.attachments_json || '[]'); } catch { attachments = []; }
  const filesHtml = attachments.length
    ? `<div class="message-attachments">${attachments.map(a => `<span class="attachment-chip">${ICONS.file}<span class="chip-name">${escapeHtml(a.name || 'Attachment')}</span></span>`).join('')}</div>`
    : '';
  const meta = role === 'assistant' && message.model ? `<small>${escapeHtml(message.model)}</small>` : '';
  const modelDot = role === 'assistant' ? `<span class="model-dot-inline" aria-hidden="true"></span>` : '';
  const statusLabel = message.syncPending ? 'Partial reply · waiting for save confirmation' : 'Partial reply · interrupted';
  const status = role === 'assistant' && message.status === 'interrupted' ? `<span class="message-status">${statusLabel}</span>` : '';
  const isLastAssistant = role === 'assistant' && index === total - 1 && !state.sending && !message.streaming;
  const isSpeaking = state.speakingMessageId && state.speakingMessageId === message.id;

  const handoffHtml = role === 'assistant' && previousAssistant?.provider && message.provider && (previousAssistant.provider !== message.provider || (previousAssistant.model && message.model && previousAssistant.model !== message.model))
    ? `<div class="handoff-divider" role="note">handed off to ${escapeHtml(providerName(message.provider))}${message.model ? ` · ${escapeHtml(message.model)}` : ''}</div>`
    : '';

  const actions = role === 'user'
    ? `<div class="message-actions"><button type="button" data-copy-message="${escapeHtml(message.id || '')}">${ICONS.copy}<span>Copy</span></button></div>`
    : !message.streaming
      ? `<div class="message-actions">
          <button type="button" data-copy-message="${escapeHtml(message.id || '')}">${ICONS.copy}<span>Copy</span></button>
          <button type="button" class="${isSpeaking ? 'speaking' : ''}" data-read-message="${escapeHtml(message.id || '')}">${ICONS.volume}<span>${isSpeaking ? 'Stop reading' : 'Read aloud'}</span></button>
          ${isLastAssistant ? `<button type="button" data-regenerate-message="${escapeHtml(message.id || '')}">${ICONS.refresh}<span>Regenerate</span></button>` : ''}
        </div>`
      : '';

  const avatar = role === 'user' ? 'U' : ICONS.brain;
  return `${handoffHtml}<article class="message-row ${role}" data-message-id="${escapeHtml(message.id || '')}">
    <div class="message-avatar" aria-hidden="true">${avatar}</div>
    <div class="message-content">
      <div class="message-meta">${modelDot}${escapeHtml(label)}${meta}${status}</div>
      <div class="message-bubble">${content}</div>
      ${filesHtml}
      ${actions}
    </div>
  </article>`;
}

function renderWelcome() {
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

function renderMessages() {
  state.codeBlocks.clear();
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
    const html = messageHtml(m, i, total, lastAssistant);
    if (m.role === 'assistant') lastAssistant = m;
    return html;
  }).join('');
  updateScrollButton();
}

function updateStreamingBubble(assistantMessage) {
  const row = document.querySelector(`[data-message-id="${CSS.escape(assistantMessage.id)}"]`);
  if (!row) { renderMessages(); return; }
  const bubble = row.querySelector('.message-bubble');
  const metaEl = row.querySelector('.message-meta');
  if (metaEl) {
    const label = assistantMessage.provider ? providerName(assistantMessage.provider) : 'AI assistant';
    const meta = assistantMessage.model ? `<small>${escapeHtml(assistantMessage.model)}</small>` : '';
    metaEl.innerHTML = `<span class="model-dot-inline" aria-hidden="true"></span>${escapeHtml(label)}${meta}`;
  }
  if (bubble) {
    const visibleContent = assistantMessage.content || '';
    let content = renderMarkdown(visibleContent, assistantMessage.id);
    if (assistantMessage.streaming) {
      content = visibleContent
        ? `${content}<span class="streaming-cursor" aria-label="Generating"></span>`
        : '<div class="typing-indicator" aria-label="Thinking"><i></i><i></i><i></i></div>';
    }
    bubble.innerHTML = content;
  }
}

// ============================================================================
// Sidebar & Navigation Rendering
// ============================================================================
function renderProjects() {
  $('#project-list').innerHTML = state.projects.map(project => {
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
  }).join('') || '<div class="empty-note">No projects yet.</div>';
  $('#active-project-name').textContent = state.activeProject?.name || 'Choose a project';
}

function renderChats() {
  const q = state.chatSearch.trim().toLowerCase();
  const list = q ? state.conversations.filter(c => (c.title || '').toLowerCase().includes(q)) : state.conversations;
  $('#chat-list').innerHTML = list.map(chat => {
    const isActive = chat.id === state.activeConversation?.id;
    return `<div class="chat-row-wrap ${isActive ? 'active' : ''}">
      <button type="button" class="chat-row ${isActive ? 'active' : ''}" data-chat="${escapeHtml(chat.id)}">
        <span class="row-icon" aria-hidden="true">${ICONS.chat}</span>
        <span class="row-name">${escapeHtml(chat.title || 'New chat')}</span>
      </button>
      <div class="chat-row-actions">
        <button type="button" class="mini-icon-button" data-rename-chat="${escapeHtml(chat.id)}" title="Rename chat" aria-label="Rename conversation">${ICONS.edit}</button>
        <button type="button" class="mini-icon-button danger" data-delete-chat="${escapeHtml(chat.id)}" title="Delete chat" aria-label="Delete conversation">${ICONS.trash}</button>
      </div>
    </div>`;
  }).join('') || `<div class="empty-note">${q ? 'No matching chats.' : 'Your conversations will appear here.'}</div>`;
}

function updateModelPickerLabel() {
  const label = $('#model-picker-label');
  const dot = $('#model-picker-dot');
  const configured = state.providers.filter(p => p.configured);
  if (label) {
    const modelObj = state.models.find(m => m.id === state.selectedModel);
    const rawName = modelObj?.name || state.selectedModel || 'Select model';
    const shortName = rawName.length > 26 ? `${rawName.slice(0, 24)}…` : rawName;
    const effortLabels = { minimal: 'Min', low: 'Low', medium: 'Med', high: 'High', xhigh: 'XHigh', max: 'Max' };
    const effortTag = state.effort && state.effort !== 'auto' && effortLabels[state.effort]
      ? ` · ${effortLabels[state.effort]}`
      : '';
    label.textContent = configured.length
      ? `${providerName(state.selectedProvider)} · ${shortName}${effortTag}`
      : 'No providers';
  }
  if (dot) dot.classList.toggle('warning', configured.length === 0);
}

function openModelPopover() {
  const popover = $('#model-popover');
  const btn = $('#model-picker-btn');
  if (!popover || !btn) return;
  popover.classList.remove('hidden');
  btn.setAttribute('aria-expanded', 'true');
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

function renderProviderSelect() {
  const select = $('#provider-select');
  const configured = state.providers.filter(p => p.configured);
  if (!state.providers.find(p => p.id === state.selectedProvider && p.configured) && configured.length) {
    state.selectedProvider = configured[0].id;
  }
  select.innerHTML = state.providers.map(provider =>
    `<option value="${escapeHtml(provider.id)}" ${provider.id === state.selectedProvider ? 'selected' : ''} ${!provider.configured ? 'disabled' : ''}>${escapeHtml(provider.name)}${provider.configured ? '' : ' · Not connected'}</option>`
  ).join('');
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
  const select = $('#model-select');
  select.innerHTML = '<option>Loading models…</option>';
  try {
    const data = await api(`/api/models?provider=${encodeURIComponent(provider)}`);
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

  select.innerHTML = state.models.map(model => `<option value="${escapeHtml(model.id)}">${escapeHtml(model.name || model.id)}</option>`).join('');
  select.value = state.selectedModel;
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
  const wrap = $('#effort-wrap');
  const efforts = model.efforts || [];
  if (!efforts.length) {
    wrap.classList.add('hidden');
    state.effort = 'auto';
    return;
  }
  wrap.classList.remove('hidden');
  const labels = { minimal: 'Minimal', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max' };
  const options = ['auto', ...efforts];
  if (!options.includes(state.effort)) state.effort = model.defaultEffort || 'auto';
  $('#effort-select').innerHTML = options.map(value => `<option value="${value}">${value === 'auto' ? 'Auto · default' : labels[value] || value}</option>`).join('');
  $('#effort-select').value = state.effort;
}

function setView(view) {
  state.view = view;
  ['chat', 'files', 'memory'].forEach(name => {
    $(`#${name}-view`).classList.toggle('hidden', name !== view);
    $$(`[data-view="${name}"]`).forEach(button => button.classList.toggle('active', name === view));
  });
  if (view === 'files') loadFiles();
  if (view === 'memory') { loadMemory(); loadCheckpoints(); }
  updateScrollButton();
  closeMobileSidebar();
}

function openMobileSidebar() {
  $('#sidebar').classList.add('open');
  $('#mobile-scrim').classList.add('show');
  $('#open-sidebar').setAttribute('aria-expanded', 'true');
}

function closeMobileSidebar() {
  $('#sidebar').classList.remove('open');
  $('#mobile-scrim').classList.remove('show');
  $('#open-sidebar').setAttribute('aria-expanded', 'false');
}

function toggleDesktopSidebar() {
  const shell = $('#app');
  const collapsed = shell.classList.toggle('sidebar-collapsed');
  $('#toggle-sidebar')?.setAttribute('aria-expanded', String(!collapsed));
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

// ============================================================================
// Data Loading
// ============================================================================
async function refreshHealth() {
  state.health = await api('/api/health');
  state.providers = state.health.providers || [];
  renderProviderSelect();
}

async function loadProjects() {
  const data = await api('/api/projects');
  state.projects = data.projects || [];
  if (!state.projects.length) {
    const created = await api('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'My first project', description: 'Your personal workspace project.' }),
    });
    state.projects = [created.project];
  }
  if (!state.activeProject || !state.projects.some(p => p.id === state.activeProject.id)) {
    state.activeProject = state.projects[0];
  }
  renderProjects();
  await loadProjectData();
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
  const data = await api(`/api/projects/${state.activeProject.id}/conversations`, { method: 'POST', body: '{}' });
  state.activeConversation = data.conversation;
  state.conversations.unshift(data.conversation);
  state.messages = [];
  state.autoScroll = true;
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

// ============================================================================
// Streaming Chat Send & Stop Flow
// ============================================================================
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

async function sendMessage(text, { fromComposer = false } = {}) {
  if (state.sending || !text.trim() || !state.activeProject) return;
  if (!state.providers.some(p => p.id === state.selectedProvider && p.configured)) {
    toast(`Connect ${providerName(state.selectedProvider)} by adding its API key in Cloudflare Secrets.`, 'error');
    return;
  }
  if (!state.selectedModel) {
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
  setSaveStatus('working', 'Generating…');
  const sendBtn = $('#send-button');
  sendBtn.classList.add('stop-mode');
  sendBtn.type = 'button';
  sendBtn.title = 'Stop generating';
  sendBtn.setAttribute('aria-label', 'Stop generating');
  sendBtn.innerHTML = ICONS.stop;

  const sentAttachments = [...state.attached];
  const pendingId = 'pending-' + Date.now();
  state.messages.push({
    id: pendingId,
    role: 'user',
    content: text,
    attachments_json: JSON.stringify(sentAttachments.map(a => ({ name: a.name, type: a.type }))),
  });
  const assistantId = `${pendingId}-assistant`;
  const assistantMessage = {
    id: assistantId,
    role: 'assistant',
    content: '',
    provider: state.selectedProvider,
    model: state.selectedModel,
    streaming: true,
  };
  state.messages.push(assistantMessage);
  renderMessages();
  scrollToBottom(true);

  let meta = null;
  let turnTracking = { conversationId: null, userMessageId: null, assistantMessageId: null };
  let fullText = '';
  let displayedLen = 0;
  let carry = 0;
  let lastTick = 0;
  let lastRender = 0;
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
      // Pace output smoothly so long replies stay easy to read instead of dumping all at once.
      const charsPerSec = Math.min(130, Math.max(70, 55 + backlog * 0.04));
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
        if (now - lastRender >= 33 || displayedLen === fullText.length) {
          lastRender = now;
          updateStreamingBubble(assistantMessage);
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
    const response = await fetch('/api/chat/stream', {
      method: 'POST',
      credentials: 'same-origin',
      signal: state.abortController.signal,
      headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' },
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
      }),
    });
    if (!response.ok) {
      const contentType = response.headers.get('content-type') || '';
      const errorData = contentType.includes('application/json') ? await response.json() : { error: await response.text() };
      throw new Error(errorData.error || `Request failed (${response.status})`);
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
        state.activeConversation = { ...(state.activeConversation || {}), id: event.conversationId };
        updateStreamingBubble(assistantMessage);
      } else if (event.type === 'delta') {
        fullText += event.text || '';
        ensureDrain();
      } else if (event.type === 'done') {
        streamDone = true;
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
    updateStreamingBubble(assistantMessage);
    scrollToBottom(false);

    state.attached = [];
    renderAttachmentPreview();
    await loadProjectConversationsOnly();
    await loadConversationMessages();
    setSaveStatus('saved');
    if (drainStoppedByUser) {
      toast('Display finished early. Full reply saved.');
    } else if (meta.fallbackUsed) {
      toast(`Fallback used: ${meta.actualProviderName} · ${meta.actualModel}. Your selected model stays active.`);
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
    } else {
      state.messages = state.messages.filter(message => message.id !== assistantId);
      setSaveStatus('error', 'Error');
      setTimeout(() => { if (!state.sending && !state.fileDirty && !state.memoryDirty) setSaveStatus('saved'); }, 4000);
      let userMessageSaved = false;
      try {
        if (meta?.conversationId) {
          state.activeConversation = { ...(state.activeConversation || {}), id: meta.conversationId };
          await loadConversationMessages();
          userMessageSaved = Boolean(turnTracking.userMessageId) && state.messages.some(m => m.id === turnTracking.userMessageId);
        }
      } catch { /* preserve original error */ }
      if (!userMessageSaved) {
        state.messages = state.messages.filter(message => message.id !== pendingId);
        restoreComposerText(text);
      }
      renderMessages();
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
  }
}

// ============================================================================
// Files, Upload, Drag-and-Drop & Code Editor
// ============================================================================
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
      for (let page = 1; page <= Math.min(doc.numPages, 35); page++) {
        const content = await (await doc.getPage(page)).getTextContent();
        output += content.items.map(item => item.str || '').join(' ') + '\n';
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

function uploadWithProgress(path, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', path, true);
    xhr.withCredentials = true;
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
    xhr.addEventListener('error', () => reject(new Error('Network error while uploading file.')));
    xhr.addEventListener('abort', () => reject(new Error('Upload cancelled.')));
    xhr.send(formData);
  });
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

  renderAttachmentPreview();
  renderFileList();
}

function uploadStatusLabel(item) {
  if (item.stage === 'reading') return 'Reading…';
  if (item.stage === 'saving') return 'Saving…';
  return item.progress > 0 ? `${item.progress}%` : 'Uploading…';
}

async function uploadFiles(fileList, forChat = false) {
  if (!state.activeProject || !fileList?.length) return;
  const files = [...fileList];
  const validFiles = [];
  for (const file of files) {
    if (file.size > 8 * 1024 * 1024) {
      toast(`${file.name} exceeds the 8 MB upload limit.`, 'error');
      continue;
    }
    validFiles.push(file);
  }
  if (!validFiles.length) return;

  const projectId = state.activeProject.id;
  for (let i = 0; i < validFiles.length; i++) {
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
    setSaveStatus('working', `Uploading ${file.name}…`);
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
        setSaveStatus('working', pct >= 100 ? `Saving ${file.name}…` : `Uploading ${pct}%`);
        updateUploadUi();
      });

      const entry = uploaded.file;
      let dataUrl = '';
      if (file.type.startsWith('image/')) dataUrl = await fileDataUrl(file);
      if (forChat) {
        state.attached.push({
          id: entry.id, name: file.name, type: file.type, size: file.size,
          extractedText: extractedText.slice(0, 45000), dataUrl,
        });
      }
      toast(`${file.name} uploaded.`);
    } catch (error) {
      toast(`${file.name}: ${error.message}`, 'error');
    } finally {
      state.uploading = state.uploading.filter(u => u.id !== item.id);
      updateUploadUi();
    }
  }
  await loadFiles();
  updateUploadUi();
  setSaveStatus(state.fileDirty || state.memoryDirty ? 'dirty' : 'saved');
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
    if (TEXT_FILE_RE.test(file.name) || (file.content_type || '').startsWith('text/')) {
      const value = await api(`/api/files/${file.id}/content`);
      extractedText = value.content || '';
    } else {
      const response = await fetch(`/api/files/${file.id}/download`, { credentials: 'same-origin' });
      if (!response.ok) throw new Error('Could not read this project file.');
      const blob = await response.blob();
      const browserFile = new File([blob], file.name, { type: file.content_type || blob.type });
      if (String(file.content_type || '').startsWith('image/')) dataUrl = await fileDataUrl(browserFile);
      else extractedText = await extractFileText(browserFile);
    }
    state.attached.push({
      id: file.id, name: file.name, type: file.content_type, size: file.size,
      extractedText: extractedText.slice(0, 45000), dataUrl,
    });
    renderAttachmentPreview();
    setView('chat');
    $('#prompt-input').focus();
    toast(`${file.name} attached to your next message.`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

// ============================================================================
// Project Brain & Checkpoints
// ============================================================================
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
  host.innerHTML = `
    <div class="modal-head">
      <div><h2 id="modal-title">${escapeHtml(title)}</h2>${description ? `<p>${escapeHtml(description)}</p>` : ''}</div>
      <button type="button" class="modal-close" id="modal-close" aria-label="Close modal">×</button>
    </div>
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
  $('#modal-close').onclick = close;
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
      leftAction: state.projects.length > 1 ? {
        label: 'Delete project',
        onClick: async () => {
          const ok = await confirmModal('Delete project?', `Permanently delete "${project.name}" along with all its chats, files, versions and checkpoints?`, 'Delete project', true);
          if (!ok) return;
          await api(`/api/projects/${project.id}`, { method: 'DELETE' });
          state.projects = state.projects.filter(p => p.id !== project.id);
          if (state.activeProject?.id === project.id) {
            state.activeProject = state.projects[0] || null;
            state.activeConversation = null;
            resetEditor();
          }
          await loadProjects();
          toast('Project deleted.');
        },
      } : null,
    }
  );
}

async function showSettings() {
  await refreshHealth();
  const isLight = (document.documentElement.getAttribute('data-theme') || 'dark') === 'light';
  const rows = state.providers.map(provider =>
    `<div class="settings-row">
      <div><strong>${escapeHtml(provider.name)}</strong><small>${provider.id === 'cloudflare' ? 'Workers AI binding in wrangler.jsonc' : `Set ${provider.id.toUpperCase()}_API_KEY as a Worker secret`}</small></div>
      <span class="status-pill ${provider.configured ? 'ready' : ''}">${provider.configured ? 'Connected' : 'Not connected'}</span>
    </div>`
  ).join('');

  const content = `<div>
    <p class="settings-section-label">PROVIDER CONNECTIONS</p>
    ${rows}
    <p class="tiny muted" style="line-height:1.55;margin:10px 0 4px">API keys are configured as Cloudflare Worker secrets (or in local .dev.vars). They are never stored in the browser.</p>

    <p class="settings-section-label">PREFERENCES</p>
    <div class="settings-row">
      <div><strong>Appearance</strong><small>Switch between dark and light themes.</small></div>
      <button type="button" class="subtle-button" id="settings-theme-btn">${isLight ? `${ICONS.moon} Dark mode` : `${ICONS.sun} Light mode`}</button>
    </div>
    <div class="settings-row">
      <div><strong>Automatic fallback</strong><small>Try another provider on rate limits or temporary errors.</small></div>
      <label class="toggle-label"><input type="checkbox" id="settings-fallback-toggle" ${state.autoFallback ? 'checked' : ''}><span class="toggle"></span></label>
    </div>
    <div class="settings-row">
      <div><strong>Upload limit</strong><small>Files stored in Workers KV (max 20 versions per file).</small></div>
      <span class="status-pill ready">8 MB</span>
    </div>

    <p class="settings-section-label">KEYBOARD SHORTCUTS</p>
    <div class="shortcuts-list">
      <div class="shortcut-item"><span>Send message</span><kbd>Enter</kbd></div>
      <div class="shortcut-item"><span>New line</span><kbd>Shift+Enter</kbd></div>
      <div class="shortcut-item"><span>Save file / memory</span><kbd>Ctrl+S</kbd></div>
      <div class="shortcut-item"><span>Search chats</span><kbd>Ctrl+K</kbd></div>
      <div class="shortcut-item"><span>New chat</span><kbd>Alt+N</kbd></div>
      <div class="shortcut-item"><span>Close modal / menu</span><kbd>Esc</kbd></div>
    </div>
  </div>`;

  showModal('AITHERIX settings', 'Providers, preferences and keyboard shortcuts.', content, 'Done', async close => close(), {
    hideCancel: true,
    leftAction: state.authRequired ? {
      label: 'Sign out',
      onClick: async close => { close(); await logout(); },
    } : null,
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
  });
}

async function copyHandoff() {
  if (!state.activeProject) return;
  const data = await api(`/api/projects/${state.activeProject.id}/handoff`);
  const memory = data.memory ? normalizeMemory(data.memory) : state.memory;
  const prompt = `You are continuing an existing project in AITHERIX. Read this context first and continue from the current state. Do not repeat completed work.\n\nPROJECT: ${data.project?.name || state.activeProject.name}\nDESCRIPTION: ${data.project?.description || ''}\n\nPROJECT SUMMARY:\n${memory.summary || 'Not recorded'}\n\nCURRENT TASK:\n${memory.currentTask || 'Not recorded'}\n\nCOMPLETED:\n${memory.completed.join('\n') || 'Not recorded'}\n\nIMPORTANT DECISIONS:\n${memory.decisions.join('\n') || 'Not recorded'}\n\nNEXT STEPS:\n${memory.nextSteps.join('\n') || 'Not recorded'}\n\nRECENT CONVERSATION:\n${(data.recentMessages || []).map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n') || 'No recent messages'}\n\nAsk for the relevant files if they are not attached. State what you understand, then continue with the next unfinished task.`;
  await copyToClipboard(prompt);
  toast('Project context copied to clipboard.');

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
    state.messages.map(m => `## ${m.role === 'user' ? 'You' : providerName(m.provider || 'AI')}\n\n${m.content}\n`).join('\n');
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
    speechSynthesis.cancel();
    state.speakingMessageId = null;
    renderMessages();
    return;
  }
  const message = state.messages.find(m => m.id === messageId);
  if (!message) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(stripMarkdownForSpeech(message.content));
  utterance.onend = () => { state.speakingMessageId = null; renderMessages(); };
  utterance.onerror = () => { state.speakingMessageId = null; renderMessages(); };
  state.speakingMessageId = messageId;
  renderMessages();
  speechSynthesis.speak(utterance);
}

async function guardNotSending() {
  if (!state.sending) return true;
  const stop = await confirmModal('Stop current response?', 'A reply is still generating. Stop it and switch now?', 'Stop & continue', true);
  if (!stop) return false;
  state.abortController?.abort();
  return true;
}

// ============================================================================
// Theme, Auth & Initialization
// ============================================================================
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
  if (meta) meta.setAttribute('content', value === 'light' ? '#f9f9fb' : '#0f1013');
}

function showLoginScreen() {
  $('#login-screen').classList.remove('hidden');
  $('#app').classList.add('hidden');
  $('#login-password').value = '';
  $('#login-error').textContent = '';
  setTimeout(() => $('#login-password')?.focus(), 50);
}

async function logout() {
  try { await api('/api/auth/logout', { method: 'POST', body: '{}' }); } catch { /* ignore */ }
  state.authenticated = false;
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
  resetEditor();
  showLoginScreen();
  toast('Signed out.');
}

async function init() {
  const yearEl = $('#copyright-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  applyTheme(localStorage.getItem('maw-theme') || 'dark');
  if (localStorage.getItem('maw-sidebar-collapsed') === 'true') {
    $('#app').classList.add('sidebar-collapsed');
    $('#toggle-sidebar')?.setAttribute('aria-expanded', 'false');
  }

  $('#toggle-password')?.addEventListener('click', () => {
    const inp = $('#login-password');
    const showing = inp.type === 'text';
    inp.type = showing ? 'password' : 'text';
    $('#toggle-password').innerHTML = showing ? ICONS.eye : ICONS.eyeOff;
    $('#toggle-password').setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  });

  $('#login-form').addEventListener('submit', async event => {
    event.preventDefault();
    $('#login-error').textContent = '';
    const submitBtn = $('#login-submit');
    setLoading(submitBtn, true, 'Unlocking…');
    try {
      await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ password: $('#login-password').value }) });
      state.authenticated = true;
      $('#login-screen').classList.add('hidden');
      $('#app').classList.remove('hidden');
      await startWorkspace();
    } catch (error) {
      $('#login-error').textContent = error.message;
    } finally {
      setLoading(submitBtn, false);
    }
  });

  try {
    const auth = await api('/api/auth/status');
    state.authRequired = auth.authRequired;
    state.authenticated = auth.authenticated;
    $('#logout-button')?.classList.toggle('hidden', !auth.authRequired);
    if (auth.authRequired && !auth.authenticated) {
      showLoginScreen();
      return;
    }
    $('#app').classList.remove('hidden');
    await startWorkspace();
  } catch (error) {
    $('#app').classList.remove('hidden');
    $('#messages').innerHTML = `<div class="empty-note">${escapeHtml(error.message)}<br><br>Follow SETUP.md, configure D1 and the FILE_KV namespace, then refresh this page.</div>`;
  }
}

async function startWorkspace() {
  try {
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
    await loadProjects();
    state.autoFallback = localStorage.getItem('maw-auto-fallback') !== 'false';
    $('#auto-fallback').checked = state.autoFallback;
    if (!configured.length) toast('Connect at least one AI provider in Cloudflare Secrets.', 'error');
  } catch (error) {
    toast(error.message, 'error');
  }
}

// ============================================================================
// Event Bindings
// ============================================================================
$('#provider-select').addEventListener('change', async event => {
  state.selectedProvider = event.target.value;
  await loadModels(state.selectedProvider);
  if (!state.messages.length) renderMessages();
});
$('#model-select').addEventListener('change', event => {
  state.selectedModel = event.target.value;
  renderEfforts();
  updateModelPickerLabel();
  saveModelPrefs();
  if (!state.messages.length) renderMessages();
});
$('#effort-select').addEventListener('change', event => {
  state.effort = event.target.value;
  updateModelPickerLabel();
  saveModelPrefs();
});
$('#auto-fallback').addEventListener('change', event => {
  state.autoFallback = event.target.checked;
  localStorage.setItem('maw-auto-fallback', String(state.autoFallback));
});
$('#refresh-models').addEventListener('click', () => {
  loadModels(state.selectedProvider, true).then(() => toast('Model list refreshed.'));
});
$('#model-picker-btn')?.addEventListener('click', event => {
  event.stopPropagation();
  toggleModelPopover();
});
$('#close-model-popover')?.addEventListener('click', closeModelPopover);
$('#provider-status')?.addEventListener('click', () => showSettings().catch(err => toast(err.message, 'error')));

$('#send-button').addEventListener('click', event => {
  if (state.sending && state.abortController) {
    event.preventDefault();
    state.abortController.abort();
  }
});

$('#chat-scroll')?.addEventListener('scroll', () => {
  const panel = $('#chat-scroll');
  state.autoScroll = isNearBottom(panel);
  updateScrollButton();
});
$('#scroll-bottom-btn')?.addEventListener('click', () => {
  state.autoScroll = true;
  scrollToBottom(true);
});

$('#chat-search')?.addEventListener('input', event => {
  state.chatSearch = event.target.value || '';
  renderChats();
});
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
});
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
$('#settings-button').addEventListener('click', () => showSettings().catch(err => toast(err.message, 'error')));
$('#settings-top').addEventListener('click', () => showSettings().catch(err => toast(err.message, 'error')));
$('#logout-button')?.addEventListener('click', logout);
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
$('#close-sidebar').addEventListener('click', closeMobileSidebar);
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
    if (!$('#modal-backdrop').classList.contains('hidden')) { modalCloseFn?.(); return; }
    if (!$('#model-popover')?.classList.contains('hidden')) { closeModelPopover(); return; }
    if (!$('#version-list').classList.contains('hidden')) { $('#version-list').classList.add('hidden'); return; }
    if ($('#sidebar').classList.contains('open')) { closeMobileSidebar(); return; }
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
    if (window.innerWidth <= 760) openMobileSidebar();
    $('#chat-search')?.focus();
  }
  if (event.altKey && event.key.toLowerCase() === 'n') {
    event.preventDefault();
    $('#new-chat')?.click();
  }
});

// Close mobile drawer automatically when resizing to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 760 && $('#sidebar').classList.contains('open')) closeMobileSidebar();
});

// Delegated click handler
document.addEventListener('click', async event => {
  if (!$('#model-popover')?.classList.contains('hidden')
    && !event.target.closest('#model-popover')
    && !event.target.closest('#model-picker-btn')) {
    closeModelPopover();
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
      const content = message.role === 'user' ? String(message.content || '').split(/\n\n\[Attached file:/)[0] : message.content;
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
  const readMessage = event.target.closest('[data-read-message]');
  if (readMessage) { toggleReadAloud(readMessage.dataset.readMessage); return; }
  const regen = event.target.closest('[data-regenerate-message]');
  if (regen && !state.sending) {
    const idx = state.messages.findIndex(m => m.id === regen.dataset.regenerateMessage);
    const prevUser = [...state.messages.slice(0, idx)].reverse().find(m => m.role === 'user');
    if (prevUser) {
      const prompt = String(prevUser.content || '').split(/\n\n\[Attached file:/)[0].trim();
      if (prompt) sendMessage(prompt);
    }
  }
});

// Voice input with clean start/stop toggle
$('#voice-button').addEventListener('click', () => {
  if (state.activeRecognition) {
    state.activeRecognition.stop();
    return;
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    toast('Voice input is not supported in this browser. Try Chrome or Edge.', 'error');
    return;
  }
  const recognition = new Recognition();
  recognition.lang = navigator.language || 'en-US';
  recognition.interimResults = false;
  state.activeRecognition = recognition;
  $('#voice-button').classList.add('active');
  const label = $('#voice-label');
  if (label) label.textContent = 'Listening…';
  recognition.onresult = event => {
    const input = $('#prompt-input');
    input.value += (input.value ? ' ' : '') + event.results[0][0].transcript;
    input.dispatchEvent(new Event('input'));
    input.focus();
  };
  recognition.onerror = event => {
    if (event.error !== 'aborted') toast('Voice input could not be completed.', 'error');
  };
  recognition.onend = () => {
    state.activeRecognition = null;
    $('#voice-button').classList.remove('active');
    if (label) label.textContent = 'Voice';
  };
  recognition.start();
});

init();
