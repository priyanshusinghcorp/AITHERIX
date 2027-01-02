import { PROVIDER_LABELS, PROVIDER_BASE_URLS } from './utils.js';

export const DEFAULT_MODELS = {
  groq: [
    { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B', efforts: ['low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: false, imageGen: false, reasoning: true, code: true }, kind: 'chat', maxTokens: 3072, tier: 'free' },
    { id: 'openai/gpt-oss-20b', name: 'GPT-OSS 20B', efforts: ['low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: false, imageGen: false, reasoning: true, code: true }, kind: 'chat', maxTokens: 2048, tier: 'free' },
    { id: 'qwen/qwen3.8-27b', name: 'Qwen 3.8 27B Vision', efforts: ['low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', maxTokens: 2560, tier: 'free' },
  ],
  gemini: [
    { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', efforts: ['minimal', 'low', 'medium', 'high', 'xhigh'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemini-4-helium', name: 'Gemini 4 Helium', efforts: ['minimal', 'low', 'medium', 'high', 'xhigh'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemini-helium', name: 'Gemini Helium', efforts: ['minimal', 'low', 'medium', 'high', 'xhigh'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', efforts: ['minimal', 'low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash', efforts: ['minimal', 'low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash Preview', efforts: ['minimal', 'low', 'medium', 'high'], defaultEffort: 'medium', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', efforts: ['minimal', 'low', 'medium', 'high'], defaultEffort: 'low', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash-Lite', efforts: ['minimal', 'low', 'medium', 'high'], defaultEffort: 'low', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemma-4-31b-it', name: 'Gemma 4 31B IT', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat', tier: 'free' },
    { id: 'gemma-4-26b-a4b-it', name: 'Gemma 4 26B A4B IT', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat', tier: 'free' },
  ],
  openrouter: [
    { id: 'openrouter/free', name: 'OpenRouter Free Router', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: true }, kind: 'chat', tier: 'free' },
    { id: 'nvidia/nemotron-3.5-super-vl:free', name: 'Nemotron 3.5 Super VL (Free)', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'nvidia/nemotron-3.5-lightning:free', name: 'Nemotron 3.5 Lightning (Free)', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat', tier: 'free' },
    { id: 'nvidia/nemotron-3-ultra-550b-a55b:free', name: 'Nemotron 3 Ultra 550B (Free)', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'z-ai/glm-5.3:free', name: 'GLM 5.3 (Free)', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: 'prime-intellect/intellect-4:free', name: 'Intellect 4 (Free)', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
  ],
  cloudflare: [
    { id: '@cf/openai/gpt-oss-120b', name: 'GPT-OSS 120B (Workers AI)', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: true, code: true }, kind: 'chat', tier: 'free' },
    { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', name: 'Llama 3.3 70B Fast', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat', tier: 'free' },
    { id: '@cf/mistralai/mistral-small-3.1-24b-instruct', name: 'Mistral Small 3.1 24B Vision', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: true }, kind: 'chat', tier: 'free' },
    { id: '@cf/meta/llama-3.2-11b-vision-instruct', name: 'Llama 3.2 11B Vision', efforts: [], defaultEffort: 'auto', capabilities: { vision: true, imageGen: false, reasoning: false, code: false }, kind: 'chat', tier: 'free' },
    { id: '@cf/qwen/qwen2.5-coder-32b-instruct', name: 'Qwen 2.5 Coder 32B', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: true }, kind: 'chat', tier: 'free' },
    { id: '@cf/meta/llama-3.1-8b-instruct-fast', name: 'Llama 3.1 8B Fast', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: false, reasoning: false, code: false }, kind: 'chat', tier: 'free' },
    { id: '@cf/black-forest-labs/flux-1-schnell', name: 'FLUX.1 Schnell (Image)', efforts: [], defaultEffort: 'auto', capabilities: { vision: false, imageGen: true, reasoning: false, code: false }, kind: 'image', tier: 'free' },
  ],
  custom: [],
  openai: [],
  deepseek: [],
  mistral: [],
  together: [],
  fireworks: [],
  cerebras: [],
};

export function inferModelCapabilities(provider, modelId, meta = {}) {
  const idLower = String(modelId || '').toLowerCase();
  const inputMods = Array.isArray(meta?.architecture?.input_modalities) ? meta.architecture.input_modalities : [];
  const outputMods = Array.isArray(meta?.architecture?.output_modalities) ? meta.architecture.output_modalities : [];

  const imageGen = outputMods.includes('image')
    || /(flux|stable-diffusion|sdxl|imagen|image-gen|-image\b|phoenix|lucid-origin|dall-e|gpt-image|recraft|ideogram)/i.test(idLower);

  let vision = inputMods.includes('image');
  if (!vision) {
    if (provider === 'gemini') {
      vision = !/^gemma-/i.test(idLower) && !/(embedding|tts|aqa|veo)/i.test(idLower);
    } else if (provider === 'groq') {
      vision = /(qwen3\.8|qwen.*vl|llama-4|llama-3\.2.*vision|llava|pixtral|vision)/i.test(idLower);
    } else if (provider === 'cloudflare') {
      vision = /(vision|mistral-small-3\.1|moondream|gemma-3|llava|qwen3\.8)/i.test(idLower) && !imageGen;
    } else if (provider === 'openrouter') {
      vision = idLower === 'openrouter/free' || (/(vision|-vl\b|vl:|llama-4|gemini|gpt-4o|gpt-4\.1|gpt-5|claude-3|claude-4|gemma-3|pixtral|qwen2\.5-vl|qwen3.*vl|nemotron.*vl)/i.test(idLower) && !imageGen);
    } else {
      vision = Boolean(meta?.vision) || /(vision|-vl\b|gpt-4o|gpt-4\.1|gpt-5|claude-3|claude-4|gemini|llama-4)/i.test(idLower);
    }
  }

  const reasoning = /(gpt-oss|qwen3\.8|qwen3|muse-spark-open|deepseek-r1|\bo1\b|\bo3\b|\bo4\b|thinking|reasoning|nemotron-3-ultra|nemotron-3\.5-super|glm-5|intellect-4)/i.test(idLower)
    || (provider === 'gemini' && /gemini-(3|4|2\.5)/i.test(idLower) && !imageGen);

  const code = !imageGen && /(coder|code|codestral|gpt-oss|claude|gemini|llama-3\.3|llama-4|qwen|deepseek|mistral-small|nemotron|glm)/i.test(idLower);

  return { vision, imageGen, reasoning, code };
}

export function getMaxTokens(provider, model, hasImages = false) {
  const idLower = String(model || '').toLowerCase();
  let limit = 4096;
  if (provider === 'groq') {
    if (/(8b|gemma2-9b|gemma-7b|mini|tiny|instant)/i.test(idLower)) limit = 1536;
    else if (/gpt-oss-20b/i.test(idLower)) limit = 2048;
    else if (/(gpt-oss-120b|qwen3\.8)/i.test(idLower)) limit = 3072;
    else limit = 2048;
    if (hasImages) limit = Math.min(limit, 1536);
  } else if (provider === 'openrouter') {
    limit = hasImages ? 2048 : 4096;
  } else if (provider === 'gemini') {
    limit = 8192;
  } else if (provider === 'cloudflare') {
    limit = hasImages ? 1536 : 2048;
  }
  return limit;
}

export function normalizeModelEntry(provider, raw) {
  const modelId = raw.id || raw.model_id;
  const capabilities = raw.capabilities || inferModelCapabilities(provider, modelId, raw);
  const kind = raw.kind || (capabilities.imageGen ? 'image' : 'chat');
  const tier = raw.tier || (provider === 'openrouter' && !String(modelId).endsWith(':free') && modelId !== 'openrouter/free' ? 'paid' : 'free');
  return {
    id: modelId,
    name: raw.name || raw.display_name || modelId,
    efforts: Array.isArray(raw.efforts) ? raw.efforts : [],
    defaultEffort: raw.defaultEffort || 'auto',
    capabilities,
    kind,
    maxTokens: Number(raw.maxTokens || raw.max_tokens || getMaxTokens(provider, modelId, false)),
    tier,
    custom: Boolean(raw.custom),
    dbId: raw.dbId || null,
    vaultKeyId: raw.vaultKeyId || null,
    provider,
  };
}

export function getBestVisionModel(provider, byokKeys = {}, customEntries = []) {
  const customVision = customEntries.find(m => m.provider === provider && m.enabled && m.vision);
  if (customVision) return customVision.model_id;
  if (provider === 'gemini') return 'gemini-3.5-flash-lite';
  if (provider === 'groq') return 'qwen/qwen3.8-27b';
  if (provider === 'openrouter') return 'openrouter/free';
  if (provider === 'cloudflare') return '@cf/mistralai/mistral-small-3.1-24b-instruct';
  if (provider === 'custom' && byokKeys?.custom?.vision) return byokKeys.custom.model;
  return null;
}

export function getDefaultChatModel(provider, byokKeys = {}, customEntries = []) {
  const customChat = customEntries.find(m => m.provider === provider && m.enabled && m.kind !== 'image');
  if (customChat) return customChat.model_id;
  if (provider === 'custom') return byokKeys?.custom?.model || '';
  const list = DEFAULT_MODELS[provider] || [];
  return (list.find(m => m.kind !== 'image') || list[0])?.id || '';
}

export function getProviderBaseUrl(provider, customBaseUrl = '') {
  if (customBaseUrl) return customBaseUrl.replace(/\/+$/, '');
  return PROVIDER_BASE_URLS[provider] || '';
}

export function getProviderLabel(provider, customLabel = '') {
  if (customLabel) return customLabel;
  return PROVIDER_LABELS[provider] || provider;
}

// Per-provider character budget for conversation history + attached files.
export function getProviderContextBudget(provider, compact = false) {
  if (provider === 'groq') return compact ? 7500 : 16000;
  if (provider === 'gemini') return compact ? 60000 : 180000;
  if (provider === 'cloudflare') return compact ? 10000 : 24000;
  if (provider === 'openrouter') return compact ? 24000 : 64000;
  return compact ? 24000 : 64000;
}

const FILE_BLOCK_RE = /===== BEGIN FILE (\d+\/\d+): ([^\r\n]+?) =====\n([\s\S]*?)\n===== END FILE \1: [^\r\n]+? =====/g;

// Fairly budget the latest message when it contains multiple attached file blocks
// so every file stays represented instead of slicing off files after the first.
function budgetMultiFileContent(content, maxChars) {
  const str = String(content || '');
  if (str.length <= maxChars) return str;

  const matches = [...str.matchAll(FILE_BLOCK_RE)];
  if (!matches.length) {
    return str.slice(0, Math.max(120, maxChars)) + '\n…[trimmed]';
  }

  const promptPart = str.slice(0, matches[0].index).trimEnd();
  const overheadPerFile = 140;
  const reservedForPrompt = Math.min(promptPart.length, Math.max(200, Math.floor(maxChars * 0.25)));
  const safePrompt = promptPart.length > reservedForPrompt
    ? promptPart.slice(0, reservedForPrompt) + '\n…[prompt trimmed]'
    : promptPart;

  const remainingForFiles = Math.max(400, maxChars - safePrompt.length - matches.length * overheadPerFile);
  // Water-filling allocation: small files keep 100% of their content,
  // and remaining budget is split evenly across larger files.
  const bodies = matches.map(m => m[3]);
  const allocations = new Array(bodies.length).fill(0);
  const unresolved = bodies.map((_, idx) => idx);
  let pool = remainingForFiles;

  while (unresolved.length) {
    const share = Math.floor(pool / unresolved.length);
    let settledAny = false;
    for (let i = unresolved.length - 1; i >= 0; i--) {
      const idx = unresolved[i];
      if (bodies[idx].length <= share) {
        allocations[idx] = bodies[idx].length;
        pool -= bodies[idx].length;
        unresolved.splice(i, 1);
        settledAny = true;
      }
    }
    if (!settledAny) {
      for (const idx of unresolved) allocations[idx] = Math.max(120, share);
      break;
    }
  }

  const parts = [safePrompt];
  for (let i = 0; i < matches.length; i++) {
    const indexLabel = matches[i][1];
    const headerMeta = matches[i][2];
    const body = bodies[i];
    const limit = allocations[i];
    let fitted = body;
    let suffix = '';
    if (body.length > limit) {
      if (limit >= 260) {
        // Keep both head and tail when a single file exceeds its fair share.
        const headLen = Math.floor(limit * 0.72);
        const tailLen = Math.max(40, limit - headLen - 64);
        const omitted = body.length - headLen - tailLen;
        fitted = `${body.slice(0, headLen)}\n…[truncated ${omitted} chars to fit model context]…\n${body.slice(-tailLen)}`;
      } else {
        fitted = `${body.slice(0, Math.max(60, limit))}\n…[trimmed]`;
      }
      suffix = ' [CONTEXT-TRIMMED]';
    }
    const endLabel = headerMeta.split(' (')[0];
    parts.push(`\n\n===== BEGIN FILE ${indexLabel}: ${headerMeta}${suffix} =====\n${fitted}\n===== END FILE ${indexLabel}: ${endLabel} =====`);
  }
  return parts.join('');
}

// Trim conversation history by total estimated character budget so Groq free tier (8k TPM) doesn't return 413.
export function trimHistoryForBudget(messages, maxChars = 14000, maxMessages = 18) {
  const recent = messages.slice(-maxMessages);
  const kept = [];
  let total = 0;
  for (let i = recent.length - 1; i >= 0; i--) {
    const content = String(recent[i].content || '');
    if (!content.trim() && i !== recent.length - 1) continue;
    const sliceLimit = i === recent.length - 1 ? maxChars : Math.min(3500, maxChars - total);
    if (sliceLimit <= 120 && kept.length > 0) break;
    const trimmed = i === recent.length - 1
      ? budgetMultiFileContent(content, sliceLimit)
      : (content.length > sliceLimit ? content.slice(0, Math.max(120, sliceLimit)) + '\n…[trimmed]' : content);
    kept.unshift({ role: recent[i].role, content: trimmed });
    total += trimmed.length;
    if (total >= maxChars) break;
  }
  return kept;
}

// Verified working free-tier Google AI Studio models (tested live via generateContent).
const GEMINI_VERIFIED_FREE = new Set([
  'gemini-4-hydrogen',
  'gemini-4-helium',
  'gemini-helium',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemma-4-31b-it',
  'gemma-4-26b-a4b-it',
]);

// Models known to be deprecated (404) or have 0 free quota (429) on Google AI Studio.
const GEMINI_EXCLUDED_FREE_RE = /(gemini-2\.5-|nano-banana|-image\b|imagen|veo|lyria|embedding|aqa|-tts\b|audio|robotics|computer-use|learnlm|text-bison|transcribe|live|omni|antigravity|carbon|neon|argon|deep-research|-pro\b|-pro-|-latest$)/i;

export async function fetchLiveModels(provider, activeKey, { includePaid = false, baseUrl = '' } = {}) {
  // Gemini: send API key in x-goog-api-key header instead of URL query string (keeps traces clean).
  if (provider === 'gemini' && activeKey) {
    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
        headers: { 'x-goog-api-key': activeKey },
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) {
        const data = await response.json();
        const order = [
          'gemini-4-hydrogen',
          'gemini-4-helium',
          'gemini-helium',
          'gemini-3.8-flash',
          'gemini-3.6-flash',
          'gemini-3-flash-preview',
          'gemini-3.5-flash-lite',
          'gemini-3.1-flash-lite',
          'gemma-4-31b-it',
          'gemma-4-26b-a4b-it',
        ];
        const live = (data.models || []).filter(m => {
          const modelId = String(m.name || '').replace(/^models\//, '');
          const methods = m.supportedGenerationMethods || [];
          if (!methods.includes('generateContent')) return false;
          if (/(embedding|veo|aqa|-tts\b|audio|robotics|computer-use|learnlm|text-bison|imagen|lyria|transcribe|live)/i.test(modelId)) return false;
          // Exclude retired 2.5 models that return 404 for new keys.
          if (/^gemini-2\.5-(flash|flash-lite|pro)$/i.test(modelId)) return false;
          return true;
        }).map(m => {
          const modelId = String(m.name || '').replace(/^models\//, '');
          const isImageGen = /(image|nano-banana)/i.test(modelId);
          const isVerifiedFree = GEMINI_VERIFIED_FREE.has(modelId);
          const isThinking = !isImageGen && /(gemini-(3|4)|helium|hydrogen)/i.test(modelId);
          let efforts = [];
          if (isThinking) {
            efforts = ['minimal', 'low', 'medium', 'high'];
            if (/(neon|hydrogen|helium)/i.test(modelId)) efforts.push('xhigh');
          }
          const isPaidOnly = !isVerifiedFree || GEMINI_EXCLUDED_FREE_RE.test(modelId);
          return normalizeModelEntry('gemini', {
            id: modelId,
            name: m.displayName || modelId,
            efforts,
            defaultEffort: isThinking ? 'medium' : 'auto',
            kind: isImageGen ? 'image' : 'chat',
            tier: isPaidOnly ? 'paid' : 'free',
          });
        }).filter(m => includePaid || m.tier === 'free').sort((a, b) => {
          const ia = order.indexOf(a.id);
          const ib = order.indexOf(b.id);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          if (a.tier !== b.tier) return a.tier === 'free' ? -1 : 1;
          return a.id.localeCompare(b.id);
        });
        if (live.length) return live;
      }
    } catch { /* fall back to curated list */ }
  }

  if (provider === 'groq' && activeKey) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${activeKey}` },
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) {
        const data = await response.json();
        const live = (data.data || [])
          .filter(m => m.id && !/(whisper|tts|orpheus|guard|safeguard|embed|rerank|playai|compound-beta-mini)/i.test(m.id))
          .map(m => {
            const reasoning = /gpt-oss|qwen3\.8-27b|qwen3|muse-spark-open/i.test(m.id);
            const efforts = reasoning ? ['low', 'medium', 'high'] : [];
            if (/muse-spark-open/i.test(m.id)) efforts.push('xhigh');
            return normalizeModelEntry('groq', {
              id: m.id,
              name: m.id,
              efforts,
              defaultEffort: reasoning ? 'medium' : 'auto',
              maxTokens: getMaxTokens('groq', m.id, false),
              tier: 'free',
            });
          })
          .sort((a, b) => {
            const rank = m => {
              if (m.id === 'openai/gpt-oss-120b') return 0;
              if (m.id === 'openai/gpt-oss-20b') return 1;
              if (m.capabilities.vision) return 2;
              if (/^openai\//i.test(m.id)) return 3;
              return 4;
            };
            return rank(a) - rank(b);
          });
        if (live.length) return live;
      }
    } catch { /* fall back to curated list */ }
  }

  if (provider === 'openrouter' && activeKey) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/models', {
        headers: { Authorization: `Bearer ${activeKey}` },
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) {
        const data = await response.json();
        const live = (data.data || []).filter(m => {
          const isFree = m.id === 'openrouter/free'
            || (m.pricing?.prompt !== undefined && m.pricing?.completion !== undefined
              && Number(m.pricing.prompt) === 0 && Number(m.pricing.completion) === 0);
          return includePaid ? true : isFree;
        }).map(m => {
          const isFree = m.id === 'openrouter/free'
            || (m.pricing?.prompt !== undefined && m.pricing?.completion !== undefined
              && Number(m.pricing.prompt) === 0 && Number(m.pricing.completion) === 0);
          return normalizeModelEntry('openrouter', {
            id: m.id,
            name: m.name || m.id,
            efforts: m.reasoning?.supported_efforts || [],
            defaultEffort: m.reasoning?.default_effort || 'auto',
            architecture: m.architecture,
            tier: isFree ? 'free' : 'paid',
          });
        }).sort((a, b) => {
          const rank = m => {
            if (m.id === 'openrouter/free') return 0;
            if (m.tier === 'free' && m.capabilities.vision && m.kind === 'chat') return 1;
            if (m.tier === 'free') return 2;
            if (m.kind === 'image') return 4;
            return 3;
          };
          return rank(a) - rank(b);
        }).slice(0, 150);
        if (live.length) return live;
      }
    } catch { /* fall back to curated list */ }
  }

  // OpenAI-compatible providers (DeepSeek, OpenAI, Mistral, Together, Fireworks, Cerebras, Custom)
  const effectiveBase = getProviderBaseUrl(provider, baseUrl);
  if (effectiveBase && activeKey && !['groq', 'openrouter', 'gemini', 'cloudflare'].includes(provider)) {
    try {
      const response = await fetch(`${effectiveBase}/models`, {
        headers: { Authorization: `Bearer ${activeKey}` },
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) {
        const data = await response.json();
        const live = (data.data || [])
          .filter(m => m.id && !/(embed|whisper|tts|audio|moderation)/i.test(m.id))
          .slice(0, 80)
          .map(m => normalizeModelEntry(provider, { id: m.id, name: m.id, tier: 'paid' }));
        if (live.length) return live;
      }
    } catch { /* fall back cleanly */ }
  }

  return (DEFAULT_MODELS[provider] || []).map(m => normalizeModelEntry(provider, m));
}
