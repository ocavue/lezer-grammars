import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR, SPACE, TAB, HASH, LT } from './unicode.ts'

export const start: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next < 0 || [SPACE, TAB, LF, CR, HASH].includes(input.next)) return
    if (input.next === LT && stack.canShift(terms.XML)) {
      let length = 0
      while (true) {
        let line = ''
        while (input.peek(length) >= 0 && ![LF, CR].includes(input.peek(length)))
          line += String.fromCharCode(input.peek(length++))
        if (/^\s*(?:HTTP(?:\/[\d.]+)?\s|[A-Z]+\s+(?:https?:|\/|\{\{))/.test(line)) break
        input.advance(length)
        length = 0
        while ([LF, CR].includes(input.peek(length))) length++
        if (input.peek(length) < 0) break
      }
      input.acceptToken(terms.XML)
      return
    }
    let line = ''
    while (input.peek(line.length) >= 0 && ![LF, CR, HASH].includes(input.peek(line.length))) {
      line += String.fromCharCode(input.peek(line.length))
      if (line.endsWith(':')) break
    }
    const section =
      /^\[(QueryStringParams|Query|FormParams|Form|MultipartFormData|Multipart|Cookies|BasicAuth|Options|Asserts|Captures)\]/.exec(
        line,
      )
    if (section) {
      input.advance(section[0].length)
      input.acceptToken(
        section[1] === 'Asserts'
          ? terms.AssertSection
          : section[1] === 'Captures'
            ? terms.CaptureSection
            : terms.SectionName,
      )
      return
    }
    const method = /^([A-Z]+(?:\/[\d.]+)?)(?:\s|$)/.exec(line)?.[1]
    if (method) {
      input.advance(method.length)
      input.acceptToken(/^HTTP(?:\/|$)/.test(method) ? terms.HttpVersion : terms.Method)
    } else if (
      line.endsWith(':') &&
      line.length > 1 &&
      stack.canShift(terms.Property) &&
      !/^(?:\{(?!\{)|[["<`]|(?:file|base64|hex),|[a-z]+\s+(?:\S.*)?")/.test(line)
    ) {
      input.advance(line.length - 1)
      input.acceptToken(terms.Property)
    }
  },
  { contextual: true },
)

export const recovery: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(previous, term, stack, input) {
    if (term === terms.Method && stack.pos > input.pos) return stack.pos
    return previous === input.pos && stack.pos > input.pos ? stack.pos : -1
  },
  reuse(previous, node, stack) {
    return previous < 0 ? -1 : stack.pos
  },
  hash(previous) {
    return previous < 0 ? 1 : 0
  },
})
