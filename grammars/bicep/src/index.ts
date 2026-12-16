import { IterMode, TreeFragment, type Tree, type ChangedRange } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as base } from './parser.gen.ts'

const clean = new WeakSet<Tree>()

function reusable(fragments: readonly TreeFragment[]) {
  const changes: ChangedRange[] = []
  for (const { tree, offset, from, to } of fragments) {
    let lastError = -1
    tree.iterate({
      mode: IterMode.IncludeAnonymous,
      enter(node) {
        if (node.tree && clean.has(node.tree)) return false
        if (node.type.isError) {
          lastError = node.to
          const start = Math.max(from, node.from - offset)
          const end = Math.min(to, node.to - offset)
          if (start <= end) changes.push({ fromA: start, toA: end, fromB: start, toB: end })
          return false
        }
      },
      leave(node) {
        if (node.tree && node.from > lastError) clean.add(node.tree)
      },
    })
  }
  return TreeFragment.applyChanges(fragments, changes)
}

const createParse: LRParser['createParse'] = function (this: LRParser, input, fragments, ranges) {
  return base.createParse.call(this, input, reusable(fragments), ranges)
}

export const parser: LRParser = Object.assign(base.configure({}), { createParse })
