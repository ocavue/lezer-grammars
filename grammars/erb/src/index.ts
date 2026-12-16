import { parser as rubyParser } from '@lezer-grammars/ruby'
import type { Input, PartialParse, SyntaxNodeRef, TreeFragment } from '@lezer/common'
import { parseMixed, Parser } from '@lezer/common'
import { parser as htmlParser } from '@lezer/html'
import type { LRParser } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { parser as templateParser } from './parser.gen.ts'
import {
  CARRIAGE_RETURN,
  EQUALS,
  LETTER_X,
  MINUS,
  NEWLINE,
  PERCENT,
  SPACE,
  TAB,
} from './unicode.ts'

const CHUNK_SIZE = 4096

const SEPARATORS = new Set([SPACE, TAB, NEWLINE, CARRIAGE_RETURN, PERCENT, MINUS])
const LINE_BREAK = String.fromCharCode(NEWLINE)
const SPACE_TEXT = String.fromCharCode(SPACE)
const EQUALS_TEXT = String.fromCharCode(EQUALS)
const PLACEHOLDER = String.fromCharCode(LETTER_X)
const NOT_LINE_BREAK = /[^\n]/g

type Range = { from: number; to: number }

class GapInput implements Input {
  readonly lineChunks = false
  readonly length: number
  private readonly input: Input
  private readonly ranges: readonly Range[]
  private readonly fillAfterEquals: boolean
  private readonly separate: boolean

  constructor(input: Input, ranges: readonly Range[], fillAfterEquals: boolean, separate: boolean) {
    this.input = input
    this.length = input.length
    this.ranges = ranges
    this.fillAfterEquals = fillAfterEquals
    this.separate = separate
  }

  chunk(from: number): string {
    return this.read(from, Math.min(this.length, from + CHUNK_SIZE))
  }

  read(from: number, to: number): string {
    const text = this.input.read(from, to)
    let result = ''
    let pos = from
    for (let i = this.findRange(from); pos < to; i++) {
      const range = this.ranges.at(i)
      const start = range ? Math.max(pos, Math.min(range.from, to)) : to
      const gap = text.slice(pos - from, start - from)
      result += gap && gap.replaceAll(NOT_LINE_BREAK, this.fillGap(i))
      if (!range || start >= to) break
      const end = Math.min(range.to, to)
      result += this.readRange(text, from, start, end, range.to)
      pos = end
    }
    return result
  }

  private fillGap(index: number): string {
    const gapStart = index > 0 ? this.ranges[index - 1].to : 0
    if (!this.fillAfterEquals || gapStart === 0) return SPACE_TEXT
    return this.input.read(gapStart - 1, gapStart) === EQUALS_TEXT ? PLACEHOLDER : SPACE_TEXT
  }

  private readRange(
    text: string,
    from: number,
    start: number,
    end: number,
    rangeEnd: number,
  ): string {
    const content = text.slice(start - from, end - from)
    if (
      !this.separate ||
      end !== rangeEnd ||
      !SEPARATORS.has(content.charCodeAt(content.length - 1))
    ) {
      return content
    }
    return content.slice(0, -1) + LINE_BREAK
  }

  private findRange(pos: number): number {
    let low = 0
    let high = this.ranges.length
    while (low < high) {
      const middle = (low + high) >> 1
      if (this.ranges[middle].to <= pos) low = middle + 1
      else high = middle
    }
    return low
  }
}

class GapParser extends Parser {
  private readonly parser: Parser
  private readonly fillAfterEquals: boolean
  private readonly separate: boolean

  constructor(parser: Parser, fillAfterEquals: boolean, separate: boolean) {
    super()
    this.parser = parser
    this.fillAfterEquals = fillAfterEquals
    this.separate = separate
  }

  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly Range[],
  ): PartialParse {
    const span = [{ from: ranges[0].from, to: ranges.at(-1)!.to }]
    return this.parser.createParse(
      new GapInput(input, ranges, this.fillAfterEquals, this.separate),
      fragments,
      span,
    )
  }
}

const tagCodeParser = new GapParser(rubyParser, false, true)
const textParser = new GapParser(htmlParser, true, false)

function codeRange(node: SyntaxNodeRef, input: Input) {
  if (node.type.id !== terms.Code) return false
  const last = node.node.nextSibling ? input.read(node.to - 1, node.to) : ''
  return { from: node.from, to: last.trim() === '' ? node.to : node.to + 1 }
}

function textRange(node: SyntaxNodeRef) {
  return node.type.id === terms.Text
}

const nestCode = parseMixed((node, input) => {
  if (node.type.id !== terms.Content) return null
  return { parser: tagCodeParser, overlay: (code: SyntaxNodeRef) => codeRange(code, input) }
})

const nestText = parseMixed((node) => {
  return node.type.id === terms.Body ? { parser: textParser, overlay: textRange } : null
})

export const parser: LRParser = templateParser.configure({
  wrap: (parse, input, fragments, ranges) => {
    return nestText(nestCode(parse, input, fragments, ranges), input, fragments, ranges)
  },
})
