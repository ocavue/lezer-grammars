# @lezer-grammars/dax

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/dax)](https://www.npmjs.com/package/@lezer-grammars/dax)

A [DAX](https://learn.microsoft.com/en-us/dax/dax-syntax-reference) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/dax
```

## Usage

```ts
import { parser } from '@lezer-grammars/dax'

const tree = parser.parse('EVALUATE { 1, 2 }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/dax'

const dax = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as dax } from '@lezer-grammars/dax'

const parsers = new Map([
  ['dax', dax],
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
