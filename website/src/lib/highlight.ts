import type { Tree } from '@lezer/common'
import { highlightTree, tagHighlighter, tags as t } from '@lezer/highlight'
import * as stylex from '@stylexjs/stylex'

import { syntaxStyles as s } from './syntax.styles.ts'

const cls = (style: stylex.StyleXStyles): string => stylex.props(style).className ?? ''

const highlighter = tagHighlighter([
  { tag: t.comment, class: cls(s.comment) },
  { tag: [t.keyword, t.self, t.null], class: cls(s.keyword) },
  { tag: [t.string, t.docString, t.character, t.attributeValue], class: cls(s.string) },
  { tag: [t.regexp, t.escape, t.special(t.string)], class: cls(s.escape) },
  { tag: [t.number, t.unit], class: cls(s.number) },
  { tag: [t.bool, t.atom, t.literal, t.color, t.constant(t.variableName)], class: cls(s.atom) },
  { tag: [t.propertyName, t.attributeName], class: cls(s.property) },
  {
    tag: [
      t.function(t.variableName),
      t.function(t.propertyName),
      t.function(t.definition(t.variableName)),
      t.macroName,
    ],
    class: cls(s.func),
  },
  { tag: [t.typeName, t.className, t.namespace], class: cls(s.type) },
  { tag: [t.tagName, t.labelName], class: cls(s.tag) },
  {
    tag: [
      t.meta,
      t.annotation,
      t.modifier,
      t.documentMeta,
      t.processingInstruction,
      t.special(t.variableName),
    ],
    class: cls(s.meta),
  },
  { tag: [t.link, t.url], class: cls(s.link) },
  { tag: t.operator, class: cls(s.operator) },
  { tag: [t.punctuation, t.contentSeparator, t.quote], class: cls(s.punctuation) },
  { tag: t.heading, class: cls(s.heading) },
  { tag: t.strong, class: cls(s.strong) },
  { tag: t.emphasis, class: cls(s.emphasis) },
  { tag: t.strikethrough, class: cls(s.strikethrough) },
  { tag: t.monospace, class: cls(s.string) },
  { tag: t.invalid, class: cls(s.invalid) },
])

const ERROR_CLASS = cls(s.error)
const ERROR_MARK = `<span class="${cls(s.errorMark)}"></span>`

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

export function renderHighlight(
  text: string,
  tree: Tree,
  errors: ErrorRange[] = [],
  end: number = text.length,
): string {
  const spans: { from: number; to: number; className: string }[] = []
  highlightTree(tree, highlighter, (from, to, className) => {
    spans.push({ from, to, className })
  })

  const cuts = new Set([0, end])
  for (const span of spans) {
    cuts.add(span.from)
    cuts.add(span.to)
  }
  const marks = new Set<number>()
  const errorDelta = new Map<number, number>()
  for (const error of errors) {
    if (error.from === error.to) {
      marks.add(error.from)
      cuts.add(error.from)
    } else {
      cuts.add(error.from)
      cuts.add(error.to)
      errorDelta.set(error.from, (errorDelta.get(error.from) ?? 0) + 1)
      errorDelta.set(error.to, (errorDelta.get(error.to) ?? 0) - 1)
    }
  }
  const points = [...cuts].filter((pos) => pos <= end).sort((a, b) => a - b)

  let html = ''
  let spanIndex = 0
  let errorDepth = 0
  for (let i = 0; i < points.length; i++) {
    const from = points[i]
    errorDepth += errorDelta.get(from) ?? 0
    if (marks.has(from)) {
      html += ERROR_MARK
    }
    const to = points[i + 1]
    if (to === undefined) {
      break
    }
    while (spanIndex < spans.length && spans[spanIndex].to <= from) {
      spanIndex++
    }
    const span = spans[spanIndex]
    const classes: string[] = []
    if (span && span.from <= from) {
      classes.push(span.className)
    }
    if (errorDepth > 0) {
      classes.push(ERROR_CLASS)
    }
    const content = escapeHTML(text.slice(from, to))
    html += classes.length > 0 ? `<span class="${classes.join(' ')}">${content}</span>` : content
  }
  return html
}

export function renderEditor(text: string, tree: Tree, errors: ErrorRange[]): string {
  return renderHighlight(text, tree, errors) + (text.endsWith('\n') ? ' ' : '')
}

export function renderLineNumbers(count: number): string {
  return Array.from({ length: count }, (_, index) => index + 1).join('\n')
}

export function describeErrors(count: number): string {
  return count === 0 ? 'No errors' : `${count} error${count === 1 ? '' : 's'}`
}
