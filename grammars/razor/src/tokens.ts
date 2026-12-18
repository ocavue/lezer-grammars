import { ContextTracker, ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  APOSTROPHE,
  ASTERISK,
  AT,
  BACKSLASH,
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  COLON,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  GREATER,
  HASH,
  LEFT_BRACE,
  LEFT_BRACKET,
  LEFT_PAREN,
  LESS,
  LOWERCASE_A,
  LOWERCASE_Z,
  MINUS,
  NEWLINE,
  NINE,
  NON_ASCII,
  QUESTION,
  RIGHT_BRACE,
  RIGHT_BRACKET,
  RIGHT_PAREN,
  SEMICOLON,
  SLASH,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
  ZERO,
} from './unicode.ts'

const ROOT = 0
const AFTER_AT = 1
const GROUP = 2
const BLOCK = 3
const ELEMENT = 4
const TEXT_BLOCK = 5
const SCRIPT = 6
const TAG = 7
const ATTRIBUTE = 8
const DIRECTIVE_ATTRIBUTE = 9
const DIRECTIVE_VALUE = 10
const DIRECTIVE_CODE = 11
const LINE = 12
const SECTION = 13
const SECTION_BRACES = 14
const DIRECTIVE = 15
const ESCAPED = 16
const STATEMENT = 17
const EXPRESSION = 18

const NORMAL_TAG = 0
const VOID_TAG = 1
const SCRIPT_TAG = 2

const TYPE_DIRECTIVE = 1
const INJECT_DIRECTIVE = 2
const TYPE_PARAMETER_DIRECTIVE = 3
const ATTRIBUTE_DIRECTIVE = 4
const PAGE_DIRECTIVE = 5
const BOOLEAN_DIRECTIVE = 6
const EXPRESSION_DIRECTIVE = 7
const TEXT_DIRECTIVE = 8
const SECTION_DIRECTIVE = 9
const CODE_DIRECTIVE = 10

const HASH_LIMIT = 0x3fffff
const NODE_ID_LIMIT = 0x10000
const MAX_HOLE_NESTING = 16
const MAX_GROUP_NESTING = 32
const GROUP_SCAN_LIMIT = 20_000
const UNCLOSED_SCAN_LIMIT = 2000
const MAX_FRAME_NESTING = 256
const GROUP_UNCLOSED = -1
const GROUP_TOO_LONG = -2
const UNCLOSED = 'unclosed'

const LITERAL = 0
const COMMENT = 1
const ESCAPE = 2
const TRANSITION = 3

class Frame {
  readonly kind: number
  readonly parent: Frame | null
  readonly from: number
  readonly extra: number
  readonly depth: number
  readonly name: string
  readonly recovered: boolean
  readonly hash: number
  readonly level: number

  constructor(
    kind: number,
    parent: Frame | null,
    from: number,
    extra: number,
    depth: number,
    name: string,
    recovered: boolean,
  ) {
    this.kind = kind
    this.parent = parent
    this.from = from
    this.extra = extra
    this.depth = depth
    this.name = name
    this.level = parent ? parent.level + 1 : 0
    let hash = parent ? parent.hash * 31 + kind * 131 + extra * 7 + depth * 13 : 0
    for (let i = 0; i < name.length; i++) hash = hash * 33 + name.charCodeAt(i)
    this.recovered = recovered || (parent?.recovered ?? false)
    this.hash = (parent ? (hash % HASH_LIMIT) + 1 : 0) * 2 + (this.recovered ? 1 : 0)
  }
}

const root = new Frame(ROOT, null, -1, 0, 0, '', false)

function recover(frame: Frame): Frame {
  if (frame.recovered) return frame
  return new Frame(frame.kind, frame.parent, frame.from, frame.extra, frame.depth, frame.name, true)
}

const voidElements = new Set([
  'area',
  'base',
  'br',
  'col',
  'command',
  'embed',
  'hr',
  'img',
  'input',
  'keygen',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
])

const statementKeywords = new Set(['if', 'for', 'foreach', 'while', 'switch', 'lock', 'try'])
const controlKeywords = new Set(['if', 'for', 'foreach', 'while', 'switch', 'lock', 'using'])
const statementContinuations = new Set(['else', 'catch', 'finally'])

const directives = new Map<string, number>([
  ['model', TYPE_DIRECTIVE],
  ['inherits', TYPE_DIRECTIVE],
  ['implements', TYPE_DIRECTIVE],
  ['layout', TYPE_DIRECTIVE],
  ['namespace', TYPE_DIRECTIVE],
  ['inject', INJECT_DIRECTIVE],
  ['typeparam', TYPE_PARAMETER_DIRECTIVE],
  ['attribute', ATTRIBUTE_DIRECTIVE],
  ['page', PAGE_DIRECTIVE],
  ['preservewhitespace', BOOLEAN_DIRECTIVE],
  ['rendermode', EXPRESSION_DIRECTIVE],
  ['addTagHelper', TEXT_DIRECTIVE],
  ['removeTagHelper', TEXT_DIRECTIVE],
  ['tagHelperPrefix', TEXT_DIRECTIVE],
  ['section', SECTION_DIRECTIVE],
  ['code', CODE_DIRECTIVE],
  ['functions', CODE_DIRECTIVE],
])

function isLetter(char: number): boolean {
  return (
    (char >= LOWERCASE_A && char <= LOWERCASE_Z) || (char >= UPPERCASE_A && char <= UPPERCASE_Z)
  )
}

function isDigit(char: number): boolean {
  return char >= ZERO && char <= NINE
}

function isIdentifierStart(char: number): boolean {
  return isLetter(char) || char === UNDERSCORE || (char >= NON_ASCII && isWideLetter(char))
}

function isIdentifierChar(char: number): boolean {
  return isIdentifierStart(char) || isDigit(char)
}

const WIDE_LETTER = /[\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}\p{Cs}]/u

function isWideLetter(char: number): boolean {
  return char !== BYTE_ORDER_MARK && WIDE_LETTER.test(String.fromCharCode(char))
}

function isLetterOrDigit(char: number): boolean {
  return isLetter(char) || isDigit(char) || (char >= NON_ASCII && isWideLetter(char))
}

function isInlineSpace(char: number): boolean {
  return char === SPACE || char === TAB
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === NEWLINE || char === CARRIAGE_RETURN
}

function isTagNameChar(char: number): boolean {
  return (
    isLetter(char) ||
    isDigit(char) ||
    char === MINUS ||
    char === UNDERSCORE ||
    char === COLON ||
    char === DOT
  )
}

function identifierEnd(input: InputStream, offset: number): number {
  while (isIdentifierChar(input.peek(offset))) offset++
  return offset
}

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let i = from; i < to; i++) text += String.fromCharCode(input.peek(i))
  return text
}

function lineEnd(input: InputStream, offset: number): number {
  while (true) {
    const char = input.peek(offset)
    if (char < 0 || char === NEWLINE) return offset
    offset++
  }
}

function trimmedLineEnd(input: InputStream, offset: number): number {
  let end = offset
  while (true) {
    const char = input.peek(end)
    if (char < 0 || char === NEWLINE) break
    if (char === AT && input.peek(end + 1) === ASTERISK) break
    end++
  }
  while (end > offset && isSpace(input.peek(end - 1))) end--
  return end
}

function skipInlineSpace(input: InputStream, offset: number): number {
  while (isInlineSpace(input.peek(offset))) offset++
  return offset
}

function skipSpace(input: InputStream, offset: number): number {
  while (isSpace(input.peek(offset))) offset++
  return offset
}

function blockCommentEnd(input: InputStream, offset: number, close: number): number {
  while (true) {
    const char = input.peek(offset)
    if (char < 0) return offset
    if (char === ASTERISK && input.peek(offset + 1) === close) return offset + 2
    offset++
  }
}

function countRun(input: InputStream, offset: number, char: number): number {
  let count = 0
  while (input.peek(offset + count) === char) count++
  return count
}

let holeNesting = 0

function holeEnd(input: InputStream, offset: number): number {
  if (holeNesting >= MAX_HOLE_NESTING) return offset
  holeNesting++
  const end = scanHole(input, offset)
  holeNesting--
  return end
}

function scanHole(input: InputStream, offset: number): number {
  let depth = 0
  while (true) {
    const char = input.peek(offset)
    if (char < 0) return offset
    const atom = skipAtom(input, offset)
    if (atom > offset) {
      offset = atom
      continue
    }
    if (char === LEFT_BRACE) depth++
    else if (char === RIGHT_BRACE) {
      if (depth === 0) return offset
      depth--
    }
    offset++
  }
}

function rawStringEnd(input: InputStream, offset: number, quotes: number, dollars: number): number {
  while (true) {
    const char = input.peek(offset)
    if (char < 0) return offset
    if (char === DOUBLE_QUOTE) {
      const run = countRun(input, offset, DOUBLE_QUOTE)
      offset += run
      if (run >= quotes) return offset
    } else if (dollars > 0 && char === LEFT_BRACE) {
      const run = countRun(input, offset, LEFT_BRACE)
      offset += run
      if (run >= dollars) {
        offset = holeEnd(input, offset)
        offset += Math.min(countRun(input, offset, RIGHT_BRACE), dollars)
      }
    } else {
      offset++
    }
  }
}

function stringEnd(input: InputStream, quote: number, dollars: number, verbatim: boolean): number {
  const quotes = countRun(input, quote, DOUBLE_QUOTE)
  if (quotes >= 3 && !verbatim) return rawStringEnd(input, quote + quotes, quotes, dollars)
  let offset = quote + 1
  while (true) {
    const char = input.peek(offset)
    if (char < 0) return offset
    if (char === DOUBLE_QUOTE) {
      if (!verbatim || input.peek(offset + 1) !== DOUBLE_QUOTE) return offset + 1
      offset += 2
    } else if (!verbatim && char === NEWLINE) {
      return offset
    } else if (!verbatim && char === BACKSLASH) {
      offset += input.peek(offset + 1) < 0 ? 1 : 2
    } else if (dollars > 0 && char === LEFT_BRACE) {
      if (input.peek(offset + 1) === LEFT_BRACE) {
        offset += 2
      } else {
        offset = holeEnd(input, offset + 1)
        if (input.peek(offset) === RIGHT_BRACE) offset++
      }
    } else {
      offset++
    }
  }
}

function charEnd(input: InputStream, offset: number): number {
  if (input.peek(offset + 1) === BACKSLASH) {
    for (let i = offset + 3; i < offset + 12; i++) {
      const char = input.peek(i)
      if (char === APOSTROPHE) return i + 1
      if (char < 0 || char === NEWLINE) break
    }
    return offset + 1
  }
  if (input.peek(offset + 2) === APOSTROPHE) return offset + 3
  if (input.peek(offset + 3) === APOSTROPHE && input.peek(offset + 1) >= NON_ASCII) {
    return offset + 4
  }
  return offset + 1
}

function skipAtom(input: InputStream, offset: number): number {
  const char = input.peek(offset)
  if (char === SLASH) {
    const next = input.peek(offset + 1)
    if (next === SLASH) return lineEnd(input, offset)
    if (next === ASTERISK) return blockCommentEnd(input, offset + 2, SLASH)
    return offset
  }
  if (char === DOUBLE_QUOTE) return stringEnd(input, offset, 0, false)
  if (char === APOSTROPHE) return charEnd(input, offset)
  if (char === AT) {
    const next = input.peek(offset + 1)
    if (next === DOUBLE_QUOTE) return stringEnd(input, offset + 1, 0, true)
    if (next === DOLLAR && input.peek(offset + 2) === DOUBLE_QUOTE) {
      return stringEnd(input, offset + 2, 1, true)
    }
    return offset
  }
  if (char === DOLLAR) {
    const dollars = countRun(input, offset, DOLLAR)
    const next = input.peek(offset + dollars)
    if (next === DOUBLE_QUOTE) return stringEnd(input, offset + dollars, dollars, false)
    if (dollars === 1 && next === AT && input.peek(offset + 2) === DOUBLE_QUOTE) {
      return stringEnd(input, offset + 2, 1, true)
    }
  }
  return offset
}

function isEmbeddedMarkup(input: InputStream, offset: number): boolean {
  const next = input.peek(offset + 1)
  return next === ASTERISK || next === COLON || (next === LESS && isLetter(input.peek(offset + 2)))
}

let groupDirty = false

function groupEnd(input: InputStream, offset: number, size = GROUP_SCAN_LIMIT): number {
  const open = input.peek(offset)
  const close = open === LEFT_PAREN ? RIGHT_PAREN : RIGHT_BRACKET
  const limit = offset + size
  let depth = 0
  groupDirty = false
  for (let i = offset + 1; i < limit;) {
    const char = input.peek(i)
    if (char < 0) return GROUP_UNCLOSED
    const atom = skipAtom(input, i)
    if (atom > i) {
      i = atom
      continue
    }
    if (char === open) {
      if (++depth > MAX_GROUP_NESTING) return GROUP_TOO_LONG
    } else if (char === close) {
      if (depth === 0) return i + 1
      depth--
    } else if (char === AT && isEmbeddedMarkup(input, i)) {
      groupDirty = true
    }
    i++
  }
  return GROUP_TOO_LONG
}

let groupDepth = 0

function groupCodeEnd(input: InputStream, frame: Frame): number {
  const open = frame.extra
  const close = open === LEFT_PAREN ? RIGHT_PAREN : RIGHT_BRACKET
  const unclosed = frame.name === UNCLOSED
  let { depth } = frame
  let offset = 0
  while (true) {
    const char = input.peek(offset)
    if (char < 0 || (unclosed && char === NEWLINE)) break
    const atom = skipAtom(input, offset)
    if (atom > offset) {
      offset = atom
      continue
    }
    if (char === open) depth++
    else if (char === close) {
      if (depth === 0) break
      depth--
    } else if (char === AT && isEmbeddedMarkup(input, offset)) {
      break
    }
    offset++
  }
  groupDepth = depth
  return offset
}

function isAfterLetterOrDigit(input: InputStream, offset: number): boolean {
  return isLetterOrDigit(input.peek(offset - 1))
}

function classifyAt(input: InputStream, offset: number): number {
  const next = input.peek(offset + 1)
  if (offset === 0 && isIdentifierStart(next)) return TRANSITION
  if (next === ASTERISK) return COMMENT
  if (next === AT) return ESCAPE
  if (next === LEFT_PAREN || next === LEFT_BRACE) return TRANSITION
  if (isIdentifierStart(next)) {
    return isAfterLetterOrDigit(input, offset) && isLetterOrDigit(next) ? LITERAL : TRANSITION
  }
  return LITERAL
}

function directiveAttributeEnd(input: InputStream, offset: number): number {
  const before = input.peek(offset - 1)
  if (!isSpace(before) && before !== DOUBLE_QUOTE && before !== APOSTROPHE) return -1
  if (!isLetter(input.peek(offset + 1))) return -1
  let end = offset + 1
  let modifier = false
  while (true) {
    const char = input.peek(end)
    if (char === COLON && isLetter(input.peek(end + 1))) modifier = true
    else if (
      !isLetter(char) &&
      !isDigit(char) &&
      char !== MINUS &&
      char !== UNDERSCORE &&
      (char !== DOT || !isLetter(input.peek(end + 1)))
    ) {
      break
    }
    end++
  }
  return modifier || input.peek(end) === EQUALS ? end : -1
}

function isTagStart(input: InputStream, offset: number): boolean {
  const next = input.peek(offset + 1)
  return isLetter(next) || (next === SLASH && isLetter(input.peek(offset + 2)))
}

function isMarkupComment(input: InputStream, offset: number): boolean {
  return (
    input.peek(offset + 1) === EXCLAMATION &&
    input.peek(offset + 2) === MINUS &&
    input.peek(offset + 3) === MINUS
  )
}

let commentInterrupted = false

function markupCommentEnd(input: InputStream, offset: number): number {
  commentInterrupted = false
  for (let i = offset + 4; ; i++) {
    const char = input.peek(i)
    if (char < 0) return i
    if (char === MINUS && input.peek(i + 1) === MINUS && input.peek(i + 2) === GREATER) {
      return i + 3
    }
    if (char === AT && classifyAt(input, i) !== LITERAL) {
      commentInterrupted = true
      return i
    }
  }
}

const TAG_END = 0
const TAG_SELF_END = 1
const TAG_INTERRUPTED = 2
const TAG_BROKEN = 3

let tagStop = TAG_END

function tagBodyEnd(input: InputStream, offset: number): number {
  while (true) {
    const char = input.peek(offset)
    if (char < 0 || char === LESS) {
      tagStop = TAG_BROKEN
      return offset
    }
    if (char === GREATER) {
      tagStop = TAG_END
      return offset + 1
    }
    if (char === SLASH && input.peek(offset + 1) === GREATER) {
      tagStop = TAG_SELF_END
      return offset + 2
    }
    if (char === DOUBLE_QUOTE || char === APOSTROPHE) {
      let end = offset + 1
      while (true) {
        const inner = input.peek(end)
        if (inner < 0 || inner === char) break
        if (inner === AT && classifyAt(input, end) !== LITERAL) {
          tagStop = TAG_INTERRUPTED
          return offset
        }
        end++
      }
      offset = input.peek(end) < 0 ? end : end + 1
      continue
    }
    if (
      char === AT &&
      (classifyAt(input, offset) !== LITERAL || directiveAttributeEnd(input, offset) >= 0)
    ) {
      tagStop = TAG_INTERRUPTED
      return offset
    }
    offset++
  }
}

function tagNameEnd(input: InputStream, offset: number): number {
  while (isTagNameChar(input.peek(offset))) offset++
  return offset
}

function readTagName(input: InputStream): string {
  const start = input.peek(1) === SLASH ? 2 : 1
  return readText(input, start, tagNameEnd(input, start)).toLowerCase()
}

function isVoidElement(name: string): boolean {
  const lower = name.toLowerCase()
  return voidElements.has(lower) && (name === lower || name === name.toUpperCase())
}

function voidCloseEnd(input: InputStream, offset: number, name: string): number {
  if (input.peek(offset) !== LESS || input.peek(offset + 1) !== SLASH) return offset
  const nameEnd = tagNameEnd(input, offset + 2)
  if (readText(input, offset + 2, nameEnd).toLowerCase() !== name.toLowerCase()) return offset
  return input.peek(nameEnd) === GREATER ? nameEnd + 1 : offset
}

function isScriptClose(input: InputStream, offset: number): boolean {
  if (input.peek(offset + 1) !== SLASH) return false
  const end = tagNameEnd(input, offset + 2)
  return end === offset + 8 && readText(input, offset + 2, end) === 'script'
}

function isTextAttribute(input: InputStream): boolean {
  return readText(input, 0, 10) === '@formname' + String.fromCharCode(EQUALS)
}

function push(parent: Frame, kind: number, from: number, extra = 0, name = ''): Frame {
  return new Frame(kind, parent, from, extra, 0, name, false)
}

function isTransient(kind: number): boolean {
  return (
    kind === AFTER_AT ||
    kind === DIRECTIVE_ATTRIBUTE ||
    kind === DIRECTIVE_VALUE ||
    kind === ESCAPED
  )
}

function isFlat(kind: number): boolean {
  return kind === ROOT || kind === SECTION || kind === SECTION_BRACES
}

function pop(frame: Frame, kind: number): Frame {
  return frame.kind === kind && frame.parent ? frame.parent : frame
}

function shift(context: Frame, term: number, stack: Stack, input: InputStream): Frame {
  if (
    stack.pos <= input.pos &&
    term !== terms.missingClose &&
    term !== terms.lineEnd &&
    term !== terms.tagEnd
  ) {
    return recover(context)
  }
  const frame = isTransient(context.kind) && context.parent ? context.parent : context
  const from = input.pos
  switch (term) {
    case terms.At:
    case terms.directiveAt:
      return push(frame, AFTER_AT, from)
    case terms.escapeStart:
      return push(frame, ESCAPED, from)
    case terms.LineAt:
      return push(frame, LINE, from)
    case terms.lineEnd:
      return pop(frame, LINE)
    case terms.stmtHead:
    case terms.doHead:
      return push(frame, STATEMENT, from)
    case terms.implicitCode:
      return frame.kind === EXPRESSION ? frame : push(frame, EXPRESSION, from)
    case terms.blockParenOpen:
    case terms.parenOpen:
    case terms.bracketOpen:
      return push(frame, GROUP, from, input.next)
    case terms.unclosedParenOpen:
    case terms.unclosedBracketOpen:
      return push(frame, GROUP, from, input.next, UNCLOSED)
    case terms.parenCode: {
      if (frame.kind !== GROUP) return frame
      groupCodeEnd(input, frame)
      if (groupDepth === frame.depth) return frame
      return new Frame(
        GROUP,
        frame.parent,
        frame.from,
        frame.extra,
        groupDepth,
        frame.name,
        frame.recovered,
      )
    }
    case terms.parenClose:
    case terms.bracketClose:
      return pop(frame, GROUP)
    case terms.blockOpen:
      return push(pop(frame, DIRECTIVE), BLOCK, from)
    case terms.blockClose:
      return pop(frame, BLOCK)
    case terms.sectionOpen:
      return push(pop(frame, DIRECTIVE), SECTION, from)
    case terms.sectionClose:
      return pop(frame, SECTION)
    case terms.sectionTextOpen:
      return push(frame, SECTION_BRACES, from)
    case terms.sectionTextClose:
      return pop(frame, SECTION_BRACES)
    case terms.DirectiveName:
    case terms.CodeDirectiveName:
    case terms.SectionDirectiveName:
      return push(
        frame,
        DIRECTIVE,
        from,
        directives.get(readText(input, 0, identifierEnd(input, 0))) ?? 0,
      )
    case terms.OpenTagToken:
      return isFlat(frame.kind) ? frame : push(frame, ELEMENT, from, 0, readTagName(input))
    case terms.ScriptOpenToken:
      return push(frame, SCRIPT, from)
    case terms.ScriptCloseTag:
      return pop(frame, SCRIPT)
    case terms.CloseTag:
    case terms.missingClose:
      return pop(frame, ELEMENT)
    case terms.TextTagOpen:
      return push(frame, TEXT_BLOCK, from, 0, 'text')
    case terms.TextTagClose:
      return pop(frame, TEXT_BLOCK)
    case terms.tagStart:
      return push(frame, TAG, from, NORMAL_TAG, readTagName(input))
    case terms.voidStart:
      return push(frame, TAG, from, VOID_TAG)
    case terms.scriptStart:
      return push(frame, TAG, from, SCRIPT_TAG)
    case terms.tagEnd: {
      if (frame.kind !== TAG || !frame.parent) return frame
      const parent = frame.parent
      if (frame.extra === SCRIPT_TAG) return push(parent, SCRIPT, frame.from)
      if (frame.extra === NORMAL_TAG && !isFlat(parent.kind)) {
        return push(parent, ELEMENT, frame.from, 0, frame.name)
      }
      return parent
    }
    case terms.selfEnd:
      return pop(frame, TAG)
    case terms.quoteOpen:
      return push(frame, ATTRIBUTE, from, input.next)
    case terms.quoteClose:
      return pop(frame, ATTRIBUTE)
    case terms.AttributeName:
      return push(frame, DIRECTIVE_ATTRIBUTE, from, isTextAttribute(input) ? 1 : 0)
    case terms.Is:
      return push(
        frame,
        DIRECTIVE_VALUE,
        from,
        context.kind === DIRECTIVE_ATTRIBUTE ? context.extra : 0,
      )
    case terms.dirQuoteOpen:
      return push(frame, DIRECTIVE_CODE, from, input.next)
    case terms.dirQuoteClose:
      return pop(frame, DIRECTIVE_CODE)
    default:
      return frame
  }
}

const closedOnReduce = new Set([
  terms.Escape,
  terms.ImplicitExpression,
  terms.Expression,
  terms.ExplicitExpression,
  terms.DirectiveExpression,
  terms.Parens,
  terms.BlockParens,
  terms.Brackets,
  terms.CodeBlock,
  terms.Block,
  terms.Element,
  terms.ScriptElement,
  terms.SelfClosingTag,
  terms.AttributeValue,
  terms.DirectiveAttribute,
  terms.Template,
  terms.LineMarkup,
  terms.Statement,
  terms.StatementBody,
  terms.Directive,
  terms.SectionBody,
  terms.SectionBraces,
])

const closedByToken = new Set([
  GROUP,
  BLOCK,
  ELEMENT,
  TEXT_BLOCK,
  SCRIPT,
  TAG,
  ATTRIBUTE,
  DIRECTIVE_CODE,
  LINE,
  SECTION,
  SECTION_BRACES,
])

export const razorContext: ContextTracker<Frame> = new ContextTracker<Frame>({
  start: root,
  shift,
  reduce(context, term, _stack, input) {
    if (!closedOnReduce.has(term)) return context
    let frame = context
    let unclosed = false
    while (frame.parent && frame.from >= input.pos) {
      unclosed ||= closedByToken.has(frame.kind)
      frame = frame.parent
    }
    return unclosed ? recover(frame) : frame
  },
  hash: (frame) => (frame.hash + 1) * NODE_ID_LIMIT,
})

function acceptComment(input: InputStream): void {
  input.acceptToken(terms.Comment, blockCommentEnd(input, 2, AT))
}

function readWord(input: InputStream, offset: number): string {
  return readText(input, offset, identifierEnd(input, offset))
}

function implicitMore(input: InputStream, offset: number): number {
  while (true) {
    const char = input.peek(offset)
    const next = input.peek(offset + 1)
    if (char === DOT && isIdentifierStart(next)) {
      offset = identifierEnd(input, offset + 1)
    } else if (char === QUESTION && next === DOT && isIdentifierStart(input.peek(offset + 2))) {
      offset = identifierEnd(input, offset + 2)
    } else if (char === QUESTION && next === LEFT_BRACKET) {
      return offset + 1
    } else if (char === EXCLAMATION) {
      if (next === DOT && isIdentifierStart(input.peek(offset + 2))) {
        offset = identifierEnd(input, offset + 2)
      } else if (next === LEFT_BRACKET || next === LEFT_PAREN) {
        return offset + 1
      } else if (
        next === QUESTION &&
        (input.peek(offset + 2) === LEFT_BRACKET ||
          (input.peek(offset + 2) === DOT && isIdentifierStart(input.peek(offset + 3))))
      ) {
        offset++
      } else {
        return offset
      }
    } else {
      return offset
    }
  }
}

function implicitStart(input: InputStream): number {
  let end = identifierEnd(input, 0)
  if (end === 5 && readText(input, 0, 5) === 'await') {
    const next = skipInlineSpace(input, end)
    if (next > end && isIdentifierStart(input.peek(next))) end = identifierEnd(input, next)
    else if (next > end && input.peek(next) === LEFT_PAREN) return next
  }
  return implicitMore(input, end)
}

function skipTrivia(input: InputStream, offset: number): number {
  while (true) {
    const char = input.peek(offset)
    if (isSpace(char)) {
      offset++
    } else if (char === SLASH) {
      const next = input.peek(offset + 1)
      if (next !== SLASH && next !== ASTERISK) return offset
      offset = skipAtom(input, offset)
    } else {
      return offset
    }
  }
}

function headEnd(input: InputStream, offset: number): number {
  let seenGroup = false
  while (true) {
    const next = skipTrivia(input, offset)
    const char = input.peek(next)
    if (char === LEFT_BRACE) return next
    if (char === LEFT_PAREN) {
      const end = groupEnd(input, next)
      if (end < 0) return next
      offset = end
      seenGroup = true
    } else if (isIdentifierStart(char)) {
      const end = identifierEnd(input, next)
      if (seenGroup && readText(input, next, end) !== 'when') return offset
      offset = end
    } else {
      return char === AT && isNestedTransition(input, next) ? next : offset
    }
  }
}

function doTailEnd(input: InputStream, offset: number): number {
  const open = skipTrivia(input, offset)
  if (input.peek(open) !== LEFT_PAREN) return offset
  const end = groupEnd(input, open)
  if (end < 0) return offset
  const semicolon = skipInlineSpace(input, end)
  return input.peek(semicolon) === SEMICOLON ? semicolon + 1 : end
}

function expressionToken(input: InputStream, stack: Stack, frame: Frame): void {
  const char = input.next
  if (char === LEFT_PAREN && stack.canShift(terms.parenOpen)) {
    input.acceptToken(isUnclosed(input) ? terms.unclosedParenOpen : terms.parenOpen, 1)
    return
  }
  if (char === LEFT_BRACKET && stack.canShift(terms.bracketOpen)) {
    input.acceptToken(isUnclosed(input) ? terms.unclosedBracketOpen : terms.bracketOpen, 1)
    return
  }
  if (char === DOT || char === QUESTION || char === EXCLAMATION) {
    const end = implicitMore(input, 0)
    if (end > 0 && stack.canShift(terms.implicitCode)) {
      input.acceptToken(terms.implicitCode, end)
      return
    }
  }
  if (frame.parent) tokenize(input, stack, frame.parent)
}

function statementToken(input: InputStream, stack: Stack, frame: Frame): void {
  const char = input.next
  if (char === LEFT_BRACE && stack.canShift(terms.blockOpen)) {
    input.acceptToken(terms.blockOpen, 1)
    return
  }
  if (char === AT && isNestedTransition(input, 0) && stack.canShift(terms.At)) {
    input.acceptToken(terms.At, 1)
    return
  }
  if (stack.canShift(terms.stmtSimple)) {
    const end = simpleStatementEnd(input)
    if (end > 0) {
      input.acceptToken(terms.stmtSimple, end)
      return
    }
  }
  if ((isSpace(char) || char === AT) && stack.canShift(terms.stmtComment)) {
    const comment = commentBeforeContinuation(input)
    if (comment === 0) {
      input.acceptToken(terms.stmtComment, blockCommentEnd(input, 2, AT))
      return
    }
    if (comment > 0) {
      input.acceptToken(terms.stmtGap, comment)
      return
    }
  }
  if (isSpace(char) || char === SLASH || (char >= LOWERCASE_A && char <= LOWERCASE_Z)) {
    const start = skipTrivia(input, 0)
    if (isLetter(input.peek(start))) {
      const word = readWord(input, start)
      if (statementContinuations.has(word) && stack.canShift(terms.stmtMore)) {
        input.acceptToken(terms.stmtMore, headEnd(input, start + word.length))
        return
      }
      if (word === 'while' && stack.canShift(terms.doTail)) {
        input.acceptToken(terms.doTail, doTailEnd(input, start + word.length))
        return
      }
    }
  }
  if (frame.parent) tokenize(input, stack, frame.parent)
}

function commentBeforeContinuation(input: InputStream): number {
  let first = -1
  let offset = 0
  while (true) {
    const start = skipTrivia(input, offset)
    if (input.peek(start) === AT && input.peek(start + 1) === ASTERISK) {
      const end = blockCommentEnd(input, start + 2, AT)
      if (input.peek(end - 1) !== AT || end - start < 4) return -1
      if (first < 0) first = start
      offset = end
    } else {
      if (first < 0 || !isLetter(input.peek(start))) return -1
      return statementContinuations.has(readWord(input, start)) ? first : -1
    }
  }
}

function isLineStart(input: InputStream, offset: number): boolean {
  for (let i = offset - 1; ; i--) {
    const char = input.peek(i)
    if (char < 0 || char === NEWLINE || char === BYTE_ORDER_MARK) return true
    if (!isInlineSpace(char) && char !== CARRIAGE_RETURN) return false
  }
}

function hasDirectiveShape(input: InputStream, end: number, kind: number): boolean {
  const char = input.peek(end)
  if (kind === CODE_DIRECTIVE) return input.peek(skipSpace(input, end)) === LEFT_BRACE
  if (kind === SECTION_DIRECTIVE) {
    const name = skipInlineSpace(input, end)
    if (name === end || !isIdentifierStart(input.peek(name))) return false
    return input.peek(skipSpace(input, identifierEnd(input, name))) === LEFT_BRACE
  }
  if (kind === PAGE_DIRECTIVE) {
    const next = input.peek(skipInlineSpace(input, end))
    return (
      next < 0 ||
      next === NEWLINE ||
      next === CARRIAGE_RETURN ||
      (next === DOUBLE_QUOTE && isInlineSpace(char))
    )
  }
  if (kind === ATTRIBUTE_DIRECTIVE) return input.peek(skipInlineSpace(input, end)) === LEFT_BRACKET
  if (!isInlineSpace(char)) return false
  const next = input.peek(skipInlineSpace(input, end))
  return next >= 0 && next !== NEWLINE && next !== CARRIAGE_RETURN
}

function isUnclosed(input: InputStream): boolean {
  return groupEnd(input, 0, UNCLOSED_SCAN_LIMIT) === GROUP_UNCLOSED
}

function afterAtToken(input: InputStream, stack: Stack, frame: Frame): void {
  const char = input.next
  if (char === LEFT_PAREN) {
    input.acceptToken(isUnclosed(input) ? terms.unclosedParenOpen : terms.parenOpen, 1)
  } else if (char === LEFT_BRACE) {
    input.acceptToken(terms.blockOpen, 1)
  } else if (char === LESS) {
    if (isLetter(input.peek(1)) && frame.parent) tagToken(input, frame.parent, true)
  } else if (isIdentifierStart(char)) {
    const end = identifierEnd(input, 0)
    const word = readText(input, 0, end)
    if (statementKeywords.has(word)) {
      input.acceptToken(terms.stmtHead, headEnd(input, end))
    } else if (word === 'do') {
      input.acceptToken(terms.doHead, headEnd(input, end))
    } else if (word === 'await' && readWord(input, skipInlineSpace(input, end)) === 'foreach') {
      input.acceptToken(terms.stmtHead, headEnd(input, end))
    } else if (word === 'using' && input.peek(skipTrivia(input, end)) === LEFT_PAREN) {
      input.acceptToken(terms.stmtHead, headEnd(input, end))
    } else if (
      word === 'using' &&
      isInlineSpace(input.peek(end)) &&
      isIdentifierStart(input.peek(skipInlineSpace(input, end))) &&
      stack.canShift(terms.usingCode)
    ) {
      input.acceptToken(terms.usingCode, trimmedLineEnd(input, end))
    } else {
      const kind = directives.get(word)
      if (
        kind !== undefined &&
        hasDirectiveShape(input, end, kind) &&
        stack.canShift(terms.DirectiveName)
      ) {
        input.acceptToken(
          kind === CODE_DIRECTIVE
            ? terms.CodeDirectiveName
            : kind === SECTION_DIRECTIVE
              ? terms.SectionDirectiveName
              : terms.DirectiveName,
          end,
        )
      } else {
        input.acceptToken(terms.implicitCode, implicitStart(input))
      }
    }
  }
}

function groupToken(input: InputStream, stack: Stack, frame: Frame): void {
  const char = input.next
  if (char < 0) return
  if (char === NEWLINE && frame.name === UNCLOSED) {
    if (frame.parent) tokenize(input, stack, frame.parent)
    return
  }
  const close = frame.extra === LEFT_PAREN ? RIGHT_PAREN : RIGHT_BRACKET
  if (char === close && frame.depth === 0) {
    input.acceptToken(close === RIGHT_PAREN ? terms.parenClose : terms.bracketClose, 1)
    return
  }
  if (char === AT && isEmbeddedMarkup(input, 0)) {
    const next = input.peek(1)
    if (next === ASTERISK) acceptComment(input)
    else if (next === COLON) input.acceptToken(terms.LineAt, 2)
    else input.acceptToken(terms.At, 1)
    return
  }
  const end = groupCodeEnd(input, frame)
  if (end > 0) input.acceptToken(terms.parenCode, end)
}

function isAssignment(input: InputStream, offset: number): boolean {
  const next = skipInlineSpace(input, identifierEnd(input, offset))
  if (input.peek(next) !== EQUALS) return false
  const after = input.peek(next + 1)
  return after !== EQUALS && after !== GREATER
}

function simpleStatementEnd(input: InputStream): number {
  for (let offset = 0; ;) {
    const char = input.peek(offset)
    if (char < 0 || char === LEFT_BRACE || char === RIGHT_BRACE || char === AT) return -1
    if (char === LESS && isTagStart(input, offset)) return -1
    if (char === SEMICOLON) return offset + 1
    const atom = skipAtom(input, offset)
    if (atom > offset) {
      offset = atom
    } else if (char === LEFT_PAREN || char === LEFT_BRACKET) {
      const end = groupEnd(input, offset)
      if (end < 0) return -1
      offset = end
    } else {
      offset++
    }
  }
}

function isNestedTransition(input: InputStream, offset: number): boolean {
  const next = input.peek(offset + 1)
  if (next === LEFT_PAREN || next === LEFT_BRACE) return true
  return isIdentifierStart(next) && !isAssignment(input, offset + 1)
}

function isPreprocessorLine(input: InputStream, offset: number): boolean {
  return isLetter(input.peek(offset + 1)) && isLineStart(input, offset)
}

function blockCodeEnd(input: InputStream): number {
  let offset = 0
  let statementStart = true
  let label = true
  let control = false
  while (true) {
    const char = input.peek(offset)
    if (char < 0 || char === LEFT_BRACE || char === RIGHT_BRACE) return offset
    if (isSpace(char)) {
      offset++
      continue
    }
    const atom = skipAtom(input, offset)
    if (atom > offset) {
      if (char !== SLASH) statementStart = false
      offset = atom
      continue
    }
    if (char === SEMICOLON) {
      statementStart = true
      label = false
      offset++
    } else if (char === COLON) {
      if (input.peek(offset + 1) === COLON) {
        offset += 2
      } else {
        statementStart = label
        label = false
        offset++
      }
    } else if (char === LESS) {
      if (statementStart && (isLetter(input.peek(offset + 1)) || isMarkupComment(input, offset))) {
        return offset
      }
      statementStart = false
      offset++
    } else if (char === AT) {
      if (isEmbeddedMarkup(input, offset)) return offset
      if (input.peek(offset + 1) === AT) {
        offset += 2
      } else {
        if (statementStart && isNestedTransition(input, offset)) return offset
        offset++
      }
      statementStart = false
    } else if (char === LEFT_PAREN || char === LEFT_BRACKET) {
      const end = groupEnd(input, offset)
      if (end >= 0 && groupDirty && char === LEFT_PAREN) return offset
      offset = end < 0 ? offset + 1 : end
      statementStart = control && end >= 0
      control = false
    } else if (char === HASH && isPreprocessorLine(input, offset)) {
      offset = lineEnd(input, offset)
      statementStart = false
    } else if (isIdentifierStart(char)) {
      const end = identifierEnd(input, offset)
      const word = readText(input, offset, end)
      if (statementStart) label = word === 'case' || word === 'default'
      control = controlKeywords.has(word)
      statementStart = word === 'else' || word === 'finally'
      offset = end
    } else {
      statementStart = false
      offset++
    }
  }
}

function blockToken(input: InputStream, frame: Frame): void {
  const char = input.next
  if (char < 0) return
  if (char === RIGHT_BRACE) {
    input.acceptToken(terms.blockClose, 1)
  } else if (frame.level >= MAX_FRAME_NESTING) {
    input.acceptToken(terms.Code, Math.max(blockCodeEnd(input), 1))
  } else if (char === LEFT_BRACE) {
    input.acceptToken(terms.blockOpen, 1)
  } else if (char === LESS && isLetter(input.peek(1))) {
    tagToken(input, frame, true)
  } else if (char === LESS && isMarkupComment(input, 0)) {
    input.acceptToken(terms.Text, markupCommentEnd(input, 0))
  } else if (char === AT && isEmbeddedMarkup(input, 0)) {
    const next = input.peek(1)
    if (next === ASTERISK) acceptComment(input)
    else if (next === COLON) input.acceptToken(terms.LineAt, 2)
    else input.acceptToken(terms.At, 1)
  } else if (char === AT && input.peek(1) !== AT && isNestedTransition(input, 0)) {
    input.acceptToken(terms.At, 1)
  } else if (char === LEFT_PAREN && groupEnd(input, 0) >= 0 && groupDirty) {
    input.acceptToken(terms.blockParenOpen, 1)
  } else {
    input.acceptToken(terms.Code, Math.max(blockCodeEnd(input), 1))
  }
}

function isTextTag(input: InputStream): boolean {
  return input.peek(5) === GREATER && readText(input, 1, 5) === 'text'
}

function isHtmlScript(input: InputStream, end: number): boolean {
  return readText(input, 0, end).toLowerCase().includes('text/html')
}

function closeTagToken(input: InputStream, frame: Frame, name: string, end: number): void {
  const { kind } = frame
  if (kind === TEXT_BLOCK && name === 'text') {
    input.acceptToken(terms.TextTagClose, end)
  } else if (kind === ELEMENT && frame.name === name.toLowerCase()) {
    input.acceptToken(terms.CloseTag, end)
  } else if (kind === ELEMENT || kind === TEXT_BLOCK) {
    for (let outer = frame.parent; outer; outer = outer.parent) {
      if (outer.kind !== ELEMENT && outer.kind !== TEXT_BLOCK) break
      if (outer.name === (outer.kind === ELEMENT ? name.toLowerCase() : name)) {
        if (kind === ELEMENT) input.acceptToken(terms.missingClose, 0)
        else input.acceptToken(terms.StrayCloseTag, end)
        return
      }
    }
    input.acceptToken(terms.StrayCloseTag, end)
  } else {
    input.acceptToken(terms.CloseTag, end)
  }
}

function tagToken(input: InputStream, frame: Frame, startsBlock: boolean): void {
  const close = input.peek(1) === SLASH
  const nameStart = close ? 2 : 1
  const nameEnd = tagNameEnd(input, nameStart)
  const name = readText(input, nameStart, nameEnd)
  const end = tagBodyEnd(input, nameEnd)
  if (close) {
    const closeEnd = tagStop === TAG_INTERRUPTED ? tagNameEnd(input, nameStart) : end
    if (frame.kind === SCRIPT) input.acceptToken(terms.ScriptCloseTag, closeEnd)
    else closeTagToken(input, frame, name, closeEnd)
  } else if (tagStop === TAG_INTERRUPTED) {
    const term =
      name === 'script' ? terms.scriptStart : isVoidElement(name) ? terms.voidStart : terms.tagStart
    input.acceptToken(term, end)
  } else if (tagStop === TAG_SELF_END) {
    input.acceptToken(terms.SelfClosingTagToken, end)
  } else if (isVoidElement(name)) {
    input.acceptToken(terms.SelfClosingTagToken, voidCloseEnd(input, end, name))
  } else if (startsBlock && isTextTag(input)) {
    input.acceptToken(terms.TextTagOpen, end)
  } else if (name === 'script' && tagStop === TAG_END && !isHtmlScript(input, end)) {
    input.acceptToken(terms.ScriptOpenToken, end)
  } else {
    input.acceptToken(terms.OpenTagToken, end)
  }
}

function acceptAt(input: InputStream, kind: number): void {
  if (kind === COMMENT) acceptComment(input)
  else if (kind === ESCAPE) input.acceptToken(terms.escapeStart, 1)
  else input.acceptToken(terms.At, 1)
}

function hasTags(kind: number): boolean {
  return (
    kind === ROOT ||
    kind === ELEMENT ||
    kind === TEXT_BLOCK ||
    kind === SECTION ||
    kind === SECTION_BRACES
  )
}

function markupEnd(input: InputStream, frame: Frame, offset: number): number {
  const { kind } = frame
  const tags = hasTags(kind)
  const braces = kind === SECTION || kind === SECTION_BRACES
  while (true) {
    const char = input.peek(offset)
    if (char < 0) return offset
    if (char === AT) {
      if (classifyAt(input, offset) !== LITERAL) return offset
    } else if (char === LESS) {
      if (tags) {
        if (isTagStart(input, offset)) return offset
        if (isMarkupComment(input, offset)) {
          offset = markupCommentEnd(input, offset)
          if (commentInterrupted) return offset
          continue
        }
      } else if (kind === SCRIPT && isScriptClose(input, offset)) {
        return offset
      }
    } else if (kind === ATTRIBUTE) {
      if (char === frame.extra) return offset
    } else if (kind === LINE) {
      if (char === NEWLINE || char === CARRIAGE_RETURN) return offset
    } else if (braces && (char === LEFT_BRACE || char === RIGHT_BRACE)) {
      return offset
    }
    offset++
  }
}

function markupToken(input: InputStream, frame: Frame): void {
  const char = input.next
  const { kind } = frame
  if (char < 0) {
    if (kind === LINE) input.acceptToken(terms.lineEnd, 0)
    return
  }
  if (kind === ATTRIBUTE && char === frame.extra) {
    input.acceptToken(terms.quoteClose, 1)
    return
  }
  if (kind === LINE && (char === NEWLINE || char === CARRIAGE_RETURN)) {
    input.acceptToken(terms.lineEnd, char === CARRIAGE_RETURN && input.peek(1) === NEWLINE ? 2 : 1)
    return
  }
  if (kind === SECTION || kind === SECTION_BRACES) {
    if (char === LEFT_BRACE) {
      input.acceptToken(terms.sectionTextOpen, 1)
      return
    }
    if (char === RIGHT_BRACE) {
      input.acceptToken(kind === SECTION ? terms.sectionClose : terms.sectionTextClose, 1)
      return
    }
  }
  const nests = frame.level < MAX_FRAME_NESTING
  if (char === AT && nests) {
    const at = classifyAt(input, 0)
    if (at !== LITERAL) {
      acceptAt(input, at)
      return
    }
  } else if (char === LESS && nests) {
    if (hasTags(kind) ? isTagStart(input, 0) : kind === SCRIPT && isScriptClose(input, 0)) {
      tagToken(input, frame, false)
      return
    }
  }
  const start = char === LESS && hasTags(kind) && isMarkupComment(input, 0) ? 0 : 1
  input.acceptToken(terms.Text, markupEnd(input, frame, start))
}

function tagPieceToken(input: InputStream): void {
  const char = input.next
  if (char < 0) return
  if (char === DOUBLE_QUOTE || char === APOSTROPHE) {
    input.acceptToken(terms.quoteOpen, 1)
    return
  }
  if (char === AT) {
    const end = directiveAttributeEnd(input, 0)
    if (end >= 0) {
      input.acceptToken(terms.AttributeName, end)
      return
    }
    const at = classifyAt(input, 0)
    if (at !== LITERAL) {
      acceptAt(input, at)
      return
    }
  }
  const end = tagBodyEnd(input, char === AT ? 1 : 0)
  if (tagStop === TAG_END) input.acceptToken(terms.tagEnd, end)
  else if (tagStop === TAG_SELF_END) input.acceptToken(terms.selfEnd, end)
  else if (end > 0) input.acceptToken(terms.tagText, end)
  else if (char === LESS) input.acceptToken(terms.tagEnd, 0)
}

function directiveValueToken(input: InputStream, stack: Stack, frame: Frame): void {
  const char = input.next
  if (char === DOUBLE_QUOTE || char === APOSTROPHE) {
    const markup =
      frame.extra === 1 || (input.peek(1) === AT && classifyAt(input, 1) === TRANSITION)
    input.acceptToken(markup ? terms.quoteOpen : terms.dirQuoteOpen, 1)
  } else if (char === AT && classifyAt(input, 0) === TRANSITION) {
    input.acceptToken(terms.At, 1)
  } else {
    let end = 0
    while (true) {
      const next = input.peek(end)
      if (next < 0 || isSpace(next) || next === GREATER) break
      if (next === SLASH && input.peek(end + 1) === GREATER) break
      end++
    }
    if (end > 0) input.acceptToken(terms.AttributeCode, end)
    else if (frame.parent) tokenize(input, stack, frame.parent)
  }
}

function directiveCodeToken(input: InputStream, frame: Frame): void {
  if (input.next < 0) return
  if (input.next === frame.extra) {
    input.acceptToken(terms.dirQuoteClose, 1)
    return
  }
  let end = 1
  while (true) {
    const next = input.peek(end)
    if (next < 0 || next === frame.extra) break
    end++
  }
  input.acceptToken(terms.AttributeCode, end)
}

let directiveTerm = 0

function codeLineEnd(input: InputStream, offset: number): number {
  const end = trimmedLineEnd(input, offset)
  return end > offset + 1 && input.peek(end - 1) === SEMICOLON ? end - 1 : end
}

function directiveArgumentEnd(input: InputStream, offset: number, kind: number): number {
  const char = input.peek(offset)
  if (char < 0 || char === NEWLINE || char === CARRIAGE_RETURN) return -1
  if (char === SEMICOLON && kind !== TEXT_DIRECTIVE) {
    directiveTerm = terms.directiveEnd
    return offset + 1
  }
  switch (kind) {
    case TYPE_DIRECTIVE:
      directiveTerm = terms.typeCode
      return codeLineEnd(input, offset)
    case INJECT_DIRECTIVE:
      directiveTerm = terms.injectCode
      return codeLineEnd(input, offset)
    case TEXT_DIRECTIVE:
      directiveTerm = terms.DirectiveText
      return trimmedLineEnd(input, offset)
    case TYPE_PARAMETER_DIRECTIVE: {
      if (!isIdentifierStart(char)) return -1
      const end = identifierEnd(input, offset)
      const constraint = readText(input, offset, end) === 'where'
      directiveTerm = constraint ? terms.constraintCode : terms.typeParamCode
      return constraint ? trimmedLineEnd(input, offset) : end
    }
    case ATTRIBUTE_DIRECTIVE: {
      if (char !== LEFT_BRACKET) return -1
      directiveTerm = terms.attributeCode
      const end = groupEnd(input, offset)
      return end < 0 ? trimmedLineEnd(input, offset) : end
    }
    case PAGE_DIRECTIVE: {
      if (char !== DOUBLE_QUOTE) return -1
      directiveTerm = terms.String
      return stringEnd(input, offset, 0, false)
    }
    case BOOLEAN_DIRECTIVE: {
      const word = readWord(input, offset)
      if (word !== 'true' && word !== 'false') return -1
      directiveTerm = terms.Boolean
      return offset + word.length
    }
    case EXPRESSION_DIRECTIVE: {
      if (char === AT && input.peek(offset + 1) === LEFT_PAREN) {
        directiveTerm = terms.directiveAt
        return offset + 1
      }
      if (!isIdentifierStart(char)) return -1
      directiveTerm = terms.expressionCode
      return trimmedLineEnd(input, offset)
    }
    case SECTION_DIRECTIVE: {
      if (char === LEFT_BRACE) {
        directiveTerm = terms.sectionOpen
        return offset + 1
      }
      if (!isIdentifierStart(char)) return -1
      directiveTerm = terms.SectionName
      return identifierEnd(input, offset)
    }
    case CODE_DIRECTIVE: {
      if (char !== LEFT_BRACE) return -1
      directiveTerm = terms.blockOpen
      return offset + 1
    }
    default:
      return -1
  }
}

function directiveToken(input: InputStream, stack: Stack, frame: Frame): void {
  const kind = frame.extra
  const multiline = kind === SECTION_DIRECTIVE || kind === CODE_DIRECTIVE
  const start = multiline ? skipSpace(input, 0) : skipInlineSpace(input, 0)
  const end = directiveArgumentEnd(input, start, kind)
  if (end > start && stack.canShift(start > 0 ? terms.directiveSpace : directiveTerm)) {
    input.acceptToken(start > 0 ? terms.directiveSpace : directiveTerm, start > 0 ? start : end)
  } else if (frame.parent) {
    tokenize(input, stack, frame.parent)
  }
}

function tokenize(input: InputStream, stack: Stack, frame: Frame): void {
  switch (frame.kind) {
    case AFTER_AT:
      afterAtToken(input, stack, frame)
      break
    case ESCAPED:
      if (input.next === AT) input.acceptToken(terms.escapedAt, 1)
      break
    case GROUP:
      groupToken(input, stack, frame)
      break
    case BLOCK:
      blockToken(input, frame)
      break
    case DIRECTIVE_ATTRIBUTE:
      if (input.next === EQUALS) input.acceptToken(terms.Is, 1)
      else if (frame.parent) tokenize(input, stack, frame.parent)
      break
    case DIRECTIVE_VALUE:
      directiveValueToken(input, stack, frame)
      break
    case DIRECTIVE_CODE:
      directiveCodeToken(input, frame)
      break
    case DIRECTIVE:
      directiveToken(input, stack, frame)
      break
    case TAG:
      tagPieceToken(input)
      break
    case STATEMENT:
      statementToken(input, stack, frame)
      break
    case EXPRESSION:
      expressionToken(input, stack, frame)
      break
    default:
      markupToken(input, frame)
  }
}

export const razorTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    tokenize(input, stack, stack.context as Frame)
  },
  { contextual: true },
)
