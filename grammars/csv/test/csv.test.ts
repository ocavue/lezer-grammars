import { testGrammar } from '@lezer-grammars/test-utils'

import { parser, tsvParser } from '../src/index.ts'

const csvSamples = import.meta.glob('./samples/*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})
testGrammar(parser, csvSamples)

const tsvSamples = import.meta.glob('./samples/*.tsv', {
  query: '?raw',
  import: 'default',
  eager: true,
})
testGrammar(tsvParser, tsvSamples)
