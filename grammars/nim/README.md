# @lezer-grammars/nim

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/nim)](https://www.npmjs.com/package/@lezer-grammars/nim)

A [Nim](https://nim-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/nim
```

## Usage

```ts
import { parser } from '@lezer-grammars/nim'

const tree = parser.parse('let answer = 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/nim'

const nim = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as nim } from '@lezer-grammars/nim'

const parsers = new Map([
  ['nim', nim],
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

- [Nim](https://github.com/nim-lang/Nim/blob/v2.4.4/doc/keywords.txt) by Andreas Rumpf (MIT) supplied the keyword list and [Unicode operators](https://github.com/nim-lang/Nim/blob/v2.4.4/compiler/lexer.nim#L862-L908).

## License

MIT
