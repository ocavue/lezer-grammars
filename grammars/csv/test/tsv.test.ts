import { testGrammar } from '@lezer-grammars/test-utils'

import { tsvParser } from '../src/index.ts'

const samples = import.meta.glob('./samples/*.tsv', {
  query: '?raw',
  import: 'default',
  eager: true,
})
testGrammar(tsvParser, samples)
