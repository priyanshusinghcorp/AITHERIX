'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import useSWR from 'swr'
import { PanelLeft, SquarePen } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Sidebar } from './sidebar'
import { ChatView } from './chat-view'
import { SettingsDialog } from './settings-dialog'
import { ThemeToggle } from './theme-toggle'
import { Footer } from './footer'
import {
  DEFAULT_SETTINGS,
  deleteChat,
  listChats,
  loadMessages,
  loadSettings,
  saveSettings,
  updateChatMeta,
  type Settings,
} from '@/lib/storage'
import { BUILTIN_MODELS, type ModelDef, type ProviderId } from '@/lib/models'
import type { AitherixMessage } from '@/lib/types'

type ProviderStatus = Record<ProviderId, boolean>

const PROVIDER_IDS: ProviderId[] = ['gateway', 'google', 'groq', 'openrouter']

type LiveModel = { id: string; label: string; vision: boolean; reasoning: boolean; tools: boolean }
type KeyStatus = Record<string, { ok: boolean; message?: string }>
type LiveModels = Partial<Record<'groq' | 'openrouter' | 'google', LiveModel[]>> & { status?: KeyStatus }

const LIVE_PROVIDERS = ['google', 'groq', 'openrouter'] as const

const fetchJson = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`Request failed with ${r.status}`)
    return r.json()
  })

export function AppShell() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [settingsLoaded, setSettingsLoaded] = useState(false)
  const [activeId, setActiveId] = useState<string>(() => crypto.randomUUID())
  const [initialMessages, setInitialMessages] = useState<AitherixMessage[] | null>([])
  const [mobileOpen, setMobileOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  // used to ignore a slow chat load if the user already clicked something else
  const openTicket = useRef(0)

  const { data: chats = [], mutate: refreshChats } = useSWR('aitherix:chats', listChats)
  const { data: serverProviders } = useSWR<ProviderStatus>('/api/providers', fetchJson)

  useEffect(() => {
    setSettings(loadSettings())
    setSettingsLoaded(true)
  }, [])

  // only save after the first load, otherwise the defaults would overwrite saved settings
  useEffect(() => {
    if (settingsLoaded) saveSettings(settings)
  }, [settings, settingsLoaded])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const availability = useMemo(() => {
    const result = {} as ProviderStatus
    for (const id of PROVIDER_IDS) {
      result[id] = Boolean(serverProviders?.[id] || settings.keys[id])
    }
    return result
  }, [serverProviders, settings.keys])

  // Ask the server which models Groq / OpenRouter really offer. The built-in list is
  // only used until this arrives, or if it fails.
  const { data: live } = useSWR<LiveModels>(
    settingsLoaded
      ? ['live-models', settings.keys.groq ?? '', settings.keys.openrouter ?? '', settings.keys.google ?? '']
      : null,
    ([, groq, openrouter, google]: [string, string, string, string]) =>
      fetch('/api/models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keys: { groq: groq || undefined, openrouter: openrouter || undefined, google: google || undefined },
        }),
      }).then((r) => (r.ok ? r.json() : {})),
    { revalidateOnFocus: false },
  )

  const models = useMemo(() => {
    const hasLive = (provider: ProviderId) =>
      (LIVE_PROVIDERS as readonly string[]).includes(provider) &&
      Boolean(live?.[provider as (typeof LIVE_PROVIDERS)[number]]?.length)

    const liveModels: ModelDef[] = LIVE_PROVIDERS.flatMap((provider) =>
      (live?.[provider] ?? []).map((m) => ({
        key: `${provider}:${m.id}`,
        provider,
        id: m.id,
        label: m.label,
        family: 'Live',
        capabilities: { vision: m.vision, pdf: false, reasoning: m.reasoning, tools: m.tools },
      })),
    )

    const all = [
      ...BUILTIN_MODELS.filter((m) => !hasLive(m.provider)),
      ...liveModels,
      ...settings.customModels,
    ]
    // same model can show up twice (live list + custom), keep the first one
    return [...new Map(all.map((m) => [m.key, m])).values()]
  }, [live, settings.customModels])

  // If the selected model belongs to a provider with no key at all, it can never work.
  // Move to the first model that can, so the user doesn't get an error on the first message.
  useEffect(() => {
    if (!settingsLoaded || !serverProviders) return
    const selected = models.find((m) => m.key === settings.modelKey)
    if (selected && availability[selected.provider]) return
    const usable = models.find((m) => availability[m.provider])
    if (usable && usable.key !== settings.modelKey) {
      setSettings((prev) => ({ ...prev, modelKey: usable.key }))
    }
  }, [settingsLoaded, serverProviders, models, availability, settings.modelKey])

  const openChat = useCallback(
    async (id: string) => {
      setMobileOpen(false)
      // clicking the chat you're already in shouldn't reload it (that would cut off a streaming reply)
      if (id === activeId) return
      const ticket = ++openTicket.current
      setInitialMessages(null)
      setActiveId(id)
      const loaded = await loadMessages(id)
      if (ticket === openTicket.current) setInitialMessages(loaded)
    },
    [activeId],
  )

  const newChat = useCallback(() => {
    setMobileOpen(false)
    openTicket.current++
    setInitialMessages([])
    setActiveId(crypto.randomUUID())
  }, [])

  const removeChat = useCallback(
    async (id: string) => {
      await deleteChat(id)
      await refreshChats()
      if (id === activeId) newChat()
    },
    [activeId, newChat, refreshChats],
  )

  const renameChat = useCallback(
    async (id: string, title: string) => {
      await updateChatMeta(id, { title })
      await refreshChats()
    },
    [refreshChats],
  )

  const togglePin = useCallback(
    async (id: string, pinned: boolean) => {
      await updateChatMeta(id, { pinned })
      await refreshChats()
    },
    [refreshChats],
  )

  const sidebar = (
    <Sidebar
      chats={chats}
      activeId={activeId}
      onSelect={openChat}
      onNew={newChat}
      onDelete={removeChat}
      onRename={renameChat}
      onTogglePin={togglePin}
      onOpenSettings={() => setSettingsOpen(true)}
      availability={availability}
    />
  )

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      <aside className="hidden w-72 shrink-0 border-r border-sidebar-border bg-sidebar md:flex">
        {sidebar}
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[85vw] max-w-80 border-sidebar-border bg-sidebar p-0">
          <SheetTitle className="sr-only">Chats</SheetTitle>
          {sidebar}
        </SheetContent>
      </Sheet>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border px-3 md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)} aria-label="Open chats">
            <PanelLeft className="size-5" />
          </Button>
          <span className="font-mono text-sm font-semibold tracking-wider">AITHERIX</span>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={newChat} aria-label="New chat">
              <SquarePen className="size-5" />
            </Button>
          </div>
        </header>

        {initialMessages ? (
          <ChatView
            key={activeId}
            chatId={activeId}
            initialMessages={initialMessages}
            settings={settings}
            updateSettings={updateSettings}
            models={models}
            availability={availability}
            onSaved={() => refreshChats()}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
            Loading chat…
          </div>
        )}

        <Footer />
      </main>

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={settings}
        updateSettings={updateSettings}
        models={models}
        serverProviders={serverProviders}
        keyStatus={live?.status}
      />
    </div>
  )
}
