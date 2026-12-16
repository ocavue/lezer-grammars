import { testGrammar } from '@lezer-grammars/test-utils'

import { parser } from '../src/index.ts'

const samples = import.meta.glob('./samples/*', { query: '?raw', import: 'default', eager: true });
testGrammar(
  parser,
  samples,
)
