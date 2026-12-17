# @lezer-grammars/sparql

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/sparql)](https://www.npmjs.com/package/@lezer-grammars/sparql)

A [SPARQL](https://www.w3.org/TR/sparql11-query/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/sparql
```

## Usage

```ts
import { parser } from '@lezer-grammars/sparql'

const tree = parser.parse('ASK { ?s ?p ?o }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/sparql'

const sparql = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as sparql } from '@lezer-grammars/sparql'

const parsers = new Map([
  ['sparql', sparql],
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
