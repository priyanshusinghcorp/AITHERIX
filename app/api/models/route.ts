import { z } from 'zod'

export const dynamic = 'force-dynamic'

// Asks Groq and OpenRouter which models they really offer right now, so the picker
// never lists an ID that gives a 404.

type LiveModel = {
  id: string
  label: string
  vision: boolean
  reasoning: boolean
  tools: boolean
}

const bodySchema = z
  .object({
    keys: z
      .object({
        groq: z.string().trim().max(500).optional(),
        openrouter: z.string().trim().max(500).optional(),
      })
      .optional(),
  })
  .optional()

type OpenRouterModel = {
  id: string
  name?: string
  pricing?: { prompt?: string; completion?: string }
  architecture?: { input_modalities?: string[]; output_modalities?: string[] }
  supported_parameters?: string[]
}

async function loadOpenRouterFree(): Promise<LiveModel[]> {
  // this list is public, no key needed
  const res = await fetch('https://openrouter.ai/api/v1/models', { next: { revalidate: 600 } })
  if (!res.ok) throw new Error(`OpenRouter returned ${res.status}`)
  const json = (await res.json()) as { data?: OpenRouterModel[] }

  return (json.data ?? [])
    .filter((m) => {
      const free = Number(m.pricing?.prompt) === 0 && Number(m.pricing?.completion) === 0
      const makesText = (m.architecture?.output_modalities ?? ['text']).includes('text')
      return free && makesText
    })
    .slice(0, 40)
    .map((m) => {
      const name = m.name?.trim() || m.id
      return {
        id: m.id,
        label: /free/i.test(name) ? name : `${name} (free)`,
        vision: Boolean(m.architecture?.input_modalities?.includes('image')),
        reasoning: Boolean(m.supported_parameters?.includes('reasoning')),
        tools: Boolean(m.supported_parameters?.includes('tools')),
      }
    })
}

async function loadGroq(apiKey: string): Promise<LiveModel[]> {
  const res = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { Authorization: `Bearer ${apiKey}` },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Groq returned ${res.status}`)
  const json = (await res.json()) as { data?: { id: string; active?: boolean }[] }

  return (json.data ?? [])
    // leave out speech, safety and "compound" system models, they aren't normal chat models
    .filter((m) => m.active !== false && !/whisper|tts|orpheus|guard|safeguard|compound/i.test(m.id))
    .map((m) => ({
      id: m.id,
      label: m.id.split('/').pop() ?? m.id,
      vision: /vision|scout|maverick/i.test(m.id),
      reasoning: /gpt-oss/i.test(m.id),
      tools: true,
    }))
}

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => undefined))
  const keys = parsed.success ? parsed.data?.keys : undefined

  const groqKey = keys?.groq || process.env.GROQ_API_KEY
  const result: { groq?: LiveModel[]; openrouter?: LiveModel[] } = {}

  // each provider is separate, one failing shouldn't break the other
  await Promise.all([
    loadOpenRouterFree()
      .then((list) => {
        result.openrouter = list
      })
      .catch(() => {}),
    groqKey
      ? loadGroq(groqKey)
          .then((list) => {
            result.groq = list
          })
          .catch(() => {})
      : Promise.resolve(),
  ])

  return Response.json(result)
}
