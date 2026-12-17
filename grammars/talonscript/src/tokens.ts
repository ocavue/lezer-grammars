import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR, SPACE, TAB, HASH, DASH, CLOSE, PAREN } from './unicode.ts'

export const lines: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.pos > 0 && input.peek(-1) !== LF) return
    let n = 0
    while (input.peek(n) === SPACE || input.peek(n) === TAB) n++
    const first = input.peek(n)
    if (first === LF || first === CR || first < 0) {
      if (first === CR) n++
      if (input.peek(n) === LF) n++
      if (n > 0) input.acceptToken(terms.blank, n)
      return
    }
    if (n > 0 && stack.canShift(terms.indent)) {
      input.acceptToken(terms.indent, n)
      return
    }
    if (first === HASH) {
      while (input.peek(n) >= 0 && input.peek(n) !== LF) n++
      input.acceptToken(terms.lineComment, n + (input.peek(n) === LF ? 1 : 0))
      return
    }
    if (stack.canShift(terms.headerStart)) {
      let i = 0
      while (input.peek(i) >= 0) {
        if (
          input.peek(i) === DASH &&
          (input.peek(i + 1) < 0 || [LF, CR, SPACE, TAB, HASH].includes(input.peek(i + 1)))
        ) {
          input.acceptToken(terms.headerStart)
          return
        }
        while (input.peek(i) >= 0 && input.peek(i) !== LF) i++
        i++
        if (input.peek(i) === SPACE || input.peek(i) === TAB) break
      }
    }
    if (stack.canShift(terms.BindingName)) {
      let name = ''
      while (/[\w.]/.test(String.fromCharCode(input.peek(n))))
        name += String.fromCharCode(input.peek(n++))
      if (
        name.length > 0 &&
        input.peek(n) === PAREN &&
        (['key', 'gamepad', 'noise', 'parrot', 'face', 'deck', 'app', 'settings', 'tag'].includes(
          name,
        ) ||
          input.peek(n + 1) === CLOSE)
      )
        input.acceptToken(
          name === 'settings'
            ? terms.SettingsName
            : name === 'tag'
              ? terms.TagName
              : terms.BindingName,
          n,
        )
    }
  },
  { contextual: true },
)
