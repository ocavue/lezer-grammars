import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  BACKSLASH,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  DASH,
  DIGIT_NINE,
  DIGIT_SEVEN,
  DIGIT_ZERO,
  DOLLAR,
  DOUBLE_QUOTE,
  EQUALS,
  FORM_FEED,
  GREATER_THAN,
  HASH,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_C,
  LOWERCASE_F,
  LOWERCASE_U,
  LOWERCASE_X,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PIPE,
  SEMICOLON,
  SINGLE_QUOTE,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_F,
  UPPERCASE_U,
  UPPERCASE_X,
  UPPERCASE_Z,
  VERTICAL_TAB,
} from './unicode.ts'

const keywords = new Map<string, number>([
  ['if', terms.ifKeyword],
  ['else', terms.elseKeyword],
  ['end', terms.endKeyword],
  ['for', terms.forKeyword],
  ['in', terms.inKeyword],
  ['while', terms.whileKeyword],
  ['switch', terms.switchKeyword],
  ['case', terms.caseKeyword],
  ['function', terms.functionKeyword],
  ['begin', terms.beginKeyword],
  ['return', terms.returnKeyword],
  ['break', terms.breakKeyword],
  ['continue', terms.continueKeyword],
  ['and', terms.andKeyword],
  ['or', terms.orKeyword],
  ['not', terms.notKeyword],
  ['time', terms.timeKeyword],
  ['command', terms.commandKeyword],
  ['builtin', terms.builtinKeyword],
  ['exec', terms.execKeyword],
  ['!', terms.bang],
])

const decorators = new Set([terms.commandKeyword, terms.builtinKeyword, terms.execKeyword])

const contextual = { contextual: true }

const MAX_COMMENT_LINES = 20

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

function isOperator(char: number): boolean {
  return (
    char === SEMICOLON ||
    char === PIPE ||
    char === LESS_THAN ||
    char === GREATER_THAN ||
    char === PAREN_OPEN ||
    char === PAREN_CLOSE
  )
}

function isDigit(char: number): boolean {
  return char >= DIGIT_ZERO && char <= DIGIT_NINE
}

function isHexDigit(char: number): boolean {
  return (
    isDigit(char) ||
    (char >= LOWERCASE_A && char <= LOWERCASE_F) ||
    (char >= UPPERCASE_A && char <= UPPERCASE_F)
  )
}

function isNameStart(char: number): boolean {
  return (
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) ||
    (char >= LOWERCASE_A && char <= LOWERCASE_Z) ||
    char === UNDERSCORE
  )
}

function isVariableChar(char: number): boolean {
  if (isNameStart(char) || isDigit(char)) return true
  return char > 127 && char !== BYTE_ORDER_MARK && /[\p{L}\p{N}]/u.test(String.fromCodePoint(char))
}

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let offset = from; offset < to; offset++) text += String.fromCodePoint(peek(input, offset))
  return text
}

function variableLength(input: InputStream, offset: number): number {
  let end = offset
  while (peek(input, end) === DOLLAR) end++
  if (!isVariableChar(peek(input, end))) return 0
  while (isVariableChar(peek(input, end))) end++
  return end - offset
}

function startsExpansion(input: InputStream, offset: number): boolean {
  return peek(input, offset + 1) === PAREN_OPEN || variableLength(input, offset) > 0
}

function countWhile(
  input: InputStream,
  from: number,
  max: number,
  test: (char: number) => boolean,
): number {
  let end = from
  while (end - from < max && test(peek(input, end))) end++
  return end
}

function escapeLength(input: InputStream): number {
  const next = peek(input, 1)
  if (next < 0) return 1
  if (next === LOWERCASE_X || next === UPPERCASE_X)
    return Math.max(countWhile(input, 2, 2, isHexDigit), 2)
  if (next === LOWERCASE_U) return Math.max(countWhile(input, 2, 4, isHexDigit), 2)
  if (next === UPPERCASE_U) return Math.max(countWhile(input, 2, 8, isHexDigit), 2)
  if (next >= DIGIT_ZERO && next <= DIGIT_SEVEN)
    return countWhile(input, 1, 3, (char) => char >= DIGIT_ZERO && char <= DIGIT_SEVEN)
  if (next === LOWERCASE_C && peek(input, 2) >= 0 && peek(input, 2) !== NEWLINE) return 3
  return 2
}

function endsAmpersandWord(char: number): boolean {
  return (
    isBlank(char) ||
    isLineEnd(char) ||
    isOperator(char) ||
    char === AMPERSAND ||
    char === BRACE_CLOSE
  )
}

function readWord(input: InputStream): number {
  let end = input.next === BRACE_CLOSE ? 1 : 0
  while (true) {
    const char = peek(input, end)
    if (isBlank(char) || isLineEnd(char) || isOperator(char)) break
    if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE || char === BACKSLASH) break
    if (char === BRACE_OPEN || char === BRACE_CLOSE) break
    if (char === DOLLAR && startsExpansion(input, end)) break
    if (char === AMPERSAND && endsAmpersandWord(peek(input, end + 1))) break
    end++
  }
  return end
}

function isEscaped(input: InputStream, offset: number): boolean {
  let count = 0
  while (peek(input, offset - count - 1) === BACKSLASH) count++
  return count % 2 === 1
}

function isJoined(input: InputStream): boolean {
  const previous = peek(input, -1)
  if (isBlank(previous)) return isEscaped(input, -1)
  return !(
    isLineEnd(previous) ||
    previous === SEMICOLON ||
    previous === PIPE ||
    previous === LESS_THAN ||
    previous === GREATER_THAN ||
    previous === PAREN_OPEN ||
    previous === BRACE_OPEN ||
    previous === AMPERSAND
  )
}

function startsPart(char: number): boolean {
  return (
    !(isBlank(char) || isLineEnd(char) || isOperator(char) || char === AMPERSAND) ||
    char === PAREN_OPEN
  )
}

function endsKeyword(char: number): boolean {
  return isBlank(char) || isLineEnd(char) || isOperator(char) || char === AMPERSAND
}

function startsDecoratedCommand(input: InputStream, offset: number): boolean {
  while (isBlank(peek(input, offset))) offset++
  const char = peek(input, offset)
  return !(isLineEnd(char) || char === DASH || char === AMPERSAND || isOperator(char))
}

function isIndexable(char: number): boolean {
  return isVariableChar(char) || char === BRACKET_CLOSE || char === PAREN_CLOSE
}

function assignmentLength(input: InputStream, end: number): number {
  if (!isNameStart(input.next)) return 0
  let offset = 1
  while (offset < end && (isNameStart(peek(input, offset)) || isDigit(peek(input, offset))))
    offset++
  return offset < end && peek(input, offset) === EQUALS ? offset : 0
}

function isFileDescriptor(input: InputStream, end: number): boolean {
  for (let offset = 0; offset < end; offset++) if (!isDigit(peek(input, offset))) return false
  const next = peek(input, end)
  if (next === LESS_THAN) return true
  return next === GREATER_THAN && peek(input, end + 1) !== PIPE
}

function isPipeDescriptor(input: InputStream, end: number): boolean {
  for (let offset = 0; offset < end; offset++) if (!isDigit(peek(input, offset))) return false
  return peek(input, end) === GREATER_THAN && peek(input, end + 1) === PIPE
}

function startsComment(input: InputStream): boolean {
  const previous = peek(input, -1)
  if (isBlank(previous)) return !isEscaped(input, -1)
  return (
    isLineEnd(previous) ||
    previous === SEMICOLON ||
    previous === PIPE ||
    previous === AMPERSAND ||
    previous === PAREN_OPEN
  )
}

function lineStart(input: InputStream, offset: number): number {
  while (peek(input, offset - 1) >= 0 && peek(input, offset - 1) !== NEWLINE) offset--
  return offset
}

function isCommentLine(input: InputStream, start: number): boolean {
  while (isBlank(peek(input, start))) start++
  return peek(input, start) === HASH
}

function endsWithContinuation(input: InputStream, end: number): boolean {
  if (peek(input, end - 1) === CARRIAGE_RETURN) end--
  return peek(input, end - 1) === BACKSLASH && !isEscaped(input, end - 1)
}

function isContinuedComment(input: InputStream): boolean {
  let start = lineStart(input, 0)
  for (let lines = 0; lines < MAX_COMMENT_LINES; lines++) {
    if (!isCommentLine(input, start) || peek(input, start - 1) < 0) return false
    if (endsWithContinuation(input, start - 1)) return true
    start = lineStart(input, start - 1)
  }
  return false
}

function inQuotedText(stack: Stack): boolean {
  return (
    stack.canShift(terms.stringContent) ||
    stack.canShift(terms.rawContent) ||
    stack.canShift(terms.braceText)
  )
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  if (inQuotedText(stack)) return
  if (char === HASH) {
    if (!startsComment(input)) return
    let end = 0
    while (!isLineEnd(peek(input, end))) end++
    while (peek(input, end - 1) === CARRIAGE_RETURN) end--
    return input.acceptToken(terms.Comment, end)
  }
  if (char === BACKSLASH) {
    const next = peek(input, 1)
    if (next === NEWLINE) return input.acceptToken(terms.lineContinuation, 2)
    if (next === CARRIAGE_RETURN && peek(input, 2) === NEWLINE)
      return input.acceptToken(terms.lineContinuation, 3)
    return
  }
  if (char !== NEWLINE) return
  const ignored = !stack.canShift(terms.newline) || isContinuedComment(input)
  input.acceptToken(ignored ? terms.ignoredNewline : terms.newline, 1)
}, contextual)

function closesIndexInString(input: InputStream): boolean {
  for (let offset = 1; ; offset++) {
    const char = peek(input, offset)
    if (isLineEnd(char) || char === DOUBLE_QUOTE) return false
    if (char === BRACKET_CLOSE) return true
  }
}

function tokenizeString(input: InputStream): void {
  const char = input.next
  if (char === BACKSLASH) {
    const next = peek(input, 1)
    if (next === DOUBLE_QUOTE || next === DOLLAR || next === BACKSLASH || next === NEWLINE)
      return input.acceptToken(terms.Escape, 2)
  }
  if (char === DOLLAR) {
    const length = variableLength(input, 0)
    if (length > 0) return input.acceptToken(terms.Variable, length)
  }
  let end = 0
  while (true) {
    const next = peek(input, end)
    if (next < 0 || next === DOUBLE_QUOTE) break
    if (next === DOLLAR && startsExpansion(input, end)) break
    if (next === BACKSLASH) {
      const escaped = peek(input, end + 1)
      if (
        escaped === DOUBLE_QUOTE ||
        escaped === DOLLAR ||
        escaped === BACKSLASH ||
        escaped === NEWLINE
      )
        break
    }
    end++
    if (next === NEWLINE) break
  }
  if (end > 0) input.acceptToken(terms.stringContent, end)
}

function tokenizeRawString(input: InputStream): void {
  if (input.next === BACKSLASH) {
    const next = peek(input, 1)
    if (next === SINGLE_QUOTE || next === BACKSLASH) return input.acceptToken(terms.Escape, 2)
  }
  let end = 0
  while (true) {
    const next = peek(input, end)
    if (next < 0 || next === SINGLE_QUOTE) break
    if (next === BACKSLASH) {
      const escaped = peek(input, end + 1)
      if (escaped === SINGLE_QUOTE || escaped === BACKSLASH) break
    }
    end++
    if (next === NEWLINE) break
  }
  if (end > 0) input.acceptToken(terms.rawContent, end)
}

function tokenizeBraceExpansion(input: InputStream): void {
  const char = input.next
  if (char === BRACE_OPEN) return input.acceptToken(terms.braceExpansionStart, 1)
  if (char === BRACE_CLOSE) return input.acceptToken(terms.braceExpansionEnd, 1)
  if (char === BACKSLASH) return input.acceptToken(terms.Escape, escapeLength(input))
  if (char === DOLLAR) {
    const length = variableLength(input, 0)
    if (length > 0) return input.acceptToken(terms.Variable, length)
  }
  let end = 0
  while (true) {
    const next = peek(input, end)
    if (next < 0 || next === BRACE_OPEN || next === BRACE_CLOSE || next === BACKSLASH) break
    if (next === DOUBLE_QUOTE || next === SINGLE_QUOTE || next === PAREN_OPEN) break
    if (next === DOLLAR && startsExpansion(input, end)) break
    end++
    if (next === NEWLINE) break
  }
  if (end > 0) input.acceptToken(terms.braceText, end)
}

function tokenizeWord(input: InputStream, stack: Stack, end: number): void {
  const char = input.next
  if (!isJoined(input)) {
    if (endsKeyword(peek(input, end)) && end <= 8) {
      const word = readText(input, 0, end)
      if (word === 'if' && stack.canShift(terms.elseIfKeyword))
        return input.acceptToken(terms.elseIfKeyword, end)
      const keyword = keywords.get(word)
      if (
        keyword !== undefined &&
        stack.canShift(keyword) &&
        (!decorators.has(keyword) || startsDecoratedCommand(input, end))
      )
        return input.acceptToken(keyword, end)
    }
    if (isFileDescriptor(input, end)) {
      if (stack.canShift(terms.FileDescriptor)) return input.acceptToken(terms.FileDescriptor, end)
    } else if (isPipeDescriptor(input, end)) return
    if (stack.canShift(terms.forVariable)) return input.acceptToken(terms.forVariable, end)
    if (stack.canShift(terms.FunctionName)) return input.acceptToken(terms.FunctionName, end)
    if (stack.canShift(terms.assignName)) {
      const length = assignmentLength(input, end)
      if (length > 0) return input.acceptToken(terms.assignName, length)
    }
    if (char === DASH && end > 1 && stack.canShift(terms.Option))
      return input.acceptToken(terms.Option, end)
    if (stack.canShift(terms.commandWord)) return input.acceptToken(terms.commandWord, end)
  }
  if (stack.canShift(terms.Word)) input.acceptToken(terms.Word, end)
}

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  if (char < 0) return

  const inString = stack.canShift(terms.stringContent)
  if (
    char === BRACKET_OPEN &&
    isIndexable(peek(input, -1)) &&
    stack.canShift(terms.indexOpen) &&
    (!inString || closesIndexInString(input))
  )
    return input.acceptToken(terms.indexOpen, 1)
  if (inString) return tokenizeString(input)
  if (stack.canShift(terms.rawContent)) return tokenizeRawString(input)
  if (stack.canShift(terms.braceText)) return tokenizeBraceExpansion(input)

  if (isBlank(char) || isLineEnd(char)) return
  if (char === BRACE_CLOSE && stack.canShift(terms.braceClose))
    return input.acceptToken(terms.braceClose, 1)

  const joined = isJoined(input)
  if (joined && startsPart(char) && stack.canShift(terms.concat))
    return input.acceptToken(terms.concat, 0)

  if (char === DOLLAR) {
    if (peek(input, 1) === PAREN_OPEN) return
    const length = variableLength(input, 0)
    if (length > 0) {
      if (stack.canShift(terms.Variable)) input.acceptToken(terms.Variable, length)
      return
    }
  }
  if (char === BACKSLASH) {
    if (stack.canShift(terms.Escape)) input.acceptToken(terms.Escape, escapeLength(input))
    return
  }
  if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE || char === PAREN_OPEN) return
  if (char === BRACE_OPEN) {
    if (!joined && stack.canShift(terms.braceOpen)) return input.acceptToken(terms.braceOpen, 1)
    if (stack.canShift(terms.braceExpansionStart))
      return input.acceptToken(terms.braceExpansionStart, 1)
    return
  }

  const end = readWord(input)
  if (end > 0) tokenizeWord(input, stack, end)
}, contextual)
