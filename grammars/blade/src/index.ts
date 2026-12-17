import { createBlankedHtmlParser, fillText } from '@lezer-grammars/html'
import {
  Parser,
  Tree,
  parseMixed,
  type Input,
  type PartialParse,
  type TreeFragment,
} from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
import type { LRParser } from '@lezer/lr'
import { parser as php } from '@lezer/php'

import * as terms from './parser.gen.terms.ts'
import { parser as template } from './parser.gen.ts'

const html = createBlankedHtmlParser(
  (input) => (from, to) => {
    return fillText(
      input.read(from, to),
      input.read(Math.max(0, from - 1), from) === '=' ||
        /^(?:\{\{(?!--)|\{!!)/.test(input.read(from, to))
        ? 'x'
        : ' ',
    )
  },
  true,
)
const program = php.configure({
  top: 'Program',
  props: [
    styleTags({
      'ScopedExpression/Name ScopedExpression/QualifiedName/Name': tags.className,
      EscapeSequence: tags.escape,
    }),
  ],
})
class PhpFragment extends Parser {
  private readonly prefix: string
  constructor(prefix: string) {
    super()
    this.prefix = prefix
  }
  createParse(
    input: Input,
    _fragments: readonly TreeFragment[],
    ranges: readonly { from: number; to: number }[],
  ): PartialParse {
    const { from, to } = ranges[0]
    const prefix = this.prefix
    const source = input.read(from, to).replaceAll(/::from\b/gi, '::call')
    const parsed = program.parse(prefix + source + (prefix === 'f(' ? ');' : '){}'))
    const children: Tree[] = []
    const positions: number[] = []
    parsed.iterate({
      enter(node) {
        if (node.from >= prefix.length && node.to <= prefix.length + source.length) {
          children.push(node.node.toTree())
          positions.push(node.from - prefix.length)
          return false
        }
        return undefined
      },
    })
    const tree = new Tree(parsed.type, children, positions, source.length)
    return { advance: () => tree, parsedPos: to, stoppedAt: null, stopAt: () => {} }
  }
}
const expression = new PhpFragment('f(')
const each = new PhpFragment('foreach(')
const loop = new PhpFragment('for(')
export const parser: LRParser = template.configure({
  wrap: parseMixed((node, input) => {
    switch (node.type.id) {
      case terms.Body:
        return {
          parser: html,
          overlay: (child) => child.type.id === terms.Text || child.type.id === terms.Literal,
        }
      case terms.Code:
        return { parser: program }
      case terms.Expression:
      case terms.RawExpression:
        return { parser: expression }
      case terms.Arguments: {
        const first = node.node.parent?.firstChild
        const name = first ? input.read(first.from, first.to) : ''
        return {
          parser:
            name === '@for' ? loop : name === '@foreach' || name === '@forelse' ? each : expression,
        }
      }
      default:
        return null
    }
  }),
})
