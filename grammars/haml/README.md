# @lezer-grammars/haml

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/haml)](https://www.npmjs.com/package/@lezer-grammars/haml)

A [Haml](https://haml.info/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/haml
```

## Usage

```ts
import { parser } from '@lezer-grammars/haml'

const tree = parser.parse('%h1 Hello')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/haml'

const haml = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as haml } from '@lezer-grammars/haml'

const parsers = new Map([
  ['haml', haml],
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
