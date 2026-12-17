import { parser as handlebars } from '@lezer-grammars/handlebars'
import { parseMixed, Parser, type Input, type PartialParse, TreeFragment } from '@lezer/common'
import { parser as javascript } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as glimmer } from './parser.gen.ts'
import { CLOSE, COMPONENT_PREFIX, LINE_BREAK, SPACE_TEXT } from './unicode.ts'

const typescript = javascript.configure({ dialect: 'ts' })

class ScriptParser extends Parser {
  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly { from: number; to: number }[],
  ): PartialParse {
    const from = ranges[0].from
    const to = ranges.at(-1)!.to
    const parts: string[] = [SPACE_TEXT.repeat(from)]
    let pos = from
    for (const range of ranges) {
      const gap = range.from - pos
      if (gap > 0) {
        const separator = gap >= CLOSE.length ? LINE_BREAK : SPACE_TEXT
        parts.push(separator.padEnd(gap, SPACE_TEXT))
      }
      parts.push(input.read(range.from, range.to))
      pos = range.to
    }
    const prefix = fragments.filter((fragment) => fragment.from === from)
    return typescript.startParse(parts.join(''), prefix, [{ from, to }])
  }
}

class TemplateParser extends Parser {
  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly { from: number; to: number }[],
  ): PartialParse {
    const { from, to } = ranges[0]
    const local = fragments.map((f) => {
      return new TreeFragment(
        f.from - from,
        f.to - from,
        f.tree,
        f.offset + from,
        f.openStart,
        f.openEnd,
      )
    })
    const text = input.read(from, to).replaceAll(/(<\/?)@/g, COMPONENT_PREFIX)
    const parse = handlebars.startParse(text, local)
    return {
      advance: () => parse.advance(),
      get parsedPos() {
        return from + parse.parsedPos
      },
      get stoppedAt() {
        return parse.stoppedAt === null ? null : from + parse.stoppedAt
      },
      stopAt: (pos) => parse.stopAt(pos - from),
    }
  }
}

const template = new TemplateParser()
const script = new ScriptParser()
const templates = parseMixed((node) => (node.name === 'Body' ? { parser: template } : null))
const scripts = parseMixed((node) => {
  return node.type.isTop
    ? {
        parser: script,
        overlay: (child) => {
          return (
            child.name === 'Script' ||
            (child.name === 'TagName' && child.node.parent?.name === 'OpenTag')
          )
        },
      }
    : null
})

export const parser: LRParser = glimmer.configure({
  wrap: (parse, input, fragments, ranges) => {
    return templates(scripts(parse, input, fragments, ranges), input, fragments, ranges)
  },
})
