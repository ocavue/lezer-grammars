# @lezer-grammars/xml

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/xml)](https://www.npmjs.com/package/@lezer-grammars/xml)

An [XML](https://www.w3.org/XML/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/xml
```

## Usage

```ts
import { parser } from '@lezer-grammars/xml'

const tree = parser.parse('<port>3306</port>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/xml'

const xml = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as xml } from '@lezer-grammars/xml'

const parsers = new Map([
  ['xml', xml],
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

A re-export of [`@lezer/xml`](https://www.npmjs.com/package/@lezer/xml). MIT, © Marijn Haverbeke and others.

## License

MIT
