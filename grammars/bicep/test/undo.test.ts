import { TreeFragment, type Tree } from '@lezer/common'
import { classHighlighter, highlightTree } from '@lezer/highlight'
import { expect, test } from 'vitest'

import { parser } from '../src/index.ts'

function inspect(tree: Tree) {
  const nodes: Array<[string, number, number] | null> = []
  const spans: [number, number, string][] = []
  tree.iterate({
    enter(node) {
      nodes.push([node.name, node.from, node.to])
    },
    leave() {
      nodes.push(null)
    },
  })
  highlightTree(tree, classHighlighter, (from, to, classes) => {
    spans.push([from, to, classes])
  })
  return { nodes, spans }
}

test.each(['xs', '[1]'])('undo an invalid edit before a loop over %s', (items) => {
  const source =
    `var x = [for i in ${items}: i]\n` +
    Array.from({ length: 410 }, (_, i) => `var y${i} = 2\n`).join('')
  const initial = parser.parse(source)
  const at = source.indexOf('=') + 1
  const insert = '{}{}{}'
  const end = at + insert.length
  const broken = source.slice(0, at) + insert + source.slice(at)
  const edited = parser.parse(
    broken,
    TreeFragment.applyChanges(TreeFragment.addTree(initial), [
      { fromA: at, toA: at, fromB: at, toB: end },
    ]),
  )
  const restored = parser.parse(
    source,
    TreeFragment.applyChanges(TreeFragment.addTree(edited), [
      { fromA: at, toA: end, fromB: at, toB: at },
    ]),
  )
  expect(inspect(edited)).toEqual(inspect(parser.parse(broken)))
  expect(restored.topNode.getChildren('VariableDeclaration')).toHaveLength(411)
  expect(inspect(restored)).toEqual(inspect(initial))
})
