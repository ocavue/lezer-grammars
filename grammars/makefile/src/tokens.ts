import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  AT,
  BACKSLASH,
  BRACE_CLOSE,
  BRACE_OPEN,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DOLLAR,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  FORM_FEED,
  HASH,
  LOWERCASE_A,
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
  TAB,
  VERTICAL_TAB,
} from './unicode.ts'

const keywords = new Map<string, number>([
  ['ifeq', terms.Ifeq],
  ['ifneq', terms.Ifneq],
  ['ifdef', terms.Ifdef],
  ['ifndef', terms.Ifndef],
  ['else', terms.Else],
  ['endif', terms.Endif],
  ['define', terms.Define],
  ['endef', terms.Endef],
  ['include', terms.Include],
  ['-include', terms.Include],
  ['sinclude', terms.Include],
  ['export', terms.Export],
  ['unexport', terms.Unexport],
  ['override', terms.Override],
  ['private', terms.Private],
  ['vpath', terms.Vpath],
  ['undefine', terms.Undefine],
  ['load', terms.Load],
  ['-load', terms.Load],
])

const lineKeywords = new Set([
  terms.Ifeq,
  terms.Ifneq,
  terms.Ifdef,
  terms.Ifndef,
  terms.Else,
  terms.Endif,
  terms.Endef,
])

const functionTerms = [
  terms.function1,
  terms.function2,
  terms.function3,
  terms.function5,
  terms.functionN,
]

const functionArity = new Map<string, number>([
  ['subst', 3],
  ['patsubst', 3],
  ['strip', 1],
  ['findstring', 2],
  ['filter', 2],
  ['filter-out', 2],
  ['sort', 1],
  ['word', 2],
  ['wordlist', 3],
  ['words', 1],
  ['firstword', 1],
  ['lastword', 1],
  ['dir', 1],
  ['notdir', 1],
  ['suffix', 1],
  ['basename', 1],
  ['addsuffix', 2],
  ['addprefix', 2],
  ['join', 2],
  ['wildcard', 1],
  ['realpath', 1],
  ['abspath', 1],
  ['error', 1],
  ['warning', 1],
  ['info', 1],
  ['shell', 1],
  ['origin', 1],
  ['flavor', 1],
  ['foreach', 3],
  ['let', 3],
  ['if', 3],
  ['or', 0],
  ['and', 0],
  ['intcmp', 5],
  ['call', 0],
  ['eval', 1],
  ['file', 2],
  ['value', 1],
  ['guile', 1],
])

const arityTerms = new Map<number, number>([
  [1, terms.function1],
  [2, terms.function2],
  [3, terms.function3],
  [5, terms.function5],
  [0, terms.functionN],
])

const ruleColons = new Set([
  terms.ruleColon,
  terms.doubleColon,
  terms.groupedColon,
  terms.groupedDoubleColon,
])

const ruleResets = new Set([
  terms.VariableAssignment,
  terms.IncludeDirective,
  terms.ExportDirective,
  terms.UnexportDirective,
  terms.VpathDirective,
  terms.UndefineDirective,
  terms.LoadDirective,
  terms.Expansion,
])

const IN_RULE = 1
const IN_DEFINE = 2

function updateContext(context: number, term: number): number {
  if (ruleColons.has(term)) return context | IN_RULE
  if (term === terms.Define) return context | IN_DEFINE
  if (term === terms.Endef) return context & ~IN_DEFINE
  return context
}

export const trackContext: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift: updateContext,
  reduce: (context, term) => (ruleResets.has(term) ? context & ~IN_RULE : context),
  reuse: (context, node) => {
    node.iterate({
      enter: ({ type }) => {
        context = updateContext(context, type.id)
      },
      leave: ({ type }) => {
        if (ruleResets.has(type.id)) context &= ~IN_RULE
      },
    })
    return context
  },
  hash: (context) => context * 0x10000,
})

function hasContext(stack: Stack, flag: number): boolean {
  return ((stack.context as number) & flag) !== 0
}

function isBlank(char: number): boolean {
  return (
    char === SPACE ||
    char === TAB ||
    char === CARRIAGE_RETURN ||
    char === VERTICAL_TAB ||
    char === FORM_FEED
  )
}

function isLineEnd(char: number): boolean {
  return char === NEWLINE || char < 0
}

function isWordEnd(char: number): boolean {
  return isBlank(char) || isLineEnd(char)
}

function isLowercase(char: number): boolean {
  return char >= LOWERCASE_A && char <= LOWERCASE_Z
}

function lineBreakLength(input: InputStream, offset: number): number {
  const char = input.peek(offset)
  if (char === NEWLINE) return 1
  return char === CARRIAGE_RETURN && input.peek(offset + 1) === NEWLINE ? 2 : 0
}

function continuationLength(input: InputStream, offset: number): number {
  if (input.peek(offset) !== BACKSLASH) return 0
  const length = lineBreakLength(input, offset + 1)
  return length > 0 ? length + 1 : 0
}

function isEscapedLineBreak(input: InputStream, offset: number): boolean {
  let count = 0
  while (input.peek(offset - 1 - count) === BACKSLASH) count++
  return count % 2 === 1
}

function skipBlank(input: InputStream, offset: number): number {
  while (isBlank(input.peek(offset))) offset++
  return offset
}

function skipLogicalLine(input: InputStream, offset: number): number {
  for (; ; offset++) {
    const char = input.peek(offset)
    if (char < 0) return offset
    if (char === NEWLINE && !isEscapedLineBreak(input, offset)) return offset
  }
}

function readName(input: InputStream, offset: number): string {
  let name = ''
  for (; ; offset++) {
    const char = input.peek(offset)
    if (!isLowercase(char) && char !== DASH) return name
    name += String.fromCharCode(char)
  }
}

function assignOpLength(input: InputStream, offset: number): number {
  const char = input.peek(offset)
  if (char === EQUALS) return 1
  if (char === PLUS || char === QUESTION || char === EXCLAMATION)
    return input.peek(offset + 1) === EQUALS ? 2 : 0
  if (char !== COLON) return 0
  let colons = 1
  while (colons < 3 && input.peek(offset + colons) === COLON) colons++
  return input.peek(offset + colons) === EQUALS ? colons + 1 : 0
}

const NONE = 0
const ASSIGNMENT = 1
const RULE = 2

function classifyLine(input: InputStream, offset: number): number {
  const closers: number[] = []
  while (true) {
    const char = input.peek(offset)
    if (isLineEnd(char)) return NONE
    if (char === BACKSLASH) {
      offset += continuationLength(input, offset) || 2
      continue
    }
    if (char === DOLLAR) {
      const next = input.peek(offset + 1)
      if (next === PAREN_OPEN) closers.push(PAREN_CLOSE)
      else if (next === BRACE_OPEN) closers.push(BRACE_CLOSE)
      offset += 2
      continue
    }
    const closer = closers.at(-1)
    if (closer !== undefined) {
      if (char === closer) closers.pop()
      else if (char === (closer === PAREN_CLOSE ? PAREN_OPEN : BRACE_OPEN)) closers.push(closer)
    } else if (char === HASH || char === SEMICOLON) {
      return NONE
    } else if (assignOpLength(input, offset) > 0) {
      return ASSIGNMENT
    } else if (char === COLON) {
      return RULE
    }
    offset++
  }
}

function isKeyword(input: InputStream, stack: Stack, term: number, length: number): boolean {
  if (!stack.canShift(term)) return false
  const after = input.peek(length)
  if (!isWordEnd(after) && after !== HASH) return false
  if (lineKeywords.has(term)) return true
  const next = skipBlank(input, length)
  if (assignOpLength(input, next) > 0 || input.peek(next) === COLON) return false
  if (stack.canShift(terms.ruleMark) || !stack.canShift(terms.wordText)) return true
  return classifyLine(input, length) === ASSIGNMENT
}

function isLineStart(input: InputStream): boolean {
  return input.peek(-1) === NEWLINE
}

export const statementTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = input.next
    if (
      char === TAB &&
      isLineStart(input) &&
      stack.canShift(terms.recipeTab) &&
      (hasContext(stack, IN_RULE) || stack.canShift(terms.recipeNewline))
    )
      return input.acceptToken(terms.recipeTab, 1)
    if (isBlank(char) && stack.canShift(terms.tailSpace) && classifyLine(input, 0) === ASSIGNMENT)
      return input.acceptToken(terms.tailSpace, skipBlank(input, 0))
    if (isWordEnd(char)) return

    const name = readName(input, 0)
    const keyword = name.length <= 8 ? keywords.get(name) : undefined
    if (keyword !== undefined && isKeyword(input, stack, keyword, name.length))
      return input.acceptToken(keyword, name.length)

    const atStatement = stack.canShift(terms.ruleMark)
    const canAssign = stack.canShift(terms.assignMark)
    if (!atStatement && !canAssign) return
    const kind = classifyLine(input, 0)
    if (kind === ASSIGNMENT && canAssign) input.acceptToken(terms.assignMark, 0)
    else if (atStatement && (kind === RULE || (kind === NONE && char !== DOLLAR && char !== HASH)))
      input.acceptToken(terms.ruleMark, 0)
  },
  { contextual: true },
)

function isDefineLine(input: InputStream, offset: number): boolean {
  while (true) {
    offset = skipBlank(input, offset)
    const name = readName(input, offset)
    if (!isWordEnd(input.peek(offset + name.length))) return false
    if (name === 'define') return true
    if (name !== 'override' && name !== 'export' && name !== 'private') return false
    offset += name.length
  }
}

function isEndefLine(input: InputStream, offset: number): boolean {
  while (input.peek(offset) === SPACE) offset++
  if (readName(input, offset) !== 'endef') return false
  const after = input.peek(offset + 5)
  return isWordEnd(after) || after === HASH
}

function skipNestedDefine(input: InputStream, offset: number): number {
  let depth = 0
  while (true) {
    if (isDefineLine(input, offset)) depth++
    else if (isEndefLine(input, offset)) depth--
    offset = skipLine(input, offset)
    if (depth === 0 || input.peek(offset) < 0) return offset
    offset++
  }
}

function skipLine(input: InputStream, offset: number): number {
  while (!isLineEnd(input.peek(offset))) offset++
  return offset
}

function readBody(input: InputStream): void {
  if (isLineStart(input) && isEndefLine(input, 0)) return
  let end = 0
  if (isLineStart(input) && isDefineLine(input, 0)) end = skipNestedDefine(input, 0)
  while (true) {
    const char = input.peek(end)
    if (char < 0 || char === DOLLAR) break
    if (char === NEWLINE) {
      if (isEndefLine(input, end + 1)) break
      end = isDefineLine(input, end + 1) ? skipNestedDefine(input, end + 1) : end + 1
      continue
    }
    end++
  }
  if (end > 0) input.acceptToken(terms.bodyText, end)
}

function isRecipeFlag(char: number): boolean {
  return char === AT || char === DASH || char === PLUS
}

function readRecipe(input: InputStream, term: number): void {
  let end = 0
  while (true) {
    const char = input.peek(end)
    if (char < 0 || char === DOLLAR) break
    const lineBreak = lineBreakLength(input, end)
    if (lineBreak > 0) {
      if (!isEscapedLineBreak(input, end)) break
      end += lineBreak
      continue
    }
    end++
  }
  if (end > 0) input.acceptToken(term, end)
}

function readDollar(input: InputStream, stack: Stack): void {
  const next = input.peek(1)
  if (next === PAREN_OPEN) {
    if (stack.canShift(terms.parenOpenRef)) input.acceptToken(terms.parenOpenRef, 2)
  } else if (next === BRACE_OPEN) {
    if (stack.canShift(terms.braceOpenRef)) input.acceptToken(terms.braceOpenRef, 2)
  } else if (next === DOLLAR) {
    if (stack.canShift(terms.Escape)) input.acceptToken(terms.Escape, 2)
  } else if (!isWordEnd(next) && stack.canShift(terms.dollar)) {
    input.acceptToken(terms.dollar, 1)
  }
}

function closerOf(stack: Stack): number {
  return stack.canShift(terms.braceClose) ? BRACE_CLOSE : PAREN_CLOSE
}

function openerOf(closer: number): number {
  return closer === PAREN_CLOSE ? PAREN_OPEN : BRACE_OPEN
}

function isAfterFunctionName(input: InputStream): boolean {
  let offset = -1
  while (isBlank(input.peek(offset))) offset--
  if (offset === -1) return false
  const end = offset
  while (isLowercase(input.peek(offset)) || input.peek(offset) === DASH) offset--
  if (offset === end) return false
  const open = input.peek(offset)
  return (open === PAREN_OPEN || open === BRACE_OPEN) && input.peek(offset - 1) === DOLLAR
}

function isTextLineEnd(input: InputStream, offset: number, multiline: boolean): boolean {
  if (multiline) return input.peek(offset) < 0
  return isLineEnd(input.peek(offset)) || continuationLength(input, offset) > 0
}

function isCommentContext(input: InputStream, stack: Stack): boolean {
  if (hasContext(stack, IN_DEFINE)) return false
  if (!hasContext(stack, IN_RULE)) return true
  let offset = -1
  while (true) {
    const char = input.peek(offset)
    if (char < 0) return true
    if (char === NEWLINE && !isEscapedLineBreak(input, offset))
      return input.peek(offset + 1) !== TAB
    offset--
  }
}

function readArgument(
  input: InputStream,
  closer: number,
  stopAtComma: boolean,
  stopAtHash: boolean,
  multiline: boolean,
): number {
  const opener = openerOf(closer)
  let depth = 0
  let end = 0
  while (true) {
    const char = input.peek(end)
    if (isTextLineEnd(input, end, multiline)) break
    if (depth === 0 && (char === DOLLAR || char === closer || (stopAtComma && char === COMMA)))
      break
    if (char === BACKSLASH && input.peek(end + 1) === HASH) {
      end += 2
      continue
    }
    if (stopAtHash && char === HASH) break
    if (char === opener) depth++
    else if (char === closer) depth--
    end++
  }
  return end
}

function readUntil(input: InputStream, stop: (char: number, offset: number) => boolean): number {
  return readText(input, stop, false)
}

function readText(
  input: InputStream,
  stop: (char: number, offset: number) => boolean,
  multiline: boolean,
): number {
  let end = 0
  while (true) {
    const char = input.peek(end)
    if (isTextLineEnd(input, end, multiline) || stop(char, end)) return end
    end += char === BACKSLASH && !isLineEnd(input.peek(end + 1)) ? 2 : 1
  }
}

function isTextEnd(char: number): boolean {
  return isBlank(char) || char === DOLLAR || char === HASH
}

function readWord(input: InputStream): number {
  return readUntil(input, (char, offset) => {
    return (
      isTextEnd(char) ||
      char === COLON ||
      (char === AMPERSAND && input.peek(offset + 1) === COLON) ||
      char === PIPE ||
      char === SEMICOLON
    )
  })
}

function readPieceLength(input: InputStream, stack: Stack): number {
  return stack.canShift(terms.pathText) ? readUntil(input, isTextEnd) : readWord(input)
}

function readRuleColon(input: InputStream): boolean {
  const grouped = input.next === AMPERSAND ? 1 : 0
  if (input.peek(grouped) !== COLON) return false
  const double = input.peek(grouped + 1) === COLON
  const term = grouped
    ? double
      ? terms.groupedDoubleColon
      : terms.groupedColon
    : double
      ? terms.doubleColon
      : terms.ruleColon
  input.acceptToken(term, grouped + (double ? 2 : 1))
  return true
}

function accept(input: InputStream, term: number, length: number): void {
  if (length > 0) input.acceptToken(term, length)
}

export const textTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = input.next
    if (char < 0) return

    if (stack.canShift(terms.bodyText)) {
      if (char === DOLLAR) return readDollar(input, stack)
      return readBody(input)
    }

    const recipeStart = stack.canShift(terms.recipeStartText)
    if (recipeStart || stack.canShift(terms.recipeText)) {
      if (char === DOLLAR) return readDollar(input, stack)
      if (recipeStart && isBlank(char)) return
      if (stack.canShift(terms.RecipePrefix) && isRecipeFlag(char)) {
        let end = 0
        while (isRecipeFlag(input.peek(end)) || isBlank(input.peek(end))) end++
        while (isBlank(input.peek(end - 1))) end--
        return input.acceptToken(terms.RecipePrefix, end)
      }
      return readRecipe(input, recipeStart ? terms.recipeStartText : terms.recipeText)
    }

    if (stack.canShift(terms.shortName)) {
      if (!isWordEnd(char)) input.acceptToken(terms.shortName, 1)
      return
    }

    if (
      stack.canShift(terms.concat) &&
      !isWordEnd(input.peek(-1)) &&
      (char === DOLLAR || readPieceLength(input, stack) > 0)
    )
      return input.acceptToken(terms.concat, 0)

    if (char === DOLLAR) return readDollar(input, stack)

    if (functionTerms.some((term) => stack.canShift(term))) {
      const name = readName(input, 0)
      const arity = functionArity.get(name)
      if (arity !== undefined && isBlank(input.peek(name.length))) {
        const term = arityTerms.get(arity)!
        if (stack.canShift(term)) return input.acceptToken(term, name.length)
      }
    }

    if (char === PAREN_CLOSE && stack.canShift(terms.parenClose))
      return input.acceptToken(terms.parenClose, 1)
    if (char === BRACE_CLOSE && stack.canShift(terms.braceClose))
      return input.acceptToken(terms.braceClose, 1)
    if (char === COMMA && stack.canShift(terms.comma)) return input.acceptToken(terms.comma, 1)
    if (char === COLON && stack.canShift(terms.substitutionColon))
      return input.acceptToken(terms.substitutionColon, 1)

    if (stack.canShift(terms.referenceName)) {
      const closer = closerOf(stack)
      return accept(
        input,
        terms.referenceName,
        readUntil(input, (next) => {
          return (
            isBlank(next) || next === DOLLAR || next === COLON || next === closer || next === HASH
          )
        }),
      )
    }
    const comments = isCommentContext(input, stack)
    if (stack.canShift(terms.substitutionText)) {
      const closer = closerOf(stack)
      return accept(
        input,
        terms.substitutionText,
        readText(
          input,
          (next) => next === DOLLAR || next === closer || (comments && next === HASH),
          hasContext(stack, IN_DEFINE),
        ),
      )
    }
    if (stack.canShift(terms.lastArgumentText) || stack.canShift(terms.argumentText)) {
      if (isBlank(char) && isAfterFunctionName(input)) return
      const last = stack.canShift(terms.lastArgumentText)
      return accept(
        input,
        last ? terms.lastArgumentText : terms.argumentText,
        readArgument(input, closerOf(stack), !last, comments, hasContext(stack, IN_DEFINE)),
      )
    }

    if (char === PAREN_OPEN && stack.canShift(terms.parenOpen))
      return input.acceptToken(terms.parenOpen, 1)
    if (stack.canShift(terms.conditionText)) {
      if (isTextEnd(char)) return
      let depth = 0
      return accept(
        input,
        terms.conditionText,
        readUntil(input, (next) => {
          if (isTextEnd(next) || (depth === 0 && (next === COMMA || next === PAREN_CLOSE)))
            return true
          if (next === PAREN_OPEN) depth++
          else if (next === PAREN_CLOSE) depth--
          return false
        }),
      )
    }
    if (char === DOUBLE_QUOTE && stack.canShift(terms.doubleQuote))
      return input.acceptToken(terms.doubleQuote, 1)
    if (char === SINGLE_QUOTE && stack.canShift(terms.singleQuote))
      return input.acceptToken(terms.singleQuote, 1)
    if (stack.canShift(terms.doubleText)) {
      if (char === DOUBLE_QUOTE) return input.acceptToken(terms.doubleQuoteEnd, 1)
      return accept(
        input,
        terms.doubleText,
        readUntil(input, (next) => next === DOUBLE_QUOTE || next === DOLLAR),
      )
    }
    if (stack.canShift(terms.singleText)) {
      if (char === SINGLE_QUOTE) return input.acceptToken(terms.singleQuoteEnd, 1)
      return accept(
        input,
        terms.singleText,
        readUntil(input, (next) => next === SINGLE_QUOTE || next === DOLLAR),
      )
    }

    if (isBlank(char)) return

    if (stack.canShift(terms.AssignOp)) {
      const length = assignOpLength(input, 0)
      if (length > 0) return input.acceptToken(terms.AssignOp, length)
    }
    if (stack.canShift(terms.ruleColon) && readRuleColon(input)) return
    if (char === COLON && stack.canShift(terms.staticColon))
      return input.acceptToken(terms.staticColon, 1)
    if (char === PIPE && stack.canShift(terms.pipe)) return input.acceptToken(terms.pipe, 1)
    if (char === SEMICOLON && stack.canShift(terms.semicolon))
      return input.acceptToken(terms.semicolon, 1)

    if (stack.canShift(terms.VariableName)) {
      const length = readUntil(
        input,
        (next, offset) => isTextEnd(next) || next === COLON || assignOpLength(input, offset) > 0,
      )
      if (length > 0) return input.acceptToken(terms.VariableName, length)
    }
    if (stack.canShift(terms.valueText))
      return accept(input, terms.valueText, readUntil(input, isTextEnd))
    if (stack.canShift(terms.pathText))
      return accept(input, terms.pathText, readUntil(input, isTextEnd))
    if (stack.canShift(terms.wordText)) accept(input, terms.wordText, readWord(input))
  },
  { contextual: true },
)

function isRecipeAhead(input: InputStream, offset: number): boolean {
  while (true) {
    if (input.peek(offset) === TAB) return true
    const start = skipBlank(input, offset)
    const char = input.peek(start)
    if (char === HASH) offset = skipLogicalLine(input, start)
    else if (char === NEWLINE) offset = start
    else return false
    if (input.peek(offset) < 0) return false
    offset++
  }
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = input.next
    if (char === NEWLINE) {
      if (stack.canShift(terms.recipeNewline) && isRecipeAhead(input, 1))
        input.acceptToken(terms.recipeNewline, 1)
      else if (input.peek(1) === TAB && hasContext(stack, IN_RULE))
        input.acceptToken(terms.newline, 1)
      else if (hasContext(stack, IN_DEFINE)) input.acceptToken(terms.newline, 1)
      else input.acceptToken(terms.newline, skipBlank(input, 1))
    } else if (char === HASH) {
      let end = skipLogicalLine(input, 0)
      if (input.peek(end - 1) === CARRIAGE_RETURN) end--
      input.acceptToken(terms.Comment, end)
    } else if (char === BACKSLASH) {
      const length = continuationLength(input, 0)
      if (length > 0) input.acceptToken(terms.LineContinuation, length)
    }
  },
  { contextual: true },
)
