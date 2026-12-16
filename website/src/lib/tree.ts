import type { SyntaxNode, Tree } from '@lezer/common'
import * as stylex from '@stylexjs/stylex'

import { focus, getClassName } from '../styles/shared.ts'
import type { TokenName } from '../styles/syntax.styles.ts'
import { treeStyles as styles } from '../styles/tree.styles.ts'

import { escapeHTML, getTokenNames, TOKEN_CLASSES } from './highlight.ts'

export interface TreeRow {
  name: string
  from: number
  to: number
  depth: number
  isError: boolean
  isLeaf: boolean
  tokens: TokenName[]
}

const VISIBLE_NAME = /^[\p{L}⚠]/u
const MAX_ROWS = 3000
const MAX_TEXT = 28

const ROW_CLASS = getClassName(styles.row, focus.inset)
const BADGE_CLASS = getClassName(styles.badge)
const MAIN_CLASS = getClassName(styles.main)
const PATH_ITEM_CLASS = getClassName(styles.pathItem)
const PATH_SEPARATOR = `<span aria-hidden="true" class="${getClassName(styles.pathSeparator)}">›</span>`
const PATH_BUTTON_CLASS = getClassName(styles.pathButton, focus.inset)

function isVisible(name: string): boolean {
  return VISIBLE_NAME.test(name)
}

export function flattenTree(tree: Tree): TreeRow[] {
  const rows: TreeRow[] = []
  let depth = 0
  tree.iterate({
    enter(node) {
      if (rows.length > MAX_ROWS) {
        return false
      }
      if (!isVisible(node.type.name)) {
        return
      }
      const previous = rows.at(-1)
      if (previous && previous.depth < depth) {
        previous.isLeaf = false
      }
      rows.push({
        name: node.type.name,
        from: node.from,
        to: node.to,
        depth: depth++,
        isError: node.type.isError,
        isLeaf: true,
        tokens: getTokenNames(node),
      })
    },
    leave(node) {
      if (isVisible(node.type.name)) {
        depth--
      }
    },
  })
  return rows
}

export function renderPath(tree: Tree, pos: number): string {
  const path: SyntaxNode[] = []
  for (let node: SyntaxNode | null = tree.resolve(pos, 1); node; node = node.parent) {
    if (isVisible(node.type.name)) {
      path.unshift(node)
    }
  }
  return path
    .map((node, index) => {
      return `<li class="${PATH_ITEM_CLASS}">${index > 0 ? PATH_SEPARATOR : ''}<button type="button" class="${PATH_BUTTON_CLASS}" data-from="${node.from}" data-to="${node.to}">${escapeHTML(node.type.name)}</button></li>`
    })
    .join('')
}

function snippet(text: string, row: TreeRow): string {
  if (!row.isLeaf || row.from === row.to) {
    return ''
  }
  const slice = text.slice(row.from, row.to)
  const short = slice.length > MAX_TEXT ? `${slice.slice(0, MAX_TEXT)}…` : slice
  return short.replaceAll('\n', '↵').replaceAll('\t', '→')
}

function renderIndent(depth: number): string {
  if (depth === 0) {
    return ''
  }
  const { className = '', style = {} } = stylex.props(styles.indent(depth))
  const css = Object.entries(style)
    .map(([key, value]) => `${key}:${String(value)}`)
    .join(';')
  return `<span class="${className}" style="${escapeHTML(css)}"></span>`
}

export function findCurrentRow(rows: TreeRow[], pos: number): number {
  return rows.findLastIndex((row) => row.from <= pos && row.to >= pos)
}

export function renderTreeRows(rows: TreeRow[], text: string, current: number): string {
  const stop = Math.max(current, 0)
  let html = ''
  for (const [index, row] of rows.slice(0, MAX_ROWS).entries()) {
    const tabIndex = index === stop ? '0' : '-1'
    const state = index === current ? ' aria-current="true"' : ''
    const name = `<span class="${getClassName(styles.name, row.isError && styles.errorName)}">${escapeHTML(row.name)}</span>`
    const value = snippet(text, row)
    const quoted = value
      ? `<span class="${getClassName(styles.text)}">${escapeHTML(value)}</span>`
      : ''
    const badges = row.tokens
      .map((token) => `<span class="${BADGE_CLASS} ${TOKEN_CLASSES[token]}">${token}</span>`)
      .join('')
    const range = `<span class="${getClassName(styles.range)}">${row.from}–${row.to}</span>`
    html += `<li><button type="button" class="${ROW_CLASS}" tabindex="${tabIndex}" data-index="${index}"${state}><span class="${MAIN_CLASS}">${renderIndent(row.depth)}${name}${badges}${quoted}</span>${range}</button></li>`
  }
  if (rows.length > MAX_ROWS) {
    html += `<li class="${getClassName(styles.truncated)}">First ${MAX_ROWS.toLocaleString('en-US')} nodes</li>`
  }
  return html
}
