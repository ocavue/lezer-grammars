import type { Parser } from '@lezer/common'
import { highlightTree } from '@lezer/highlight'

import { styleKeyHighlighter, syntaxClassMap, type SyntaxStyleKey } from './syntax-highlight.ts'

interface HighlightToken {
  text: string
  styleKeys: readonly SyntaxStyleKey[]
}

export type HighlightedLine = HighlightToken[]

function isSyntaxStyleKey(value: string): value is SyntaxStyleKey {
  return Object.hasOwn(syntaxClassMap, value)
}

function parseStyleKeys(classes: string): SyntaxStyleKey[] {
  if (!classes) return []
  const keys: SyntaxStyleKey[] = []
  for (const part of classes.split(' ')) {
    if (isSyntaxStyleKey(part)) {
      keys.push(part)
    }
  }
  return keys
}

export function highlightCodeToLines(
  parser: Parser,
  code: string,
  maxLines?: number,
): HighlightedLine[] {
  const source = maxLines != null ? code.split('\n').slice(0, maxLines).join('\n') : code

  const tree = parser.parse(source)
  const lines: HighlightedLine[] = [[]]
  let pos = 0

  function pushText(slice: string, styleKeys: readonly SyntaxStyleKey[]): void {
    const parts = slice.split('\n')
    for (let index = 0; index < parts.length; index += 1) {
      if (index > 0) {
        lines.push([])
      }
      const segment = parts[index]
      if (segment) {
        lines[lines.length - 1].push({ text: segment, styleKeys })
      }
    }
  }

  highlightTree(tree, styleKeyHighlighter, (from, to, classes) => {
    if (from > pos) {
      pushText(source.slice(pos, from), [])
    }
    pushText(source.slice(from, to), parseStyleKeys(classes))
    pos = to
  })

  if (pos < source.length) {
    pushText(source.slice(pos), [])
  }

  return lines
}

function isBannerDividerLine(line: string): boolean {
  const trimmed = line.trim()
  if (!trimmed) return true
  return /^[;#/*=\-~_+.\s]+$/.test(trimmed)
}

export function extractPreviewSnippet(content: string, maxLines = 4): string {
  const lines = content.split('\n')
  const startIndex = lines.findIndex((line) => !isBannerDividerLine(line))
  const effectiveStart = startIndex === -1 ? 0 : startIndex

  const selected: string[] = []
  for (let index = effectiveStart; index < lines.length && selected.length < maxLines; index += 1) {
    const line = lines[index]
    if (selected.length > 0 && isBannerDividerLine(line) && line.trim().length > 0) {
      continue
    }
    selected.push(line)
  }

  while (selected.length > 1 && selected[selected.length - 1].trim() === '') {
    selected.pop()
  }

  if (selected.length > 1 && /^[\s{[(]+$/.test(selected[selected.length - 1])) {
    selected.pop()
  }

  return selected.join('\n')
}
