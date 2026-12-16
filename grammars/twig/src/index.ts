import type { Input, PartialParse, TreeFragment } from '@lezer/common'
import { NodeType, parseMixed, Parser, Tree } from '@lezer/common'
import { parser as cssParser } from '@lezer/css'
import { configureNesting, parser as htmlParser } from '@lezer/html'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as templateParser } from './parser.gen.ts'
import { FILLER_TEXT, SPACE_TEXT } from './unicode.ts'

const CHUNK_SIZE = 4096
const COMMENT_START = /^\{#/
const NOT_LINE_BREAK = /[^\n]/g
const NAME_CHAR = /\w/
const CSS_STATEMENT_END = /[{};>]\s*$/
const STYLE_BLOCK = /<style\b[^>]*>[\s\S]*?(?:<\/style|$)/gi

type Range = { from: number; to: number }

class BlankInput implements Input {
  readonly lineChunks = false
  readonly length: number
  private readonly input: Input
  private readonly ranges: readonly Range[]
  private readonly styleBlocks: readonly Range[]

  constructor(input: Input, ranges: readonly Range[]) {
    this.input = input
    this.length = input.length
    this.ranges = ranges
    this.styleBlocks = Array.from(input.read(0, input.length).matchAll(STYLE_BLOCK), (match) => ({
      from: match.index,
      to: match.index + match[0].length,
    }))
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
      result += text.slice(pos - from, start - from).replaceAll(NOT_LINE_BREAK, this.fillGap(i))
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

  private fillGap(index: number): string {
    const gapStart = index > 0 ? this.ranges[index - 1].to : 0
    if (COMMENT_START.test(this.input.read(gapStart, gapStart + 2))) return SPACE_TEXT
    if (
      this.styleBlocks.some((block) => block.from < gapStart && gapStart < block.to) &&
      CSS_STATEMENT_END.test(this.input.read(Math.max(0, gapStart - 200), gapStart))
    ) {
      return SPACE_TEXT
    }
    return gapStart > 0 && NAME_CHAR.test(this.input.read(gapStart - 1, gapStart))
      ? SPACE_TEXT
      : FILLER_TEXT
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

class TagFreeParser extends Parser {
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
  { name: 'style', parser: new TagFreeParser(cssParser.configure({ top: 'Styles' })) },
  ...eventAttributes.map((name) => ({ name, parser: jsParser })),
]

const contentParser = htmlParser.configure({
  dialect: 'selfClosing',
  wrap: configureNesting(nestedTags, nestedAttributes),
})

const textParser = new BlankParser(contentParser)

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
