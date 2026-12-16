import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  ASTERISK,
  AT,
  BACKSLASH,
  BACKTICK,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_OPEN,
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  FIRST_NON_ASCII,
  HASH,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  PLUS,
  QUESTION,
  SEMICOLON,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

const registers =
  /^(?:[re]?(?:[a-d]x|si|di|sp|bp|ip)|[a-d][hl]|(?:si|di|sp|bp)l|r(?:[89]|1[0-5])[bdlw]?|[c-gs]s|[cd]r\d{1,2}|st\d?|mm[0-7]|[x-z]mm\d{1,2}|k[0-7]|bnd[0-3]|tmm[0-7]|[er]?flags|[wx](?:[12]?\d|3[01])|w?sp|[wx]zr|lr|fp|pc|sl|r1?\d|[b-dhqsvz](?:[12]?\d|3[01])(?:\.\d*[b-dhqs])?|p1?\d(?:\.[bdhs])?|nzcv|fp[cs]r|[cs]psr|zero|ra|gp|tp|t[0-6]|a[0-7]|f(?:[12]?\d|3[01])|f[st]1?\d|fa[0-7]|\$(?:zero|at|v[01]|a[0-3]|t\d|s[0-8]|k[01]|gp|sp|fp|ra|f[12]?\d|f3[01]))$/

const sizes = new Set([
  'byte',
  'word',
  'dword',
  'qword',
  'tword',
  'oword',
  'yword',
  'zword',
  'fword',
  'tbyte',
  'sbyte',
  'sword',
  'sdword',
  'xmmword',
  'ymmword',
  'zmmword',
  'real4',
  'real8',
  'real10',
  'ptr',
])

const keywords = new Set([
  'short',
  'near',
  'far',
  'rel',
  'abs',
  'offset',
  'seg',
  'wrt',
  'strict',
  'dup',
  'nosplit',
])

const dataDirectives = new Set([
  'db',
  'dw',
  'dd',
  'dq',
  'dt',
  'do',
  'dy',
  'dz',
  'resb',
  'resw',
  'resd',
  'resq',
  'rest',
  'reso',
  'resy',
  'resz',
  'equ',
  'times',
  'incbin',
  'proc',
  'endp',
  'macro',
  'endm',
  'struc',
  'segment',
  'ends',
  'label',
  'textequ',
  'proto',
])

const directives = new Set([
  ...dataDirectives,
  ...sizes,
  'section',
  'global',
  'extern',
  'common',
  'static',
  'bits',
  'default',
  'org',
  'align',
  'alignb',
  'cpu',
  'use16',
  'use32',
  'use64',
  'absolute',
  'endstruc',
  'istruc',
  'at',
  'iend',
  'assume',
  'end',
  'include',
  'includelib',
  'public',
  'extrn',
  'externdef',
  'local',
  'option',
])

const prefixes = new Set([
  'rep',
  'repe',
  'repz',
  'repne',
  'repnz',
  'lock',
  'notrack',
  'bnd',
  'data16',
  'data32',
  'addr16',
  'addr32',
  'xacquire',
  'xrelease',
  'rex',
  'rex64',
])

const preprocessor = new Set([
  'define',
  'undef',
  'include',
  'include_next',
  'import',
  'if',
  'ifdef',
  'ifndef',
  'elif',
  'elifdef',
  'elifndef',
  'else',
  'endif',
  'error',
  'warning',
  'pragma',
  'line',
])

function at(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isDigit(c: number): boolean {
  return c >= DIGIT_ZERO && c <= DIGIT_NINE
}

function isSpace(c: number): boolean {
  return c === SPACE || c === TAB
}

function isLineEnd(c: number): boolean {
  return c === NEWLINE || c === CARRIAGE_RETURN || c < 0
}

function isWordStart(c: number): boolean {
  return (
    (c >= LOWERCASE_A && c <= LOWERCASE_Z) ||
    (c >= UPPERCASE_A && c <= UPPERCASE_Z) ||
    c === UNDERSCORE ||
    c === DOT ||
    c === DOLLAR ||
    c === QUESTION ||
    c === AT ||
    (c >= FIRST_NON_ASCII && c !== BYTE_ORDER_MARK)
  )
}

function isWordChar(c: number): boolean {
  return isWordStart(c) || isDigit(c)
}

function wordEnd(input: InputStream, start: number): number {
  let end = start
  while (isWordChar(at(input, end))) end++
  return end
}

function skipSpaces(input: InputStream, start: number): number {
  let end = start
  while (isSpace(at(input, end))) end++
  return end
}

function text(input: InputStream, from: number, to: number): string {
  let result = ''
  for (let i = from; i < to; i++) result += String.fromCodePoint(at(input, i))
  return result.toLowerCase()
}

function commentEnd(input: InputStream, start: number): number {
  let end = start
  let last = -1
  while (!isLineEnd(at(input, end))) {
    if (!isSpace(at(input, end))) last = end
    end++
  }
  return last >= start && at(input, last) === BACKSLASH ? last : end
}

function readString(input: InputStream, quote: number, lineStart: boolean): void {
  let end = 1
  while (true) {
    const c = at(input, end)
    if (isLineEnd(c)) break
    end++
    if (c === quote && quote === SINGLE_QUOTE && at(input, end) === SINGLE_QUOTE) {
      end++
      continue
    }
    if (c === quote) {
      if (lineStart && quote === DOUBLE_QUOTE && at(input, end) === COLON) {
        return input.acceptToken(terms.Label, end + 1)
      }
      return input.acceptToken(terms.String, end)
    }
    if (c === BACKSLASH && quote !== SINGLE_QUOTE && !isLineEnd(at(input, end))) end++
  }
  if (quote === SINGLE_QUOTE) end = isLineEnd(at(input, 1)) ? 1 : 2
  input.acceptToken(terms.String, end)
}

function readBlockComment(input: InputStream): void {
  let end = 2
  while (true) {
    const c = at(input, end)
    if (c < 0) break
    end++
    if (c === ASTERISK && at(input, end) === SLASH) {
      end++
      break
    }
  }
  input.acceptToken(terms.BlockComment, end)
}

const storageDirectives = /^(?:d[bdqtwyz]|res[bdoqtwyz])$/

const operandMnemonics = /^(?:call|j[a-z]{1,4}|loop[a-z]*|push|pop|mov|lea|inc|dec|cmp|test)$/

function isOperandEnd(c: number): boolean {
  return c === BRACKET_OPEN || isSpace(c) || isLineEnd(c)
}

function isCommentAfter(input: InputStream): boolean {
  const previous = at(input, -1)
  if (isLineEnd(previous) || previous === COLON) return true
  if (!isSpace(previous)) return false
  let offset = -2
  while (isSpace(at(input, offset))) offset--
  const before = at(input, offset)
  if (isLineEnd(before) || before === COMMA || before === PAREN_OPEN || before === COLON)
    return false
  while (isWordChar(at(input, offset))) offset--
  while (isSpace(at(input, offset))) offset--
  const start = at(input, offset)
  return !isLineEnd(start) && start !== COLON
}

function isDataStart(c: number): boolean {
  return (
    isDigit(c) ||
    c === QUESTION ||
    c === DASH ||
    c === DOUBLE_QUOTE ||
    c === SINGLE_QUOTE ||
    c === SEMICOLON ||
    isLineEnd(c)
  )
}

function readHash(input: InputStream, stack: Stack, lineStart: boolean): void {
  const next = at(input, 1)
  if (lineStart) {
    const start = skipSpaces(input, 1)
    const end = wordEnd(input, start)
    if (preprocessor.has(text(input, start, end))) {
      return input.acceptToken(terms.PreprocessorDirective, end)
    }
  } else if (stack.canShift(terms.ImmediatePrefix) && !isSpace(next) && !isLineEnd(next)) {
    if (next === HASH) {
      const after = at(input, 2)
      const padded = at(input, -1) === TAB || (at(input, -1) === SPACE && isSpace(at(input, -2)))
      if ((!isSpace(after) && !isLineEnd(after)) || !padded || stack.canShift(terms.Separator))
        return
    } else {
      return input.acceptToken(terms.ImmediatePrefix, 1)
    }
  }
  input.acceptToken(terms.Comment, commentEnd(input, 1))
}

function readBackslash(input: InputStream): void {
  const next = at(input, 1)
  if (next === NEWLINE) return input.acceptToken(terms.LineContinuation, 2)
  if (next === CARRIAGE_RETURN) {
    return input.acceptToken(terms.LineContinuation, at(input, 2) === NEWLINE ? 3 : 2)
  }
  if (next === PAREN_OPEN && at(input, 2) === PAREN_CLOSE) {
    return input.acceptToken(terms.MacroParameter, 3)
  }
  input.acceptToken(terms.MacroParameter, isWordChar(next) ? wordEnd(input, 1) : 1)
}

function classifyStatementWord(
  input: InputStream,
  first: number,
  end: number,
  name: string,
): number {
  if (first === DOT && end > 1) return terms.Directive
  if (first === PERCENT) {
    return isDigit(at(input, 1)) ? terms.Mnemonic : terms.PreprocessorDirective
  }
  if (directives.has(name)) return terms.Directive
  const next = skipSpaces(input, end)
  if (at(input, next) === EQUALS && at(input, next + 1) !== EQUALS) {
    return terms.SymbolDefinition
  }
  const nextEnd = wordEnd(input, next)
  const nextName = text(input, next, nextEnd)
  if (
    (dataDirectives.has(nextName) && !operandMnemonics.test(name)) ||
    (sizes.has(nextName) && isDataStart(at(input, skipSpaces(input, nextEnd))))
  ) {
    return terms.Label
  }
  return -1
}

function classifyArgument(name: string, next: number): number {
  const register = name.startsWith('%') ? name.slice(1) : name
  if (registers.test(register)) return terms.Register
  if (sizes.has(name) && (name !== 'ptr' || isOperandEnd(next))) return terms.SizeKeyword
  if (keywords.has(name)) return terms.Keyword
  if (storageDirectives.test(name)) return terms.Directive
  return terms.Identifier
}

function readWord(input: InputStream, stack: Stack, lineStart: boolean): void {
  const first = input.next
  let start = 0
  if (first === PERCENT && at(input, 1) === BRACE_OPEN) {
    let end = 2
    while (!isLineEnd(at(input, end)) && at(input, end - 1) !== BRACE_CLOSE) end++
    return input.acceptToken(terms.MacroParameter, end)
  }
  if (first === PERCENT) start = at(input, 1) === PERCENT ? 2 : 1
  const end = wordEnd(input, start)
  if (end === start && start > 0) {
    if (!isDigit(at(input, start))) return
  }
  if (isDigit(at(input, start)) && start === 0) {
    if (lineStart && at(input, end) === COLON) input.acceptToken(terms.Label, end + 1)
    return
  }
  if (lineStart && at(input, end) === COLON) {
    return input.acceptToken(terms.Label, at(input, end + 1) === COLON ? end + 2 : end + 1)
  }
  const name = text(input, 0, end)
  if (stack.canShift(terms.Mnemonic)) {
    if (lineStart) {
      const term = classifyStatementWord(input, first, end, name)
      if (term >= 0) return input.acceptToken(term, end)
    }
    const next = at(input, skipSpaces(input, end))
    if (prefixes.has(name) && isWordStart(next)) return input.acceptToken(terms.Prefix, end)
    return input.acceptToken(terms.Mnemonic, end)
  }
  if (first === PERCENT && isDigit(at(input, start))) {
    return input.acceptToken(terms.MacroParameter, end)
  }
  input.acceptToken(classifyArgument(name, at(input, end)), end)
}

function isImmediateStart(c: number): boolean {
  return (
    isDigit(c) ||
    c === DASH ||
    c === PLUS ||
    c === TILDE ||
    c === EXCLAMATION ||
    c === PAREN_OPEN ||
    c === BRACKET_OPEN ||
    c === SINGLE_QUOTE ||
    c === DOUBLE_QUOTE
  )
}

export const tokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    const next = at(input, 1)
    const lineStart = stack.canShift(terms.Label)
    if (c === SEMICOLON && stack.canShift(terms.Separator)) {
      return input.acceptToken(terms.Separator, 1)
    }
    if (c === SEMICOLON) return input.acceptToken(terms.Comment, commentEnd(input, 1))
    if (c === SLASH) {
      if (next === SLASH) return input.acceptToken(terms.Comment, commentEnd(input, 2))
      if (next === ASTERISK) return readBlockComment(input)
      return
    }
    if (c === HASH) return readHash(input, stack, lineStart)
    if (c === BACKSLASH) return readBackslash(input)
    if (c === DOUBLE_QUOTE || c === SINGLE_QUOTE || c === BACKTICK)
      return readString(input, c, lineStart)
    if (c === AT && isWordChar(next) && !lineStart && isCommentAfter(input)) {
      return input.acceptToken(terms.Comment, commentEnd(input, 1))
    }
    if (c === AT && !isWordChar(next)) {
      const previous = at(input, -1)
      if (!isSpace(previous) && !isLineEnd(previous) && previous !== COLON) return
      return input.acceptToken(terms.Comment, commentEnd(input, 1))
    }
    if (c === DOLLAR && isImmediateStart(next) && !lineStart) {
      return input.acceptToken(terms.ImmediatePrefix, 1)
    }
    if (isWordStart(c) || c === PERCENT || isDigit(c)) readWord(input, stack, lineStart)
  },
  { contextual: true },
)
