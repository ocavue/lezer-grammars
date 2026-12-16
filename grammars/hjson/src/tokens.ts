import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR, SLASH, STAR, HASH, COLON, COMMA, CLOSE_BRACE, CLOSE_BRACKET } from './unicode.ts'

function comment(input: InputStream, offset: number): boolean {
  const ch = input.peek(offset)
  return (
    ch === HASH ||
    (ch === SLASH && (input.peek(offset + 1) === SLASH || input.peek(offset + 1) === STAR))
  )
}

function literal(text: string): number | undefined {
  if (text === 'true') return terms.True
  if (text === 'false') return terms.False
  if (text === 'null') return terms.Null
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:E[+-]?\d+)?$/i.test(text)) return terms.Number
  return undefined
}

export const bare: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      input.next < 0 ||
      /[\s"'{}[\],:]/.test(String.fromCharCode(input.next)) ||
      comment(input, 0)
    )
      return
    const value = stack.canShift(terms.bareString)
    if (stack.canShift(terms.bareKey)) {
      let end = 1
      while (input.peek(end) >= 0 && !/[\s{}[\],:]/.test(String.fromCharCode(input.peek(end))))
        end++
      let i = end
      while (input.peek(i) >= 0 && /\s/.test(String.fromCharCode(input.peek(i)))) i++
      if (!value || input.peek(i) === COLON) {
        input.acceptToken(terms.bareKey, end)
        return
      }
    }
    if (!value) return
    let text = ''
    let candidate = true
    for (let i = 0; ; i++) {
      const ch = input.peek(i)
      const done = ch < 0 || ch === LF || ch === CR
      if (
        candidate &&
        (done || ch === COMMA || ch === CLOSE_BRACE || ch === CLOSE_BRACKET || comment(input, i))
      ) {
        const word = text.trimEnd()
        const term = literal(word)
        if (term !== undefined) {
          input.acceptToken(term, word.length)
          return
        }
        candidate = false
      }
      if (done) {
        input.acceptToken(terms.bareString, text.trimEnd().length)
        return
      }
      text += String.fromCharCode(ch)
    }
  },
  { contextual: true },
)
