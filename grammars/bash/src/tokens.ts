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
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOUBLE_QUOTE,
  EQUALS,
  FORM_FEED,
  GREATER_THAN,
  HASH,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_I,
  LOWERCASE_N,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PIPE,
  PLUS,
  QUESTION,
  SEMICOLON,
  SINGLE_QUOTE,
  SPACE,
  STAR,
  TAB,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
  VERTICAL_TAB,
} from './unicode.ts'

const keywords = new Map<string, number>([
  ['if', terms.ifKeyword],
  ['then', terms.thenKeyword],
  ['elif', terms.elifKeyword],
  ['else', terms.elseKeyword],
  ['fi', terms.fiKeyword],
  ['for', terms.forKeyword],
  ['select', terms.selectKeyword],
  ['while', terms.whileKeyword],
  ['until', terms.untilKeyword],
  ['do', terms.doKeyword],
  ['done', terms.doneKeyword],
  ['case', terms.caseKeyword],
  ['esac', terms.esacKeyword],
  ['in', terms.inKeyword],
  ['function', terms.functionKeyword],
  ['time', terms.timeKeyword],
  ['coproc', terms.coprocKeyword],
  ['{', terms.groupStart],
  ['}', terms.groupEnd],
  ['!', terms.bang],
  ['[[', terms.testStart],
  [']]', terms.testEnd],
  ['declare', terms.DeclarationKeyword],
  ['typeset', terms.DeclarationKeyword],
  ['export', terms.DeclarationKeyword],
  ['readonly', terms.DeclarationKeyword],
  ['local', terms.DeclarationKeyword],
])

const closingKeywords = new Set([
  terms.thenKeyword,
  terms.elifKeyword,
  terms.elseKeyword,
  terms.fiKeyword,
  terms.doKeyword,
  terms.doneKeyword,
  terms.esacKeyword,
  terms.inKeyword,
  terms.groupEnd,
  terms.testEnd,
])

const expansionOperators = [
  ':-',
  ':=',
  ':+',
  ':?',
  '##',
  '%%',
  '//',
  '/#',
  '/%',
  '^^',
  ',,',
  '-',
  '=',
  '+',
  '?',
  '#',
  '%',
  '/',
  '^',
  ',',
  '@',
  ':',
  '*',
]

const testOperators = new Set(['=', '==', '!=', '!'])

interface Heredoc {
  name: string
  stripTabs: boolean
  quoted: boolean
}

interface Context {
  heredocs: readonly Heredoc[]
  inBody: boolean
}

const initialContext: Context = { heredocs: [], inBody: false }

function getContext(stack: Stack): Context {
  return (stack.context as Nested<Context>).value
}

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

function isMeta(char: number): boolean {
  return (
    char === SEMICOLON ||
    char === AMPERSAND ||
    char === PIPE ||
    char === LESS_THAN ||
    char === GREATER_THAN ||
    char === PAREN_OPEN ||
    char === PAREN_CLOSE
  )
}

function isBreak(char: number): boolean {
  return isBlank(char) || isLineEnd(char) || isMeta(char)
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

function isSpecialParameter(char: number): boolean {
  return (
    char === AT ||
    char === STAR ||
    char === HASH ||
    char === QUESTION ||
    char === DOLLAR ||
    char === BANG ||
    char === DASH ||
    isDigit(char)
  )
}

function startsVariable(char: number): boolean {
  return isNameStart(char) || isSpecialParameter(char)
}

function startsExpansion(input: InputStream, offset: number): boolean {
  const next = peek(input, offset + 1)
  return startsVariable(next) || next === BRACE_OPEN || next === PAREN_OPEN
}

function startsWordExpansion(input: InputStream, offset: number): boolean {
  const next = peek(input, offset + 1)
  return startsExpansion(input, offset) || next === SINGLE_QUOTE || next === DOUBLE_QUOTE
}

function continuationLength(input: InputStream, offset: number): number {
  if (peek(input, offset) !== BACKSLASH) return 0
  const next = peek(input, offset + 1)
  if (next === NEWLINE) return 2
  return next === CARRIAGE_RETURN && peek(input, offset + 2) === NEWLINE ? 3 : 0
}

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let offset = from; offset < to; offset++) text += String.fromCharCode(peek(input, offset))
  return text
}

function skipQuoted(input: InputStream, offset: number): number {
  const quote = peek(input, offset)
  for (offset++; ; offset++) {
    const char = peek(input, offset)
    if (char < 0) return offset
    if (char === quote) return offset + 1
    if (char === BACKSLASH && quote === DOUBLE_QUOTE) {
      if (peek(input, offset + 1) < 0) return offset + 1
      offset++
    }
  }
}

function matchParen(input: InputStream, offset: number): number {
  let depth = 0
  for (; ; offset++) {
    const char = peek(input, offset)
    if (isLineEnd(char)) return -1
    if (char === BACKSLASH) offset++
    else if (char === PAREN_OPEN) depth++
    else if (char === PAREN_CLOSE && --depth === 0) return offset + 1
  }
}

function isExtglobStart(char: number): boolean {
  return char === QUESTION || char === STAR || char === PLUS || char === AT || char === BANG
}

function readWord(input: InputStream): number {
  let end = 0
  while (true) {
    const char = peek(input, end)
    if (isBlank(char) || isLineEnd(char)) break
    if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE || char === BACKTICK) break
    if (char === DOLLAR && startsWordExpansion(input, end)) break
    if (char === BACKSLASH) {
      if (continuationLength(input, end) > 0) break
      end += peek(input, end + 1) < 0 ? 1 : 2
      continue
    }
    if (isExtglobStart(char) && peek(input, end + 1) === PAREN_OPEN) {
      const close = matchParen(input, end + 1)
      if (close > 0) {
        end = close
        continue
      }
    }
    if (isMeta(char)) break
    end++
  }
  return end
}

function readHeredocMarker(input: InputStream): { end: number; name: string; quoted: boolean } {
  let name = ''
  let quoted = false
  let offset = 0
  while (true) {
    const char = peek(input, offset)
    if (isBreak(char)) break
    if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE) {
      quoted = true
      const end = skipQuoted(input, offset)
      const close = peek(input, end - 1) === char && end - offset > 1 ? end - 1 : end
      name += readText(input, offset + 1, close)
      offset = end
      continue
    }
    if (char === BACKSLASH) {
      quoted = true
      if (peek(input, offset + 1) < 0) {
        offset++
        break
      }
      name += String.fromCharCode(peek(input, offset + 1))
      offset += 2
      continue
    }
    name += String.fromCharCode(char)
    offset++
  }
  return { end: offset, name, quoted }
}

function hasStripTabs(input: InputStream, offset: number): boolean {
  offset--
  while (isBlank(peek(input, offset))) offset--
  return peek(input, offset) === DASH && peek(input, offset - 1) === LESS_THAN
}

function pushHeredoc(context: Context, heredoc: Heredoc): Context {
  return { ...context, heredocs: [...context.heredocs, heredoc] }
}

function markerFromText(text: string): { name: string; quoted: boolean } {
  const quoted = /["'\\]/.test(text)
  const name = text.replaceAll(/\\(.)/g, '$1').replaceAll(/["']/g, '')
  return { name, quoted }
}

export const trackContext: ContextTracker<Nested<Context>> = trackNestingWith<Context>(
  {
    openers: ['(', '[', '{', '[[', '((', '$((', '${', '$(', '<(', '>(', '`', terms.stringStart],
    closers: [')', ']', '}', terms.backtickEnd, ']]', '))', terms.stringEnd],
    recovery: true,
    emptyTokens: [terms.concat, terms.heredocStart],
  },
  {
    start: initialContext,
    shift: (context, term, _stack, input) => {
      switch (term) {
        case terms.HeredocMarker: {
          const { name, quoted } = readHeredocMarker(input)
          return pushHeredoc(context, { name, quoted, stripTabs: hasStripTabs(input, 0) })
        }
        case terms.heredocStart:
          return { ...context, inBody: true }
        case terms.HeredocEnd:
          return { heredocs: context.heredocs.slice(1), inBody: false }
        default:
          return context
      }
    },
    reuse: (context, node, _stack, input) => {
      node.iterate({
        enter: ({ type, from, to }) => {
          if (type.id === terms.HeredocMarker) {
            const { name, quoted } = markerFromText(readText(input, from, to))
            context = pushHeredoc(context, { name, quoted, stripTabs: hasStripTabs(input, from) })
          } else if (type.id === terms.HeredocEnd) {
            context = { heredocs: context.heredocs.slice(1), inBody: false }
          }
        },
      })
      return context
    },
    hash: ({ heredocs, inBody }) => {
      let hash = inBody ? 1 : 0
      for (const { name, stripTabs, quoted } of heredocs) {
        for (const char of `${stripTabs ? '-' : ''}${quoted ? '"' : ''}${name}\n`)
          hash = (hash * 31 + char.codePointAt(0)!) % 0x7fffffff
      }
      return hash
    },
  },
)

const contextual = { contextual: true }

function heredocEndLength(input: InputStream, offset: number, heredoc: Heredoc): number {
  let end = offset
  if (heredoc.stripTabs) while (peek(input, end) === TAB) end++
  for (let index = 0; index < heredoc.name.length; index++, end++) {
    if (peek(input, end) !== heredoc.name.charCodeAt(index)) return -1
  }
  let lineEnd = end
  while (peek(input, lineEnd) === CARRIAGE_RETURN) lineEnd++
  return isLineEnd(peek(input, lineEnd)) ? end - offset : -1
}

export const heredocTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const { heredocs, inBody } = getContext(stack)
  const heredoc = heredocs.at(0)
  if (!heredoc) return
  if (!inBody) {
    if (input.next >= 0 && peek(input, -1) === NEWLINE) input.acceptToken(terms.heredocStart, 0)
    return
  }
  if (input.next < 0 || !stack.canShift(terms.HeredocContent)) return
  if (peek(input, -1) === NEWLINE) {
    const length = heredocEndLength(input, 0, heredoc)
    if (length >= 0) return input.acceptToken(terms.HeredocEnd, length)
  }
  let end = 0
  while (true) {
    const char = peek(input, end)
    if (char < 0) break
    if (!heredoc.quoted) {
      if (char === BACKSLASH) {
        end += peek(input, end + 1) === NEWLINE || peek(input, end + 1) < 0 ? 1 : 2
        continue
      }
      if (char === DOLLAR && startsExpansion(input, end)) break
    }
    end++
    if (char === NEWLINE && heredocEndLength(input, end, heredoc) >= 0) break
  }
  if (end > 0) input.acceptToken(terms.HeredocContent, end)
}, contextual)

function startsComment(char: number): boolean {
  return char < 0 || isBlank(char) || isMeta(char)
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  if (char === HASH) {
    const previous = peek(input, -1)
    if (previous !== NEWLINE && !startsComment(previous)) return
    let end = 0
    while (!isLineEnd(peek(input, end))) end++
    while (peek(input, end - 1) === CARRIAGE_RETURN) end--
    const shebang = previous < 0 && peek(input, 1) === BANG
    return input.acceptToken(shebang ? terms.Shebang : terms.Comment, end)
  }
  const continuation = continuationLength(input, 0)
  if (continuation > 0) return input.acceptToken(terms.lineContinuation, continuation)
  if (char !== NEWLINE) return
  input.acceptToken(stack.canShift(terms.newline) ? terms.newline : terms.ignoredNewline, 1)
}, contextual)

function isEscaped(input: InputStream, offset: number): boolean {
  let count = 0
  while (peek(input, offset - count - 1) === BACKSLASH) count++
  return count % 2 === 1
}

function isJoined(input: InputStream, stack: Stack): boolean {
  const previous = peek(input, -1)
  if (previous === BACKTICK || previous === PAREN_CLOSE) return stack.canShift(terms.concat)
  if (isBlank(previous) && isEscaped(input, -1)) return stack.canShift(terms.concat)
  return !(
    previous < 0 ||
    isBlank(previous) ||
    isLineEnd(previous) ||
    (isMeta(previous) && previous !== PAREN_CLOSE)
  )
}

function startsPart(char: number): boolean {
  return !isBreak(char)
}

function isCaseEnd(input: InputStream): boolean {
  let offset = -1
  while (isBlank(peek(input, offset))) offset--
  const char = peek(input, offset)
  if (char < 0 || char === NEWLINE || char === SEMICOLON || char === AMPERSAND) return true
  return (
    char === LOWERCASE_N &&
    peek(input, offset - 1) === LOWERCASE_I &&
    isBreak(peek(input, offset - 2))
  )
}

function isCoprocName(input: InputStream, end: number): boolean {
  while (isBlank(peek(input, end))) end++
  const next = peek(input, end)
  return next === BRACE_OPEN || next === PAREN_OPEN || readText(input, end, end + 2) === '[['
}

function isFunctionHead(input: InputStream, end: number): boolean {
  while (isBlank(peek(input, end))) end++
  if (peek(input, end) !== PAREN_OPEN) return false
  end++
  while (isBlank(peek(input, end))) end++
  return peek(input, end) === PAREN_CLOSE
}

function assignmentNameLength(input: InputStream): number {
  if (!isNameStart(input.next)) return 0
  let end = 1
  while (isNameChar(peek(input, end))) end++
  let after = end
  if (peek(input, after) === BRACKET_OPEN) {
    while (peek(input, after) !== BRACKET_CLOSE) {
      if (isLineEnd(peek(input, after))) return 0
      after++
    }
    after++
  }
  if (peek(input, after) === PLUS) after++
  return peek(input, after) === EQUALS ? end : 0
}

function isTestOperator(word: string): boolean {
  return testOperators.has(word) || /^-[a-z]+$/i.test(word)
}

function readRegex(input: InputStream): number {
  let depth = 0
  let end = 0
  while (true) {
    const char = peek(input, end)
    if (isLineEnd(char) || (depth === 0 && isBlank(char))) return end
    if (char === BACKSLASH) end += peek(input, end + 1) < 0 ? 1 : 2
    else if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE) end = skipQuoted(input, end)
    else if (char === PAREN_OPEN) {
      depth++
      end++
    } else if (char === PAREN_CLOSE) {
      if (depth === 0) return end
      depth--
      end++
    } else end++
  }
}

function tokenizeString(input: InputStream): void {
  let end = 0
  while (true) {
    const char = peek(input, end)
    if (char < 0 || char === DOUBLE_QUOTE || char === BACKTICK) break
    if (char === DOLLAR && startsExpansion(input, end)) break
    if (char === BACKSLASH) {
      const next = peek(input, end + 1)
      if (
        next === DOLLAR ||
        next === BACKTICK ||
        next === DOUBLE_QUOTE ||
        next === BACKSLASH ||
        next === NEWLINE
      )
        break
    }
    end++
  }
  if (end > 0) input.acceptToken(terms.stringContent, end)
}

function tokenizeExpansion(input: InputStream, stack: Stack): void {
  const char = input.next
  if (stack.canShift(terms.expansionFlag) && (char === HASH || char === BANG)) {
    const next = peek(input, 1)
    if (startsVariable(next) && next !== BRACE_CLOSE)
      return input.acceptToken(terms.expansionFlag, 1)
  }
  if (stack.canShift(terms.expansionName)) {
    if (isNameStart(char)) {
      let end = 1
      while (isNameChar(peek(input, end))) end++
      return input.acceptToken(terms.expansionName, end)
    }
    if (isDigit(char)) {
      let end = 1
      while (isDigit(peek(input, end))) end++
      return input.acceptToken(terms.expansionName, end)
    }
    if (isSpecialParameter(char)) return input.acceptToken(terms.expansionName, 1)
    return
  }
  if (stack.canShift(terms.ExpansionOperator)) {
    for (const operator of expansionOperators) {
      if (readText(input, 0, operator.length) === operator)
        return input.acceptToken(terms.ExpansionOperator, operator.length)
    }
  }
  if (stack.canShift(terms.expansionText)) {
    let end = 0
    while (true) {
      const next = peek(input, end)
      if (
        next < 0 ||
        next === BRACE_CLOSE ||
        next === DOUBLE_QUOTE ||
        next === SINGLE_QUOTE ||
        next === BACKTICK
      )
        break
      if (next === DOLLAR && startsWordExpansion(input, end)) break
      end += next === BACKSLASH && peek(input, end + 1) >= 0 ? 2 : 1
    }
    if (end > 0) input.acceptToken(terms.expansionText, end)
  }
}

function isArithmeticExpansion(input: InputStream): boolean {
  let depth = 0
  for (let offset = 2; ; offset++) {
    const char = peek(input, offset)
    if (char < 0) return true
    if (char === BACKSLASH) offset++
    else if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE) offset = skipQuoted(input, offset) - 1
    else if (char === PAREN_OPEN) depth++
    else if (char === PAREN_CLOSE && --depth === 0) return peek(input, offset + 1) === PAREN_CLOSE
  }
}

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  if (char < 0) return

  if (
    char === DOLLAR &&
    peek(input, 1) === PAREN_OPEN &&
    peek(input, 2) === PAREN_OPEN &&
    stack.canShift(terms.arithmeticExpansionStart) &&
    !(stack.canShift(terms.concat) && isJoined(input, stack))
  ) {
    if (isArithmeticExpansion(input)) input.acceptToken(terms.arithmeticExpansionStart, 3)
    return
  }

  if (stack.canShift(terms.stringContent)) return tokenizeString(input)

  if (
    stack.canShift(terms.expansionName) ||
    stack.canShift(terms.ExpansionOperator) ||
    stack.canShift(terms.expansionText)
  )
    return tokenizeExpansion(input, stack)

  if (stack.canShift(terms.Regex)) {
    const end = readRegex(input)
    if (end > 0) input.acceptToken(terms.Regex, end)
    return
  }

  if (isBlank(char) || isLineEnd(char)) return

  if (stack.canShift(terms.HeredocMarker)) {
    const marker = readHeredocMarker(input)
    if (marker.end > 0) input.acceptToken(terms.HeredocMarker, marker.end)
    return
  }

  const joined = isJoined(input, stack)
  if (char === BACKTICK) {
    if (stack.canShift(terms.backtickEnd)) return input.acceptToken(terms.backtickEnd, 1)
    if (joined && stack.canShift(terms.concat)) return input.acceptToken(terms.concat, 0)
    return
  }
  if (joined && startsPart(char) && stack.canShift(terms.concat))
    return input.acceptToken(terms.concat, 0)

  if (char === PAREN_OPEN && peek(input, 1) === PAREN_OPEN && stack.canShift(terms.arithmeticStart))
    return input.acceptToken(terms.arithmeticStart, 2)
  if (char === PAREN_CLOSE && peek(input, 1) === PAREN_CLOSE && stack.canShift(terms.arithmeticEnd))
    return input.acceptToken(terms.arithmeticEnd, 2)

  const end = readWord(input)
  if (end === 0) return
  const atCommandStart = stack.canShift(terms.commandWord)

  if (!joined) {
    const word = end <= 8 ? readText(input, 0, end) : ''
    const keyword =
      isBreak(peek(input, end)) || isBlank(peek(input, end + continuationLength(input, end)))
        ? keywords.get(word)
        : undefined
    if (keyword !== undefined && stack.canShift(keyword)) {
      const positional =
        keyword === terms.testEnd ||
        atCommandStart ||
        !stack.canShift(terms.Word) ||
        (keyword === terms.esacKeyword && isCaseEnd(input))
      if (positional) return input.acceptToken(keyword, end)
    }
    if (keyword !== undefined && atCommandStart && closingKeywords.has(keyword))
      return input.acceptToken(keyword, end)

    if (
      (peek(input, end) === LESS_THAN || peek(input, end) === GREATER_THAN) &&
      /^(?:\d+|\{[A-Z_]\w*\})$/i.test(readText(input, 0, end)) &&
      stack.canShift(terms.FileDescriptor)
    )
      return input.acceptToken(terms.FileDescriptor, end)

    if (stack.canShift(terms.ForVariable)) return input.acceptToken(terms.ForVariable, end)

    if (stack.canShift(terms.coprocName) && isCoprocName(input, end))
      return input.acceptToken(terms.coprocName, end)

    if (stack.canShift(terms.VariableName)) {
      const length = assignmentNameLength(input)
      if (length > 0) return input.acceptToken(terms.VariableName, length)
    }

    if (stack.canShift(terms.FunctionName) && (!atCommandStart || isFunctionHead(input, end)))
      return input.acceptToken(terms.FunctionName, end)

    if (stack.canShift(terms.TestOperator) && isBreak(peek(input, end))) {
      const text = readText(input, 0, end)
      if (text === '=~' && stack.canShift(terms.regexOperator))
        return input.acceptToken(terms.regexOperator, end)
      if (isTestOperator(text)) return input.acceptToken(terms.TestOperator, end)
    }

    if (char === DASH && end > 1 && stack.canShift(terms.Option))
      return input.acceptToken(terms.Option, end)

    if (atCommandStart) return input.acceptToken(terms.commandWord, end)
  }

  if (stack.canShift(terms.Word)) input.acceptToken(terms.Word, end)
}, contextual)
