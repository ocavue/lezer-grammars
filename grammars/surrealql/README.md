# @lezer-grammars/surrealql

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/surrealql)](https://www.npmjs.com/package/@lezer-grammars/surrealql)

A [SurrealQL](https://surrealdb.com/docs/surrealql) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/surrealql
```

## Usage

```ts
import { parser } from '@lezer-grammars/surrealql'

const tree = parser.parse('SELECT * FROM station:north;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/surrealql'

const surrealql = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as surrealql } from '@lezer-grammars/surrealql'

const parsers = new Map([
  ['surrealql', surrealql],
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
