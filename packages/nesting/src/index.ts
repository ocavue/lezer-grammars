import type { Tree } from '@lezer/common'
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
   * Openers that need two closers.
   */
  readonly doubleOpeners?: readonly string[]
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
  readonly double: boolean
}

const nodeIdLimit = 0x10000

interface TrackerSpec<T> {
  start: T
  shift: (context: T, term: number, stack: Stack, input: InputStream) => T
  reduce?: (context: T, term: number, stack: Stack, input: InputStream) => T
  reuse?: (context: T, node: Tree, stack: Stack, input: InputStream) => T
  hash: (context: T) => number
}

function nestingSpec(options: NestingOptions): Required<Omit<TrackerSpec<Nesting>, 'reuse'>> {
  const openers = new Set(options.openers)
  const closers = new Set(options.closers)
  const doubleOpeners = new Set(options.doubleOpeners)
  const recovery = options.recovery ?? false
  const emptyTokens = new Set(options.emptyTokens)
  const terms: TermInfo[] = []

  function termInfo(term: number, stack: Stack): TermInfo {
    const name = stack.parser.nodeSet.types[term]?.name
    return {
      named: Boolean(name),
      opener: openers.has(term) || (openers.has(name) && !closers.has(term)),
      closer: closers.has(name) || closers.has(term),
      double: doubleOpeners.has(name),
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
      const opened = {
        hash: (parent.hash * 31 + term) % 0x3fffffff,
        from: input.pos,
        to: stack.pos,
        parent,
        recovered: context.recovered,
      }
      return info.double ? { ...opened, parent: opened } : opened
    }
    return info.closer && context.parent ? leave(context, context.parent, false) : context
  }

  return {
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
      if (
        recovery &&
        context.parent &&
        !context.recovered &&
        input.peek(stack.pos - input.pos) < 0
      ) {
        context = { ...context, recovered: true }
      }
      while (context.parent && context.from >= start) {
        context = leave(context, context.parent, stack.pos > context.to)
      }
      return track(context, info, term, stack, input)
    },
    hash: ({ hash, recovered }) => hash * 2 + Number(recovered),
  }
}

export function trackNesting(options: NestingOptions): ContextTracker<Nesting> {
  const { hash, ...spec } = nestingSpec(options)
  return new ContextTracker<Nesting>({ ...spec, hash: (context) => hash(context) * nodeIdLimit })
}

export interface Nested<T> {
  readonly value: T
  readonly nesting: Nesting
}

export function trackNestingWith<T>(
  options: NestingOptions,
  spec: TrackerSpec<T>,
): ContextTracker<Nested<T>> {
  const inner = nestingSpec(options)
  const { shift, reduce, reuse, hash } = spec

  function update(context: Nested<T>, value: T, nesting: Nesting): Nested<T> {
    return value === context.value && nesting === context.nesting ? context : { value, nesting }
  }

  return new ContextTracker<Nested<T>>({
    start: { value: spec.start, nesting: inner.start },
    shift(context, term, stack, input) {
      const nesting = inner.shift(context.nesting, term, stack, input)
      return update(context, shift(context.value, term, stack, input), nesting)
    },
    reduce(context, term, stack, input) {
      const nesting = inner.reduce(context.nesting, term, stack, input)
      const value = reduce ? reduce(context.value, term, stack, input) : context.value
      return update(context, value, nesting)
    },
    reuse(context, node, stack, input) {
      const value = reuse ? reuse(context.value, node, stack, input) : context.value
      return update(context, value, context.nesting)
    },
    hash({ value, nesting }) {
      const combined = (hash(value) % 0x3fffff) * 127 + inner.hash(nesting)
      return (combined % 0x3fffffff) * nodeIdLimit
    },
  })
}
