import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  DIGIT_ONE,
  LOWERCASE_B,
  LOWERCASE_E,
  LOWERCASE_O,
  LOWERCASE_P,
  UPPERCASE_E,
  AMPERSAND,
  CARET,
  LESS_THAN,
  PERCENT,
  PIPE,
  BACKSLASH,
  BACKTICK,
  BANG,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  BYTE_ORDER_MARK,
  COLON,
  COMMA,
  DASH,
  DIGIT_NINE,
  DIGIT_SEVEN,
  DIGIT_ZERO,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  EQUALS,
  GREATER_THAN,
  HASH,
  LATIN_MIN,
  LOWERCASE_A,
  LOWERCASE_F,
  LOWERCASE_U,
  LOWERCASE_X,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PLUS,
  SEMICOLON,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  STAR,
  TAB,
  TILDE,
  ARROW_OPERATORS,
  COMPARE_OPERATORS,
  DIVIDE,
  PLUS_OPERATORS,
  QUESTION,
  POWER_OPERATORS,
  TIMES_OPERATORS,
  UNARY_OPERATORS,
  RANGE_OPERATORS,
  ASSIGN_OPERATORS,
  OPERATOR_SUFFIXES,
  UNICODE_MINUS,
  PLUS_MINUS,
  MINUS_PLUS,
  XOR,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_F,
  UPPERCASE_U,
  UPPERCASE_Z,
  AT,
} from './unicode.ts'

const operators = new Map<string, number>()

function addOperators(term: number, list: readonly string[]): void {
  for (const operator of list) operators.set(operator, term)
}

addOperators(terms.PlusOp, ['+', '-', '|', '++'])
addOperators(terms.TimesOp, ['*', '/', '//', '%', '\\'])
addOperators(terms.PowerOp, ['^'])
addOperators(terms.ShiftOp, ['<<', '>>', '>>>'])
addOperators(terms.CompareOp, ['==', '!=', '===', '!==', '<', '<=', '>', '>='])
addOperators(terms.SubtypeOp, ['<:', '>:'])
addOperators(terms.ArrowOp, ['-->', '<--', '<-->'])
addOperators(terms.PipeOp, ['|>'])
addOperators(terms.UpdateOp, [
  ...['+', '-', '*', '/', '//', '\\', '^', '%', '<<', '>>', '>>>', '|', '&', DIVIDE, XOR].map(
    (op) => `${op}=`,
  ),
  ':=',
  '$=',
])
addOperators(terms.equals, ['='])
addOperators(terms.pairArrow, ['=>'])
addOperators(terms.arrowFunctionOp, ['->'])
addOperators(terms.question, ['?'])
addOperators(terms.bang, ['!'])
addOperators(terms.tilde, ['~'])
addOperators(terms.amp, ['&'])
addOperators(terms.dollar, ['$'])
addOperators(terms.andAnd, ['&&'])
addOperators(terms.orOr, ['||'])
addOperators(terms.pipeLeft, ['<|'])
addOperators(terms.dot, ['.'])
addOperators(terms.dotDot, ['..'])
addOperators(terms.ellipsis, ['...'])

const undottable = new Set([
  terms.dot,
  terms.dotDot,
  terms.ellipsis,
  terms.question,
  terms.arrowFunctionOp,
  terms.dollar,
])

const maxOperatorLength = 4

const unicodeOperatorClasses: readonly [readonly (readonly [number, number])[], number][] = [
  [PLUS_OPERATORS, terms.PlusOp],
  [TIMES_OPERATORS, terms.TimesOp],
  [POWER_OPERATORS, terms.PowerOp],
  [COMPARE_OPERATORS, terms.CompareOp],
  [ARROW_OPERATORS, terms.ArrowOp],
  [RANGE_OPERATORS, terms.dotDot],
  [ASSIGN_OPERATORS, terms.UpdateOp],
  [UNARY_OPERATORS, terms.UnaryOp],
]

function inRanges(ranges: readonly (readonly [number, number])[], char: number): boolean {
  return ranges.some(([from, to]) => char >= from && char <= to)
}

function unicodeOperator(char: number): number | undefined {
  if (char < LATIN_MIN) return undefined
  return unicodeOperatorClasses.find(([ranges]) => inRanges(ranges, char))?.[1]
}

function isUnaryOperator(char: number): boolean {
  return (
    inRanges(UNARY_OPERATORS, char) ||
    char === UNICODE_MINUS ||
    char === PLUS_MINUS ||
    char === MINUS_PLUS
  )
}

const suffixable = new Set([
  terms.PlusOp,
  terms.TimesOp,
  terms.PowerOp,
  terms.ShiftOp,
  terms.CompareOp,
  terms.ArrowOp,
  terms.PipeOp,
  terms.SubtypeOp,
])

function suffixLength(input: InputStream, start: number): number {
  let end = start
  while (inRanges(OPERATOR_SUFFIXES, peek(input, end))) end++
  return end - start
}

function matchOperator(input: InputStream, start: number): [number, number] | null {
  for (let length = maxOperatorLength; length > 0; length--) {
    const term = operators.get(readWord(input, start, start + length))
    if (term !== undefined) return withSuffix(input, start, term, length)
  }
  const term = unicodeOperator(peek(input, start))
  return term === undefined ? null : withSuffix(input, start, term, 1)
}

function withSuffix(
  input: InputStream,
  start: number,
  term: number,
  length: number,
): [number, number] {
  return [term, suffixable.has(term) ? length + suffixLength(input, start + length) : length]
}

export const opTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const char = input.next
  if (char < 0 || (char === DOT && isDigit(peek(input, 1)))) return
  const direct = matchOperator(input, 0)
  if (char === DOT) {
    const dotted = matchOperator(input, 1)
    if (dotted && !undottable.has(dotted[0]) && (!direct || dotted[1] + 1 > direct[1])) {
      input.acceptToken(dotted[0] === terms.equals ? terms.UpdateOp : dotted[0], dotted[1] + 1)
      return
    }
  }
  if (direct) input.acceptToken(direct[0], direct[1])
})

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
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

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB
}

function isIdentifierStart(char: number): boolean {
  return (
    (char >= LOWERCASE_A && char <= LOWERCASE_Z) ||
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) ||
    char === UNDERSCORE ||
    (char >= LATIN_MIN && char !== BYTE_ORDER_MARK && unicodeOperator(char) === undefined)
  )
}

function isIdentifierChar(char: number): boolean {
  return isIdentifierStart(char) || isDigit(char)
}

function isValueEnd(char: number): boolean {
  return (
    isIdentifierChar(char) ||
    char === PAREN_CLOSE ||
    char === BRACKET_CLOSE ||
    char === BRACE_CLOSE ||
    char === SINGLE_QUOTE ||
    char === BANG ||
    char === DOUBLE_QUOTE
  )
}

function identifierLength(input: InputStream, start: number): number {
  let end = start
  while (true) {
    const char = peek(input, end)
    if (isIdentifierChar(char)) end++
    else if (char === BANG && peek(input, end + 1) !== EQUALS) end++
    else return end
  }
}

function readWord(input: InputStream, start: number, end: number): string {
  let word = ''
  for (let offset = start; offset < end; offset++) word += String.fromCharCode(peek(input, offset))
  return word
}

function skipSpaces(input: InputStream, start: number): number {
  let offset = start
  while (isSpace(peek(input, offset))) offset++
  return offset
}

const contentTerms = [
  terms.string3Content,
  terms.stringContent,
  terms.raw3Content,
  terms.rawContent,
  terms.command3Content,
  terms.commandContent,
  terms.rawCommandContent,
]

function isTriple(input: InputStream, offset: number, quote: number): boolean {
  return (
    peek(input, offset) === quote &&
    peek(input, offset + 1) === quote &&
    peek(input, offset + 2) === quote
  )
}

function closeLength(input: InputStream, kind: number, offset: number): number {
  const char = peek(input, offset)
  switch (kind) {
    case terms.stringContent:
    case terms.rawContent:
      return char === DOUBLE_QUOTE ? 1 : 0
    case terms.string3Content:
    case terms.raw3Content:
      return isTriple(input, offset, DOUBLE_QUOTE) ? 3 : 0
    case terms.command3Content:
      return isTriple(input, offset, BACKTICK) ? 3 : 0
    default:
      return char === BACKTICK ? 1 : 0
  }
}

function escapeLength(input: InputStream): number {
  const next = peek(input, 1)
  if (next < 0) return 1
  let max = 0
  const start = 2
  if (next === LOWERCASE_X) max = 2
  else if (next === LOWERCASE_U) max = 4
  else if (next === UPPERCASE_U) max = 8
  else if (next >= DIGIT_ZERO && next <= DIGIT_SEVEN) {
    let end = 2
    while (end < 4 && peek(input, end) >= DIGIT_ZERO && peek(input, end) <= DIGIT_SEVEN) end++
    return end
  } else return 2
  let end = start
  while (end < start + max && isHexDigit(peek(input, end))) end++
  return end
}

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next < 0) return
    const kind = contentTerms.find((term) => stack.canShift(term))
    if (kind === undefined) return
    const raw =
      kind === terms.rawContent || kind === terms.raw3Content || kind === terms.rawCommandContent
    const close = closeLength(input, kind, 0)
    if (close > 0) {
      const end = raw ? identifierLength(input, close) : close
      const term =
        kind === terms.command3Content
          ? terms.command3End
          : close === 3
            ? terms.string3End
            : kind === terms.commandContent || kind === terms.rawCommandContent
              ? terms.commandEnd
              : terms.stringEnd
      input.acceptToken(term, end)
      return
    }
    const first = input.next
    if (!raw && first === DOLLAR) {
      const next = peek(input, 1)
      if (next === PAREN_OPEN) {
        input.acceptToken(terms.interpolationStart, 2)
        return
      }
      if (isIdentifierStart(next)) {
        let end = 2
        while (isIdentifierChar(peek(input, end))) end++
        input.acceptToken(terms.InterpolationVariable, end)
        return
      }
    }
    if (!raw && first === BACKSLASH) {
      input.acceptToken(terms.Escape, escapeLength(input))
      return
    }
    let end = 0
    while (true) {
      const char = peek(input, end)
      if (char < 0 || closeLength(input, kind, end) > 0) break
      if (!raw && (char === DOLLAR || char === BACKSLASH) && end > 0) break
      if (raw && char === BACKSLASH && peek(input, end + 1) >= 0) {
        end += 2
        continue
      }
      end++
      if (char === NEWLINE) break
    }
    if (end > 0) input.acceptToken(kind, end)
  },
  { contextual: true },
)

const separatorStopWords = new Set([
  'in',
  'isa',
  'where',
  'do',
  'end',
  'else',
  'elseif',
  'catch',
  'finally',
  'as',
])

function startsElement(input: InputStream, stack: Stack, offset: number): boolean {
  const char = peek(input, offset)
  const next = peek(input, offset + 1)
  if (isIdentifierStart(char)) {
    const word = readWord(input, offset, identifierLength(input, offset))
    if (word === 'for' || word === 'if') return !stack.canShift(terms.forKeyword)
    return !separatorStopWords.has(word)
  }
  if (isDigit(char)) return true
  switch (char) {
    case PAREN_OPEN:
    case BRACKET_OPEN:
    case BRACE_OPEN:
    case DOUBLE_QUOTE:
    case BACKTICK:
    case SINGLE_QUOTE:
    case AT:
      return true
    case DOT:
      return isDigit(next)
    case COLON:
      return isIdentifierStart(next) || next === PAREN_OPEN
    case DOLLAR:
    case TILDE:
      return next >= 0 && !isSpace(next) && next !== NEWLINE && next !== EQUALS
    case BANG:
      return next !== EQUALS && !isSpace(next)
    case PLUS:
      return next >= 0 && !isSpace(next) && next !== NEWLINE && next !== EQUALS && next !== PLUS
    case DASH:
      return (
        next >= 0 &&
        !isSpace(next) &&
        next !== NEWLINE &&
        next !== EQUALS &&
        next !== GREATER_THAN &&
        next !== DASH
      )
    default:
      return isUnaryOperator(char) && !isSpace(next)
  }
}

function continuesComprehension(input: InputStream, stack: Stack): boolean {
  const start = skipSpaces(input, 1)
  const word = readWord(input, start, identifierLength(input, start))
  return (word === 'for' || word === 'if') && stack.canShift(terms.forKeyword)
}

function blockCommentLength(input: InputStream): number {
  let depth = 1
  let end = 2
  while (true) {
    const char = peek(input, end)
    if (char < 0) return end
    if (char === HASH && peek(input, end + 1) === EQUALS) {
      depth++
      end += 2
    } else if (char === EQUALS && peek(input, end + 1) === HASH) {
      end += 2
      if (--depth === 0) return end
    } else end++
  }
}

export const layoutTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = input.next
    if (char === NEWLINE) {
      const significant = stack.canShift(terms.newline) && !continuesComprehension(input, stack)
      if (!significant && stack.canShift(terms.spaceSep)) {
        let end = 1
        while (isSpace(peek(input, end)) || peek(input, end) === NEWLINE) end++
        if (startsElement(input, stack, end)) {
          input.acceptToken(terms.spaceSep, end)
          return
        }
      }
      input.acceptToken(significant ? terms.newline : terms.ignoredNewline, 1)
    } else if (char === HASH && peek(input, 1) === EQUALS) {
      input.acceptToken(terms.BlockComment, blockCommentLength(input))
    } else if (isSpace(char) && stack.canShift(terms.spaceSep)) {
      const end = skipSpaces(input, 1)
      if (startsElement(input, stack, end)) input.acceptToken(terms.spaceSep, end)
    } else if (isSpace(char) && stack.canShift(terms.docMark)) {
      const end = skipSpaces(input, 1)
      const word = readWord(input, end, identifierLength(input, end))
      if (word && !separatorStopWords.has(word)) input.acceptToken(terms.docMark, end)
    }
  },
  { contextual: true },
)

const openers = new Set([PAREN_OPEN, BRACKET_OPEN, BRACE_OPEN, COMMA, SEMICOLON, NEWLINE])

const operatorSymbolChars = new Set([
  PLUS,
  DASH,
  STAR,
  SLASH,
  BACKSLASH,
  CARET,
  PERCENT,
  LESS_THAN,
  EQUALS,
  GREATER_THAN,
  BANG,
  AMPERSAND,
  PIPE,
  TILDE,
  DOLLAR,
  DOT,
  COLON,
  QUESTION,
])

function symbolOperatorLength(input: InputStream, start: number): number {
  let end = start
  while (
    end < start + 6 &&
    (operatorSymbolChars.has(peek(input, end)) || unicodeOperator(peek(input, end)) !== undefined)
  )
    end++
  return end
}

function quotedLength(input: InputStream, start: number): number {
  let end = start + 1
  while (true) {
    const char = peek(input, end)
    if (char < 0 || char === NEWLINE) return end
    if (char === DOUBLE_QUOTE) return end + 1
    end += char === BACKSLASH && peek(input, end + 1) >= 0 ? 2 : 1
  }
}

function characterLength(input: InputStream): number {
  if (peek(input, 1) === SINGLE_QUOTE && peek(input, 2) === SINGLE_QUOTE) return 3
  let end = 1
  for (let count = 0; count < 12; count++) {
    const char = peek(input, end)
    if (char < 0 || char === NEWLINE) return 0
    if (char === SINGLE_QUOTE) return end > 1 ? end + 1 : 0
    end += char === BACKSLASH && peek(input, end + 1) >= 0 ? 2 : 1
  }
  return 0
}

function startsJuxtaposition(input: InputStream, char: number, prev: number): boolean {
  if (char === PAREN_OPEN) return isDigit(prev) && followsNumber(input)
  if (!isIdentifierStart(char)) return false
  return isDigit(prev) || prev === DOT || prev === PAREN_CLOSE || prev === SINGLE_QUOTE
}

function followsNumber(input: InputStream): boolean {
  let offset = -1
  while (isIdentifierChar(peek(input, offset - 1)) || peek(input, offset - 1) === DOT) offset--
  return isDigit(peek(input, offset))
}

function macroNameLength(input: InputStream, start = 0): number {
  if (isMacroOperatorChar(peek(input, start + 1))) {
    let end = start + 1
    while (isMacroOperatorChar(peek(input, end))) end++
    return end
  }
  if (peek(input, start + 1) === DOT) return peek(input, start + 2) === DOT ? start + 3 : start + 2
  let end = start + 1
  while (true) {
    const next = identifierLength(input, end)
    if (next === end) return end
    end = next
    if (peek(input, end) !== DOT || !isIdentifierStart(peek(input, end + 1))) return end
    end++
  }
}

function isMacroOperatorChar(char: number): boolean {
  return char === LESS_THAN || char === GREATER_THAN || char === BANG
}

function digitsLength(input: InputStream, start: number, valid: (char: number) => boolean): number {
  let end = start
  while (
    valid(peek(input, end)) ||
    (peek(input, end) === UNDERSCORE && valid(peek(input, end + 1)))
  )
    end++
  return end
}

function exponentLength(input: InputStream, start: number): number {
  const char = peek(input, start)
  if (char !== LOWERCASE_E && char !== UPPERCASE_E && char !== LOWERCASE_F) return start
  const sign = peek(input, start + 1) === PLUS || peek(input, start + 1) === DASH ? 1 : 0
  return isDigit(peek(input, start + 1 + sign))
    ? digitsLength(input, start + 1 + sign, isDigit)
    : start
}

function numberLength(input: InputStream, start: number): number {
  const first = peek(input, start)
  const kind = peek(input, start + 1)
  if (first === DIGIT_ZERO && kind === LOWERCASE_X && isHexDigit(peek(input, start + 2))) {
    let end = digitsLength(input, start + 2, isHexDigit)
    if (peek(input, end) === DOT && peek(input, end + 1) !== DOT)
      end = digitsLength(input, end + 1, isHexDigit)
    if (peek(input, end) === LOWERCASE_P) {
      const sign = peek(input, end + 1) === PLUS || peek(input, end + 1) === DASH ? 1 : 0
      if (isDigit(peek(input, end + 1 + sign))) end = digitsLength(input, end + 1 + sign, isDigit)
    }
    return end
  }
  if (first === DIGIT_ZERO && kind === LOWERCASE_B)
    return digitsLength(input, start + 2, isBinaryDigit)
  if (first === DIGIT_ZERO && kind === LOWERCASE_O)
    return digitsLength(input, start + 2, isOctalDigit)
  let end = digitsLength(input, start, isDigit)
  if (
    peek(input, end) === DOT &&
    peek(input, end + 1) !== DOT &&
    !isOperatorAfterDot(input, end + 1)
  ) {
    end = digitsLength(input, end + 1, isDigit)
  }
  return exponentLength(input, end)
}

function isBinaryDigit(char: number): boolean {
  return char === DIGIT_ZERO || char === DIGIT_ONE
}

function isOctalDigit(char: number): boolean {
  return char >= DIGIT_ZERO && char <= DIGIT_SEVEN
}

function isOperatorAfterDot(input: InputStream, start: number): boolean {
  const char = peek(input, start)
  return !isDigit(char) && !isIdentifierStart(char) && matchOperator(input, start) !== null
}

export const numberTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const char = input.next
  if (isDigit(char)) input.acceptToken(terms.Number, numberLength(input, 0))
  else if (char === DOT && isDigit(peek(input, 1)) && !isIdentifierChar(peek(input, -1))) {
    input.acceptToken(terms.Number, exponentLength(input, digitsLength(input, 1, isDigit)))
  }
})

export const operatorTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = input.next
    const prev = peek(input, -1)
    const next = peek(input, 1)
    if (stack.canShift(terms.juxt) && startsJuxtaposition(input, char, prev)) {
      input.acceptToken(terms.juxt)
      return
    }
    switch (char) {
      case SINGLE_QUOTE: {
        if (isValueEnd(prev) && stack.canShift(terms.transpose)) {
          input.acceptToken(terms.transpose, 1)
          return
        }
        const length = characterLength(input)
        if (length > 0) input.acceptToken(terms.Character, length)
        return
      }
      case AT: {
        const end = macroNameLength(input)
        if (end > 1 && endsValue(input, end) && stack.canShift(terms.bareMacroName)) {
          input.acceptToken(terms.bareMacroName, end)
        }
        return
      }
      case COLON: {
        if (next === COLON) {
          input.acceptToken(terms.declOp, 2)
          return
        }
        if (next === EQUALS) return
        if (stack.canShift(terms.importColon)) {
          input.acceptToken(terms.importColon, 1)
          return
        }
        if (stack.canShift(terms.ternaryColon) && isSpace(prev)) {
          input.acceptToken(terms.ternaryColon, 1)
          return
        }
        if (isValueEnd(prev) && stack.canShift(terms.rangeColon)) {
          input.acceptToken(terms.rangeColon, 1)
          return
        }
        if (stack.canShift(terms.Symbol)) {
          if (next === PAREN_OPEN) {
            const end = symbolOperatorLength(input, 2)
            if (end > 2 && peek(input, end) === PAREN_CLOSE)
              input.acceptToken(terms.Symbol, end + 1)
            else input.acceptToken(terms.quoteColon, 1)
            return
          }
          if (isDigit(next) || next === AT) {
            input.acceptToken(
              terms.Symbol,
              isDigit(next) ? numberLength(input, 1) : macroNameLength(input, 1),
            )
            return
          }
          if (isIdentifierStart(next)) {
            let end = identifierLength(input, 1)
            if (peek(input, end) === DOUBLE_QUOTE) end = quotedLength(input, end)
            input.acceptToken(terms.Symbol, end)
            return
          }
          const end = symbolOperatorLength(input, 1)
          const after = peek(input, end)
          if (end > 1 && !isIdentifierChar(after) && (after !== PAREN_OPEN || prev === DOT)) {
            input.acceptToken(terms.Symbol, end)
            return
          }
        }
        if (stack.canShift(terms.rangeColon)) input.acceptToken(terms.rangeColon, 1)
        else if (stack.canShift(terms.colonValue)) input.acceptToken(terms.colonValue, 1)
        else if (stack.canShift(terms.ternaryColon)) input.acceptToken(terms.ternaryColon, 1)
        else input.acceptToken(terms.rangeColon, 1)
        return
      }
      case PAREN_OPEN: {
        const call =
          prev >= 0 && !isSpace(prev) && !openers.has(prev) && stack.canShift(terms.callParen)
        input.acceptToken(call ? terms.callParen : terms.parenOpen, 1)
        return
      }
      case BRACKET_OPEN: {
        const index = isValueEnd(prev) && stack.canShift(terms.indexOpen)
        input.acceptToken(index ? terms.indexOpen : terms.arrayOpen, 1)
        return
      }
      case BRACE_OPEN: {
        const typeArgs = isValueEnd(prev) && stack.canShift(terms.typeArgsOpen)
        input.acceptToken(typeArgs ? terms.typeArgsOpen : terms.braceOpen, 1)
        return
      }
      case SEMICOLON: {
        if (next !== SEMICOLON || !stack.canShift(terms.doubleSemicolon)) return
        let end = 2
        while (peek(input, end) === SEMICOLON) end++
        input.acceptToken(terms.doubleSemicolon, end)
        return
      }
      case DOUBLE_QUOTE: {
        const triple = isTriple(input, 0, DOUBLE_QUOTE)
        if (stack.canShift(terms.rawStart))
          input.acceptToken(triple ? terms.raw3Start : terms.rawStart, triple ? 3 : 1)
        else input.acceptToken(triple ? terms.string3Start : terms.stringStart, triple ? 3 : 1)
        return
      }
      case BACKTICK: {
        if (stack.canShift(terms.rawCommandStart)) input.acceptToken(terms.rawCommandStart, 1)
        else if (isTriple(input, 0, BACKTICK)) input.acceptToken(terms.command3Start, 3)
        else input.acceptToken(terms.commandStart, 1)
        return
      }
    }
  },
  { contextual: true },
)

const keywords = new Map<string, number>([
  ['baremodule', terms.baremoduleKeyword],
  ['break', terms.breakKeyword],
  ['catch', terms.catchKeyword],
  ['const', terms.constKeyword],
  ['continue', terms.continueKeyword],
  ['do', terms.doKeyword],
  ['else', terms.elseKeyword],
  ['elseif', terms.elseifKeyword],
  ['export', terms.exportKeyword],
  ['false', terms.falseKeyword],
  ['finally', terms.finallyKeyword],
  ['for', terms.forKeyword],
  ['function', terms.functionKeyword],
  ['global', terms.globalKeyword],
  ['if', terms.ifKeyword],
  ['import', terms.importKeyword],
  ['let', terms.letKeyword],
  ['local', terms.localKeyword],
  ['macro', terms.macroKeyword],
  ['module', terms.moduleKeyword],
  ['quote', terms.quoteKeyword],
  ['struct', terms.structKeyword],
  ['true', terms.trueKeyword],
  ['try', terms.tryKeyword],
  ['using', terms.usingKeyword],
  ['while', terms.whileKeyword],
])

const contextualKeywords = new Map<string, number>([
  ['where', terms.whereKeyword],
  ['in', terms.inKeyword],
  ['isa', terms.isaKeyword],
  ['as', terms.asKeyword],
  ['type', terms.typeKeyword],
  ['outer', terms.outerKeyword],
])

const numberWords = new Set([
  'Inf',
  'Inf16',
  'Inf32',
  'Inf64',
  'NaN',
  'NaN16',
  'NaN32',
  'NaN64',
  'im',
])

const nothingWords = new Set(['nothing', 'missing'])

const beginValueFollowers = new Set([
  BRACKET_CLOSE,
  COMMA,
  COLON,
  PLUS,
  DASH,
  PAREN_CLOSE,
  STAR,
  SLASH,
  BRACE_CLOSE,
])

function followedByWord(input: InputStream, start: number, word: string): boolean {
  const begin = skipSpaces(input, start)
  if (begin === start) return false
  const end = identifierLength(input, begin)
  return readWord(input, begin, end) === word
}

const nameFollowers = new Set([PAREN_OPEN, COLON, COMMA, PAREN_CLOSE, BRACKET_CLOSE, DOT])

function usedAsName(input: InputStream, end: number): boolean {
  if (nameFollowers.has(peek(input, end))) return true
  const next = skipSpaces(input, end)
  const char = peek(input, next)
  if (char === EQUALS)
    return peek(input, next + 1) !== EQUALS && peek(input, next + 1) !== GREATER_THAN
  const word = readWord(input, next, identifierLength(input, next))
  return word === 'in' || word === 'isa'
}

const valueTerminators = new Set([
  NEWLINE,
  SEMICOLON,
  HASH,
  PAREN_CLOSE,
  BRACKET_CLOSE,
  BRACE_CLOSE,
  COMMA,
])

function endsValue(input: InputStream, end: number): boolean {
  const next = skipSpaces(input, end)
  const char = peek(input, next)
  if (char < 0 || valueTerminators.has(char)) return true
  return readWord(input, next, identifierLength(input, next)) === 'end'
}

function wordTerm(input: InputStream, stack: Stack, word: string, end: number): number {
  const keyword = keywords.get(word)
  if (keyword !== undefined) return keyword
  const contextual = contextualKeywords.get(word)
  if (contextual !== undefined) {
    return stack.canShift(contextual) && !usedAsName(input, end) ? contextual : terms.identifier
  }
  switch (word) {
    case 'return':
      return endsValue(input, end) ? terms.bareReturnKeyword : terms.returnKeyword
    case 'end':
      if (stack.canShift(terms.endKeyword)) return terms.endKeyword
      return stack.canShift(terms.endValue) ? terms.endValue : terms.endKeyword
    case 'begin':
      return stack.canShift(terms.beginValue) &&
        beginValueFollowers.has(peek(input, skipSpaces(input, end)))
        ? terms.beginValue
        : terms.beginKeyword
    case 'abstract':
      return followedByWord(input, end, 'type') && stack.canShift(terms.abstractKeyword)
        ? terms.abstractKeyword
        : terms.identifier
    case 'primitive':
      return followedByWord(input, end, 'type') && stack.canShift(terms.primitiveKeyword)
        ? terms.primitiveKeyword
        : terms.identifier
    case 'mutable':
      return followedByWord(input, end, 'struct') && stack.canShift(terms.mutableKeyword)
        ? terms.mutableKeyword
        : terms.identifier
    case 'public': {
      const next = skipSpaces(input, end)
      return next > end &&
        (isIdentifierStart(peek(input, next)) || peek(input, next) === AT) &&
        stack.canShift(terms.publicKeyword)
        ? terms.publicKeyword
        : terms.identifier
    }
  }
  if (numberWords.has(word) && stack.canShift(terms.numberWord)) return terms.numberWord
  if (nothingWords.has(word) && stack.canShift(terms.Nothing)) return terms.Nothing
  return terms.identifier
}

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!isIdentifierStart(input.next)) return
    const end = identifierLength(input, 0)
    const after = peek(input, end)
    if ((after === DOUBLE_QUOTE || after === BACKTICK) && stack.canShift(terms.stringPrefix)) {
      input.acceptToken(terms.stringPrefix, end)
      return
    }
    if (peek(input, -1) === DOT && peek(input, -2) !== DOT) {
      input.acceptToken(terms.identifier, end)
      return
    }
    input.acceptToken(wordTerm(input, stack, readWord(input, 0, end), end), end)
  },
  { contextual: true },
)
