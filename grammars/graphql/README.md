# @lezer-grammars/graphql

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/graphql)](https://www.npmjs.com/package/@lezer-grammars/graphql)

A [GraphQL](https://graphql.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/graphql
```

## Usage

```ts
import { parser } from '@lezer-grammars/graphql'

const tree = parser.parse('query { viewer { login } }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/graphql'

const graphql = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as graphql } from '@lezer-grammars/graphql'

const parsers = new Map([
  ['graphql', graphql],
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
