import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { DOT, SLASH, STAR, HASH, QUOTE, APOSTROPHE, B, R } from './unicode.ts'

function comment(input: InputStream) {
  input.advance(2)
  let depth = 1
  while (input.next >= 0) {
    const ch = input.next
    const next = input.advance()
    if (ch === SLASH && next === STAR) {
      depth++
      input.advance()
    } else if (ch === STAR && next === SLASH) {
      input.advance()
      if (--depth === 0) {
        input.acceptToken(terms.blockComment)
        return
      }
    }
  }
}

function raw(input: InputStream, start: number) {
  let hashes = 0
  while (input.peek(start + hashes) === HASH) hashes++
  if (input.peek(start + hashes) !== QUOTE) return false
  input.advance(start + hashes + 1)
  while (input.next >= 0) {
    const ch = input.next
    input.advance()
    if (ch !== QUOTE) continue
    let count = 0
    while (count < hashes && input.next === HASH) {
      count++
      input.advance()
    }
    if (count === hashes) {
      input.acceptToken(terms.RawString)
      break
    }
  }
  return true
}

function character(input: InputStream) {
  const pair = String.fromCharCode(input.next, input.peek(1))
  return String.fromCodePoint(pair.codePointAt(0)!)
}

export const scan: ExternalTokenizer = new ExternalTokenizer((input) => {
  const first = input.next
  const second = input.peek(1)
  if (first === SLASH && second === STAR) return comment(input)
  if (first === B && (second === QUOTE || second === APOSTROPHE)) return
  if (first === B && second === R && raw(input, 2)) return
  if (first === R && raw(input, 1)) return
  if (/^[_\p{XID_Start}]/u.test(character(input))) {
    const escaped = first === R && second === HASH
    if (escaped) input.advance(2)
    const part = escaped ? /[\p{XID_Continue}.+-]/u : /\p{XID_Continue}/u
    let size = 0
    while (input.next >= 0 && part.test(character(input))) {
      input.advance(character(input).length)
      size++
    }
    if (size) input.acceptToken(terms.identifier)
  } else if (/[\d+-]/u.test(character(input))) {
    if (/[-+]/u.test(character(input))) input.advance()
    if (!/\d/u.test(character(input))) return
    while (/[\d_]/u.test(character(input))) input.advance()
    if (input.next === DOT && input.peek(1) === DOT) input.acceptToken(terms.rangeStart)
  }
})

export const adjacency: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    const previous = String.fromCharCode(input.peek(-1))
    const next = character(input)
    if (/[\s/\u{85}\u{200E}\u{200F}]/u.test(previous)) return
    if (
      /[.=]/u.test(previous)
        ? /[.\d+biN-]/u.test(next)
        : input.next === DOT && input.peek(1) === DOT
    ) {
      input.acceptToken(terms.adjacent)
    }
  },
  { contextual: true },
)
