import { ContextTracker, type InputStream, type Stack } from '@lezer/lr'

export interface Nesting {
  readonly hash: number
  readonly from: number
  readonly to: number
  readonly parent: Nesting | null
  readonly recovered: boolean
}

/**
 * Openers and closers are node names or term ids.
 */
export interface NestingOptions {
  readonly openers: readonly (string | number)[]
  readonly closers: readonly (string | number)[]
  /**
   * Mark the context when the parser inserts a missing token, so that its nodes are not reused in valid text.
   */
  readonly recovery?: boolean
  /**
   * Empty tokens in valid text. `recovery` ignores them.
   */
  readonly emptyTokens?: readonly number[]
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
  const recovery = options.recovery ?? false
  const emptyTokens = new Set(options.emptyTokens)
  const terms: TermInfo[] = []

  function termInfo(term: number, stack: Stack): TermInfo {
    const name = stack.parser.nodeSet.types[term]?.name
    return {
      named: Boolean(name),
      opener: openers.has(name) || openers.has(term),
      closer: closers.has(name) || closers.has(term),
    }
  }

  function leave(context: Nesting, parent: Nesting, unclosed: boolean): Nesting {
    const recovered = parent.recovered || context.recovered || (recovery && unclosed)
    return recovered === parent.recovered ? parent : { ...parent, recovered }
  }

  function track(
    context: Nesting,
    info: TermInfo,
    term: number,
    stack: Stack,
    input: InputStream,
  ): Nesting {
    if (info.opener) {
      const parent = context.hash === 0 ? { ...context, hash: 1 } : context
      return {
        hash: (parent.hash * 31 + term) % 0x3fffffff,
        from: input.pos,
        to: stack.pos,
        parent,
        recovered: context.recovered,
      }
    }
    return info.closer && context.parent ? leave(context, context.parent, false) : context
  }

  return new ContextTracker<Nesting>({
    start: { hash: 0, from: -1, to: -1, parent: null, recovered: false },
    shift(context, term, stack, input) {
      if (recovery && input.pos === stack.pos) {
        return context.recovered || emptyTokens.has(term)
          ? context
          : { ...context, recovered: true }
      }
      return track(context, (terms[term] ??= termInfo(term, stack)), term, stack, input)
    },
    reduce(context, term, stack, input) {
      const info = (terms[term] ??= termInfo(term, stack))
      const start = info.named ? input.pos : input.pos + 1
      while (context.parent && context.from >= start) {
        context = leave(context, context.parent, stack.pos > context.to)
      }
      return track(context, info, term, stack, input)
    },
    hash: ({ hash, recovered }) => (hash * 2 + Number(recovered)) * nodeIdLimit,
  })
}
