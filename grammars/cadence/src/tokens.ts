import { ContextTracker } from '@lezer/lr'

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term, stack) {
    switch (stack.parser.nodeSet.types[term]?.name) {
      case '{':
      case '[':
      case '(':
      case 'InterpolationStart':
        return depth + 1
      case '}':
      case ']':
      case ')':
        return depth - 1
      default:
        return depth
    }
  },
  hash: (depth) => depth,
})
