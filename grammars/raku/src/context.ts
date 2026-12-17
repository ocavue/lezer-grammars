import { ContextTracker, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { Flag, readString, readWordQuote, readWords, type Quote } from './quotes.ts'
import { char, identifierEnd, symbol } from './scan.ts'

/**
 * What the previous token lets the next token be.
 */
export const Expect = {
  Term: 0,
  Operator: 1,
  Start: 2,
  Closed: 3,
  Call: 4,
  Name: 5,
  Method: 6,
  RoutineName: 7,
  RegexName: 8,
  TypeName: 9,
  Defined: 10,
  Declared: 11,
  Body: 12,
  Where: 13,
  Trait: 14,
  Module: 15,
  Modifier: 16,
  Traited: 17,
  Paired: 18,
} as const

export const Kind = {
  Code: 0,
  Block: 1,
  Signature: 2,
  Subscript: 3,
  Interpolation: 4,
  Arguments: 5,
  Statement: 6,
  String: 7,
  Heredoc: 8,
  Regex: 9,
  Group: 10,
  Assertion: 11,
  Class: 12,
} as const

/**
 * The kind of declaration whose body is still to come.
 */
export const Header = {
  None: 0,
  Body: 1,
  Regex: 2,
  Pointy: 3,
} as const

export interface Frame {
  from: number
  kind: number
  open: string
  close: string
  count: number
  flags: number
  label: string
  expect: number
  header: number
  parent: Frame | null
  hash: number
}

interface Heredoc {
  label: string
  flags: number
}

export interface Context {
  frame: Frame | null
  expect: number
  header: number
  heredocs: readonly Heredoc[]
  hash: number
}

const HASH_LIMIT = 0x7f_ff_ff_ff
const TERM_BASE = 0x1_00_00

function mix(hash: number, value: number): number {
  return (hash * 31 + value) % HASH_LIMIT
}

function mixText(hash: number, value: string): number {
  for (let i = 0; i < value.length; i++) hash = mix(hash, value.charCodeAt(i))
  return hash
}

function create(
  frame: Frame | null,
  expect: number,
  header: number,
  heredocs: readonly Heredoc[],
): Context {
  let hash = mix(mix(frame?.hash ?? 7, expect), header)
  for (const { label, flags } of heredocs) hash = mixText(mix(hash, flags), `${label}\n`)
  return { frame, expect, header, heredocs, hash }
}

function update(context: Context, expect: number, header = context.header): Context {
  if (context.expect === expect && context.header === header) return context
  return create(context.frame, expect, header, context.heredocs)
}

interface Opening {
  kind: number
  open?: string
  close: string
  count?: number
  flags?: number
  label?: string
}

function push(context: Context, from: number, opening: Opening, expect: number): Context {
  const { kind, open = '', close, count = 1, flags = 0, label = '' } = opening
  const { frame: parent, expect: savedExpect, header } = context
  let hash = mix(mix(mix(parent?.hash ?? 7, kind), savedExpect), header)
  hash = mixText(mix(mix(hash, count), flags), `${open}${close}${label}`)
  const frame = {
    from,
    kind,
    open,
    close,
    count,
    flags,
    label,
    expect: savedExpect,
    header,
    parent,
    hash,
  }
  return create(frame, expect, Header.None, context.heredocs)
}

const expectations = new Map<number, number>([
  [terms.semicolon, Expect.Start],
  [terms.statementEnd, Expect.Start],
  [terms.comma, Expect.Term],
  [terms.dot, Expect.Method],
  [terms.assignDot, Expect.Method],
  [terms.bang, Expect.Method],
  [terms.colon, Expect.Term],
  [terms.pairColon, Expect.Term],
  [terms.signatureColon, Expect.Declared],
  [terms.Arrow, Expect.Term],
  [terms.Keyword, Expect.Term],
  [terms.declareKeyword, Expect.Declared],
  [terms.typeKeyword, Expect.TypeName],
  [terms.packageKeyword, Expect.TypeName],
  [terms.routineKeyword, Expect.RoutineName],
  [terms.regexKeyword, Expect.RegexName],
  [terms.useKeyword, Expect.Module],
  [terms.blockKeyword, Expect.Body],
  [terms.traitKeyword, Expect.Trait],
  [terms.whereKeyword, Expect.Where],
  [terms.ControlKeyword, Expect.Term],
  [terms.ifKeyword, Expect.Term],
  [terms.elseKeyword, Expect.Body],
  [terms.loopKeyword, Expect.Body],
  [terms.givenKeyword, Expect.Term],
  [terms.whenKeyword, Expect.Body],
  [terms.callKeyword, Expect.Call],
  [terms.Label, Expect.Start],
  [terms.VariableName, Expect.Operator],
  [terms.InstanceVariable, Expect.Operator],
  [terms.SpecialVariable, Expect.Operator],
  [terms.Identifier, Expect.Name],
  [terms.termName, Expect.Operator],
  [terms.FunctionName, Expect.Operator],
  [terms.callName, Expect.Call],
  [terms.MethodName, Expect.Operator],
  [terms.PropertyName, Expect.Operator],
  [terms.PairName, Expect.Paired],
  [terms.TypeName, Expect.Operator],
  [terms.moduleName, Expect.Call],
  [terms.TypeSmiley, Expect.Operator],
  [terms.traitName, Expect.Traited],
  [terms.traitType, Expect.Traited],
  [terms.RoutineName, Expect.Defined],
  [terms.RegexName, Expect.Defined],
  [terms.TypeDefinition, Expect.Defined],
  [terms.VariableDefinition, Expect.Operator],
  [terms.Number, Expect.Operator],
  [terms.Version, Expect.Operator],
  [terms.Boolean, Expect.Operator],
  [terms.Null, Expect.Operator],
  [terms.Self, Expect.Operator],
  [terms.Constant, Expect.Operator],
  [terms.Whatever, Expect.Operator],
  [terms.Operator, Expect.Term],
  [terms.postfixOperator, Expect.Operator],
  [terms.OperatorKeyword, Expect.Term],
  [terms.StringContent, Expect.Term],
  [terms.Escape, Expect.Term],
  [terms.RegexText, Expect.Term],
  [terms.RegexOperator, Expect.Term],
  [terms.RegexModifier, Expect.Modifier],
  [terms.AssertionName, Expect.Operator],
  [terms.CharacterProperty, Expect.Operator],
  [terms.ClassContent, Expect.Term],
])

const headers = new Map<number, number>([
  [terms.packageKeyword, Header.Body],
  [terms.routineKeyword, Header.Body],
  [terms.regexKeyword, Header.Regex],
  [terms.Arrow, Header.Pointy],
  [terms.semicolon, Header.None],
  [terms.statementEnd, Header.None],
])

const openings = new Map<number, readonly [Opening, number]>([
  [terms.blockOpen, [{ kind: Kind.Block, close: '}' }, Expect.Start]],
  [terms.whereOpen, [{ kind: Kind.Block, close: '}' }, Expect.Start]],
  [terms.hashOpen, [{ kind: Kind.Block, close: '}' }, Expect.Term]],
  [terms.subscriptBrace, [{ kind: Kind.Subscript, close: '}' }, Expect.Term]],
  [terms.interpolationOpen, [{ kind: Kind.Interpolation, close: '}' }, Expect.Start]],
  [terms.parenOpen, [{ kind: Kind.Code, close: ')' }, Expect.Start]],
  [terms.argsOpen, [{ kind: Kind.Subscript, close: ')' }, Expect.Term]],
  [terms.signatureOpen, [{ kind: Kind.Signature, close: ')' }, Expect.Term]],
  [terms.signatureBracket, [{ kind: Kind.Signature, close: ']' }, Expect.Term]],
  [terms.bracketOpen, [{ kind: Kind.Code, close: ']' }, Expect.Term]],
  [terms.subscriptOpen, [{ kind: Kind.Subscript, close: ']' }, Expect.Term]],
  [terms.statementColon, [{ kind: Kind.Statement, close: ';' }, Expect.Start]],
  [terms.regexOpen, [{ kind: Kind.Regex, close: '}' }, Expect.Term]],
  [terms.groupOpen, [{ kind: Kind.Group, close: ']' }, Expect.Term]],
  [terms.captureOpen, [{ kind: Kind.Group, close: ')' }, Expect.Term]],
  [terms.assertionOpen, [{ kind: Kind.Assertion, close: '>' }, Expect.Term]],
  [terms.classOpen, [{ kind: Kind.Class, close: ']' }, Expect.Term]],
])

const quoteStarts = new Set([
  terms.stringStart,
  terms.wordsStart,
  terms.regexStart,
  terms.rawRegexStart,
  terms.substitutionStart,
  terms.transliterationStart,
])

const markers = new Set([
  terms.argumentColon,
  terms.nestOpen,
  terms.regexMiddle,
  terms.stringMiddle,
])

const bracketClosers = new Set([
  terms.parenClose,
  terms.bracketClose,
  terms.braceClose,
  terms.assertionClose,
])

const quoteClosers = new Set([terms.stringEnd, terms.regexEnd, terms.nestClose, terms.HeredocEnd])

function readQuote(input: InputStream, start: number): Quote | null {
  const end = identifierEnd(input, start)
  if (end > start) return readWordQuote(input, start, end)
  if (char(input, start) === '/') {
    const quote = { open: '/', close: '/', count: 1, flags: 0, label: '' }
    return { ...quote, term: terms.regexStart, end: start + 1 }
  }
  return readString(input, start) ?? readWords(input, start)
}

function pop(context: Context, frame: Frame, expect: number): Context {
  return create(frame.parent, expect, frame.header, context.heredocs)
}

function isQuote(kind: number): boolean {
  return kind === Kind.String || kind === Kind.Heredoc || kind === Kind.Regex
}

function closeBracket(context: Context, close: string): Context {
  let { frame } = context
  while (frame && !isQuote(frame.kind) && frame.close !== close) frame = frame.parent
  if (!frame || frame.close !== close) return update(context, Expect.Operator)
  const isBlock = frame.kind === Kind.Block || frame.kind === Kind.Regex
  if (frame.kind === Kind.Interpolation) return pop(context, frame, Expect.Term)
  const parent = frame.parent?.kind ?? Kind.Code
  if (frame.kind === Kind.Arguments && frame.parent) {
    return pop(pop(context, frame, Expect.Term), frame.parent, Expect.Term)
  }
  if (parent >= Kind.Regex) {
    return pop(context, frame, parent === Kind.Assertion ? Expect.Operator : Expect.Term)
  }
  return pop(context, frame, isBlock ? Expect.Closed : Expect.Operator)
}

function closeQuote(context: Context, term: number): Context {
  let { frame } = context
  while (frame && frame.kind < Kind.String) frame = frame.parent
  if (!frame) return context
  if (term === terms.HeredocEnd) return pop(context, frame, frame.expect)
  return pop(context, frame, term === terms.nestClose ? Expect.Term : Expect.Operator)
}

function openQuote(context: Context, from: number, quote: Quote): Context {
  const isPattern = quote.term === terms.regexStart || quote.term === terms.substitutionStart
  const kind = isPattern ? Kind.Regex : Kind.String
  return push(context, from, { ...quote, kind }, Expect.Term)
}

/**
 * Applies one token that starts at `offset` from the input position.
 */
function advance(
  context: Context,
  term: number,
  input: InputStream,
  offset: number,
  length: number,
): Context {
  const from = input.pos + offset
  if (term === terms.heredocBodyStart) {
    const [heredoc, ...rest] = context.heredocs
    if (!heredoc) return context
    const next = create(context.frame, context.expect, context.header, rest)
    return push(next, from - 1, { kind: Kind.Heredoc, close: '', ...heredoc }, Expect.Term)
  }
  if (length === 0 && term !== terms.statementEnd) return context
  const opening = openings.get(term)
  if (opening) {
    const isBody = term === terms.blockOpen || term === terms.regexOpen
    const outer = isBody && context.header > 0 ? update(context, context.expect, 0) : context
    return push(outer, from, opening[0], opening[1])
  }
  if (bracketClosers.has(term)) return closeBracket(context, char(input, offset))
  if (quoteClosers.has(term)) return closeQuote(context, term)
  if (quoteStarts.has(term)) {
    const quote = readQuote(input, offset)
    return quote ? openQuote(context, from, quote) : context
  }
  const { frame } = context
  switch (term) {
    case terms.argumentColon:
      return push(context, from, { kind: Kind.Arguments, close: '>' }, Expect.Term)
    case terms.nestOpen:
      return frame
        ? push(
            context,
            from,
            { ...frame, kind: Kind.String, flags: frame.flags | Flag.Nested },
            Expect.Term,
          )
        : context
    case terms.regexMiddle:
    case terms.stringMiddle: {
      if (!frame) return context
      const open = symbol(input, offset + length - 1)
      const flags = term === terms.regexMiddle ? Flag.Interpolate : frame.flags & ~Flag.Middle
      const opening = { kind: Kind.String, open, close: frame.close, count: frame.count, flags }
      return push(pop(context, frame, frame.expect), frame.from, opening, Expect.Term)
    }
    case terms.HeredocStart: {
      const quote = readQuote(input, offset)
      if (!quote) return context
      const heredocs = [...context.heredocs, { label: quote.label, flags: quote.flags }]
      return create(frame, Expect.Operator, context.header, heredocs)
    }
    case terms.semicolon:
    case terms.statementEnd:
      if (frame?.kind === Kind.Statement) return pop(context, frame, Expect.Term)
      break
  }
  const expect = expectations.get(term)
  if (expect === undefined) return context
  return update(context, expect, headers.get(term) ?? context.header)
}

function dropFrames(context: Context, from: number): Context {
  while (context.frame && context.frame.from >= from) {
    context = pop(context, context.frame, context.expect)
  }
  return context
}

const named = new Set<number>(Object.values(terms))

export const context: ContextTracker<Context> = new ContextTracker<Context>({
  start: create(null, Expect.Start, Header.None, []),
  shift(current, term, stack, input) {
    return advance(current, term, input, 0, stack.pos - input.pos)
  },
  reduce(current, term, _stack, input) {
    if (!named.has(term)) return current
    return dropFrames(current, term === terms.HeredocBody ? input.pos - 1 : input.pos)
  },
  reuse(current, node, _stack, input) {
    node.iterate({
      enter({ type, from, to }) {
        if (type.isError) return false
        const term = type.id === terms.HeredocBody ? terms.heredocBodyStart : type.id
        current = advance(current, term, input, from, to - from)
        return true
      },
      leave({ type, from }) {
        if (type.isAnonymous) return
        if (openings.has(type.id) || quoteStarts.has(type.id) || markers.has(type.id)) return
        const start = input.pos + from
        current = dropFrames(current, type.id === terms.HeredocBody ? start - 1 : start)
      },
    })
    return current
  },
  hash: ({ hash }) => hash * TERM_BASE,
})
