# @lezer-grammars/turtle

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/turtle)](https://www.npmjs.com/package/@lezer-grammars/turtle)

A [Turtle](https://www.w3.org/TR/turtle/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/turtle
```

## Usage

```ts
import { parser } from '@lezer-grammars/turtle'

const tree = parser.parse('<book> <pages> 240 .')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/turtle'

const turtle = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as turtle } from '@lezer-grammars/turtle'

const parsers = new Map([
  ['turtle', turtle],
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
