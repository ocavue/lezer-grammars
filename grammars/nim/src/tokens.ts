import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  TAB,
  LF,
  CR,
  SPACE,
  QUOTE,
  HASH,
  APOSTROPHE,
  ZERO,
  NINE,
  UPPER_A,
  UPPER_Z,
  OPEN,
  BACKSLASH,
  CLOSE,
  UNDERSCORE,
  BACKTICK,
  LOWER_R,
  UPPER_R,
  LOWER_A,
  LOWER_Z,
  NON_ASCII,
} from './unicode.ts'

const words = new Map<string, number>()
function register(term: number, names: string): void {
  for (const name of names.split(' ')) words.set(name, term)
}
register(terms.RoutineKeyword, 'proc func method iterator converter macro template')
register(terms.BindingKeyword, 'var let const using')
register(terms.TypeKeyword, 'type')
register(terms.ImportKeyword, 'import from include export')
register(
  terms.ControlKeyword,
  'if elif else when case of while for break continue block return yield discard defer try except finally raise do',
)
register(terms.WordOperator, 'and or xor not div mod shr shl in notin is isnot as')
register(
  terms.Keyword,
  'addr asm bind cast concept distinct end enum interface mixin object out ptr ref static tuple',
)
register(terms.Boolean, 'true false')
register(terms.Nil, 'nil')

export function specialize(value: unknown, _stack: unknown): number {
  const name = String(value)
  return words.get(name[0] + name.slice(1).replaceAll('_', '').toLowerCase()) ?? -1
}

interface Level {
  width: number
  hash: number
  parent: Level | null
}

function line(c: number): boolean {
  return c === LF || c === CR
}

function nextLine(input: InputStream): { width: number; end: number } {
  let end = 0
  let width = 0
  while (line(input.peek(end))) {
    end++
    width = 0
    while (input.peek(end) === SPACE || input.peek(end) === TAB) {
      end++
      width++
    }
  }
  return { width: input.peek(end) < 0 ? 0 : width, end }
}

export const indentation: ContextTracker<Level> = new ContextTracker<Level>({
  start: { width: 0, hash: 0, parent: null },
  shift(level, term, _stack, input) {
    if (term === terms.dedent) return level.parent ?? level
    if (term !== terms.indent) return level
    const { width } = nextLine(input)
    return { width, parent: level, hash: Math.imul(level.hash, 31) + width }
  },
  hash: (level) => level.hash * 0x10000,
})

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next >= 0 && !line(input.next)) return
    const level = stack.context as Level
    const { width, end } = nextLine(input)
    if (width < level.width) input.acceptToken(terms.dedent)
    else if (end) input.acceptToken(width > level.width ? terms.indent : terms.newline, end)
  },
  { contextual: true },
)

function comment(input: InputStream): void {
  const doc = input.peek(1) === HASH
  const length = doc ? 2 : 1
  input.advance(length)
  if (input.next !== OPEN) {
    while (input.next >= 0 && !line(input.next)) input.advance()
  } else {
    input.advance()
    let depth = 1
    while (depth && input.peek(0) >= 0) {
      if (
        input.peek(0) === HASH &&
        (!doc || input.peek(1) === HASH) &&
        input.peek(length) === OPEN
      ) {
        depth++
        input.advance(length + 1)
      } else if (
        input.peek(0) === CLOSE &&
        input.peek(1) === HASH &&
        (!doc || input.peek(2) === HASH)
      ) {
        depth--
        input.advance(length + 1)
      } else input.advance()
    }
  }
  input.acceptToken(doc ? terms.DocComment : terms.Comment)
}

function word(c: number): boolean {
  return (
    c >= NON_ASCII ||
    c === UNDERSCORE ||
    (c >= LOWER_A && c <= LOWER_Z) ||
    (c >= UPPER_A && c <= UPPER_Z) ||
    (c >= ZERO && c <= NINE)
  )
}

export const literals: ExternalTokenizer = new ExternalTokenizer((input) => {
  if ((input.next === LOWER_R || input.next === UPPER_R) && input.peek(1) === QUOTE) {
    input.advance()
  }
  const quote = input.next
  if (quote === HASH) return comment(input)
  if (quote !== QUOTE && quote !== APOSTROPHE && quote !== BACKTICK) return
  const raw = quote === QUOTE && word(input.peek(-1))
  if (quote === QUOTE && input.peek(1) === QUOTE && input.peek(2) === QUOTE) {
    input.advance(3)
    let run = 0
    while (input.peek(0) >= 0) {
      if (input.peek(0) === QUOTE) run++
      else if (run >= 3) break
      else run = 0
      input.advance()
    }
    input.acceptToken(terms.String)
    return
  }
  input.advance()
  while (input.peek(0) >= 0 && !line(input.peek(0))) {
    const c = input.peek(0)
    input.advance()
    if (c === quote) {
      if (raw && input.peek(0) === QUOTE) input.advance()
      else {
        input.acceptToken(
          quote === QUOTE
            ? terms.String
            : quote === BACKTICK
              ? terms.QuotedIdentifier
              : terms.Character,
        )
        return
      }
    } else if (
      c === BACKSLASH &&
      !raw &&
      quote !== BACKTICK &&
      input.peek(0) >= 0 &&
      !line(input.peek(0))
    )
      input.advance()
  }
})
