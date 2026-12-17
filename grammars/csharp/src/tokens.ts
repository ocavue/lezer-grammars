import { trackNestingWith, type Nested } from '@lezer-grammars/nesting'
import type { InputStream, Stack } from '@lezer/lr'
import { type ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  APOSTROPHE,
  ASTERISK,
  AT,
  BACKSLASH,
  BAR,
  CARET,
  COLON,
  COMMA,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  GREATER_THAN,
  HASH,
  LEFT_BRACE,
  LEFT_BRACKET,
  LEFT_PAREN,
  LESS_THAN,
  LOWER_A,
  LOWER_U,
  LOWER_X,
  LOWER_Z,
  NEWLINE,
  NINE,
  QUESTION,
  RIGHT_BRACE,
  RIGHT_BRACKET,
  RIGHT_PAREN,
  SEMICOLON,
  SLASH,
  SPACE,
  TAB,
  CARRIAGE_RETURN,
  TILDE,
  UNDERSCORE,
  UPPER_A,
  UPPER_F,
  UPPER_U,
  UPPER_Z,
  ZERO,
  LOWER_F,
  EIGHT,
  LATIN_START,
  BYTE_ORDER_MARK,
  MICRO,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isIdentifierStart(char: number): boolean {
  return (
    char === UNDERSCORE ||
    (char >= UPPER_A && char <= UPPER_Z) ||
    (char >= LOWER_A && char <= LOWER_Z) ||
    char === MICRO ||
    (char >= LATIN_START && char !== BYTE_ORDER_MARK)
  )
}

function isIdentifierChar(char: number): boolean {
  return isIdentifierStart(char) || (char >= ZERO && char <= NINE)
}

function isDigit(char: number): boolean {
  return char >= ZERO && char <= NINE
}

function isHex(char: number): boolean {
  return (
    isDigit(char) || (char >= UPPER_A && char <= UPPER_F) || (char >= LOWER_A && char <= LOWER_F)
  )
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === NEWLINE || char === CARRIAGE_RETURN
}

function skipSpace(input: InputStream, offset: number): number {
  while (isSpace(peek(input, offset))) offset++
  return offset
}

function readWord(input: InputStream, offset: number): string {
  let word = ''
  while (isIdentifierChar(peek(input, offset)) && word.length < 12) {
    word += String.fromCharCode(peek(input, offset))
    offset++
  }
  return word
}

function wordEnd(input: InputStream, offset: number): number {
  if (peek(input, offset) === AT) offset++
  while (isIdentifierChar(peek(input, offset))) offset++
  return offset
}

function matchingParen(input: InputStream, offset: number): number {
  let depth = 0
  for (let i = offset; i < offset + 1000; i++) {
    const char = peek(input, i)
    if (char === LEFT_PAREN) depth++
    else if (char === RIGHT_PAREN) {
      depth--
      if (depth === 0) return i + 1
    } else if (char === -1 || char === SEMICOLON || char === LEFT_BRACE || char === RIGHT_BRACE) {
      return -1
    }
  }
  return -1
}

function isLambdaParams(input: InputStream, offset: number): boolean {
  const end = matchingParen(input, offset)
  if (end < 0) return false
  const after = skipSpace(input, end)
  return peek(input, after) === EQUALS && peek(input, after + 1) === GREATER_THAN
}

const castBlockers = new Set([
  'as',
  'is',
  'in',
  'and',
  'or',
  'not',
  'when',
  'switch',
  'with',
  'on',
  'equals',
  'by',
  'into',
  'ascending',
  'descending',
  'select',
  'where',
  'orderby',
])

const predefinedTypes = new Set([
  'bool',
  'byte',
  'sbyte',
  'char',
  'decimal',
  'double',
  'float',
  'int',
  'uint',
  'long',
  'ulong',
  'short',
  'ushort',
  'object',
  'string',
  'nint',
  'nuint',
])

function isCast(input: InputStream): boolean {
  let depth = 0
  let angle = 0
  let words = 0
  let firstWord = ''
  let lastWasWord = false
  let lastWasSuffix = false
  let generic = false
  let brackets = 0
  let i = 1
  while (true) {
    if (i > 300) return false
    const char = peek(input, i)
    if (isSpace(char)) {
      i++
      continue
    }
    if (isIdentifierStart(char) || char === AT) {
      if ((lastWasWord || lastWasSuffix) && depth === 0 && angle === 0) return false
      lastWasSuffix = false
      if (words === 0) firstWord = readWord(input, i)
      words++
      i = wordEnd(input, i)
      lastWasWord = true
      continue
    }
    lastWasWord = false
    lastWasSuffix = char === QUESTION || char === RIGHT_BRACKET || char === ASTERISK
    if (char === QUESTION && peek(input, i + 1) === QUESTION) return false
    if (char === LEFT_BRACKET) brackets++
    if (char === RIGHT_BRACKET) brackets--
    if (char === RIGHT_PAREN) {
      if (depth === 0) {
        i++
        break
      }
      depth--
      lastWasWord = depth === 0
    } else if (char === LEFT_PAREN) {
      depth++
    } else if (char === LESS_THAN) {
      angle++
      generic = true
    } else if (char === GREATER_THAN) {
      if (angle === 0) return false
      angle--
    } else if (char === COLON) {
      if (peek(input, i + 1) !== COLON) return false
      i++
    } else if (char === COMMA) {
      if (angle === 0 && depth === 0 && brackets === 0) return false
    } else if (
      char !== DOT &&
      char !== QUESTION &&
      char !== LEFT_BRACKET &&
      char !== RIGHT_BRACKET &&
      char !== ASTERISK
    ) {
      return false
    }
    i++
  }
  if (words === 0 || angle !== 0) return false
  if (words === 1 && predefinedTypes.has(firstWord)) return true
  const after = skipSpace(input, i)
  const next = peek(input, after)
  if (isIdentifierStart(next)) return !castBlockers.has(readWord(input, after))
  if (next === EXCLAMATION) return peek(input, after + 1) !== EQUALS
  return (
    isDigit(next) ||
    next === LEFT_PAREN ||
    next === DOUBLE_QUOTE ||
    next === APOSTROPHE ||
    next === AT ||
    next === DOLLAR ||
    next === TILDE ||
    (next === LEFT_BRACKET && (generic || peek(input, i - 2) === RIGHT_BRACKET))
  )
}

function isTypeArguments(input: InputStream): boolean {
  let depth = 1
  let parens = 0
  let i = 1
  while (true) {
    if (i > 300) return false
    const char = peek(input, i)
    if (isSpace(char)) {
      i++
      continue
    }
    if (isIdentifierStart(char) || char === AT) {
      i = wordEnd(input, i)
      continue
    }
    if (char === LESS_THAN) depth++
    else if (char === GREATER_THAN) {
      if (parens > 0) return false
      depth--
      if (depth === 0) {
        i++
        break
      }
    } else if (char === LEFT_PAREN) parens++
    else if (char === RIGHT_PAREN) {
      if (parens === 0) return false
      parens--
    } else if (char === COLON) {
      if (peek(input, i + 1) !== COLON) return false
      i++
    } else if (
      char !== COMMA &&
      char !== DOT &&
      char !== QUESTION &&
      char !== LEFT_BRACKET &&
      char !== RIGHT_BRACKET &&
      char !== ASTERISK
    ) {
      return false
    }
    i++
  }
  const after = skipSpace(input, i)
  const next = peek(input, after)
  if (isIdentifierStart(next) || next === AT) return true
  if (next === EQUALS || next === EXCLAMATION) return peek(input, after + 1) === EQUALS
  return (
    next === -1 ||
    next === LEFT_PAREN ||
    next === RIGHT_PAREN ||
    next === RIGHT_BRACKET ||
    next === RIGHT_BRACE ||
    next === LEFT_BRACE ||
    next === COLON ||
    next === SEMICOLON ||
    next === COMMA ||
    next === DOT ||
    next === QUESTION ||
    next === BAR ||
    next === CARET ||
    next === AMPERSAND ||
    next === LEFT_BRACKET
  )
}

function isNullable(input: InputStream): boolean {
  let after = skipSpace(input, 1)
  const next = peek(input, after)
  if (
    next === -1 ||
    next === QUESTION ||
    next === COMMA ||
    next === RIGHT_PAREN ||
    next === GREATER_THAN ||
    next === RIGHT_BRACKET ||
    next === SEMICOLON ||
    next === LEFT_BRACE ||
    next === RIGHT_BRACE
  ) {
    return true
  }
  if (!isIdentifierStart(next) && next !== AT) return false
  after = skipSpace(input, wordEnd(input, after))
  const following = peek(input, after)
  if (following === EQUALS) {
    const second = peek(input, after + 1)
    return second !== EQUALS && second !== GREATER_THAN
  }
  if (following === LEFT_PAREN) {
    const end = matchingParen(input, after)
    if (end < 0) return false
    const next2 = skipSpace(input, end)
    const char2 = peek(input, next2)
    return char2 === LEFT_BRACE || (char2 === EQUALS && peek(input, next2 + 1) === GREATER_THAN)
  }
  if (isIdentifierStart(following)) return readWord(input, after) === 'in'
  return following === SEMICOLON || following === COMMA || following === RIGHT_PAREN
}

function followsTypeSuffix(input: InputStream): boolean {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  const before = peek(input, offset)
  if (before === GREATER_THAN) return true
  if (before !== RIGHT_BRACKET) return false
  offset--
  while (peek(input, offset) === COMMA || isSpace(peek(input, offset))) offset--
  return peek(input, offset) === LEFT_BRACKET
}

function precededByWhen(input: InputStream, offset: number): boolean {
  while (isSpace(peek(input, offset))) offset--
  let word = ''
  while (isIdentifierChar(peek(input, offset)) && word.length < 5) {
    word = String.fromCharCode(peek(input, offset)) + word
    offset--
  }
  return word === 'when' && !isIdentifierChar(peek(input, offset))
}

function followsWhen(input: InputStream): boolean {
  if (precededByWhen(input, -1)) return true
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  while (isIdentifierChar(peek(input, offset)) || peek(input, offset) === DOT) offset--
  return isSpace(peek(input, offset)) && precededByWhen(input, offset)
}

export const punctuationTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next === LESS_THAN) {
      const second = peek(input, 1)
      if (second === LESS_THAN || second === EQUALS) return
      const generic = stack.canShift(terms.typeArgsOpen)
      const less = stack.canShift(terms.lessThan)
      if (generic && (!less || isTypeArguments(input))) input.acceptToken(terms.typeArgsOpen, 1)
      else if (less) input.acceptToken(terms.lessThan, 1)
    } else if (next === LEFT_PAREN) {
      if (stack.canShift(terms.lambdaOpen) && !followsWhen(input) && isLambdaParams(input, 0)) {
        input.acceptToken(terms.lambdaOpen, 1)
      } else if (stack.canShift(terms.castOpen) && isCast(input)) {
        input.acceptToken(terms.castOpen, 1)
      }
    } else if (next === CARET) {
      if (peek(input, 1) === EQUALS) return
      let before = -1
      while (isSpace(peek(input, before))) before--
      const hat = stack.canShift(terms.indexHat)
      if (hat && (peek(input, before) === DOT || !stack.canShift(terms.xorOperator))) {
        input.acceptToken(terms.indexHat, 1)
      } else if (stack.canShift(terms.xorOperator)) {
        input.acceptToken(terms.xorOperator, 1)
      }
    } else if (next === QUESTION) {
      const second = peek(input, 1)
      if (second === QUESTION) return
      const after = skipSpace(input, 1)
      if (
        peek(input, after) === DOT &&
        peek(input, after + 1) !== DOT &&
        !isDigit(peek(input, after + 1))
      ) {
        input.acceptToken(terms.nullDot, after + 1)
        return
      }
      const nullable = stack.canShift(terms.nullableMark)
      const conditional = stack.canShift(terms.conditionalMark)
      if (second === LEFT_BRACKET) {
        const inside = peek(input, skipSpace(input, 2))
        if (nullable && (!conditional || inside === RIGHT_BRACKET || inside === COMMA)) {
          input.acceptToken(terms.nullableMark, 1)
        }
        return
      }
      if (nullable && (!conditional || isNullable(input))) {
        input.acceptToken(terms.nullableMark, 1)
      } else if (conditional && !(followsTypeSuffix(input) && isNullable(input))) {
        input.acceptToken(terms.conditionalMark, 1)
      }
    }
  },
  { contextual: true },
)

const contextualKeywords = new Map<string, number>([
  ['add', terms.addKeyword],
  ['alias', terms.aliasKeyword],
  ['allows', terms.allowsKeyword],
  ['and', terms.andKeyword],
  ['ascending', terms.ascendingKeyword],
  ['async', terms.asyncKeyword],
  ['await', terms.awaitKeyword],
  ['by', terms.byKeyword],
  ['descending', terms.descendingKeyword],
  ['dynamic', terms.dynamicKeyword],
  ['equals', terms.equalsKeyword],
  ['file', terms.fileKeyword],
  ['from', terms.fromKeyword],
  ['get', terms.getKeyword],
  ['global', terms.globalKeyword],
  ['group', terms.groupKeyword],
  ['init', terms.initKeyword],
  ['into', terms.intoKeyword],
  ['join', terms.joinKeyword],
  ['let', terms.letKeyword],
  ['not', terms.notKeyword],
  ['on', terms.onKeyword],
  ['or', terms.orKeyword],
  ['orderby', terms.orderbyKeyword],
  ['partial', terms.partialKeyword],
  ['record', terms.recordKeyword],
  ['remove', terms.removeKeyword],
  ['required', terms.requiredKeyword],
  ['scoped', terms.scopedKeyword],
  ['select', terms.selectKeyword],
  ['set', terms.setKeyword],
  ['var', terms.varKeyword],
  ['when', terms.whenKeyword],
  ['where', terms.whereKeyword],
  ['with', terms.withKeyword],
  ['yield', terms.yieldKeyword],
  ['_', terms.discard],
])

const modifierLike = new Set(['partial', 'record', 'required', 'file', 'scoped'])

const patternEnders = new Set([
  EQUALS,
  COMMA,
  RIGHT_PAREN,
  SEMICOLON,
  COLON,
  RIGHT_BRACE,
  RIGHT_BRACKET,
  DOT,
])

function acceptsKeyword(input: InputStream, word: string, end: number): boolean {
  const after = skipSpace(input, end)
  const next = peek(input, after)
  if (word === 'var') return isIdentifierStart(next) || next === AT || next === LEFT_PAREN
  if (word === 'dynamic') {
    if (next === RIGHT_PAREN) {
      const following = peek(input, skipSpace(input, after + 1))
      return isIdentifierStart(following) || following === LEFT_PAREN || following === AT
    }
    if (next === LEFT_PAREN) return isLambdaParams(input, after)
    return (
      next !== DOT &&
      next !== EQUALS &&
      next !== SEMICOLON &&
      next !== RIGHT_BRACE &&
      next !== RIGHT_BRACKET &&
      next !== COLON
    )
  }
  if (modifierLike.has(word)) return isIdentifierStart(next) || next === AT
  if (word === 'async') {
    if (next === LEFT_PAREN) return isLambdaParams(input, after)
    return isIdentifierStart(next) || next === AT || next === HASH || next === SLASH
  }
  if (word === 'await') {
    return (
      isIdentifierStart(next) ||
      isDigit(next) ||
      next === AT ||
      next === LEFT_PAREN ||
      next === DOUBLE_QUOTE ||
      next === APOSTROPHE ||
      next === DOLLAR ||
      next === LEFT_BRACKET
    )
  }
  if (word === 'yield') {
    const following = readWord(input, after)
    return following === 'return' || following === 'break'
  }
  if (word === 'global') return readWord(input, after) === 'using'
  if (word === 'from') {
    if (!isIdentifierStart(next) && next !== AT) return false
    const following = peek(input, skipSpace(input, wordEnd(input, after)))
    return isIdentifierStart(following) || following === AT
  }
  if (word === 'with') return next === LEFT_BRACE
  if (word === '_')
    return (
      next !== DOT &&
      next !== LEFT_PAREN &&
      next !== LESS_THAN &&
      next !== LEFT_BRACKET &&
      next !== LEFT_BRACE
    )
  if (word === 'and' || word === 'or' || word === 'not' || word === 'when') {
    if (next === EQUALS) return peek(input, after + 1) === GREATER_THAN && word !== 'when'
    return !patternEnders.has(next)
  }
  return true
}

export const contextualKeywordTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!isIdentifierStart(input.next)) return
    const word = readWord(input, 0)
    const term = contextualKeywords.get(word)
    if (term === undefined || isIdentifierChar(peek(input, word.length))) return
    if (!stack.canShift(term)) return
    if (acceptsKeyword(input, word, word.length)) input.acceptToken(term, word.length)
  },
  { contextual: true },
)

function lineStart(input: InputStream, offset: number): number {
  while (
    peek(input, offset - 1) === SPACE ||
    peek(input, offset - 1) === TAB ||
    peek(input, offset - 1) === BYTE_ORDER_MARK
  ) {
    offset--
  }
  return offset
}

function atLineStart(input: InputStream, offset: number): boolean {
  const before = peek(input, lineStart(input, offset) - 1)
  return before === NEWLINE || before === CARRIAGE_RETURN || before === -1
}

function directiveName(input: InputStream, offset: number): string {
  return readWord(input, skipInlineSpace(input, offset + 1))
}

function skipInlineSpace(input: InputStream, offset: number): number {
  while (peek(input, offset) === SPACE || peek(input, offset) === TAB) offset++
  return offset
}

function followsElseDirective(input: InputStream): boolean {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  if (peek(input, offset) === -1) return false
  let start = offset
  while (peek(input, start - 1) !== NEWLINE && peek(input, start - 1) !== -1) start--
  start = skipInlineSpace(input, start)
  if (peek(input, start) !== HASH) return false
  const name = directiveName(input, start)
  return name === 'else' || name === 'elif'
}

function isBranchEnd(input: InputStream): boolean {
  const name = directiveName(input, 0)
  return name === 'endif' || name === 'else' || name === 'elif'
}

function disabledLength(input: InputStream): number {
  let depth = 0
  let offset = 0
  while (true) {
    const first = skipInlineSpace(input, offset)
    if (peek(input, first) === HASH) {
      const name = directiveName(input, first)
      if (name === 'if') depth++
      else if (name === 'endif' || name === 'else' || name === 'elif') {
        if (depth === 0) return first
        if (name === 'endif') depth--
      }
    }
    while (peek(input, offset) !== NEWLINE && peek(input, offset) !== -1) offset++
    if (peek(input, offset) === -1) return offset
    offset++
  }
}

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const next = input.next
  if (next === -1) return
  if (
    atLineStart(input, 0) &&
    followsElseDirective(input) &&
    !(next === HASH && isBranchEnd(input))
  ) {
    const length = disabledLength(input)
    if (length > 0) {
      input.acceptToken(terms.DisabledText, length)
      return
    }
  }
  if (next === HASH) {
    if (!atLineStart(input, 0)) return
    let length = 1
    while (peek(input, length) !== NEWLINE && peek(input, length) !== -1) length++
    input.acceptToken(terms.PreprocessorDirective, length)
    return
  }
  if (next !== SLASH) return
  const second = peek(input, 1)
  if (second === SLASH) {
    const doc = peek(input, 2) === SLASH && peek(input, 3) !== SLASH
    let length = 2
    while (peek(input, length) !== NEWLINE && peek(input, length) !== -1) length++
    input.acceptToken(doc ? terms.DocComment : terms.LineComment, length)
    return
  }
  if (second !== ASTERISK) return
  let length = 2
  while (true) {
    const char = peek(input, length)
    if (char === -1) break
    if (char === ASTERISK && peek(input, length + 1) === SLASH) {
      length += 2
      break
    }
    length++
  }
  input.acceptToken(terms.BlockComment, length)
})

class RawFrame {
  dollars: number
  quotes: number
  parent: RawFrame | null
  hash: number

  constructor(dollars: number, quotes: number, parent: RawFrame | null) {
    this.dollars = dollars
    this.quotes = quotes
    this.parent = parent
    this.hash = ((parent ? parent.hash : 0) * 31 + dollars * 64 + quotes) % 1_000_000_007
  }
}

function countRun(input: InputStream, offset: number, char: number): number {
  let length = 0
  while (peek(input, offset + length) === char) length++
  return length
}

export const rawStringContext: ContextTracker<Nested<RawFrame | null>> =
  trackNestingWith<RawFrame | null>(
    { openers: ['(', '[', '{', '?['], closers: [')', ']', '}'], recovery: true },
    {
      start: null,
      shift(context, term, _stack, input) {
        if (term === terms.rawInterpolatedStart) {
          const dollars = countRun(input, 0, DOLLAR)
          return new RawFrame(dollars, countRun(input, dollars, DOUBLE_QUOTE), context)
        }
        if (term === terms.rawEnd) return context ? context.parent : null
        return context
      },
      hash: (context) => (context ? context.hash : 0),
    },
  )

export const rawStringTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const dollars = countRun(input, 0, DOLLAR)
  const quotes = countRun(input, dollars, DOUBLE_QUOTE)
  if (quotes < 3) return
  if (dollars > 0) {
    input.acceptToken(terms.rawInterpolatedStart, dollars + quotes)
    return
  }
  let length = quotes
  while (true) {
    const char = peek(input, length)
    if (char === -1) break
    if (char === DOUBLE_QUOTE) {
      const run = countRun(input, length, DOUBLE_QUOTE)
      length += run
      if (run >= quotes) break
    } else {
      length++
    }
  }
  input.acceptToken(terms.RawString, length + utf8Suffix(input, length))
})

function escapeLength(input: InputStream): number {
  const next = peek(input, 1)
  if (next === -1 || next === NEWLINE) return 1
  let max = 0
  if (next === LOWER_X) max = 4
  else if (next === LOWER_U) max = 4
  else if (next === UPPER_U) max = 8
  let length = 2
  while (length < max + 2 && isHex(peek(input, length))) length++
  return length
}

function utf8Suffix(input: InputStream, offset: number): number {
  const char = peek(input, offset)
  return (char === LOWER_U || char === UPPER_U) && peek(input, offset + 1) === EIGHT ? 2 : 0
}

function endString(input: InputStream, term: number): void {
  input.acceptToken(term, 1 + utf8Suffix(input, 1))
}

function regularString(
  input: InputStream,
  content: number,
  end: number,
  interpolated: boolean,
): void {
  let length = 0
  while (true) {
    const char = peek(input, length)
    if (char === -1 || char === NEWLINE || char === DOUBLE_QUOTE || char === BACKSLASH) break
    if (interpolated && (char === LEFT_BRACE || char === RIGHT_BRACE)) break
    length++
  }
  if (length > 0) {
    input.acceptToken(content, length)
    return
  }
  const next = input.next
  if (next === DOUBLE_QUOTE) endString(input, end)
  else if (next === BACKSLASH) input.acceptToken(terms.Escape, escapeLength(input))
  else if (next === LEFT_BRACE) {
    if (peek(input, 1) === LEFT_BRACE) input.acceptToken(terms.Escape, 2)
    else input.acceptToken(terms.interpolationStart, 1)
  } else if (next === RIGHT_BRACE) {
    input.acceptToken(
      peek(input, 1) === RIGHT_BRACE ? terms.Escape : content,
      peek(input, 1) === RIGHT_BRACE ? 2 : 1,
    )
  } else input.acceptToken(end, 0)
}

function verbatimString(
  input: InputStream,
  content: number,
  end: number,
  interpolated: boolean,
): void {
  let length = 0
  while (true) {
    const char = peek(input, length)
    if (char === -1 || char === DOUBLE_QUOTE) break
    if (interpolated && (char === LEFT_BRACE || char === RIGHT_BRACE)) break
    length++
    if (char === NEWLINE) break
  }
  if (length > 0) {
    input.acceptToken(content, length)
    return
  }
  const next = input.next
  if (next === DOUBLE_QUOTE) {
    if (peek(input, 1) === DOUBLE_QUOTE) input.acceptToken(terms.Escape, 2)
    else endString(input, end)
  } else if (next === LEFT_BRACE) {
    if (peek(input, 1) === LEFT_BRACE) input.acceptToken(terms.Escape, 2)
    else input.acceptToken(terms.interpolationStart, 1)
  } else if (next === RIGHT_BRACE) {
    input.acceptToken(
      peek(input, 1) === RIGHT_BRACE ? terms.Escape : content,
      peek(input, 1) === RIGHT_BRACE ? 2 : 1,
    )
  } else input.acceptToken(end, 0)
}

function rawString(input: InputStream, frame: RawFrame): void {
  let length = 0
  while (true) {
    const char = peek(input, length)
    if (char === -1) break
    if (char === DOUBLE_QUOTE) {
      const run = countRun(input, length, DOUBLE_QUOTE)
      if (run >= frame.quotes) {
        if (length === 0) input.acceptToken(terms.rawEnd, run + utf8Suffix(input, run))
        break
      }
      length += run
      continue
    }
    if (char === LEFT_BRACE) {
      const run = countRun(input, length, LEFT_BRACE)
      if (run >= frame.dollars) {
        length += run - frame.dollars
        if (length === 0) input.acceptToken(terms.rawInterpolationStart, frame.dollars)
        break
      }
      length += run
      continue
    }
    length++
    if (char === NEWLINE) break
  }
  if (length > 0) input.acceptToken(terms.rawContent, length)
  else if (peek(input, 0) === -1) input.acceptToken(terms.rawEnd, 0)
}

function formatSpecifier(input: InputStream, raw: boolean): void {
  let length = 1
  while (true) {
    const char = peek(input, length)
    if (char === -1 || char === RIGHT_BRACE || char === NEWLINE) break
    if (!raw && char === DOUBLE_QUOTE) break
    length++
  }
  input.acceptToken(terms.FormatSpecifier, length)
}

function currentFrame(stack: Stack): RawFrame | null {
  return (stack.context as Nested<RawFrame | null>).value
}

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next === RIGHT_BRACE) {
      if (stack.canShift(terms.interpolationEnd)) {
        input.acceptToken(terms.interpolationEnd, 1)
        return
      }
      const frame = currentFrame(stack)
      if (frame && stack.canShift(terms.rawInterpolationEnd)) {
        if (countRun(input, 0, RIGHT_BRACE) >= frame.dollars) {
          input.acceptToken(terms.rawInterpolationEnd, frame.dollars)
        }
        return
      }
    }
    if (next === COLON && peek(input, 1) !== COLON && stack.canShift(terms.FormatSpecifier)) {
      formatSpecifier(input, !stack.canShift(terms.interpolationEnd))
      return
    }
    if (stack.canShift(terms.stringEnd)) {
      regularString(input, terms.stringContent, terms.stringEnd, false)
    } else if (stack.canShift(terms.interpolatedEnd)) {
      regularString(input, terms.interpolatedContent, terms.interpolatedEnd, true)
    } else if (stack.canShift(terms.verbatimEnd)) {
      verbatimString(input, terms.verbatimContent, terms.verbatimEnd, false)
    } else if (stack.canShift(terms.verbatimInterpolatedEnd)) {
      verbatimString(input, terms.verbatimInterpolatedContent, terms.verbatimInterpolatedEnd, true)
    } else if (stack.canShift(terms.rawEnd)) {
      const frame = currentFrame(stack)
      if (frame) rawString(input, frame)
    }
  },
  { contextual: true },
)
