import type { SyntaxNode, Tree } from '@lezer/common'
import * as stylex from '@stylexjs/stylex'

import { escapeHTML } from './highlight.ts'
import { treeStyles as s } from './tree.styles.ts'

export interface TreeRow {
  name: string
  from: number
  to: number
  depth: number
  isError: boolean
  isLeaf: boolean
}

const VISIBLE_NAME = /^[\p{L}⚠]/u
const MAX_ROWS = 3000
const MAX_TEXT = 28

const cls = (...styles: stylex.StyleXStyles[]): string => stylex.props(...styles).className ?? ''

export const ROW_CLASS: string = cls(s.row)
export const ACTIVE_ROW_CLASS: string = cls(s.row, s.active)

function isVisible(name: string): boolean {
  return VISIBLE_NAME.test(name)
}

export function flattenTree(tree: Tree): TreeRow[] {
  const rows: TreeRow[] = []
  const open: (TreeRow | null)[] = []
  tree.iterate({
    enter(node) {
      const name = node.type.name
      if (!isVisible(name)) {
        return
      }
      const parent = open[open.length - 1]
      if (parent) {
        parent.isLeaf = false
      }
      let row: TreeRow | null = null
      if (rows.length < MAX_ROWS) {
        row = {
          name,
          from: node.from,
          to: node.to,
          depth: open.length,
          isError: node.type.isError,
          isLeaf: true,
        }
        rows.push(row)
      }
      open.push(row)
    },
    leave(node) {
      if (isVisible(node.type.name)) {
        open.pop()
      }
    },
  })
  return rows
}

export function findPath(tree: Tree, pos: number): SyntaxNode[] {
  const path: SyntaxNode[] = []
  for (let node: SyntaxNode | null = tree.resolveInner(pos, 1); node; node = node.parent) {
    if (isVisible(node.type.name)) {
      path.unshift(node)
    }
  }
  return path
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
  const { className = '', style = {} } = stylex.props(s.indent(depth))
  const css = Object.entries(style)
    .map(([key, value]) => `${key}:${String(value)}`)
    .join(';')
  return `<span class="${className}" style="${escapeHTML(css)}"></span>`
}

export function renderTreeRows(rows: TreeRow[], text: string, interactive: boolean): string {
  const tag = interactive ? 'button' : 'span'
  let html = ''
  for (const [index, row] of rows.entries()) {
    const attrs = interactive ? ` type="button" data-index="${index}"` : ''
    const name = `<span class="${cls(s.name, row.isError && s.errorName)}">${escapeHTML(row.name)}</span>`
    const value = snippet(text, row)
    const quoted = value ? `<span class="${cls(s.text)}">${escapeHTML(value)}</span>` : ''
    const range = `<span class="${cls(s.range)}">${row.from}–${row.to}</span>`
    html += `<li><${tag} class="${ROW_CLASS}"${attrs}>${renderIndent(row.depth)}${name}${quoted}${range}</${tag}></li>`
  }
  return html
}

export const TREE_LIST_CLASS: string = cls(s.list)
