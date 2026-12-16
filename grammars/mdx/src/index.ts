import { parser as markdownParser } from '@lezer-grammars/markdown'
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

import { parseFencedCode } from './fenced.ts'
import type { Piece } from './scan.ts'
import {
  INCOMPLETE,
  INVALID,
  isBalanced,
  isOnlyComments,
  scanExpression,
  scanFlow,
  scanText,
  scanTag,
} from './scan.ts'
import { BRACE_OPEN, LESS_THAN } from './unicode.ts'

const ESM_START = /^(?:import|export)(?=[\s{*])/
const BLANK = /^\s*$/

const jsxParser = jsParser.configure({ dialect: 'jsx' })
const expressionParser = jsParser.configure({ dialect: 'jsx', top: 'SingleExpression' })

function toElement(cx: BlockContext | InlineContext, piece: Piece, offset: number): Element {
  const children = piece.children.map((child) => toElement(cx, child, offset))
  return cx.elt(piece.type, piece.from + offset, piece.to + offset, children)
}

function startsFlow(line: Line): boolean {
  return line.next === LESS_THAN || line.next === BRACE_OPEN
}

function parseEsm(cx: BlockContext, line: Line): boolean {
  if (cx.depth !== 1 || line.pos !== 0 || !ESM_START.test(line.text)) return false
  const start = cx.lineStart
  let text = line.text
  let end = text.length
  while (cx.nextLine()) {
    if (BLANK.test(line.text) && isBalanced(text)) break
    text += '\n' + line.text
    if (!BLANK.test(line.text)) end = text.length
  }
  cx.addElement(cx.elt('ESMBlock', start, start + end))
  return true
}

function parseFlow(cx: BlockContext, line: Line): boolean {
  if (!startsFlow(line)) return false
  const start = cx.lineStart + line.pos
  let text = line.text.slice(line.pos)
  const pieces: Piece[] = []
  let end = scanFlow(text, pieces)
  if (end === INVALID) return false
  let next = true
  while (end === INCOMPLETE) {
    if (!cx.nextLine()) {
      next = false
      break
    }
    text += '\n' + line.text
    pieces.length = 0
    end = scanFlow(text, pieces)
  }
  if (end < 0) {
    end = text.trimEnd().length
    scanText(text, pieces)
  }
  if (next) cx.nextLine()
  const type = pieces.some((piece) => piece.type !== 'Expression') ? 'JSXBlock' : 'ExpressionBlock'
  const children = pieces.map((piece) => toElement(cx, piece, start))
  cx.addElement(cx.elt(type, start, start + end, children))
  return true
}

function parseInline(
  cx: InlineContext,
  pos: number,
  scan: (text: string, pieces: Piece[]) => number,
): number {
  const pieces: Piece[] = []
  if (scan(cx.slice(pos, cx.end), pieces) < 0) return -1
  return cx.addElement(toElement(cx, pieces[0], pos))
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
      parse: (cx, next, pos) => {
        return next === LESS_THAN
          ? parseInline(cx, pos, (text, pieces) => scanTag(text, 0, pieces))
          : -1
      },
      before: 'Emphasis',
    },
    {
      name: 'Expression',
      parse: (cx, next, pos) => {
        return next === BRACE_OPEN
          ? parseInline(cx, pos, (text, pieces) => scanExpression(text, 0, pieces, false))
          : -1
      },
      before: 'Emphasis',
    },
  ],
  wrap: parseMixed((node, input) => {
    if (node.name === 'ESMBlock') return { parser: jsxParser }
    if (node.name !== 'ExpressionContent') return null
    return { parser: isOnlyComments(input.read(node.from, node.to)) ? jsxParser : expressionParser }
  }),
}

export const parser: MarkdownParser = /* @__PURE__ */ markdownParser.configure([GFM, mdx])
