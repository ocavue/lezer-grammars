# @lezer-grammars/sdbl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/sdbl)](https://www.npmjs.com/package/@lezer-grammars/sdbl)

A [1C Query Language (SDBL)](https://1c-dn.com/library/tutorials/practical_developer_guide_query_language/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/sdbl
```

## Usage

```ts
import { parser } from '@lezer-grammars/sdbl'

const tree = parser.parse('SELECT 1 AS Quantity')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/sdbl'

const sdbl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as sdbl } from '@lezer-grammars/sdbl'

const parsers = new Map([
  ['sdbl', sdbl],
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
