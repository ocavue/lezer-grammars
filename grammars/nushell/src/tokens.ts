import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import { subcommands } from './commands.ts'
import * as terms from './parser.gen.terms.ts'
import {
  AT,
  BACKSLASH,
  BACKTICK,
  BANG,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  BYTE_ORDER_MARK,
  CARET,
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
  FORM_FEED,
  GREATER_THAN,
  HASH,
  LESS_THAN,
  LOWERCASE_R,
  LOWERCASE_U,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PIPE,
  QUESTION_MARK,
  SEMICOLON,
  SINGLE_QUOTE,
  SPACE,
  TAB,
  TILDE,
  VERTICAL_TAB,
} from './unicode.ts'

const contextual = { contextual: true }

const MAX_LOOKAHEAD_LINES = 20

const statementKeywords = new Map<string, number>([
  ['let', terms.letKeyword],
  ['mut', terms.mutKeyword],
  ['const', terms.constKeyword],
  ['def', terms.defKeyword],
  ['extern', terms.externKeyword],
  ['alias', terms.aliasKeyword],
  ['module', terms.moduleKeyword],
  ['use', terms.useKeyword],
  ['hide', terms.hideKeyword],
  ['hide-env', terms.hideEnvKeyword],
  ['source', terms.sourceKeyword],
  ['source-env', terms.sourceEnvKeyword],
  ['export', terms.exportKeyword],
  ['export-env', terms.exportEnvKeyword],
  ['if', terms.ifKeyword],
  ['else', terms.elseKeyword],
  ['match', terms.matchKeyword],
  ['try', terms.tryKeyword],
  ['catch', terms.catchKeyword],
  ['finally', terms.finallyKeyword],
  ['for', terms.forKeyword],
  ['while', terms.whileKeyword],
  ['loop', terms.loopKeyword],
  ['return', terms.returnKeyword],
  ['break', terms.breakKeyword],
  ['continue', terms.continueKeyword],
])

const operators = new Map<string, number>([
  ['==', terms.CompareOp],
  ['!=', terms.CompareOp],
  ['<', terms.CompareOp],
  ['<=', terms.CompareOp],
  ['>', terms.CompareOp],
  ['>=', terms.CompareOp],
  ['=~', terms.CompareOp],
  ['!~', terms.CompareOp],
  ['like', terms.CompareOp],
  ['not-like', terms.CompareOp],
  ['in', terms.CompareOp],
  ['not-in', terms.CompareOp],
  ['has', terms.CompareOp],
  ['not-has', terms.CompareOp],
  ['starts-with', terms.CompareOp],
  ['ends-with', terms.CompareOp],
  ['**', terms.powOp],
  ['*', terms.mulOp],
  ['/', terms.mulOp],
  ['//', terms.mulOp],
  ['mod', terms.mulOp],
  ['+', terms.addOp],
  ['-', terms.addOp],
  ['++', terms.addOp],
  ['bit-shl', terms.shiftOp],
  ['bit-shr', terms.shiftOp],
  ['bit-and', terms.bitAndOp],
  ['bit-xor', terms.bitXorOp],
  ['bit-or', terms.bitOrOp],
  ['and', terms.andOp],
  ['or', terms.orOp],
  ['xor', terms.xorOp],
  ['not', terms.notOp],
  ['+=', terms.UpdateOp],
  ['-=', terms.UpdateOp],
  ['*=', terms.UpdateOp],
  ['/=', terms.UpdateOp],
  ['++=', terms.UpdateOp],
])

const redirectPattern = /^(?:o|out|e|err|o\+e|e\+o|out\+err|err\+out)>>?$/
const pipeRedirectPattern = /^(?:o|out|e|err|o\+e|e\+o|out\+err|err\+out)>$/
const numberPattern =
  /^[+-]?(?:0x[\da-f_]+|0o[0-7_]+|0b[01_]+|(?:\d[\d_]*(?:\.\d[\d_]*)?|\.\d[\d_]*)(?:e[+-]?\d+)?(?:b|kb|mb|gb|tb|pb|eb|kib|mib|gib|tib|pib|eib|ns|us|µs|ms|sec|min|hr|day|wk)?|inf|nan)$/i
const datePattern =
  /^\d{4}-\d{2}-\d{2}(?:[t ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:z|[+-]\d{2}:?\d{2})?)?$/i
const binaryPrefixPattern = /^0[xbo]$/
const flagPattern = /^-+[^-]/
const identifierPattern = /^[\p{L}\p{N}_-]+$/u

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isBlank(char: number): boolean {
  return (
    char === SPACE ||
    char === TAB ||
    char === CARRIAGE_RETURN ||
    char === VERTICAL_TAB ||
    char === FORM_FEED ||
    char === BYTE_ORDER_MARK
  )
}

function isLineEnd(char: number): boolean {
  return char === NEWLINE || char < 0
}

function isDelimiter(char: number): boolean {
  return (
    isBlank(char) ||
    isLineEnd(char) ||
    char === PIPE ||
    char === SEMICOLON ||
    char === PAREN_OPEN ||
    char === PAREN_CLOSE ||
    char === BRACKET_OPEN ||
    char === BRACKET_CLOSE ||
    char === BRACE_OPEN ||
    char === BRACE_CLOSE ||
    char === DOUBLE_QUOTE ||
    char === SINGLE_QUOTE ||
    char === BACKTICK
  )
}

function isNameChar(char: number): boolean {
  return char >= 0 && identifierPattern.test(String.fromCodePoint(char))
}

function isJoined(input: InputStream): boolean {
  const previous = peek(input, -1)
  return !(
    isBlank(previous) ||
    isLineEnd(previous) ||
    previous === PAREN_OPEN ||
    previous === BRACKET_OPEN ||
    previous === BRACE_OPEN ||
    previous === PIPE ||
    previous === SEMICOLON ||
    previous === COMMA
  )
}

function endsRange(char: number): boolean {
  return (
    isBlank(char) ||
    isLineEnd(char) ||
    char === PAREN_CLOSE ||
    char === BRACKET_CLOSE ||
    char === BRACE_CLOSE ||
    char === PIPE ||
    char === SEMICOLON ||
    char === COMMA
  )
}

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let offset = from; offset < to; offset++) text += String.fromCodePoint(peek(input, offset))
  return text
}

function readUntil(input: InputStream, from: number, stop: (char: number) => boolean): number {
  let end = from
  while (!stop(peek(input, end))) end++
  return end
}

function inString(stack: Stack): boolean {
  return (
    stack.canShift(terms.stringContent) ||
    stack.canShift(terms.singleContent) ||
    stack.canShift(terms.interpolationContent) ||
    stack.canShift(terms.singleInterpolationContent)
  )
}

function startsComment(input: InputStream): boolean {
  const previous = peek(input, -1)
  return (
    previous < 0 ||
    isBlank(previous) ||
    previous === NEWLINE ||
    previous === SEMICOLON ||
    previous === PIPE ||
    previous === PAREN_OPEN ||
    previous === BRACKET_OPEN ||
    previous === BRACE_OPEN ||
    previous === COMMA
  )
}

function skipBlankLines(input: InputStream, offset: number): number {
  for (let lines = 0; lines < MAX_LOOKAHEAD_LINES; lines++) {
    while (isBlank(peek(input, offset))) offset++
    const char = peek(input, offset)
    if (char === HASH) offset = readUntil(input, offset, isLineEnd)
    if (peek(input, offset) !== NEWLINE) return offset
    offset++
  }
  return offset
}

function continuesPipeline(input: InputStream): boolean {
  const offset = skipBlankLines(input, 1)
  return peek(input, offset) === PIPE && peek(input, offset + 1) !== PIPE
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  if (char !== HASH && char !== NEWLINE) return
  if (inString(stack)) return
  if (char === HASH) {
    if (!startsComment(input)) return
    let end = readUntil(input, 0, isLineEnd)
    while (end > 1 && peek(input, end - 1) === CARRIAGE_RETURN) end--
    return input.acceptToken(terms.Comment, end)
  }
  const ignored = !stack.canShift(terms.newline) || continuesPipeline(input)
  input.acceptToken(ignored ? terms.ignoredNewline : terms.newline, 1)
}, contextual)

function escapeLength(input: InputStream): number {
  const next = peek(input, 1)
  if (next < 0) return 1
  if (next === LOWERCASE_U && peek(input, 2) === BRACE_OPEN) {
    const end = readUntil(
      input,
      3,
      (char) => char === BRACE_CLOSE || isLineEnd(char) || char === DOUBLE_QUOTE,
    )
    return peek(input, end) === BRACE_CLOSE ? end + 1 : end
  }
  return 2
}

function readContent(
  input: InputStream,
  quote: number,
  interpolated: boolean,
  escapes: boolean,
): number {
  let end = 0
  while (true) {
    const char = peek(input, end)
    if (char < 0 || char === quote) break
    if (escapes && char === BACKSLASH) break
    if (interpolated && char === PAREN_OPEN) break
    end++
    if (char === NEWLINE) break
  }
  return end
}

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next < 0) return
  let term = -1
  let quote = DOUBLE_QUOTE
  let interpolated = false
  let escapes = true
  if (stack.canShift(terms.stringContent)) term = terms.stringContent
  else if (stack.canShift(terms.interpolationContent)) {
    term = terms.interpolationContent
    interpolated = true
  } else if (stack.canShift(terms.singleContent)) {
    term = terms.singleContent
    quote = SINGLE_QUOTE
    escapes = false
  } else if (stack.canShift(terms.singleInterpolationContent)) {
    term = terms.singleInterpolationContent
    quote = SINGLE_QUOTE
    interpolated = true
    escapes = false
  }
  if (term < 0) return
  if (escapes && input.next === BACKSLASH)
    return input.acceptToken(terms.Escape, escapeLength(input))
  const end = readContent(input, quote, interpolated, escapes)
  if (end > 0) input.acceptToken(term, end)
}, contextual)

function emptyBraceKind(input: InputStream): number {
  let offset = -1
  while (isBlank(peek(input, offset))) offset--
  const previous = peek(input, offset)
  return previous === EQUALS ||
    previous === COLON ||
    previous === BRACKET_OPEN ||
    previous === PAREN_OPEN ||
    previous === COMMA
    ? terms.recordOpen
    : terms.blockOpen
}

function braceKind(input: InputStream): number {
  const offset = skipBlankLines(input, 1)
  const char = peek(input, offset)
  if (char === PIPE) return terms.closureOpen
  if (char === BRACE_CLOSE) return emptyBraceKind(input)
  if (char === DOT && peek(input, offset + 1) === DOT && peek(input, offset + 2) === DOT)
    return terms.recordOpen
  let end = offset
  if (char === PAREN_OPEN) {
    end = readUntil(input, offset + 1, (next) => next === PAREN_CLOSE || isLineEnd(next))
    if (peek(input, end) !== PAREN_CLOSE) return terms.blockOpen
    end++
  } else if (
    char === DOLLAR &&
    (peek(input, offset + 1) === DOUBLE_QUOTE || peek(input, offset + 1) === SINGLE_QUOTE)
  ) {
    const quote = peek(input, offset + 1)
    end = readUntil(input, offset + 2, (next) => next === quote || isLineEnd(next))
    if (peek(input, end) !== quote) return terms.blockOpen
    end++
  } else if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE || char === BACKTICK) {
    end = readUntil(input, offset + 1, (next) => next === char || isLineEnd(next))
    if (peek(input, end) !== char) return terms.blockOpen
    end++
  } else {
    end = readUntil(input, offset, (next) => isDelimiter(next) || next === COLON)
    if (end === offset) return terms.blockOpen
  }
  while (isBlank(peek(input, end))) end++
  return peek(input, end) === COLON ? terms.recordOpen : terms.blockOpen
}

function tokenizeBrace(input: InputStream, stack: Stack): void {
  const kind = braceKind(input)
  for (const term of [kind, terms.blockOpen, terms.closureOpen, terms.recordOpen]) {
    if (stack.canShift(term)) return input.acceptToken(term, 1)
  }
}

function startsOperand(char: number): boolean {
  return (
    char === DOLLAR ||
    char === PAREN_OPEN ||
    char === DASH ||
    (char >= DIGIT_ZERO && char <= DIGIT_NINE)
  )
}

function tokenizeDots(input: InputStream, stack: Stack): boolean {
  const joined = isJoined(input)
  if (peek(input, 1) !== DOT) {
    if (joined && stack.canShift(terms.pathDot)) {
      input.acceptToken(terms.pathDot, 1)
      return true
    }
    return false
  }
  if (peek(input, 2) === DOT) {
    const next = peek(input, 3)
    if (!isDelimiter(next) && stack.canShift(terms.spread)) {
      input.acceptToken(terms.spread, 3)
      return true
    }
    return false
  }
  const length = peek(input, 2) === LESS_THAN || peek(input, 2) === EQUALS ? 3 : 2
  const next = peek(input, length)
  if (joined) {
    if (endsRange(next)) {
      if (stack.canShift(terms.postfixRange)) {
        input.acceptToken(terms.postfixRange, length)
        return true
      }
    } else if (stack.canShift(terms.infixRange)) {
      input.acceptToken(terms.infixRange, length)
      return true
    }
    return false
  }
  if (startsOperand(next) && stack.canShift(terms.prefixRange)) {
    input.acceptToken(terms.prefixRange, length)
    return true
  }
  return false
}

function isWordEnd(stack: Stack): (char: number) => boolean {
  const commaEnds = stack.canShift(terms.comma)
  return (char) => isDelimiter(char) || (char === COMMA && commaEnds)
}

function readRawString(input: InputStream): number {
  let hashes = 0
  while (peek(input, 1 + hashes) === HASH) hashes++
  if (hashes === 0 || peek(input, 1 + hashes) !== SINGLE_QUOTE) return 0
  for (let offset = hashes + 2; ; offset++) {
    const char = peek(input, offset)
    if (char < 0) return offset
    if (char !== SINGLE_QUOTE) continue
    let count = 0
    while (count < hashes && peek(input, offset + 1 + count) === HASH) count++
    if (count === hashes) return offset + 1 + hashes
  }
}

function classifyValue(word: string): number {
  if (word === 'true' || word === 'false') return terms.Boolean
  if (word === 'null') return terms.Null
  if (numberPattern.test(word)) return terms.Number
  if (datePattern.test(word)) return terms.DateTime
  if (word.includes('*')) return terms.Glob
  return terms.BareWord
}

function valueLength(word: string): [number, number] {
  const dots = word.indexOf('..')
  if (dots > 0) {
    const head = word.slice(0, dots)
    if (numberPattern.test(head)) return [terms.Number, head.length]
  }
  return [classifyValue(word), word.length]
}

function extendCommand(input: InputStream, word: string, end: number): number {
  let name = word
  let result = end
  for (let words = 0; words < 2; words++) {
    let start = result
    while (peek(input, start) === SPACE || peek(input, start) === TAB) start++
    if (start === result) break
    const stop = readUntil(input, start, isDelimiter)
    if (stop === start) break
    const next = `${name} ${readText(input, start, stop)}`
    if (!subcommands.has(next)) break
    name = next
    result = stop
  }
  return result
}

function tokenizePunctuation(input: InputStream, stack: Stack): boolean {
  const char = input.next
  const next = peek(input, 1)
  if (char === COLON && stack.canShift(terms.colon)) {
    input.acceptToken(terms.colon, 1)
    return true
  }
  if (char === COMMA && stack.canShift(terms.comma)) {
    input.acceptToken(terms.comma, 1)
    return true
  }
  if (char === EQUALS && next === GREATER_THAN && stack.canShift(terms.fatArrow)) {
    input.acceptToken(terms.fatArrow, 2)
    return true
  }
  if (char === EQUALS && next !== EQUALS && next !== TILDE && stack.canShift(terms.equals)) {
    input.acceptToken(terms.equals, 1)
    return true
  }
  if (char === DASH && next === GREATER_THAN && stack.canShift(terms.arrow)) {
    input.acceptToken(terms.arrow, 2)
    return true
  }
  if (char === LESS_THAN && stack.canShift(terms.typeArgsOpen)) {
    input.acceptToken(terms.typeArgsOpen, 1)
    return true
  }
  if (char === GREATER_THAN && stack.canShift(terms.typeArgsClose)) {
    input.acceptToken(terms.typeArgsClose, 1)
    return true
  }
  if (char === CARET && stack.canShift(terms.caret)) {
    input.acceptToken(terms.caret, 1)
    return true
  }
  if (char === AT && stack.canShift(terms.completerAt)) {
    input.acceptToken(terms.completerAt, 1)
    return true
  }
  const joined = isJoined(input)
  if (joined && char === QUESTION_MARK && stack.canShift(terms.optionalMark)) {
    input.acceptToken(terms.optionalMark, 1)
    return true
  }
  if (joined && char === BANG && stack.canShift(terms.bangMark)) {
    input.acceptToken(terms.bangMark, 1)
    return true
  }
  return false
}

function tokenizeName(input: InputStream, stack: Stack): boolean {
  const char = input.next
  if (stack.canShift(terms.PropertyName) && !stack.canShift(terms.TypeName)) {
    const end = readUntil(input, 0, (next) => {
      return (
        isDelimiter(next) ||
        next === DOT ||
        next === QUESTION_MARK ||
        next === BANG ||
        next === COMMA ||
        next === COLON
      )
    })
    if (end > 0) {
      input.acceptToken(terms.PropertyName, end)
      return true
    }
  }
  if (stack.canShift(terms.TypeName)) {
    const end = readUntil(input, 0, (next) => !isNameChar(next))
    if (end === 0) return false
    let after = end
    while (isBlank(peek(input, after))) after++
    const field = peek(input, after) === COLON
    input.acceptToken(
      field && stack.canShift(terms.PropertyName) ? terms.PropertyName : terms.TypeName,
      end,
    )
    return true
  }
  if (stack.canShift(terms.recordKey)) {
    const end = readUntil(input, 0, (next) => isDelimiter(next) || next === COLON || next === COMMA)
    let after = end
    while (isBlank(peek(input, after))) after++
    if (end > 0 && peek(input, after) === COLON) {
      input.acceptToken(terms.recordKey, end)
      return true
    }
  }
  if (char !== DASH && stack.canShift(terms.ParameterName)) {
    const end = readUntil(input, char === DOLLAR ? 1 : 0, (next) => !isNameChar(next))
    if (end > 0) {
      input.acceptToken(terms.ParameterName, end)
      return true
    }
  }
  if (stack.canShift(terms.VariableName)) {
    const end = readUntil(
      input,
      0,
      (next) => isDelimiter(next) || next === COLON || next === EQUALS || next === COMMA,
    )
    if (end > 0) {
      input.acceptToken(terms.VariableName, end)
      return true
    }
  }
  if (char !== DASH && (stack.canShift(terms.FunctionName) || stack.canShift(terms.moduleName))) {
    const end = readUntil(input, 0, (next) => isDelimiter(next) || next === EQUALS)
    if (end > 0) {
      input.acceptToken(
        stack.canShift(terms.FunctionName) ? terms.FunctionName : terms.moduleName,
        end,
      )
      return true
    }
  }
  if (char === AT && stack.canShift(terms.AttributeName)) {
    const end = readUntil(input, 1, (next) => !isNameChar(next))
    if (end > 1) {
      input.acceptToken(terms.AttributeName, end)
      return true
    }
  }
  return false
}

function startsBlock(input: InputStream, end: number): boolean {
  while (isBlank(peek(input, end))) end++
  return peek(input, end) === BRACE_OPEN
}

function tokenizeWord(input: InputStream, stack: Stack): void {
  const wordEnd = isWordEnd(stack)
  let end = 0
  while (true) {
    const char = peek(input, end)
    if (wordEnd(char)) break
    if (char === COMMA && end > 0 && isDelimiter(peek(input, end + 1))) break
    end++
  }
  if (end === 0) return
  const word = readText(input, 0, end)

  const keyword = statementKeywords.get(word)
  if (keyword !== undefined) {
    if (word === 'if' && stack.canShift(terms.guardIf)) return input.acceptToken(terms.guardIf, end)
    if (stack.canShift(keyword) && (keyword !== terms.loopKeyword || startsBlock(input, end)))
      return input.acceptToken(keyword, end)
  }
  if (word === 'in' && stack.canShift(terms.forIn)) return input.acceptToken(terms.forIn, end)

  const operator = operators.get(word)
  if (operator !== undefined && stack.canShift(operator)) return input.acceptToken(operator, end)

  if (
    peek(input, end) === PIPE &&
    pipeRedirectPattern.test(word) &&
    stack.canShift(terms.PipeRedirect)
  )
    return input.acceptToken(terms.PipeRedirect, end + 1)
  if (redirectPattern.test(word) && stack.canShift(terms.RedirectOp))
    return input.acceptToken(terms.RedirectOp, end)

  if (binaryPrefixPattern.test(word) && peek(input, end) === BRACKET_OPEN) {
    const close = readUntil(input, end, (next) => next === BRACKET_CLOSE || next < 0)
    if (stack.canShift(terms.Binary))
      return input.acceptToken(terms.Binary, peek(input, close) < 0 ? close : close + 1)
  }

  const [kind, length] = valueLength(word)
  if (kind !== terms.BareWord && kind !== terms.Glob && stack.canShift(kind))
    return input.acceptToken(kind, length)

  if (input.next === DASH && stack.canShift(terms.Flag)) {
    const flagEnd = readUntil(input, 0, (next) => {
      return isDelimiter(next) || next === EQUALS || next === COLON || next === COMMA || next === AT
    })
    if (flagPattern.test(readText(input, 0, flagEnd))) return input.acceptToken(terms.Flag, flagEnd)
  }

  if (stack.canShift(terms.CommandName))
    return input.acceptToken(terms.CommandName, extendCommand(input, word, end))

  if (stack.canShift(kind)) input.acceptToken(kind, length)
}

export const mainTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  if (char < 0 || isBlank(char) || char === NEWLINE) return
  if (inString(stack)) return
  if (char === BRACE_OPEN) return tokenizeBrace(input, stack)
  if (char === DOT && tokenizeDots(input, stack)) return
  if (tokenizePunctuation(input, stack)) return
  if (char === LOWERCASE_R && peek(input, 1) === HASH && stack.canShift(terms.rawString)) {
    const length = readRawString(input)
    if (length > 0) return input.acceptToken(terms.rawString, length)
  }
  if (isDelimiter(char)) return
  if (
    char === DOLLAR &&
    !stack.canShift(terms.VariableName) &&
    !stack.canShift(terms.ParameterName)
  )
    return
  if (tokenizeName(input, stack)) return
  tokenizeWord(input, stack)
}, contextual)
