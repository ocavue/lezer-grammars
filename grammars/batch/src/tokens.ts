import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  ASTERISK,
  AT,
  BACKTICK,
  BYTE_ORDER_MARK,
  CARET,
  CARRIAGE_RETURN,
  DASH,
  HASH,
  PLUS,
  COLON,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  FORM_FEED,
  GREATER_THAN,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
  VERTICAL_BAR,
  VERTICAL_TAB,
} from './unicode.ts'

const commandKeywords = new Map<string, number>([
  ['if', terms.ifKeyword],
  ['for', terms.forKeyword],
  ['set', terms.setKeyword],
  ['goto', terms.gotoKeyword],
  ['call', terms.callKeyword],
])

const builtins = new Set([
  'assoc',
  'break',
  'cd',
  'chdir',
  'cls',
  'color',
  'copy',
  'date',
  'del',
  'dir',
  'echo',
  'endlocal',
  'erase',
  'exit',
  'ftype',
  'md',
  'mkdir',
  'mklink',
  'move',
  'path',
  'pause',
  'popd',
  'prompt',
  'pushd',
  'rd',
  'ren',
  'rename',
  'rmdir',
  'setlocal',
  'shift',
  'start',
  'time',
  'title',
  'type',
  'ver',
  'verify',
  'vol',
])

const wordKeywords = new Map<string, number>([
  ['else', terms.elseKeyword],
  ['not', terms.notKeyword],
  ['exist', terms.existKeyword],
  ['defined', terms.definedKeyword],
  ['errorlevel', terms.errorlevelKeyword],
  ['cmdextversion', terms.cmdextversionKeyword],
  ['in', terms.inKeyword],
  ['do', terms.doKeyword],
])

const options = new Set([
  'on',
  'off',
  'enabledelayedexpansion',
  'disabledelayedexpansion',
  'enableextensions',
  'disableextensions',
])

const onOff = new Set(['on', 'off'])

const echoLike = new Set(['echo', 'verify', 'break'])

function previousWord(input: InputStream): string {
  let offset = -1
  while (isBlank(input.peek(offset))) offset--
  let word = ''
  while (isLetter(input.peek(offset))) word = String.fromCharCode(input.peek(offset--)) + word
  const before = input.peek(offset)
  const start = before < 0 || isBlank(before) || before === NEWLINE || before === AT
  return start || before === PAREN_OPEN || isOperator(before) ? word.toLowerCase() : ''
}

const compareOperators = new Set(['equ', 'neq', 'lss', 'leq', 'gtr', 'geq'])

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

function isLetter(char: number): boolean {
  return (
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) || (char >= LOWERCASE_A && char <= LOWERCASE_Z)
  )
}

function isDigit(char: number): boolean {
  return char >= DIGIT_ZERO && char <= DIGIT_NINE
}

function isWordChar(char: number): boolean {
  return isLetter(char) || isDigit(char) || char === UNDERSCORE
}

function isOperator(char: number): boolean {
  return char === AMPERSAND || char === VERTICAL_BAR || char === LESS_THAN || char === GREATER_THAN
}

function readWord(input: InputStream): string {
  let word = ''
  for (let offset = 0; isLetter(input.peek(offset)) && offset < 24; offset++)
    word += String.fromCharCode(input.peek(offset))
  return word.toLowerCase()
}

function skipLine(input: InputStream, offset: number): number {
  while (!isLineEnd(input.peek(offset))) offset++
  return offset
}

function trimLine(input: InputStream, offset: number): number {
  let end = skipLine(input, offset)
  while (end > offset && isBlank(input.peek(end - 1))) end--
  return end
}

function newlineLength(input: InputStream, offset: number): number {
  const char = input.peek(offset)
  if (char === NEWLINE) return 1
  if (char === CARRIAGE_RETURN && input.peek(offset + 1) === NEWLINE) return 2
  return 0
}

function percentLength(input: InputStream, offset: number): number {
  let end = offset + 1
  const char = input.peek(end)
  if (char === PERCENT) {
    end++
    if (input.peek(end) === TILDE) {
      end++
      while (isWordChar(input.peek(end)) || input.peek(end) === DOLLAR || input.peek(end) === COLON)
        end++
      return end - offset > 3 ? end - offset : 0
    }
    const name = input.peek(end)
    return isWordChar(name) || name === HASH || name === DOLLAR || name === AT ? 3 : 0
  }
  if (char === TILDE) {
    end++
    while (isLetter(input.peek(end)) || input.peek(end) === DOLLAR || input.peek(end) === COLON)
      end++
    return isDigit(input.peek(end)) || input.peek(end) === ASTERISK ? end + 1 - offset : 0
  }
  if (isDigit(char) || char === ASTERISK) return 2
  for (; !isLineEnd(input.peek(end)); end++) {
    if (input.peek(end) === PERCENT) return end > offset + 1 ? end + 1 - offset : 0
  }
  return 0
}

function delayedLength(input: InputStream, offset: number): number {
  let end = offset + 1
  for (; ; end++) {
    const char = input.peek(end)
    if (isLineEnd(char) || isBlank(char) || char === PERCENT) return 0
    if (char === EXCLAMATION) return end > offset + 1 ? end + 1 - offset : 0
  }
}

function variableLength(input: InputStream, offset: number): number {
  const char = input.peek(offset)
  if (char === PERCENT) return percentLength(input, offset)
  if (char === EXCLAMATION) return delayedLength(input, offset)
  return 0
}

function isLineContinuation(input: InputStream, offset: number): boolean {
  return input.peek(offset) === CARET && newlineLength(input, offset + 1) > 0
}

function stopsText(input: InputStream, stack: Stack, offset: number, condition: boolean): boolean {
  const char = input.peek(offset)
  if (isLineEnd(char) || isBlank(char) || isOperator(char)) return true
  if (char === DOUBLE_QUOTE || char === CARET) return true
  if (char === PERCENT && input.peek(offset + 1) === PERCENT) return true
  if (char === PAREN_CLOSE && (stack.context as number) > 0) return true
  if (condition && char === EQUALS && input.peek(offset + 1) === EQUALS) return true
  return variableLength(input, offset) > 0
}

function readText(input: InputStream, stack: Stack, condition: boolean): number {
  let end = 0
  while (!stopsText(input, stack, end, condition)) end++
  return end
}

function readValue(input: InputStream, stack: Stack): number {
  let end = 0
  while (
    (isBlank(input.peek(end)) || !stopsText(input, stack, end, false)) &&
    !isHandleRedirect(input, end)
  )
    end++
  const next = input.peek(end)
  if (next === DOUBLE_QUOTE || next === CARET || variableLength(input, end) > 0) return end
  if (next === PERCENT && input.peek(end + 1) === PERCENT) return end
  while (end > 0 && isBlank(input.peek(end - 1))) end--
  return end
}

function isJoined(input: InputStream): boolean {
  const previous = input.peek(-1)
  return previous >= 0 && !isBlank(previous) && previous !== NEWLINE
}

function previousNonBlank(input: InputStream): number {
  let offset = -1
  while (isBlank(input.peek(offset))) offset--
  return input.peek(offset)
}

function redirectLength(input: InputStream): number {
  let end = 0
  if (isDigit(input.peek(0)) && !isJoined(input)) end++
  const char = input.peek(end)
  if (char === LESS_THAN) end++
  else if (char === GREATER_THAN) end += input.peek(end + 1) === GREATER_THAN ? 2 : 1
  else return 0
  if (input.peek(end) === AMPERSAND) end++
  return end
}

function quotedAssignmentLength(input: InputStream): boolean {
  for (let offset = 1; ; offset++) {
    const char = input.peek(offset)
    if (isLineEnd(char) || char === DOUBLE_QUOTE) return false
    if (char === EQUALS) return offset > 1
  }
}

function variableNameLength(input: InputStream, stack: Stack): number {
  let end = 0
  for (; ; end++) {
    const char = input.peek(end)
    if (char === EQUALS) break
    if (isLineEnd(char) || isOperator(char) || char === DOUBLE_QUOTE || char === CARET) return 0
    if (char === PAREN_CLOSE && (stack.context as number) > 0) return 0
  }
  while (end > 0 && isArithmetic(input.peek(end - 1))) end--
  while (end > 0 && isBlank(input.peek(end - 1))) end--
  return end
}

function isArithmetic(char: number): boolean {
  return char === PLUS || char === DASH || char === ASTERISK || char === SLASH || char === PERCENT
}

function assignLength(input: InputStream): number {
  let end = 0
  while (isArithmetic(input.peek(end))) end++
  return input.peek(end) === EQUALS && end < 2 ? end + 1 : 0
}

function isHandleRedirect(input: InputStream, offset: number): boolean {
  const after = input.peek(offset + 1)
  return (
    isBlank(input.peek(offset - 1)) &&
    isDigit(input.peek(offset)) &&
    (after === LESS_THAN || after === GREATER_THAN)
  )
}

function startsValue(input: InputStream, stack: Stack, start: number): boolean {
  const next = input.peek(start)
  if (isHandleRedirect(input, start)) return false
  return (
    !stopsText(input, stack, start, false) ||
    variableLength(input, start) > 0 ||
    next === DOUBLE_QUOTE ||
    (next === CARET && !isLineContinuation(input, start)) ||
    (next === PERCENT && input.peek(start + 1) === PERCENT)
  )
}

function commandStringLength(input: InputStream): number {
  const quote = input.next
  let end = 1
  while (!isLineEnd(input.peek(end)) && input.peek(end) !== quote) end++
  return input.peek(end) === quote ? end + 1 : end
}

function isRemark(input: InputStream, word: string): boolean {
  if (word !== 'rem') return false
  const next = input.peek(3)
  return !isWordChar(next) && next !== DOUBLE_QUOTE && next !== PERCENT
}

function acceptPart(input: InputStream, stack: Stack, text: number): void {
  const char = input.next
  const variable = variableLength(input, 0)
  if (variable > 0) return input.acceptToken(terms.Variable, variable)
  if (char === PERCENT && input.peek(1) === PERCENT) return input.acceptToken(terms.Escape, 2)
  if (char === CARET) {
    const next = input.peek(1)
    return input.acceptToken(terms.Escape, isLineEnd(next) || variableLength(input, 1) > 0 ? 1 : 2)
  }
  if (char === DOUBLE_QUOTE) return input.acceptToken(terms.stringStart, 1)
  const end =
    text === terms.valueText
      ? readValue(input, stack)
      : readText(input, stack, text === terms.conditionText)
  if (end === 0) return
  if (text === terms.argumentText || text === terms.conditionText) {
    let digits = 0
    while (isDigit(input.peek(digits))) digits++
    if (digits === end && (!isJoined(input) || input.peek(-1) === PAREN_OPEN))
      return input.acceptToken(terms.Number, end)
    if (
      text === terms.argumentText &&
      !isJoined(input) &&
      options.has(readWord(input)) &&
      (!onOff.has(readWord(input)) || echoLike.has(previousWord(input))) &&
      readWord(input).length === end
    )
      return input.acceptToken(terms.optionKeyword, end)
  }
  input.acceptToken(text, end)
}

function acceptString(input: InputStream): void {
  const char = input.next
  if (char === DOUBLE_QUOTE) return input.acceptToken(terms.stringEnd, 1)
  if (isLineEnd(char) || newlineLength(input, 0) > 0) return input.acceptToken(terms.stringEnd, 0)
  const variable = variableLength(input, 0)
  if (variable > 0) return input.acceptToken(terms.Variable, variable)
  let end = 0
  while (true) {
    const next = input.peek(end)
    if (isLineEnd(next) || next === DOUBLE_QUOTE || newlineLength(input, end) > 0) break
    if (end > 0 && variableLength(input, end) > 0) break
    end++
  }
  input.acceptToken(terms.stringText, end)
}

function updateDepth(depth: number, term: number): number {
  if (term === terms.parenOpen) return depth + 1
  if (term === terms.parenClose) return Math.max(0, depth - 1)
  return depth
}

export const trackDepth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift: (depth, term) => updateDepth(depth, term),
  reuse: (depth, node) => {
    node.iterate({
      enter: ({ type }) => {
        depth = updateDepth(depth, type.id)
      },
    })
    return depth
  },
  hash: (depth) => depth * 0x10000,
})

const textTerms = [terms.valueText, terms.conditionText, terms.argumentText, terms.commandText]

export const tokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.stringEnd)) return acceptString(input)

    const char = input.next
    const newline = newlineLength(input, 0)
    if ((newline > 0 || char < 0) && stack.canShift(terms.missing))
      return input.acceptToken(terms.missing, 0)
    if (newline > 0) return input.acceptToken(terms.newline, newline)
    if (char < 0) return
    if (isBlank(char)) {
      let start = 0
      while (isBlank(input.peek(start))) start++
      if (stack.canShift(terms.valueConcat) && startsValue(input, stack, start))
        input.acceptToken(terms.valueConcat, 0)
      return
    }
    if (isLineContinuation(input, 0))
      return input.acceptToken(terms.LineContinuation, 1 + newlineLength(input, 1))

    const text = textTerms.find((term) => stack.canShift(term))
    const joined = isJoined(input)

    if (char === EQUALS && input.peek(1) === EQUALS && stack.canShift(terms.CompareOp))
      return input.acceptToken(terms.CompareOp, 2)
    if (stack.canShift(terms.assign)) {
      const assign = assignLength(input)
      if (assign > 0) return input.acceptToken(terms.assign, assign)
    }

    if (stack.canShift(terms.valueConcat) && startsValue(input, stack, 0))
      return input.acceptToken(terms.valueConcat, 0)

    if (joined && stack.canShift(terms.concat)) {
      const condition = stack.canShift(terms.CompareOp)
      if (!stopsText(input, stack, 0, condition) || variableLength(input, 0) > 0)
        return input.acceptToken(terms.concat, 0)
      if (
        char === DOUBLE_QUOTE ||
        char === CARET ||
        (char === PERCENT && input.peek(1) === PERCENT)
      )
        return input.acceptToken(terms.concat, 0)
    }

    if (char === AMPERSAND)
      return input.acceptToken(
        input.peek(1) === AMPERSAND ? terms.andAnd : terms.and,
        input.peek(1) === AMPERSAND ? 2 : 1,
      )
    if (char === VERTICAL_BAR)
      return input.acceptToken(
        input.peek(1) === VERTICAL_BAR ? terms.or : terms.pipe,
        input.peek(1) === VERTICAL_BAR ? 2 : 1,
      )
    const redirect = redirectLength(input)
    if (redirect > 0) return input.acceptToken(terms.RedirectOp, redirect)

    if (char === PAREN_CLOSE && stack.canShift(terms.parenClose))
      return input.acceptToken(terms.parenClose, 1)
    if (char === PAREN_OPEN && stack.canShift(terms.parenOpen))
      return input.acceptToken(terms.parenOpen, 1)
    if (char === AT && stack.canShift(terms.at)) return input.acceptToken(terms.at, 1)

    if (char === COLON) {
      if (input.peek(1) === COLON && stack.canShift(terms.Comment))
        return input.acceptToken(terms.Comment, trimLine(input, 0))
      if (stack.canShift(terms.Label)) return input.acceptToken(terms.Label, trimLine(input, 0))
    }

    if (stack.canShift(terms.LabelName)) {
      const callable = stack.canShift(terms.commandText)
      if (char === COLON || (!callable && isWordChar(char))) {
        let end = 1
        while (!stopsText(input, stack, end, false)) end++
        const next = input.peek(end)
        if (next !== DOUBLE_QUOTE && next !== CARET && variableLength(input, end) === 0)
          return input.acceptToken(terms.LabelName, end)
      }
    }

    if (
      char === PERCENT &&
      stack.canShift(terms.LoopVariable) &&
      (input.peek(1) === PERCENT
        ? !isBlank(input.peek(2)) && isBlank(input.peek(3))
        : isBlank(input.peek(2)))
    )
      return input.acceptToken(terms.LoopVariable, input.peek(1) === PERCENT ? 3 : 2)

    if (char === DOUBLE_QUOTE && stack.canShift(terms.setQuote) && quotedAssignmentLength(input))
      return input.acceptToken(terms.setQuote, 1)

    if (char === SLASH && !joined && stack.canShift(terms.Flag) && !isBlank(input.peek(1))) {
      let end = 1
      while (
        !stopsText(input, stack, end, false) &&
        input.peek(end) !== SLASH &&
        input.peek(end) !== EQUALS
      )
        end++
      return input.acceptToken(terms.Flag, end)
    }

    if (stack.canShift(terms.VariableName)) {
      const end = variableNameLength(input, stack)
      if (end > 0) return input.acceptToken(terms.VariableName, end)
    }

    if ((char === SINGLE_QUOTE || char === BACKTICK) && stack.canShift(terms.CommandString))
      return input.acceptToken(terms.CommandString, commandStringLength(input))

    if (isLetter(char)) {
      const word = readWord(input)
      const after = input.peek(word.length)
      if (!isWordChar(after)) {
        const keyword = wordKeywords.get(word)
        if (
          keyword !== undefined &&
          stack.canShift(keyword) &&
          (keyword !== terms.elseKeyword || previousNonBlank(input) === PAREN_CLOSE)
        )
          return input.acceptToken(keyword, word.length)
        if (compareOperators.has(word) && isBlank(after) && stack.canShift(terms.CompareOp))
          return input.acceptToken(terms.CompareOp, word.length)
      }
      if (text === terms.commandText) {
        if (isRemark(input, word)) return input.acceptToken(terms.Comment, trimLine(input, 0))
        const keyword = commandKeywords.get(word)
        const ends = !isWordChar(after) && after !== SLASH
        if (ends && keyword !== undefined && stack.canShift(keyword))
          return input.acceptToken(keyword, word.length)
        if (ends && builtins.has(word) && stack.canShift(terms.Keyword))
          return input.acceptToken(terms.Keyword, word.length)
      }
    }

    if (text !== undefined) acceptPart(input, stack, text)
  },
  { contextual: true },
)
