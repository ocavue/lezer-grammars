import type { Input, PartialParse, TreeFragment } from '@lezer/common'
import { NodeType, parseMixed, Parser, Tree } from '@lezer/common'
import { parser as cssParser } from '@lezer/css'
import { configureNesting, parser as htmlParser } from '@lezer/html'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as templateParser } from './parser.gen.ts'
import { FILLER_TEXT, SPACE_TEXT } from './unicode.ts'

const CHUNK_SIZE = 4096
const BLANK_PATTERN =
  /(\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}|\{%-?\s*#[\s\S]*?%\})|[^\n]/g
const NOT_LINE_BREAK = /[^\n]/g
const WORD_CHAR = /\w/
const STYLE_CONTENT = /<style\b[^>]*>[\s\S]*?(?:<\/style|$)/gi

type Range = { from: number; to: number }

class BlankInput implements Input {
  readonly lineChunks = false
  readonly length: number
  private readonly input: Input
  private readonly ranges: readonly Range[]
  private readonly gaps = new Map<number, string>()
  private styles?: Range[]

  constructor(input: Input, ranges: readonly Range[]) {
    this.input = input
    this.length = input.length
    this.ranges = ranges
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

  private blankGap(index: number, gapStart: number): string {
    let gap = this.gaps.get(index)
    if (gap === undefined) {
      const gapEnd = this.ranges.at(index)?.from ?? this.length
      const filler = this.isInStyle(gapStart) ? SPACE_TEXT : FILLER_TEXT
      gap = this.input
        .read(gapStart, gapEnd)
        .replaceAll(BLANK_PATTERN, (_match: string, comment?: string) => {
          return comment ? comment.replaceAll(NOT_LINE_BREAK, SPACE_TEXT) : filler
        })
      if (gap.startsWith(FILLER_TEXT) && this.isWordChar(gapStart - 1)) {
        gap = SPACE_TEXT + gap.slice(1)
      }
      if (gap.endsWith(FILLER_TEXT) && this.isWordChar(gapEnd)) {
        gap = gap.slice(0, -1) + SPACE_TEXT
      }
      this.gaps.set(index, gap)
    }
    return gap
  }

  private isInStyle(pos: number): boolean {
    this.styles ??= Array.from(
      this.input.read(0, this.length).matchAll(STYLE_CONTENT),
      (match) => ({
        from: match.index,
        to: match.index + match[0].length,
      }),
    )
    return this.styles.some((range) => range.from < pos && pos < range.to)
  }

  private isWordChar(pos: number): boolean {
    return pos >= 0 && pos < this.length && WORD_CHAR.test(this.input.read(pos, pos + 1))
  }

  hasGap(from: number, to: number): boolean {
    const range = this.ranges.at(this.findRange(from))
    return !range || range.from > from || range.to < to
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

  constructor(parser: Parser) {
    super()
    this.parser = parser
  }

  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly Range[],
  ): PartialParse {
    const span = [{ from: ranges[0].from, to: ranges.at(-1)!.to }]
    return this.parser.createParse(new BlankInput(input, ranges), fragments, span)
  }
}

class PlainParser extends Parser {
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
    return {
      parsedPos: to,
      stoppedAt: null,
      advance: () => new Tree(NodeType.none, [], [], to - from),
      stopAt: () => {},
    }
  }
}

// Copied from https://code.haverbeke.berlin/codemirror/lang-html/src/commit/de1fbd825c6f5b2a3d4c7a6bceba328b8e4ad036/src/html.ts#L18-L56
const nestedTags = [
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return attrs.type === 'text/typescript' || attrs.lang === 'ts'
    },
    parser: jsParser.configure({ dialect: 'ts' }),
  },
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return attrs.type === 'text/babel' || attrs.type === 'text/jsx'
    },
    parser: jsParser.configure({ dialect: 'jsx' }),
  },
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return attrs.type === 'text/typescript-jsx'
    },
    parser: jsParser.configure({ dialect: 'jsx ts' }),
  },
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return /^(?:importmap|speculationrules|application\/(?:.+\+)?json)$/i.test(attrs.type)
    },
    parser: jsParser.configure({ top: 'SingleExpression' }),
  },
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return (
        !attrs.type ||
        /^(?:text|application)\/(?:x-)?(?:java|ecma)script$|^module$|^$/i.test(attrs.type)
      )
    },
    parser: jsParser,
  },
  {
    tag: 'style',
    attrs(attrs: Record<string, string>) {
      return (
        (!attrs.lang || attrs.lang === 'css') &&
        (!attrs.type || /^(?:text\/)?(?:x-)?(?:stylesheet|css)$/i.test(attrs.type))
      )
    },
    parser: cssParser,
  },
]

// Copied from https://code.haverbeke.berlin/codemirror/lang-html/src/commit/de1fbd825c6f5b2a3d4c7a6bceba328b8e4ad036/src/complete.ts#L360-L364
const eventAttributes = (
  'beforeunload copy cut dragstart dragover dragleave dragenter dragend ' +
  'drag paste focus blur change click load mousedown mouseenter mouseleave ' +
  'mouseup keydown keyup resize scroll unload'
)
  .split(' ')
  .map((name) => 'on' + name)

const nestedAttributes = [
  { name: 'style', parser: new PlainParser(cssParser.configure({ top: 'Styles' })) },
  ...eventAttributes.map((name) => ({ name, parser: jsParser })),
]

const contentParser = htmlParser.configure({
  dialect: 'selfClosing',
  wrap: configureNesting(nestedTags, nestedAttributes),
})

const textParser = new BlankParser(contentParser)

// Ported from https://code.haverbeke.berlin/codemirror/lang-liquid/src/commit/2afa0e21101505fdf5f433c14c5f757f90115179/src/liquid.ts#L71-L78
export const parser: LRParser = templateParser.configure({
  wrap: parseMixed((node) => {
    return node.type.isTop
      ? {
          parser: textParser,
          overlay: (child) => child.name === 'Text' || child.name === 'RawText',
        }
      : null
  }),
})
