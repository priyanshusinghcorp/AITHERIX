'use client'

import { useState } from 'react'
import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { PROVIDERS, type ModelDef, type ProviderId } from '@/lib/models'
import type { Settings } from '@/lib/storage'

type SettingsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => void
  models: ModelDef[]
  serverProviders?: Record<ProviderId, boolean>
  keyStatus?: Record<string, { ok: boolean; message?: string }>
}

const TABS = ['API keys', 'Handoff', 'Instructions', 'Custom models'] as const
type Tab = (typeof TABS)[number]

export function SettingsDialog({
  open,
  onOpenChange,
  settings,
  updateSettings,
  models,
  serverProviders,
  keyStatus,
}: SettingsDialogProps) {
  const [tab, setTab] = useState<Tab>('API keys')
  const [customProvider, setCustomProvider] = useState<ProviderId>('openrouter')
  const [customId, setCustomId] = useState('')
  const [customLabel, setCustomLabel] = useState('')
  const [customVision, setCustomVision] = useState(false)
  const [customReasoning, setCustomReasoning] = useState(false)

  function setKey(id: ProviderId, value: string) {
    updateSettings({ keys: { ...settings.keys, [id]: value.trim() || undefined } })
  }

  function moveFallback(key: string, dir: -1 | 1) {
    const order = [...settings.fallbackOrder]
    const i = order.indexOf(key)
    const j = i + dir
    if (i === -1 || j < 0 || j >= order.length) return
    ;[order[i], order[j]] = [order[j], order[i]]
    updateSettings({ fallbackOrder: order })
  }

  function addCustomModel() {
    const id = customId.trim()
    if (!id) return
    const model: ModelDef = {
      key: `${customProvider}:${id}`,
      provider: customProvider,
      id,
      label: customLabel.trim() || id,
      family: 'Custom',
      custom: true,
      capabilities: { vision: customVision, pdf: customVision, reasoning: customReasoning, tools: customProvider !== 'openrouter' },
    }
    updateSettings({
      customModels: [...settings.customModels.filter((m) => m.key !== model.key), model],
    })
    setCustomId('')
    setCustomLabel('')
  }

  const notInOrder = models.filter((m) => !settings.fallbackOrder.includes(m.key))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-border p-5">
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Keys you paste here stay in this browser and are sent only with your own requests.
          </DialogDescription>
        </DialogHeader>

        <div role="tablist" aria-label="Settings sections" className="scrollbar-thin flex gap-1 overflow-x-auto border-b border-border px-3 py-2">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                'shrink-0 rounded-lg px-3 py-1.5 text-sm transition-colors hover:bg-accent',
                tab === t && 'bg-accent text-foreground',
                tab !== t && 'text-muted-foreground',
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="scrollbar-thin flex-1 overflow-y-auto p-5">
          {tab === 'API keys' && (
            <div className="flex flex-col gap-4">
              {PROVIDERS.map((p) => {
                const fromServer = serverProviders?.[p.id]
                return (
                  <div key={p.id} className="flex flex-col gap-2 rounded-xl border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor={`key-${p.id}`} className="font-medium">
                        {p.label}
                      </label>
                      <a
                        href={p.keyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Get a free key
                        <ExternalLink className="size-3" aria-hidden />
                      </a>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">{p.freeNote}</p>
                    <Input
                      id={`key-${p.id}`}
                      type="password"
                      autoComplete="off"
                      placeholder={fromServer ? `Using server ${p.envVar}` : `Paste ${p.envVar}`}
                      defaultValue={settings.keys[p.id] ?? ''}
                      onChange={(e) => setKey(p.id, e.target.value)}
                    />
                    {fromServer && (
                      <p className="text-xs text-primary">Connected on the server — no key needed here.</p>
                    )}
                    {keyStatus?.[p.id]?.ok && <p className="text-xs text-primary">✓ This key works.</p>}
                    {keyStatus?.[p.id] && !keyStatus[p.id].ok && (
                      <p className="text-xs break-words text-destructive">
                        {`Key problem: ${keyStatus[p.id].message ?? 'rejected'}`}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'Handoff' && (
            <div className="flex flex-col gap-5">
              <div className="flex items-start justify-between gap-4 rounded-xl border border-border p-4">
                <div>
                  <p className="font-medium">Automatic handoff</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    When a model hits a rate limit or is overloaded, the next model below answers that reply instead. Your selected model doesn't change, and the full conversation is sent so it continues where the last one stopped.
                  </p>
                </div>
                <Switch
                  checked={settings.autoFallback}
                  onCheckedChange={(checked) => updateSettings({ autoFallback: checked })}
                  aria-label="Automatic handoff"
                />
              </div>

              <ol className="flex flex-col gap-1.5">
                {settings.fallbackOrder.map((key, i) => {
                  const model = models.find((m) => m.key === key)
                  if (!model) return null
                  return (
                    <li key={key} className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm">
                      <span className="w-5 font-mono text-xs text-muted-foreground">{i + 1}</span>
                      <span className="flex-1 truncate">{model.label}</span>
                      <span className="hidden text-xs text-muted-foreground sm:inline">
                        {PROVIDERS.find((p) => p.id === model.provider)?.label}
                      </span>
                      <Button variant="ghost" size="icon-xs" aria-label={`Move ${model.label} up`} onClick={() => moveFallback(key, -1)}>
                        {'↑'}
                      </Button>
                      <Button variant="ghost" size="icon-xs" aria-label={`Move ${model.label} down`} onClick={() => moveFallback(key, 1)}>
                        {'↓'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Remove ${model.label}`}
                        onClick={() => updateSettings({ fallbackOrder: settings.fallbackOrder.filter((k) => k !== key) })}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </li>
                  )
                })}
              </ol>

              {notInOrder.length > 0 && (
                <div className="flex flex-col gap-2">
                  <label htmlFor="add-fallback" className="text-sm font-medium">
                    Add to chain
                  </label>
                  <select
                    id="add-fallback"
                    value=""
                    onChange={(e) =>
                      e.target.value && updateSettings({ fallbackOrder: [...settings.fallbackOrder, e.target.value] })
                    }
                    className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Choose a model…</option>
                    {notInOrder.map((m) => (
                      <option key={m.key} value={m.key}>
                        {`${m.label} — ${PROVIDERS.find((p) => p.id === m.provider)?.label}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {tab === 'Instructions' && (
            <div className="flex flex-col gap-2">
              <label htmlFor="instructions" className="font-medium">
                Custom instructions
              </label>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Shared with every model, so your preferences survive each handoff.
              </p>
              <Textarea
                id="instructions"
                rows={8}
                defaultValue={settings.instructions}
                onChange={(e) => updateSettings({ instructions: e.target.value })}
                placeholder="e.g. I'm a beginner web developer. Prefer TypeScript, Next.js and Tailwind. Keep answers concise."
              />
            </div>
          )}

          {tab === 'Custom models' && (
            <div className="flex flex-col gap-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Add any model ID from a provider, e.g. a new OpenRouter ":free" model.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="custom-provider" className="text-sm font-medium">Provider</label>
                  <select
                    id="custom-provider"
                    value={customProvider}
                    onChange={(e) => setCustomProvider(e.target.value as ProviderId)}
                    className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="custom-id" className="text-sm font-medium">Model ID</label>
                  <Input id="custom-id" value={customId} onChange={(e) => setCustomId(e.target.value)} placeholder="mistralai/mistral-small:free" />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="custom-label" className="text-sm font-medium">Display name</label>
                  <Input id="custom-label" value={customLabel} onChange={(e) => setCustomLabel(e.target.value)} placeholder="Mistral Small" />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={customVision} onCheckedChange={setCustomVision} />
                  Reads images & PDFs
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={customReasoning} onCheckedChange={setCustomReasoning} />
                  Supports thinking
                </label>
              </div>
              <Button onClick={addCustomModel} disabled={!customId.trim()} className="self-start">
                <Plus className="size-4" />
                Add model
              </Button>

              {settings.customModels.length > 0 && (
                <ul className="flex flex-col gap-1.5">
                  {settings.customModels.map((m) => (
                    <li key={m.key} className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm">
                      <span className="flex-1 truncate">{m.label}</span>
                      <span className="truncate font-mono text-xs text-muted-foreground">{m.id}</span>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Delete ${m.label}`}
                        onClick={() => updateSettings({ customModels: settings.customModels.filter((c) => c.key !== m.key) })}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
