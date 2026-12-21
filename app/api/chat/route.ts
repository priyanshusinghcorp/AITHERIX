import { createGoogle } from '@ai-sdk/google'
import { createGroq } from '@ai-sdk/groq'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import {
  convertToModelMessages,
  createGateway,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  tool,
  toUIMessageStream,
  type LanguageModel,
} from 'ai'
import { z } from 'zod'
import type { AitherixMessage } from '@/lib/types'
import { prepareHistory } from '@/lib/prepare-history'

export const maxDuration = 300

const BASE_INSTRUCTIONS = `You are a helpful, expert assistant inside "AITHERIX", a multi-model chat app.
The conversation may have been started by a different AI model; treat every earlier assistant turn as your own work and continue seamlessly from where it left off without re-introducing yourself or restarting tasks.
Use Markdown. Put code in fenced code blocks with a language tag.
When the user asks you to create, export or send a file (e.g. a script, config, CSV, README, full source file), call the create_file tool with the complete file contents so they can download it.`

const keySchema = z.string().trim().max(500).optional()

const bodySchema = z.object({
  messages: z.array(z.any()).max(500),
  provider: z.enum(['gateway', 'google', 'groq', 'openrouter']),
  modelId: z.string().trim().min(1).max(200),
  modelKey: z.string().max(300),
  modelLabel: z.string().max(200),
  reasoning: z.enum(['none', 'low', 'medium', 'high', 'max']),
  instructions: z.string().max(8000).optional(),
  capabilities: z.object({
    vision: z.boolean(),
    pdf: z.boolean(),
    reasoning: z.boolean(),
    tools: z.boolean(),
  }),
  keys: z
    .object({ gateway: keySchema, google: keySchema, groq: keySchema, openrouter: keySchema })
    .partial()
    .optional(),
})

type Body = z.infer<typeof bodySchema>

class MissingKeyError extends Error {}

function resolveModel({ provider, modelId, keys }: Body): LanguageModel {
  switch (provider) {
    case 'gateway': {
      const apiKey = keys?.gateway || undefined
      return apiKey ? createGateway({ apiKey })(modelId) : modelId
    }
    case 'google': {
      const apiKey = keys?.google || process.env.GOOGLE_GENERATIVE_AI_API_KEY
      if (!apiKey) throw new MissingKeyError('Google AI Studio')
      return createGoogle({ apiKey })(modelId)
    }
    case 'groq': {
      const apiKey = keys?.groq || process.env.GROQ_API_KEY
      if (!apiKey) throw new MissingKeyError('Groq')
      return createGroq({ apiKey })(modelId)
    }
    case 'openrouter': {
      const apiKey = keys?.openrouter || process.env.OPENROUTER_API_KEY
      if (!apiKey) throw new MissingKeyError('OpenRouter')
      return createOpenAICompatible({
        name: 'openrouter',
        baseURL: 'https://openrouter.ai/api/v1',
        apiKey,
      })(modelId)
    }
  }
}

const tools = {
  create_file: tool({
    description:
      'Create a file the user can download. Use for complete scripts, source files, documents, CSV/JSON data, configs, etc.',
    inputSchema: z.object({
      filename: z.string().describe('File name with extension, e.g. "app.py" or "report.md"'),
      content: z.string().describe('The full file contents'),
      language: z.string().optional().describe('Language for syntax highlighting'),
    }),
    execute: async ({ filename }) => ({ created: filename }),
  }),
}

function describeError(error: unknown) {
  if (error == null) return 'Unknown error'
  if (typeof error === 'string') return error
  if (error instanceof Error) {
    const status = (error as { statusCode?: number }).statusCode
    return status ? `[${status}] ${error.message}` : error.message
  }
  return JSON.stringify(error)
}

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return new Response('Invalid request body', { status: 400 })
  }
  const body = parsed.data

  let model: LanguageModel
  try {
    model = resolveModel(body)
  } catch (error) {
    if (error instanceof MissingKeyError) {
      return new Response(
        `[missing-key] No API key for ${error.message}. Add one in Settings → API keys, or set it as an environment variable.`,
        { status: 401 },
      )
    }
    throw error
  }

  const history = prepareHistory(body.messages as AitherixMessage[], body.capabilities)

  const instructions = body.instructions?.trim()
    ? `${BASE_INSTRUCTIONS}\n\nUser's custom instructions:\n${body.instructions.trim()}`
    : BASE_INSTRUCTIONS

  const result = streamText({
    model,
    instructions,
    messages: await convertToModelMessages(history),
    ...(body.capabilities.reasoning ? { reasoning: body.reasoning } : {}),
    ...(body.capabilities.tools ? { tools, stopWhen: isStepCount(4) } : {}),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: body.messages as AitherixMessage[],
      sendReasoning: true,
      sendSources: true,
      onError: describeError,
      messageMetadata: ({ part }) => {
        if (part.type === 'start') {
          return { modelKey: body.modelKey, modelLabel: body.modelLabel, createdAt: Date.now() }
        }
        if (part.type === 'finish') {
          return { totalTokens: part.totalUsage?.totalTokens }
        }
      },
    }),
  })
}
