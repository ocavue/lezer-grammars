# @lezer-grammars/gleam

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/gleam)](https://www.npmjs.com/package/@lezer-grammars/gleam)

A [Gleam](https://gleam.run/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/gleam
```

## Usage

```ts
import { parser } from '@lezer-grammars/gleam'

const tree = parser.parse('pub fn main() { io.println("Hello") }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/gleam'

const gleam = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gleam } from '@lezer-grammars/gleam'

const parsers = new Map([
  ['gleam', gleam],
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
