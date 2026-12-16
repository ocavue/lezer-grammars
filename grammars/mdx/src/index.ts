import { parser as markdownParser } from '@lezer-grammars/markdown'
import type { Input, SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { tags } from '@lezer/highlight'
import { parser as jsParser } from '@lezer/javascript'
import { GFM } from '@lezer/markdown'
import type {
  BlockContext,
  Element,
  InlineContext,
  Line,
  MarkdownConfig,
  MarkdownParser,
} from '@lezer/markdown'

import { lineDepth, parseFencedCode } from './fenced.ts'
import type { FlowState, Piece } from './scan.ts'
import {
  DONE,
  INCOMPLETE,
  INVALID,
  isOnlyComments,
  piece,
  scanExpression,
  scanFlow,
  scanTag,
  scanText,
  trackCode,
  trackFlow,
} from './scan.ts'
import { BLANK, BRACE_OPEN, ESM_START, LESS_THAN, NEWLINE_TEXT } from './unicode.ts'

const jsxParser = jsParser.configure({ dialect: 'jsx' })
const expressionParser = jsParser.configure({ dialect: 'jsx', top: 'SingleExpression' })

type Segment = [textOffset: number, docOffset: number]

function mapPosition(segments: readonly Segment[], pos: number): number {
  let low = 0
  let high = segments.length - 1
  while (low < high) {
    const middle = (low + high + 1) >> 1
    if (segments[middle][0] <= pos) low = middle
    else high = middle - 1
  }
  return segments[low][1] + pos - segments[low][0]
}

function mapPiece(segments: readonly Segment[], item: Piece): Piece {
  const children = item.children.map((child) => mapPiece(segments, child))
  return piece(
    item.type,
    mapPosition(segments, item.from),
    mapPosition(segments, item.to),
    children,
  )
}

function insertMarker(pieces: Piece[], marker: Element): void {
  const inner = pieces.find((item) => item.from <= marker.from && marker.to <= item.to)
  if (inner) return insertMarker(inner.children, marker)
  const index = pieces.findIndex((item) => item.from >= marker.to)
  const markerPiece = { ...piece('', marker.from, marker.to), element: marker }
  pieces.splice(index < 0 ? pieces.length : index, 0, markerPiece)
}

function toElement(cx: BlockContext | InlineContext, item: Piece, offset: number): Element {
  if (item.element) return item.element
  const children = item.children.map((child) => toElement(cx, child, offset))
  return cx.elt(item.type, item.from + offset, item.to + offset, children)
}

function startsFlow(line: Line): boolean {
  return line.next === LESS_THAN || line.next === BRACE_OPEN
}

function parseEsm(cx: BlockContext, line: Line): boolean {
  if (cx.depth !== 1 || line.pos !== 0 || !ESM_START.test(line.text)) return false
  const start = cx.lineStart
  const stack: number[] = []
  let end = start + line.text.length
  trackCode(line.text, stack)
  while (cx.nextLine()) {
    const blank = BLANK.test(line.text)
    if (blank && stack.length === 0) break
    trackCode(line.text, stack)
    if (!blank) end = cx.lineStart + line.text.length
  }
  cx.addElement(cx.elt('ESMBlock', start, end))
  return true
}

function parseFlow(cx: BlockContext, line: Line): boolean {
  if (!startsFlow(line)) return false
  const first = line.text.slice(line.pos)
  let pieces: Piece[] = []
  let end = scanFlow(first, pieces)
  if (end === INVALID) return false
  const start = cx.lineStart + line.pos
  const segments: Segment[] = [[0, start]]
  const markers: Element[] = []
  let text = first
  if (end === INCOMPLETE) {
    const state: FlowState = { stack: [], tag: false, quote: 0 }
    trackFlow(first, state)
    let result = INCOMPLETE
    while (result === INCOMPLETE && cx.nextLine() && lineDepth(line) >= cx.depth) {
      const part = line.text.slice(line.pos)
      result = trackFlow(part, state)
      if (result === INVALID) {
        cx.addElement(cx.elt('Paragraph', start, cx.prevLineEnd()))
        return true
      }
      segments.push([text.length + 1, cx.lineStart + line.pos])
      markers.push(...line.markers)
      text += NEWLINE_TEXT + part
    }
    if (result === DONE) cx.nextLine()
    pieces = []
    end = scanFlow(text, pieces)
  } else cx.nextLine()
  if (end < 0) {
    end = text.trimEnd().length
    scanText(text, pieces)
  }
  const mapped = pieces.map((item) => mapPiece(segments, item))
  for (const marker of markers) insertMarker(mapped, marker)
  let type = 'Paragraph'
  if (mapped.some((item) => item.type.startsWith('JSX'))) type = 'JSXBlock'
  else if (mapped.some((item) => item.type === 'Expression')) type = 'ExpressionBlock'
  const children = mapped.map((item) => toElement(cx, item, 0))
  cx.addElement(cx.elt(type, start, mapPosition(segments, end), children))
  return true
}

const incompleteFrom = new WeakMap<InlineContext, number>()

function parseInline(
  cx: InlineContext,
  pos: number,
  scan: (text: string, pos: number, pieces: Piece[]) => number,
): number {
  if (pos > (incompleteFrom.get(cx) ?? Infinity)) return -1
  const pieces: Piece[] = []
  const end = scan(cx.text, pos - cx.offset, pieces)
  if (end === INCOMPLETE && !incompleteFrom.has(cx)) incompleteFrom.set(cx, pos)
  if (end < 0) return -1
  return cx.addElement(toElement(cx, pieces[0], cx.offset))
}

function nestExpression(node: SyntaxNodeRef, input: Input) {
  const ranges: { from: number; to: number }[] = []
  let from = node.from
  for (let child = node.node.firstChild; child; child = child.nextSibling) {
    ranges.push({ from, to: child.from })
    from = child.to
  }
  ranges.push({ from, to: node.to })
  const text = ranges.map((range) => input.read(range.from, range.to)).join('')
  const parser = isOnlyComments(text) ? jsxParser : expressionParser
  return ranges.length > 1 ? { parser, overlay: ranges } : { parser }
}

/**
 * @internal
 */
export const mdx: MarkdownConfig = {
  defineNodes: [
    { name: 'ESMBlock', block: true },
    { name: 'JSXBlock', block: true },
    { name: 'ExpressionBlock', block: true },
    'JSXOpenTag',
    'JSXCloseTag',
    'JSXSelfClosingTag',
    'JSXAttribute',
    'Expression',
    'ExpressionContent',
    { name: 'JSXStartTag', style: tags.angleBracket },
    { name: 'JSXStartCloseTag', style: tags.angleBracket },
    { name: 'JSXEndTag', style: tags.angleBracket },
    { name: 'JSXSelfCloseEndTag', style: tags.angleBracket },
    { name: 'JSXTagName', style: tags.tagName },
    { name: 'JSXAttributeName', style: tags.attributeName },
    { name: 'JSXAttributeValue', style: tags.string },
    { name: 'JSXEquals', style: tags.definitionOperator },
    { name: 'ExpressionMark', style: tags.brace },
    { name: 'Spread', style: tags.punctuation },
  ],
  remove: ['IndentedCode', 'FencedCode', 'HTMLBlock', 'HTMLTag'],
  parseBlock: [
    { name: 'ESM', parse: parseEsm, before: 'Blockquote' },
    { name: 'FencedCode', parse: parseFencedCode, before: 'Blockquote' },
    {
      name: 'JSXFlow',
      parse: parseFlow,
      endLeaf: (_, line) => startsFlow(line) && scanFlow(line.text.slice(line.pos), []) !== INVALID,
    },
  ],
  parseInline: [
    {
      name: 'JSXTag',
      parse: (cx, next, pos) => (next === LESS_THAN ? parseInline(cx, pos, scanTag) : -1),
      before: 'Emphasis',
    },
    {
      name: 'Expression',
      parse: (cx, next, pos) => {
        return next === BRACE_OPEN
          ? parseInline(cx, pos, (text, start, pieces) => {
              return scanExpression(text, start, pieces, false)
            })
          : -1
      },
      before: 'Emphasis',
    },
  ],
  wrap: parseMixed((node, input) => {
    if (node.name === 'ESMBlock') return { parser: jsxParser }
    if (node.name === 'ExpressionContent') return nestExpression(node, input)
    return null
  }),
}

export const parser: MarkdownParser = /* @__PURE__ */ markdownParser.configure([GFM, mdx])
