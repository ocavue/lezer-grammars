# @lezer-grammars/julia

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/julia)](https://www.npmjs.com/package/@lezer-grammars/julia)

A [Julia](https://julialang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/julia
```

## Usage

```ts
import { parser } from '@lezer-grammars/julia'

const tree = parser.parse('f(x) = x + 1')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/julia'

const julia = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as julia } from '@lezer-grammars/julia'

const parsers = new Map([
  ['julia', julia],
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
