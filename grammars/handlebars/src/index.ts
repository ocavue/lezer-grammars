import type { GapFiller } from '@lezer-grammars/html'
import { createBlankedHtmlParser, fillText } from '@lezer-grammars/html'
import { parseMixed } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as templateParser } from './parser.gen.ts'
import { FILLER_TEXT, SPACE_TEXT } from './unicode.ts'

const COMMENT_START = /^\{\{~?!/

const fillGaps: GapFiller = (input) => (from, to) => {
  const filler = COMMENT_START.test(input.read(from, from + 4)) ? SPACE_TEXT : FILLER_TEXT
  return fillText(input.read(from, to), filler)
}

const textParser = createBlankedHtmlParser(fillGaps, false)

export const parser: LRParser = templateParser.configure({
  wrap: parseMixed((node) => {
    return node.type.isTop
      ? {
          parser: textParser,
          overlay: (child) => child.name === 'Text',
        }
      : null
  }),
})
