# @lezer-grammars/haskell

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/haskell)](https://www.npmjs.com/package/@lezer-grammars/haskell)

A [Haskell](https://www.haskell.org/onlinereport/haskell2010/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/haskell
```

## Usage

```ts
import { parser } from '@lezer-grammars/haskell'

const tree = parser.parse('square x = x * x')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/haskell'

const haskell = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as haskell } from '@lezer-grammars/haskell'

const parsers = new Map([
  ['haskell', haskell],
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
