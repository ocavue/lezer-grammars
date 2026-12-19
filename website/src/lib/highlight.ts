import type { SyntaxNodeRef, Tree } from '@lezer/common'
import { getStyleTags, highlightTree, tagHighlighter, type Highlighter } from '@lezer/highlight'
import type { LezerThemeRule } from 'lezer-themes'

function toCSS(rule: LezerThemeRule): string {
  let css = ''
  if (rule.color) {
    css += `color:${rule.color};`
  }
  if (rule.fontStyle) {
    css += `font-style:${rule.fontStyle};`
  }
  if (rule.fontWeight) {
    css += `font-weight:${rule.fontWeight};`
  }
  if (rule.textDecoration) {
    css += `text-decoration:${rule.textDecoration};`
  }
  return css
}

const highlighters = new WeakMap<readonly LezerThemeRule[], Highlighter>()

function getHighlighter(rules: readonly LezerThemeRule[]): Highlighter {
  let highlighter = highlighters.get(rules)
  if (!highlighter) {
    highlighter = tagHighlighter(rules.map((rule) => ({ tag: rule.tag, class: toCSS(rule) })))
    highlighters.set(rules, highlighter)
  }
  return highlighter
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }

export function escapeHTML(text: string): string {
  return text.replaceAll(/[&<>"]/g, (char) => ESCAPES[char])
}

export function renderHighlight(
  text: string,
  tree: Tree,
  rules: readonly LezerThemeRule[],
  start = 0,
  end = text.length,
): string {
  let html = ''
  let position = start
  highlightTree(
    tree,
    getHighlighter(rules),
    (from, to, css) => {
      html += escapeHTML(text.slice(position, from))
      html += `<span style="${css}">${escapeHTML(text.slice(from, to))}</span>`
      position = to
    },
    start,
    end,
  )
  return html + escapeHTML(text.slice(position, end))
}

export interface TagStyle {
  name: string
  css: string
}

export function collectTagStyles(
  node: SyntaxNodeRef,
  rules: readonly LezerThemeRule[],
): TagStyle[] {
  const highlighter = getHighlighter(rules)
  const tags = getStyleTags(node)?.tags ?? []
  return tags.map((tag) => ({ name: String(tag), css: highlighter.style([tag]) ?? '' }))
}

export interface TextRange {
  from: number
  to: number
}

export function collectErrors(tree: Tree): TextRange[] {
  const errors: TextRange[] = []
  tree.iterate({
    enter(node) {
      if (node.type.isError) {
        errors.push({ from: node.from, to: node.to })
      }
    },
  })
  return errors
}

export function widenError(text: string, error: TextRange): TextRange | undefined {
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
