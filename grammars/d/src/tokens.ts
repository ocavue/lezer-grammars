import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  Slash,
  Exclamation,
  Zero,
  Nine,
  Plus,
  Star,
  Quote,
  Tick,
  Backtick,
  Escape,
  OpenBrace,
  CloseBrace,
  LF,
  LineSeparator,
  ParagraphSeparator,
  CR,
  Dot,
  Q,
  R,
  X,
} from './unicode.ts'

const words = new Map<string, number>()
function add(term: number, list: string) {
  for (const word of list.split(' ')) words.set(word, term)
}
add(terms.moduleKeyword, 'module')
add(terms.importKeyword, 'import')
add(terms.Boolean, 'true false')
add(terms.AggregateKeyword, 'struct class interface union')
add(terms.enumKeyword, 'enum')
add(terms.templateKeyword, 'template')
add(terms.aliasKeyword, 'alias')
add(terms.Null, 'null')
add(
  terms.TypeName,
  'bool byte ubyte short ushort int uint long ulong cent ucent char wchar dchar float double real ifloat idouble ireal cfloat cdouble creal void string wstring dstring size_t ptrdiff_t',
)
add(
  terms.ControlKeyword,
  'if else while do for foreach foreach_reverse switch case default break continue goto return throw try catch finally with scope synchronized asm',
)
add(
  terms.Modifier,
  'abstract align auto const deprecated export extern final immutable in inout lazy nothrow out override package private protected public pure ref shared static __gshared __vector __parameters',
)
add(
  terms.Keyword,
  'assert body cast debug delegate delete function invariant is mixin new pragma super this typeid typeof unittest version __traits __FILE__ __FILE_FULL_PATH__ __LINE__ __MODULE__ __FUNCTION__ __PRETTY_FUNCTION__ __EOF__',
)
export function specialize(value: unknown, _stack: unknown): number {
  return words.get(value as string) ?? -1
}

function next(input: InputStream): number {
  return input.next
}

function char(input: InputStream, offset = 0): string {
  return String.fromCharCode(input.peek(offset))
}

function lineBreak(c: number) {
  return c === LF || c === CR || c === LineSeparator || c === ParagraphSeparator
}

function identifierStart(input: InputStream, offset = 0) {
  return /^[\p{ID_Start}_]/u.test(char(input, offset) + char(input, offset + 1))
}

function identifierContinue(input: InputStream, offset = 0) {
  return /^\p{ID_Continue}/u.test(char(input, offset) + char(input, offset + 1))
}

function identifier(input: InputStream) {
  let word = ''
  while (identifierContinue(input)) {
    const c = char(input)
    word += c
    input.advance()
    if (/\p{Cs}/u.test(c)) {
      word += char(input)
      input.advance()
    }
  }
  return word
}

function comment(input: InputStream, mark: number) {
  input.advance(2)
  let level = 1
  while (input.next >= 0) {
    const c = input.next
    input.advance()
    if (c === mark && next(input) === Slash) {
      input.advance()
      if (--level === 0) return
    } else if (mark === Plus && c === Slash && next(input) === Plus) {
      level++
      input.advance()
    }
  }
}

function quoted(input: InputStream, quote: number, raw: boolean) {
  input.advance()
  while (input.next >= 0) {
    const c = input.next
    input.advance()
    if (c === quote) break
    if (!raw && c === Escape && next(input) >= 0) input.advance()
  }
}

const delimiters = new Map([
  ['[', ']'],
  ['(', ')'],
  ['{', '}'],
  ['<', '>'],
])

function delimited(input: InputStream) {
  input.advance(2)
  const start = char(input)
  const close = delimiters.get(start)
  if (identifierStart(input)) {
    const label = identifier(input)
    while (input.next >= 0) {
      const line = lineBreak(input.next)
      input.advance()
      if (line) {
        let i = 0
        while (i < label.length && char(input, i) === label[i]) i++
        if (i === label.length && input.peek(i) === Quote) {
          input.advance(i + 1)
          return
        }
      }
    }
    return
  }
  if (input.next < 0) return
  input.advance()
  let depth = 1
  while (input.next >= 0) {
    const c = char(input)
    input.advance()
    if (c === start && close) depth++
    if (c === (close ?? start) && --depth === 0) {
      if (next(input) === Quote) input.advance()
      return
    }
  }
}

function tokenString(input: InputStream) {
  input.advance(2)
  let depth = 1
  while (input.next >= 0) {
    const c = input.next,
      second = input.peek(1)
    if (c === Slash && (second === Star || second === Plus)) comment(input, second)
    else if (c === Slash && second === Slash) {
      while (next(input) >= 0 && !lineBreak(input.next)) input.advance()
    } else if (c === Q && second === Quote) delimited(input)
    else if ((c === R || c === X) && second === Quote) {
      input.advance()
      quoted(input, Quote, true)
    } else if (c === Quote || c === Tick || c === Backtick) quoted(input, c, c === Backtick)
    else if (identifierStart(input)) identifier(input)
    else {
      input.advance()
      if (c === OpenBrace) depth++
      if (c === CloseBrace && --depth === 0) return
    }
  }
}

function numberLiteral(input: InputStream) {
  const hex = char(input) === '0' && /x/iu.test(char(input, 1))
  const binary = char(input) === '0' && /b/iu.test(char(input, 1))
  const digits = hex ? /[\da-f_]/iu : /[\d_]/u
  if (hex || binary) input.advance(2)
  while (digits.test(char(input))) input.advance()
  if (
    input.next === Dot &&
    input.peek(1) !== Dot &&
    !binary &&
    (hex ? /[\da-f]/iu.test(char(input, 1)) : !identifierStart(input, 1))
  ) {
    input.advance()
    while (digits.test(char(input))) input.advance()
  }
  if ((hex ? /p/iu : /e/iu).test(char(input))) {
    input.advance()
    if (/[+-]/u.test(char(input))) input.advance()
    while (/[\d_]/u.test(char(input))) input.advance()
  }
  if (/u/iu.test(char(input))) input.advance()
  if (/[LfF]/u.test(char(input))) input.advance()
  if (/[uUi]/u.test(char(input))) input.advance()
  input.acceptToken(terms.Number)
}

export const literals: ExternalTokenizer = new ExternalTokenizer((input) => {
  const c = input.next
  if (
    c === Exclamation &&
    char(input, 1) === 'i' &&
    /[ns]/u.test(char(input, 2)) &&
    !identifierContinue(input, 3)
  ) {
    input.advance(3)
    input.acceptToken(terms.NegatedOperator)
    return
  }
  if (c === Slash) {
    const mark = input.peek(1)
    if (mark !== Star && mark !== Plus) return
    comment(input, mark)
    input.acceptToken(terms.BlockComment)
    return
  }
  if ((c >= Zero && c <= Nine) || (c === Dot && /\d/u.test(char(input, 1)))) {
    numberLiteral(input)
    return
  }
  if (c === Q && input.peek(1) === OpenBrace) tokenString(input)
  else if (c === Q && input.peek(1) === Quote) delimited(input)
  else if ((c === R || c === X) && input.peek(1) === Quote) {
    input.advance()
    quoted(input, Quote, true)
  } else if (c === Quote || c === Tick || c === Backtick) quoted(input, c, c === Backtick)
  else return
  if (c !== Tick && /[cwd]/u.test(char(input))) input.advance()
  input.acceptToken(c === Tick ? terms.Character : terms.String)
})

export const depth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(value, term) {
    return term === terms.openBrace ? value + 1 : value
  },
  reduce(value, term) {
    return term === terms.Block ? value - 1 : value
  },
  hash: (value) => value * 0x10000,
})
