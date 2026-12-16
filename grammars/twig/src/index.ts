import type { GapFiller } from '@lezer-grammars/html'
import { createBlankedHtmlParser, fillText } from '@lezer-grammars/html'
import { parseMixed } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as templateParser } from './parser.gen.ts'
import { FILLER_TEXT, SPACE_TEXT } from './unicode.ts'

const COMMENT_START = /^\{#/
const NAME_CHAR = /\w/
const CSS_STATEMENT_END = /[{};>]\s*$/
const STYLE_BLOCK = /<style\b[^>]*>[\s\S]*?(?:<\/style|$)/gi

const fillGaps: GapFiller = (input) => {
  const styleBlocks = Array.from(input.read(0, input.length).matchAll(STYLE_BLOCK), (match) => ({
    from: match.index,
    to: match.index + match[0].length,
  }))
  const chooseFiller = (gapStart: number): string => {
    if (COMMENT_START.test(input.read(gapStart, gapStart + 2))) return SPACE_TEXT
    if (
      styleBlocks.some((block) => block.from < gapStart && gapStart < block.to) &&
      CSS_STATEMENT_END.test(input.read(Math.max(0, gapStart - 200), gapStart))
    ) {
      return SPACE_TEXT
    }
    return gapStart > 0 && NAME_CHAR.test(input.read(gapStart - 1, gapStart))
      ? SPACE_TEXT
      : FILLER_TEXT
  }
  return (from, to) => fillText(input.read(from, to), chooseFiller(from))
}

const textParser = createBlankedHtmlParser(fillGaps, true)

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
