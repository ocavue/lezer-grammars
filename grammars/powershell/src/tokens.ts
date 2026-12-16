import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  AT,
  BACKSLASH,
  BACKTICK,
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
  DIGIT_ONE,
  DIGIT_SIX,
  DIGIT_TWO,
  DIGIT_ZERO,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  FORM_FEED,
  GREATER_THAN,
  HASH,
  LATIN_START,
  LAST_QUOTE,
  LEFT_DOUBLE_QUOTE,
  LEFT_SINGLE_QUOTE,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  NO_BREAK_SPACE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  PIPE,
  RIGHT_DOUBLE_QUOTE,
  PLUS,
  QUESTION,
  SEMICOLON,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  STAR,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
  VERTICAL_TAB,
} from './unicode.ts'

const keywords = new Map<string, number>([
  ['if', terms.ifKeyword],
  ['elseif', terms.elseifKeyword],
  ['else', terms.elseKeyword],
  ['while', terms.whileKeyword],
  ['until', terms.untilKeyword],
  ['do', terms.doKeyword],
  ['for', terms.forKeyword],
  ['foreach', terms.foreachKeyword],
  ['in', terms.inKeyword],
  ['switch', terms.switchKeyword],
  ['default', terms.defaultKeyword],
  ['try', terms.tryKeyword],
  ['catch', terms.catchKeyword],
  ['finally', terms.finallyKeyword],
  ['trap', terms.trapKeyword],
  ['function', terms.functionKeyword],
  ['filter', terms.filterKeyword],
  ['workflow', terms.workflowKeyword],
  ['param', terms.paramKeyword],
  ['begin', terms.beginKeyword],
  ['process', terms.processKeyword],
  ['end', terms.endKeyword],
  ['clean', terms.cleanKeyword],
  ['dynamicparam', terms.dynamicparamKeyword],
  ['class', terms.classKeyword],
  ['enum', terms.enumKeyword],
  ['static', terms.staticKeyword],
  ['hidden', terms.hiddenKeyword],
  ['return', terms.returnKeyword],
  ['throw', terms.throwKeyword],
  ['exit', terms.exitKeyword],
  ['break', terms.breakKeyword],
  ['continue', terms.continueKeyword],
  ['using', terms.usingKeyword],
  ['base', terms.baseKeyword],
  ['namespace', terms.namespaceKeyword],
  ['module', terms.moduleKeyword],
  ['assembly', terms.assemblyKeyword],
])

const blockKeywords = new Set([
  terms.beginKeyword,
  terms.processKeyword,
  terms.endKeyword,
  terms.cleanKeyword,
  terms.dynamicparamKeyword,
])

const continuationKeywords = new Set(['else', 'elseif', 'catch', 'finally'])

const operators = new Map<string, number>()
for (const name of ['eq', 'ne', 'gt', 'ge', 'lt', 'le', 'like', 'notlike', 'match', 'notmatch']) {
  for (const prefix of ['', 'c', 'i']) operators.set(prefix + name, terms.CompareOp)
}
for (const name of ['contains', 'notcontains', 'in', 'notin', 'replace', 'split']) {
  for (const prefix of ['', 'c', 'i']) operators.set(prefix + name, terms.CompareOp)
}
for (const name of ['join', 'is', 'isnot', 'as']) operators.set(name, terms.CompareOp)
for (const name of ['and', 'or', 'xor', 'not']) operators.set(name, terms.LogicOp)
for (const name of ['band', 'bor', 'bxor', 'bnot', 'shl', 'shr'])
  operators.set(name, terms.BitwiseOp)
operators.set('f', terms.FormatOp)

const numberPattern =
  /^[+-]?(?:0x[\da-f]+|0b[01]+|(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?:[ldnys]|u[lys]?)?(?:[kmgtp]b)?$/i

function isSpace(char: number): boolean {
  return (
    char === SPACE ||
    char === TAB ||
    char === VERTICAL_TAB ||
    char === FORM_FEED ||
    char === CARRIAGE_RETURN ||
    char === NO_BREAK_SPACE ||
    char === BYTE_ORDER_MARK
  )
}

function isLetter(char: number): boolean {
  return (
    (char >= LOWERCASE_A && char <= LOWERCASE_Z) ||
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) ||
    (char >= LATIN_START &&
      char !== BYTE_ORDER_MARK &&
      (char < LEFT_SINGLE_QUOTE || char > LAST_QUOTE))
  )
}

function isDigit(char: number): boolean {
  return char >= DIGIT_ZERO && char <= DIGIT_NINE
}

function isIdentifierChar(char: number): boolean {
  return isLetter(char) || isDigit(char) || char === UNDERSCORE
}

function isWordEnd(char: number): boolean {
  return (
    char < 0 ||
    char === NEWLINE ||
    isSpace(char) ||
    char === SEMICOLON ||
    char === PIPE ||
    char === AMPERSAND ||
    char === PAREN_OPEN ||
    char === PAREN_CLOSE ||
    char === BRACE_OPEN ||
    char === BRACE_CLOSE ||
    char === COMMA ||
    isDoubleQuote(char) ||
    char === SINGLE_QUOTE ||
    char === LESS_THAN ||
    char === GREATER_THAN ||
    char === DOLLAR
  )
}

function isCommandStart(char: number): boolean {
  return (
    isIdentifierChar(char) ||
    char === DOT ||
    char === BACKSLASH ||
    char === SLASH ||
    char === TILDE ||
    char === PERCENT ||
    char === QUESTION
  )
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let i = from; i < to; i++) text += String.fromCodePoint(input.peek(i))
  return text
}

function scanWord(input: InputStream, from: number): number {
  let i = from
  while (true) {
    const char = peek(input, i)
    if (char === BACKTICK) {
      const next = peek(input, i + 1)
      if (next < 0 || next === NEWLINE || next === CARRIAGE_RETURN) return i
      i += 2
      continue
    }
    if (isWordEnd(char) && !(char === DOLLAR && !isVariableStart(peek(input, i + 1)))) return i
    i++
  }
}

function scanIdentifier(input: InputStream, from: number): number {
  let i = from
  while (isIdentifierChar(peek(input, i))) i++
  return i
}

function skipBlank(input: InputStream, from: number): number {
  let i = from
  while (true) {
    const char = peek(input, i)
    if (char !== NEWLINE && !isSpace(char)) return i
    i++
  }
}

function redirectLength(input: InputStream): number {
  const char = input.next
  let i = 0
  if ((char >= DIGIT_ONE && char <= DIGIT_SIX) || char === STAR) i = 1
  if (peek(input, i) !== GREATER_THAN) return 0
  i++
  const next = peek(input, i)
  if (next === GREATER_THAN) return i + 1
  if (next === AMPERSAND) {
    const target = peek(input, i + 1)
    if (target === DIGIT_ONE || target === DIGIT_TWO) return i + 2
  }
  return i
}

function isDoubleQuote(char: number): boolean {
  return char === DOUBLE_QUOTE || char === LEFT_DOUBLE_QUOTE || char === RIGHT_DOUBLE_QUOTE
}

function isVariableStart(char: number): boolean {
  return (
    isIdentifierChar(char) ||
    char === BRACE_OPEN ||
    char === PAREN_OPEN ||
    char === DOLLAR ||
    char === QUESTION ||
    char === CARET
  )
}

function readDoubleContent(input: InputStream, here: boolean): void {
  const contentTerm = here ? terms.hereContent : terms.stringContent
  if (here && peek(input, -1) === NEWLINE && input.next === DOUBLE_QUOTE && peek(input, 1) === AT) {
    input.acceptToken(terms.hereDoubleEnd, 2)
    return
  }
  let i = 0
  while (true) {
    const char = peek(input, i)
    if (char < 0) break
    if (isDoubleQuote(char) && !here) {
      if (i > 0) break
      if (isDoubleQuote(peek(input, 1))) input.acceptToken(terms.Escape, 2)
      else input.acceptToken(terms.stringEnd, 1)
      return
    }
    if (char === BACKTICK) {
      if (i > 0) break
      input.acceptToken(peek(input, 1) < 0 ? contentTerm : terms.Escape, peek(input, 1) < 0 ? 1 : 2)
      return
    }
    if (char === DOLLAR && isVariableStart(peek(input, i + 1))) break
    i++
    if (char === NEWLINE) break
  }
  if (i > 0) input.acceptToken(contentTerm, i)
}

function readSingleContent(input: InputStream): void {
  let i = 0
  while (true) {
    const char = peek(input, i)
    if (char < 0) break
    if (char === SINGLE_QUOTE) {
      if (i > 0) break
      if (peek(input, 1) === SINGLE_QUOTE) input.acceptToken(terms.Escape, 2)
      else input.acceptToken(terms.singleEnd, 1)
      return
    }
    i++
    if (char === NEWLINE) break
  }
  if (i > 0) input.acceptToken(terms.singleContent, i)
}

function readHereSingleContent(input: InputStream): void {
  if (peek(input, -1) === NEWLINE && input.next === SINGLE_QUOTE && peek(input, 1) === AT) {
    input.acceptToken(terms.hereSingleEnd, 2)
    return
  }
  let i = 0
  while (true) {
    const char = peek(input, i)
    if (char < 0) break
    i++
    if (char === NEWLINE) break
  }
  if (i > 0) input.acceptToken(terms.hereSingleContent, i)
}

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.stringContent)) readDoubleContent(input, false)
    else if (stack.canShift(terms.singleContent)) readSingleContent(input)
    else if (stack.canShift(terms.hereContent)) readDoubleContent(input, true)
    else if (stack.canShift(terms.hereSingleContent)) readHereSingleContent(input)
  },
  { contextual: true },
)

function lastCodeChar(input: InputStream): number {
  let from = -1
  while (from > -1000 && peek(input, from - 1) >= 0 && peek(input, from - 1) !== NEWLINE) from--
  let last = -1
  let quote = -1
  for (let i = from; i < 0; i++) {
    const char = peek(input, i)
    if (quote >= 0) {
      if (char === quote) quote = -1
      else if (char === BACKTICK && quote === DOUBLE_QUOTE) i++
    } else if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE) {
      quote = char
      last = char
    } else if (char === HASH && (i === from || isSpace(peek(input, i - 1)))) {
      break
    } else if (!isSpace(char)) {
      last = char
    }
  }
  return last
}

function continuesStatement(input: InputStream, from: number): boolean {
  const last = lastCodeChar(input)
  if (last === COMMA) return true
  const start = skipBlank(input, from)
  const char = peek(input, start)
  if (char === PIPE) return peek(input, start + 1) !== PIPE
  const end = scanIdentifier(input, start)
  if (end === start) return false
  const word = readText(input, start, end).toLowerCase()
  return continuationKeywords.has(word) || (word === 'param' && last === BRACKET_CLOSE)
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = input.next
    if (char === BACKTICK) {
      const next = peek(input, 1)
      if (next === NEWLINE) input.acceptToken(terms.LineContinuation, 2)
      else if (next === CARRIAGE_RETURN && peek(input, 2) === NEWLINE) {
        input.acceptToken(terms.LineContinuation, 3)
      }
      return
    }
    let length = 0
    if (char === NEWLINE) length = 1
    else if (char === CARRIAGE_RETURN && peek(input, 1) === NEWLINE) length = 2
    else return
    if (stack.canShift(terms.newline) && !continuesStatement(input, length)) {
      input.acceptToken(terms.newline, length)
    } else {
      input.acceptToken(terms.ignoredNewline, length)
    }
  },
  { contextual: true },
)

export const postfixTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const previous = peek(input, -1)
    if (previous < 0 || previous === NEWLINE || isSpace(previous)) return
    const char = input.next
    const next = peek(input, 1)
    if (char === DOT) {
      if (next !== DOT && stack.canShift(terms.memberDot)) input.acceptToken(terms.memberDot, 1)
    } else if (char === QUESTION && next === DOT) {
      if (stack.canShift(terms.memberDot)) input.acceptToken(terms.memberDot, 2)
    } else if (char === COLON && next === COLON) {
      if (stack.canShift(terms.staticMember)) input.acceptToken(terms.staticMember, 2)
    } else if (char === QUESTION && next === BRACKET_OPEN) {
      if (stack.canShift(terms.indexStart)) input.acceptToken(terms.indexStart, 2)
    } else if (char === BRACKET_OPEN) {
      if (stack.canShift(terms.indexStart)) input.acceptToken(terms.indexStart, 1)
    } else if (char === BRACE_OPEN) {
      if (stack.canShift(terms.blockStart)) input.acceptToken(terms.blockStart, 1)
    } else if (char === PAREN_OPEN) {
      if (stack.canShift(terms.callStart)) input.acceptToken(terms.callStart, 1)
      else if (stack.canShift(terms.attributeStart)) input.acceptToken(terms.attributeStart, 1)
    }
  },
  { contextual: true },
)

function readDash(input: InputStream, stack: Stack): void {
  const next = peek(input, 1)
  if (stack.canShift(terms.Parameter) || stack.canShift(terms.Word)) {
    if (next === DASH && peek(input, 2) === PERCENT && stack.canShift(terms.stopParsing)) {
      input.acceptToken(terms.stopParsing, 3)
      return
    }
    if (
      (isLetter(next) || next === UNDERSCORE || next === QUESTION) &&
      stack.canShift(terms.Parameter)
    ) {
      let i = 1
      while (true) {
        const char = peek(input, i)
        if (char === COLON) {
          i++
          break
        }
        if (isWordEnd(char)) break
        i++
      }
      input.acceptToken(terms.Parameter, i)
      return
    }
    readArgumentWord(input, stack)
    return
  }
  if (!isLetter(next)) return
  const end = scanIdentifier(input, 1)
  const operator = operators.get(readText(input, 1, end).toLowerCase())
  if (operator !== undefined && stack.canShift(operator)) input.acceptToken(operator, end)
}

function readArgumentWord(input: InputStream, stack: Stack): void {
  const previous = peek(input, -1)
  const attached =
    previous >= 0 && previous !== NEWLINE && !isSpace(previous) && stack.canShift(terms.concatWord)
  if (!attached && !stack.canShift(terms.Word)) return
  const end = scanWord(input, 0)
  if (end === 0) return
  const term = attached
    ? terms.concatWord
    : numberPattern.test(readText(input, 0, end))
      ? terms.wordNumber
      : terms.Word
  input.acceptToken(term, end)
}

function readBareword(input: InputStream, stack: Stack): void {
  const char = input.next
  const end = scanWord(input, 0)
  if (end === 0) return
  const identifierEnd = scanIdentifier(input, 0)
  if (identifierEnd === end) {
    const keyword = keywords.get(readText(input, 0, end).toLowerCase())
    if (
      keyword !== undefined &&
      stack.canShift(keyword) &&
      (!blockKeywords.has(keyword) || peek(input, skipBlank(input, end)) === BRACE_OPEN)
    ) {
      input.acceptToken(keyword, end)
      return
    }
  }
  if (stack.canShift(terms.CommandName) && isCommandStart(char)) {
    const text = readText(input, 0, end)
    if (
      isDigit(char)
        ? !/^\d+[a-z_]/i.test(text) || numberPattern.test(text)
        : numberPattern.test(text)
    )
      return
    input.acceptToken(terms.CommandName, end)
    return
  }
  if (stack.canShift(terms.Word) || stack.canShift(terms.concatWord)) {
    readArgumentWord(input, stack)
    return
  }
  if (stack.canShift(terms.FunctionName)) {
    input.acceptToken(terms.FunctionName, end)
    return
  }
  if (identifierEnd === 0) return
  if (stack.canShift(terms.LabelName)) input.acceptToken(terms.LabelName, identifierEnd)
  else if (stack.canShift(terms.ClassName)) input.acceptToken(terms.ClassName, identifierEnd)
  else if (stack.canShift(terms.PropertyName) && (!isDigit(char) || peek(input, -1) === DOT)) {
    input.acceptToken(terms.PropertyName, identifierEnd)
  } else if (stack.canShift(terms.typeNameWord)) {
    let i = identifierEnd
    while (true) {
      const next = peek(input, i)
      if (next === BACKTICK && isDigit(peek(input, i + 1))) i += 2
      else if (isIdentifierChar(next) || next === DOT || next === PLUS) i++
      else break
    }
    input.acceptToken(terms.typeNameWord, i)
  }
}

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = input.next
    if (char < 0 || char === NEWLINE || isSpace(char)) return
    if (stack.canShift(terms.VerbatimText)) {
      let i = 0
      while (true) {
        const next = peek(input, i)
        if (next < 0 || next === NEWLINE || next === PIPE) break
        i++
      }
      if (i > 0) input.acceptToken(terms.VerbatimText, i)
      return
    }
    if (char === AT) {
      const quote = peek(input, 1)
      const term =
        quote === DOUBLE_QUOTE
          ? terms.hereDoubleStart
          : quote === SINGLE_QUOTE
            ? terms.hereSingleStart
            : -1
      if (term < 0 || !stack.canShift(term)) return
      let i = 2
      while (isSpace(peek(input, i))) i++
      if (peek(input, i) === NEWLINE) input.acceptToken(term, 2)
      return
    }
    if (stack.canShift(terms.RedirectOp)) {
      const length = redirectLength(input)
      if (length > 0) {
        const term = peek(input, length - 2) === AMPERSAND ? terms.mergeRedirect : terms.RedirectOp
        input.acceptToken(term, length)
        return
      }
    }
    if (char === DASH) {
      readDash(input, stack)
      return
    }
    if (char === AMPERSAND) {
      if (peek(input, 1) !== AMPERSAND && stack.canShift(terms.callOperator)) {
        input.acceptToken(terms.callOperator, 1)
      }
      return
    }
    if (char === DOT && stack.canShift(terms.dotSource)) {
      const next = peek(input, 1)
      if (next === NEWLINE || next === BRACE_OPEN || isSpace(next)) {
        input.acceptToken(terms.dotSource, 1)
        return
      }
    }
    if (char === COLON && stack.canShift(terms.Label) && isLetter(peek(input, 1))) {
      input.acceptToken(terms.Label, scanIdentifier(input, 1))
      return
    }
    if (char === HASH) return
    readBareword(input, stack)
  },
  { contextual: true },
)

export function specializeVariable(value: unknown, _stack: unknown): number {
  const name = String(value).toLowerCase()
  if (name === '$true' || name === '$false') return terms.Boolean
  if (name === '$null') return terms.Null
  return -1
}
