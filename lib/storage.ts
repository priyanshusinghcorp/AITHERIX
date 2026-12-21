'use client'

import { createStore, del, entries, get, getMany, keys as idbKeys, set } from 'idb-keyval'
import type { AitherixMessage } from './types'
import { DEFAULT_MODEL_KEY, type ModelDef, type ProviderId, type ReasoningLevel } from './models'

export type ChatMeta = {
  id: string
  title: string
  updatedAt: number
  pinned?: boolean
}

export type Settings = {
  modelKey: string
  reasoning: ReasoningLevel
  autoFallback: boolean
  fallbackOrder: string[]
  instructions: string
  keys: Partial<Record<ProviderId, string>>
  customModels: ModelDef[]
}

export const DEFAULT_SETTINGS: Settings = {
  modelKey: DEFAULT_MODEL_KEY,
  reasoning: 'none',
  autoFallback: true,
  fallbackOrder: [
    'gateway:google/gemini-3.8-flash',
    'gateway:anthropic/claude-sonnet-5.5',
    'gateway:openai/gpt-5.4-mini',
    'google:gemini-flash-latest',
    'groq:openai/gpt-oss-120b',
    'groq:moonshotai/kimi-k2-instruct-0905',
    'openrouter:deepseek/deepseek-chat-v3.1:free',
  ],
  instructions: '',
  keys: {},
  customModels: [],
}

const SETTINGS_KEY = 'aitherix:settings'
const MIGRATED_KEY = 'aitherix:migrated'

// names from before the rename, only used to carry old data over
const OLD_SETTINGS_KEY = 'relay:settings'

const isBrowser = typeof window !== 'undefined'
const chatStore = isBrowser ? createStore('aitherix-db', 'chats') : undefined
const metaStore = isBrowser ? createStore('aitherix-db-meta', 'meta') : undefined

export function loadSettings(): Settings {
  if (!isBrowser) return DEFAULT_SETTINGS
  try {
    const raw =
      window.localStorage.getItem(SETTINGS_KEY) ?? window.localStorage.getItem(OLD_SETTINGS_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const saved = JSON.parse(raw) as Partial<Settings>
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      // make sure these are never null/undefined even if the saved data is weird
      keys: saved.keys ?? {},
      customModels: saved.customModels ?? [],
      fallbackOrder: saved.fallbackOrder ?? DEFAULT_SETTINGS.fallbackOrder,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings: Settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // storage full or blocked (private mode), nothing we can do here
  }
}

// copies chats from the old "relay" databases the first time the app opens
let migration: Promise<void> | null = null

function migrateOldChats() {
  if (!isBrowser || !chatStore || !metaStore) return Promise.resolve()
  migration ??= (async () => {
    try {
      if (window.localStorage.getItem(MIGRATED_KEY)) return
      const oldChats = createStore('relay-db', 'chats')
      const oldMeta = createStore('relay-db-meta', 'meta')
      for (const [id, meta] of await entries(oldMeta)) {
        if (await get(id, metaStore)) continue
        const messages = await get(id, oldChats)
        if (!messages) continue
        await set(id, messages, chatStore)
        await set(id, meta, metaStore)
      }
      window.localStorage.setItem(MIGRATED_KEY, '1')
    } catch {
      // not a big deal, the old chats just won't show up
    }
  })()
  return migration
}

export async function listChats(): Promise<ChatMeta[]> {
  if (!metaStore) return []
  await migrateOldChats()
  const ids = await idbKeys(metaStore)
  const metas = (await getMany(ids, metaStore)) as (ChatMeta | undefined)[]
  return metas
    .filter((meta): meta is ChatMeta => Boolean(meta))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt - a.updatedAt)
}

export async function loadMessages(id: string): Promise<AitherixMessage[]> {
  if (!chatStore) return []
  return ((await get(id, chatStore)) as AitherixMessage[] | undefined) ?? []
}

export async function saveChat(id: string, messages: AitherixMessage[], title?: string) {
  if (!chatStore || !metaStore) return
  const existing = (await get(id, metaStore)) as ChatMeta | undefined
  await set(id, messages, chatStore)
  await set(
    id,
    {
      id,
      title: existing?.title ?? title ?? 'New chat',
      pinned: existing?.pinned,
      updatedAt: Date.now(),
    } satisfies ChatMeta,
    metaStore,
  )
}

export async function updateChatMeta(id: string, patch: Partial<ChatMeta>) {
  if (!metaStore) return
  const existing = (await get(id, metaStore)) as ChatMeta | undefined
  if (!existing) return
  await set(id, { ...existing, ...patch }, metaStore)
}

export async function deleteChat(id: string) {
  if (!chatStore || !metaStore) return
  await del(id, chatStore)
  await del(id, metaStore)
}
