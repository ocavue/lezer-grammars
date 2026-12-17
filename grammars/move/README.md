# @lezer-grammars/move

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/move)](https://www.npmjs.com/package/@lezer-grammars/move)

A [Move](https://aptos.dev/en/build/smart-contracts/book) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/move
```

## Usage

```ts
import { parser } from '@lezer-grammars/move'

const tree = parser.parse('module 0x42::counter {}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/move'

const move = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as move } from '@lezer-grammars/move'

const parsers = new Map([
  ['move', move],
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
