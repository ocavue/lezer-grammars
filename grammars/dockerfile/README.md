# @lezer-grammars/dockerfile

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/dockerfile)](https://www.npmjs.com/package/@lezer-grammars/dockerfile)

A [Dockerfile](https://docs.docker.com/reference/dockerfile/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/dockerfile
```

## Usage

```ts
import { parser } from '@lezer-grammars/dockerfile'

const tree = parser.parse('FROM node:24 AS build')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/dockerfile'

const dockerfile = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as dockerfile } from '@lezer-grammars/dockerfile'

const parsers = new Map([
  ['dockerfile', dockerfile],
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
