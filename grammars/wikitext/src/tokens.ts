import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { KIND, preprocess, type Doc } from './preprocess.ts'
import { NBSP, REPLACEMENT } from './unicode.ts'
import { FUNCTIONS, HTML_TAGS, MODIFIERS, PROTOCOL, REDIRECT, VARIABLES } from './words.ts'

interface Line {
  from: number
  to: number
  marks: number[]
  lengths: number[]
  states: number[]
  colon: number
  kind: number
}

interface State {
  doc: Doc
  lines: Map<number, Line>
  failFrom: number
  failTo: number
  froms: number[] | null
  starts: number[]
}

const states = new WeakMap<InputStream, State>()

interface Range {
  from: number
  to: number
}

interface RangedInput {
  ranges: readonly Range[]
  read: (from: number, to: number) => string
}

interface Output {
  acceptTokenTo: (term: number, end: number) => void
}

function stateOf(input: InputStream): State {
  let state = states.get(input)
  if (!state) {
    const stream = input as unknown as RangedInput
    const ranges = stream.ranges
    const froms: number[] = []
    const starts: number[] = []
    let text = ''
    for (const range of ranges) {
      froms.push(range.from)
      starts.push(text.length)
      text += stream.read(range.from, range.to)
    }
    const shifted = ranges.length > 1 || ranges[0].from !== 0
    state = {
      doc: preprocess(text),
      lines: new Map(),
      failFrom: -1,
      failTo: -1,
      froms: shifted ? froms : null,
      starts,
    }
    states.set(input, state)
  }
  return state
}

function search(values: number[], value: number): number {
  let low = 0
  let high = values.length
  while (low < high) {
    const mid = (low + high) >> 1
    if (values[mid] <= value) low = mid + 1
    else high = mid
  }
  return Math.max(0, low - 1)
}

function toLocal(state: State, pos: number): number {
  const froms = state.froms
  if (!froms) return pos
  const i = search(froms, pos)
  return state.starts[i] + Math.max(0, pos - froms[i])
}

function toDocument(state: State, pos: number): number {
  const froms = state.froms
  if (!froms) return pos
  const i = search(state.starts, pos)
  return froms[i] + pos - state.starts[i]
}

const TEXT_TERMS = [terms.text, terms.BoldText, terms.ItalicText, terms.BoldItalicText]
const SPACE = /[ \t]*/y
const ENTITY = /&(?:[a-z][a-z\d]*|#\d+|#x[\da-f]+);/iy
const SWITCH = /__[A-Z\p{Lo}][A-Z\p{Lo}\d_]*?__/uy
const URL_CHARS = new RegExp(`[^\\s[\\]<>"${REPLACEMENT}]*`, 'uy')
const HTML_TAG = /<(\/?)([a-z][a-z\d]*)(?=[\s/>])/iy
const NAME_WORD = /\s*(#[^\s:|{}<>[\]]+|[a-z][a-z\d]*)\s*(?=:)/iy
const MODIFIER = /\s*([a-z]+)\s*:/iy
const URL_TEMPLATE = /\{\{\s*(?:fullurle?|canonicalurle?|localurle?|filepath|server)\b/iy
const WORD = /\w/

function nextStop(doc: Doc, pos: number): number {
  const stops = doc.stops
  let low = 0
  let high = stops.length
  while (low < high) {
    const mid = (low + high) >> 1
    if (stops[mid] <= pos) low = mid + 1
    else high = mid
  }
  return low < stops.length ? stops[low] : doc.text.length
}

function innermostSpan(doc: Doc, pos: number): number {
  const starts = doc.spanStarts
  let low = 0
  let high = starts.length
  while (low < high) {
    const mid = (low + high) >> 1
    if (starts[mid] <= pos) low = mid + 1
    else high = mid
  }
  let span = low - 1
  while (span >= 0 && doc.spanEnds[span] <= pos) span = doc.spanParents[span]
  return span
}

function regionOf(doc: Doc, pos: number): number {
  let span = innermostSpan(doc, pos)
  while (span >= 0 && !(doc.spanContent[span] <= pos && pos <= doc.spanContentEnd[span])) {
    span = doc.spanParents[span]
  }
  return span
}

function findColon(doc: Doc, from: number, to: number): number {
  const text = doc.text
  for (let i = from; i < to; i++) {
    const end = doc.elementEnds.get(i)
    if (end !== undefined) {
      i = end - 1
      continue
    }
    const char = text[i]
    if (char === ':') return i
    if (char === '<' && /[a-z/]/i.test(text[i + 1] ?? '')) {
      const close = text.indexOf('>', i)
      if (close > 0 && close < to) i = close
    } else if (WORD.test(char) && !WORD.test(text[i - 1] ?? '')) {
      PROTOCOL.lastIndex = i
      if (PROTOCOL.test(text)) {
        URL_CHARS.lastIndex = PROTOCOL.lastIndex
        URL_CHARS.test(text)
        i = URL_CHARS.lastIndex - 1
      }
    }
  }
  return -1
}

function computeLine(doc: Doc, pos: number, region: number): Line {
  const text = doc.text
  const regionFrom = region < 0 ? 0 : doc.spanContent[region]
  const regionTo = region < 0 ? text.length : doc.spanContentEnd[region]
  const from = Math.max(regionFrom, text.lastIndexOf('\n', pos - 1) + 1)
  let to = text.indexOf('\n', pos)
  if (to < 0 || to > regionTo) to = regionTo
  const runs: number[] = []
  const counts: number[] = []
  for (let i = from; i < to - 1; i++) {
    if (text[i] !== "'" || text[i + 1] !== "'") continue
    let end = i + 2
    while (end < to && text[end] === "'") end++
    if (innermostSpan(doc, i) === region) {
      runs.push(i)
      counts.push(Math.min(end, to) - i)
    }
    i = end - 1
  }
  const literal = counts.map((count) => (count === 4 ? 1 : count > 5 ? count - 5 : 0))
  const lengths = counts.map((count, k) => count - literal[k])
  let bold = 0
  let italic = 0
  for (const length of lengths) {
    if (length === 2 || length === 5) italic++
    if (length === 3 || length === 5) bold++
  }
  if (bold % 2 === 1 && italic % 2 === 1) {
    let single = -1
    let multi = -1
    let space = -1
    for (let k = 0; k < runs.length; k++) {
      if (lengths[k] !== 3) continue
      const at = runs[k] + literal[k]
      const previous = k > 0 ? runs[k - 1] + counts[k - 1] : from
      const x1 = at - 1 >= previous ? text[at - 1] : ''
      const x2 = at - 2 >= previous ? text[at - 2] : x1
      if (x1 === ' ') {
        if (space < 0) space = k
      } else if (x2 === ' ') {
        single = k
        break
      } else if (multi < 0) {
        multi = k
      }
    }
    const pick = single >= 0 ? single : multi >= 0 ? multi : space
    if (pick >= 0) {
      literal[pick]++
      lengths[pick] = 2
    }
  }
  const marks: number[] = []
  const states: number[] = []
  let state = 0
  for (let k = 0; k < runs.length; k++) {
    marks.push(runs[k] + literal[k])
    if (lengths[k] !== 2) state ^= 1
    if (lengths[k] !== 3) state ^= 2
    states.push(state)
  }
  let colon = -1
  let prefix = from
  while (prefix < to && '*#:;'.includes(text[prefix])) prefix++
  if (prefix > from && text[prefix - 1] === ';') colon = findColon(doc, prefix, to)
  SPACE.lastIndex = from
  SPACE.test(text)
  const first = SPACE.lastIndex
  const next = text[first + 1] ?? ''
  const kind = text[first] === '|' && !'-+}'.includes(next || 'x') ? 1 : text[first] === '!' ? 2 : 0
  return { from, to, marks, lengths, states, colon, kind }
}

function lineAt(state: State, pos: number): Line {
  const doc = state.doc
  const region = doc.spanStarts.length === 0 ? -1 : regionOf(doc, pos)
  const line = state.lines.get(region)
  if (line && line.from <= pos && pos <= line.to) return line
  const next = computeLine(doc, pos, region)
  state.lines.set(region, next)
  return next
}

function markIndex(line: Line, pos: number): number {
  let low = 0
  let high = line.marks.length
  while (low < high) {
    const mid = (low + high) >> 1
    if (line.marks[mid] < pos) low = mid + 1
    else high = mid
  }
  return low
}

function isLinkSpace(char: string | undefined): boolean {
  return char === ' ' || char === '\t' || char === NBSP
}

function isLineStart(text: string, pos: number): boolean {
  return pos === 0 || text[pos - 1] === '\n'
}

function scanToClose(doc: Doc, from: number, close: string, inTag: boolean): number {
  const text = doc.text
  for (let i = from; i < text.length; i++) {
    if (doc.events.has(i)) {
      const end = doc.elementEnds.get(i)
      const kind = doc.elementKinds.get(i)
      if (
        end !== undefined &&
        (!inTag || kind === KIND.template || kind === KIND.argument || kind === KIND.comment)
      ) {
        i = end - 1
        continue
      }
      if (end !== undefined || doc.events.get(i)!.hard) return -1
    }
    const char = text[i]
    if (char === close) return i
    if (char === '\n' || (inTag && char === '<')) return -1
  }
  return -1
}

function cellAttrPipe(doc: Doc, from: number, header: boolean): number {
  const text = doc.text
  let link = false
  for (let i = from; i < text.length; i++) {
    const event = doc.events.get(i)
    if (event) {
      const end = doc.elementEnds.get(i)
      if (end !== undefined) {
        if (doc.elementKinds.get(i) === KIND.link) link = true
        i = end - 1
        continue
      }
      if (event.hard) return -1
    }
    const char = text[i]
    if (char === '\n') return -1
    if (char === '|') return text[i + 1] === '|' || link ? -1 : i
    if (header && char === '!' && text[i + 1] === '!') return -1
    if (char === '[' && text[i + 1] === '[') link = true
  }
  return -1
}

const CELL_TERMS = [
  [terms.CaptionMark, terms.captionMarkAttrs],
  [terms.CellMark, terms.cellMarkAttrs],
  [terms.HeaderMark, terms.headerMarkAttrs],
]

function emitCell(input: Output, stack: Stack, doc: Doc, markEnd: number, kind: number): boolean {
  const [plain, withAttrs] = CELL_TERMS[kind]
  if (!stack.canShift(plain)) return false
  const pipe = cellAttrPipe(doc, markEnd, kind === 2)
  if (pipe >= 0) doc.events.set(pipe, { term: terms.CellAttrPipe, end: pipe + 1, hard: false })
  input.acceptTokenTo(pipe >= 0 ? withAttrs : plain, markEnd)
  return true
}

function lineStartToken(input: Output, stack: Stack, doc: Doc, pos: number): boolean {
  const text = doc.text
  if (pos === 0) {
    REDIRECT.lastIndex = 0
    if (REDIRECT.test(text) && stack.canShift(terms.RedirectKeyword)) {
      input.acceptTokenTo(terms.RedirectKeyword, REDIRECT.lastIndex)
      return true
    }
  }
  SPACE.lastIndex = pos
  SPACE.test(text)
  const first = SPACE.lastIndex
  const char = text[first] ?? ''
  const next = text[first + 1] ?? ''
  if (first > pos && doc.events.has(first)) return false
  if (char === '{' && next === '|' && stack.canShift(terms.TableStart)) {
    input.acceptTokenTo(terms.TableStart, first + 2)
    return true
  }
  if (char === '|') {
    if (next === '}') {
      if (stack.canShift(terms.TableEnd)) {
        input.acceptTokenTo(terms.TableEnd, first + 2)
        return true
      }
    } else if (next === '-') {
      if (stack.canShift(terms.RowMark)) {
        let end = first + 1
        while (text[end] === '-') end++
        input.acceptTokenTo(terms.RowMark, end)
        return true
      }
    } else if (next === '+') {
      if (emitCell(input, stack, doc, first + 2, 0)) return true
    } else if (emitCell(input, stack, doc, first + 1, 1)) {
      return true
    }
  } else if (char === '!' && emitCell(input, stack, doc, first + 1, 2)) {
    return true
  }
  if (first === pos) {
    if (char && '*#:;'.includes(char) && stack.canShift(terms.ListMark)) {
      let end = pos
      while (end < text.length && '*#:;'.includes(text[end])) end++
      input.acceptTokenTo(terms.ListMark, end)
      return true
    }
    if (text.startsWith('----', pos) && stack.canShift(terms.HorizontalRule)) {
      let end = pos + 4
      while (text[end] === '-') end++
      input.acceptTokenTo(terms.HorizontalRule, end)
      return true
    }
    return false
  }
  if (
    char &&
    char !== '\n' &&
    char !== '\r' &&
    char !== '<' &&
    !doc.noPre.has(pos) &&
    stack.canShift(terms.PreMark)
  ) {
    input.acceptTokenTo(terms.PreMark, pos + 1)
    return true
  }
  return false
}

function externalLink(state: State, pos: number): boolean {
  const doc = state.doc
  const text = doc.text
  PROTOCOL.lastIndex = pos + 1
  if (PROTOCOL.test(text)) {
    URL_CHARS.lastIndex = PROTOCOL.lastIndex
    URL_CHARS.test(text)
    if (URL_CHARS.lastIndex === PROTOCOL.lastIndex && !doc.elementEnds.has(PROTOCOL.lastIndex))
      return false
  } else {
    URL_TEMPLATE.lastIndex = pos + 1
    if (doc.elementKinds.get(pos + 1) !== KIND.template || !URL_TEMPLATE.test(text)) return false
  }
  if (pos > state.failFrom && pos < state.failTo) return false
  if (scanToClose(doc, pos + 1, ']', false) >= 0) return true
  state.failFrom = pos
  state.failTo = text.indexOf('\n', pos)
  if (state.failTo < 0) state.failTo = text.length
  return false
}

function freeUrl(doc: Doc, line: Line, pos: number): number {
  const text = doc.text
  PROTOCOL.lastIndex = pos
  if (!PROTOCOL.test(text)) return -1
  const start = PROTOCOL.lastIndex
  URL_CHARS.lastIndex = start
  URL_CHARS.test(text)
  let end = Math.min(URL_CHARS.lastIndex, nextStop(doc, pos), line.to)
  const mark = markIndex(line, pos)
  if (mark < line.marks.length) end = Math.min(end, line.marks[mark])
  let url = text.slice(pos, end).replace(/[,;.:!?]+$/, '')
  if (!url.includes('(')) url = url.replace(/[,;.:!?)]+$/, '')
  return pos + url.length > start ? pos + url.length : -1
}

function textEnd(doc: Doc, line: Line, pos: number): number {
  const text = doc.text
  let end = Math.min(nextStop(doc, pos), line.to)
  const mark = markIndex(line, pos + 1)
  if (mark < line.marks.length) end = Math.min(end, line.marks[mark])
  if (line.colon > pos) end = Math.min(end, line.colon)
  for (let i = pos + 1; i < end; i++) {
    const char = text[i]
    switch (char) {
      case '[':
      case ']':
      case '<':
      case '&':
      case '\n':
      case '\r':
        return i
      case '~':
        if (text.startsWith('~~~', i)) return i
        break
      case '_':
        if (text[i + 1] === '_') return i
        break
      case '|':
      case '!':
        if (text[i + 1] === char) return i
        break
      default:
        if (char >= 'a' && char <= 'z' && !WORD.test(text[i - 1])) {
          PROTOCOL.lastIndex = i
          if (PROTOCOL.test(text)) return i
        }
    }
  }
  return end
}

function inline(input: Output, stack: Stack, state: State, pos: number): void {
  const doc = state.doc
  const text = doc.text
  const char = text[pos]
  const line = lineAt(state, pos)
  const mark = markIndex(line, pos)
  if (line.marks[mark] === pos) {
    input.acceptTokenTo(terms.QuoteMark, pos + line.lengths[mark])
    return
  }
  switch (char) {
    case '[':
      if (!stack.canShift(terms.ExtLinkClose) && externalLink(state, pos)) {
        input.acceptTokenTo(terms.ExtLinkOpen, pos + 1)
        return
      }
      break
    case '<': {
      HTML_TAG.lastIndex = pos
      const tag = HTML_TAG.exec(text)
      if (tag && HTML_TAGS.has(tag[2].toLowerCase())) {
        const close = scanToClose(doc, HTML_TAG.lastIndex, '>', true)
        if (close > 0) {
          const self = !tag[1] && text[close - 1] === '/'
          doc.events.set(self ? close - 1 : close, {
            term: self ? terms.SelfCloseEndTag : terms.EndTag,
            end: close + 1,
            hard: false,
          })
          input.acceptTokenTo(
            tag[1] ? terms.StartCloseTag : terms.StartTag,
            pos + 1 + tag[1].length,
          )
          return
        }
      }
      break
    }
    case '&':
      ENTITY.lastIndex = pos
      if (ENTITY.test(text)) {
        input.acceptTokenTo(terms.Entity, ENTITY.lastIndex)
        return
      }
      break
    case '~': {
      let end = pos
      while (text[end] === '~' && end < pos + 5) end++
      if (end - pos >= 3) {
        input.acceptTokenTo(terms.Signature, end)
        return
      }
      break
    }
    case '_':
      SWITCH.lastIndex = pos
      if (SWITCH.test(text)) {
        input.acceptTokenTo(terms.BehaviorSwitch, SWITCH.lastIndex)
        return
      }
      break
    default:
      if (char >= 'a' && char <= 'z' && !WORD.test(text[pos - 1] ?? '')) {
        const end = freeUrl(doc, line, pos)
        if (end > 0) {
          input.acceptTokenTo(terms.URL, end)
          return
        }
      }
  }
  const end = textEnd(doc, line, pos)
  if (end > pos) input.acceptTokenTo(TEXT_TERMS[mark > 0 ? line.states[mark - 1] : 0], end)
}

function structural(input: Output, stack: Stack, state: State, pos: number): boolean {
  const doc = state.doc
  const text = doc.text
  const char = text[pos]
  if (char === '\n' || (char === '\r' && text[pos + 1] === '\n')) {
    if (!stack.canShift(terms.newline)) return false
    input.acceptTokenTo(terms.newline, pos + (char === '\r' ? 2 : 1))
    return true
  }
  if (isLineStart(text, pos) && lineStartToken(input, stack, doc, pos)) return true
  switch (char) {
    case ']':
      if (!stack.canShift(terms.ExtLinkClose)) return false
      input.acceptTokenTo(terms.ExtLinkClose, pos + 1)
      return true
    case '|':
    case '!': {
      if (text[pos + 1] !== char) return false
      const line = lineAt(state, pos)
      return (
        line.kind !== 0 &&
        (char === '|' || line.kind === 2) &&
        emitCell(input, stack, doc, pos + 2, line.kind)
      )
    }
    case ':':
      if (lineAt(state, pos).colon !== pos || !stack.canShift(terms.DefinitionMark)) return false
      input.acceptTokenTo(terms.DefinitionMark, pos + 1)
      return true
    case ' ':
    case '\t': {
      let end = pos
      while (text[end] === ' ' || text[end] === '\t') end++
      if (
        !text.startsWith('{|', end) ||
        !/^:+$/.test(text.slice(text.lastIndexOf('\n', pos - 1) + 1, pos)) ||
        !stack.canShift(terms.TableStart)
      ) {
        return false
      }
      input.acceptTokenTo(terms.TableStart, end + 2)
      return true
    }
    case '{':
      if (
        text[pos + 1] !== '|' ||
        !/^:*$/.test(text.slice(text.lastIndexOf('\n', pos - 1) + 1, pos)) ||
        !stack.canShift(terms.TableStart)
      ) {
        return false
      }
      input.acceptTokenTo(terms.TableStart, pos + 2)
      return true
  }
  return false
}

function name(input: Output, stack: Stack, doc: Doc, pos: number): void {
  const text = doc.text
  const end = nextStop(doc, pos)
  if (doc.nameStarts.has(pos)) {
    MODIFIER.lastIndex = pos
    const modifier = MODIFIER.exec(text)
    if (
      modifier &&
      MODIFIER.lastIndex <= end &&
      MODIFIERS.has(modifier[1].toLowerCase()) &&
      stack.canShift(terms.Modifier)
    ) {
      doc.nameStarts.add(MODIFIER.lastIndex)
      input.acceptTokenTo(terms.Modifier, MODIFIER.lastIndex)
      return
    }
    NAME_WORD.lastIndex = pos
    const word = NAME_WORD.exec(text)
    if (
      word &&
      NAME_WORD.lastIndex < end &&
      (word[1].startsWith('#') || FUNCTIONS.has(word[1].toLowerCase())) &&
      stack.canShift(terms.FunctionName)
    ) {
      const colon = NAME_WORD.lastIndex
      doc.events.set(colon, { term: terms.FunctionColon, end: colon + 1, hard: false })
      input.acceptTokenTo(terms.FunctionName, colon)
      return
    }
    const closer = doc.events.get(end)?.term
    if (
      (closer === terms.TemplateClose ||
        closer === terms.TemplatePipe ||
        closer === terms.namedPipe) &&
      VARIABLES.has(text.slice(pos, end).trim()) &&
      stack.canShift(terms.MagicWord)
    ) {
      input.acceptTokenTo(terms.MagicWord, end)
      return
    }
  }
  input.acceptTokenTo(terms.nameText, end)
}

function url(input: Output, stack: Stack, doc: Doc, pos: number): void {
  const text = doc.text
  const char = text[pos]
  if (char === ']' && stack.canShift(terms.ExtLinkClose)) {
    input.acceptTokenTo(terms.ExtLinkClose, pos + 1)
    return
  }
  if (isLinkSpace(char) && stack.canShift(terms.linkSpace)) {
    let end = pos
    while (isLinkSpace(text[end])) end++
    input.acceptTokenTo(terms.linkSpace, end)
    return
  }
  const stop = nextStop(doc, pos)
  let end = pos + 1
  while (end < stop && !/[\s[\]]/.test(text[end])) end++
  input.acceptTokenTo(terms.linkUrl, end)
}

function quoteClose(doc: Doc, from: number, quote: string): number {
  const text = doc.text
  for (let i = from; i < text.length; i++) {
    if (doc.events.has(i)) {
      const end = doc.elementEnds.get(i)
      if (end === undefined) return -1
      i = end - 1
      continue
    }
    const char = text[i]
    if (char === quote) return i
    if (char === '\n' || char === '>') return -1
  }
  return -1
}

const QUOTES = [
  ['"', terms.doubleQuotedText, terms.doubleQuote],
  ["'", terms.singleQuotedText, terms.singleQuote],
] as const

function attribute(input: Output, stack: Stack, doc: Doc, pos: number): void {
  const text = doc.text
  const char = text[pos]
  for (const [quote, inner, mark] of QUOTES) {
    if (stack.canShift(inner)) {
      const stop = nextStop(doc, pos)
      let end = pos
      while (end < stop && text[end] !== quote) end++
      if (end > pos) input.acceptTokenTo(inner, end)
      else input.acceptTokenTo(mark, pos + 1)
      return
    }
  }
  if (stack.canShift(terms.unquotedValue)) {
    for (const [quote, , mark] of QUOTES) {
      if (char !== quote) continue
      const close = quoteClose(doc, pos + 1, quote)
      if (close > 0) {
        doc.events.set(close, { term: mark, end: close + 1, hard: false })
        input.acceptTokenTo(mark, pos + 1)
        return
      }
    }
    const stop = nextStop(doc, pos)
    let end = pos + 1
    while (end < stop && !/[\s>|]/.test(text[end])) end++
    input.acceptTokenTo(terms.unquotedValue, end)
    return
  }
  if (char === '\n' && stack.canShift(terms.newline)) {
    input.acceptTokenTo(terms.newline, pos + 1)
    return
  }
  SPACE.lastIndex = pos
  SPACE.test(text)
  let end = SPACE.lastIndex
  if (text[end] === '=' && !doc.events.has(end) && stack.canShift(terms.Is)) {
    SPACE.lastIndex = end + 1
    SPACE.test(text)
    const value = SPACE.lastIndex
    const next = text[value]
    const bare =
      next === undefined ||
      next === '\n' ||
      next === '>' ||
      (next === '/' && text[value + 1] === '>') ||
      (doc.events.has(value) && !doc.elementEnds.has(value))
    input.acceptTokenTo(bare ? terms.isBare : terms.Is, bare ? end + 1 : value)
    return
  }
  while (
    end < text.length &&
    /\s/.test(text[end]) &&
    (text[end] !== '\n' || !stack.canShift(terms.newline))
  )
    end++
  if (end > pos) {
    input.acceptTokenTo(terms.attrSpace, end)
    return
  }
  const stop = nextStop(doc, pos)
  end = pos + 1
  while (end < stop && !/[\s=>|/"']/.test(text[end])) end++
  input.acceptTokenTo(terms.AttributeName, end)
}

export const wiki: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const state = stateOf(input)
    const doc = state.doc
    const pos = toLocal(state, input.pos)
    const output: Output = state.froms
      ? { acceptTokenTo: (term, end) => input.acceptTokenTo(term, toDocument(state, end)) }
      : input
    if (pos >= doc.text.length) {
      if (stack.canShift(terms.TableEnd)) input.acceptToken(terms.TableEnd, 0)
      return
    }
    const event = doc.events.get(pos)
    if (event) {
      if (stack.canShift(event.term)) {
        output.acceptTokenTo(event.term, event.end)
        return
      }
      if (event.hard) {
        if (stack.canShift(terms.TableEnd)) input.acceptToken(terms.TableEnd, 0)
        else output.acceptTokenTo(event.term, event.end)
        return
      }
    }
    if (structural(output, stack, state, pos)) return
    if (stack.canShift(terms.text)) inline(output, stack, state, pos)
    else if (stack.canShift(terms.nameText)) name(output, stack, doc, pos)
    else if (stack.canShift(terms.TagName)) {
      let end = pos
      while (/[a-z\d]/i.test(doc.text[end] ?? '')) end++
      if (end > pos) output.acceptTokenTo(terms.TagName, end)
    } else if (stack.canShift(terms.linkUrl)) url(output, stack, doc, pos)
    else attribute(output, stack, doc, pos)
  },
  { contextual: true },
)
