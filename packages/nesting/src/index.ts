import { ContextTracker, type InputStream, type Stack } from '@lezer/lr'

export interface Nesting {
  readonly hash: number
  readonly from: number
  readonly parent: Nesting | null
}

/**
 * Openers and closers are node names or term ids.
 */
export interface NestingOptions {
  readonly openers: readonly (string | number)[]
  readonly closers: readonly (string | number)[]
}

interface TermInfo {
  readonly named: boolean
  readonly opener: boolean
  readonly closer: boolean
}

const nodeIdLimit = 0x10000

export function trackNesting(options: NestingOptions): ContextTracker<Nesting> {
  const openers = new Set(options.openers)
  const closers = new Set(options.closers)
  const terms: TermInfo[] = []

  function termInfo(term: number, stack: Stack): TermInfo {
    const name = stack.parser.nodeSet.types[term]?.name
    return {
      named: Boolean(name),
      opener: openers.has(name) || openers.has(term),
      closer: closers.has(name) || closers.has(term),
    }
  }

  function track(context: Nesting, info: TermInfo, term: number, input: InputStream): Nesting {
    if (info.opener) {
      return {
        hash: (context.hash * 31 + term) % 0x3fffffff,
        from: input.pos,
        parent: context,
      }
    }
    return info.closer && context.parent ? context.parent : context
  }

  return new ContextTracker<Nesting>({
    start: { hash: 0, from: -1, parent: null },
    shift(context, term, stack, input) {
      return track(context, (terms[term] ??= termInfo(term, stack)), term, input)
    },
    reduce(context, term, stack, input) {
      const info = (terms[term] ??= termInfo(term, stack))
      const start = info.named ? input.pos : input.pos + 1
      while (context.parent && context.from >= start) context = context.parent
      return track(context, info, term, input)
    },
    hash: ({ hash }) => hash * nodeIdLimit,
  })
}
