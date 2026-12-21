export type ProviderId = 'gateway' | 'google' | 'groq' | 'openrouter'

export type ReasoningLevel = 'none' | 'low' | 'medium' | 'high' | 'max'

export type ModelCapabilities = {
  vision: boolean
  pdf: boolean
  reasoning: boolean
  tools: boolean
}

export type ModelDef = {
  key: string
  provider: ProviderId
  id: string
  label: string
  family: string
  capabilities: ModelCapabilities
  custom?: boolean
}

export type ProviderDef = {
  id: ProviderId
  label: string
  envVar: string
  keyUrl: string
  freeNote: string
}

export const PROVIDERS: ProviderDef[] = [
  {
    id: 'gateway',
    label: 'Vercel AI Gateway',
    envVar: 'AI_GATEWAY_API_KEY',
    keyUrl: 'https://vercel.com/d?to=%2F%5Bteam%5D%2F%7E%2Fai%2Fapi-keys',
    freeNote: 'Claude, GPT, Gemini, Kimi, DeepSeek and more. Includes free monthly credits.',
  },
  {
    id: 'google',
    label: 'Google AI Studio',
    envVar: 'GOOGLE_GENERATIVE_AI_API_KEY',
    keyUrl: 'https://aistudio.google.com/apikey',
    freeNote: 'Gemini models with a generous free tier.',
  },
  {
    id: 'groq',
    label: 'Groq',
    envVar: 'GROQ_API_KEY',
    keyUrl: 'https://console.groq.com/keys',
    freeNote: 'Very fast Llama, GPT-OSS, Kimi and Qwen. Free tier.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    envVar: 'OPENROUTER_API_KEY',
    keyUrl: 'https://openrouter.ai/keys',
    freeNote: 'Dozens of models marked ":free".',
  },
]

const full: ModelCapabilities = { vision: true, pdf: true, reasoning: true, tools: true }
const textTools: ModelCapabilities = { vision: false, pdf: false, reasoning: false, tools: true }
const textReasoning: ModelCapabilities = { vision: false, pdf: false, reasoning: true, tools: true }
const textOnly: ModelCapabilities = { vision: false, pdf: false, reasoning: false, tools: false }

function m(
  provider: ProviderId,
  id: string,
  label: string,
  family: string,
  capabilities: ModelCapabilities,
): ModelDef {
  return { key: `${provider}:${id}`, provider, id, label, family, capabilities }
}

export const BUILTIN_MODELS: ModelDef[] = [
  m('gateway', 'anthropic/claude-sonnet-5.5', 'Claude Sonnet 5.5', 'Claude', full),
  m('gateway', 'anthropic/claude-opus-5.5', 'Claude Opus 5.5', 'Claude', full),
  m('gateway', 'anthropic/claude-haiku-5.5', 'Claude Haiku 5.5', 'Claude', full),
  m('gateway', 'openai/gpt-5.5', 'GPT-5.5', 'ChatGPT', full),
  m('gateway', 'openai/gpt-5.4-mini', 'GPT-5.4 mini', 'ChatGPT', full),
  m('gateway', 'google/gemini-3.8-flash', 'Gemini 3.8 Flash', 'Gemini', full),
  m('gateway', 'google/gemini-3.1-pro-preview', 'Gemini 3.1 Pro', 'Gemini', full),
  m('gateway', 'moonshotai/kimi-k3', 'Kimi K3', 'Kimi', textReasoning),
  m('gateway', 'deepseek/deepseek-v4-pro', 'DeepSeek V4 Pro', 'DeepSeek', textReasoning),
  m('gateway', 'zai/glm-5.4', 'GLM 5.4', 'GLM', textReasoning),
  m('gateway', 'alibaba/qwen4-max', 'Qwen 4 Max', 'Qwen', textReasoning),

  m('google', 'gemini-flash-latest', 'Gemini Flash', 'Gemini', full),
  m('google', 'gemini-pro-latest', 'Gemini Pro', 'Gemini', full),
  m('google', 'gemini-flash-lite-latest', 'Gemini Flash Lite', 'Gemini', full),

  // Groq and OpenRouter change their free lineup all the time. These are only the
  // fallback list, once a key is added the app loads the live list for that account.
  m('groq', 'openai/gpt-oss-120b', 'GPT-OSS 120B', 'ChatGPT', textReasoning),
  m('groq', 'openai/gpt-oss-20b', 'GPT-OSS 20B', 'ChatGPT', textReasoning),
  m('groq', 'qwen/qwen3.8-27b', 'Qwen 3.8 27B', 'Qwen', textTools),

  m('openrouter', 'openrouter/free', 'Free Models Router', 'OpenRouter', textOnly),
  m('openrouter', 'nvidia/nemotron-3-ultra-550b-a55b:free', 'Nemotron 3 Ultra (free)', 'Nemotron', textOnly),
  m('openrouter', 'google/gemma-4-31b-it:free', 'Gemma 4 31B (free)', 'Gemma', textOnly),
]

// starts on a free model so a fresh install works without a card. If the visitor has no
// OpenRouter key the app moves to the first provider that does have one.
export const DEFAULT_MODEL_KEY = 'openrouter:openrouter/free'

export const REASONING_LEVELS: { value: ReasoningLevel; label: string; hint: string }[] = [
  { value: 'none', label: 'Off', hint: 'Answer instantly' },
  { value: 'low', label: 'Low', hint: 'Quick thinking' },
  { value: 'medium', label: 'Medium', hint: 'Balanced' },
  { value: 'high', label: 'High', hint: 'Think deeply' },
  { value: 'max', label: 'Max', hint: 'Hardest problems' },
]

export function getProvider(id: ProviderId) {
  return PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0]
}

export function findModel(key: string, custom: ModelDef[] = []) {
  return [...BUILTIN_MODELS, ...custom].find((model) => model.key === key)
}
