# @lezer-grammars/gn

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/gn)](https://www.npmjs.com/package/@lezer-grammars/gn)

A [GN](https://gn.googlesource.com/gn/+/main/docs/reference.md) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/gn
```

## Usage

```ts
import { parser } from '@lezer-grammars/gn'

const tree = parser.parse('executable("viewer") { sources = [ "main.cc" ] }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/gn'

const gn = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gn } from '@lezer-grammars/gn'

const parsers = new Map([
  ['gn', gn],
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
