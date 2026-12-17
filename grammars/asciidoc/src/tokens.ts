import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BOM, CR, EQUALS, LF } from './unicode.ts'

const blocks: [RegExp, number][] = [
  [/^\/\/.*/, terms.Comment],
  [/^(?:={1,6}|#{1,6})(?=\s+\S)/, terms.HeadingMark],
  [/^\.(?=[^.\s])/, terms.TitleMark],
  [/^:!?[\w-]+!?:(?=\s|$)/, terms.AttributeName],
  [/^\[\[.+\]\]$/, terms.Anchor],
  [/^\[.+\]$/, terms.BlockAttributes],
  [/^[\w-]+::[^\s[]*\[.*(?<!\\)\]$/, terms.BlockMacro],
  [/^(?:NOTE|TIP|IMPORTANT|CAUTION|WARNING):(?=\s)/, terms.AdmonitionMark],
  [/^\s*(?:\*{1,5}|-)(?=[ \t]+\[[ x*]\] )/, terms.taskMark],
  [/^\s*(?:\*{1,5}|-|\.{1,5}|\d+\.|<(?:\d+|\.)>)(?=\s)/, terms.ListMark],
  [/^\+$/, terms.ListContinuation],
  [/^(?:'{3}|-{3}|\*{3})$/, terms.ThematicBreak],
  [/^<{3}$/, terms.PageBreak],
  [/^(?:--|={4,}|_{4,}|\*{4,}|~{4,})$/, terms.BlockDelimiter],
  [/^\|={3,}$/, terms.pipeTable],
  [/^[,:!]={3,}$/, terms.TableDelimiter],
  [/^\s+\S.*/, terms.LiteralBlock],
  [/^.+?(?::{2,4}|;;)(?=\s|$)/, terms.DescriptionTerm],
]

function delimiterLength(input: InputStream, offset: number): number {
  let length = 1
  while (input.peek(offset + length) === EQUALS) length++
  return length
}

export const tableContext: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(length, term, _stack, input) {
    if (term !== terms.pipeTable) return length
    return length ? 0 : delimiterLength(input, 0)
  },
  reuse(length, node, _stack, input) {
    node.iterate({
      enter(child) {
        if (child.type.id === terms.pipeTable) {
          length = length ? 0 : delimiterLength(input, child.from)
        }
      },
    })
    return length
  },
  hash: (value) => value * 0x10000,
})

const cellSpec =
  /(?<!\S)(?!\|)(?:(?:\d+(?:\.\d+)?|\.\d+)\+|\d+\*)?[<^>]?(?:\.[<^>])?[adehlmsv]?(?=\|)/g

const fences = new Map([
  ['-', terms.ListingBlock],
  ['.', terms.LiteralBlock],
  ['+', terms.PassthroughBlock],
  ['/', terms.BlockComment],
  ['`', terms.ListingBlock],
])

function atEnd(code: number): boolean {
  return code < 0 || code === LF || code === CR
}

function readLine(input: InputStream, limit: number): string {
  let line = ''
  while (line.length < limit) {
    const code = input.peek(line.length)
    if (atEnd(code)) break
    line += String.fromCharCode(code)
  }
  return line
}

function newline(input: InputStream): void {
  input.advance(input.next === CR && input.peek(1) === LF ? 2 : 1)
}

function block(input: InputStream, source: string, table: number): boolean {
  const line = source.trimEnd()
  const fence = /^(?:(?:-{4,}|\.{4,}|\+{4,}|\/{4,})$|`{3}(?!`))/.exec(line)?.[0]
  if (fence) {
    input.advance(source.length)
    while (input.next >= 0) {
      newline(input)
      const body = readLine(input, Infinity)
      input.advance(body.length)
      if (body.trimEnd() === fence) break
    }
    input.acceptToken(fences.get(fence.charAt(0))!)
    return true
  }
  if (table && (line.length !== table || !/^\|={3,}$/.test(line))) {
    if (line.startsWith('|')) {
      input.advance()
      input.acceptToken(terms.CellMark)
      return true
    }
    cellSpec.lastIndex = 0
    const spec = cellSpec.exec(line)
    if (spec?.index === 0) {
      input.advance(spec[0].length)
      input.acceptToken(terms.CellSpecifier)
      return true
    }
  }
  for (const [pattern, term] of blocks) {
    const match = pattern.exec(line)
    if (match) {
      input.advance(match[0] === line ? source.length : match[0].length)
      input.acceptToken(term)
      return true
    }
  }
  return false
}

const spans: [RegExp, number][] = [
  [/\|/y, terms.Pipe],
  [/\\./y, terms.Escape],
  [/\{[\w-]+\}\[.*?(?<!\\)\]/y, terms.Link],
  [/\{[\w-]+\}/y, terms.AttributeReference],
  [/<<[^>]+>>/y, terms.CrossReference],
  [/(?:link|xref|mailto):[^\s[]*\[.*?(?<!\\)\]/y, terms.Link],
  [/(?:https?|ftp):\/\/[^\s[]+?(?:\[.*?(?<!\\)\]|(?=[.,;:!?)]?(?:\s|$)))/y, terms.Link],
  [/[\w-]+:[^\s[]*\[.*?(?<!\\)\]/y, terms.Macro],
  [/(?<=\s)\+$/y, terms.LineBreak],
  [
    /\+{3}.+?\+{3}|\+{2}.+?\+{2}|(?<![\p{L}\p{N}_:;])\+(?!\s).+?(?<!\s)\+(?![\p{L}\p{N}_])/uy,
    terms.Passthrough,
  ],
  [/\*\*.+?\*\*|(?<![\p{L}\p{N}_:;])\*(?!\s).+?(?<!\s)\*(?![\p{L}\p{N}_])/uy, terms.Strong],
  [/__.+?__|(?<![\p{L}\p{N}_:;])_(?!\s).+?(?<!\s)_(?![\p{L}\p{N}_])/uy, terms.Emphasis],
  [/``.+?``|(?<![\p{L}\p{N}_:;])`(?!\s).+?(?<!\s)`(?![\p{L}\p{N}_])/uy, terms.Monospace],
  [/##.+?##|(?<![\p{L}\p{N}_:;])#(?!\s).+?(?<!\s)#(?![\p{L}\p{N}_])/uy, terms.Highlight],
  [/\^[^\s^]+\^/y, terms.Superscript],
  [/~[^\s~]+~/y, terms.Subscript],
]

const inlineLimit = 1024
const prefixLength = 2

export const tokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next < 0) return
    if (atEnd(input.next) || (input.pos === 0 && input.next === BOM)) {
      newline(input)
      input.acceptToken(terms.newline)
      return
    }
    const previous = input.peek(-1)
    const start = atEnd(previous) || (input.pos === 1 && previous === BOM)
    const line = readLine(input, start ? Infinity : 64)
    const table = stack.context as number
    if (start && block(input, line, table)) return
    const row = !start && table > 0 && stack.canShift(terms.CellSpecifier)
    const prefix = String.fromCharCode(input.peek(-2), previous)
    const partial = !start && line.length === 64
    if (partial && inline(input, prefix + line, true, row)) return
    const content = partial ? readLine(input, inlineLimit) : line.slice(0, inlineLimit)
    inline(input, prefix + content, false, row)
  },
  { contextual: true },
)

function inline(input: InputStream, text: string, partial: boolean, row: boolean): boolean {
  if (row) {
    const separator = /(?<!\\)\|/g
    separator.lastIndex = prefixLength
    const pipe = separator.exec(text)
    if (pipe?.index === prefixLength) {
      input.advance()
      input.acceptToken(terms.Pipe)
      return true
    }
    if (pipe) {
      cellSpec.lastIndex = prefixLength
      const spec = cellSpec.exec(text.slice(0, pipe.index + 1))
      if (spec?.index === prefixLength) {
        input.advance(spec[0].length)
        input.acceptToken(terms.CellSpecifier)
        return true
      }
      text = text.slice(0, spec?.index ?? pipe.index)
      partial = false
    }
  }
  const candidates = /[\\{<[+*_#`^~|]|(?<![\w-])[\w-]+:/g
  candidates.lastIndex = prefixLength
  let match
  while ((match = candidates.exec(text))) {
    for (const [pattern, term] of spans) {
      pattern.lastIndex = match.index
      const span = pattern.exec(text)
      if (!span) continue
      if (partial && (pattern.lastIndex >= text.length - 1 || term === terms.AttributeReference))
        return false
      if (match.index === prefixLength) {
        input.advance(span[0].length)
        input.acceptToken(row && term === terms.Pipe ? terms.Escape : term)
        return true
      }
      input.advance(match.index - prefixLength)
      input.acceptToken(terms.Text)
      return true
    }
    if (partial) return false
  }
  if (partial) return false
  input.advance(text.length - prefixLength)
  input.acceptToken(terms.Text)
  return true
}
