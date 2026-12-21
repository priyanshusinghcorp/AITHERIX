import type { ModelCapabilities } from './models'
import type { AitherixMessage } from './types'

const TEXT_TYPES = /^(text\/|application\/(json|xml|javascript|typescript|x-sh|x-yaml|yaml|toml|sql|csv))/

export function isTextLike(mediaType: string) {
  return TEXT_TYPES.test(mediaType)
}

function decodeDataUrl(url: string) {
  const comma = url.indexOf(',')
  if (!url.startsWith('data:') || comma === -1) return ''
  const meta = url.slice(5, comma)
  const payload = url.slice(comma + 1)
  if (meta.endsWith(';base64')) {
    return Buffer.from(payload, 'base64').toString('utf8')
  }
  return decodeURIComponent(payload)
}

/**
 * Normalizes a conversation so any model can continue it:
 * - text/code attachments are inlined as text (every model understands them)
 * - attachments a model cannot read are replaced with a short note
 * - reasoning traces from other models are dropped (they are provider-specific)
 * - tool calls become plain text when the target model has no tool support
 */
export function prepareHistory(messages: AitherixMessage[], caps: ModelCapabilities): AitherixMessage[] {
  return messages.map((message) => {
    const parts: AitherixMessage['parts'] = []

    for (const part of message.parts) {
      if (part.type === 'reasoning') continue

      if (part.type === 'file') {
        const name = part.filename ?? 'attachment'
        if (isTextLike(part.mediaType)) {
          parts.push({
            type: 'text',
            text: `Attached file "${name}":\n\`\`\`\n${decodeDataUrl(part.url)}\n\`\`\``,
          })
          continue
        }
        const isImage = part.mediaType.startsWith('image/')
        const isPdf = part.mediaType === 'application/pdf'
        const supported = (isImage && caps.vision) || (isPdf && caps.pdf)
        if (!supported || !part.url.startsWith('data:')) {
          parts.push({
            type: 'text',
            text: `[Attachment "${name}" (${part.mediaType}) omitted: not readable by the current model]`,
          })
          continue
        }
        parts.push(part)
        continue
      }

      if (part.type === 'tool-create_file' && !caps.tools) {
        const input = part.input
        if (input?.filename) {
          parts.push({
            type: 'text',
            text: `Created file "${input.filename}":\n\`\`\`${input.language ?? ''}\n${input.content ?? ''}\n\`\`\``,
          })
        }
        continue
      }

      if (part.type === 'tool-create_file' && part.state !== 'output-available') continue

      parts.push(part)
    }

    return { ...message, parts }
  })
}
