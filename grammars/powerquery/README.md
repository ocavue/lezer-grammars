# @lezer-grammars/powerquery

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/powerquery)](https://www.npmjs.com/package/@lezer-grammars/powerquery)

A [Power Query M](https://learn.microsoft.com/en-us/powerquery-m/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/powerquery
```

## Usage

```ts
import { parser } from '@lezer-grammars/powerquery'

const tree = parser.parse('let x = 2 in x + 1')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/powerquery'

const powerquery = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as powerquery } from '@lezer-grammars/powerquery'

const parsers = new Map([
  ['powerquery', powerquery],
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
