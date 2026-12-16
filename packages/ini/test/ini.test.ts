import { testGrammar } from '@lezer-grammars/test-utils'

import { parser } from '../src/index.ts'

testGrammar(
  parser,
  import.meta.glob('./samples/*', { query: '?raw', import: 'default', eager: true }),
)
