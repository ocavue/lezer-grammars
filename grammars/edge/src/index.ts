import { createBlankedHtmlParser, fillTagGaps } from '@lezer-grammars/html'
import { parseMixed } from '@lezer/common'
import { parser as javascript } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as template } from './parser.gen.ts'

const html = createBlankedHtmlParser(fillTagGaps(/(\{\{--[\s\S]*?--\}\})|[^\n]/g), true)
const expression = javascript.configure({ top: 'SingleExpression' })
const scripts = parseMixed((node) => {
  return node.name === 'Expression' || node.name === 'Argument' ? { parser: expression } : null
})
const markup = parseMixed((node) => {
  return node.name === 'Body' ? { parser: html, overlay: (child) => child.name === 'Text' } : null
})

export const parser: LRParser = template.configure({
  wrap(parse, input, fragments, ranges) {
    return markup(scripts(parse, input, fragments, ranges), input, fragments, ranges)
  },
})
