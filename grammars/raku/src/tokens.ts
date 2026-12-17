import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import { Expect, Header, Kind, type Context, type Frame } from './context.ts'
import { bracketInfixEnd, infixEnd, infixWordEnd } from './operators.ts'
import * as terms from './parser.gen.terms.ts'
import { adverbName, Flag, isQuoteWord, readString, readWordQuote } from './quotes.ts'
import {
  bracketEnd,
  char,
  closerOf,
  closesOnLine,
  extendedEnd,
  identifierEnd,
  isBlank,
  isDigit,
  isLineEnd,
  isSpace,
  isWord,
  lineEnd,
  nameEnd,
  numberEnd,
  skipBlanks,
  skipSpaces,
  startsWord,
  superscriptEnd,
  symbol,
  text,
} from './scan.ts'
import {
  AMPERSAND,
  ASTERISK,
  AT,
  ATOM,
  BACKSLASH,
  BACKTICK,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CENT,
  COLON,
  COMMA,
  DOLLAR,
  DOT,
  ELLIPSIS,
  EOF,
  EQUALS,
  GREATER,
  HASH,
  HYPER_CLOSE,
  HYPER_OPEN,
  LESS,
  LF,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  SEMICOLON,
  SLASH,
  TILDE,
} from './unicode.ts'
import { constants, functions, keywords, modifiers, traits } from './words.ts'

const BRACKET_SCAN_CHARS = 60

function isTermStart(expect: number): boolean {
  return (
    !isOperandEnd(expect) &&
    expect !== Expect.Name &&
    expect !== Expect.Defined &&
    expect !== Expect.Method
  )
}

/**
 * Tells if the previous token is an operand that a bracket can follow directly.
 */
function isOperandEnd(expect: number): boolean {
  return (
    expect === Expect.Operator ||
    expect === Expect.Traited ||
    expect === Expect.Paired ||
    expect === Expect.Closed
  )
}

function isLineStart(input: InputStream): boolean {
  let i = -1
  while (isBlank(input, i)) i--
  return isLineEnd(input, i)
}

const verbatimBlocks = /^(?:comment|code|input|output|data)$/

function podEnd(input: InputStream): number {
  const directive = text(input, 1, identifierEnd(input, 1))
  if (directive === 'finish') {
    let i = 1
    while (input.peek(i) !== EOF) i++
    return i
  }
  let end = lineEnd(input, 0)
  if (directive === 'begin') {
    const names: string[] = []
    let line = 0
    while (input.peek(line) !== EOF) {
      const word = text(input, line + 1, identifierEnd(input, line + 1))
      if (input.peek(line) === EQUALS && (word === 'begin' || word === 'end')) {
        const start = skipBlanks(input, line + 1 + word.length)
        const name = text(input, start, identifierEnd(input, start))
        if (word === 'begin' && !verbatimBlocks.test(names.at(-1) ?? '')) names.push(name)
        else if (names.at(-1) === name) names.pop()
        if (names.length === 0) break
      }
      end = lineEnd(input, line)
      if (input.peek(end) === EOF) break
      line = skipBlanks(input, end + 1)
    }
    return lineEnd(input, line)
  }
  if (directive === 'config' || directive === 'alias') {
    while (input.peek(end + 1) === EQUALS && isBlank(input, end + 2)) end = lineEnd(input, end + 1)
    return end
  }
  while (input.peek(end) !== EOF) {
    const line = skipBlanks(input, end + 1)
    if (isLineEnd(input, line)) break
    if (input.peek(line) === EQUALS && startsWord(input, line + 1)) break
    end = lineEnd(input, line)
  }
  return end
}

function blockCommentEnd(input: InputStream, start: number): number {
  const open = char(input, start)
  const close = closerOf(open)
  let count = 1
  while (char(input, start + count) === open) count++
  const opener = open.repeat(count)
  const closer = close.repeat(count)
  let depth = 0
  for (let i = start; input.peek(i) !== EOF; i++) {
    const next = char(input, i)
    if (next === open && text(input, i, i + count) === opener) {
      depth++
      i += count - 1
    } else if (next === close && text(input, i, i + count) === closer) {
      i += count - 1
      if (--depth === 0) return i + 1
    }
  }
  return 0
}

function readComment(input: InputStream): void {
  const next = char(input, 1)
  const isDoc = next === '|' || next === '='
  if ((isDoc || input.peek(1) === BACKTICK) && closerOf(char(input, 2)) !== '') {
    const end = blockCommentEnd(input, 2)
    if (end > 0) {
      input.acceptToken(isDoc ? terms.DocComment : terms.Comment, end)
      return
    }
  }
  input.acceptToken(isDoc ? terms.DocComment : terms.Comment, lineEnd(input, 1))
}

function readSkipped(input: InputStream, stack: Stack): boolean {
  const { next } = input
  const context = stack.context as Context
  const isPending = context.heredocs.length > 0
  if (isPending && stack.canShift(terms.heredocBodyStart)) {
    input.acceptToken(terms.heredocBodyStart, 0)
    return true
  }
  if (next === LF && isPending && stack.canShift(terms.heredocNewline)) {
    input.acceptToken(terms.heredocNewline, 1)
    return true
  }
  if (isSpace(input, 0)) {
    let i = 1
    while (isSpace(input, i) && !(isPending && input.peek(i) === LF)) i++
    input.acceptToken(terms.space, i)
    return true
  }
  if (next === HASH) {
    readComment(input)
    return true
  }
  if (next === EQUALS && startsWord(input, 1) && isLineStart(input)) {
    input.acceptToken(terms.Pod, podEnd(input))
    return true
  }
  return false
}

function accept(input: InputStream, term: number, length: number): void {
  if (length > 0) input.acceptToken(term, length)
}

/**
 * The end of a variable after its sigil, or 0 for a sigil that takes an expression.
 */
function variableEnd(input: InputStream, start: number): number {
  const sigil = char(input, start)
  const next = char(input, start + 1)
  let i = start + 1
  if (startsWord(input, i)) {
    return sigil === '&' ? extendedEnd(input, i, false) : nameEnd(input, i)
  }
  if (isDigit(input, i)) {
    while (isDigit(input, i)) i++
    return i
  }
  if (/[*?!.^:=~]/.test(next) && startsWord(input, i + 1)) return nameEnd(input, i + 1)
  if (next === ':' && char(input, i + 1) === ':') {
    return nameEnd(input, i)
  }
  if (sigil === '$' && (/[/!]/.test(next) || next === CENT)) return i + 1
  if (
    next === '<' &&
    sigil !== '&' &&
    closesOnLine(input, i + 1, '>') &&
    !/[\s=<-]/.test(char(input, i + 1))
  ) {
    while (char(input, i) !== '>') i++
    return i + 1
  }
  if (sigil === '&' && next === '[') {
    const name = /^\[[^\s\]]+\]/.exec(text(input, i, i + BRACKET_SCAN_CHARS))
    if (name) return i + name[0].length
  }
  return /[([{$@%&]/.test(next) ? 0 : i
}

function variableTerm(input: InputStream, start: number): number {
  const twigil = char(input, start + 1)
  if (startsWord(input, start + 1)) return terms.VariableName
  if (/[.!]/.test(twigil) && startsWord(input, start + 2)) return terms.InstanceVariable
  return isSpace(input, start + 1) || /[,)=;]/.test(twigil)
    ? terms.VariableName
    : terms.SpecialVariable
}

function readVariable(input: InputStream): void {
  const end = variableEnd(input, 0)
  if (end === 0) input.acceptToken(terms.Operator, 1)
  else input.acceptToken(variableTerm(input, 0), end)
}

const sigils = new Map<string, number>([
  ['$', Flag.Scalar],
  ['@', Flag.Array],
  ['%', Flag.Hash],
  ['&', Flag.Function],
])

/**
 * Tells if a method chain such as `.a.b(` continues an interpolated variable.
 */
function startsChain(input: InputStream, start: number): boolean {
  let i = start
  while (char(input, i) === '.') {
    i++
    if (/[?^+*]/.test(char(input, i)) && startsWord(input, i + 1)) i++
    const end = extendedEnd(input, i, false)
    if (end === i) break
    i = end
    if (char(input, i) === '(') return true
  }
  return char(input, i - 1) === '.' && /[([{<]/.test(char(input, i))
}

function hyperLength(input: InputStream, i: number): number {
  if (char(input, i) === HYPER_CLOSE) return 1
  return text(input, i, i + 2) === '>>' ? 2 : 0
}

function startsPostfix(input: InputStream, i: number, stop: string): boolean {
  const next = char(input, i)
  if (next === '[' || next === '{' || next === '(') return true
  if (next === '<' || next === HYPER_OPEN) {
    const first = char(input, i + 1)
    return (
      /[^\s=]/.test(first) && first !== stop && closesOnLine(input, i + 1, closerOf(next), stop)
    )
  }
  const hyper = hyperLength(input, i)
  return char(input, i + hyper) === '.' && startsChain(input, i + hyper)
}

function interpolatedEnd(input: InputStream, i: number, stop: string): number {
  const sigil = char(input, i)
  const next = char(input, i + 1)
  const isNamed = startsWord(input, i + 1) || isDigit(input, i + 1)
  const isTwigil = /[*?!.^:=~]/.test(next) && startsWord(input, i + 2)
  if (next === stop) return 0
  if (!isNamed && !isTwigil && !(sigil === '$' && /[/!<:]/.test(next)) && next !== CENT) return 0
  const end = variableEnd(input, i)
  if (sigil === '$') return end > i + 1 ? end : 0
  if (sigil === '&') return /^\.?\(/.test(text(input, end, end + 2)) ? end : 0
  return startsPostfix(input, end, stop) ? end : 0
}

function escapeLength(input: InputStream, i: number): number {
  const next = char(input, i + 1)
  if (!next) return 0
  if (/[cxo]/i.test(next)) {
    if (char(input, i + 2) === '[') return (bracketEnd(input, i + 2) || i + 2) - i
    let end = i + 2
    const digits = /x/i.test(next) ? /[\da-f]/i : /\d/
    if (/c/i.test(next) && !isLineEnd(input, end) && !isDigit(input, end)) return 3
    while (digits.test(char(input, end))) end++
    return end - i
  }
  return 1 + symbol(input, i + 1).length
}

function isMark(input: InputStream, i: number): boolean {
  return input.peek(i) >= 0x3_00 && /\p{M}/u.test(char(input, i))
}

function closes(input: InputStream, i: number, { close, count }: Frame): boolean {
  if (isMark(input, i + count * close.length)) return false
  if (count === 1 && close.length === 1) return char(input, i) === close
  const next = symbol(input, i)
  if (next === '') return false
  if (count === 1)
    return next === close || (close.length > 1 && next.length === 1 && close.includes(next))
  return text(input, i, i + count) === close.repeat(count)
}

function readPostfix(input: InputStream, expect: number, stop: string): boolean {
  const next = char(input, 0)
  if (expect === Expect.Method) {
    const end = extendedEnd(input, next === '^' ? 1 : 0, false)
    if (end > 0 && startsWord(input, next === '^' ? 1 : 0)) {
      input.acceptToken(terms.MethodName, end)
      return true
    }
  } else if (expect !== Expect.Operator || !startsPostfix(input, 0, stop)) return false
  if (next === '[') input.acceptToken(terms.subscriptOpen, 1)
  else if (next === '{') input.acceptToken(terms.subscriptBrace, 1)
  else if (next === '(') input.acceptToken(terms.argsOpen, 1)
  else if (next === '<' || next === HYPER_OPEN) {
    input.acceptToken(terms.wordsStart, next === '<' && char(input, 1) === '<' ? 2 : 1)
  } else if (next === '.') {
    input.acceptToken(terms.dot, /[?+*]/.test(char(input, 1)) && startsWord(input, 2) ? 2 : 1)
  } else if (hyperLength(input, 0) > 0) {
    input.acceptToken(terms.postfixOperator, hyperLength(input, 0))
  } else return false
  return true
}

function readContent(input: InputStream, { expect }: Context, frame: Frame): void {
  const { flags, open, close, count } = frame
  const isHeredoc = frame.kind === Kind.Heredoc
  if (isHeredoc && isLineStart(input)) {
    const start = skipBlanks(input, 0)
    const end = start + frame.label.length
    if (text(input, start, end) === frame.label && isLineEnd(input, skipBlanks(input, end))) {
      input.acceptToken(terms.HeredocEnd, end)
      return
    }
  }
  const stop = isHeredoc ? '' : close
  if (readPostfix(input, expect, stop)) return
  let i = 0
  while (input.peek(i) !== EOF) {
    const next = char(input, i)
    let term = 0
    let length = 1
    if (!isHeredoc && closes(input, i, frame)) {
      length = count * (close.length > 1 && count === 1 ? symbol(input, i).length : close.length)
      if (flags & Flag.Nested) term = terms.nestClose
      else if (flags & Flag.Middle) {
        term = terms.stringMiddle
        if (open !== close) {
          const second = skipSpaces(input, i + length)
          if (char(input, second) === open) length = second + 1 - i
          else term = terms.stringEnd
        }
      } else term = terms.stringEnd
    } else if (
      !isHeredoc &&
      next === open &&
      closerOf(open) !== '' &&
      text(input, i, i + count) === open.repeat(count)
    ) {
      term = terms.nestOpen
      length = count
    } else if (next === '\\' && flags > 0) {
      const after = char(input, i + 1)
      if (flags & Flag.Backslash) length = escapeLength(input, i)
      else length = after === '\\' || (after && (after === open || close.includes(after))) ? 2 : 0
      if (length > 0) term = terms.Escape
    } else if (next === '$' && flags & Flag.Scalar && char(input, i + 1) === '(' && stop !== '(') {
      term = terms.parenOpen
      length = 2
    } else if (next === '{' && flags & Flag.Closure) term = terms.interpolationOpen
    else if (flags & (sigils.get(next) ?? 0)) {
      length = interpolatedEnd(input, i, stop) - i
      if (length > 0) term = variableTerm(input, i)
    }
    if (term > 0) {
      if (i === 0) {
        input.acceptToken(term, length)
        return
      }
      break
    }
    i++
    if (next === '\\' && flags > 0 && !isLineEnd(input, i)) i++
    if (next === '\n') break
  }
  accept(input, terms.StringContent, i)
}

function readClass(input: InputStream): void {
  if (input.next === BRACKET_CLOSE) {
    input.acceptToken(terms.bracketClose, 1)
    return
  }
  if (input.next === BACKSLASH) {
    accept(input, terms.Escape, escapeLength(input, 0))
    return
  }
  let i = 0
  while (!isLineEnd(input, i) && !/[\]\\]/.test(char(input, i))) i++
  accept(input, terms.ClassContent, input.peek(i) === LF ? i + 1 : i)
}

const regexDeclarators = /^(?:my|our|state|constant|let|temp)$/

function readRegexColon(input: InputStream): void {
  let i = char(input, 1) === '!' ? 2 : 1
  while (isDigit(input, i)) i++
  const name = adverbName(input, i)
  if (!name) input.acceptToken(terms.RegexOperator, /[!?:]/.test(char(input, 1)) ? 2 : 1)
  else if (i === 1 && regexDeclarators.test(name)) {
    input.acceptToken(terms.statementColon, 1)
  } else input.acceptToken(terms.RegexModifier, i + name.length)
}

function readAssertion(input: InputStream, expect: number): boolean {
  const { next } = input
  if (next === GREATER) {
    input.acceptToken(terms.assertionClose, 1)
    return true
  }
  const isName = expect === Expect.Term
  const isOpen = input.peek(-1) === LESS
  if (next === BRACKET_OPEN && (isName || !isSpace(input, -1))) {
    input.acceptToken(terms.classOpen, 1)
    return true
  }
  if (isName && startsWord(input, 0) && (isOpen || !isSpace(input, -1))) {
    input.acceptToken(terms.AssertionName, extendedEnd(input, 0, true))
    return true
  }
  if (isName && next === COLON) {
    const start = char(input, 1) === '!' ? 2 : 1
    const end = identifierEnd(input, start)
    if (end > start) {
      input.acceptToken(terms.CharacterProperty, end)
      return true
    }
    if (char(input, 1) === ':') {
      input.acceptToken(terms.RegexOperator, 2)
      return true
    }
  }
  if (next === AMPERSAND && startsWord(input, 1)) {
    input.acceptToken(terms.VariableName, nameEnd(input, 1))
    return true
  }
  if (expect === Expect.Operator && !isSpace(input, -1)) {
    if (next === PAREN_OPEN) input.acceptToken(terms.argsOpen, 1)
    else if (next === COLON) input.acceptToken(terms.argumentColon, 1)
    else if (next === LESS) input.acceptToken(terms.wordsStart, 1)
    else if (next === EQUALS) input.acceptToken(terms.RegexOperator, 1)
    else return false
    return true
  }
  return false
}

function readRegexClose(input: InputStream, frame: Frame): boolean {
  if (frame.kind === Kind.Group && char(input, 0) === frame.close) {
    input.acceptToken(input.next === PAREN_CLOSE ? terms.parenClose : terms.bracketClose, 1)
    return true
  }
  let outer: Frame | null = frame
  while (outer && outer.kind > Kind.Regex) outer = outer.parent
  if (!outer || !closes(input, 0, outer)) return false
  if (outer !== frame && outer.close === '>') return false
  if (!outer.open) input.acceptToken(terms.braceClose, 1)
  else if (outer.flags & Flag.Middle) input.acceptToken(terms.regexMiddle, outer.close.length)
  else input.acceptToken(terms.regexEnd, outer.count * outer.close.length)
  return true
}

function readRegex(input: InputStream, stack: Stack, frame: Frame): void {
  if (readRegexClose(input, frame)) return
  if (readSkipped(input, stack)) return
  const { expect } = stack.context as Context
  if (frame.kind === Kind.Assertion && readAssertion(input, expect)) return
  const { next } = input
  const first = char(input, 0)
  const second = char(input, 1)
  const isArgument = expect === Expect.Modifier && !isSpace(input, -1)
  if (isWord(input, 0)) {
    let i = 0
    let isNumeric = true
    while (isWord(input, i)) {
      isNumeric &&= isDigit(input, i)
      i += symbol(input, i).length
    }
    input.acceptToken(isNumeric ? terms.Number : terms.RegexText, i)
    return
  }
  switch (next) {
    case BACKSLASH:
      accept(input, terms.Escape, escapeLength(input, 0))
      return
    case PAREN_OPEN:
      input.acceptToken(isArgument ? terms.argsOpen : terms.captureOpen, 1)
      return
    case BRACKET_OPEN:
      input.acceptToken(terms.groupOpen, 1)
      return
    case BRACE_OPEN:
      input.acceptToken(terms.blockOpen, 1)
      return
    case COLON:
      readRegexColon(input)
      return
    case DOLLAR:
    case AT: {
      if (second === '(') {
        input.acceptToken(terms.parenOpen, 2)
        return
      }
      const hasTwigil = /[*?!.^:=~]/.test(second)
      const isNamed = startsWord(input, hasTwigil ? 2 : 1) || (next === DOLLAR && isDigit(input, 1))
      const isCapture = second === '<' && closesOnLine(input, 2, '>')
      const end = isNamed || isCapture ? variableEnd(input, 0) : 0
      if (end > 0) input.acceptToken(variableTerm(input, 0), end)
      else input.acceptToken(terms.RegexOperator, second === '$' ? 2 : 1)
      return
    }
    case LESS:
      if (second === '<') input.acceptToken(terms.RegexOperator, 2)
      else if (second === '(') input.acceptToken(terms.RegexOperator, 2)
      else if (isSpace(input, 1)) input.acceptToken(terms.wordsStart, 1)
      else input.acceptToken(isArgument ? terms.wordsStart : terms.assertionOpen, 1)
      return
    case PAREN_CLOSE:
      input.acceptToken(terms.RegexOperator, second === '>' ? 2 : 1)
      return
  }
  const quote = readString(input, 0)
  if (quote) {
    input.acceptToken(terms.stringStart, quote.end)
    return
  }
  if (first === HYPER_OPEN || first === HYPER_CLOSE) {
    input.acceptToken(terms.RegexOperator, 1)
    return
  }
  const pair = first + second
  if (/^(?:\.\.|\|\||&&|%%|\*\*|\^\^|>>|~~|[*+?][?!:])$/.test(pair)) {
    input.acceptToken(terms.RegexOperator, pair === '**' && char(input, 2) === '?' ? 3 : 2)
  } else if (/[-!%&*+.=?^|~>\]}]/.test(first)) input.acceptToken(terms.RegexOperator, 1)
  else if (next !== EOF) input.acceptToken(terms.RegexText, symbol(input, 0).length)
}

function startsHash(input: InputStream): boolean {
  let i = skipSpaces(input, 1)
  const first = char(input, i)
  if (first === '}') return true
  if (first === ':') return /[\w!$@%&]/.test(char(input, i + 1))
  if (/[$%@]/.test(first)) {
    if (/[_^:\d]/.test(char(input, i + 1)) && !isWord(input, i + 2)) return false
    const end = variableEnd(input, i)
    if (end === 0) return false
    i = skipSpaces(input, end)
    if (first === '%') return /[,}]/.test(char(input, i))
  } else if (first === '"' || first === "'") {
    if (!closesOnLine(input, i + 1, first)) return false
    i++
    while (char(input, i) !== first) i += char(input, i) === '\\' ? 2 : 1
    i = skipSpaces(input, i + 1)
  } else if (isDigit(input, i)) i = skipSpaces(input, numberEnd(input, i))
  else {
    const end = identifierEnd(input, i)
    if (end === i) return false
    i = skipSpaces(input, end)
  }
  return text(input, i, i + 2) === '=>'
}

function readBrace(input: InputStream, { expect, header, frame }: Context): void {
  const isAttached = !isSpace(input, -1)
  if (expect === Expect.Where) input.acceptToken(terms.whereOpen, 1)
  else if (header === Header.Regex) input.acceptToken(terms.regexOpen, 1)
  else if (header !== Header.None) input.acceptToken(terms.blockOpen, 1)
  else if (expect === Expect.Paired && isAttached) input.acceptToken(terms.blockOpen, 1)
  else if (expect === Expect.Method || (isOperandEnd(expect) && isAttached)) {
    input.acceptToken(terms.subscriptBrace, 1)
  } else {
    const isTerm = isTermStart(expect) && expect !== Expect.Body && expect !== Expect.Start
    const isHash = (isTerm || frame?.kind === Kind.Code) && !isOperandEnd(expect)
    input.acceptToken(isHash && startsHash(input) ? terms.hashOpen : terms.blockOpen, 1)
  }
}

function readParen(input: InputStream, { expect, header, frame }: Context): void {
  const isAttached = !isSpace(input, -1)
  const isSignature = frame?.kind === Kind.Signature || header === Header.Pointy
  if (
    expect === Expect.Declared ||
    expect === Expect.RoutineName ||
    expect === Expect.RegexName ||
    (expect === Expect.Defined && header !== Header.None) ||
    (isSignature && (isAttached ? expect === Expect.Term : expect !== Expect.Where))
  ) {
    input.acceptToken(terms.signatureOpen, 1)
  } else if (expect === Expect.Method || (isOperandEnd(expect) && isAttached)) {
    input.acceptToken(terms.argsOpen, 1)
  } else {
    const end = isTermStart(expect) ? 0 : infixEnd(input, 0)
    if (end > 0) input.acceptToken(terms.Operator, end)
    else input.acceptToken(terms.parenOpen, 1)
  }
}

function readBracket(input: InputStream, { expect }: Context): void {
  const isAttached = !isSpace(input, -1)
  if (expect === Expect.Defined || expect === Expect.TypeName) {
    input.acceptToken(terms.signatureBracket, 1)
  } else if (expect === Expect.Paired && isAttached) {
    input.acceptToken(terms.bracketOpen, 1)
  } else if (
    expect === Expect.Method ||
    (isAttached && (isOperandEnd(expect) || expect === Expect.Name))
  ) {
    input.acceptToken(terms.subscriptOpen, 1)
  } else {
    const end = isLineEnd(input, 1) ? 0 : bracketInfixEnd(input, 0)
    if (end > 0) input.acceptToken(terms.Operator, end)
    else input.acceptToken(terms.bracketOpen, 1)
  }
}

/**
 * Tells if an ambiguous character after an unknown name starts an argument.
 */
function startsArgument(input: InputStream, length: number): boolean {
  const isSpaced = isSpace(input, -1)
  return isSpaced && !isSpace(input, length) && !isLineEnd(input, length)
}

function readAngle(input: InputStream, { expect }: Context): void {
  const open = char(input, 0)
  if (text(input, 0, 3) === '<->') {
    input.acceptToken(terms.Arrow, 3)
    return
  }
  const length = open === '<' && char(input, 1) === '<' ? 2 : 1
  let isWords = isTermStart(expect) || expect === Expect.Method
  if (expect === Expect.Defined || expect === Expect.Traited) isWords = true
  if (!isWords) {
    if (expect === Expect.Name && startsArgument(input, length)) {
      isWords = closesOnLine(input, length, closerOf(open)) && infixEnd(input, 0) < 2
    } else isWords = !isSpace(input, -1) && input.peek(1) !== EQUALS
  }
  if (isWords) input.acceptToken(terms.wordsStart, length)
  else input.acceptToken(terms.Operator, infixEnd(input, 0) || 1)
}

function readColon(input: InputStream, { expect, frame }: Context): void {
  const next = char(input, 1)
  const isOperand = !isTermStart(expect)
  if (next === '=' && isOperand) {
    input.acceptToken(terms.Operator, infixEnd(input, 0))
    return
  }
  if (next === ':') {
    if (char(input, 2) === '=') input.acceptToken(terms.Operator, 3)
    else
      input.acceptToken(
        expect === Expect.TypeName ? terms.TypeDefinition : terms.TypeName,
        nameEnd(input, 0),
      )
    return
  }
  if (
    /[DU_]/.test(next) &&
    !isWord(input, 2) &&
    isOperandEnd(expect) &&
    /[\w\])]/.test(char(input, -1))
  ) {
    input.acceptToken(terms.TypeSmiley, 2)
    return
  }
  if (next === '(') {
    input.acceptToken(isOperand ? terms.colon : terms.signatureColon, 1)
    return
  }
  let i = next === '!' ? 2 : 1
  while (isDigit(input, i)) i++
  if (i > 1 && next !== '!' && !startsWord(input, i)) {
    const end = char(input, i) === '<' ? bracketEnd(input, i) : 0
    input.acceptToken(terms.Number, end || i)
    return
  }
  const end = identifierEnd(input, i)
  if (end > i) {
    const isQuoted = frame?.kind === Kind.Arguments && char(input, end) === '>'
    input.acceptToken(isQuoted ? terms.PropertyName : terms.PairName, end)
  } else if (/[$@%&{[<]/.test(next)) input.acceptToken(terms.pairColon, 1)
  else input.acceptToken(terms.colon, 1)
}

function readDot(input: InputStream, { expect }: Context): void {
  const next = char(input, 1)
  const isOperand = !isTermStart(expect)
  if (next === '.') {
    if (isOperand && expect !== Expect.Name) {
      input.acceptToken(terms.Operator, infixEnd(input, 0))
      return
    }
    const isStub = char(input, 2) === '.'
    if (isStub && isTermStart(expect)) input.acceptToken(terms.postfixOperator, 3)
    else input.acceptToken(terms.Operator, infixEnd(input, 0) || 1)
    return
  }
  if (isDigit(input, 1) && !isOperand) {
    input.acceptToken(terms.Number, numberEnd(input, 0))
    return
  }
  const isModified =
    /[?*+&=^]/.test(next) && /[^\s.=]/.test(char(input, 2)) && text(input, 1, 3) !== '++'
  if (next === '=') input.acceptToken(terms.assignDot, 2)
  else if (isModified) input.acceptToken(terms.dot, 2)
  else input.acceptToken(terms.dot, 1)
}

function isReserved(input: InputStream, end: number): boolean {
  const next = char(input, end)
  return next !== '(' && next !== '\\'
}

function isFatArrow(input: InputStream, end: number): boolean {
  const next = skipSpaces(input, end)
  return input.peek(next) === EQUALS && input.peek(next + 1) === GREATER
}

function isRoutineWord(input: InputStream, start: number): boolean {
  const word = text(input, start, identifierEnd(input, start))
  const term = keywords.get(word)
  return term === terms.routineKeyword || term === terms.regexKeyword
}

/**
 * Reads a name in a position that a keyword has just opened.
 */
function readExpectedName(input: InputStream, expect: number, end: number): boolean {
  switch (expect) {
    case Expect.Method:
      input.acceptToken(terms.MethodName, extendedEnd(input, 0, false))
      return true
    case Expect.RoutineName:
      if (isRoutineWord(input, 0) && startsWord(input, skipSpaces(input, end))) return false
      input.acceptToken(terms.RoutineName, extendedEnd(input, 0, true))
      return true
    case Expect.RegexName:
      input.acceptToken(terms.RegexName, extendedEnd(input, 0, true))
      return true
    case Expect.TypeName:
      input.acceptToken(terms.TypeDefinition, nameEnd(input, 0))
      return true
    case Expect.Trait: {
      const name = text(input, 0, nameEnd(input, 0))
      const isType = constants.get(name) === terms.TypeName || isTypeName(name)
      input.acceptToken(isType ? terms.traitType : terms.traitName, name.length)
      return true
    }
    case Expect.Module: {
      const name = text(input, 0, nameEnd(input, 0))
      if (/^v\d/.test(name)) input.acceptToken(terms.Version, versionEnd(input))
      else input.acceptToken(terms.moduleName, name.length)
      return true
    }
    default:
      return false
  }
}

function versionEnd(input: InputStream): number {
  let i = 1
  while (isWord(input, i) || (char(input, i) === '.' && /[\w*]/.test(char(input, i + 1)))) i++
  if (char(input, i) === '*') i++
  return char(input, i) === '+' ? i + 1 : i
}

function isTypeName(name: string): boolean {
  const last = name.slice(name.lastIndexOf(':') + 1) || name
  return /^(?:\p{Lu}|::)/u.test(last)
}

function readInfixWord(input: InputStream, { expect }: Context, word: string): boolean {
  const end = word.length
  const isLoose = expect === Expect.Call
  if (!isReserved(input, end) && !isOperandEnd(expect)) return false
  const modifier = modifiers.get(word)
  if (modifier !== undefined && !isFatArrow(input, end)) {
    input.acceptToken(modifier, end)
    return true
  }
  if (isLoose) {
    if (!/^(?:and|or|xor|andthen|orelse|notandthen)$/.test(word)) return false
    input.acceptToken(terms.OperatorKeyword, end)
    return true
  }
  const trait = traits.get(word)
  if (trait !== undefined) {
    input.acceptToken(trait, end)
    return true
  }
  const infix = infixWordEnd(input, 0)
  if (infix === 0 || (expect === Expect.Name && infix === end && isFatArrow(input, end)))
    return false
  input.acceptToken(terms.OperatorKeyword, infix)
  return true
}

function followsSmartMatch(input: InputStream): boolean {
  let i = -1
  while (isBlank(input, i)) i--
  return input.peek(i) === TILDE && input.peek(i - 1) === TILDE
}

function readWord(input: InputStream, context: Context): void {
  const { expect } = context
  const end = identifierEnd(input, 0)
  const word = text(input, 0, end)
  if (readExpectedName(input, expect, end)) return
  if (!isTermStart(expect) || expect === Expect.Call) {
    if (readInfixWord(input, context, word)) return
  }
  if (isFatArrow(input, end)) {
    input.acceptToken(terms.PropertyName, end)
    return
  }
  const isTypeQ = word === 'Q' && isSpace(input, end) && followsSmartMatch(input)
  if (isQuoteWord(word) && input.peek(-1) !== BACKSLASH && !isTypeQ) {
    const quote = readWordQuote(input, 0, end)
    if (quote) {
      input.acceptToken(quote.term, quote.end)
      return
    }
  }
  const fullEnd = extendedEnd(input, 0, false)
  if (fullEnd > end) {
    const name = text(input, 0, fullEnd)
    if (char(input, fullEnd) === '(') input.acceptToken(terms.FunctionName, fullEnd)
    else input.acceptToken(isTypeName(name) ? terms.TypeName : terms.Identifier, fullEnd)
    return
  }
  const next = char(input, end)
  if (
    (expect === Expect.Start || expect === Expect.Body) &&
    next === ':' &&
    isSpace(input, end + 1) &&
    !functions.has(word)
  ) {
    input.acceptToken(terms.Label, end + 1)
    return
  }
  const constant = constants.get(word)
  if (constant !== undefined) {
    input.acceptToken(constant, end)
    return
  }
  if (
    expect === Expect.Declared &&
    /^=[^=>]/.test(text(input, skipSpaces(input, end), skipSpaces(input, end) + 2))
  ) {
    input.acceptToken(terms.VariableDefinition, end)
    return
  }
  const keyword = keywords.get(word)
  if (keyword !== undefined && isReserved(input, end) && next !== '.' && next !== ',') {
    input.acceptToken(keywordTerm(input, keyword, word, expect), end)
    return
  }
  const known = functions.get(word)
  if (known !== undefined && (known !== terms.callName || next !== '(')) {
    if (next !== '.' && next !== '(') {
      input.acceptToken(known, end)
      return
    }
    if (known !== terms.callName) {
      input.acceptToken(known === terms.callKeyword ? terms.callKeyword : terms.FunctionName, end)
      return
    }
  }
  if (next === '(' && !isTypeName(word)) input.acceptToken(terms.FunctionName, end)
  else if (/^v\d/.test(word)) input.acceptToken(terms.Version, versionEnd(input))
  else input.acceptToken(isTypeName(word) ? terms.TypeName : terms.Identifier, end)
}

function keywordTerm(input: InputStream, term: number, word: string, expect: number): number {
  const start = skipSpaces(input, word.length)
  const next = char(input, start)
  switch (term) {
    case terms.routineKeyword:
      if (/^(?:multi|proto|only)$/.test(word) && isRoutineWord(input, start)) return terms.Keyword
      return startsWord(input, start) || /[({!^&:]/.test(next) ? term : terms.Identifier
    case terms.regexKeyword:
    case terms.packageKeyword:
    case terms.typeKeyword:
      return startsWord(input, start) || /[({:<]/.test(next) ? term : terms.Identifier
    case terms.useKeyword:
    case terms.declareKeyword:
      return startsWord(input, start) || /[$@%&(:\\]/.test(next) ? term : terms.Identifier
    default:
      return expect === Expect.Declared ? terms.Identifier : term
  }
}

/**
 * Tells if the line has only spaces and a comment after a block.
 */
function endsStatement(input: InputStream): boolean {
  let i = skipBlanks(input, 0)
  if (input.peek(i) === HASH && input.peek(i + 1) !== BACKTICK) i = lineEnd(input, i)
  if (input.peek(i) !== LF) return false
  while (true) {
    i = skipSpaces(input, i)
    if (input.peek(i) !== HASH) break
    i = lineEnd(input, i)
  }
  const word = text(input, i, identifierEnd(input, i))
  return modifiers.get(word) !== terms.elseKeyword
}

function readSymbol(input: InputStream, { expect, frame }: Context): void {
  const first = char(input, 0)
  const second = char(input, 1)
  const pair = first + second
  if (pair === '->' || text(input, 0, 3) === '-->') {
    const isArrow = pair === '->'
    input.acceptToken(isArrow ? terms.Arrow : terms.Operator, isArrow ? 2 : 3)
    return
  }
  if (input.next === GREATER && frame?.kind === Kind.Arguments) {
    input.acceptToken(terms.assertionClose, 1)
    return
  }
  const superscript = superscriptEnd(input, 0)
  if (superscript > 0) {
    input.acceptToken(terms.postfixOperator, superscript)
    return
  }
  let isOperand = !isTermStart(expect)
  const infix = infixEnd(input, 0)
  if (expect === Expect.Name) {
    isOperand = first === '=' || pair === '??' || !startsArgument(input, Math.max(infix, 1))
    if (first === '*' && !isSpace(input, 1)) isOperand = false
  }
  if (expect === Expect.Call && infix > 0 && /[-+~|&=!?^]/.test(first)) {
    isOperand = isSpace(input, -1) && isSpace(input, infix)
  }
  if (isOperand && (pair === '++' || pair === '--')) {
    input.acceptToken(terms.postfixOperator, 2)
    return
  }
  if (!isOperand) {
    readPrefix(input, first, pair)
    return
  }
  if (!isSpace(input, -1) && expect !== Expect.Closed) {
    if (first === '!' && startsWord(input, 1) && infix === 0) {
      input.acceptToken(terms.bang, 1)
      return
    }
    if (/[?!]/.test(first) && infix === 0) {
      input.acceptToken(terms.postfixOperator, 1)
      return
    }
  }
  if (infix > 0) {
    input.acceptToken(terms.Operator, infix)
    return
  }
  const isHyper = pair === '>>' || first === HYPER_CLOSE
  if (isHyper) input.acceptToken(terms.postfixOperator, first === HYPER_CLOSE ? 1 : 2)
  else if (first === ATOM) input.acceptToken(terms.postfixOperator, /[-+]/.test(second) ? 3 : 1)
  else if (input.next !== EOF) input.acceptToken(terms.Operator, symbol(input, 0).length)
}

function readPrefix(input: InputStream, first: string, pair: string): void {
  if (first === '*') {
    const length = pair === '**' ? 2 : 1
    const isSlurpy = /[$@%&]/.test(char(input, length))
    input.acceptToken(isSlurpy ? terms.Operator : terms.Whatever, length)
    return
  }
  const triple = text(input, 0, 3)
  if (triple === '???' || triple === '!!!' || first === ELLIPSIS) {
    input.acceptToken(terms.postfixOperator, first === ELLIPSIS ? 1 : 3)
    return
  }
  let length = /^(?:[+~?]\^|\+\+|--)$/.test(pair) ? 2 : symbol(input, 0).length
  if (char(input, length) === HYPER_OPEN) length++
  else if (text(input, length, length + 2) === '<<') length += 2
  input.acceptToken(terms.Operator, length)
}

function readCode(input: InputStream, stack: Stack): void {
  const context = stack.context as Context
  const { expect, header } = context
  const { next } = input
  if (expect === Expect.Closed && header === Header.None && endsStatement(input)) {
    input.acceptToken(terms.statementEnd, 0)
    return
  }
  if (readSkipped(input, stack) || next === EOF) return
  const isOperand = !isTermStart(expect)
  if (startsWord(input, 0)) {
    readWord(input, context)
    return
  }
  if (isDigit(input, 0)) {
    input.acceptToken(terms.Number, numberEnd(input, 0))
    return
  }
  switch (next) {
    case PAREN_CLOSE:
      input.acceptToken(terms.parenClose, 1)
      return
    case BRACKET_CLOSE:
      input.acceptToken(terms.bracketClose, 1)
      return
    case BRACE_CLOSE:
      input.acceptToken(terms.braceClose, 1)
      return
    case COMMA:
      input.acceptToken(terms.comma, 1)
      return
    case SEMICOLON:
      input.acceptToken(terms.semicolon, 1)
      return
    case BRACE_OPEN:
      readBrace(input, context)
      return
    case PAREN_OPEN:
      readParen(input, context)
      return
    case BRACKET_OPEN:
      readBracket(input, context)
      return
    case COLON:
      readColon(input, context)
      return
    case DOT:
      readDot(input, context)
      return
    case LESS:
      readAngle(input, context)
      return
    case DOLLAR:
    case AT:
      readVariable(input)
      return
    case BACKSLASH:
      if (isOperand && isSpace(input, 1)) input.acceptToken(terms.Unspace, skipSpaces(input, 1))
      else if (isOperand) input.acceptToken(terms.Unspace, 1)
      else input.acceptToken(terms.Operator, 1)
      return
    case PERCENT:
    case AMPERSAND: {
      const isNamed = startsWord(input, /[*?!.^:]/.test(char(input, 1)) ? 2 : 1)
      const isVariable = isOperand && isNamed && isSpace(input, -1)
      if (!isOperand || isVariable) {
        readVariable(input)
        return
      }
      break
    }
    case SLASH:
      if (
        isTermStart(expect) ||
        (expect === Expect.Name && startsArgument(input, 1) && closesOnLine(input, 1, '/'))
      ) {
        input.acceptToken(terms.regexStart, 1)
        return
      }
      break
    case ASTERISK:
      if (expect === Expect.Method) return
      break
  }
  const isName = expect === Expect.RoutineName && /[!^]/.test(char(input, 0))
  if (isName && startsWord(input, 1)) {
    input.acceptToken(terms.RoutineName, nameEnd(input, 1))
    return
  }
  if (char(input, 0) === HYPER_OPEN) {
    readAngle(input, context)
    return
  }
  const quote = readString(input, 0)
  if (quote) {
    input.acceptToken(quote.term, quote.end)
    return
  }
  const number = numberEnd(input, 0)
  if (number > 0) input.acceptToken(terms.Number, number)
  else readSymbol(input, context)
}

export const tokens: ExternalTokenizer = new ExternalTokenizer(
  (input: InputStream, stack: Stack) => {
    const context = stack.context as Context
    const { frame } = context
    if (frame === null || frame.kind < Kind.String) readCode(input, stack)
    else if (frame.kind === Kind.Class) readClass(input)
    else if (frame.kind >= Kind.Regex) readRegex(input, stack, frame)
    else readContent(input, context, frame)
  },
  { contextual: true },
)
