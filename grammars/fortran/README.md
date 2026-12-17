# @lezer-grammars/fortran

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/fortran)](https://www.npmjs.com/package/@lezer-grammars/fortran)

A [Fortran](https://fortran-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/fortran
```

## Usage

```ts
import { parser } from '@lezer-grammars/fortran'

const tree = parser.parse('print *, 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/fortran'

const fortran = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as fortran } from '@lezer-grammars/fortran'

const parsers = new Map([
  ['fortran', fortran],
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
