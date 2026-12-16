import type { Tree } from '@lezer/common'
import { highlightTree, tagHighlighter, tags } from '@lezer/highlight'

import { getClassName } from '../styles/shared.ts'

import { syntaxStyles as styles } from './syntax.styles.ts'

const highlighter = tagHighlighter([
  { tag: tags.comment, class: getClassName(styles.comment) },
  { tag: [tags.keyword, tags.self, tags.null], class: getClassName(styles.keyword) },
  {
    tag: [tags.string, tags.docString, tags.character, tags.attributeValue],
    class: getClassName(styles.string),
  },
  {
    tag: [tags.regexp, tags.escape, tags.special(tags.string)],
    class: getClassName(styles.escape),
  },
  { tag: [tags.number, tags.unit], class: getClassName(styles.number) },
  {
    tag: [tags.bool, tags.atom, tags.literal, tags.color, tags.constant(tags.variableName)],
    class: getClassName(styles.atom),
  },
  { tag: [tags.propertyName, tags.attributeName], class: getClassName(styles.property) },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.function(tags.definition(tags.variableName)),
      tags.macroName,
    ],
    class: getClassName(styles.func),
  },
  { tag: [tags.typeName, tags.className, tags.namespace], class: getClassName(styles.type) },
  { tag: [tags.tagName, tags.labelName], class: getClassName(styles.tag) },
  {
    tag: [
      tags.meta,
      tags.annotation,
      tags.modifier,
      tags.documentMeta,
      tags.processingInstruction,
      tags.special(tags.variableName),
    ],
    class: getClassName(styles.meta),
  },
  { tag: [tags.link, tags.url], class: getClassName(styles.link) },
  { tag: tags.operator, class: getClassName(styles.operator) },
  {
    tag: [tags.punctuation, tags.contentSeparator, tags.quote],
    class: getClassName(styles.punctuation),
  },
  { tag: tags.heading, class: getClassName(styles.heading) },
  { tag: tags.strong, class: getClassName(styles.strong) },
  { tag: tags.emphasis, class: getClassName(styles.emphasis) },
  { tag: tags.strikethrough, class: getClassName(styles.strikethrough) },
  { tag: tags.monospace, class: getClassName(styles.string) },
  { tag: tags.invalid, class: getClassName(styles.invalid) },
])

const ERROR_CLASS = getClassName(styles.error)
const ERROR_MARK = `<span class="${getClassName(styles.errorMark)}"></span>`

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

export function renderHighlight(text: string, tree: Tree, errors: ErrorRange[] = []): string {
  const end = text.length
  const spans: { from: number; to: number; className: string }[] = []
  highlightTree(
    tree,
    highlighter,
    (from, to, className) => {
      spans.push({ from, to, className })
    },
    0,
    end,
  )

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
