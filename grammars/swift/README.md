# @lezer-grammars/swift

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/swift)](https://www.npmjs.com/package/@lezer-grammars/swift)

A [Swift](https://www.swift.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/swift
```

## Usage

```ts
import { parser } from '@lezer-grammars/swift'

const tree = parser.parse('let greeting = "Hello"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/swift'

const swift = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as swift } from '@lezer-grammars/swift'

const parsers = new Map([
  ['swift', swift],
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
