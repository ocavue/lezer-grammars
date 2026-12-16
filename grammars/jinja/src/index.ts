import { createBlankedHtmlParser, fillTagGaps } from '@lezer-grammars/html'
import { parseMixed } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as templateParser } from './parser.gen.ts'

const BLANK_PATTERN = /(\{#[\s\S]*?#\})|[^\n]/g

const textParser = createBlankedHtmlParser(fillTagGaps(BLANK_PATTERN), true)

// Ported from https://code.haverbeke.berlin/codemirror/lang-jinja/src/tag/6.0.1/src/jinja.ts#L69-L76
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
