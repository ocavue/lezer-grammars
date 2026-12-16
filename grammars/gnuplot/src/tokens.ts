import { ExternalTokenizer, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LESS, LF, CR, SPACE, TAB } from './unicode.ts'

const options = new Set(
  'using u with w lines points linespoints lp dots impulses boxes vectors filledcurves title notitle axes axis ls lt lw lc pt ps linewidth linecolor linestyle dashtype rgb variable palette smooth every index matrix binary via errors nooutput in sum eq ne grid key xlabel ylabel zlabel xrange yrange zrange logscale terminal term output samples isosamples style data function size origin multiplot layout view border xtics ytics label arrow object format left right top bottom center'.split(
    ' ',
  ),
)

export function keyword(value: unknown, stack: unknown): number {
  if (
    (value === 'plot' || value === 'splot' || value === 'replot') &&
    (stack as Stack).canShift(terms.Plot)
  )
    return terms.Plot
  if (
    (value === 'set' || value === 'unset' || value === 'show') &&
    (stack as Stack).canShift(terms.SetKeyword)
  )
    return terms.SetKeyword
  return options.has(String(value)) && (stack as Stack).canShift(terms.Option) ? terms.Option : -1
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
