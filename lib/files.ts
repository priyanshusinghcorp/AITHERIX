import type { FileUIPart } from 'ai'

// Vercel rejects request bodies over ~4.5 MB and base64 adds about a third,
// so 3 MB of raw files is the safe ceiling
export const MAX_TOTAL_BYTES = 3 * 1024 * 1024

const CODE_EXTENSIONS = new Set([
  'txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'jsonl', 'xml', 'yaml', 'yml', 'toml', 'ini', 'env',
  'js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'py', 'rb', 'go', 'rs', 'java', 'kt', 'swift', 'c', 'h',
  'cpp', 'hpp', 'cc', 'cs', 'php', 'sh', 'bash', 'zsh', 'sql', 'html', 'htm', 'css', 'scss', 'vue',
  'svelte', 'dart', 'lua', 'r', 'log', 'graphql', 'prisma', 'dockerfile',
])

export function inferMediaType(file: File) {
  if (file.type && file.type !== 'application/octet-stream') return file.type
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (CODE_EXTENSIONS.has(ext) || file.name.toLowerCase() === 'dockerfile') return 'text/plain'
  return file.type || 'application/octet-stream'
}

export function isAcceptedFile(file: File) {
  const type = inferMediaType(file)
  return (
    type.startsWith('image/') ||
    type === 'application/pdf' ||
    type.startsWith('text/') ||
    /json|xml|javascript|typescript|yaml|csv|sql/.test(type)
  )
}

function readAsDataUrl(file: File, mediaType: string) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result)
      resolve(result.replace(/^data:[^;,]*/, `data:${mediaType}`))
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export async function filesToParts(files: File[]): Promise<FileUIPart[]> {
  return Promise.all(
    files.map(async (file) => {
      const mediaType = inferMediaType(file)
      return {
        type: 'file' as const,
        mediaType,
        filename: file.name,
        url: await readAsDataUrl(file, mediaType),
      }
    }),
  )
}

export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  // give the browser a moment to start the download before freeing the blob
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
