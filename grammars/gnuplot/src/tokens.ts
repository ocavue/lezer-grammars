import { ExternalTokenizer, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LESS, LF, CR, SPACE, TAB } from './unicode.ts'

const options = new Set(
  'title labels offset with w lines points linespoints lp dots impulses boxes vectors filledcurves notitle axes axis rotate rgb variable palette smooth every index matrix binary via errors nooutput in sum grid key xlabel ylabel zlabel xrange yrange zrange logscale terminal term output samples isosamples style data function size origin multiplot layout view border xtics ytics label arrow object format left right top bottom center'.split(
    ' ',
  ),
)

const valueOptions = new Set(
  'lc linecolor tc textcolor using u linewidth lw linetype lt linestyle ls pointsize ps pointtype pt pointinterval pi pointnumber pn dashtype dt by font'.split(
    ' ',
  ),
)

const keywords = new Map<string, number>([
  ['plot', terms.Plot],
  ['splot', terms.Plot],
  ['replot', terms.Plot],
  ['set', terms.SetKeyword],
  ['unset', terms.SetKeyword],
  ['show', terms.SetKeyword],
  ['title', terms.TitleKeyword],
  ['t', terms.TitleKeyword],
  ['labels', terms.LabelsKeyword],
  ['at', terms.At],
  ['offset', terms.Offset],
  ['beginning', terms.Location],
  ['end', terms.Location],
  ['graph', terms.System],
  ['screen', terms.System],
  ['character', terms.System],
  ['char', terms.System],
  ['first', terms.System],
  ['second', terms.System],
  ['polar', terms.System],
  ['eq', terms.StringOperator],
  ['ne', terms.StringOperator],
])

export function keyword(value: unknown, stack: unknown): number {
  const term = keywords.get(String(value))
  return term !== undefined && (stack as Stack).canShift(term) ? term : -1
}

export function optionName(value: unknown, _stack: unknown): number {
  if (valueOptions.has(String(value))) return terms.ValueOption
  return options.has(String(value)) ? terms.Option : -1
}

export const data: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== LESS || input.peek(1) !== LESS) return
  input.advance(2)
  const current = (): number => input.next
  while (current() === SPACE || current() === TAB) input.advance()
  const end: number[] = []
  while (current() > SPACE) {
    end.push(current())
    input.advance()
  }
  if (end.length === 0) return
  while (current() >= 0) {
    const c = current()
    input.advance()
    if (c === LF && end.every((code, i) => input.peek(i) === code)) {
      input.advance(end.length)
      while (current() >= 0 && current() !== LF && current() !== CR) input.advance()
      break
    }
  }
  input.acceptToken(terms.DataBody)
})
