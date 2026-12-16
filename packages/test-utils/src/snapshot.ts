import type { NodeType, SyntaxNode, Tree } from '@lezer/common'
import { classHighlighter, highlightTree } from '@lezer/highlight'

import {
  CARRIAGE_RETURN,
  ERROR_NODE,
  HORIZONTAL,
  LABEL_SEPARATOR,
  PATH_SEPARATOR,
  TAB,
  TRAILING_SPACE,
  UP_AND_HORIZONTAL,
  UP_AND_RIGHT,
  VERTICAL,
  VERTICAL_AND_LEFT,
} from './unicode.ts'

interface Label {
  from: number
  to: number
  text: string
  path: string
}

interface LineLabel {
  start: number
  end: number
  text: string
  path: string
}

interface Span {
  from: number
  to: number
  highlight: string
}

function formatName(type: NodeType): string {
  if (type.isError) return ERROR_NODE
  if (/^[A-Z_]/i.test(type.name)) return type.name
  return JSON.stringify(type.name)
}

function formatPath(node: SyntaxNode | null): string {
  const names: string[] = []
  for (let current = node; current; current = current.parent) {
    names.unshift(formatName(current.type))
  }
  return names.join(` ${PATH_SEPARATOR} `)
}

function collectSpans(tree: Tree): Span[] {
  const spans: Span[] = []
  highlightTree(tree, classHighlighter, (from, to, classes) => {
    spans.push({ from, to, highlight: classes.replaceAll('tok-', '').replaceAll(' ', '.') })
  })
  return spans
}

function findSpan(spans: Span[], position: number): Span | undefined {
  return spans.find((span) => span.from <= position && position < span.to)
}

function formatLabel(name: string, highlight: string | undefined): string {
  return highlight ? `${name} ${LABEL_SEPARATOR} ${highlight}` : name
}

function collectLabels(tree: Tree): Label[] {
  const spans = collectSpans(tree)
  const labels: Label[] = []

  tree.iterate({
    enter: (ref) => {
      const node = ref.node
      if (node.firstChild || node.parent === null) return
      const highlight = node.from < node.to ? findSpan(spans, node.from)?.highlight : undefined
      labels.push({
        from: node.from,
        to: node.to,
        text: formatLabel(formatName(node.type), highlight),
        path: formatPath(node.parent),
      })
    },
  })

  for (const span of spans) {
    if (labels.some((label) => label.from <= span.from && span.from < label.to)) continue
    const owner = tree.resolveInner(span.from, 1)
    labels.push({
      from: span.from,
      to: span.to,
      text: formatLabel(formatName(owner.type), span.highlight),
      path: formatPath(owner.parent),
    })
  }

  return labels.sort((a, b) => a.from - b.from || a.to - b.to)
}

function showSource(line: string): string {
  const visible = line.replaceAll('\t', TAB).replaceAll('\r', CARRIAGE_RETURN)
  const content = visible.trimEnd()
  return content + TRAILING_SPACE.repeat(visible.length - content.length)
}

function drawLine(labels: LineLabel[]): string[] {
  const samePath = labels.every((label) => label.path === labels[0].path)
  const textWidth = Math.max(...labels.map((label) => label.text.length))
  const describe = (label: LineLabel) => {
    return samePath ? label.text : `${label.text.padEnd(textWidth)}   in ${label.path}`
  }

  const last = labels.at(-1)!
  const labelColumn = last.end + 3
  const rows: string[] = []

  const first: string[] = []
  for (const [index, label] of labels.entries()) {
    const isLast = index === labels.length - 1
    first[label.start] = isLast || label.start < label.end ? UP_AND_RIGHT : VERTICAL
    for (let column = label.start + 1; column < label.end; column++) first[column] = HORIZONTAL
    if (label.start < label.end) first[label.end] = isLast ? UP_AND_HORIZONTAL : VERTICAL_AND_LEFT
  }
  first[last.end + 1] = HORIZONTAL
  rows.push(Array.from(first, (char) => char ?? ' ').join('') + ' ' + describe(last))

  for (let index = labels.length - 2; index >= 0; index--) {
    const row: string[] = []
    for (let other = 0; other < index; other++) row[labels[other].end] = VERTICAL
    const label = labels[index]
    row[label.end] = UP_AND_RIGHT
    for (let column = label.end + 1; column < labelColumn - 1; column++) row[column] = HORIZONTAL
    rows.push(Array.from(row, (char) => char ?? ' ').join('') + ' ' + describe(label))
  }

  if (samePath) rows.push(' '.repeat(labelColumn) + `in ${last.path}`)
  return rows
}

export function renderSnapshot(tree: Tree, input: string): string {
  const lines = input.split('\n')
  if (lines.at(-1) === '') lines.pop()

  const lineStarts: number[] = []
  let offset = 0
  for (const line of lines) {
    lineStarts.push(offset)
    offset += line.length + 1
  }

  const labelsByLine: LineLabel[][] = lines.map(() => [])
  for (const label of collectLabels(tree)) {
    if (label.from === label.to) {
      const isOnLine = (lineStart: number, index: number) => {
        return lineStart <= label.from && label.from <= lineStart + lines[index].length
      }
      const found = lineStarts.findIndex(isOnLine)
      const index = found === -1 ? lines.length - 1 : found
      const column = Math.min(label.from - lineStarts[index], lines[index].length)
      labelsByLine[index].push({ start: column, end: column, text: label.text, path: label.path })
      continue
    }
    for (const [index, lineStart] of lineStarts.entries()) {
      const from = Math.max(label.from, lineStart)
      const to = Math.min(label.to, lineStart + lines[index].length)
      if (from >= to) continue
      labelsByLine[index].push({
        start: from - lineStart,
        end: to - 1 - lineStart,
        text: label.text,
        path: label.path,
      })
    }
  }

  const gutterWidth = String(lines.length).length
  const output: string[] = []
  for (const [index, line] of lines.entries()) {
    output.push(
      `${String(index + 1).padStart(gutterWidth)} ${VERTICAL} ${showSource(line)}`.trimEnd(),
    )
    const labels = labelsByLine[index]
    if (labels.length === 0) continue
    for (const row of drawLine(labels)) {
      output.push(`${' '.repeat(gutterWidth)} ${VERTICAL} ${row}`.trimEnd())
    }
  }
  return output.join('\n') + '\n'
}
