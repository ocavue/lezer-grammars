# @lezer-grammars/scheme

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/scheme)](https://www.npmjs.com/package/@lezer-grammars/scheme)

A [Scheme](https://standards.scheme.org/corrected-r7rs/r7rs.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/scheme
```

## Usage

```ts
import { parser } from '@lezer-grammars/scheme'

const tree = parser.parse('(define (square x) (* x x))')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/scheme'

const scheme = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as scheme } from '@lezer-grammars/scheme'

const parsers = new Map([
  ['scheme', scheme],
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
