'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type FileUIPart } from 'ai/ui'
import { toast } from 'sonner'
import { ArrowDown } from 'lucide-react'
import { Composer } from './composer'
import { MessageItem } from './message-item'
import { EmptyState } from './empty-state'
import { saveChat, type Settings } from '@/lib/storage'
import { DEFAULT_MODEL_KEY, type ModelDef, type ProviderId } from '@/lib/models'
import { isAcceptedFile } from '@/lib/files'
import type { AitherixMessage } from '@/lib/types'

type ChatViewProps = {
  chatId: string
  initialMessages: AitherixMessage[]
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => void
  models: ModelDef[]
  availability: Record<ProviderId, boolean>
  onSaved: () => void
  onOpenSettings: () => void
}

const TEXT_ATTACHMENT = /^(text\/|application\/(json|xml|javascript|typescript))/

// find the model for a key, and if it doesn't exist any more use the default one
function pickModel(models: ModelDef[], key: string) {
  return (
    models.find((m) => m.key === key) ?? models.find((m) => m.key === DEFAULT_MODEL_KEY) ?? models[0]
  )
}

// Only worth switching models for errors that are temporary (rate limits, overload...).
// Things like a wrong key or an unknown model id won't be fixed by another model,
// so those are shown to the user instead of being hidden.
function shouldHandOff(message: string) {
  if (/\b429\b|rate.?limit|quota|too many requests|overload|exhausted|provider returned error/i.test(message)) return true
  if (
    /missing-key|\b40[0134]\b|api key|unauthori[sz]ed|forbidden|credit|billing|insufficient|invalid request|not found/i.test(
      message,
    )
  ) {
    return false
  }
  return /\b5\d\d\b|unavailable|capacity|temporar|timed? ?out|try again/i.test(message)
}

// only the newest user message keeps its big attachments, older ones become a short note
function compactForRequest(messages: AitherixMessage[]): AitherixMessage[] {
  const lastUserIndex = messages.findLastIndex((m) => m.role === 'user')
  return messages.map((message, index) => {
    if (index === lastUserIndex) return message
    return {
      ...message,
      parts: message.parts.map((part) =>
        part.type === 'file' && !TEXT_ATTACHMENT.test(part.mediaType)
          ? {
              type: 'text' as const,
              text: `[Earlier attachment "${part.filename ?? 'file'}" (${part.mediaType}) shared above]`,
            }
          : part,
      ),
    }
  })
}

function titleFrom(messages: AitherixMessage[]) {
  const first = messages.find((m) => m.role === 'user')
  const text = first?.parts.find((p) => p.type === 'text')?.text?.trim()
  if (text) return text.length > 60 ? `${text.slice(0, 57)}…` : text
  const file = first?.parts.find((p) => p.type === 'file')
  return file?.filename ?? 'New chat'
}

export function ChatView({
  chatId,
  initialMessages,
  settings,
  updateSettings,
  models,
  availability,
  onSaved,
  onOpenSettings,
}: ChatViewProps) {
  const [attachments, setAttachments] = useState<File[]>([])
  const [dragging, setDragging] = useState(false)
  const [atBottom, setAtBottom] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  // refs so the transport and error handler always see the latest values
  const settingsRef = useRef(settings)
  settingsRef.current = settings
  const modelsRef = useRef(models)
  modelsRef.current = models
  const availabilityRef = useRef(availability)
  availabilityRef.current = availability
  const triedRef = useRef<Set<string>>(new Set())
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // When auto-handoff kicks in we only borrow another model for that one reply.
  // The model the user picked is never overwritten.
  const [handoffKey, setHandoffKey] = useState<string | null>(null)
  const handoffRef = useRef<string | null>(null)
  const setHandoff = useCallback((key: string | null) => {
    handoffRef.current = key
    setHandoffKey(key)
  }, [])

  const transport = useMemo(
    () =>
      new DefaultChatTransport<AitherixMessage>({
        api: '/api/chat',
        prepareSendMessagesRequest: ({ messages }) => {
          const s = settingsRef.current
          const model = pickModel(modelsRef.current, handoffRef.current ?? s.modelKey)
          return {
            body: {
              messages: compactForRequest(messages),
              provider: model.provider,
              modelId: model.id,
              modelKey: model.key,
              modelLabel: model.label,
              reasoning: s.reasoning,
              instructions: s.instructions,
              capabilities: model.capabilities,
              keys: s.keys,
            },
          }
        },
      }),
    [],
  )

  const helpersRef = useRef<{ regenerate: () => void; clearError: () => void } | null>(null)

  const handleError = useCallback(
    (error: Error) => {
      const s = settingsRef.current
      if (!s.autoFallback || !shouldHandOff(error.message)) return

      const current = pickModel(modelsRef.current, handoffRef.current ?? s.modelKey)
      triedRef.current.add(current.key)

      const order = [...s.fallbackOrder, ...modelsRef.current.map((m) => m.key)]
      let next: ModelDef | undefined
      for (const key of order) {
        const candidate = modelsRef.current.find((m) => m.key === key)
        if (candidate && !triedRef.current.has(candidate.key) && availabilityRef.current[candidate.provider]) {
          next = candidate
          break
        }
      }

      if (!next) {
        toast.error('Every available model failed. Add another API key in Settings.')
        return
      }

      toast(`${current.label} is busy, so ${next.label} is answering this one`, {
        description: 'Your selected model stays the same for your next message.',
      })
      setHandoff(next.key)
      retryTimer.current = setTimeout(() => {
        helpersRef.current?.clearError()
        helpersRef.current?.regenerate()
      }, 250)
    },
    [setHandoff],
  )

  const { messages, sendMessage, status, stop, regenerate, error, clearError, setMessages } =
    useChat<AitherixMessage>({
      id: chatId,
      messages: initialMessages,
      transport,
      onError: handleError,
      onFinish: ({ isError }) => {
        if (!isError) triedRef.current.clear()
      },
    })

  helpersRef.current = { regenerate: () => regenerate(), clearError }

  // don't fire a pending retry if the chat gets closed
  useEffect(() => {
    return () => {
      if (retryTimer.current) clearTimeout(retryTimer.current)
    }
  }, [])

  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    if (busy || messages.length === 0) return
    saveChat(chatId, messages, titleFrom(messages)).then(onSaved)
  }, [busy, chatId, messages, onSaved])

  useEffect(() => {
    if (!atBottom) return
    const el = scrollRef.current
    el?.scrollTo({ top: el.scrollHeight })
  }, [messages, atBottom])

  // every new request starts with the model the user selected
  const resetHandoff = useCallback(() => {
    triedRef.current.clear()
    setHandoff(null)
  }, [setHandoff])

  const send = useCallback(
    async (text: string, files: FileUIPart[]) => {
      resetHandoff()
      setAtBottom(true)
      await sendMessage({ text, files })
    },
    [sendMessage, resetHandoff],
  )

  const editAndResend = useCallback(
    (messageId: string, text: string) => {
      const index = messages.findIndex((m) => m.id === messageId)
      if (index === -1) return
      const original = messages[index]
      const files = original.parts.filter((p): p is FileUIPart => p.type === 'file')
      setMessages(messages.slice(0, index))
      resetHandoff()
      sendMessage({ text, files })
    },
    [messages, sendMessage, setMessages, resetHandoff],
  )

  // picking a model by hand cancels any temporary handoff
  const updateFromComposer = useCallback(
    (patch: Partial<Settings>) => {
      if (patch.modelKey) resetHandoff()
      updateSettings(patch)
    },
    [updateSettings, resetHandoff],
  )

  function addFiles(list: FileList | File[]) {
    const files = [...list]
    const accepted = files.filter(isAcceptedFile)
    if (accepted.length < files.length) {
      toast.error('Some files were skipped. Supported: images, PDFs, text and code files.')
    }
    setAttachments((prev) => [...prev, ...accepted])
  }

  const selectedModel = pickModel(models, settings.modelKey)
  // the model actually answering right now (differs from the selected one only during a handoff)
  const activeModel = handoffKey ? pickModel(models, handoffKey) : selectedModel

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col"
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return
        setDragging(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files)
      }}
    >
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget
          setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 80)
        }}
        className="scrollbar-thin min-h-0 flex-1 overflow-y-auto"
      >
        {messages.length === 0 ? (
          <EmptyState onPick={(text) => send(text, [])} modelLabel={selectedModel.label} />
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-6 pb-10 md:px-6">
            {messages.map((message, index) => {
              const previousAssistant = messages.slice(0, index).findLast((m) => m.role === 'assistant')
              const handoff =
                message.role === 'assistant' &&
                previousAssistant?.metadata?.modelKey &&
                message.metadata?.modelKey &&
                previousAssistant.metadata.modelKey !== message.metadata.modelKey
                  ? message.metadata.modelLabel
                  : undefined
              return (
                <MessageItem
                  key={message.id}
                  message={message}
                  handoffTo={handoff}
                  isLast={index === messages.length - 1}
                  isStreaming={busy && index === messages.length - 1}
                  onRegenerate={() => {
                    resetHandoff()
                    regenerate({ messageId: message.id })
                  }}
                  onEdit={(text) => editAndResend(message.id, text)}
                  disabled={busy}
                />
              )
            })}

            {status === 'submitted' && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground" role="status">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-primary" />
                </span>
                {activeModel.label} is {settings.reasoning !== 'none' && activeModel.capabilities.reasoning ? 'thinking' : 'responding'}…
              </div>
            )}

            {error && status === 'error' && (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm leading-relaxed">
                <p className="font-medium text-destructive">{activeModel.label} returned an error</p>
                <p className="mt-1 break-words text-muted-foreground">{error.message}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetHandoff()
                      clearError()
                      regenerate()
                    }}
                    className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium hover:bg-accent"
                  >
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium hover:bg-accent"
                  >
                    Add API keys
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {!atBottom && messages.length > 0 && (
        <button
          type="button"
          aria-label="Scroll to latest message"
          onClick={() => setAtBottom(true)}
          className="absolute bottom-36 left-1/2 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-popover shadow-lg"
        >
          <ArrowDown className="size-4" />
        </button>
      )}

      <Composer
        busy={busy}
        onSend={send}
        onStop={stop}
        attachments={attachments}
        setAttachments={setAttachments}
        addFiles={addFiles}
        settings={settings}
        updateSettings={updateFromComposer}
        models={models}
        availability={availability}
        activeModel={selectedModel}
        onOpenSettings={onOpenSettings}
      />

      {dragging && (
        <div className="pointer-events-none absolute inset-3 z-20 flex items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-background/80 text-sm font-medium">
          Drop files to attach
        </div>
      )}
    </div>
  )
}
