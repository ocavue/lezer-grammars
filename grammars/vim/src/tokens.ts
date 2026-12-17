import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import { autocmdEvents, commandNames } from './commands.ts'
import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  ASTERISK,
  AT,
  BACKSLASH,
  BAR,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARET,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  CONTROL_V,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  GREATER_THAN,
  HASH,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_B,
  LOWERCASE_E,
  LOWERCASE_F,
  LOWERCASE_G,
  LOWERCASE_L,
  LOWERCASE_O,
  LOWERCASE_X,
  LOWERCASE_Z,
  MINUS,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  PLUS,
  QUESTION,
  SEMICOLON,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

function at(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB
}

function isLineBreak(char: number): boolean {
  return char === NEWLINE || char === CARRIAGE_RETURN
}

function isEnd(char: number): boolean {
  return char < 0 || isLineBreak(char)
}

function isDigit(char: number): boolean {
  return char >= DIGIT_ZERO && char <= DIGIT_NINE
}

function isHexDigit(char: number): boolean {
  const lower = char | 32
  return isDigit(char) || (lower >= LOWERCASE_A && lower <= LOWERCASE_F)
}

function isLetter(char: number): boolean {
  const lower = char | 32
  return lower >= LOWERCASE_A && lower <= LOWERCASE_Z
}

function isUpper(char: number): boolean {
  return char >= UPPERCASE_A && char <= UPPERCASE_Z
}

function isIdentStart(char: number): boolean {
  return isLetter(char) || char === UNDERSCORE
}

function isIdentChar(char: number): boolean {
  return isIdentStart(char) || isDigit(char)
}

function lineBreakLength(input: InputStream, offset: number): number {
  const char = at(input, offset)
  if (char === CARRIAGE_RETURN) return at(input, offset + 1) === NEWLINE ? 2 : 1
  return char === NEWLINE ? 1 : 0
}

function skipSpaces(input: InputStream, offset: number): number {
  while (isSpace(at(input, offset))) offset++
  return offset
}

function lineEnd(input: InputStream, offset: number): number {
  while (!isEnd(at(input, offset))) offset++
  return offset
}

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let offset = from; offset < to; offset++) text += String.fromCharCode(at(input, offset))
  return text
}

function readWhile(input: InputStream, offset: number, test: (char: number) => boolean): number {
  while (test(at(input, offset))) offset++
  return offset
}

function startsWith(input: InputStream, offset: number, text: string): boolean {
  for (let index = 0; index < text.length; index++) {
    if (at(input, offset + index) !== text.charCodeAt(index)) return false
  }
  return true
}

interface CommandEntry {
  short: string
  full: string
}

const commandEntries: CommandEntry[] = commandNames.split(' ').map((spec) => {
  const open = spec.indexOf('[')
  if (open < 0) return { short: spec, full: spec }
  return { short: spec.slice(0, open), full: spec.slice(0, open) + spec.slice(open + 1, -1) }
})

const fullCommandNames = new Set(commandEntries.map((entry) => entry.full))

function lookupCommand(word: string): string | undefined {
  if (fullCommandNames.has(word)) return word
  for (const entry of commandEntries) {
    if (word.startsWith(entry.short) && entry.full.startsWith(word)) return entry.full
  }
  return undefined
}

const commandKinds = new Map<string, number>()

function setKind(term: number, names: string): void {
  for (const name of names.split(' ')) commandKinds.set(name, term)
}

setKind(terms.letKeyword, 'let')
setKind(terms.varKeyword, 'const var final')
setKind(terms.ifKeyword, 'if')
setKind(terms.elseifKeyword, 'elseif')
setKind(terms.whileKeyword, 'while')
setKind(terms.forKeyword, 'for')
setKind(terms.returnKeyword, 'return')
setKind(terms.callKeyword, 'call')
setKind(
  terms.echoKeyword,
  'echo echon echomsg echoerr echoconsole echowindow execute eval throw defer',
)
setKind(terms.functionKeyword, 'function')
setKind(terms.defKeyword, 'def')
setKind(terms.setKeyword, 'set setlocal setglobal')
setKind(
  terms.mapKeyword,
  'map nmap vmap xmap smap omap imap lmap cmap tmap noremap nnoremap vnoremap xnoremap snoremap ' +
    'onoremap inoremap lnoremap cnoremap tnoremap abbreviate iabbrev cabbrev noreabbrev ' +
    'inoreabbrev cnoreabbrev menu amenu nmenu vmenu xmenu smenu omenu imenu cmenu tmenu tlmenu ' +
    'noremenu anoremenu nnoremenu vnoremenu xnoremenu snoremenu onoremenu inoremenu cnoremenu ' +
    'tlnoremenu',
)
setKind(terms.commandKeyword, 'command')
setKind(terms.unletKeyword, 'unlet lockvar unlockvar')
setKind(terms.augroupKeyword, 'augroup')
setKind(terms.autocmdKeyword, 'autocmd')
setKind(terms.scriptKeyword, 'python py3 python3 pythonx pyx perl lua ruby tcl mzscheme loadkeymap')
setKind(
  terms.eolKeyword,
  'normal global vglobal syntax substitute smagic snomagic argdo bufdo cdo cfdo ldo lfdo tabdo windo folddoopen folddoclosed ' +
    'make lmake grep grepadd lgrep helpgrep lhelpgrep terminal debug filter luado pydo py3do ' +
    'perldo rubydo tcldo',
)
setKind(
  terms.barKeyword,
  'match sort vimgrep vimgrepadd lvimgrep lvimgrepadd catch ' +
    'put registers display mark k delmarks redir',
)
setKind(
  terms.Modifier,
  'silent unsilent noautocmd keepjumps keepmarks keepalt keeppatterns lockmarks noswapfile ' +
    'vertical horizontal aboveleft belowright botright topleft leftabove rightbelow tab confirm ' +
    'browse hide sandbox verbose legacy vim9cmd export public static abstract',
)

const expressionCommands = new Set([
  terms.letKeyword,
  terms.varKeyword,
  terms.ifKeyword,
  terms.elseifKeyword,
  terms.whileKeyword,
  terms.forKeyword,
  terms.returnKeyword,
  terms.callKeyword,
  terms.echoKeyword,
  terms.unletKeyword,
])

const events = new Set(autocmdEvents.toLowerCase().split(' '))

const functionModifiers = new Set(['abort', 'range', 'dict', 'closure'])

function isAssignment(input: InputStream, offset: number): boolean {
  const char = at(input, offset)
  const next = at(input, offset + 1)
  if (char === EQUALS) return next !== EQUALS && next !== TILDE && next !== GREATER_THAN
  if (
    char === PLUS ||
    char === MINUS ||
    char === ASTERISK ||
    char === SLASH ||
    char === PERCENT ||
    char === DOT
  ) {
    if (next === EQUALS) return true
    return char === DOT && next === DOT && at(input, offset + 2) === EQUALS
  }
  return false
}

function isRangeStart(char: number): boolean {
  return (
    isDigit(char) ||
    char === DOT ||
    char === DOLLAR ||
    char === PERCENT ||
    char === SINGLE_QUOTE ||
    char === SLASH ||
    char === QUESTION ||
    char === PLUS ||
    char === MINUS ||
    char === COMMA ||
    char === SEMICOLON ||
    char === BACKSLASH
  )
}

function readPattern(input: InputStream, offset: number, delimiter: number): number {
  offset++
  while (!isEnd(at(input, offset))) {
    const char = at(input, offset)
    if (char === BACKSLASH && !isEnd(at(input, offset + 1))) offset += 2
    else if (char === delimiter) return offset + 1
    else offset++
  }
  return offset
}

function readRange(input: InputStream, offset: number): number {
  while (true) {
    const char = at(input, offset)
    if (isDigit(char)) offset = readWhile(input, offset, isDigit)
    else if (char === DOT || char === DOLLAR || char === PERCENT || char === ASTERISK) offset++
    else if (char === SINGLE_QUOTE && !isEnd(at(input, offset + 1))) offset += 2
    else if (char === SLASH || char === QUESTION) offset = readPattern(input, offset, char)
    else if (char === BACKSLASH) {
      const next = at(input, offset + 1)
      if (next !== SLASH && next !== QUESTION && next !== AMPERSAND) return offset
      offset += 2
    } else if (char === PLUS || char === MINUS) {
      offset = readWhile(input, offset + 1, isDigit)
    } else if (char === COMMA || char === SEMICOLON) {
      offset = skipSpaces(input, offset + 1)
    } else return offset
  }
}

function readComment(input: InputStream): void {
  input.acceptToken(terms.Comment, lineEnd(input, 0))
}

function looksLikeExpressionAt(input: InputStream, offset: number): boolean {
  offset = skipSpaces(input, offset)
  if (!isAssignment(input, offset)) return false
  const operator = readWhile(input, offset + 1, (c) => c === EQUALS || c === DOT || c === LESS_THAN)
  if (at(input, operator - 1) === LESS_THAN) return true
  if (!isSpace(at(input, operator))) return false
  const value = skipSpaces(input, operator)
  return isIdentChar(at(input, value)) || at(input, value) === MINUS || startsOperand(input, value)
}

function continuesOnNextLine(input: InputStream, offset: number): boolean {
  offset = skipSpaces(input, offset)
  while (true) {
    if (!isLineBreak(at(input, offset))) return false
    offset = skipSpaces(input, offset + lineBreakLength(input, offset))
    if (at(input, offset) !== HASH && !isLineBreak(at(input, offset))) break
    offset = lineEnd(input, offset)
  }
  return at(input, offset) === MINUS && at(input, offset + 1) === GREATER_THAN
}

function commandToken(input: InputStream, stack: Stack): boolean {
  const char = at(input, 0)
  const next = at(input, 1)
  if (char === DOUBLE_QUOTE || char === HASH) {
    readComment(input)
    return true
  }
  if (char === COLON) {
    const end = readWhile(input, 0, (c) => c === COLON || isSpace(c))
    const rangeEnd = readRange(input, end)
    if (rangeEnd > end) input.acceptToken(terms.Range, rangeEnd)
    else
      input.acceptToken(
        terms.colons,
        readWhile(input, 0, (c) => c === COLON),
      )
    return true
  }
  if (char === BRACE_CLOSE) {
    input.acceptToken(stack.canShift(terms.blockClose) ? terms.blockClose : terms.eolKeyword, 1)
    return true
  }
  if (char === BRACE_OPEN) {
    input.acceptToken(terms.eolKeyword, 1)
    return true
  }
  if (char === DOLLAR && isIdentStart(next)) {
    const end = readWhile(input, 1, isIdentChar)
    if (looksLikeExpressionAt(input, end)) return false
  }
  if ((char === PLUS || char === MINUS) && next === char && isIdentStart(at(input, 2))) return false
  if (isRangeStart(char) && stack.canShift(terms.Range)) {
    const end = readRange(input, 0)
    if (end > 0) {
      input.acceptToken(terms.Range, end)
      return true
    }
  }
  if (char === AMPERSAND) {
    if (isLetter(next)) {
      const end = readWhile(input, 1, (c) => isIdentChar(c) || c === COLON)
      if (looksLikeExpressionAt(input, end)) return false
    }
    input.acceptToken(terms.barKeyword, next === AMPERSAND ? 2 : 1)
    return true
  }
  if (char === AT) {
    if (!isEnd(next) && looksLikeExpressionAt(input, 2)) return false
    input.acceptToken(terms.eolKeyword, 1)
    return true
  }
  if (char === EXCLAMATION) {
    input.acceptToken(terms.eolKeyword, 1)
    return true
  }
  if (char === LESS_THAN || char === GREATER_THAN || char === EQUALS || char === TILDE) {
    input.acceptToken(
      terms.barKeyword,
      readWhile(input, 0, (c) => c === char),
    )
    return true
  }
  if (!isLetter(char)) {
    if (char === BRACKET_OPEN || char === PAREN_OPEN || char === SINGLE_QUOTE) return false
    input.acceptToken(terms.eolKeyword, 1)
    return true
  }
  if (next === COLON && 'gswtblav'.includes(String.fromCharCode(char))) {
    const after = at(input, 2)
    if (isIdentStart(after) || after === BRACE_OPEN) return false
  }
  const wordEnd = readWhile(input, 0, (c) => isLetter(c) || isDigit(c))
  const identEnd = readWhile(input, 0, (c) => isIdentChar(c) || c === HASH)
  let word = readText(input, 0, wordEnd)
  let full = lookupCommand(word)
  let end = wordEnd
  if (full === undefined) {
    const letters = readWhile(input, 0, isLetter)
    if (letters < wordEnd) {
      word = readText(input, 0, letters)
      full = lookupCommand(word)
      if (full !== undefined) end = letters
    }
  }
  const kind = full === undefined ? undefined : commandKinds.get(full)
  const isExpressionCommand = kind !== undefined && expressionCommands.has(kind)
  if (!isExpressionCommand) {
    if (identEnd > wordEnd && end === wordEnd) return false
    const after = at(input, wordEnd)
    if (after === PAREN_OPEN || after === BRACKET_OPEN) return false
    if (after === DOT && isIdentStart(at(input, wordEnd + 1))) return false
    if (after === MINUS && at(input, wordEnd + 1) === GREATER_THAN) return false
    if (!isUpper(char) && continuesOnNextLine(input, wordEnd)) return false
    if (!isUpper(char) && looksLikeExpressionAt(input, wordEnd)) return false
  }
  if (at(input, end) === EXCLAMATION && at(input, end + 1) !== EQUALS) end++
  let term: number
  if (isUpper(char)) term = terms.eolKeyword
  else if (full === undefined) term = terms.commentKeyword
  else term = kind ?? terms.commentKeyword
  input.acceptToken(term, end)
  return true
}

function readKeyNotation(input: InputStream, offset: number): number {
  let index = offset + 1
  while (true) {
    index = readWhile(input, index, isIdentChar)
    const char = at(input, index)
    if (char === GREATER_THAN) return index > offset + 1 ? index + 1 : 0
    if (char !== MINUS) return 0
    index++
    const key = at(input, index)
    if (isEnd(key) || isSpace(key)) return 0
    if (!isIdentChar(key)) index++
    if (index - offset > 40) return 0
  }
}

function isCommentStart(input: InputStream, offset: number): boolean {
  if (offset > 0 ? !isSpace(at(input, offset - 1)) : !isSpace(at(input, -1))) return false
  const char = at(input, offset)
  if (char === DOUBLE_QUOTE) return true
  if (char !== HASH) return false
  const next = at(input, offset + 1)
  return isEnd(next) || isSpace(next)
}

function rawText(input: InputStream, term: number): boolean {
  let offset = 0
  const bar = term === terms.rhsText && lineHasBarAttribute(input)
  while (true) {
    const char = at(input, offset)
    if (isEnd(char)) break
    if (term === terms.keyText) {
      if (char === LESS_THAN && readKeyNotation(input, offset) > 0) break
    } else if (term !== terms.rhsText && char === SINGLE_QUOTE && isSpace(at(input, offset - 1))) {
      const end = readSingleQuoted(input, offset, false)
      if (at(input, end - 1) === SINGLE_QUOTE && end > offset + 1) {
        if (offset > 0) break
        input.acceptToken(terms.String, end)
        return true
      }
    }
    if (term === terms.rhsText) {
      if (char === LESS_THAN && readKeyNotation(input, offset) > 0) break
      if (char === BAR && bar && at(input, offset - 1) !== BACKSLASH) break
      if (char === BRACE_OPEN && offset === 0 && isRestBlank(input, offset + 1)) {
        break
      }
    }
    if (term === terms.keyText && char === BAR) {
      const previous = at(input, offset - 1)
      if (previous !== BACKSLASH && previous !== CONTROL_V) break
    }
    if (term === terms.barText || term === terms.commentText) {
      if (char === BAR && at(input, offset - 1) !== BACKSLASH) break
      if (term === terms.commentText && isCommentStart(input, offset)) break
    }
    if (char === BACKSLASH && !isEnd(at(input, offset + 1))) offset += 2
    else offset++
  }
  while (offset > 0 && isSpace(at(input, offset - 1))) offset--
  if (offset === 0) return false
  input.acceptToken(term, offset)
  return true
}

function lineHasBarAttribute(input: InputStream): boolean {
  let start = -1
  while (!isEnd(at(input, start))) start--
  return / -bar\b/.test(readText(input, start + 1, 0))
}

function setToken(input: InputStream, stack: Stack): boolean {
  const char = at(input, 0)
  const next = at(input, 1)
  if (stack.canShift(terms.SetOperator) && !isSpace(at(input, -1))) {
    if (char === EQUALS || char === COLON) {
      input.acceptToken(terms.SetOperator, 1)
      return true
    }
    if ((char === PLUS || char === MINUS || char === CARET) && next === EQUALS) {
      input.acceptToken(terms.SetOperator, 2)
      return true
    }
  }
  if (stack.canShift(terms.OptionValue) && !isSpace(at(input, -1))) {
    let offset = 0
    while (true) {
      const current = at(input, offset)
      if (isEnd(current) || isSpace(current) || current === BAR) break
      if (current === BACKSLASH && !isEnd(at(input, offset + 1))) offset += 2
      else offset++
    }
    if (offset > 0) {
      input.acceptToken(terms.OptionValue, offset)
      return true
    }
  }
  if (!stack.canShift(terms.OptionName)) return false
  if (char === DOUBLE_QUOTE || char === BAR || isCommentStart(input, 0)) return false
  let offset = readWhile(input, 0, isIdentChar)
  while (true) {
    const current = at(input, offset)
    if (current === EXCLAMATION || current === QUESTION || current === LESS_THAN) offset++
    else if (current === AMPERSAND) offset = readWhile(input, offset + 1, isLetter)
    else break
  }
  if (offset === 0) {
    offset = readWhile(
      input,
      0,
      (c) => !isEnd(c) && !isSpace(c) && c !== BAR && c !== EQUALS && c !== COLON,
    )
  }
  if (offset === 0) return false
  input.acceptToken(terms.OptionName, offset)
  return true
}

function readWord(input: InputStream): number {
  let offset = 0
  while (true) {
    const char = at(input, offset)
    if (isEnd(char) || isSpace(char)) return offset
    if (char === BACKSLASH && !isEnd(at(input, offset + 1))) offset += 2
    else offset++
  }
}

function isEventList(text: string): boolean {
  return text.split(',').every((name) => name === '*' || events.has(name.toLowerCase()))
}

function autocmdToken(input: InputStream, stack: Stack): boolean {
  const char = at(input, 0)
  if (char === BAR || char === DOUBLE_QUOTE) return false
  const canEvent = stack.canShift(terms.EventList)
  const canGroup = stack.canShift(terms.AutocmdGroup)
  if (canEvent || canGroup) {
    const end = readWord(input)
    if (end === 0) return false
    const text = readText(input, 0, end)
    if (canEvent && (!canGroup || isEventList(text))) input.acceptToken(terms.EventList, end)
    else input.acceptToken(terms.AutocmdGroup, end)
    return true
  }
  if (stack.canShift(terms.AutocmdPattern)) {
    const end = readWord(input)
    if (end === 0) return false
    input.acceptToken(terms.AutocmdPattern, end)
    return true
  }
  if (stack.canShift(terms.AutocmdFlag)) {
    const end = readWord(input)
    const text = readText(input, 0, end)
    if (text === '++once' || text === '++nested' || text === 'nested') {
      input.acceptToken(terms.AutocmdFlag, end)
      return true
    }
  }
  return false
}

function commandDefinitionToken(input: InputStream, stack: Stack): boolean {
  const char = at(input, 0)
  if (char === MINUS && stack.canShift(terms.CommandAttribute)) {
    input.acceptToken(terms.CommandAttribute, readWord(input))
    return true
  }
  if (isLetter(char) && stack.canShift(terms.CommandName)) {
    input.acceptToken(terms.CommandName, readWhile(input, 0, isIdentChar))
    return true
  }
  return false
}

function readHeredocBody(input: InputStream): boolean {
  let start = -1
  while (!isEnd(at(input, start))) start--
  const header = readText(input, start + 1, 0)
  if (!header.includes('<<')) {
    if (!/^[\s:]*loadk/.test(header)) return false
    input.acceptToken(
      terms.HeredocBody,
      lineEnd(
        input,
        readWhile(input, 0, (c) => c >= 0),
      ),
    )
    return true
  }
  const words = header
    .slice(header.indexOf('<<') + 2)
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0)
  while (words.length > 0 && (words[0] === 'trim' || words[0] === 'eval')) words.shift()
  const marker = words[0] ?? '.'
  let offset = lineBreakLength(input, 0)
  while (true) {
    const end = lineEnd(input, offset)
    if (readText(input, offset, end).trim() === marker || at(input, end) < 0) {
      input.acceptToken(terms.HeredocBody, end)
      return true
    }
    offset = end + lineBreakLength(input, end)
  }
}

function isContinuationComment(input: InputStream, offset: number): boolean {
  return (
    at(input, offset) === DOUBLE_QUOTE &&
    at(input, offset + 1) === BACKSLASH &&
    at(input, offset + 2) === SPACE
  )
}

function continuesAfterComments(input: InputStream, offset = 0): boolean {
  while (isContinuationComment(input, offset)) {
    offset = lineEnd(input, offset)
    offset = skipSpaces(input, offset + lineBreakLength(input, offset))
  }
  return at(input, offset) === BACKSLASH
}

function continuesExpression(input: InputStream, stack: Stack, offset: number): boolean {
  const char = at(input, offset)
  const next = at(input, offset + 1)
  if (char === MINUS && next === GREATER_THAN) return stack.canShift(terms.arrow)
  if (char === DOT) return stack.canShift(terms.ConcatOp) || stack.canShift(terms.memberDot)
  if (char === QUESTION) return stack.canShift(terms.question) || stack.canShift(terms.nullishOp)
  if (char === COLON) return isSpace(next) && stack.canShift(terms.colon)
  if (char === AMPERSAND && next === AMPERSAND) return stack.canShift(terms.andOp)
  if (char === BAR && next === BAR) return stack.canShift(terms.orOp)
  if (char === PLUS && isSpace(next)) return stack.canShift(terms.plusOp)
  if (char === ASTERISK && isSpace(next)) return stack.canShift(terms.MultOp)
  return false
}

const statementWords = new Set([
  'let',
  'call',
  'if',
  'elseif',
  'else',
  'endif',
  'echo',
  'return',
  'for',
  'endfor',
  'while',
  'endwhile',
  'function',
  'endfunction',
  'def',
  'enddef',
  'var',
  'const',
  'set',
  'try',
  'endtry',
])

function startsStatement(input: InputStream, offset: number): boolean {
  const end = readWhile(input, offset, isLetter)
  const next = at(input, end)
  return (isEnd(next) || isSpace(next)) && statementWords.has(readText(input, offset, end))
}

function newlineToken(input: InputStream, stack: Stack): void {
  if (stack.canShift(terms.HeredocBody) && readHeredocBody(input)) return
  const length = lineBreakLength(input, 0)
  let offset = skipSpaces(input, length)
  if (at(input, offset) === HASH && !stack.canShift(terms.barKeyword)) {
    let probe = offset
    while (at(input, probe) === HASH) {
      probe = lineEnd(input, probe)
      probe = skipSpaces(input, probe + lineBreakLength(input, probe))
    }
    if (continuesExpression(input, stack, probe)) {
      input.acceptToken(terms.Continuation, probe)
      return
    }
  }
  if (at(input, offset) === BACKSLASH) {
    input.acceptToken(terms.Continuation, offset + 1)
    return
  }
  if (isContinuationComment(input, offset) && continuesAfterComments(input, offset)) {
    input.acceptToken(terms.Continuation, length)
    return
  }
  const context = stack.context as Depth
  if (!stack.canShift(terms.newline)) {
    const operand = stack.canShift(terms.Number) && !stack.canShift(terms.barKeyword)
    const open = (context.depth > 0 || operand) && !startsStatement(input, offset)
    if (open || continuesExpression(input, stack, offset)) {
      input.acceptToken(terms.Continuation, length)
      return
    }
  } else if (continuesExpression(input, stack, offset) && !stack.canShift(terms.barKeyword)) {
    input.acceptToken(terms.Continuation, length)
    return
  }
  offset = length
  input.acceptToken(terms.newline, offset)
}

function readNumber(input: InputStream): number {
  const second = at(input, 1) | 32
  if (at(input, 0) === DIGIT_ZERO) {
    if (second === LOWERCASE_X && isHexDigit(at(input, 2))) return readWhile(input, 2, isHexDigit)
    if (second === LOWERCASE_B && isDigit(at(input, 2))) return readWhile(input, 2, isDigit)
    if (second === LOWERCASE_O && isDigit(at(input, 2))) return readWhile(input, 2, isDigit)
    if (second === LOWERCASE_Z) return readWhile(input, 2, (c) => isHexDigit(c) || c === DOT)
  }
  let offset = 0
  while (true) {
    offset = readWhile(input, offset, isDigit)
    if (at(input, offset) === SINGLE_QUOTE && isDigit(at(input, offset + 1))) offset++
    else break
  }
  if (at(input, offset) === DOT && isDigit(at(input, offset + 1))) {
    offset = readWhile(input, offset + 1, isDigit)
    if ((at(input, offset) | 32) === LOWERCASE_E) {
      let exponent = offset + 1
      const sign = at(input, exponent)
      if (sign === PLUS || sign === MINUS) exponent++
      if (isDigit(at(input, exponent))) offset = readWhile(input, exponent, isDigit)
    }
  }
  return offset
}

function continuedLine(input: InputStream, offset: number): number {
  if (!isLineBreak(at(input, offset))) return -1
  const next = skipSpaces(input, offset + lineBreakLength(input, offset))
  return at(input, next) === BACKSLASH ? next + 1 : -1
}

function isStringEnd(input: InputStream, offset: number): boolean {
  const char = at(input, offset)
  if (char === CARRIAGE_RETURN) return at(input, offset + 1) === NEWLINE
  return char < 0 || char === NEWLINE
}

function readInterpolation(input: InputStream, offset: number): number {
  let depth = 0
  while (true) {
    const char = at(input, offset)
    if (isStringEnd(input, offset)) {
      const next = continuedLine(input, offset)
      if (next < 0) return offset
      offset = next
    } else if (char === DOUBLE_QUOTE) offset = readDoubleQuoted(input, offset, false)
    else if (char === SINGLE_QUOTE) offset = readSingleQuoted(input, offset, false)
    else {
      if (char === BRACE_OPEN) depth++
      else if (char === BRACE_CLOSE && --depth === 0) return offset + 1
      offset++
    }
  }
}

function readDoubleQuoted(input: InputStream, offset: number, interpolated: boolean): number {
  offset++
  while (true) {
    const char = at(input, offset)
    if (isStringEnd(input, offset)) {
      const next = continuedLine(input, offset)
      if (next < 0) return offset
      offset = next
    } else if (char === DOUBLE_QUOTE) return offset + 1
    else if (char === BACKSLASH && !isEnd(at(input, offset + 1))) offset += 2
    else if (interpolated && char === BRACE_OPEN && at(input, offset + 1) !== BRACE_OPEN) {
      offset = readInterpolation(input, offset)
    } else if (interpolated && char === BRACE_OPEN) offset += 2
    else offset++
  }
}

function readSingleQuoted(input: InputStream, offset: number, interpolated: boolean): number {
  offset++
  while (true) {
    const char = at(input, offset)
    if (isStringEnd(input, offset)) {
      const next = continuedLine(input, offset)
      if (next < 0) return offset
      offset = next
    } else if (char === SINGLE_QUOTE) {
      if (at(input, offset + 1) === SINGLE_QUOTE) offset += 2
      else {
        const next = continuedLine(input, offset + 1)
        if (next < 0 || at(input, next) !== SINGLE_QUOTE) return offset + 1
        offset = next + 1
      }
    } else if (interpolated && char === BRACE_OPEN && at(input, offset + 1) !== BRACE_OPEN) {
      offset = readInterpolation(input, offset)
    } else if (interpolated && char === BRACE_OPEN) offset += 2
    else offset++
  }
}

function isRestBlank(input: InputStream, offset: number): boolean {
  offset = skipSpaces(input, offset)
  const char = at(input, offset)
  return isEnd(char) || char === DOUBLE_QUOTE || char === HASH
}

function skipBlank(input: InputStream, offset: number): number {
  while (true) {
    offset = skipSpaces(input, offset)
    const next = continuedLine(input, offset)
    if (next < 0) return offset
    offset = next
  }
}

function isLegacyLambda(input: InputStream): boolean {
  let offset = skipBlank(input, 1)
  if (isIdentStart(at(input, offset)) || at(input, offset) === DOT) {
    while (true) {
      offset = readWhile(input, offset, (c) => isIdentChar(c) || c === DOT)
      offset = skipBlank(input, offset)
      if (at(input, offset) !== COMMA) break
      offset = skipBlank(input, offset + 1)
    }
  }
  return at(input, offset) === MINUS && at(input, offset + 1) === GREATER_THAN
}

function isArrowLambda(input: InputStream): boolean {
  let depth = 0
  let offset = 0
  while (true) {
    const char = at(input, offset)
    if (isEnd(char)) return false
    if (char === DOUBLE_QUOTE) offset = readDoubleQuoted(input, offset, false)
    else if (char === SINGLE_QUOTE) offset = readSingleQuoted(input, offset, false)
    else {
      if (char === PAREN_OPEN || char === BRACKET_OPEN || char === BRACE_OPEN) depth++
      else if (char === PAREN_CLOSE || char === BRACKET_CLOSE || char === BRACE_CLOSE) depth--
      offset++
      if (depth === 0) break
    }
  }
  offset = skipSpaces(input, offset)
  if (at(input, offset) === COLON) {
    offset = readWhile(input, offset + 1, (c) => {
      return (
        isIdentChar(c) ||
        isSpace(c) ||
        c === LESS_THAN ||
        c === GREATER_THAN ||
        c === COMMA ||
        c === DOT ||
        c === COLON ||
        c === QUESTION ||
        c === PAREN_OPEN ||
        c === PAREN_CLOSE
      )
    })
  }
  return at(input, offset) === EQUALS && at(input, offset + 1) === GREATER_THAN
}

function isScopeAt(input: InputStream): number {
  const char = at(input, 0)
  if (char === LESS_THAN) {
    const end = readWhile(input, 1, isLetter)
    const name = readText(input, 1, end).toUpperCase()
    if ((name === 'SID' || name === 'SNR') && at(input, end) === GREATER_THAN) {
      let offset = end + 1
      if (name === 'SNR') {
        offset = readWhile(input, offset, isDigit)
        if (at(input, offset) === UNDERSCORE) offset++
      }
      return offset
    }
    return 0
  }
  if (at(input, 1) !== COLON || !'gswtblav'.includes(String.fromCharCode(char))) return 0
  if (isIdentChar(at(input, -1))) return 0
  const after = at(input, 2)
  if (after === COLON || after === EQUALS) return 0
  if (isSpace(after)) {
    const next = at(input, skipSpaces(input, 2))
    if (!isEnd(next) && next !== COLON && next !== BAR && next !== PAREN_CLOSE && next !== COMMA) {
      return 0
    }
  }
  return 2
}

function startsOperand(input: InputStream, offset = 0): boolean {
  const char = at(input, offset)
  const next = at(input, offset + 1)
  if (isIdentStart(char)) {
    const end = readWhile(input, offset, isIdentChar)
    const word = readText(input, offset, end)
    return word !== 'is' && word !== 'isnot' && word !== 'isnot#' && word !== 'is#'
  }
  return (
    isDigit(char) ||
    char === DOUBLE_QUOTE ||
    char === SINGLE_QUOTE ||
    char === BRACKET_OPEN ||
    char === BRACE_OPEN ||
    char === PAREN_OPEN ||
    char === AT ||
    (char === DOLLAR && (isIdentStart(next) || next === DOUBLE_QUOTE || next === SINGLE_QUOTE)) ||
    (char === AMPERSAND && isLetter(next)) ||
    (char === HASH && next === BRACE_OPEN)
  )
}

type Operator = [text: string, term: number]

function operatorsFor(char: number): Operator[] {
  switch (char) {
    case EQUALS: {
      return [
        ['=<<', terms.HeredocStart],
        ['==#', terms.CompareOp],
        ['==?', terms.CompareOp],
        ['=~#', terms.CompareOp],
        ['=~?', terms.CompareOp],
        ['==', terms.CompareOp],
        ['=~', terms.CompareOp],
        ['=>', terms.fatArrow],
        ['=', terms.AssignOp],
      ]
    }
    case EXCLAMATION: {
      return [
        ['!=#', terms.CompareOp],
        ['!=?', terms.CompareOp],
        ['!~#', terms.CompareOp],
        ['!~?', terms.CompareOp],
        ['!=', terms.CompareOp],
        ['!~', terms.CompareOp],
        ['!', terms.notOp],
      ]
    }
    case LESS_THAN: {
      return [
        ['<<', terms.HeredocStart],
        ['<<', terms.MultOp],
        ['<=#', terms.CompareOp],
        ['<=?', terms.CompareOp],
        ['<#', terms.CompareOp],
        ['<?', terms.CompareOp],
        ['<=', terms.CompareOp],
        ['<', terms.typeOpen],
        ['<', terms.CompareOp],
      ]
    }
    case GREATER_THAN: {
      return [
        ['>>', terms.MultOp],
        ['>=#', terms.CompareOp],
        ['>=?', terms.CompareOp],
        ['>#', terms.CompareOp],
        ['>?', terms.CompareOp],
        ['>=', terms.CompareOp],
        ['>', terms.typeClose],
        ['>', terms.CompareOp],
      ]
    }
    case PLUS: {
      return [
        ['+=', terms.AssignOp],
        ['++', terms.incrementOp],
        ['+', terms.plusOp],
      ]
    }
    case MINUS: {
      return [
        ['->', terms.arrow],
        ['-=', terms.AssignOp],
        ['--', terms.incrementOp],
        ['-', terms.minusOp],
      ]
    }
    case ASTERISK:
    case SLASH:
    case PERCENT: {
      const text = String.fromCharCode(char)
      return [
        [text + '=', terms.AssignOp],
        [text, terms.MultOp],
      ]
    }
    case DOT: {
      return [
        ['...', terms.ellipsis],
        ['..=', terms.AssignOp],
        ['.=', terms.AssignOp],
        ['..', terms.ConcatOp],
        ['.', terms.ConcatOp],
      ]
    }
    case QUESTION: {
      return [
        ['??', terms.nullishOp],
        ['?', terms.question],
      ]
    }
    case AMPERSAND: {
      return [['&&', terms.andOp]]
    }
    case BAR: {
      return [
        ['||', terms.orOp],
        ['|', terms.bar],
      ]
    }
    case COLON: {
      return [[':', terms.colon]]
    }
    case COMMA: {
      return [[',', terms.comma]]
    }
    case SEMICOLON: {
      return [[';', terms.semicolon]]
    }
    case PAREN_CLOSE: {
      return [[')', terms.parenClose]]
    }
    case BRACKET_CLOSE: {
      return [[']', terms.bracketClose]]
    }
    case BRACE_CLOSE: {
      return [['}', terms.braceClose]]
    }
    default: {
      return []
    }
  }
}

function operatorToken(input: InputStream, stack: Stack): boolean {
  for (const [text, term] of operatorsFor(at(input, 0))) {
    if (startsWith(input, 0, text) && stack.canShift(term)) {
      let end = text.length
      if (term === terms.HeredocStart) end = lineEnd(input, 0)
      input.acceptToken(term, end)
      return true
    }
  }
  return false
}

function readCurly(input: InputStream, offset: number): number {
  let depth = 0
  while (true) {
    const char = at(input, offset)
    if (isEnd(char)) return -1
    if (char === BRACE_OPEN) depth++
    else if (char === BRACE_CLOSE && --depth === 0) return offset + 1
    offset++
  }
}

function readName(input: InputStream, offset: number): number {
  while (true) {
    const char = at(input, offset)
    if (isIdentChar(char)) offset++
    else if (
      char === HASH &&
      (isIdentChar(at(input, offset + 1)) ||
        at(input, offset + 1) === PAREN_OPEN ||
        at(input, offset + 1) === BRACE_OPEN)
    ) {
      offset++
    } else if (char === BRACE_OPEN) {
      const end = readCurly(input, offset)
      if (end < 0) return offset
      offset = end
      if (at(input, offset) === COLON && !isSpace(at(input, offset + 1))) offset++
    } else return offset
  }
}

function readFunctionName(input: InputStream): number {
  let offset = 0
  while (true) {
    offset = readName(input, offset)
    const char = at(input, offset)
    if (char === DOT || char === HASH) offset++
    else if (char === BRACKET_OPEN) {
      while (!isEnd(at(input, offset)) && at(input, offset) !== BRACKET_CLOSE) offset++
      if (at(input, offset) === BRACKET_CLOSE) offset++
    } else return offset
  }
}

function wordToken(input: InputStream, stack: Stack): boolean {
  const char = at(input, 0)
  const afterScope = at(input, -1) === COLON || at(input, -1) === GREATER_THAN
  const nameStart = isIdentChar(char) || char === BRACE_OPEN
  if (afterScope && nameStart && stack.canShift(terms.identifier) && !stack.canShift(terms.Scope)) {
    input.acceptToken(terms.identifier, readName(input, 0))
    return true
  }
  if (!isIdentStart(char)) return false
  const end = readWhile(input, 0, isIdentChar)
  const word = readText(input, 0, end)
  if (stack.canShift(terms.CompareOp) && (word === 'is' || word === 'isnot')) {
    const suffix = at(input, end)
    input.acceptToken(terms.CompareOp, suffix === HASH || suffix === QUESTION ? end + 1 : end)
    return true
  }
  if (word === 'in' && stack.canShift(terms.inKeyword)) {
    input.acceptToken(terms.inKeyword, end)
    return true
  }
  if (functionModifiers.has(word) && stack.canShift(terms.FunctionModifier)) {
    input.acceptToken(terms.FunctionModifier, end)
    return true
  }
  if (stack.canShift(terms.Property)) {
    input.acceptToken(terms.Property, end)
    return true
  }
  if (stack.canShift(terms.TypeName)) {
    input.acceptToken(
      terms.TypeName,
      readWhile(input, 0, (c) => isIdentChar(c) || c === DOT),
    )
    return true
  }
  if (stack.canShift(terms.Scope)) {
    const scope = isScopeAt(input)
    if (scope > 0) {
      input.acceptToken(terms.Scope, scope)
      return true
    }
  }
  if (stack.canShift(terms.functionName)) {
    input.acceptToken(terms.functionName, readFunctionName(input))
    return true
  }
  if ((word === 'true' || word === 'false') && stack.canShift(terms.Boolean)) {
    input.acceptToken(terms.Boolean, end)
    return true
  }
  if ((word === 'null' || word.startsWith('null_')) && stack.canShift(terms.Null)) {
    input.acceptToken(terms.Null, end)
    return true
  }
  if (stack.canShift(terms.identifier)) {
    input.acceptToken(terms.identifier, readName(input, 0))
    return true
  }
  return false
}

function isCurlyName(input: InputStream, end: number): boolean {
  if (isIdentChar(at(input, end))) return true
  if (at(input, end) === COLON && !isSpace(at(input, end + 1))) return true
  const inner = readText(input, 1, end - 1)
  return /^[\w:]/.test(inner) && !/[,'"]|: |->/.test(inner) && !/^\w+:$/.test(inner)
}

function bracketToken(input: InputStream, stack: Stack): boolean {
  const char = at(input, 0)
  const spaced = isSpace(at(input, -1))
  if (char === PAREN_OPEN) {
    if (stack.canShift(terms.arrowParen) && isArrowLambda(input)) {
      input.acceptToken(terms.arrowParen, 1)
    } else if (spaced && stack.canShift(terms.parenOpen)) {
      input.acceptToken(terms.parenOpen, 1)
    } else if (stack.canShift(terms.callParen)) {
      input.acceptToken(terms.callParen, 1)
    } else if (stack.canShift(terms.parenOpen)) {
      input.acceptToken(terms.parenOpen, 1)
    } else return false
    return true
  }
  if (char === BRACKET_OPEN) {
    if (!spaced && stack.canShift(terms.indexOpen)) input.acceptToken(terms.indexOpen, 1)
    else if (stack.canShift(terms.listOpen)) input.acceptToken(terms.listOpen, 1)
    else if (stack.canShift(terms.indexOpen)) input.acceptToken(terms.indexOpen, 1)
    else return false
    return true
  }
  if (char === BRACE_OPEN) {
    const curly = readCurly(input, 0)
    if (curly > 0 && isCurlyName(input, curly) && stack.canShift(terms.identifier)) {
      input.acceptToken(terms.identifier, readName(input, 0))
      return true
    }
    if (stack.canShift(terms.blockOpen) && isRestBlank(input, 1)) {
      input.acceptToken(terms.blockOpen, 1)
    } else if (stack.canShift(terms.lambdaOpen) && isLegacyLambda(input)) {
      input.acceptToken(terms.lambdaOpen, 1)
    } else if (stack.canShift(terms.dictOpen)) {
      input.acceptToken(terms.dictOpen, 1)
    } else return false
    return true
  }
  return false
}

function operandToken(input: InputStream, stack: Stack): boolean {
  const char = at(input, 0)
  const next = at(input, 1)
  if (isDigit(char) && stack.canShift(terms.Number)) {
    input.acceptToken(terms.Number, readNumber(input))
    return true
  }
  if (char === SINGLE_QUOTE && stack.canShift(terms.String)) {
    input.acceptToken(terms.String, readSingleQuoted(input, 0, false))
    return true
  }
  if (char === DOLLAR) {
    if (next === DOUBLE_QUOTE && stack.canShift(terms.String)) {
      input.acceptToken(terms.String, readDoubleQuoted(input, 1, true))
      return true
    }
    if (next === SINGLE_QUOTE && stack.canShift(terms.String)) {
      input.acceptToken(terms.String, readSingleQuoted(input, 1, true))
      return true
    }
    if (isIdentStart(next) && stack.canShift(terms.EnvironmentVariable)) {
      input.acceptToken(terms.EnvironmentVariable, readWhile(input, 1, isIdentChar))
      return true
    }
  }
  if (char === AMPERSAND && next !== AMPERSAND && stack.canShift(terms.Option)) {
    let offset = 1
    if ((next === LOWERCASE_L || next === LOWERCASE_G) && at(input, 2) === COLON) {
      offset = 3
    }
    if (isLetter(at(input, offset))) {
      input.acceptToken(terms.Option, readWhile(input, offset, isIdentChar))
      return true
    }
  }
  if (char === AT && !isEnd(next) && stack.canShift(terms.Register)) {
    input.acceptToken(terms.Register, 2)
    return true
  }
  if (char === LESS_THAN && stack.canShift(terms.Scope)) {
    const scope = isScopeAt(input)
    if (scope > 0) {
      input.acceptToken(terms.Scope, scope)
      return true
    }
  }
  if (char === LESS_THAN && stack.canShift(terms.KeyNotation) && isScopeAt(input) === 0) {
    const end = readKeyNotation(input, 0)
    if (end > 0) {
      input.acceptToken(terms.KeyNotation, end)
      return true
    }
  }
  if (char === HASH && next === BRACE_OPEN && stack.canShift(terms.literalDictOpen)) {
    input.acceptToken(terms.literalDictOpen, 2)
    return true
  }
  return false
}

function isMemberName(input: InputStream): boolean {
  if (at(input, 2) === COLON && 'gswtblav'.includes(String.fromCharCode(at(input, 1)))) return false
  const end = readWhile(input, 1, isIdentChar)
  return at(input, end) !== HASH
}

function isLineStart(input: InputStream): boolean {
  let offset = -1
  while (isSpace(at(input, offset))) offset--
  return isEnd(at(input, offset))
}

function expressionToken(input: InputStream, stack: Stack): void {
  const char = at(input, 0)
  const previous = at(input, -1)
  const joined = previous === SINGLE_QUOTE || previous === DOUBLE_QUOTE
  if ((isSpace(previous) || joined) && stack.canShift(terms.juxt) && startsOperand(input)) {
    input.acceptToken(terms.juxt, 0)
    return
  }
  if (char === DOUBLE_QUOTE) {
    if (stack.canShift(terms.String))
      input.acceptToken(terms.String, readDoubleQuoted(input, 0, false))
    else if (stack.canShift(terms.Comment)) readComment(input)
    return
  }
  if (char === HASH && !(at(input, 1) === BRACE_OPEN && stack.canShift(terms.literalDictOpen))) {
    if (stack.canShift(terms.Comment) && isSpace(at(input, -1))) readComment(input)
    else if (isSpace(at(input, -1)) && ((stack.context as Depth).depth > 0 || isLineStart(input))) {
      input.acceptToken(terms.ContinuationComment, lineEnd(input, 0))
    }
    return
  }
  if (char === DOT && !isSpace(at(input, -1)) && isIdentStart(at(input, 1))) {
    if (stack.canShift(terms.memberDot) && !isDigit(at(input, -1)) && isMemberName(input)) {
      input.acceptToken(terms.memberDot, 1)
      return
    }
  }
  if (wordToken(input, stack)) return
  if (operandToken(input, stack)) return
  if (bracketToken(input, stack)) return
  operatorToken(input, stack)
}

const rawTerms = [terms.keyText, terms.rhsText, terms.eolText, terms.barText, terms.commentText]

export const tokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = at(input, 0)
    if (isLineBreak(char)) {
      newlineToken(input, stack)
      return
    }
    if (char < 0 || isSpace(char)) return
    if (isContinuationComment(input, 0) && isLineStart(input) && continuesAfterComments(input)) {
      input.acceptToken(terms.ContinuationComment, lineEnd(input, 0))
      return
    }
    if (stack.canShift(terms.EventList) || stack.canShift(terms.AutocmdGroup)) {
      if (autocmdToken(input, stack)) return
    }
    if (stack.canShift(terms.AutocmdPattern) || stack.canShift(terms.AutocmdFlag)) {
      if (autocmdToken(input, stack)) return
    }
    if (char === BRACE_CLOSE && isLineStart(input) && stack.canShift(terms.blockClose)) {
      input.acceptToken(terms.blockClose, 1)
      return
    }
    if (stack.canShift(terms.barKeyword) && commandToken(input, stack)) return
    const scoped = char === LESS_THAN && stack.canShift(terms.Scope) && isScopeAt(input) > 0
    if (stack.canShift(terms.KeyNotation) && char === LESS_THAN && !scoped) {
      const end = readKeyNotation(input, 0)
      if (end > 0) {
        input.acceptToken(terms.KeyNotation, end)
        return
      }
    }
    if (commandDefinitionToken(input, stack)) return
    if (stack.canShift(terms.HeredocStart) && char === LESS_THAN && at(input, 1) === LESS_THAN) {
      input.acceptToken(terms.HeredocStart, lineEnd(input, 0))
      return
    }
    if (char === SLASH && stack.canShift(terms.Pattern)) {
      input.acceptToken(terms.Pattern, lineEnd(input, 0))
      return
    }
    for (const term of rawTerms) {
      if (stack.canShift(term)) {
        if (rawText(input, term)) return
        break
      }
    }
    if (setToken(input, stack)) return
    expressionToken(input, stack)
  },
  { contextual: true },
)

class Depth {
  readonly depth: number
  readonly parent: Depth | null
  readonly hash: number

  constructor(depth: number, parent: Depth | null) {
    this.depth = depth
    this.parent = parent
    this.hash = ((parent ? parent.hash * 31 : 7) + depth) % 1_000_000_007
  }
}

const startDepth = new Depth(0, null)

const openTerms = new Set([
  terms.parenOpen,
  terms.callParen,
  terms.arrowParen,
  terms.listOpen,
  terms.indexOpen,
  terms.dictOpen,
  terms.literalDictOpen,
  terms.lambdaOpen,
])

const closeTerms = new Set([terms.parenClose, terms.bracketClose, terms.braceClose])

export const trackDepth: ContextTracker<Depth> = new ContextTracker<Depth>({
  start: startDepth,
  shift: (context, term) => {
    if (openTerms.has(term)) return new Depth(context.depth + 1, context.parent)
    if (closeTerms.has(term)) return new Depth(Math.max(0, context.depth - 1), context.parent)
    if (term === terms.blockOpen) return new Depth(0, context)
    if (term === terms.blockClose) return context.parent ?? startDepth
    if (term === terms.newline && context.depth > 0) return new Depth(0, context.parent)
    return context
  },
  hash: (context) => context.hash * 0x10000,
})
