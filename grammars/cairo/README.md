# @lezer-grammars/cairo

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/cairo)](https://www.npmjs.com/package/@lezer-grammars/cairo)

A [Cairo](https://www.starknet.io/cairo-book/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/cairo
```

## Usage

```ts
import { parser } from '@lezer-grammars/cairo'

const tree = parser.parse('fn square(x: u32) -> u32 { x * x }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/cairo'

const cairo = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as cairo } from '@lezer-grammars/cairo'

const parsers = new Map([
  ['cairo', cairo],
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
