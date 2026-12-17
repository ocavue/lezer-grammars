import { trackNestingWith, type Nested } from '@lezer-grammars/nesting'
import type { InputStream, Stack } from '@lezer/lr'
import { type ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  ASTERISK,
  AT,
  BACKSLASH,
  BACKTICK,
  BANG,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARET,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DIGIT_0,
  DIGIT_9,
  DOLLAR,
  DOT,
  EQUALS,
  FORM_FEED,
  GREATER_THAN,
  HASH,
  LEFT_ARROW,
  LESS_THAN,
  LOWER_A,
  LOWER_U,
  LOWER_Z,
  NEWLINE,
  NON_ASCII,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  PIPE,
  PLUS,
  QUESTION,
  QUOTE,
  RIGHT_DOUBLE_ARROW,
  SEMICOLON,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
} from './unicode.ts'

const BASE = 0
const INDENT = 1
const BRACKET = 2

class Frame {
  parent: Frame | null
  indent: number
  kind: number
  guard: boolean
  hash: number

  constructor(parent: Frame | null, indent: number, kind: number, guard: boolean) {
    this.parent = parent
    this.indent = indent
    this.kind = kind
    this.guard = guard
    this.hash =
      ((parent ? parent.hash : 0) * 33 + indent * 6 + kind * 2 + (guard ? 1 : 0) + 1) %
      2_147_483_647
  }
}

function setGuard(context: Frame, guard: boolean): Frame {
  if (context.guard === guard) return context
  return new Frame(context.parent, context.indent, context.kind, guard)
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isLineBreak(c: number): boolean {
  return c === NEWLINE || c === CARRIAGE_RETURN
}

function isSpace(c: number): boolean {
  return c === SPACE || c === TAB || c === FORM_FEED
}

const symbolPattern = /[\p{Sm}\p{So}]/u

function isOpChar(c: number): boolean {
  switch (c) {
    case BANG:
    case HASH:
    case PERCENT:
    case AMPERSAND:
    case ASTERISK:
    case PLUS:
    case DASH:
    case SLASH:
    case COLON:
    case LESS_THAN:
    case EQUALS:
    case GREATER_THAN:
    case QUESTION:
    case AT:
    case BACKSLASH:
    case CARET:
    case PIPE:
    case TILDE:
      return true
  }
  return c >= NON_ASCII && symbolPattern.test(String.fromCodePoint(c))
}

function isIdentifierStart(c: number): boolean {
  return (
    (c >= LOWER_A && c <= LOWER_Z) ||
    (c >= UPPER_A && c <= UPPER_Z) ||
    c === UNDERSCORE ||
    c === DOLLAR ||
    (c >= NON_ASCII && !isOpChar(c))
  )
}

function isIdentifierChar(c: number): boolean {
  return isIdentifierStart(c) || (c >= DIGIT_0 && c <= DIGIT_9)
}

function charLength(c: number): number {
  return c > 0xffff ? 2 : 1
}

function readWord(input: InputStream, offset: number): string {
  let word = ''
  for (let c = peek(input, offset); isIdentifierChar(c); c = peek(input, offset)) {
    word += String.fromCodePoint(c)
    offset += charLength(c)
  }
  return word
}

function skipSpaces(input: InputStream, offset: number): number {
  while (isSpace(peek(input, offset))) offset++
  return offset
}

function skipBlockComment(input: InputStream, offset: number): number {
  let depth = 0
  while (true) {
    const c = peek(input, offset)
    if (c < 0) return offset
    if (c === SLASH && peek(input, offset + 1) === ASTERISK) {
      depth++
      offset += 2
    } else if (c === ASTERISK && peek(input, offset + 1) === SLASH) {
      depth--
      offset += 2
      if (depth === 0) return offset
    } else {
      offset++
    }
  }
}

function skipInlineTrivia(input: InputStream, offset: number): number {
  while (true) {
    offset = skipSpaces(input, offset)
    if (peek(input, offset) !== SLASH || peek(input, offset + 1) !== ASTERISK) return offset
    const end = skipBlockComment(input, offset)
    for (let i = offset; i < end; i++) {
      if (isLineBreak(peek(input, i))) return offset
    }
    offset = end
  }
}

function atLineEnd(input: InputStream, offset: number): boolean {
  offset = skipInlineTrivia(input, offset)
  const c = peek(input, offset)
  return (
    c < 0 ||
    isLineBreak(c) ||
    (c === SLASH && (peek(input, offset + 1) === SLASH || peek(input, offset + 1) === ASTERISK))
  )
}

function codeAfterComments(input: InputStream, offset: number): number {
  while (true) {
    offset = skipSpaces(input, offset)
    const c = peek(input, offset)
    if (isLineBreak(c)) offset++
    else if (c === SLASH && peek(input, offset + 1) === ASTERISK)
      offset = skipBlockComment(input, offset)
    else if (c === SLASH && peek(input, offset + 1) === SLASH) {
      while (peek(input, offset) >= 0 && !isLineBreak(peek(input, offset))) offset++
    } else return c
  }
}

function bracketIndent(input: InputStream, context: Frame): number {
  let offset = skipSpaces(input, 1)
  if (!isLineBreak(peek(input, offset))) {
    if (peek(input, 0) !== BRACE_OPEN || readWord(input, offset) !== 'case')
      return regionIndent(context)
    while (peek(input, offset) >= 0 && !isLineBreak(peek(input, offset))) offset++
    if (peek(input, offset) < 0) return regionIndent(context)
  }
  while (true) {
    offset += lineBreakLength(input, offset)
    const start = offset
    offset = skipSpaces(input, offset)
    if (!isLineBreak(peek(input, offset))) return offset - start
  }
}

function readOperator(input: InputStream, offset: number): string {
  let text = ''
  while (true) {
    const c = peek(input, offset)
    if (!isOpChar(c)) break
    if (c === SLASH) {
      const next = peek(input, offset + 1)
      if (next === SLASH || next === ASTERISK) break
    }
    text += String.fromCodePoint(c)
    offset += charLength(c)
  }
  return text
}

function skipString(input: InputStream, offset: number): number {
  if (peek(input, offset + 1) === QUOTE && peek(input, offset + 2) === QUOTE) {
    offset += 3
    while (true) {
      const c = peek(input, offset)
      if (c < 0) return offset
      if (c === QUOTE && peek(input, offset + 1) === QUOTE && peek(input, offset + 2) === QUOTE) {
        offset += 3
        while (peek(input, offset) === QUOTE) offset++
        return offset
      }
      offset++
    }
  }
  offset++
  while (true) {
    const c = peek(input, offset)
    if (c < 0 || isLineBreak(c)) return offset
    offset++
    if (c === QUOTE) return offset
    if (c === BACKSLASH && peek(input, offset) >= 0) offset++
  }
}

const MAX_SCAN_CHARS = 8000

function matchingClose(input: InputStream, offset: number): number {
  let depth = 0
  const limit = offset + MAX_SCAN_CHARS
  while (offset < limit) {
    const c = peek(input, offset)
    if (c < 0) return -1
    if (c === PAREN_OPEN || c === BRACKET_OPEN || c === BRACE_OPEN) {
      depth++
      offset++
    } else if (c === PAREN_CLOSE || c === BRACKET_CLOSE || c === BRACE_CLOSE) {
      depth--
      offset++
      if (depth === 0) return offset
    } else if (c === QUOTE) {
      offset = skipString(input, offset)
    } else if (c === SINGLE_QUOTE && peek(input, offset + 2) === SINGLE_QUOTE) {
      offset += 3
    } else if (c === SLASH && peek(input, offset + 1) === SLASH) {
      while (peek(input, offset) >= 0 && !isLineBreak(peek(input, offset))) offset++
    } else if (c === SLASH && peek(input, offset + 1) === ASTERISK) {
      offset = skipBlockComment(input, offset)
    } else {
      offset++
    }
  }
  return -1
}

function isArrow(text: string): boolean {
  return text === '=>' || text === '?=>' || text === RIGHT_DOUBLE_ARROW
}

const continuationWords = new Set([
  'with',
  'extends',
  'derives',
  'catch',
  'finally',
  'else',
  'then',
  'yield',
  'match',
  'forSome',
])

function continuesLine(
  input: InputStream,
  offset: number,
  indent: number,
  region: number,
): boolean {
  const c = peek(input, offset)
  switch (c) {
    case DOT: {
      const next = peek(input, offset + 1)
      return next < DIGIT_0 || next > DIGIT_9
    }
    case PAREN_CLOSE:
    case BRACKET_CLOSE:
    case BRACE_CLOSE:
    case BRACE_OPEN:
    case COMMA:
      return true
    case PAREN_OPEN:
    case BRACKET_OPEN:
      return indent > region
  }
  if (isOpChar(c)) {
    if (c === AT) return false
    const text = readOperator(input, offset)
    if (text === '=' || text === ':' || text === '<-' || text === '#' || isArrow(text)) return true
    if (text === LEFT_ARROW) return true
    const after = peek(input, offset + text.length)
    return isSpace(after) && !atLineEnd(input, offset + text.length)
  }
  return continuationWords.has(readWord(input, offset))
}

function lineBreakLength(input: InputStream, offset: number): number {
  return peek(input, offset) === CARRIAGE_RETURN && peek(input, offset + 1) === NEWLINE ? 2 : 1
}

function regionIndent(context: Frame): number {
  return context.kind === BASE ? 0 : context.indent
}

function closes(stack: Stack, c: number): boolean {
  switch (c) {
    case PAREN_CLOSE:
      return stack.canShift(terms.parenClose)
    case BRACKET_CLOSE:
      return stack.canShift(terms.bracketClose)
    case BRACE_CLOSE:
      return stack.canShift(terms.braceClose)
    case COMMA:
      return stack.canShift(terms.comma)
  }
  return false
}

export const newlines: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const context = (stack.context as Nested<Frame>).value
    const c = peek(input, 0)
    if (c < 0 || c === PAREN_CLOSE || c === BRACKET_CLOSE || c === BRACE_CLOSE || c === COMMA) {
      if (context.kind === INDENT && stack.canShift(terms.dedent) && !closes(stack, c)) {
        input.acceptToken(terms.dedent)
      }
      return
    }
    if (!isLineBreak(c)) return
    let offset = 0
    let start = 0
    let lines = 0
    while (true) {
      offset += lineBreakLength(input, offset)
      lines++
      start = offset
      offset = skipSpaces(input, offset)
      if (!isLineBreak(peek(input, offset))) break
    }
    const separated = lines > 1
    const next = peek(input, offset)
    if (next < 0) {
      if (context.kind === INDENT && stack.canShift(terms.dedent)) input.acceptToken(terms.dedent)
      return
    }
    const indent = offset - start
    const end = offset
    while (peek(input, offset) === SLASH && peek(input, offset + 1) === ASTERISK) {
      offset = skipSpaces(input, skipBlockComment(input, offset))
    }
    const code = peek(input, offset)
    if (code < 0 || isLineBreak(code) || (code === SLASH && peek(input, offset + 1) === SLASH)) {
      if (code >= 0 && codeAfterComments(input, offset) === BRACE_OPEN) {
        if (context.kind === INDENT && indent < context.indent && stack.canShift(terms.dedent)) {
          input.acceptToken(terms.dedent)
        } else if (stack.canShift(terms.semi)) {
          input.acceptToken(terms.semi, lineBreakLength(input, 0))
        }
      }
      return
    }
    if (context.kind === INDENT && indent < context.indent && stack.canShift(terms.dedent)) {
      input.acceptToken(terms.dedent)
      return
    }
    if (
      !(separated && code === BRACE_OPEN) &&
      continuesLine(input, offset, indent, regionIndent(context))
    )
      return
    if (indent > regionIndent(context) && stack.canShift(terms.indent)) {
      input.acceptToken(terms.indent, end)
      return
    }
    if (stack.canShift(terms.semi)) input.acceptToken(terms.semi, lineBreakLength(input, 0))
  },
  { contextual: true },
)

function isOpenBracket(term: number): boolean {
  return (
    term === terms.braceOpen ||
    term === terms.parenOpen ||
    term === terms.bracketOpen ||
    term === terms.ifOpen ||
    term === terms.whileOpen ||
    term === terms.forOpen ||
    term === terms.lambdaParen ||
    term === terms.annotParen ||
    term === terms.interpolationStart
  )
}

function isCloseBracket(term: number): boolean {
  return term === terms.braceClose || term === terms.parenClose || term === terms.bracketClose
}

function isBracketChar(c: number): boolean {
  return (
    c === PAREN_OPEN ||
    c === BRACKET_OPEN ||
    c === BRACE_OPEN ||
    c === DOLLAR ||
    c === PAREN_CLOSE ||
    c === BRACKET_CLOSE ||
    c === BRACE_CLOSE
  )
}

function popBracket(context: Frame): Frame {
  let frame: Frame | null = context
  while (frame && frame.kind === INDENT) frame = frame.parent
  if (!frame || frame.kind !== BRACKET || !frame.parent) return context
  return frame.parent
}

export const indentation: ContextTracker<Nested<Frame>> = trackNestingWith<Frame>(
  {
    openers: ['(', '[', '{', '${'],
    closers: [')', ']', '}'],
    recovery: true,
    emptyTokens: [terms.dedent],
  },
  {
    start: new Frame(null, 0, BASE, false),
    shift(context, term, stack, input) {
      if (term === terms.indent) {
        const end = stack.pos - input.pos
        let width = 0
        while (isSpace(peek(input, end - 1 - width))) width++
        const before = peek(input, end - 1 - width)
        if (!isLineBreak(before)) return context
        return new Frame(context, width, INDENT, false)
      }
      if (term === terms.dedent) {
        return context.kind === INDENT && context.parent ? context.parent : context
      }
      if (isOpenBracket(term)) {
        if (!isBracketChar(peek(input, 0))) return context
        return new Frame(context, bracketIndent(input, context), BRACKET, false)
      }
      if (isCloseBracket(term)) {
        if (!isBracketChar(peek(input, 0))) return context
        return popBracket(context)
      }
      if (term === terms.guardIf) return setGuard(context, true)
      if (
        term === terms.arrow ||
        term === terms.semi ||
        term === terms.leftArrow ||
        term === terms.eq
      ) {
        return setGuard(context, false)
      }
      return context
    },
    hash(context) {
      return context.hash
    },
  },
)

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (peek(input, 0) !== SLASH || peek(input, 1) !== ASTERISK) return
  const doc = peek(input, 2) === ASTERISK && peek(input, 3) !== SLASH
  input.acceptToken(doc ? terms.DocComment : terms.BlockComment, skipBlockComment(input, 0))
})

function quoteRun(input: InputStream): number {
  let count = 0
  while (peek(input, count) === QUOTE) count++
  return count
}

function escapeLength(input: InputStream): number {
  const c = peek(input, 1)
  if (c < 0 || isLineBreak(c)) return 1
  if (c !== LOWER_U) return 2
  let length = 2
  while (peek(input, length) === LOWER_U) length++
  for (let i = 0; i < 4 && /[0-9a-f]/i.test(String.fromCharCode(peek(input, length))); i++) {
    length++
  }
  return length
}

function dollarToken(input: InputStream): boolean {
  if (peek(input, 0) !== DOLLAR) return false
  const c = peek(input, 1)
  if (c === DOLLAR || c === QUOTE) {
    input.acceptToken(terms.Escape, 2)
    return true
  }
  if (c === BRACE_OPEN) {
    input.acceptToken(terms.interpolationStart, 2)
    return true
  }
  if (isIdentifierStart(c) && c !== DOLLAR) {
    input.acceptToken(terms.interpolationDollar, 1)
    return true
  }
  return false
}

function singleLineString(input: InputStream, end: number, interpolated: boolean): void {
  const c = peek(input, 0)
  if (c === QUOTE) {
    input.acceptToken(end, 1)
    return
  }
  if (c < 0 || isLineBreak(c)) {
    input.acceptToken(end)
    return
  }
  if (c === BACKSLASH) {
    input.acceptToken(terms.Escape, escapeLength(input))
    return
  }
  if (interpolated && dollarToken(input)) return
  let length = 0
  while (true) {
    const next = peek(input, length)
    if (next < 0 || next === QUOTE || next === BACKSLASH || isLineBreak(next)) break
    if (interpolated && next === DOLLAR && length > 0) break
    length++
  }
  if (length > 0) input.acceptToken(terms.stringContent, length)
}

function tripleString(input: InputStream, end: number, interpolated: boolean): void {
  const run = quoteRun(input)
  if (run === 3) {
    input.acceptToken(end, 3)
    return
  }
  if (run > 3) {
    input.acceptToken(terms.tripleContent, run - 3)
    return
  }
  if (interpolated && dollarToken(input)) return
  let length = 0
  while (true) {
    const next = peek(input, length)
    if (next < 0) break
    if (next === QUOTE && peek(input, length + 1) === QUOTE && peek(input, length + 2) === QUOTE) {
      break
    }
    if (interpolated && next === DOLLAR && length > 0) break
    length++
    if (next === NEWLINE) break
  }
  if (length > 0) input.acceptToken(terms.tripleContent, length)
}

export const stringTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.iStringStart)) {
      if (peek(input, 0) !== QUOTE) return
      if (quoteRun(input) >= 3) input.acceptToken(terms.iTripleStart, 3)
      else input.acceptToken(terms.iStringStart, 1)
    } else if (stack.canShift(terms.interpolationName)) {
      let length = 0
      for (let c = peek(input, 0); isIdentifierChar(c) && c !== DOLLAR; c = peek(input, length)) {
        length += charLength(c)
      }
      if (length > 0) input.acceptToken(terms.interpolationName, length)
    } else if (stack.canShift(terms.stringEnd)) {
      singleLineString(input, terms.stringEnd, false)
    } else if (stack.canShift(terms.tripleEnd)) {
      tripleString(input, terms.tripleEnd, false)
    } else if (stack.canShift(terms.iStringEnd)) {
      singleLineString(input, terms.iStringEnd, true)
    } else if (stack.canShift(terms.iTripleEnd)) {
      tripleString(input, terms.iTripleEnd, true)
    }
  },
  { contextual: true },
)

function followsScala3Condition(input: InputStream, offset: number, keyword: string): boolean {
  offset = skipInlineTrivia(input, offset)
  const c = peek(input, offset)
  if (!keyword) {
    const text = readOperator(input, offset)
    return text === '<-' || text === '=' || text === LEFT_ARROW
  }
  if (c === DOT) return true
  let depth = 0
  for (; ; offset++) {
    const next = peek(input, offset)
    if (next < 0) return false
    if (isLineBreak(next)) {
      if (depth > 0) continue
      while (isLineBreak(peek(input, offset)) || isSpace(peek(input, offset))) offset++
      return readWord(input, offset) === keyword
    }
    if (next === PAREN_OPEN || next === BRACKET_OPEN || next === BRACE_OPEN) depth++
    else if (next === PAREN_CLOSE || next === BRACKET_CLOSE || next === BRACE_CLOSE) {
      if (--depth < 0) return false
    } else if (next === QUOTE) {
      offset = skipString(input, offset) - 1
    } else if (next === SLASH && peek(input, offset + 1) === SLASH) {
      return false
    } else if (
      depth === 0 &&
      isIdentifierStart(next) &&
      !isIdentifierChar(peek(input, offset - 1))
    ) {
      const word = readWord(input, offset)
      if (word === keyword) return true
      if (word === 'else' || word === 'yield') return false
      offset += word.length - 1
    }
  }
}

export const brackets: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (peek(input, 0) !== PAREN_OPEN) return
    const before = peek(input, -1)
    if (stack.canShift(terms.annotParen) && !isSpace(before) && !isLineBreak(before)) {
      input.acceptToken(terms.annotParen, 1)
      return
    }
    const condition = stack.canShift(terms.ifOpen)
      ? 'then'
      : stack.canShift(terms.whileOpen)
        ? 'do'
        : stack.canShift(terms.forOpen)
          ? ''
          : null
    const lambda =
      stack.canShift(terms.lambdaParen) && !(stack.context as Nested<Frame>).value.guard
    if (condition === null && !lambda) return
    const end = matchingClose(input, 0)
    if (end < 0) return
    if (condition !== null) {
      if (followsScala3Condition(input, end, condition)) return
      const term =
        condition === 'then' ? terms.ifOpen : condition === 'do' ? terms.whileOpen : terms.forOpen
      input.acceptToken(term, 1)
      return
    }
    const after = skipSpaces(input, end)
    if (isArrow(readOperator(input, after))) input.acceptToken(terms.lambdaParen, 1)
  },
  { contextual: true },
)

function blockColonFollows(input: InputStream, offset: number): boolean {
  if (atLineEnd(input, offset)) return true
  offset = skipSpaces(input, offset)
  const c = peek(input, offset)
  if (c === PAREN_OPEN) {
    offset = matchingClose(input, offset)
    if (offset < 0) return false
  } else {
    const word = readWord(input, offset)
    if (!word) return false
    offset += word.length
  }
  offset = skipSpaces(input, offset)
  const text = readOperator(input, offset)
  return isArrow(text) && atLineEnd(input, offset + text.length)
}

function nextNonSpace(input: InputStream, offset: number): number {
  return peek(input, skipSpaces(input, offset))
}

function operatorClass(text: string): number {
  const last = text.codePointAt(text.length - 1)
  const first = text.codePointAt(0)
  if (
    text.length > 1 &&
    last === EQUALS &&
    first !== EQUALS &&
    text !== '<=' &&
    text !== '>=' &&
    text !== '!='
  ) {
    return terms.opAssign
  }
  switch (first) {
    case PIPE:
      return terms.opOr
    case CARET:
      return terms.opXor
    case AMPERSAND:
      return terms.opAnd
    case EQUALS:
    case BANG:
      return terms.opEq
    case LESS_THAN:
    case GREATER_THAN:
      return terms.opCmp
    case COLON:
      return terms.opColon
    case PLUS:
    case DASH:
      return terms.opAdd
    case ASTERISK:
    case SLASH:
    case PERCENT:
      return terms.opMul
  }
  return terms.opOther
}

const reservedOperators = new Map([
  ['=', terms.eq],
  ['=>', terms.arrow],
  [RIGHT_DOUBLE_ARROW, terms.arrow],
  ['?=>', terms.ctxArrow],
  ['=>>', terms.typeLambdaArrow],
  ['<-', terms.leftArrow],
  [LEFT_ARROW, terms.leftArrow],
  ['<:', terms.subtype],
  ['>:', terms.supertype],
  ['<%', terms.viewBound],
  ['#', terms.hash],
  ['@', terms.at],
])

function isPrefix(input: InputStream, stack: Stack, cls: number, length: number): boolean {
  if (!stack.canShift(terms.prefixOp)) return false
  if (!stack.canShift(cls)) return true
  const after = peek(input, length)
  return after >= 0 && !isSpace(after) && !isLineBreak(after)
}

export const operators: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const text = readOperator(input, 0)
    if (!text) return
    const length = text.length
    const reserved = reservedOperators.get(text)
    if (reserved !== undefined) {
      input.acceptToken(reserved, length)
      return
    }
    if ((text === '->' || text === '?->') && stack.canShift(terms.pureArrow)) {
      input.acceptToken(terms.pureArrow, length)
      return
    }
    if (text === '^' && stack.canShift(terms.caret)) {
      input.acceptToken(terms.caret, 1)
      return
    }
    if (text === ':') {
      const block = stack.canShift(terms.blockColon) && blockColonFollows(input, 1)
      input.acceptToken(block ? terms.blockColon : terms.colon, 1)
      return
    }
    const cls = operatorClass(text)
    if (text === '|' && stack.canShift(terms.pipe)) {
      input.acceptToken(terms.pipe, 1)
      return
    }
    if (text === '&' && stack.canShift(terms.amp)) {
      input.acceptToken(terms.amp, 1)
      return
    }
    if (text === '?' && stack.canShift(terms.question)) {
      input.acceptToken(terms.question, 1)
      return
    }
    if (text === '*' && stack.canShift(terms.star)) {
      const next = nextNonSpace(input, 1)
      if (
        !stack.canShift(cls) ||
        next < 0 ||
        isLineBreak(next) ||
        next === PAREN_CLOSE ||
        next === BRACKET_CLOSE ||
        next === BRACE_CLOSE ||
        next === COMMA ||
        next === EQUALS
      ) {
        input.acceptToken(terms.star, 1)
        return
      }
    }
    if (
      (text === '+' || text === '-' || text === '!' || text === '~') &&
      isPrefix(input, stack, cls, length)
    ) {
      input.acceptToken(terms.prefixOp, length)
      return
    }
    input.acceptToken(cls, length)
  },
  { contextual: true },
)

const hardModifiers = new Set([
  'private',
  'protected',
  'override',
  'abstract',
  'final',
  'sealed',
  'implicit',
  'lazy',
])

const softModifiers = new Set([
  'inline',
  'transparent',
  'open',
  'opaque',
  'infix',
  'erased',
  'tracked',
  'into',
])

const definitionWords = new Set([
  'def',
  'val',
  'var',
  'class',
  'trait',
  'object',
  'enum',
  'type',
  'given',
  'case',
  'extension',
  'if',
  'match',
])

const reservedWords = new Set([
  'abstract',
  'case',
  'catch',
  'class',
  'def',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'final',
  'finally',
  'for',
  'forSome',
  'given',
  'if',
  'implicit',
  'import',
  'lazy',
  'match',
  'new',
  'null',
  'object',
  'override',
  'package',
  'private',
  'protected',
  'return',
  'sealed',
  'super',
  'then',
  'this',
  'throw',
  'trait',
  'true',
  'try',
  'type',
  'val',
  'var',
  'while',
  'with',
  'yield',
  '_',
])

const endWords = new Set(['if', 'while', 'for', 'match', 'try', 'new', 'this', 'val', 'given'])

function isSoftModifier(input: InputStream, stack: Stack, word: string): boolean {
  const offset = skipInlineTrivia(input, word.length)
  const c = peek(input, offset)
  if (c === AT) return true
  const next = readWord(input, offset)
  if (hardModifiers.has(next) || softModifiers.has(next) || definitionWords.has(next)) return true
  if (stack.canShift(terms.semi) || !isIdentifierStart(c)) return false
  return peek(input, skipSpaces(input, offset + next.length)) === COLON
}

function isInlineExpression(input: InputStream): boolean {
  if (readWord(input, skipSpaces(input, 6)) === 'if') return true
  for (let offset = 6; ; offset++) {
    const c = peek(input, offset)
    if (c < 0 || isLineBreak(c)) return false
    if (isIdentifierStart(c) && !isIdentifierChar(peek(input, offset - 1))) {
      const word = readWord(input, offset)
      if (word === 'match') return true
      offset += word.length - 1
    }
  }
}

function isEndMarker(input: InputStream): boolean {
  const offset = skipSpaces(input, 3)
  const c = peek(input, offset)
  if (c === BACKTICK) return false
  const word = readWord(input, offset)
  if (!word || (reservedWords.has(word) && !endWords.has(word))) return false
  const after = skipInlineTrivia(input, offset + word.length)
  const next = peek(input, after)
  return (
    next < 0 ||
    isLineBreak(next) ||
    next === SEMICOLON ||
    next === BRACE_CLOSE ||
    (next === SLASH && peek(input, after + 1) === SLASH)
  )
}

function followsArrow(input: InputStream, offset: number): boolean {
  const text = readOperator(input, skipSpaces(input, offset))
  return isArrow(text)
}

function followsTypedArrow(input: InputStream, offset: number): boolean {
  offset = skipSpaces(input, offset)
  if (readOperator(input, offset) !== ':') return false
  let depth = 0
  for (offset += 1; ; offset++) {
    const c = peek(input, offset)
    if (c < 0 || isLineBreak(c)) return false
    if (c === PAREN_OPEN || c === BRACKET_OPEN) depth++
    else if (c === PAREN_CLOSE || c === BRACKET_CLOSE) depth--
    else if (c === BRACE_OPEN || c === BRACE_CLOSE || c === EQUALS) {
      return depth === 0 && c === EQUALS && peek(input, offset + 1) === GREATER_THAN
    }
  }
}

function afterImplicit(input: InputStream): boolean {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  return offset < -1 && readWordBack(input, offset) === 'implicit'
}

function afterBrace(input: InputStream): boolean {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  return peek(input, offset) === BRACE_OPEN
}

function readWordBack(input: InputStream, offset: number): string {
  let word = ''
  while (isIdentifierChar(peek(input, offset)))
    word = String.fromCharCode(peek(input, offset--)) + word
  return word
}

function endsSelfType(input: InputStream, offset: number): boolean {
  return atLineEnd(input, offset) || nextNonSpace(input, offset) === BRACE_CLOSE
}

function isSelfType(input: InputStream, offset: number): boolean {
  offset = skipSpaces(input, offset)
  const text = readOperator(input, offset)
  if (isArrow(text)) return endsSelfType(input, offset + text.length)
  if (text !== ':') return false
  let depth = 0
  for (offset += 1; ; offset++) {
    const c = peek(input, offset)
    if (c < 0 || isLineBreak(c)) return false
    if (c === PAREN_OPEN || c === BRACKET_OPEN || c === BRACE_OPEN) depth++
    else if (c === PAREN_CLOSE || c === BRACKET_CLOSE || c === BRACE_CLOSE) depth--
    else if (depth === 0 && c === EQUALS && peek(input, offset + 1) === GREATER_THAN) {
      return endsSelfType(input, offset + 2)
    }
  }
}

function skipBalanced(input: InputStream, offset: number): number {
  const end = matchingClose(input, offset)
  return end < 0 ? -1 : end
}

function isGivenName(input: InputStream, offset: number): boolean {
  offset = skipSpaces(input, offset)
  while (peek(input, offset) === BRACKET_OPEN || peek(input, offset) === PAREN_OPEN) {
    offset = skipBalanced(input, offset)
    if (offset < 0) return false
    offset = skipSpaces(input, offset)
  }
  if (readOperator(input, offset) !== ':') return false
  return !atLineEnd(input, offset + 1)
}

function isBoundName(input: InputStream, offset: number): boolean {
  offset = skipInlineTrivia(input, offset)
  const c = peek(input, offset)
  if (c < 0 || isLineBreak(c) || c === COMMA || c === SEMICOLON || c === BRACE_CLOSE) return true
  if (c === SLASH && peek(input, offset + 1) === SLASH) return true
  const text = readOperator(input, offset)
  return text === '=' || text === ':'
}

function isPatternVariable(input: InputStream, word: string): boolean {
  const first = word.codePointAt(0) ?? 0
  if (first === UNDERSCORE) {
    if (word.length === 1) return false
  } else if (!(first >= LOWER_A && first <= LOWER_Z)) {
    return false
  }
  const c = nextNonSpace(input, word.length)
  return c !== DOT && c !== PAREN_OPEN && c !== BRACKET_OPEN && c !== QUOTE
}

function isBinder(input: InputStream, length: number): boolean {
  const offset = skipSpaces(input, length)
  return peek(input, offset) === AT && isSpace(peek(input, offset + 1))
}

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!isIdentifierStart(peek(input, 0))) return
    const word = readWord(input, 0)
    const length = word.length
    const after = peek(input, length)
    if (after === UNDERSCORE || (isOpChar(after) && word.endsWith('_'))) return
    if (after === QUOTE && stack.canShift(terms.Interpolator)) {
      input.acceptToken(terms.Interpolator, length)
      return
    }
    if (hardModifiers.has(word)) {
      input.acceptToken(terms.Modifier, length)
      return
    }
    if ((word === 'this' || !reservedWords.has(word)) && stack.canShift(terms.selfName)) {
      if (isSelfType(input, length)) {
        input.acceptToken(terms.selfName, length)
        return
      }
    }
    if (word === 'with' && stack.canShift(terms.withBody)) {
      if (nextNonSpace(input, length) === BRACE_OPEN || atLineEnd(input, length)) {
        input.acceptToken(terms.withBody, length)
      }
      return
    }
    if (word === 'if' && stack.canShift(terms.guardIf)) {
      input.acceptToken(terms.guardIf, length)
      return
    }
    if (word === 'case') {
      const next = readWord(input, skipInlineTrivia(input, length))
      if (next === 'class' || next === 'object') input.acceptToken(terms.caseDef, length)
      return
    }
    if (word === '_') {
      if (stack.canShift(terms.lambdaParam) && followsArrow(input, length)) {
        input.acceptToken(terms.lambdaParam, length)
      }
      return
    }
    if (reservedWords.has(word)) return
    if (word === 'inline' && stack.canShift(terms.inlineModifier) && isInlineExpression(input)) {
      input.acceptToken(terms.inlineModifier, length)
      return
    }
    if (softModifiers.has(word) && stack.canShift(terms.Modifier)) {
      if (isSoftModifier(input, stack, word)) {
        input.acceptToken(terms.Modifier, length)
        return
      }
    }
    if (word === 'end' && stack.canShift(terms.endKeyword) && isEndMarker(input)) {
      input.acceptToken(terms.endKeyword, length)
      return
    }
    if (word === 'extension' && stack.canShift(terms.extensionKeyword)) {
      const c = nextNonSpace(input, length)
      if (c === PAREN_OPEN || c === BRACKET_OPEN) {
        input.acceptToken(terms.extensionKeyword, length)
        return
      }
    }
    if (word === 'macro' && stack.canShift(terms.macroKeyword)) {
      input.acceptToken(terms.macroKeyword, length)
      return
    }
    if (word === 'using' && stack.canShift(terms.usingKeyword)) {
      input.acceptToken(terms.usingKeyword, length)
      return
    }
    if (word === 'as' && stack.canShift(terms.asKeyword)) {
      input.acceptToken(terms.asKeyword, length)
      return
    }
    if (word === 'derives' && stack.canShift(terms.derivesKeyword)) {
      input.acceptToken(terms.derivesKeyword, length)
      return
    }
    if (
      !(stack.context as Nested<Frame>).value.guard &&
      stack.canShift(terms.lambdaParam) &&
      (followsArrow(input, length) ||
        ((afterImplicit(input) || afterBrace(input)) && followsTypedArrow(input, length)))
    ) {
      input.acceptToken(terms.lambdaParam, length)
      return
    }
    if (stack.canShift(terms.givenName) && isGivenName(input, length)) {
      input.acceptToken(terms.givenName, length)
      return
    }
    if (stack.canShift(terms.boundName) && isBoundName(input, length)) {
      input.acceptToken(terms.boundName, length)
      return
    }
    if (
      stack.canShift(terms.patternVar) &&
      (isPatternVariable(input, word) || isBinder(input, length))
    ) {
      input.acceptToken(terms.patternVar, length)
    }
  },
  { contextual: true },
)
