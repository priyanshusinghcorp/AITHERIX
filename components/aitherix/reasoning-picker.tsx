'use client'

import { Brain, ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { REASONING_LEVELS, type ReasoningLevel } from '@/lib/models'

type ReasoningPickerProps = {
  value: ReasoningLevel
  onChange: (value: ReasoningLevel) => void
  supported: boolean
}

export function ReasoningPicker({ value, onChange, supported }: ReasoningPickerProps) {
  const current = REASONING_LEVELS.find((l) => l.value === value) ?? REASONING_LEVELS[0]
  const thinking = supported && value !== 'none'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={!supported}
        aria-label={supported ? `Thinking effort: ${current.label}` : 'This model does not support thinking'}
        className={cn(
          'flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40 data-popup-open:bg-accent',
          thinking && 'text-primary',
        )}
      >
        <Brain className="size-4" aria-hidden />
        <span className="hidden sm:inline">{supported ? (value === 'none' ? 'Think' : current.label) : 'Think'}</span>
        <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Thinking effort</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={value} onValueChange={(v) => onChange(v as ReasoningLevel)}>
            {REASONING_LEVELS.map((level) => (
              <DropdownMenuRadioItem key={level.value} value={level.value} className="flex items-center justify-between gap-3">
                <span>{level.label}</span>
                <span className="text-xs text-muted-foreground">{level.hint}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
