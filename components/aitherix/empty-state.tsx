const SUGGESTIONS = [
  'Build a responsive pricing page in React + Tailwind',
  'Explain this error and how to fix it',
  'Write a Python script that renames files by date',
  'Plan a 7-day study schedule for learning SQL',
]

const MODEL_STOPS = ['Claude', 'ChatGPT', 'Gemini', 'Kimi', 'DeepSeek', 'Llama']

export function EmptyState({ onPick, modelLabel }: { onPick: (text: string) => void; modelLabel: string }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center gap-10 px-4 py-12 md:px-6">
      <div className="flex flex-col gap-4">
        <ol aria-label="Models that can share one conversation" className="flex flex-wrap items-center gap-y-2 font-mono text-xs text-muted-foreground">
          {MODEL_STOPS.map((name, i) => (
            <li key={name} className="flex items-center">
              <span className={i === 0 ? 'text-primary' : undefined}>{name}</span>
              {i < MODEL_STOPS.length - 1 && <span aria-hidden className="mx-2 h-px w-5 bg-border" />}
            </li>
          ))}
        </ol>
        <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-5xl">
          One conversation. Every model.
        </h1>
        <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">
          {'Start with '}
          <span className="text-foreground">{modelLabel}</span>
          {". If it hits a rate limit, AITHERIX hands the full conversation to the next available model and it picks up exactly where you left off."}
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm leading-relaxed transition-colors hover:border-primary/40 hover:bg-accent"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
