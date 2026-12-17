# @lezer-grammars/racket

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/racket)](https://www.npmjs.com/package/@lezer-grammars/racket)

A [Racket](https://racket-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/racket
```

## Usage

```ts
import { parser } from '@lezer-grammars/racket'

const tree = parser.parse('(define answer 42)')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/racket'

const racket = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as racket } from '@lezer-grammars/racket'

const parsers = new Map([
  ['racket', racket],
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
