# @lezer-grammars/narrat

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/narrat)](https://www.npmjs.com/package/@lezer-grammars/narrat)

A [Narrat](https://docs.narrat.dev/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/narrat
```

## Usage

```ts
import { parser } from '@lezer-grammars/narrat'

const tree = parser.parse('main:\n  "Welcome"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/narrat'

const narrat = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as narrat } from '@lezer-grammars/narrat'

const parsers = new Map([
  ['narrat', narrat],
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
