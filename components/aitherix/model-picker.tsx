'use client'

import { Brain, Check, ChevronDown, Eye, KeyRound } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PROVIDERS, type ModelDef, type ProviderId } from '@/lib/models'

type ModelPickerProps = {
  models: ModelDef[]
  value: string
  onChange: (key: string) => void
  availability: Record<ProviderId, boolean>
  onOpenSettings: () => void
}

export function ModelPicker({ models, value, onChange, availability, onOpenSettings }: ModelPickerProps) {
  const active = models.find((m) => m.key === value) ?? models[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex h-9 min-w-0 items-center gap-1.5 rounded-lg px-2.5 text-sm transition-colors hover:bg-accent data-popup-open:bg-accent"
        aria-label={`Model: ${active.label}`}
      >
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
        <span className="max-w-32 truncate sm:max-w-48">{active.label}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="scrollbar-thin max-h-[60vh] w-72 overflow-y-auto">
        {PROVIDERS.map((provider, index) => {
          const list = models.filter((m) => m.provider === provider.id)
          if (list.length === 0) return null
          const ready = availability[provider.id]
          return (
            <div key={provider.id}>
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex items-center justify-between">
                  {provider.label}
                  {!ready && (
                    <span className="flex items-center gap-1 text-[11px] text-primary">
                      <KeyRound className="size-3" aria-hidden />
                      needs key
                    </span>
                  )}
                </DropdownMenuLabel>
                {list.map((model) => (
                  <DropdownMenuItem
                    key={model.key}
                    onClick={() => (ready ? onChange(model.key) : onOpenSettings())}
                    className="flex items-center gap-2 py-1.5"
                  >
                    <span className="flex size-4 items-center justify-center">
                      {model.key === active.key && <Check className="size-4 text-primary" />}
                    </span>
                    <span className={ready ? 'flex-1 truncate' : 'flex-1 truncate text-muted-foreground'}>
                      {model.label}
                    </span>
                    {model.capabilities.vision && <Eye className="size-3.5 text-muted-foreground" aria-label="Reads images" />}
                    {model.capabilities.reasoning && <Brain className="size-3.5 text-muted-foreground" aria-label="Supports thinking" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </div>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
