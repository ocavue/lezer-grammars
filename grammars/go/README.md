# @lezer-grammars/go

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/go)](https://www.npmjs.com/package/@lezer-grammars/go)

A [Go](https://go.dev/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/go
```

## Usage

```ts
import { parser } from '@lezer-grammars/go'

const tree = parser.parse('package main')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/go'

const go = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as go } from '@lezer-grammars/go'

const parsers = new Map([
  ['go', go],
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

## Credits

A re-export of [`@lezer/go`](https://www.npmjs.com/package/@lezer/go). MIT, © Marijn Haverbeke and others.

## License

MIT
