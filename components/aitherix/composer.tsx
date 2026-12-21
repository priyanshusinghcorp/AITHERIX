'use client'

import { useRef, useState } from 'react'
import type { FileUIPart } from 'ai/ui'
import { toast } from 'sonner'
import { ArrowUp, FileText, Paperclip, Square, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ModelPicker } from './model-picker'
import { ReasoningPicker } from './reasoning-picker'
import { filesToParts, formatBytes, MAX_TOTAL_BYTES } from '@/lib/files'
import type { Settings } from '@/lib/storage'
import type { ModelDef, ProviderId } from '@/lib/models'

type ComposerProps = {
  busy: boolean
  onSend: (text: string, files: FileUIPart[]) => void
  onStop: () => void
  attachments: File[]
  setAttachments: (updater: (prev: File[]) => File[]) => void
  addFiles: (files: FileList | File[]) => void
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => void
  models: ModelDef[]
  availability: Record<ProviderId, boolean>
  activeModel: ModelDef
  onOpenSettings: () => void
}

export function Composer({
  busy,
  onSend,
  onStop,
  attachments,
  setAttachments,
  addFiles,
  settings,
  updateSettings,
  models,
  availability,
  activeModel,
  onOpenSettings,
}: ComposerProps) {
  const [text, setText] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)

  const canSend = !busy && (text.trim().length > 0 || attachments.length > 0)

  async function submit() {
    if (!canSend) return
    const total = attachments.reduce((sum, f) => sum + f.size, 0)
    if (total > MAX_TOTAL_BYTES) {
      toast.error(`Attachments are ${formatBytes(total)}. Keep them under ${formatBytes(MAX_TOTAL_BYTES)} per message.`)
      return
    }
    const files = await filesToParts(attachments)
    onSend(text.trim(), files)
    setText('')
    setAttachments(() => [])
    textarea.current?.focus()
  }

  return (
    <div className="shrink-0 px-3 pb-1 md:px-6 md:pb-2">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="mx-auto flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-xl shadow-black/10 dark:shadow-black/30 focus-within:border-primary/40"
      >
        {attachments.length > 0 && (
          <ul className="flex flex-wrap gap-2 px-1 pt-1" aria-label="Attachments">
            {attachments.map((file, i) => (
              <li key={`${file.name}-${i}`} className="flex items-center gap-2 rounded-lg bg-secondary py-1.5 pr-1.5 pl-2.5 text-xs">
                <FileText className="size-3.5 text-primary" aria-hidden />
                <span className="max-w-40 truncate font-mono">{file.name}</span>
                <span className="text-muted-foreground">{formatBytes(file.size)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => setAttachments((prev) => prev.filter((_, idx) => idx !== i))}
                  className="rounded p-0.5 hover:bg-accent"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <label htmlFor="aitherix-input" className="sr-only">
          Message
        </label>
        <textarea
          id="aitherix-input"
          ref={textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => {
            if (e.clipboardData.files.length) {
              e.preventDefault()
              addFiles(e.clipboardData.files)
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              submit()
            }
          }}
          rows={1}
          placeholder={`Message ${activeModel.label}…`}
          className="field-sizing-content max-h-60 min-h-11 w-full resize-none bg-transparent px-2 py-2 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
        />

        <div className="flex items-center gap-1">
          <input
            ref={fileInput}
            type="file"
            multiple
            hidden
            accept="image/*,application/pdf,text/*,.md,.json,.csv,.js,.jsx,.ts,.tsx,.py,.java,.go,.rs,.c,.cpp,.cs,.php,.rb,.sh,.sql,.yaml,.yml,.toml,.html,.css"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files)
              e.target.value = ''
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Attach files"
            onClick={() => fileInput.current?.click()}
          >
            <Paperclip className="size-4" />
          </Button>

          <ModelPicker
            models={models}
            value={settings.modelKey}
            onChange={(modelKey) => updateSettings({ modelKey })}
            availability={availability}
            onOpenSettings={onOpenSettings}
          />

          <ReasoningPicker
            value={settings.reasoning}
            onChange={(reasoning) => updateSettings({ reasoning })}
            supported={activeModel.capabilities.reasoning}
          />

          <div className="ml-auto">
            {busy ? (
              <Button type="button" size="icon" onClick={onStop} aria-label="Stop generating" className="rounded-full">
                <Square className="size-3.5 fill-current" />
              </Button>
            ) : (
              <Button type="submit" size="icon" disabled={!canSend} aria-label="Send message" className="rounded-full">
                <ArrowUp className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </form>
      <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-muted-foreground">
        {'Auto-handoff is '}
        <span className="text-foreground">{settings.autoFallback ? 'on' : 'off'}</span>
        {'. Chats are stored only in this browser.'}
      </p>
    </div>
  )
}
