import { trackNestingWith, type Nested } from '@lezer-grammars/nesting'
import type { InputStream, Stack } from '@lezer/lr'
import { type ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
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
  HIGH_SURROGATE,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_C,
  LOWERCASE_U,
  LOWERCASE_X,
  LOWERCASE_Z,
  LOW_SURROGATE,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  PLUS,
  QUESTION,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  STAR,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_C,
  UPPERCASE_M,
  UPPERCASE_Z,
} from './unicode.ts'

interface Frame {
  open: number
  close: number
  interpolate: boolean
  regex: boolean
  parent: Frame | null
}

interface Heredoc {
  name: string
  indent: boolean
  interpolate: boolean
}

interface Context {
  frame: Frame | null
  heredocs: readonly Heredoc[]
  inBody: boolean
}

const initialContext: Context = { frame: null, heredocs: [], inBody: false }

function getContext(stack: Stack): Context {
  return (stack.context as Nested<Context>).value
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function charAt(input: InputStream, position: number): number {
  return input.peek(position - input.pos)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === NEWLINE || char === CARRIAGE_RETURN
}

function isDigit(char: number): boolean {
  return char >= DIGIT_ZERO && char <= DIGIT_NINE
}

function isUpper(char: number): boolean {
  return char >= UPPERCASE_A && char <= UPPERCASE_Z
}

function isLower(char: number): boolean {
  return char >= LOWERCASE_A && char <= LOWERCASE_Z
}

function isIdentifierStart(char: number): boolean {
  return isUpper(char) || isLower(char) || char === UNDERSCORE || char >= 128
}

function isIdentifierChar(char: number): boolean {
  return isIdentifierStart(char) || isDigit(char)
}

function isAlphanumeric(char: number): boolean {
  return isUpper(char) || isLower(char) || isDigit(char)
}

function closingOf(char: number): number {
  switch (char) {
    case PAREN_OPEN:
      return PAREN_CLOSE
    case BRACKET_OPEN:
      return BRACKET_CLOSE
    case BRACE_OPEN:
      return BRACE_CLOSE
    case LESS_THAN:
      return GREATER_THAN
    default:
      return -1
  }
}

const rawPercentKinds = 'qwis'

function frameFromStart(
  input: InputStream,
  end: number,
  term: number,
  parent: Frame | null,
): Frame {
  const delimiter = charAt(input, end - 1)
  const before = charAt(input, end - 2)
  let interpolate = delimiter !== SINGLE_QUOTE
  if (before === PERCENT) interpolate = true
  else if (isAlphanumeric(before) && charAt(input, end - 3) === PERCENT) {
    interpolate = !rawPercentKinds.includes(String.fromCharCode(before))
  }
  const close = closingOf(delimiter)
  return {
    open: close < 0 ? -1 : delimiter,
    close: close < 0 ? delimiter : close,
    interpolate,
    regex: term === terms.regexStart,
    parent,
  }
}

function readHeredocMarker(input: InputStream, from: number, to: number): Heredoc {
  let position = from + 2
  let indent = false
  const flag = charAt(input, position)
  if (flag === TILDE || flag === DASH) {
    indent = true
    position++
  }
  const quote = charAt(input, position)
  const quoted = quote === SINGLE_QUOTE || quote === DOUBLE_QUOTE || quote === BACKTICK
  let name = ''
  for (let index = quoted ? position + 1 : position; index < (quoted ? to - 1 : to); index++) {
    name += String.fromCharCode(charAt(input, index))
  }
  return { name, indent, interpolate: quote !== SINGLE_QUOTE }
}

const startTerms = new Set([
  terms.stringStart,
  terms.symbolStart,
  terms.regexStart,
  terms.wordsStart,
  terms.symbolsStart,
  terms.commandStart,
])

const endTerms = new Set([terms.stringEnd, terms.labelEnd, terms.regexEnd])

function dropHeredoc(context: Context): Context {
  return { ...context, heredocs: context.heredocs.slice(1), inBody: false }
}

export const trackContext: ContextTracker<Nested<Context>> = trackNestingWith<Context>(
  {
    openers: ['(', '[', '{', '#{'],
    closers: [')', ']', '}'],
    recovery: true,
    emptyTokens: [terms.heredocBodyStart],
  },
  {
    start: initialContext,
    shift: (context, term, stack, input) => {
      if (startTerms.has(term)) {
        return { ...context, frame: frameFromStart(input, stack.pos, term, context.frame) }
      }
      if (endTerms.has(term)) return { ...context, frame: context.frame?.parent ?? null }
      if (term === terms.HeredocMarker) {
        let from = stack.pos - 1
        while (
          from > 0 &&
          !(charAt(input, from) === LESS_THAN && charAt(input, from - 1) === LESS_THAN)
        )
          from--
        const heredoc = readHeredocMarker(input, from - 1, stack.pos)
        return { ...context, heredocs: [...context.heredocs, heredoc] }
      }
      if (term === terms.heredocBodyStart) return { ...context, inBody: true }
      if (term === terms.HeredocEnd) return dropHeredoc(context)
      return context
    },
    reuse: (context, node, stack, input) => {
      const start = stack.pos - node.length
      node.iterate({
        enter: ({ type, from, to }) => {
          if (type.id === terms.HeredocMarker) {
            context = {
              ...context,
              heredocs: [...context.heredocs, readHeredocMarker(input, start + from, start + to)],
            }
          } else if (type.id === terms.HeredocEnd) {
            context = dropHeredoc(context)
          }
        },
      })
      return context
    },
    hash: ({ frame, heredocs, inBody }) => {
      let hash = inBody ? 1 : 0
      for (let current = frame; current; current = current.parent) {
        hash =
          (hash * 31 +
            current.close * 4 +
            (current.interpolate ? 2 : 0) +
            (current.regex ? 1 : 0)) %
          0x7fffffff
      }
      for (const { name, indent, interpolate } of heredocs) {
        for (const char of `${indent ? '~' : ''}${interpolate ? '"' : ''}${name}\n`) {
          hash = (hash * 31 + char.codePointAt(0)!) % 0x7fffffff
        }
      }
      return hash
    },
  },
)

const contextual = { contextual: true }

function escapeLength(input: InputStream, offset: number): number {
  let length = rawEscapeLength(input, offset)
  while (length > 1 && peek(input, offset + length - 1) < 0) length--
  return length
}

function rawEscapeLength(input: InputStream, offset: number): number {
  const next = peek(input, offset + 1)
  if (next < 0) return 1
  if (next === LOWERCASE_U) {
    if (peek(input, offset + 2) === BRACE_OPEN) {
      let end = offset + 3
      while (
        peek(input, end) >= 0 &&
        peek(input, end) !== BRACE_CLOSE &&
        peek(input, end) !== NEWLINE
      )
        end++
      return peek(input, end) === BRACE_CLOSE ? end + 1 - offset : end - offset
    }
    let end = offset + 2
    while (end < offset + 6 && isAlphanumeric(peek(input, end))) end++
    return end - offset
  }
  if (next === LOWERCASE_X) {
    let end = offset + 2
    while (end < offset + 4 && isAlphanumeric(peek(input, end))) end++
    return end - offset
  }
  if (next >= DIGIT_ZERO && next <= DIGIT_SEVEN) {
    let end = offset + 2
    while (end < offset + 4 && peek(input, end) >= DIGIT_ZERO && peek(input, end) <= DIGIT_SEVEN)
      end++
    return end - offset
  }
  if ((next === UPPERCASE_C || next === UPPERCASE_M) && peek(input, offset + 2) === DASH) {
    return peek(input, offset + 3) === BACKSLASH ? 3 + escapeLength(input, offset + 3) : 4
  }
  if (next === LOWERCASE_C) {
    return peek(input, offset + 2) === BACKSLASH ? 2 + escapeLength(input, offset + 2) : 3
  }
  return 2
}

function interpolationLength(input: InputStream, offset: number): number {
  const next = peek(input, offset + 1)
  if (next === BRACE_OPEN) return 2
  if (next === AT) {
    let end = offset + 2
    if (peek(input, end) === AT) end++
    if (!isIdentifierStart(peek(input, end)) || isDigit(peek(input, end))) return 0
    while (isIdentifierChar(peek(input, end))) end++
    return end - offset
  }
  if (next === DOLLAR) {
    const char = peek(input, offset + 2)
    if (!isIdentifierStart(char)) return 0
    let end = offset + 2
    while (isIdentifierChar(peek(input, end))) end++
    return end - offset
  }
  return 0
}

function isRawEscape(frame: Frame, char: number): boolean {
  return char >= 0 && (char === BACKSLASH || char === frame.close || char === frame.open)
}

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const { frame } = getContext(stack)
  if (!frame || !stack.canShift(terms.stringContent)) return
  const char = input.next
  if (char < 0) return
  if (char === frame.close) {
    if (frame.open >= 0 && stack.canShift(terms.nestClose))
      return input.acceptToken(terms.nestClose, 1)
    if (frame.regex) {
      let end = 1
      while (isLower(peek(input, end))) end++
      return input.acceptToken(terms.regexEnd, end)
    }
    if (
      (char === DOUBLE_QUOTE || char === SINGLE_QUOTE) &&
      peek(input, 1) === COLON &&
      peek(input, 2) !== COLON &&
      stack.canShift(terms.labelEnd)
    ) {
      return input.acceptToken(terms.labelEnd, 2)
    }
    return input.acceptToken(terms.stringEnd, 1)
  }
  if (char === frame.open) return input.acceptToken(terms.nestOpen, 1)
  if (char === BACKSLASH) {
    if (frame.interpolate) return input.acceptToken(terms.Escape, escapeLength(input, 0))
    if (isRawEscape(frame, peek(input, 1))) return input.acceptToken(terms.Escape, 2)
  }
  if (char === HASH && frame.interpolate) {
    const length = interpolationLength(input, 0)
    if (length === 2) return input.acceptToken(terms.interpolationStart, 2)
    if (length > 0) return input.acceptToken(terms.InterpolationVariable, length)
  }
  let end = 0
  while (true) {
    const next = peek(input, end)
    if (next < 0 || next === frame.close || next === frame.open) break
    if (next === BACKSLASH) {
      if (frame.interpolate || isRawEscape(frame, peek(input, end + 1))) break
      end += peek(input, end + 1) < 0 ? 1 : 2
      continue
    }
    if (next === HASH && frame.interpolate && end > 0 && interpolationLength(input, end) > 0) break
    end++
  }
  input.acceptToken(terms.stringContent, Math.max(end, 1))
}, contextual)

function heredocEndLength(input: InputStream, offset: number, heredoc: Heredoc): number {
  let end = offset
  if (heredoc.indent) while (peek(input, end) === SPACE || peek(input, end) === TAB) end++
  for (let index = 0; index < heredoc.name.length; index++, end++) {
    if (peek(input, end) !== heredoc.name.charCodeAt(index)) return -1
  }
  let lineEnd = end
  while (peek(input, lineEnd) === CARRIAGE_RETURN) lineEnd++
  const next = peek(input, lineEnd)
  return next === NEWLINE || next < 0 ? end - offset : -1
}

export const heredocTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const { heredocs, inBody } = getContext(stack)
  const heredoc = heredocs.at(0)
  if (!heredoc) return
  if (!inBody) {
    if (input.next >= 0 && peek(input, -1) === NEWLINE) input.acceptToken(terms.heredocBodyStart, 0)
    return
  }
  if (input.next < 0 || !stack.canShift(terms.HeredocContent)) return
  if (peek(input, -1) === NEWLINE) {
    const length = heredocEndLength(input, 0, heredoc)
    if (length >= 0) return input.acceptToken(terms.HeredocEnd, length)
  }
  if (heredoc.interpolate) {
    if (input.next === BACKSLASH) return input.acceptToken(terms.Escape, escapeLength(input, 0))
    if (input.next === HASH) {
      const length = interpolationLength(input, 0)
      if (length === 2) return input.acceptToken(terms.interpolationStart, 2)
      if (length > 0) return input.acceptToken(terms.InterpolationVariable, length)
    }
  }
  let end = 0
  while (true) {
    const char = peek(input, end)
    if (char < 0) break
    if (end > 0 && heredoc.interpolate) {
      if (char === BACKSLASH) break
      if (char === HASH && interpolationLength(input, end) > 0) break
    }
    end++
    if (char === NEWLINE && heredocEndLength(input, end, heredoc) >= 0) break
  }
  if (end > 0) input.acceptToken(terms.HeredocContent, end)
}, contextual)

function matchesWord(input: InputStream, offset: number, word: string): boolean {
  for (let index = 0; index < word.length; index++) {
    if (peek(input, offset + index) !== word.charCodeAt(index)) return false
  }
  return true
}

function isLineStart(input: InputStream): boolean {
  const previous = peek(input, -1)
  return previous < 0 || previous === NEWLINE
}

function isWordEnd(char: number): boolean {
  return char < 0 || isSpace(char)
}

function continuesWithDot(input: InputStream): boolean {
  let offset = 1
  while (true) {
    const char = peek(input, offset)
    if (isSpace(char)) offset++
    else if (char === HASH) {
      while (peek(input, offset) >= 0 && peek(input, offset) !== NEWLINE) offset++
    } else if (char === DOT) return peek(input, offset + 1) !== DOT
    else return char === AMPERSAND && peek(input, offset + 1) === DOT
  }
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  if (char === NEWLINE) {
    const significant =
      stack.canShift(terms.newline) &&
      (getContext(stack).heredocs.length > 0 || !continuesWithDot(input))
    return input.acceptToken(significant ? terms.newline : terms.ignoredNewline, 1)
  }
  if (!isLineStart(input)) return
  if (char === EQUALS && matchesWord(input, 1, 'begin') && isWordEnd(peek(input, 6))) {
    let offset = 6
    while (true) {
      while (peek(input, offset) >= 0 && peek(input, offset) !== NEWLINE) offset++
      if (peek(input, offset) < 0) return input.acceptToken(terms.BlockComment, offset)
      offset++
      if (matchesWord(input, offset, '=end') && isWordEnd(peek(input, offset + 4))) {
        offset += 4
        while (peek(input, offset) >= 0 && peek(input, offset) !== NEWLINE) offset++
        return input.acceptToken(terms.BlockComment, offset)
      }
    }
  }
  if (char === UNDERSCORE && matchesWord(input, 0, '__END__')) {
    const next = peek(input, 7)
    if (next !== NEWLINE && next !== CARRIAGE_RETURN && next >= 0) return
    let offset = 7
    while (peek(input, offset) >= 0) offset++
    input.acceptToken(terms.DataSection, offset)
  }
}, contextual)

const keywords = new Map<string, number>([
  ['alias', terms.aliasKeyword],
  ['and', terms.andKeyword],
  ['begin', terms.beginKeyword],
  ['break', terms.breakKeyword],
  ['case', terms.caseKeyword],
  ['class', terms.classKeyword],
  ['def', terms.defKeyword],
  ['defined?', terms.definedKeyword],
  ['else', terms.elseKeyword],
  ['elsif', terms.elsifKeyword],
  ['end', terms.endKeyword],
  ['ensure', terms.ensureKeyword],
  ['false', terms.falseKeyword],
  ['for', terms.forKeyword],
  ['in', terms.inKeyword],
  ['module', terms.moduleKeyword],
  ['next', terms.nextKeyword],
  ['nil', terms.nilKeyword],
  ['not', terms.notKeyword],
  ['or', terms.orKeyword],
  ['redo', terms.redoKeyword],
  ['retry', terms.retryKeyword],
  ['return', terms.returnKeyword],
  ['self', terms.selfKeyword],
  ['super', terms.superKeyword],
  ['then', terms.thenKeyword],
  ['true', terms.trueKeyword],
  ['undef', terms.undefKeyword],
  ['when', terms.whenKeyword],
  ['yield', terms.yieldKeyword],
  ['__FILE__', terms.fileKeyword],
  ['__LINE__', terms.lineKeyword],
  ['__ENCODING__', terms.encodingKeyword],
])

const modifierKeywords = new Map<string, [number, number]>([
  ['if', [terms.ifModifier, terms.ifKeyword]],
  ['unless', [terms.unlessModifier, terms.unlessKeyword]],
  ['while', [terms.whileModifier, terms.whileKeyword]],
  ['until', [terms.untilModifier, terms.untilKeyword]],
  ['rescue', [terms.rescueModifier, terms.rescueKeyword]],
])

function hasMethodSuffix(input: InputStream, offset: number): boolean {
  const char = peek(input, offset)
  if (char !== QUESTION && char !== BANG) return false
  const next = peek(input, offset + 1)
  if (next !== EQUALS) return true
  const after = peek(input, offset + 2)
  return after === EQUALS || after === TILDE || after === GREATER_THAN
}

function isSetterBlocker(char: number): boolean {
  return char === EQUALS || char === TILDE || char === GREATER_THAN
}

function followedByBrace(input: InputStream, offset: number): boolean {
  while (peek(input, offset) === SPACE || peek(input, offset) === TAB) offset++
  return peek(input, offset) === BRACE_OPEN
}

const operatorMethods = [
  '[]=',
  '[]',
  '<=>',
  '===',
  '==',
  '=~',
  '!=',
  '!~',
  '<<',
  '>>',
  '<=',
  '>=',
  '**',
  '+@',
  '-@',
  '!',
  '+',
  '-',
  '*',
  '/',
  '%',
  '<',
  '>',
  '~',
  '^',
  '&',
  '|',
  '`',
]

function operatorMethodLength(input: InputStream, offset: number): number {
  for (const operator of operatorMethods) {
    if (matchesWord(input, offset, operator)) return operator.length
  }
  return 0
}

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const first = input.next
  if (!isIdentifierStart(first)) {
    const term = stack.canShift(terms.MethodName)
      ? terms.MethodName
      : stack.canShift(terms.PropertyName)
        ? terms.PropertyName
        : -1
    const length = term < 0 ? 0 : operatorMethodLength(input, 0)
    if (length > 0) input.acceptToken(term, length)
    return
  }
  let end = 1
  while (isIdentifierChar(peek(input, end))) end++
  let word = ''
  for (let offset = 0; offset < end; offset++) word += String.fromCharCode(peek(input, offset))
  const suffix = hasMethodSuffix(input, end)
  const full = suffix ? end + 1 : end
  const next = peek(input, full)

  if (next === COLON && peek(input, full + 1) !== COLON && stack.canShift(terms.Label)) {
    return input.acceptToken(terms.Label, full + 1)
  }
  if (stack.canShift(terms.PropertyName)) {
    if (isUpper(first) && !suffix && next !== PAREN_OPEN && stack.canShift(terms.Constant)) {
      return input.acceptToken(terms.Constant, end)
    }
    return input.acceptToken(terms.PropertyName, full)
  }
  if (
    stack.canShift(terms.MethodName) &&
    !(!suffix && (next === DOT || (next === COLON && peek(input, end + 1) === COLON)))
  ) {
    if (!suffix && next === EQUALS && !isSetterBlocker(peek(input, end + 1))) {
      return input.acceptToken(terms.MethodName, end + 1)
    }
    return input.acceptToken(terms.MethodName, full)
  }
  const name = suffix ? `${word}${String.fromCharCode(peek(input, end))}` : word
  const keyword = keywords.get(name)
  if (keyword !== undefined) return input.acceptToken(keyword, full)
  const pair = suffix ? undefined : modifierKeywords.get(word)
  if (pair) return input.acceptToken(stack.canShift(pair[0]) ? pair[0] : pair[1], end)
  if (word === 'do') {
    const term = stack.canShift(terms.doLoop)
      ? terms.doLoop
      : stack.canShift(terms.doCommand)
        ? terms.doCommand
        : terms.doKeyword
    return input.acceptToken(term, end)
  }
  if ((word === 'BEGIN' || word === 'END') && followedByBrace(input, end)) {
    return input.acceptToken(word === 'BEGIN' ? terms.BEGINKeyword : terms.ENDKeyword, end)
  }
  input.acceptToken(isUpper(first) ? terms.Constant : terms.VariableName, full)
}, contextual)

function symbolLength(input: InputStream): number {
  const char = peek(input, 1)
  if (isIdentifierStart(char)) {
    let end = 2
    while (isIdentifierChar(peek(input, end))) end++
    const next = peek(input, end)
    if (next === QUESTION || next === BANG) {
      if (peek(input, end + 1) !== EQUALS || peek(input, end + 2) === EQUALS) end++
    } else if (next === EQUALS) {
      const after = peek(input, end + 1)
      if (after !== EQUALS && after !== TILDE && after !== GREATER_THAN) end++
    }
    return end
  }
  if (char === AT) {
    let end = peek(input, 2) === AT ? 3 : 2
    if (!isIdentifierStart(peek(input, end))) return 0
    while (isIdentifierChar(peek(input, end))) end++
    return end
  }
  if (char === DOLLAR) {
    let end = 2
    if (!isIdentifierStart(peek(input, end)))
      return peek(input, end) >= 0 && !isSpace(peek(input, end)) ? 3 : 0
    while (isIdentifierChar(peek(input, end))) end++
    return end
  }
  const length = operatorMethodLength(input, 1)
  return length > 0 ? length + 1 : 0
}

function characterLength(input: InputStream): number {
  const char = peek(input, 1)
  if (char < 0 || isSpace(char)) return 0
  if (char === BACKSLASH) return 1 + escapeLength(input, 1)
  if (isIdentifierChar(char) && isIdentifierChar(peek(input, 2))) return 0
  return char >= HIGH_SURROGATE && char < LOW_SURROGATE ? 3 : 2
}

function heredocLength(input: InputStream): number {
  let end = 2
  if (peek(input, end) === TILDE || peek(input, end) === DASH) end++
  const quote = peek(input, end)
  if (quote === DOUBLE_QUOTE || quote === SINGLE_QUOTE || quote === BACKTICK) {
    end++
    while (peek(input, end) >= 0 && peek(input, end) !== quote && peek(input, end) !== NEWLINE)
      end++
    return peek(input, end) === quote ? end + 1 : 0
  }
  if (!isIdentifierStart(quote)) return 0
  while (isIdentifierChar(peek(input, end))) end++
  return end
}

function percentStart(input: InputStream): [number, number] | undefined {
  const char = peek(input, 1)
  if (isAlphanumeric(char)) {
    const delimiter = peek(input, 2)
    if (delimiter < 0 || isAlphanumeric(delimiter) || isSpace(delimiter) || delimiter >= 128)
      return undefined
    switch (String.fromCharCode(char)) {
      case 'q':
      case 'Q':
        return [terms.stringStart, 3]
      case 'w':
      case 'W':
        return [terms.wordsStart, 3]
      case 'i':
      case 'I':
        return [terms.symbolsStart, 3]
      case 'r':
        return [terms.regexStart, 3]
      case 's':
        return [terms.symbolStart, 3]
      case 'x':
        return [terms.commandStart, 3]
      default:
        return undefined
    }
  }
  if (char < 0 || isSpace(char) || char >= 128) return undefined
  return [terms.stringStart, 2]
}

function prefersPrefix(input: InputStream, length: number): boolean {
  return isSpace(peek(input, -1)) && !isSpace(peek(input, length)) && peek(input, length) >= 0
}

function choose(
  input: InputStream,
  stack: Stack,
  prefix: number,
  binary: number,
  length: number,
): number {
  const prefixOk = stack.canShift(prefix)
  const binaryOk = stack.canShift(binary)
  if (prefixOk && (!binaryOk || prefersPrefix(input, length))) return prefix
  return binary
}

export const operatorTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  const next = peek(input, 1)
  switch (char) {
    case DOUBLE_QUOTE:
    case SINGLE_QUOTE:
      return input.acceptToken(terms.stringStart, 1)
    case BACKTICK:
      return input.acceptToken(terms.commandStart, 1)
    case COLON: {
      if (next === COLON) {
        const prefixOk = stack.canShift(terms.topScope)
        const scopeOk = stack.canShift(terms.scope)
        const top = prefixOk && (!scopeOk || prefersPrefix(input, 2))
        return input.acceptToken(top ? terms.topScope : terms.scope, 2)
      }
      const colonOk = stack.canShift(terms.ternaryColon)
      const prefix = !colonOk || prefersPrefix(input, 1)
      if (
        prefix &&
        (next === DOUBLE_QUOTE || next === SINGLE_QUOTE) &&
        stack.canShift(terms.symbolStart)
      ) {
        return input.acceptToken(terms.symbolStart, 2)
      }
      const length = symbolLength(input)
      if (prefix && length > 0 && stack.canShift(terms.Symbol))
        return input.acceptToken(terms.Symbol, length)
      return input.acceptToken(terms.ternaryColon, 1)
    }
    case QUESTION: {
      const length = characterLength(input)
      if (
        length > 0 &&
        choose(input, stack, terms.Character, terms.ternaryQuestion, 1) === terms.Character
      ) {
        return input.acceptToken(terms.Character, length)
      }
      return input.acceptToken(terms.ternaryQuestion, 1)
    }
    case DASH:
      if (next === GREATER_THAN || next === EQUALS) return
      return input.acceptToken(choose(input, stack, terms.unaryMinus, terms.minus, 1), 1)
    case PLUS:
      if (next === EQUALS) return
      return input.acceptToken(choose(input, stack, terms.unaryPlus, terms.plus, 1), 1)
    case STAR:
      if (next === STAR) {
        if (peek(input, 2) === EQUALS) return
        return input.acceptToken(choose(input, stack, terms.doubleSplat, terms.starStar, 2), 2)
      }
      if (next === EQUALS) return
      return input.acceptToken(choose(input, stack, terms.splat, terms.star, 1), 1)
    case AMPERSAND:
      if (next === AMPERSAND || next === DOT || next === EQUALS) return
      return input.acceptToken(choose(input, stack, terms.blockAmp, terms.amp, 1), 1)
    case CARET:
      if (next === EQUALS) return
      return input.acceptToken(choose(input, stack, terms.pin, terms.caret, 1), 1)
    case BRACKET_OPEN: {
      const indexOk = stack.canShift(terms.indexOpen)
      const arrayOk = stack.canShift(terms.arrayOpen)
      const index = indexOk && (!arrayOk || !isSpace(peek(input, -1)))
      return input.acceptToken(index ? terms.indexOpen : terms.arrayOpen, 1)
    }
    case PAREN_OPEN: {
      const callOk = stack.canShift(terms.callParen)
      const parenOk = stack.canShift(terms.parenOpen)
      const call = callOk && (!parenOk || !isSpace(peek(input, -1)))
      return input.acceptToken(call ? terms.callParen : terms.parenOpen, 1)
    }
    case BRACE_OPEN:
      return input.acceptToken(
        stack.canShift(terms.blockOpen) ? terms.blockOpen : terms.hashOpen,
        1,
      )
    case DOT: {
      if (next !== DOT || !stack.canShift(terms.beginlessRange)) return
      const length = peek(input, 2) === DOT ? 3 : 2
      if (length === 3 && peek(input, 3) === PAREN_CLOSE) return
      return input.acceptToken(terms.beginlessRange, length)
    }
    case LESS_THAN: {
      if (next !== LESS_THAN) return
      const length = heredocLength(input)
      if (
        length > 0 &&
        choose(input, stack, terms.HeredocMarker, terms.shiftLeft, 2) === terms.HeredocMarker
      ) {
        return input.acceptToken(terms.HeredocMarker, length)
      }
      if (peek(input, 2) === EQUALS) return
      return input.acceptToken(terms.shiftLeft, 2)
    }
    case PERCENT: {
      const start = percentStart(input)
      if (start && choose(input, stack, start[0], terms.percent, 1) === start[0]) {
        return input.acceptToken(start[0], start[1])
      }
      if (next === EQUALS) return
      return input.acceptToken(terms.percent, 1)
    }
    case SLASH:
      if (choose(input, stack, terms.regexStart, terms.divide, 1) === terms.regexStart) {
        return input.acceptToken(terms.regexStart, 1)
      }
      if (next === EQUALS) return
      return input.acceptToken(terms.divide, 1)
  }
}, contextual)
