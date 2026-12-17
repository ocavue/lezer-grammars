import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SLASH, STAR, BACKTICK, QUOTE, BACKSLASH, ZERO, NINE, DOT, UNDERSCORE } from './unicode.ts'

const words = new Map<string, number>()

function register(term: number, list: string): void {
  for (const word of list.split(' ')) words.set(word, term)
}

register(terms.PackageKeyword, 'package')
register(terms.ImportKeyword, 'import')
register(terms.ProcKeyword, 'proc')
register(terms.AggregateKeyword, 'struct union enum bit_field')
register(terms.ControlKeyword, 'if else when for switch case defer do break continue fallthrough')
register(terms.ReturnKeyword, 'return')
register(
  terms.Keyword,
  'using foreign distinct dynamic map matrix bit_set typeid cast transmute auto_cast where in not_in or_else or_return or_break or_continue context asm inline no_inline size_of align_of offset_of type_of type_info_of',
)
register(
  terms.TypeName,
  'int uint uintptr i8 i16 i32 i64 i128 u8 u16 u32 u64 u128 f16 f32 f64 bool b8 b16 b32 b64 rune byte string cstring rawptr any complex32 complex64 complex128 quaternion64 quaternion128 quaternion256',
)
for (const type of [
  'i16',
  'i32',
  'i64',
  'i128',
  'u16',
  'u32',
  'u64',
  'u128',
  'f16',
  'f32',
  'f64',
]) {
  words.set(type + 'le', terms.TypeName)
  words.set(type + 'be', terms.TypeName)
}
register(terms.Boolean, 'true false')
register(terms.Nil, 'nil')

export function specialize(value: unknown, _stack: unknown): number {
  return words.get(String(value)) ?? -1
}

export const literals: ExternalTokenizer = new ExternalTokenizer((input) => {
  const delimiter = input.next
  if (delimiter >= ZERO && delimiter <= NINE) {
    let next = input.advance()
    while ((next >= ZERO && next <= NINE) || next === UNDERSCORE) next = input.advance()
    if (next === DOT && input.peek(1) === DOT) input.acceptToken(terms.rangeStart)
    return
  }
  if (delimiter === SLASH && input.peek(1) === STAR) {
    input.advance(2)
    let depth = 1
    while (depth && input.next >= 0) {
      const current = input.peek(0)
      const next = input.peek(1)
      if (current === SLASH && next === STAR) {
        depth++
        input.advance(2)
      } else if (current === STAR && next === SLASH) {
        depth--
        input.advance(2)
      } else {
        input.advance()
      }
    }
    input.acceptToken(terms.BlockComment)
    return
  }
  if (delimiter !== BACKTICK && delimiter !== QUOTE) return
  const triple = input.peek(1) === delimiter && input.peek(2) === delimiter
  if (!triple && delimiter === QUOTE) return
  const width = triple ? 3 : 1
  input.advance(width)
  while (input.next >= 0) {
    if (
      input.next === delimiter &&
      (!triple || (input.peek(1) === delimiter && input.peek(2) === delimiter))
    ) {
      input.advance(width)
      break
    }
    if (delimiter === QUOTE && input.peek(0) === BACKSLASH && input.peek(1) >= 0) input.advance()
    input.advance()
  }
  input.acceptToken(delimiter === QUOTE ? terms.multiline : terms.RawString)
})
