import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR, ESCAPE, TICK } from './unicode.ts'

type Brace = { expression: boolean; parent?: Brace; hash: number }
type State = { last: string; brace?: Brace; pending: string[] }

function ch(input: InputStream, i = 0): string {
  const code = input.peek(i)
  return code < 0 ? '' : String.fromCharCode(code)
}

function change(state: State, name: string, input: InputStream, start: number, end: number): State {
  if (!name || name === 'Comment' || name === 'Pod') return state
  if (name === 'HeredocBody') return { ...state, pending: state.pending.slice(1) }
  if (name === 'HeredocMarker') {
    if (end <= start + 2) return state
    let marker = ''
    for (let i = start + 2; i < end; i++) marker += ch(input, i)
    return { ...state, last: name, pending: [...state.pending, marker] }
  }
  if (name === '{') {
    const key = ['Arrow', 'VariableName', ']', 'ValueClose'].includes(state.last)
    const expression = key || ['Operator', 'Builtin', ','].includes(state.last)
    const brace = {
      expression,
      parent: state.brace,
      hash: Math.imul(state.brace?.hash ?? 0, 31) + (expression ? 1 : 2),
    }
    return { ...state, brace, last: key ? 'KeyOpen' : name }
  }
  if (name === '}')
    return {
      ...state,
      brace: state.brace?.parent,
      last: state.brace?.expression ? 'ValueClose' : name,
    }
  return { ...state, last: name }
}

export const context: ContextTracker<State> = new ContextTracker<State>({
  start: { last: '', pending: [] },
  shift(state, term, stack, input) {
    return change(
      state,
      stack.parser.nodeSet.types[term]?.name ?? '',
      input,
      0,
      stack.pos - input.pos,
    )
  },
  reuse(state, node, _stack, input) {
    node.iterate({
      enter(n) {
        if (!n.node.firstChild) state = change(state, n.name, input, n.from, n.to)
      },
    })
    return state
  },
  hash(state) {
    let value = state.brace?.hash ?? 0
    for (const c of state.last + state.pending.join(LF))
      value = Math.imul(value, 31) + c.charCodeAt(0)
    return value * 0x10000
  },
})

const values = new Set([
  'ValueClose',
  'VariableName',
  'Identifier',
  'PropertyName',
  'Number',
  'String',
  'Command',
  'RegExp',
  'Readline',
  'HeredocMarker',
  'UpdateOp',
  ')',
  ']',
  '}',
])
const words = new Map<string, number>()

function register(term: number, list: string) {
  for (const word of list.split(' ')) words.set(word, term)
}
register(
  terms.Keyword,
  'if elsif else unless while until for foreach continue given when default do eval return last next redo goto exit require local our my state use no package sub BEGIN END CHECK INIT UNITCHECK __FILE__ __LINE__ __PACKAGE__ undef try catch finally class method field',
)
register(terms.Operator, 'and or xor not eq ne lt gt le ge cmp isa')
register(
  terms.Builtin,
  'print printf say sprintf split join push pop shift unshift splice reverse sort map grep keys values each exists delete defined length index rindex substr chomp chop uc lc ucfirst lcfirst abs int rand sqrt sin cos exp log time localtime sleep caller ref bless open close read write readline seek tell binmode select stat unlink rename chmod mkdir rmdir system exec fork wait scalar wantarray pack unpack ord chr hex oct pos quotemeta die warn',
)
const quotes = new Map([
  ['q', terms.String],
  ['qq', terms.String],
  ['qw', terms.String],
  ['qx', terms.Command],
  ['m', terms.RegExp],
  ['qr', terms.RegExp],
  ['s', terms.RegExp],
  ['y', terms.RegExp],
  ['tr', terms.RegExp],
])
const pairs = new Map([
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
  ['<', '>'],
])

function blank(input: InputStream, i: number) {
  while (/[ \t]/.test(ch(input, i))) i++
  return i
}

function skipWhitespace(input: InputStream, i: number) {
  while (/\s/.test(ch(input, i))) i++
  return i
}

function lineEnd(input: InputStream, i: number) {
  while (ch(input, i) && ch(input, i) !== LF) i++
  return i
}

function delimiter(input: InputStream, start: number) {
  let i = skipWhitespace(input, start)
  while (i > start && ch(input, i) === '#') i = skipWhitespace(input, lineEnd(input, i))
  return i
}

function section(input: InputStream, start: number, open: string) {
  const close = pairs.get(open) ?? open
  let depth = 1
  for (let i = start; ch(input, i); i++) {
    const c = ch(input, i)
    if (c === close) {
      if (--depth === 0) return i + 1
    } else if (c === ESCAPE && ch(input, i + 1)) i++
    else if (c === open) depth++
  }
  return -1
}

function quote(input: InputStream, start: number, word: string, term: number) {
  const open = ch(input, start)
  if (!open || /\s/.test(open)) return false
  let end = section(input, start + 1, open)
  if (end < 0) return false
  if (word === 's' || word === 'tr' || word === 'y') {
    if (pairs.has(open)) {
      const next = delimiter(input, end)
      if (!ch(input, next)) return false
      end = section(input, next + 1, ch(input, next))
    } else end = section(input, end, open)
    if (end < 0) return false
  }
  if (term === terms.RegExp) while (/[msixpoc-gualnrt]/.test(ch(input, end))) end++
  input.acceptToken(term, end)
  return true
}

function heredoc(input: InputStream) {
  const start = ch(input, 2) === '~' ? 3 : 2
  let i = blank(input, start)
  const c = ch(input, i)
  if (c === "'" || c === '"' || c === TICK) {
    i = section(input, i + 1, c)
    if (i < 0) return false
  } else {
    if (i !== start) return false
    if (c === ESCAPE) i++
    if (!/[a-z_]/i.test(ch(input, i))) return false
    while (/\w/.test(ch(input, i))) i++
  }
  input.acceptToken(terms.HeredocMarker, i)
  return true
}

function body(input: InputStream, marker: string) {
  const indent = marker.startsWith('~')
  const label = marker
    .slice(indent ? 1 : 0)
    .trimStart()
    .replaceAll(/^['"`\\]|['"`]$/g, '')
  let i = 0
  while (ch(input, i)) {
    const start = indent ? blank(input, i) : i
    const end = lineEnd(input, i)
    if (
      end - start - Number(ch(input, end - 1) === CR) === label.length &&
      label.split('').every((c, n) => ch(input, start + n) === c)
    ) {
      i = end
      break
    }
    i = end + Number(!!ch(input, end))
  }
  input.acceptToken(terms.HeredocBody, i || 1)
}
const operators = new Set(
  '... //= <<= >>= **= &&= ||= <=> == != <= >= => =~ !~ += -= *= /= %= .= &= |= ^= ** // && || << >> .. ~~ ::'.split(
    ' ',
  ),
)
export const perlTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const { last, pending } = stack.context as State
    const c = ch(input),
      next = ch(input, 1)
    if (!c) return
    const bol = input.peek(-1) < 0 || ch(input, -1) === LF
    if (bol && pending.length > 0) return body(input, pending[0])
    if (bol && c === '=' && /[a-z]/i.test(next)) {
      let i = 0
      do {
        const cut =
          ch(input, i) === '=' &&
          ch(input, i + 1) === 'c' &&
          ch(input, i + 2) === 'u' &&
          ch(input, i + 3) === 't' &&
          !/\w/.test(ch(input, i + 4))
        i = lineEnd(input, i)
        if (cut || !ch(input, i)) break
        i++
      } while (ch(input, i))
      return input.acceptToken(terms.Pod, i)
    }
    if (/[\s#(){}[\],;\d]/.test(c) || (c === '.' && /\d/.test(next))) return
    const operand = !values.has(last)
    if (c === "'" || c === '"' || c === TICK) {
      quote(input, 0, '', c === TICK ? terms.Command : terms.String)
      return
    }
    if (operand && c === '/' && quote(input, 0, '', terms.RegExp)) return
    if (operand && c === '-' && /[a-z]/i.test(next) && !/\w/.test(ch(input, 2)))
      return input.acceptToken(terms.Operator, 2)
    if (operand && c === '<') {
      if (next === '<' && heredoc(input)) return
      let i = 1
      while (/[\w$:\p{L}]/u.test(ch(input, i))) i++
      if (ch(input, i) === '>') return input.acceptToken(terms.Readline, i + 1)
    }
    if (c === '$' || c === '@' || (operand && c === '%' && /[\w$+\-{]/.test(next))) {
      let i = c === '$' && next === '#' ? 2 : 1
      if (ch(input, i) === '^' && ch(input, i + 1)) i += 2
      else if (/[\w:\p{L}]/u.test(ch(input, i))) {
        while (
          /[\w'\p{L}]/u.test(ch(input, i)) ||
          (ch(input, i) === ':' && ch(input, i + 1) === ':')
        )
          i += ch(input, i) === ':' ? 2 : 1
      } else if (
        c === '$' &&
        !/[\s{]/.test(ch(input, i)) &&
        ch(input, i) &&
        !(ch(input, i) === '$' && /\w/.test(ch(input, i + 1)))
      )
        i++
      return input.acceptToken(terms.VariableName, i)
    }
    if (/[_\p{L}]/iu.test(c)) {
      let word = ''
      while (
        /[\w\p{L}]/u.test(ch(input, word.length)) ||
        (ch(input, word.length) === ':' && ch(input, word.length + 1) === ':')
      )
        word += ch(input, word.length) === ':' ? '::' : ch(input, word.length)
      const n = word.length
      const pos = skipWhitespace(input, n)
      const after = ch(input, pos)
      if (
        last === 'Arrow' ||
        (after === '=' && ch(input, pos + 1) === '>') ||
        (last === 'KeyOpen' && after === '}')
      )
        return input.acceptToken(terms.PropertyName, n)
      if (last === 'Sub' || last === 'Import' || last === 'Package')
        return input.acceptToken(terms.Identifier, n)
      if (word === '__DATA__' || word === '__END__') {
        let i = n
        while (ch(input, i)) i++
        return input.acceptToken(terms.Data, i)
      }
      const kind = quotes.get(word)
      if (kind && quote(input, delimiter(input, n), word, kind)) return
      let term = words.get(word) ?? terms.Identifier
      if (after === ':' && ch(input, pos + 1) !== ':' && ['', ';', '{', '}'].includes(last))
        return input.acceptToken(terms.Label, pos + 1)
      if (word === 'sub' && after !== ';') term = terms.Sub
      if (word === 'package') term = terms.Package
      if (word === 'use' || word === 'no') term = terms.Import
      if (/^(?:my|our|state)$/.test(word) && /[$@%(]/.test(after)) term = terms.Declaration
      if (['', ';', '{', '}', 'Label'].includes(last) && after === '(') {
        if (/^(?:if|elsif|unless)$/.test(word)) term = terms.If
        if (word === 'while' || word === 'until') term = terms.While
      }
      if (
        (word === 'for' || word === 'foreach') &&
        ['', ';', '{', '}', 'Label'].includes(last) &&
        (after === '(' ||
          after === '$' ||
          (after === 'm' && ch(input, pos + 1) === 'y' && /\s/.test(ch(input, pos + 2))))
      )
        term = terms.For
      if ((word === 'do' || word === 'eval') && ch(input, delimiter(input, n)) === '{')
        term = word === 'do' ? terms.Do : terms.Eval
      if (/^(?:while|until|if|unless|for|foreach)$/.test(word) && stack.canShift(terms.Modifier))
        term = terms.Modifier
      if (word === 'x' && !operand) term = terms.Operator
      return input.acceptToken(term, n)
    }
    const pair = c + next
    if (pair === '->') return input.acceptToken(terms.Arrow, 2)
    if (pair === '++' || pair === '--') return input.acceptToken(terms.UpdateOp, 2)
    if (/[!%&*+\-./:<=>?^|~\\]/.test(c))
      input.acceptToken(
        terms.Operator,
        ch(input, 2) && operators.has(pair + ch(input, 2)) ? 3 : operators.has(pair) ? 2 : 1,
      )
  },
  { contextual: true },
)
