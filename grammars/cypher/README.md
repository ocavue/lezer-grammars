# @lezer-grammars/cypher

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/cypher)](https://www.npmjs.com/package/@lezer-grammars/cypher)

A [Cypher](https://neo4j.com/docs/cypher-manual/current/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/cypher
```

## Usage

```ts
import { parser } from '@lezer-grammars/cypher'

const tree = parser.parse('MATCH (n) RETURN n')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/cypher'

const cypher = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as cypher } from '@lezer-grammars/cypher'

const parsers = new Map([
  ['cypher', cypher],
  // ... more languages
])

const highlightPlugin = createHighlightPlugin({
  parser: createParser({
    highlighter: classHighlighter,
    parse: ({ content, language }) => {
      const parser = language ? parsers.get(language) : null
      return parser?.parse(content)
    },
  }),
})
```

## License

MIT
