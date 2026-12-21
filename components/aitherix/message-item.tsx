'use client'

import { memo, useState } from 'react'
import { Streamdown } from 'streamdown'
import { code } from '@streamdown/code'
import { Brain, Check, ChevronRight, Copy, Download, FileText, Pencil, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { downloadText } from '@/lib/files'
import type { AitherixMessage } from '@/lib/types'

type MessageItemProps = {
  message: AitherixMessage
  handoffTo?: string
  isLast: boolean
  isStreaming: boolean
  disabled: boolean
  onRegenerate: () => void
  onEdit: (text: string) => void
}

const plugins = { code }

function messageText(message: AitherixMessage) {
  return message.parts
    .filter((p) => p.type === 'text')
    .map((p) => p.text)
    .join('\n\n')
}

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        } catch {
          toast.error('Could not copy to the clipboard.')
        }
      }}
      className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </button>
  )
}

function Reasoning({ text, streaming }: { text: string; streaming: boolean }) {
  return (
    <details className="group rounded-xl border border-border bg-card/60" open={streaming}>
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm text-muted-foreground select-none">
        <Brain className={cn('size-4', streaming && 'animate-pulse text-primary')} aria-hidden />
        {streaming ? 'Thinking…' : 'Thought process'}
        <ChevronRight className="ml-auto size-4 transition-transform group-open:rotate-90" aria-hidden />
      </summary>
      <div className="border-t border-border px-3 py-3 text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
        {text}
      </div>
    </details>
  )
}

function FileCard({ filename, content }: { filename: string; content: string }) {
  const lines = content.split('\n').length
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
        <FileText className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-sm">{filename}</p>
        <p className="text-xs text-muted-foreground">{lines} lines</p>
      </div>
      <CopyButton text={content} label={`Copy ${filename}`} />
      <button
        type="button"
        onClick={() => downloadText(filename, content)}
        className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        <Download className="size-3.5" aria-hidden />
        Download
      </button>
    </div>
  )
}

function UserMessage({ message, disabled, onEdit }: Pick<MessageItemProps, 'message' | 'disabled' | 'onEdit'>) {
  const [editing, setEditing] = useState(false)
  const text = messageText(message)
  const [draft, setDraft] = useState(text)
  const files = message.parts.filter((p) => p.type === 'file')

  return (
    <div className="group flex flex-col items-end gap-2">
      {files.length > 0 && (
        <div className="flex max-w-[85%] flex-wrap justify-end gap-2">
          {files.map((file, i) =>
            file.mediaType.startsWith('image/') ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={file.url}
                alt={file.filename ?? 'Attached image'}
                className="max-h-48 rounded-xl border border-border object-cover"
              />
            ) : (
              <span key={i} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs">
                <FileText className="size-4 text-primary" aria-hidden />
                <span className="max-w-48 truncate font-mono">{file.filename ?? 'file'}</span>
              </span>
            ),
          )}
        </div>
      )}

      {editing ? (
        <div className="flex w-full max-w-[85%] flex-col gap-2 rounded-2xl border border-border bg-card p-3">
          <label className="sr-only" htmlFor={`edit-${message.id}`}>Edit message</label>
          <textarea
            id={`edit-${message.id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={Math.min(10, draft.split('\n').length + 1)}
            className="w-full resize-none bg-transparent text-sm leading-relaxed outline-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="rounded-md px-3 py-1.5 text-xs hover:bg-accent">
              Cancel
            </button>
            <button
              type="button"
              disabled={!draft.trim()}
              onClick={() => {
                setEditing(false)
                onEdit(draft.trim())
              }}
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      ) : (
        text && (
          <div className="max-w-[85%] rounded-2xl rounded-br-md bg-secondary px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words">
            {text}
          </div>
        )
      )}

      {!editing && (
        <div className="flex gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
          <CopyButton text={text} />
          <button
            type="button"
            aria-label="Edit message"
            disabled={disabled}
            onClick={() => {
              setDraft(text)
              setEditing(true)
            }}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
          >
            <Pencil className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}

function AssistantMessage({
  message,
  handoffTo,
  isLast,
  isStreaming,
  disabled,
  onRegenerate,
}: Omit<MessageItemProps, 'onEdit'>) {
  const label = message.metadata?.modelLabel
  const tokens = message.metadata?.totalTokens
  const hasContent = message.parts.some(
    (p) => (p.type === 'text' || p.type === 'reasoning' ? p.text.trim() : p.type !== 'step-start'),
  )
  if (!hasContent && !isStreaming) return null

  return (
    <div className="flex flex-col gap-3">
      {handoffTo && (
        <div className="flex items-center gap-3 font-mono text-xs text-primary" role="note">
          <span aria-hidden className="h-px flex-1 bg-primary/30" />
          {`handed off to ${handoffTo}`}
          <span aria-hidden className="h-px flex-1 bg-primary/30" />
        </div>
      )}

      {label && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span aria-hidden className="size-1.5 rounded-full bg-primary" />
          <span className="font-mono">{label}</span>
        </div>
      )}

      {message.parts.map((part, i) => {
        const partStreaming = isStreaming && i === message.parts.length - 1
        switch (part.type) {
          case 'reasoning':
            return part.text.trim() ? <Reasoning key={i} text={part.text} streaming={partStreaming} /> : null
          case 'text':
            return (
              <Streamdown
                key={i}
                plugins={plugins}
                isAnimating={partStreaming}
                className="text-[15px] leading-relaxed"
              >
                {part.text}
              </Streamdown>
            )
          case 'tool-create_file':
            if (!part.input?.filename) return null
            return part.state === 'output-available' || part.state === 'input-available' || part.state === 'output-error' ? (
              <FileCard key={i} filename={part.input.filename} content={part.input.content ?? ''} />
            ) : (
              <div key={i} className="rounded-xl border border-border bg-card p-3 font-mono text-xs text-muted-foreground">
                {`Writing ${part.input.filename}…`}
              </div>
            )
          case 'file':
            return part.mediaType.startsWith('image/') ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={part.url} alt={part.filename ?? 'Generated image'} className="max-w-full rounded-xl border border-border" />
            ) : (
              <a key={i} href={part.url} download={part.filename} className="text-sm text-primary underline">
                {part.filename ?? 'Download file'}
              </a>
            )
          case 'source-url':
            return (
              <a key={i} href={part.url} target="_blank" rel="noreferrer" className="truncate text-xs text-primary underline">
                {part.title ?? part.url}
              </a>
            )
          default:
            return null
        }
      })}

      {!isStreaming && (
        <div className="flex items-center gap-0.5">
          <CopyButton text={messageText(message)} />
          {isLast && (
            <button
              type="button"
              aria-label="Regenerate response"
              disabled={disabled}
              onClick={onRegenerate}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
            >
              <RotateCcw className="size-4" />
            </button>
          )}
          {tokens ? <span className="ml-2 font-mono text-xs text-muted-foreground">{tokens.toLocaleString()} tokens</span> : null}
        </div>
      )}
    </div>
  )
}

export const MessageItem = memo(function MessageItem(props: MessageItemProps) {
  return props.message.role === 'user' ? (
    <UserMessage message={props.message} disabled={props.disabled} onEdit={props.onEdit} />
  ) : (
    <AssistantMessage {...props} />
  )
})
