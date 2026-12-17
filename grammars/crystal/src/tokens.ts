import { ContextTracker, ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  EOF,
  LF,
  CR,
  SPACE,
  TAB,
  BACKSLASH,
  SLASH,
  PERCENT,
  BACKTICK,
  LESS,
  OPEN,
  CLOSE,
  COLON,
  DOT,
  PAREN,
  BRACKET,
  HASH,
  QUOTE,
} from './unicode.ts'

const keywords = new Map<string, number>([
  ['fun', terms.funKeyword],
  ['def', terms.defKeyword],
  ['class', terms.classKeyword],
  ['struct', terms.classKeyword],
  ['union', terms.classKeyword],
  ['module', terms.moduleKeyword],
  ['enum', terms.enumKeyword],
  ['lib', terms.libKeyword],
  ['annotation', terms.annotationKeyword],
  ['macro', terms.macroKeyword],
  ['if', terms.ifKeyword],
  ['unless', terms.ifKeyword],
  ['while', terms.loopKeyword],
  ['until', terms.loopKeyword],
  ['case', terms.caseKeyword],
  ['select', terms.selectKeyword],
  ['begin', terms.beginKeyword],
  ['do', terms.doKeyword],
  ['end', terms.End],
  ['nil', terms.Nil],
  ['true', terms.Bool],
  ['false', terms.Bool],
  ['self', terms.Self],
])
for (const name of 'abstract alias as as? break else elsif ensure extend for forall in include instance_sizeof is_a? next nil? of offsetof out pointerof private protected require rescue responds_to? return sizeof super then type typeof uninitialized when with yield __FILE__ __DIR__ __LINE__ __END_LINE__'.split(
  ' ',
))
  keywords.set(name, terms.Keyword)

function char(input: InputStream, offset: number): string {
  return String.fromCharCode(input.peek(offset))
}

interface Heredoc {
  label: string
  raw: boolean
}

interface Frame {
  kind: 'full' | 'raw' | 'words' | 'regex' | 'heredoc' | 'interpolation'
  open: number
  close: number
  label: string
  pending: readonly Heredoc[]
  depth: number
  parent: Frame | null
  hash: number
}

interface Context {
  frame: Frame | null
  pending: readonly Heredoc[]
  continued: boolean
  depth: number
  literalEnd: number
}

const contextual = { contextual: true }

function getContext(stack: Stack): Context {
  return stack.context as Context
}

function hashText(hash: number, text: string): number {
  for (const item of text) hash = (hash * 31 + item.codePointAt(0)!) % 0x7fffffff
  return hash
}

function hashHeredocs(hash: number, pending: readonly Heredoc[]): number {
  hash %= 0x7fffffff
  for (const { label, raw } of pending) hash = hashText(hash, `${raw ? "'" : '"'}${label}\n`)
  return hash
}

function push(context: Context, frame: Pick<Frame, 'kind' | 'open' | 'close' | 'label'>): Context {
  const { depth, frame: parent } = context
  const pending = frame.kind === 'heredoc' ? context.pending.slice(1) : context.pending
  const key = `${frame.kind} ${frame.open} ${frame.close} ${frame.label}\n`
  const hash = hashHeredocs(hashText(parent?.hash ?? 1, key), pending)
  const inner = frame.kind === 'heredoc' || frame.kind === 'interpolation' ? [] : context.pending
  return { ...context, pending: inner, frame: { ...frame, pending, depth, parent, hash } }
}

const pairs = new Map([
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
  ['<', '>'],
  ['|', '|'],
])

const percentKinds = new Map<string, Frame['kind']>([
  ['q', 'raw'],
  ['w', 'words'],
  ['i', 'words'],
  ['r', 'regex'],
])

function pushDelimiter(context: Context, input: InputStream): Context {
  let i = 0
  let kind: Frame['kind'] = 'full'
  const first = char(input, 0)
  if (first === ':') i = 1
  else if (first === '/') kind = 'regex'
  else if (first === '%') {
    const type = char(input, 1)
    i = /[a-z]/i.test(type) ? 2 : 1
    kind = percentKinds.get(type) ?? 'full'
  }
  const open = input.peek(i)
  const close = (pairs.get(char(input, i)) ?? char(input, i)).charCodeAt(0)
  return push(context, { kind, open: open === close ? EOF : open, close, label: '' })
}

function readHeredoc(input: InputStream, offset = 0): (Heredoc & { length: number }) | null {
  const at = (i: number) => char(input, offset + i)
  if (at(0) !== '<' || at(1) !== '<' || at(2) !== '-') return null
  const raw = at(3) === "'"
  let i = raw ? 4 : 3
  let label = ''
  while (raw ? !/['\r\n]/.test(at(i)) : /[\w\u{80}-\u{FEFE}]/u.test(at(i))) {
    if (input.peek(offset + i) === EOF) return null
    label += at(i++)
  }
  if (!label || /^\d/.test(label) || (raw && at(i++) !== "'")) return null
  return { label, raw, length: i }
}

const startTerms = new Set([
  terms.StringStart,
  terms.symbolStart,
  terms.regexStart,
  terms.percentStart,
  terms.commandStart,
])

const blockTerms = new Set([
  terms.defKeyword,
  terms.classKeyword,
  terms.moduleKeyword,
  terms.enumKeyword,
  terms.libKeyword,
  terms.annotationKeyword,
  terms.macroKeyword,
  terms.ifKeyword,
  terms.loopKeyword,
  terms.caseKeyword,
  terms.selectKeyword,
  terms.beginKeyword,
  terms.doKeyword,
  terms.funKeyword,
  terms.End,
])

function endsToken(input: InputStream, i: number, term: number, frame: Frame | null): boolean {
  if (term === terms.nestOpen) return input.peek(i) === frame?.open
  if (term === terms.nestClose) return input.peek(i) === frame?.close
  return /\w/.test(char(input, i))
}

const literalEndTerms = new Set([terms.Quote, terms.Symbol, terms.GlobalVariable])

function depthChange(term: number): number {
  if (term === terms.End || term === terms.nestClose) return -1
  return term === terms.nestOpen || blockTerms.has(term) ? 1 : 0
}

export const trackContext: ContextTracker<Context> = new ContextTracker<Context>({
  start: { frame: null, pending: [], continued: false, depth: 0, literalEnd: -1 },
  shift: (context, term, stack, input) => {
    if (literalEndTerms.has(term)) context = { ...context, literalEnd: stack.pos }
    if (term === terms.lineContinuation) return { ...context, continued: true }
    if (context.continued) context = { ...context, continued: false }
    const { frame, pending } = context
    const change = depthChange(term)
    if (change !== 0 && !endsToken(input, stack.pos - input.pos - 1, term, frame)) return context
    if (change !== 0) return { ...context, depth: context.depth + change }
    if (startTerms.has(term) && /[%:/"`]/.test(char(input, 0))) return pushDelimiter(context, input)
    if (term === terms.InterpolationStart && input.next === HASH)
      return push(context, { kind: 'interpolation', open: EOF, close: EOF, label: '' })
    if (term === terms.Quote && frame && input.next === frame.close)
      return { ...context, frame: frame.parent }
    if (term === terms.HeredocStart) {
      const heredoc = readHeredoc(input)
      return heredoc ? { ...context, pending: [...pending, heredoc] } : context
    }
    if (term === terms.heredocBodyStart && pending.length > 0 && input.peek(-1) === LF) {
      const { label, raw } = pending[0]
      return push(context, { kind: 'heredoc', open: EOF, close: raw ? 1 : 0, label })
    }
    if (term === terms.HeredocEnd && frame?.kind === 'heredoc')
      return { ...context, frame: frame.parent, pending: frame.pending }
    return context
  },
  reduce: (context, term) => {
    if (term !== terms.Interpolation) return context
    let { frame } = context
    while (frame && frame.kind !== 'interpolation') frame = frame.parent
    if (!frame) return context
    const { parent, pending, depth } = frame
    return { ...context, frame: parent, pending, depth }
  },
  reuse: (context, node, stack, input) => {
    let { pending, depth, literalEnd } = context
    const start = stack.pos - node.length - input.pos
    node.iterate({
      enter: ({ type, from, to }) => {
        if (to === node.length && literalEndTerms.has(type.id)) literalEnd = stack.pos
        if (type.id === terms.Interpolation) return false
        if (type.id === terms.HeredocBody) {
          pending = pending.slice(1)
          return false
        }
        if (type.id === terms.HeredocStart) {
          const heredoc = readHeredoc(input, start + from)
          if (heredoc) pending = [...pending, heredoc]
        }
        depth += depthChange(type.id)
      },
    })
    return { ...context, pending, depth, literalEnd, continued: false }
  },
  hash: ({ frame, pending, continued, depth }) => {
    return (
      hashHeredocs((frame?.hash ?? 1) * 62 + depth * 2 + (continued ? 1 : 0), pending) * 0x10000
    )
  },
})

export const heredocs: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (getContext(stack).pending.length > 0 && input.next !== EOF && input.peek(-1) === LF) {
    input.acceptToken(terms.heredocBodyStart, 0)
    return
  }
  if (input.next !== BACKSLASH) return
  let i = input.peek(1) === CR ? 2 : 1
  if (input.peek(i++) !== LF) return
  while (input.peek(i) === SPACE || input.peek(i) === TAB) i++
  input.acceptToken(terms.lineContinuation, i)
}, contextual)

function heredocEnd(input: InputStream, label: string): number {
  let i = 0
  while (input.peek(i) === SPACE || input.peek(i) === TAB) i++
  for (const item of label) if (char(input, i++) !== item) return 0
  const next = input.peek(i)
  return next === EOF || next === LF || (next === CR && input.peek(i + 1) === LF) ? i : 0
}

export const content: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const { frame } = getContext(stack)
  if (!frame || input.next === EOF || !stack.canShift(terms.StringContent)) return
  const { kind, open, close } = frame
  const heredoc = kind === 'heredoc'
  const plain = kind === 'raw' || (heredoc && close === 1)
  const interpolated = !plain && kind !== 'words'
  if (heredoc) {
    const end = input.peek(-1) === LF ? heredocEnd(input, frame.label) : 0
    if (end > 0) {
      input.acceptToken(terms.HeredocEnd, end)
      return
    }
  } else if (input.next === close) {
    if (stack.canShift(terms.nestClose)) {
      input.acceptToken(terms.nestClose, 1)
      return
    }
    let end = 1
    if (kind === 'regex') while (/[imsx]/.test(char(input, end))) end++
    input.acceptToken(terms.Quote, end)
    return
  } else if (input.next === open) {
    input.acceptToken(terms.nestOpen, 1)
    return
  }
  for (let i = 0; ; i++) {
    const next = input.peek(i)
    const after = input.peek(i + 1)
    const delimiter = !heredoc && (next === close || next === open)
    const escape =
      next === BACKSLASH &&
      !plain &&
      after !== EOF &&
      (interpolated || /[\s\\()[\]{}<>|]/.test(char(input, i + 1)))
    const interpolation = interpolated && next === HASH && after === OPEN
    if (next === EOF || delimiter || escape || interpolation) {
      if (i > 0) input.acceptToken(terms.StringContent, i)
      else if (escape) input.acceptToken(terms.Escape, 2)
      else if (interpolation) input.acceptToken(terms.InterpolationStart, 2)
      return
    }
    if (next === LF) {
      input.acceptToken(terms.StringContent, i + 1)
      return
    }
  }
}, contextual)

function previous(input: InputStream, stack: Stack): number {
  let { continued } = getContext(stack)
  let i = -1
  while (true) {
    const next = input.peek(i)
    if (next === SPACE || next === TAB) i--
    else if (continued && next === LF) {
      continued = false
      i -= input.peek(i - 1) === CR ? 3 : 2
    } else return i
  }
}

function before(input: InputStream, i: number, word: string): boolean {
  for (let j = word.length - 1; j >= 0; j--, i--) if (char(input, i) !== word[j]) return false
  return !/\w/.test(char(input, i))
}

function wordBefore(input: InputStream, i: number): string {
  let word = ''
  if (/[?!]/.test(char(input, i))) word = char(input, i--)
  while (/[\w\u{80}-\u{FEFE}]/u.test(char(input, i))) word = char(input, i--) + word
  return /[.@$:%]/.test(char(input, i)) && input.peek(i - 1) !== DOT ? `.${word}` : word
}

function startsExpression(input: InputStream, stack: Stack, i: number): boolean {
  if (input.pos + i + 1 === getContext(stack).literalEnd) return false
  if (input.peek(i) === EOF || /[\n;({[=,:|&+\-*><%~^]/.test(char(input, i))) return true
  return /[?!]/.test(char(input, i)) && !/[\w)\]}"'?]/.test(char(input, i - 1))
}

const conditionPrefixes = new Set(['then', 'else', 'do', 'begin', 'ensure'])
const regexPrefixes = new Set(
  'when in if unless elsif while until case then else do begin ensure return break next yield'.split(
    ' ',
  ),
)

function startsRegex(input: InputStream, stack: Stack, i: number): boolean {
  if (startsExpression(input, stack, i)) return true
  const word = wordBefore(input, i)
  if (regexPrefixes.has(word)) return true
  if (i === -1 || !/^\.?[a-z_]\w*[?!]?$/.test(word) || keywords.has(word)) return false
  if (word.startsWith('.') && char(input, i - word.length + 1) !== '.') return false
  if (/[\s=/]/.test(char(input, 1))) return false
  for (let j = 1; input.peek(j) !== LF && input.peek(j) !== EOF; j++) {
    if (input.peek(j) === SLASH) return true
    if (input.peek(j) === BACKSLASH) j++
  }
  return false
}

const conditionTerms = new Set([terms.ifKeyword, terms.loopKeyword, terms.caseKeyword])

function isExternalName(input: InputStream, i: number, length: number, token: number): boolean {
  if (!/[(,]/.test(char(input, i)) || input.peek(length) !== SPACE) return false
  let j = length + 1
  if (!/[a-z_]/.test(char(input, j))) return false
  while (/\w/.test(char(input, j))) j++
  while (input.peek(j) === SPACE) j++
  if (/[,)]/.test(char(input, j))) return true
  if (input.peek(j) === COLON) return input.peek(j + 1) === SPACE
  return char(input, j) === '=' && !conditionTerms.has(token)
}

function isAnnotated(input: InputStream, i: number, length: number, token: number): boolean {
  if (token === terms.Bool || token === terms.Nil) return false
  if (char(input, i) === '?' && char(input, i - 1) === ' ') return false
  if (![SPACE, COLON, SPACE].every((item, j) => input.peek(length + j) === item)) return false
  if (token !== terms.End) return true
  while (/\s/.test(char(input, i))) i--
  return (
    /[(,]/.test(char(input, i)) ||
    /^(?:class_)?(?:getter|property|setter)[?!]?$/.test(wordBefore(input, i))
  )
}

function nameTerm(input: InputStream, i: number): number {
  if (before(input, i, 'def')) return terms.MethodName
  if (input.peek(-1) !== DOT || input.peek(-2) === DOT) return -1
  let j = -2
  while (/[\w:]/.test(char(input, j))) j--
  return input.peek(j) === SPACE && before(input, j - 1, 'def')
    ? terms.MethodName
    : terms.PropertyName
}

export const names: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next === EOF || !/[a-z_\u{80}-\u{FEFE}]/iu.test(char(input, 0))) return
  let word = char(input, 0)
  while (/[\w\u{80}-\u{FEFE}]/u.test(char(input, word.length))) word += char(input, word.length)
  if (
    /[?!]/.test(char(input, word.length)) &&
    char(input, word.length + 1) !== '=' &&
    !/^[A-Z]/.test(word)
  )
    word += char(input, word.length)
  const i = previous(input, stack)
  let token = keywords.get(word)
  if (input.peek(-1) === DOT && input.peek(-2) !== DOT) token = nameTerm(input, i)
  else if (input.peek(word.length) === COLON && input.peek(word.length + 1) !== COLON)
    token = terms.PropertyName
  else if ((before(input, i, 'def') || before(input, i, 'fun')) && word !== 'self')
    token = terms.MethodName
  else if (
    token &&
    token !== terms.Self &&
    ((word === 'module' && /[(,]/.test(char(input, i))) ||
      before(input, i, 'getter') ||
      before(input, i, 'property') ||
      before(input, i, 'setter') ||
      (blockTerms.has(token) && isExternalName(input, i, word.length, token)) ||
      isAnnotated(input, i, word.length, token))
  )
    token = terms.VariableName
  else if (word === 'union' && !/[A-Z{]/.test(char(input, word.length + 1)))
    token = terms.VariableName
  else if (token === terms.defKeyword && before(input, i, 'abstract')) token = terms.Keyword
  else if (
    token === terms.ifKeyword &&
    !startsExpression(input, stack, i) &&
    !conditionPrefixes.has(wordBefore(input, i))
  )
    token = terms.Keyword
  else if (!token) {
    if (/^[A-Z]/.test(word)) token = terms.TypeName
    else if (input.peek(word.length) === PAREN || before(input, i, 'macro'))
      token = terms.MethodName
    else token = terms.VariableName
  }
  input.acceptToken(token, word.length)
}, contextual)

const operatorMethods =
  '[]= []? [] <=> === == =~ != !~ << <= < >> >= > &** &+ &- &* & ** * // / + - % ^ | ~ ! `'.split(
    ' ',
  )

function operatorLength(input: InputStream, offset: number): number {
  const matches = (operator: string) => {
    return [...operator].every((item, i) => char(input, offset + i) === item)
  }
  return operatorMethods.find(matches)?.length ?? 0
}

export const literals: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (/[\w\s]/.test(char(input, 0))) return
  const i = previous(input, stack)
  const name = nameTerm(input, i)
  const length = name < 0 ? 0 : operatorLength(input, 0)
  if (length > 0) {
    input.acceptToken(name, length)
    return
  }
  switch (input.next) {
    case QUOTE:
      input.acceptToken(terms.StringStart, 1)
      break
    case BRACKET:
      if (/[\w?!\])}"']/.test(char(input, -1))) input.acceptToken(terms.IndexStart, 1)
      break
    case OPEN:
      if (input.peek(1) === OPEN) input.acceptToken(terms.MacroOpen, 2)
      else if (input.peek(1) === PERCENT) input.acceptToken(terms.MacroStart, 2)
      break
    case PERCENT: {
      if (input.peek(1) === CLOSE) {
        input.acceptToken(terms.MacroEnd, 2)
        return
      }
      const kind = char(input, 1)
      const start = /[qQwixr]/.test(kind) ? 2 : 1
      if (!pairs.has(char(input, start))) return
      const term =
        kind === 'r' ? terms.regexStart : kind === 'x' ? terms.commandStart : terms.percentStart
      input.acceptToken(term, start + 1)
      break
    }
    case BACKTICK:
      input.acceptToken(terms.commandStart, 1)
      break
    case SLASH:
      if (startsRegex(input, stack, i)) input.acceptToken(terms.regexStart, 1)
      break
    case COLON: {
      if (/[\w:"'?!)\]}]/.test(char(input, -1))) return
      const symbol = operatorLength(input, 1)
      if (input.peek(1) === QUOTE) input.acceptToken(terms.symbolStart, 2)
      else if (symbol > 0) input.acceptToken(terms.Symbol, symbol + 1)
      break
    }
    case LESS: {
      const heredoc = readHeredoc(input)
      if (heredoc) input.acceptToken(terms.HeredocStart, heredoc.length)
    }
  }
}, contextual)
