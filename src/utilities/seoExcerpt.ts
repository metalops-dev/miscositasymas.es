export function seoExcerpt(value: unknown, maxLength = 160): string | undefined {
  const parts: string[] = []
  function visit(node: unknown) {
    if (!node || typeof node !== 'object') return
    const entry = node as { type?: unknown; text?: unknown; children?: unknown; root?: unknown }
    if (entry.type === 'text' && typeof entry.text === 'string') parts.push(entry.text)
    if (Array.isArray(entry.children)) entry.children.forEach(visit)
    if (entry.root) visit(entry.root)
  }
  visit(value)
  const text = parts.join(' ').replace(/\s+/g, ' ').trim()
  if (!text) return undefined
  if (text.length <= maxLength) return text
  const prefix = text.slice(0, maxLength - 1)
  const boundary = prefix.lastIndexOf(' ')
  return (boundary > maxLength / 2 ? prefix.slice(0, boundary) : prefix).trimEnd() + '…'
}
