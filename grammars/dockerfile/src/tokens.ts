import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AT,
  BACKSLASH,
  BACKTICK,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOUBLE_QUOTE,
  EQUALS,
  FORM_FEED,
  HASH,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
  VERTICAL_TAB,
} from './unicode.ts'

const keywords = new Map<string, number>([
  ['from', terms.From],
  ['run', terms.Run],
  ['cmd', terms.Cmd],
  ['entrypoint', terms.Entrypoint],
  ['shell', terms.Shell],
  ['copy', terms.Copy],
  ['add', terms.Add],
  ['volume', terms.Volume],
  ['env', terms.Env],
  ['label', terms.Label],
  ['arg', terms.Arg],
  ['expose', terms.Expose],
  ['user', terms.User],
  ['workdir', terms.Workdir],
  ['stopsignal', terms.Stopsignal],
  ['maintainer', terms.Maintainer],
  ['healthcheck', terms.Healthcheck],
  ['onbuild', terms.Onbuild],
  ['as', terms.As],
  ['none', terms.None],
])

interface Heredoc {
  name: string
  stripTabs: boolean
}

interface Context {
  escape: number
  directives: boolean
  heredocs: readonly Heredoc[]
}

const initialContext: Context = { escape: BACKSLASH, directives: true, heredocs: [] }

function getContext(stack: Stack): Context {
  return stack.context as Context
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

function isWordEnd(char: number): boolean {
  return isBlank(char) || isLineEnd(char)
}

function isDigit(char: number): boolean {
  return char >= DIGIT_ZERO && char <= DIGIT_NINE
}

function isNameStart(char: number): boolean {
  return (
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) ||
    (char >= LOWERCASE_A && char <= LOWERCASE_Z) ||
    char === UNDERSCORE
  )
}

function isNameChar(char: number): boolean {
  return isNameStart(char) || isDigit(char)
}

function skipBlank(input: InputStream, offset: number): number {
  while (isBlank(input.peek(offset))) offset++
  return offset
}

function skipLine(input: InputStream, offset: number): number {
  while (!isLineEnd(input.peek(offset))) offset++
  return offset
}

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let offset = from; offset < to; offset++) text += String.fromCharCode(input.peek(offset))
  return text
}

function firstCharOfLine(input: InputStream, offset: number): number {
  let first = -1
  for (; !isLineEnd(input.peek(offset)); offset--) {
    const char = input.peek(offset)
    if (!isBlank(char)) first = char
  }
  return first
}

function continuationLength(input: InputStream, offset: number, escape: number): number {
  if (input.peek(offset) !== escape || input.peek(offset - 1) === escape) return 0
  const end = skipBlank(input, offset + 1)
  const char = input.peek(end)
  if (char === NEWLINE) return end + 1 - offset
  return char < 0 ? end - offset : 0
}

function isJoined(input: InputStream, escape: number): boolean {
  let offset = -1
  if (input.peek(offset) === NEWLINE) {
    while (input.peek(offset) === NEWLINE || isBlank(input.peek(offset))) offset--
    if (input.peek(offset) !== escape || firstCharOfLine(input, offset) === HASH) return false
    offset--
  }
  return !isWordEnd(input.peek(offset))
}

function variableLength(input: InputStream, offset: number): number {
  if (input.peek(offset) !== DOLLAR) return 0
  let end = offset + 1
  if (input.peek(end) === BRACE_OPEN) {
    let depth = 0
    for (; !isLineEnd(input.peek(end)); end++) {
      const char = input.peek(end)
      if (char === BRACE_OPEN) depth++
      else if (char === BRACE_CLOSE && --depth === 0) return end + 1 - offset
    }
    return 0
  }
  if (!isNameStart(input.peek(end))) return 0
  while (isNameChar(input.peek(end))) end++
  return end - offset
}

function readHeredocMarker(
  input: InputStream,
  start: number,
): { end: number; heredoc: Heredoc } | null {
  let offset = start
  while (isDigit(input.peek(offset))) offset++
  if (input.peek(offset) !== LESS_THAN || input.peek(offset + 1) !== LESS_THAN) return null
  offset += 2
  const stripTabs = input.peek(offset) === DASH
  if (stripTabs) offset++

  let name = ''
  let quote = 0
  for (; ; offset++) {
    let char = input.peek(offset)
    if (isLineEnd(char) || (quote === 0 && isBlank(char))) break
    if (char === LESS_THAN) return null
    if (char === quote) {
      quote = 0
      continue
    }
    if (quote === 0 && (char === DOUBLE_QUOTE || char === SINGLE_QUOTE)) {
      quote = char
      continue
    }
    if (char === BACKSLASH && quote !== SINGLE_QUOTE) {
      if (isWordEnd(input.peek(offset + 1))) break
      char = input.peek(++offset)
    }
    name += String.fromCharCode(char)
  }
  return name && quote === 0 ? { end: offset, heredoc: { name, stripTabs } } : null
}

function updateContext(
  context: Context,
  term: number,
  input: InputStream,
  offset: number,
): Context {
  switch (term) {
    case terms.EscapeValue:
      return { ...context, escape: input.peek(offset) }
    case terms.HeredocMarker: {
      const marker = readHeredocMarker(input, offset)
      return marker ? { ...context, heredocs: [...context.heredocs, marker.heredoc] } : context
    }
    case terms.HeredocEnd:
      return { ...context, heredocs: context.heredocs.slice(1) }
    case terms.Comment:
    case terms.LineContinuation:
    case terms.continuedNewline:
      return context.directives ? { ...context, directives: false } : context
    default:
      return context
  }
}

export const trackContext: ContextTracker<Context> = new ContextTracker<Context>({
  start: initialContext,
  shift: (context, term, _stack, input) => updateContext(context, term, input, 0),
  reuse: (context, node, _stack, input) => {
    node.iterate({
      enter: ({ type, from }) => {
        context = updateContext(context, type.id, input, from)
      },
    })
    return context
  },
  hash: ({ escape, directives, heredocs }) => {
    let hash = escape * 2 + (directives ? 1 : 0)
    for (const { name, stripTabs } of heredocs) {
      for (const char of `${stripTabs ? '-' : ''}${name}\n`)
        hash = (hash * 31 + char.codePointAt(0)!) % 0x7fffffff
    }
    return hash * 0x10000
  },
})

const contextual = { contextual: true }

export const heredocTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (!stack.canShift(terms.HeredocEnd)) return
  const heredoc = getContext(stack).heredocs.at(0)
  if (!heredoc) return

  let lineStart = 0
  while (true) {
    let start = lineStart
    if (heredoc.stripTabs) while (input.peek(start) === TAB) start++
    let end = start
    while (
      end - start < heredoc.name.length &&
      input.peek(end) === heredoc.name.charCodeAt(end - start)
    )
      end++
    if (end - start === heredoc.name.length) {
      let lineEnd = end
      while (input.peek(lineEnd) === CARRIAGE_RETURN) lineEnd++
      if (isLineEnd(input.peek(lineEnd))) {
        if (start === 0) input.acceptToken(terms.HeredocEnd, end)
        else input.acceptToken(terms.HeredocContent, start)
        return
      }
    }
    lineStart = skipLine(input, end)
    if (input.peek(lineStart) < 0) {
      if (lineStart > 0 && stack.canShift(terms.HeredocContent))
        input.acceptToken(terms.HeredocContent, lineStart)
      return
    }
    lineStart++
  }
}, contextual)

const directivePattern = /^#\s*(?:syntax|escape|check)\s*=\s*\S/i

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const { escape, directives, heredocs } = getContext(stack)
  const char = input.next

  if (char === HASH) {
    const previous = firstCharOfLine(input, -1)
    if (previous >= 0) return
    if (directives && input.peek(-1) !== SPACE && stack.canShift(terms.DirectiveStart)) {
      const line = readText(input, 0, skipLine(input, 0))
      if (directivePattern.test(line)) return input.acceptToken(terms.DirectiveStart, 1)
    }
    if (stack.canShift(terms.Comment)) {
      let end = skipLine(input, 0)
      while (isBlank(input.peek(end - 1))) end--
      input.acceptToken(terms.Comment, end)
    }
    return
  }

  if (char === escape && stack.canShift(terms.LineContinuation)) {
    const length = continuationLength(input, 0, escape)
    if (length > 0) input.acceptToken(terms.LineContinuation, length)
    return
  }

  const atNewline = char === NEWLINE || (char === CARRIAGE_RETURN && input.peek(1) === NEWLINE)
  if (!atNewline && char >= 0) return
  const length = char < 0 ? 0 : char === NEWLINE ? 1 : 2
  const first = firstCharOfLine(input, -1)
  const skipped = length > 0 && (first < 0 || (first === HASH && !directives))
  if (skipped && stack.canShift(terms.continuedNewline))
    input.acceptToken(terms.continuedNewline, length)
  else if (stack.canShift(terms.quoteBreak)) input.acceptToken(terms.quoteBreak, 0)
  else if (length > 0 && heredocs.length > 0 && stack.canShift(terms.heredocNewline))
    input.acceptToken(terms.heredocNewline, length)
  else if (length > 0) input.acceptToken(terms.newline, length)
}, contextual)

export const directiveTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (stack.canShift(terms.DirectiveName)) {
    let end = 0
    while (isNameStart(input.peek(end))) end++
    if (end === 0) return
    const isEscape = readText(input, 0, end).toLowerCase() === 'escape'
    input.acceptToken(isEscape ? terms.EscapeName : terms.DirectiveName, end)
  } else if (stack.canShift(terms.directiveAssign)) {
    if (input.next === EQUALS) input.acceptToken(terms.directiveAssign, 1)
  } else if (stack.canShift(terms.DirectiveValue) || stack.canShift(terms.EscapeValue)) {
    if (isWordEnd(input.next)) return
    let end = skipLine(input, 0)
    while (isBlank(input.peek(end - 1))) end--
    if (stack.canShift(terms.DirectiveValue)) input.acceptToken(terms.DirectiveValue, end)
    else if (end === 1 && (input.next === BACKSLASH || input.next === BACKTICK))
      input.acceptToken(terms.EscapeValue, end)
  }
}, contextual)

export const nameTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const { escape } = getContext(stack)
  if (isWordEnd(input.next)) return
  const atStart = stack.canShift(terms.InstructionName)
  if (!atStart && isJoined(input, escape)) return
  let end = 0
  while (!isWordEnd(input.peek(end)) && continuationLength(input, end, escape) === 0) end++
  if (end === 0) return
  const keyword = end <= 11 ? keywords.get(readText(input, 0, end).toLowerCase()) : undefined
  if (keyword !== undefined && stack.canShift(keyword)) input.acceptToken(keyword, end)
  else if (atStart) input.acceptToken(terms.InstructionName, end)
}, contextual)

function isJsonArray(input: InputStream, escape: number): boolean {
  let offset = 0

  function skipSpace(): void {
    while (true) {
      offset = skipBlank(input, offset)
      const length = continuationLength(input, offset, escape)
      if (length === 0) return
      offset += length
      while (true) {
        const start = skipBlank(input, offset)
        const char = input.peek(start)
        if (char !== NEWLINE && char !== HASH) break
        offset = skipLine(input, start)
        if (input.peek(offset) < 0) return
        offset++
      }
    }
  }

  function skipString(): boolean {
    if (input.peek(offset) !== DOUBLE_QUOTE) return false
    for (offset++; ; offset++) {
      const char = input.peek(offset)
      if (char < SPACE) return false
      if (char === DOUBLE_QUOTE) {
        offset++
        return true
      }
      if (char === BACKSLASH) {
        const escaped = input.peek(++offset)
        if (escaped < 0 || !String.raw`"\/bfnrtu`.includes(String.fromCharCode(escaped)))
          return false
      }
    }
  }

  offset++
  skipSpace()
  if (input.peek(offset) !== BRACKET_CLOSE) {
    while (true) {
      if (!skipString()) return false
      skipSpace()
      if (input.peek(offset) !== COMMA) break
      offset++
      skipSpace()
    }
  }
  if (input.peek(offset) !== BRACKET_CLOSE) return false
  offset++
  skipSpace()
  return isLineEnd(input.peek(offset))
}

function isTagStart(input: InputStream, offset: number): boolean {
  for (offset++; !isWordEnd(input.peek(offset)); offset += variableLength(input, offset) || 1) {
    if (input.peek(offset) === SLASH) return false
  }
  return true
}

function readWhile(
  input: InputStream,
  escape: number,
  canContinue: (char: number, offset: number) => boolean,
): number {
  let end = 0
  while (!isLineEnd(input.peek(end)) && continuationLength(input, end, escape) === 0) {
    const char = input.peek(end)
    if (end > 0 && (!canContinue(char, end) || variableLength(input, end) > 0)) break
    end += char === escape && !isLineEnd(input.peek(end + 1)) ? 2 : 1
  }
  return end
}

function propertyNameLength(input: InputStream, escape: number): number {
  let quote = 0
  let end = 0
  for (; !isLineEnd(input.peek(end)); end++) {
    const char = input.peek(end)
    if (continuationLength(input, end, escape) > 0) break
    if (quote === 0 && (char === EQUALS || isBlank(char))) break
    if (char === escape && quote !== SINGLE_QUOTE) end++
    else if (char === quote) quote = 0
    else if (quote === 0 && (char === DOUBLE_QUOTE || char === SINGLE_QUOTE)) quote = char
  }
  return end
}

const textTerms = [terms.valueText, terms.shellText, terms.imageText]

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const { escape } = getContext(stack)
  const char = input.next
  if (isLineEnd(char)) return

  if (stack.canShift(terms.singleText)) {
    if (char === SINGLE_QUOTE) return input.acceptToken(terms.singleQuoteEnd, 1)
    let end = 0
    while (
      !isLineEnd(input.peek(end)) &&
      input.peek(end) !== SINGLE_QUOTE &&
      continuationLength(input, end, escape) === 0
    )
      end++
    return input.acceptToken(terms.singleText, end)
  }

  const variable = variableLength(input, 0)
  if (stack.canShift(terms.doubleText)) {
    if (char === DOUBLE_QUOTE) return input.acceptToken(terms.doubleQuoteEnd, 1)
    if (variable > 0) return input.acceptToken(terms.Variable, variable)
    const end = readWhile(input, escape, (next) => next !== DOUBLE_QUOTE)
    return input.acceptToken(terms.doubleText, end)
  }

  if (isBlank(char)) return
  const joined = isJoined(input, escape)
  if (joined) {
    if (char === EQUALS && stack.canShift(terms.assign)) return input.acceptToken(terms.assign, 1)
    if (char === AT && stack.canShift(terms.digestStart))
      return input.acceptToken(terms.digestStart, 1)
    if (char === COLON && stack.canShift(terms.tagStart) && isTagStart(input, 0))
      return input.acceptToken(terms.tagStart, 1)
    if (stack.canShift(terms.concat)) return input.acceptToken(terms.concat, 0)
  }

  if (stack.canShift(terms.StageName))
    return input.acceptToken(
      terms.StageName,
      readWhile(input, escape, (next) => !isBlank(next)),
    )

  if (
    char === DASH &&
    input.peek(1) === DASH &&
    !isWordEnd(input.peek(2)) &&
    stack.canShift(terms.FlagName)
  )
    return input.acceptToken(
      terms.FlagName,
      readWhile(input, escape, (next) => !isBlank(next) && next !== EQUALS),
    )

  if (char === BRACKET_OPEN && stack.canShift(terms.JsonStart) && isJsonArray(input, escape))
    return input.acceptToken(terms.JsonStart, 1)

  if (stack.canShift(terms.PropertyName)) {
    const end = propertyNameLength(input, escape)
    if (end > 0) input.acceptToken(terms.PropertyName, end)
    return
  }

  if (!joined && stack.canShift(terms.HeredocMarker)) {
    const marker = readHeredocMarker(input, 0)
    if (marker) return input.acceptToken(terms.HeredocMarker, marker.end)
  }

  const text = textTerms.find((term) => stack.canShift(term))
  if (text === undefined) return
  if (variable > 0) return input.acceptToken(terms.Variable, variable)
  if (char === DOUBLE_QUOTE) return input.acceptToken(terms.doubleQuote, 1)
  if (char === SINGLE_QUOTE) return input.acceptToken(terms.singleQuote, 1)

  const end = readWhile(input, escape, (next, offset) => {
    if (isBlank(next) || next === DOUBLE_QUOTE || next === SINGLE_QUOTE) return false
    if (text !== terms.imageText) return true
    return next !== AT && !(next === COLON && isTagStart(input, offset))
  })
  input.acceptToken(text, end)
}, contextual)
