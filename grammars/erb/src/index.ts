import { parser as rubyParser } from '@lezer-grammars/ruby'
import type { Input, PartialParse, SyntaxNodeRef, TreeFragment } from '@lezer/common'
import { parseMixed, Parser } from '@lezer/common'
import { parser as htmlParser } from '@lezer/html'
import type { LRParser } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { parser as templateParser } from './parser.gen.ts'
import { CARRIAGE_RETURN, MINUS, NEWLINE, PERCENT, SPACE, TAB } from './unicode.ts'

const CHUNK_SIZE = 4096

const SEPARATORS = new Set([SPACE, TAB, NEWLINE, CARRIAGE_RETURN, PERCENT, MINUS])
const LINE_BREAK = String.fromCharCode(NEWLINE)

class TagInput implements Input {
  readonly lineChunks = false
  readonly length: number
  private readonly input: Input
  private readonly ends: readonly number[]

  constructor(input: Input, ranges: readonly { from: number; to: number }[]) {
    this.input = input
    this.length = input.length
    this.ends = ranges.map((range) => range.to - 1)
  }

  chunk(from: number): string {
    const index = this.findEnd(from)
    const to = index < this.ends.length ? this.ends[index] + 1 : this.length
    return this.read(from, Math.min(to, from + CHUNK_SIZE))
  }

  read(from: number, to: number): string {
    const text = this.input.read(from, to)
    let result = ''
    let start = 0
    for (let i = this.findEnd(from); i < this.ends.length && this.ends[i] < to; i++) {
      const offset = this.ends[i] - from
      if (!SEPARATORS.has(text.charCodeAt(offset))) continue
      result += text.slice(start, offset) + LINE_BREAK
      start = offset + 1
    }
    return start === 0 ? text : result + text.slice(start)
  }

  private findEnd(pos: number): number {
    let low = 0
    let high = this.ends.length
    while (low < high) {
      const middle = (low + high) >> 1
      if (this.ends[middle] < pos) low = middle + 1
      else high = middle
    }
    return low
  }
}

class TagCodeParser extends Parser {
  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly { from: number; to: number }[],
  ): PartialParse {
    return rubyParser.createParse(new TagInput(input, ranges), fragments, ranges)
  }
}

const tagCodeParser = new TagCodeParser()

function codeRange(node: SyntaxNodeRef, input: Input) {
  if (node.type.id !== terms.Code) return false
  const last = node.node.nextSibling ? input.read(node.to - 1, node.to) : ''
  return { from: node.from, to: last.trim() === '' ? node.to : node.to + 1 }
}

function textRange(node: SyntaxNodeRef) {
  return node.type.id === terms.Text
}

const nestCode = parseMixed((node, input) => {
  if (node.type.id !== terms.Content) return null
  return { parser: tagCodeParser, overlay: (code: SyntaxNodeRef) => codeRange(code, input) }
})

const nestText = parseMixed((node) => {
  return node.type.id === terms.Body ? { parser: htmlParser, overlay: textRange } : null
})

export const parser: LRParser = templateParser.configure({
  wrap: (parse, input, fragments, ranges) => {
    return nestText(nestCode(parse, input, fragments, ranges), input, fragments, ranges)
  },
})
