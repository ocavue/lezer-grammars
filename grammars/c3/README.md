# @lezer-grammars/c3

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/c3)](https://www.npmjs.com/package/@lezer-grammars/c3)

A [C3](https://c3-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/c3
```

## Usage

```ts
import { parser } from '@lezer-grammars/c3'

const tree = parser.parse('module demo;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/c3'

const c3 = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as c3 } from '@lezer-grammars/c3'

const parsers = new Map([
  ['c3', c3],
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
