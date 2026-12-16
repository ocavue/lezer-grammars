import type { SyntaxNodeRef, Tree } from '@lezer/common'
import { getStyleTags, highlightTree, tagHighlighter, tags } from '@lezer/highlight'

import { getClassName } from '../styles/shared.ts'

import { syntaxStyles as styles, type TokenName } from './syntax.styles.ts'

const highlighter = tagHighlighter([
  { tag: tags.comment, class: 'comment' },
  { tag: [tags.keyword, tags.self, tags.null], class: 'keyword' },
  {
    tag: [tags.string, tags.docString, tags.character, tags.attributeValue],
    class: 'string',
  },
  {
    tag: [tags.regexp, tags.escape, tags.special(tags.string)],
    class: 'escape',
  },
  { tag: [tags.number, tags.unit], class: 'number' },
  {
    tag: [tags.bool, tags.atom, tags.literal, tags.color, tags.constant(tags.variableName)],
    class: 'atom',
  },
  { tag: [tags.propertyName, tags.attributeName], class: 'property' },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.function(tags.definition(tags.variableName)),
      tags.macroName,
    ],
    class: 'func',
  },
  { tag: [tags.typeName, tags.className, tags.namespace], class: 'type' },
  { tag: [tags.tagName, tags.labelName], class: 'tag' },
  {
    tag: [
      tags.meta,
      tags.annotation,
      tags.modifier,
      tags.documentMeta,
      tags.processingInstruction,
      tags.special(tags.variableName),
    ],
    class: 'meta',
  },
  { tag: [tags.link, tags.url], class: 'link' },
  { tag: tags.operator, class: 'operator' },
  {
    tag: [tags.punctuation, tags.contentSeparator, tags.quote],
    class: 'punctuation',
  },
  { tag: tags.heading, class: 'heading' },
  { tag: tags.strikethrough, class: 'strikethrough' },
  { tag: tags.monospace, class: 'string' },
  { tag: tags.invalid, class: 'invalid' },
])

export function getTokenNames(node: SyntaxNodeRef): TokenName[] {
  const rule = getStyleTags(node)
  const names = rule ? highlighter.style(rule.tags) : null
  return names ? (names.split(' ') as TokenName[]) : []
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }

export function escapeHTML(text: string): string {
  return text.replaceAll(/[&<>"]/g, (char) => ESCAPES[char])
}

export interface ErrorRange {
  from: number
  to: number
}

export function collectErrors(tree: Tree): ErrorRange[] {
  const errors: ErrorRange[] = []
  tree.iterate({
    enter(node) {
      if (node.type.isError) {
        errors.push({ from: node.from, to: node.to })
      }
    },
  })
  return errors
}

export interface Token {
  from: number
  to: number
  name: TokenName
}

function widenError(text: string, error: ErrorRange): ErrorRange | undefined {
  if (error.from < error.to) {
    return error
  }
  if (error.from < text.length && text[error.from] !== '\n') {
    return { from: error.from, to: error.from + 1 }
  }
  if (error.from > 0 && text[error.from - 1] !== '\n') {
    return { from: error.from - 1, to: error.from }
  }
  return undefined
}

export function collectTokens(text: string, tree: Tree, errors: ErrorRange[] = []): Token[] {
  const tokens: Token[] = []
  highlightTree(
    tree,
    highlighter,
    (from, to, names) => {
      for (const name of names.split(' ') as TokenName[]) {
        tokens.push({ from, to, name })
      }
    },
    0,
    text.length,
  )
  for (const error of errors) {
    const range = widenError(text, error)
    if (range && range.to <= text.length) {
      tokens.push({ ...range, name: 'error' })
    }
  }
  return tokens
}

export const TOKEN_CLASSES = Object.fromEntries(
  Object.entries(styles).map(([name, style]) => [name, getClassName(style)]),
) as Record<TokenName, string>

export function renderHighlight(text: string, tree: Tree, errors: ErrorRange[] = []): string {
  const tokens = collectTokens(text, tree, errors)
  const cuts = new Set([0, text.length])
  const opened = new Map<number, Token[]>()
  for (const token of tokens) {
    cuts.add(token.from)
    cuts.add(token.to)
    opened.set(token.from, [...(opened.get(token.from) ?? []), token])
  }
  const points = [...cuts].sort((a, b) => a - b)

  let html = ''
  let active: Token[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i]
    const to = points[i + 1]
    active = [...active.filter((token) => token.to > from), ...(opened.get(from) ?? [])]
    const content = escapeHTML(text.slice(from, to))
    html +=
      active.length > 0
        ? `<span class="${active.map((token) => TOKEN_CLASSES[token.name]).join(' ')}">${content}</span>`
        : content
  }
  return html
}

export function renderLineNumbers(count: number): string {
  return Array.from({ length: count }, (_, index) => index + 1).join('\n')
}

export function describeErrors(count: number): string {
  return count === 0 ? 'No errors' : `${count} error${count === 1 ? '' : 's'}`
}
