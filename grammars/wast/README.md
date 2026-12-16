# @lezer-grammars/wast

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/wast)](https://www.npmjs.com/package/@lezer-grammars/wast)

A [WebAssembly text format](https://webassembly.github.io/spec/core/text/index.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/wast
```

## Usage

```ts
import { parser } from '@lezer-grammars/wast'

const tree = parser.parse('(module (func (export "answer") (result i32) i32.const 42))')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/wast'

const wast = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as wast } from '@lezer-grammars/wast'

const parsers = new Map([
  ['wast', wast],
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

- [@codemirror/lang-wast](https://github.com/codemirror/lang-wast) by Marijn Haverbeke (MIT): the grammar and the highlight tags are copied from it.

## License

MIT
