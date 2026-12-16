import { testGrammar } from '@lezer-grammars/test-utils'

import { parser } from '../src/index.ts'

testGrammar(parser, new URL('.', import.meta.url))
