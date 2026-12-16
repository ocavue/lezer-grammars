# @lezer-grammars/berry

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/berry)](https://www.npmjs.com/package/@lezer-grammars/berry)

A [Berry](https://berry.readthedocs.io/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/berry
```

## Usage

```ts
import { parser } from '@lezer-grammars/berry'

const tree = parser.parse('var count = 0')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/berry'

const berry = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as berry } from '@lezer-grammars/berry'

const parsers = new Map([
  ['berry', berry],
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
