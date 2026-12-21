import type { UIMessage } from 'ai'

export type AitherixMetadata = {
  modelKey?: string
  modelLabel?: string
  totalTokens?: number
  createdAt?: number
}

export type CreateFileInput = {
  filename: string
  content: string
  language?: string
}

export type AitherixMessage = UIMessage<
  AitherixMetadata,
  never,
  {
    create_file: {
      input: CreateFileInput
      output: { created: string }
    }
  }
>
