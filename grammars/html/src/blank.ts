import type { Input, PartialParse, TreeFragment } from '@lezer/common'
import { NodeType, Parser, Tree } from '@lezer/common'
import { parser as htmlParser } from '@lezer/html'

import { nestHtml, stylesParser } from './nesting.ts'
import { FILLER_TEXT, SPACE_TEXT } from './unicode.ts'

const CHUNK_SIZE = 4096
const NOT_LINE_BREAK = /[^\n]/g
const WORD_CHAR = /\w/
const STYLE_CONTENT = /<style\b[^>]*>[\s\S]*?(?:<\/style|$)/gi

type Range = { from: number; to: number }

/**
 * @internal
 */
export type GapFiller = (input: Input) => (from: number, to: number) => string

class BlankInput implements Input {
  readonly lineChunks = false
  readonly length: number
  private readonly input: Input
  private readonly ranges: readonly Range[]
  private readonly fillGap: (from: number, to: number) => string
  private readonly gaps = new Map<number, string>()

  constructor(input: Input, ranges: readonly Range[], fillGaps: GapFiller) {
    this.input = input
    this.length = input.length
    this.ranges = ranges
    this.fillGap = fillGaps(input)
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
      if (pos < start) {
        const gapStart = i > 0 ? this.ranges[i - 1].to : 0
        result += this.blankGap(i, gapStart).slice(pos - gapStart, start - gapStart)
      }
      if (!range || start >= to) break
      const end = Math.min(range.to, to)
      result += text.slice(start - from, end - from)
      pos = end
    }
    return result
  }

  hasGap(from: number, to: number): boolean {
    const range = this.ranges.at(this.findRange(from))
    return !range || range.from > from || range.to < to
  }

  private blankGap(index: number, gapStart: number): string {
    let gap = this.gaps.get(index)
    if (gap === undefined) {
      gap = this.fillGap(gapStart, this.ranges.at(index)?.from ?? this.length)
      this.gaps.set(index, gap)
    }
    return gap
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

class BlankParser extends Parser {
  private readonly parser: Parser
  private readonly fillGaps: GapFiller

  constructor(parser: Parser, fillGaps: GapFiller) {
    super()
    this.parser = parser
    this.fillGaps = fillGaps
  }

  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly Range[],
  ): PartialParse {
    const span = [{ from: ranges[0].from, to: ranges.at(-1)!.to }]
    return this.parser.createParse(new BlankInput(input, ranges, this.fillGaps), fragments, span)
  }
}

class GapFreeParser extends Parser {
  private readonly parser: Parser

  constructor(parser: Parser) {
    super()
    this.parser = parser
  }

  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly Range[],
  ): PartialParse {
    const from = ranges[0].from
    const to = ranges.at(-1)!.to
    if (!(input instanceof BlankInput) || !input.hasGap(from, to)) {
      return this.parser.createParse(input, fragments, ranges)
    }
    const tree = new Tree(NodeType.none, [], [], to - from)
    return { advance: () => tree, parsedPos: to, stopAt: () => {}, stoppedAt: null }
  }
}

/**
 * @internal
 */
export function createBlankedHtmlParser(fillGaps: GapFiller, skipStyleGaps: boolean): Parser {
  const styleAttributeParser = skipStyleGaps ? new GapFreeParser(stylesParser) : stylesParser
  const parser = htmlParser.configure({
    dialect: 'selfClosing',
    wrap: nestHtml(styleAttributeParser),
  })
  return new BlankParser(parser, fillGaps)
}

/**
 * @internal
 */
export function fillText(text: string, filler: string): string {
  return text.replaceAll(NOT_LINE_BREAK, filler)
}

/**
 * @internal
 */
export function fillTagGaps(pattern: RegExp): GapFiller {
  return (input) => {
    let styles: Range[] | undefined
    const isInStyle = (pos: number): boolean => {
      styles ??= Array.from(input.read(0, input.length).matchAll(STYLE_CONTENT), (match) => ({
        from: match.index,
        to: match.index + match[0].length,
      }))
      return styles.some((range) => range.from < pos && pos < range.to)
    }
    const isWordChar = (pos: number): boolean => {
      return pos >= 0 && pos < input.length && WORD_CHAR.test(input.read(pos, pos + 1))
    }
    return (from, to) => {
      const filler = isInStyle(from) ? SPACE_TEXT : FILLER_TEXT
      let gap = input.read(from, to).replaceAll(pattern, (_match: string, comment?: string) => {
        return comment ? fillText(comment, SPACE_TEXT) : filler
      })
      if (gap.startsWith(FILLER_TEXT) && isWordChar(from - 1)) {
        gap = SPACE_TEXT + gap.slice(1)
      }
      if (gap.endsWith(FILLER_TEXT) && isWordChar(to)) {
        gap = gap.slice(0, -1) + SPACE_TEXT
      }
      return gap
    }
  }
}
