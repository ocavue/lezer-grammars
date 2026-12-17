import { ContextTracker } from '@lezer/lr'

interface Nesting {
  readonly hash: number
  readonly from: number
  readonly parent: Nesting | null
}

const nodeIdLimit = 0x10000
const openers = new Set(['(', '[', '{', '${'])
const closers = new Set([')', ']', '}'])

export const nesting: ContextTracker<Nesting> = new ContextTracker<Nesting>({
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
    if (context.parent && closers.has(name)) return context.parent
    return context
  },
  reduce(context, term, stack, input) {
    const start = stack.parser.nodeSet.types[term]?.name ? input.pos : input.pos + 1
    while (context.parent && context.from >= start) context = context.parent
    return context
  },
  hash: ({ hash }) => hash * nodeIdLimit,
})
