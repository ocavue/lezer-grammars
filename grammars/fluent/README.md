# @lezer-grammars/fluent

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/fluent)](https://www.npmjs.com/package/@lezer-grammars/fluent)

A [Fluent](https://projectfluent.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/fluent
```

## Usage

```ts
import { parser } from '@lezer-grammars/fluent'

const tree = parser.parse('hello = Hello, { $name }!')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/fluent'

const fluent = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as fluent } from '@lezer-grammars/fluent'

const parsers = new Map([
  ['fluent', fluent],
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
