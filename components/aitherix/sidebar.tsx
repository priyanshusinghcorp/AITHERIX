'use client'

import { useMemo, useState } from 'react'
import { MoreHorizontal, Pin, PinOff, Pencil, Search, Settings2, SquarePen, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ThemeToggle } from './theme-toggle'
import { cn } from '@/lib/utils'
import { PROVIDERS, type ProviderId } from '@/lib/models'
import type { ChatMeta } from '@/lib/storage'

type SidebarProps = {
  chats: ChatMeta[]
  activeId: string
  availability: Record<ProviderId, boolean>
  onSelect: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
  onRename: (id: string, title: string) => void
  onTogglePin: (id: string, pinned: boolean) => void
  onOpenSettings: () => void
}

function groupLabel(ts: number) {
  const day = 86_400_000
  const age = Date.now() - ts
  if (age < day) return 'Today'
  if (age < 2 * day) return 'Yesterday'
  if (age < 7 * day) return 'Previous 7 days'
  return 'Older'
}

export function Sidebar({
  chats,
  activeId,
  availability,
  onSelect,
  onNew,
  onDelete,
  onRename,
  onTogglePin,
  onOpenSettings,
}: SidebarProps) {
  const [query, setQuery] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const groups = useMemo(() => {
    const filtered = chats.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()))
    const map = new Map<string, ChatMeta[]>()
    for (const chat of filtered) {
      const label = chat.pinned ? 'Pinned' : groupLabel(chat.updatedAt)
      map.set(label, [...(map.get(label) ?? []), chat])
    }
    return [...map.entries()]
  }, [chats, query])

  const connected = PROVIDERS.filter((p) => availability[p.id]).length

  function commitRename(id: string) {
    const title = draft.trim()
    if (title) onRename(id, title)
    setEditingId(null)
  }

  return (
    <div className="flex h-full w-full flex-col text-sidebar-foreground">
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <span aria-hidden className="flex size-7 items-center justify-center rounded-md bg-primary font-mono text-sm font-semibold text-primary-foreground">
            A
          </span>
          <span className="font-mono text-sm font-semibold tracking-wider">AITHERIX</span>
        </div>
        <ThemeToggle />
      </div>

      <div className="px-3 pb-2">
        <Button onClick={onNew} className="w-full justify-start gap-2" size="lg">
          <SquarePen className="size-4" />
          New chat
        </Button>
      </div>

      <div className="px-3 pb-3">
        <label className="flex items-center gap-2 rounded-lg bg-sidebar-accent px-3 py-2 text-sm">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <span className="sr-only">Search chats</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats"
            className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <nav aria-label="Chat history" className="scrollbar-thin flex-1 overflow-y-auto px-2 pb-4">
        {groups.length === 0 && (
          <p className="px-3 py-6 text-sm leading-relaxed text-muted-foreground">
            {query ? 'No chats match your search.' : 'Your conversations are saved privately in this browser.'}
          </p>
        )}
        {groups.map(([label, items]) => (
          <div key={label} className="flex flex-col gap-0.5 pb-3">
            <p className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">{label}</p>
            {items.map((chat) => (
              <div
                key={chat.id}
                className={cn(
                  'group flex items-center gap-1 rounded-lg pr-1 transition-colors hover:bg-sidebar-accent',
                  chat.id === activeId && 'bg-sidebar-accent',
                )}
              >
                {editingId === chat.id ? (
                  <input
                    autoFocus
                    value={draft}
                    aria-label="Chat title"
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={() => commitRename(chat.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitRename(chat.id)
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    className="min-w-0 flex-1 rounded-md bg-background px-3 py-2 text-sm outline-none ring-1 ring-ring"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelect(chat.id)}
                    aria-current={chat.id === activeId ? 'page' : undefined}
                    className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm"
                  >
                    {chat.title}
                  </button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Options for ${chat.title}`}
                        className="opacity-100 md:opacity-0 md:group-hover:opacity-100 md:data-popup-open:opacity-100"
                      />
                    }
                  >
                    <MoreHorizontal className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => onTogglePin(chat.id, !chat.pinned)}>
                      {chat.pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
                      {chat.pinned ? 'Unpin' : 'Pin'}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setDraft(chat.title)
                        setEditingId(chat.id)
                      }}
                    >
                      <Pencil className="size-4" />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(chat.id)}>
                      <Trash2 className="size-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-sidebar-accent"
        >
          <Settings2 className="size-4 text-muted-foreground" aria-hidden />
          <span className="flex-1">Settings & API keys</span>
          <span className="font-mono text-xs text-muted-foreground">
            {connected}/{PROVIDERS.length}
          </span>
        </button>
      </div>
    </div>
  )
}
