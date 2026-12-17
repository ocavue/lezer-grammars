import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  TAB,
  LF,
  FF,
  CR,
  SPACE,
  HASH,
  RIGHT_PAREN,
  COMMA,
  DASH,
  DOT,
  COLON,
  RIGHT_BRACKET,
  LEFT_BRACE,
  RIGHT_BRACE,
} from './unicode.ts'

interface Frame {
  parent: Frame | null
  column: number
  hash: number
}

interface Layout {
  frame: Frame | null
  lineStart: boolean
  needsValue?: boolean
}

function lineBreak(c: number): boolean {
  return c === LF || c === CR || c === FF
}

function column(input: InputStream): number {
  let offset = 0
  while (input.peek(offset - 1) >= 0 && !lineBreak(input.peek(offset - 1))) offset--
  let n = 0
  for (; offset < 0; offset++) {
    if (input.peek(offset) === TAB) n += 8 - (n % 8)
    else if (!/[\uDC00-\uDFFF]/u.test(String.fromCharCode(input.peek(offset)))) n++
  }
  return n + 1
}

function shift(state: Layout, term: number, stack: Stack, input: InputStream): Layout {
  let { frame, lineStart } = state
  if (term === terms.indent || term === terms.OpenBrace) {
    if (term === terms.OpenBrace && input.next !== LEFT_BRACE) return state
    const col = term === terms.indent ? column(input) : 0
    frame = { parent: frame, column: col, hash: Math.imul(frame?.hash ?? 0, 31) + col + 1 }
  } else if (term === terms.dedent || term === terms.CloseBrace) {
    return { frame: frame?.parent ?? null, lineStart: term === terms.dedent && lineStart }
  } else if (term === terms.newline) {
    return { ...state, lineStart: true }
  } else if (
    term === terms.emptyLayout ||
    term === terms.space ||
    term === terms.Comment ||
    term === terms.Directive
  ) {
    return state
  } else if (term === terms.BlockComment || term === terms.Pragma) {
    for (let i = 0; !lineStart && i < stack.pos - input.pos; i++)
      lineStart = lineBreak(input.peek(i))
    return { ...state, lineStart }
  }
  return {
    frame,
    lineStart: false,
    needsValue:
      term === terms.Equals ||
      term === terms.Arrow ||
      term === terms.BindArrow ||
      term === terms.TypeAnnotation,
  }
}

export const layout: ContextTracker<Layout> = new ContextTracker<Layout>({
  start: { frame: null, lineStart: false },
  shift,
  hash({ frame, lineStart, needsValue }) {
    return ((frame?.hash ?? 0) * 4 + Number(lineStart) * 2 + (needsValue ? 1 : 0)) * 0x10000
  },
  reuse(state, node, stack, input) {
    const cursor = node.cursor()
    if (!cursor.lastChild()) return shift(state, node.type.id, stack, input)
    let end = cursor.to
    while (cursor.lastChild()) end = cursor.to
    for (let i = end; i < node.length; i++) {
      if (lineBreak(input.peek(i))) return { frame: state.frame, lineStart: true }
    }
    return { frame: state.frame, lineStart: false }
  },
})

const keywords = new Map<string, number>([
  ['module', terms.moduleKeyword],
  ['import', terms.importKeyword],
  ['where', terms.whereKeyword],
  ['let', terms.letKeyword],
  ['in', terms.inKeyword],
  ['case', terms.caseKeyword],
  ['of', terms.ofKeyword],
  ['do', terms.doKeyword],
  ['if', terms.ifKeyword],
  ['then', terms.thenKeyword],
  ['else', terms.elseKeyword],
  ['type', terms.typeKeyword],
  ['data', terms.dataKeyword],
  ['newtype', terms.newtypeKeyword],
  ['deriving', terms.derivingKeyword],
  ['class', terms.classKeyword],
  ['instance', terms.instanceKeyword],
  ['default', terms.defaultKeyword],
  ['foreign', terms.foreignKeyword],
  ['infix', terms.infixKeyword],
  ['infixl', terms.infixlKeyword],
  ['infixr', terms.infixrKeyword],
  ['qualified', terms.qualifiedKeyword],
  ['as', terms.asKeyword],
  ['hiding', terms.hidingKeyword],
  ['_', terms.Wildcard],
])
const operators = new Map<string, number>([
  ['->', terms.Arrow],
  ['<-', terms.BindArrow],
  ['=>', terms.Constraint],
  ['::', terms.TypeAnnotation],
  ['=', terms.Equals],
  ['|', terms.Bar],
  ['..', terms.Range],
  ['\\', terms.LambdaStart],
])

function symbol(input: InputStream, offset: number): string {
  const pair = String.fromCharCode(input.peek(offset), input.peek(offset + 1))
  return /^(?:[!#$%&*+./<=>?@\\^|~:\-]|(?!\p{ASCII})[\p{P}\p{S}])/u.exec(pair)?.[0] ?? ''
}

function letter(c: number): boolean {
  return c >= 0 && /[_\p{L}]/u.test(String.fromCharCode(c))
}

function scan(input: InputStream, stack: Stack): [number, number] {
  let i = 0
  while (letter(input.peek(i))) {
    const start = i++
    while (/[_'\p{L}\p{Nd}]/u.test(String.fromCharCode(input.peek(i)))) i++
    let word = ''
    for (let j = start; j < i; j++) word += String.fromCharCode(input.peek(j))
    if (!/^[\p{Lu}\p{Lt}]/u.test(word)) {
      const keyword = start === 0 ? keywords.get(word) : undefined
      if (
        keyword &&
        ((word !== 'as' && word !== 'qualified' && word !== 'hiding') || stack.canShift(keyword))
      )
        return [keyword, i]
      return [terms.VariableName, i]
    }
    if (input.peek(i) !== DOT || !(letter(input.peek(i + 1)) || symbol(input, i + 1)))
      return [terms.Constructor, i]
    i++
  }
  const start = i
  let op = ''
  for (let ch = symbol(input, i); ch; ch = symbol(input, i)) {
    op += ch
    i += ch.length
  }
  return [
    operators.get(op) ?? (input.peek(start) === COLON ? terms.ConstructorOperator : terms.Operator),
    i,
  ]
}

function startsComment(input: InputStream, offset: number): boolean {
  if (input.peek(offset) !== DASH || input.peek(offset + 1) !== DASH) return false
  offset += 2
  while (input.peek(offset) === DASH) offset++
  return !symbol(input, offset)
}

function comment(input: InputStream): boolean {
  const c = input.next
  if (c === LEFT_BRACE && input.peek(1) === DASH) {
    const pragma = input.peek(2) === HASH
    let depth = 1,
      i = 2
    while (depth && input.peek(i) >= 0) {
      const ch = input.peek(i++)
      if (ch === LEFT_BRACE && input.peek(i) === DASH) {
        depth++
        i++
      } else if (ch === DASH && input.peek(i) === RIGHT_BRACE) {
        depth--
        i++
      }
    }
    input.acceptToken(depth ? terms.unfinished : pragma ? terms.Pragma : terms.BlockComment, i)
    return true
  }
  const directive = c === HASH && (!input.pos || lineBreak(input.peek(-1))) && letter(input.peek(1))
  if (!directive && !startsComment(input, 0)) return false
  let end = 0
  while (true) {
    while (input.peek(end) >= 0 && !lineBreak(input.peek(end))) end++
    if (directive) break
    let next = end
    while (lineBreak(input.peek(next))) next++
    if (!startsComment(input, next)) break
    end = next
  }
  input.acceptToken(directive ? terms.Directive : terms.Comment, end)
  return true
}

export const tokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    if ((c >= 0 && (c <= SPACE || /\s/u.test(String.fromCharCode(c)))) || comment(input)) return
    const { frame, lineStart, needsValue } = stack.context as Layout
    const [term, length] = scan(input, stack)
    if (c !== LEFT_BRACE && term !== terms.moduleKeyword && stack.canShift(terms.indent)) {
      input.acceptToken(frame && column(input) <= frame.column ? terms.emptyLayout : terms.indent)
      return
    }
    if (frame?.column) {
      const col = lineStart ? column(input) : Infinity
      const boundary =
        c < 0 ||
        c === RIGHT_PAREN ||
        c === RIGHT_BRACKET ||
        c === RIGHT_BRACE ||
        (c === COMMA && !stack.canShift(terms.comma)) ||
        ((term === terms.Bar ||
          term === terms.Range ||
          term === terms.BindArrow ||
          term === terms.Equals ||
          term === terms.Arrow ||
          term === terms.inKeyword ||
          term === terms.thenKeyword ||
          term === terms.elseKeyword ||
          term === terms.ofKeyword ||
          term === terms.whereKeyword) &&
          !stack.canShift(term))
      if (
        (col < frame.column && needsValue) ||
        ((col < frame.column || boundary) && stack.canShift(terms.dedent))
      ) {
        input.acceptToken(terms.dedent)
        return
      }
      if (col === frame.column && (needsValue || stack.canShift(terms.layoutSep))) {
        input.acceptToken(terms.layoutSep)
        return
      }
    }
    if (c === LEFT_BRACE) input.acceptToken(terms.OpenBrace, 1)
    else if (c === RIGHT_BRACE) input.acceptToken(terms.CloseBrace, 1)
    else if (length) input.acceptToken(term, length)
  },
  { contextual: true },
)
