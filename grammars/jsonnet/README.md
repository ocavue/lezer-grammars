# @lezer-grammars/jsonnet

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/jsonnet)](https://www.npmjs.com/package/@lezer-grammars/jsonnet)

A [Jsonnet](https://jsonnet.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/jsonnet
```

## Usage

```ts
import { parser } from '@lezer-grammars/jsonnet'

const tree = parser.parse('{ port: 8080 }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/jsonnet'

const jsonnet = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as jsonnet } from '@lezer-grammars/jsonnet'

const parsers = new Map([
  ['jsonnet', jsonnet],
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
