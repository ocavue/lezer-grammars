import { expect, it } from 'vitest'

import { parser } from '../src/index.ts'

it('parses JSON without error nodes', () => {
  const names: string[] = []
  parser.parse('{"a": [1, true, null, "x"]}').iterate({
    enter: (node) => {
      names.push(node.type.isError ? 'error' : node.name)
    },
  })
  expect(names).toContain('Property')
  expect(names).not.toContain('error')
})
