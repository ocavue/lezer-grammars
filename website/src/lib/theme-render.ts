import type { Tree } from '@lezer/common'
import { highlightTree, tagHighlighter, type Highlighter } from '@lezer/highlight'
import type { LezerTheme, LezerThemeRule } from 'lezer-themes'

import { escapeHTML } from './highlight.ts'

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

const highlighters = new WeakMap<LezerTheme, Highlighter>()

function getHighlighter(theme: LezerTheme): Highlighter {
  let highlighter = highlighters.get(theme)
  if (!highlighter) {
    highlighter = tagHighlighter(theme.rules.map((rule) => ({ tag: rule.tag, class: toCSS(rule) })))
    highlighters.set(theme, highlighter)
  }
  return highlighter
}

export function renderThemed(text: string, tree: Tree, theme: LezerTheme): string {
  const highlighter = getHighlighter(theme)
  let html = ''
  let position = 0
  highlightTree(tree, highlighter, (from, to, css) => {
    html += escapeHTML(text.slice(position, from))
    html += `<span style="${css}">${escapeHTML(text.slice(from, to))}</span>`
    position = to
  })
  return html + escapeHTML(text.slice(position))
}
