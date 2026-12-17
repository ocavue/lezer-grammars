# @lezer-grammars/lean

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/lean)](https://www.npmjs.com/package/@lezer-grammars/lean)

A [Lean 4](https://lean-lang.org/doc/reference/latest/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/lean
```

## Usage

```ts
import { parser } from '@lezer-grammars/lean'

const tree = parser.parse('def answer : Nat := 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/lean'

const lean = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as lean } from '@lezer-grammars/lean'

const parsers = new Map([
  ['lean', lean],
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
