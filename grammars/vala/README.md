# @lezer-grammars/vala

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/vala)](https://www.npmjs.com/package/@lezer-grammars/vala)

A [Vala](https://vala.dev/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/vala
```

## Usage

```ts
import { parser } from '@lezer-grammars/vala'

const tree = parser.parse('void main () {}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/vala'

const vala = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as vala } from '@lezer-grammars/vala'

const parsers = new Map([
  ['vala', vala],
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
