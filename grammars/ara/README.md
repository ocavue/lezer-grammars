# @lezer-grammars/ara

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/ara)](https://www.npmjs.com/package/@lezer-grammars/ara)

An [Ara](https://github.com/ara-lang/parser) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ara
```

## Usage

```ts
import { parser } from '@lezer-grammars/ara'

const tree = parser.parse('type Count = int;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ara'

const ara = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as ara } from '@lezer-grammars/ara'

const parsers = new Map([
  ['ara', ara],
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
