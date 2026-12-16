# @lezer-grammars/ocaml

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/ocaml)](https://www.npmjs.com/package/@lezer-grammars/ocaml)

An [OCaml](https://ocaml.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ocaml
```

## Usage

```ts
import { parser } from '@lezer-grammars/ocaml'

const tree = parser.parse('let square x = x * x')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ocaml'

const ocaml = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as ocaml } from '@lezer-grammars/ocaml'

const parsers = new Map([
  ['ocaml', ocaml],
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
