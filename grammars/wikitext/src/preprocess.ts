import * as terms from './parser.gen.terms.ts'
import { INCLUSION_TAGS, RAW_TAGS, WIKI_TAGS } from './words.ts'

export const KIND = {
  template: 1,
  argument: 2,
  link: 3,
  comment: 4,
  element: 5,
  tag: 6,
}

interface Event {
  term: number
  end: number
  hard: boolean
}

export interface Doc {
  text: string
  events: Map<number, Event>
  stops: Int32Array
  elementEnds: Map<number, number>
  elementKinds: Map<number, number>
  noPre: Set<number>
  nameStarts: Set<number>
  spanStarts: number[]
  spanEnds: number[]
  spanParents: number[]
  spanContent: number[]
  spanContentEnd: number[]
}

interface Part {
  pipe: number
  eq: number
}

interface Piece {
  open: string
  start: number
  count: number
  parts: Part[]
  pipes: number[]
  matched: boolean
  commentEnd: number
  visualEnd: number
}

const TAG_NAMES = [...RAW_TAGS, ...WIKI_TAGS].join('|')
const TAG = new RegExp(
  String.raw`(?:(/?)(${[...INCLUSION_TAGS].join('|')})|(${TAG_NAMES}))(?=[\s>]|/>)`,
  'iy',
)
const SPECIAL = /[[{}\]|=<\n]/g
const LINK_TRAIL = /[a-z]+/y

function countRun(text: string, at: number, char: string, max: number): number {
  let n = 0
  while (n < max && text[at + n] === char) n++
  return n
}

function countBack(text: string, at: number, chars: string, min: number): number {
  let n = 0
  while (at - n - 1 >= min && chars.includes(text[at - n - 1])) n++
  return n
}

function hasOpenBracket(text: string, from: number, to: number): boolean {
  for (let i = to - 1; i > from; i--) {
    if (text[i] === '[') return true
    if (text[i] === ']') return false
  }
  return false
}

export function preprocess(text: string): Doc {
  const events = new Map<number, Event>()
  const elementEnds = new Map<number, number>()
  const elementKinds = new Map<number, number>()
  const nameStarts = new Set<number>()
  const lineStarts: [number, Piece][] = []
  const doc: Doc = {
    text,
    events,
    stops: new Int32Array(0),
    elementEnds,
    elementKinds,
    noPre: new Set(),
    nameStarts,
    spanStarts: [],
    spanEnds: [],
    spanParents: [],
    spanContent: [],
    spanContentEnd: [],
  }
  const event = (from: number, to: number, term: number, hard = true) => {
    events.set(from, { term, end: to, hard })
  }
  const element = (from: number, to: number, kind: number) => {
    elementEnds.set(from, to)
    elementKinds.set(from, kind)
  }
  const span = (from: number, to: number, parent: number, content = -1, contentEnd = -1) => {
    doc.spanStarts.push(from)
    doc.spanEnds.push(to)
    doc.spanParents.push(parent)
    doc.spanContent.push(content)
    doc.spanContentEnd.push(contentEnd)
    return doc.spanStarts.length - 1
  }
  const tagEvents = (from: number, nameEnd: number, attrEnd: number, open: number) => {
    event(from, from + (open === terms.StartCloseTag || open === terms.extCloseStart ? 2 : 1), open)
    const nameStart = from + (open === terms.StartCloseTag || open === terms.extCloseStart ? 2 : 1)
    event(nameStart, nameEnd, terms.TagName)
    if (text[attrEnd - 1] === '/' && open === terms.StartTag)
      event(attrEnd - 1, attrEnd + 1, terms.SelfCloseEndTag)
    else event(attrEnd, attrEnd + 1, terms.EndTag)
  }

  function scan(from: number, to: number, parent: number) {
    const stack: Piece[] = []
    const noMoreClosingTag = new Set<string>()
    let noMoreGT = false
    let i = from
    let lineStart = true
    const top = () => stack.at(-1)

    const closeHeading = (piece: Piece, at: number) => {
      let searchStart = at - countBack(text, at, ' \t', piece.start)
      if (piece.commentEnd === searchStart - 1) {
        searchStart = piece.visualEnd
        searchStart -= countBack(text, searchStart, ' \t', piece.start)
      }
      const equals = countBack(text, searchStart, '=', piece.start)
      let count = 0
      if (equals > 0) {
        if (searchStart - equals === piece.start) {
          count = equals < 3 ? 0 : Math.min(6, Math.floor((equals - 1) / 2))
        } else {
          count = Math.min(equals, piece.count)
        }
      }
      if (count > 0) {
        event(piece.start, piece.start + count, terms.HeadingMark, false)
        event(searchStart - count, searchStart, terms.HeadingMark, false)
      }
      stack.pop()
    }

    while (true) {
      if (lineStart) {
        lineStart = false
        const piece = top()
        const count = countRun(text, i, '=', 6)
        const findEquals =
          piece?.open === '{' && piece.parts.length > 1 && piece.parts.at(-1)!.eq < 0
        if (count > 0 && !(count === 1 && findEquals)) {
          stack.push({
            open: '\n',
            start: i,
            count,
            parts: [],
            pipes: [],
            matched: false,
            commentEnd: -2,
            visualEnd: -1,
          })
          i += count
        }
        continue
      }
      SPECIAL.lastIndex = i
      const match = SPECIAL.exec(text)
      const at = match && match.index < to ? match.index : to
      const piece = top()
      if (at >= to) {
        if (piece?.open === '\n') closeHeading(piece, to)
        break
      }
      i = at
      const char = text[i]
      if (char === '\n') {
        if (piece?.open === '\n') {
          closeHeading(piece, i)
          continue
        }
        for (let k = stack.length - 1; k >= 0; k--) {
          if (stack[k].open !== '\n') {
            lineStarts.push([i + 1, stack[k]])
            break
          }
        }
        i++
        lineStart = true
      } else if (char === '|') {
        if (piece?.open === '{') piece.parts.push({ pipe: i, eq: -1 })
        else if (piece?.open === '[') piece.pipes.push(i)
        i++
      } else if (char === '=') {
        const part = piece?.parts.at(-1)
        if (piece?.open === '{' && piece.parts.length > 1 && part!.eq < 0) part!.eq = i
        i++
      } else if (char === '<') {
        if (text.startsWith('<!--', i)) {
          const close = text.indexOf('-->', i + 4)
          const end = close < 0 || close + 3 > to ? to : close + 3
          event(i, end, terms.Comment)
          element(i, end, KIND.comment)
          span(i, end, parent)
          if (piece) {
            const wsStart = i - countBack(text, i, ' \t', from)
            if (piece.commentEnd !== wsStart - 1) piece.visualEnd = wsStart
            piece.commentEnd = end - 1
          }
          i = end
          continue
        }
        TAG.lastIndex = i + 1
        const tag = TAG.exec(text)
        if (!tag) {
          i++
          continue
        }
        const name = (tag[2] ?? tag[3]).toLowerCase()
        const nameEnd = i + 1 + tag[0].length
        const tagEnd = noMoreGT ? -1 : text.indexOf('>', nameEnd)
        if (tagEnd < 0 || tagEnd >= to) {
          noMoreGT = true
          i++
          continue
        }
        if (tag[2]) {
          tagEvents(i, nameEnd, tagEnd, tag[1] ? terms.StartCloseTag : terms.StartTag)
          element(i, tagEnd + 1, KIND.tag)
          span(i, tagEnd + 1, parent)
          i = tagEnd + 1
          continue
        }
        if (text[tagEnd - 1] === '/') {
          tagEvents(i, nameEnd, tagEnd, terms.StartTag)
          element(i, tagEnd + 1, KIND.tag)
          span(i, tagEnd + 1, parent)
          i = tagEnd + 1
          continue
        }
        let closeStart = -1
        let closeEnd = -1
        if (!noMoreClosingTag.has(name)) {
          const close = new RegExp(String.raw`</${name}\s*>`, 'gi')
          close.lastIndex = tagEnd + 1
          const found = close.exec(text)
          if (found && found.index + found[0].length <= to) {
            closeStart = found.index
            closeEnd = found.index + found[0].length
          }
        }
        if (closeStart < 0) {
          noMoreClosingTag.add(name)
          i = tagEnd + 1
          continue
        }
        tagEvents(i, nameEnd, tagEnd, terms.extStart)
        element(i, closeEnd, KIND.element)
        const wiki = WIKI_TAGS.has(name)
        const index = span(i, closeEnd, parent, wiki ? tagEnd + 1 : -1, wiki ? closeStart : -1)
        if (!wiki && closeStart > tagEnd + 1) event(tagEnd + 1, closeStart, terms.RawText)
        if (wiki) scan(tagEnd + 1, closeStart, index)
        if (name === 'poem') {
          for (
            let at = text.indexOf('\n', tagEnd + 1);
            at >= 0 && at < closeStart;
            at = text.indexOf('\n', at + 1)
          ) {
            doc.noPre.add(at + 1)
          }
        }
        event(closeStart, closeStart + 2, terms.extCloseStart)
        event(closeStart + 2, closeStart + 2 + name.length, terms.TagName)
        event(closeStart + 2 + name.length, closeEnd, terms.EndTag)
        i = closeEnd
      } else if (char === '{' || char === '[') {
        const count = countRun(text, i, char, Infinity)
        if (count >= 2) {
          stack.push({
            open: char,
            start: i,
            count,
            parts: [{ pipe: -1, eq: -1 }],
            pipes: [],
            matched: false,
            commentEnd: -2,
            visualEnd: -1,
          })
        }
        i += count
      } else if ((char === '}' && piece?.open === '{') || (char === ']' && piece?.open === '[')) {
        const run = countRun(text, i, char, piece.count)
        const max = char === '}' ? 3 : 2
        const matching = run >= max ? max : run === 1 ? 0 : run
        if (matching === 0) {
          i += run
          continue
        }
        const open = piece.start + piece.count - matching
        if (
          char === ']' &&
          text[i + 2] === ']' &&
          hasOpenBracket(text, piece.pipes.at(-1) ?? open + 1, i)
        ) {
          i++
        }
        const end = i + matching
        piece.matched = true
        if (char === ']') {
          event(open, open + 2, terms.LinkOpen)
          event(i, end, terms.LinkClose)
          element(open, end, KIND.link)
          for (const pipe of piece.pipes) event(pipe, pipe + 1, terms.LinkPipe)
          LINK_TRAIL.lastIndex = end
          const trail = LINK_TRAIL.exec(text)
          if (trail && end + trail[0].length <= to)
            event(end, end + trail[0].length, terms.LinkTrail, false)
        } else {
          const argument = matching === 3
          event(open, open + matching, argument ? terms.ArgumentOpen : terms.TemplateOpen)
          event(i, end, argument ? terms.ArgumentClose : terms.TemplateClose)
          element(open, end, argument ? KIND.argument : KIND.template)
          if (!argument) nameStarts.add(open + 2)
          for (const part of piece.parts) {
            if (part.pipe < 0) continue
            if (argument) {
              event(part.pipe, part.pipe + 1, terms.ArgumentPipe)
            } else if (part.eq >= 0) {
              event(part.pipe, part.pipe + 1, terms.namedPipe)
              event(part.eq, part.eq + 1, terms.Equals)
            } else {
              event(part.pipe, part.pipe + 1, terms.TemplatePipe)
            }
          }
        }
        stack.pop()
        if (piece.count - matching >= 2) {
          piece.count -= matching
          piece.parts = [{ pipe: -1, eq: -1 }]
          piece.pipes = []
          stack.push(piece)
        }
        i = end
      } else {
        i++
      }
    }
  }

  scan(0, text.length, -1)
  for (const [line, piece] of lineStarts) if (piece.matched) doc.noPre.add(line)
  doc.stops = Int32Array.from(events.keys()).sort()
  return doc
}
