import { ContextTracker } from '@lezer/lr'

export interface Nesting {
  readonly hash: number
  readonly from: number
  readonly parent: Nesting | null
}

export interface NestingOptions {
  readonly openers: readonly string[]
  readonly closers: readonly string[]
}

const nodeIdLimit = 0x10000

export function trackNesting(options: NestingOptions): ContextTracker<Nesting> {
  const openers = new Set(options.openers)
  const closers = new Set(options.closers)
  return new ContextTracker<Nesting>({
    start: { hash: 0, from: -1, parent: null },
    shift(context, term, stack, input) {
      const name = stack.parser.nodeSet.types[term]?.name
      if (openers.has(name)) {
        return {
          hash: (context.hash * 31 + term) % 0x3fffffff,
          from: input.pos,
          parent: context,
        }
      }
      return context.parent && closers.has(name) ? context.parent : context
    },
    reduce(context, term, stack, input) {
      const start = stack.parser.nodeSet.types[term]?.name ? input.pos : input.pos + 1
      while (context.parent && context.from >= start) context = context.parent
      return context
    },
    hash: ({ hash }) => hash * nodeIdLimit,
  })
}
