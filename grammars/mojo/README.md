# @lezer-grammars/mojo

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/mojo)](https://www.npmjs.com/package/@lezer-grammars/mojo)

A [Mojo](https://mojolang.org/docs/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/mojo
```

## Usage

```ts
import { parser } from '@lezer-grammars/mojo'

const tree = parser.parse('var count = 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/mojo'

const mojo = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as mojo } from '@lezer-grammars/mojo'

const parsers = new Map([
  ['mojo', mojo],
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
