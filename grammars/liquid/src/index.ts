import { createBlankedHtmlParser, fillTagGaps } from '@lezer-grammars/html'
import { parseMixed } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as templateParser } from './parser.gen.ts'

const BLANK_PATTERN =
  /(\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}|\{%-?\s*#[\s\S]*?%\})|[^\n]/g

const textParser = createBlankedHtmlParser(fillTagGaps(BLANK_PATTERN), true)

// Ported from https://code.haverbeke.berlin/codemirror/lang-liquid/src/tag/6.3.4/src/liquid.ts#L71-L78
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
