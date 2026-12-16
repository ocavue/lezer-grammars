import type { Parser } from '@lezer/common'
import { highlightTree } from '@lezer/highlight'

import { styleKeyHighlighter, type SyntaxStyleKey } from './syntax-highlight.ts'

interface HighlightToken {
  text: string
  styleKey: SyntaxStyleKey | null
}

export type HighlightedLine = HighlightToken[]

export function highlightCodeToLines(
  parser: Parser,
  code: string,
  maxLines?: number,
): HighlightedLine[] {
  const source = maxLines != null ? code.split('\n').slice(0, maxLines).join('\n') : code

  const tree = parser.parse(source)
  const lines: HighlightedLine[] = [[]]
  let pos = 0

  function pushText(slice: string, styleKey: SyntaxStyleKey | null): void {
    const parts = slice.split('\n')
    for (let index = 0; index < parts.length; index += 1) {
      if (index > 0) {
        lines.push([])
      }
      const segment = parts[index]
      if (segment) {
        lines[lines.length - 1].push({ text: segment, styleKey })
      }
    }
  }

  highlightTree(tree, styleKeyHighlighter, (from, to, classes) => {
    if (from > pos) {
      pushText(source.slice(pos, from), null)
    }
    const primaryKey = (classes.split(' ')[0] ?? null) as SyntaxStyleKey | null
    pushText(source.slice(from, to), primaryKey)
    pos = to
  })

  if (pos < source.length) {
    pushText(source.slice(pos), null)
  }

  return lines
}

export function extractPreviewSnippet(content: string, maxLines = 5): string {
  const lines = content.split('\n')
  const startIndex = lines.findIndex((line) => line.trim().length > 0)
  const slice =
    startIndex === -1 ? lines.slice(0, maxLines) : lines.slice(startIndex, startIndex + maxLines)
  return slice.join('\n')
}
