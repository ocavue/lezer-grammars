import type { Input, PartialParse, TreeFragment } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as base } from './parser.gen.ts'
import { MAX_CODE_POINT, SURROGATE_END, SURROGATE_START } from './unicode.ts'

type Range = { from: number; to: number }

function createParse(
  this: LRParser,
  input: Input,
  fragments: readonly TreeFragment[],
  ranges: readonly Range[],
): PartialParse {
  const spans: Range[] = []
  const parts: string[] = []
  let last = 0
  for (const range of ranges) {
    const text = input.read(range.from, range.to)
    let start = range.from
    for (const match of text.matchAll(/\\(?:u[\da-fA-F]{4}|U[\da-fA-F]{8})/g)) {
      const point = Number.parseInt(match[0].slice(2), 16)
      if (point > MAX_CODE_POINT || (point >= SURROGATE_START && point <= SURROGATE_END)) continue
      const char = String.fromCodePoint(point)
      const pos = range.from + match.index
      parts.push(input.read(last, pos), char.padEnd(match[0].length))
      spans.push({ from: start, to: pos + char.length })
      last = start = pos + match[0].length
    }
    spans.push({ from: start, to: range.to })
  }
  if (parts.length === 0) return base.createParse.call(this, input, fragments, ranges)
  const text = parts.join('') + input.read(last, input.length)
  const decoded: Input = {
    length: text.length,
    lineChunks: false,
    read: (from, to) => text.slice(from, to),
    chunk: (from) => text.slice(from, from + 4096),
  }
  return base.createParse.call(this, decoded, fragments, spans)
}

export const parser: LRParser = Object.assign(base.configure({}), { createParse })
