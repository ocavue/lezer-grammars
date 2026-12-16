# @lezer-grammars/protobuf

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/protobuf)](https://www.npmjs.com/package/@lezer-grammars/protobuf)

A [Protocol Buffers](https://protobuf.dev/) grammar for [Lezer](https://lezer.codemirror.net/). It covers proto2, proto3, and editions.

## Install

```sh
npm install @lezer-grammars/protobuf
```

## Usage

```ts
import { parser } from '@lezer-grammars/protobuf'

const tree = parser.parse('syntax = "proto3";')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/protobuf'

const protobuf = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as protobuf } from '@lezer-grammars/protobuf'

const parsers = new Map([
  ['protobuf', protobuf],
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
