# @lezer-grammars/mermaid

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/mermaid)](https://www.npmjs.com/package/@lezer-grammars/mermaid)

A [Mermaid](https://mermaid.js.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/mermaid
```

## Usage

```ts
import { parser } from '@lezer-grammars/mermaid'

const tree = parser.parse('graph LR; A --> B')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/mermaid'

const mermaid = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as mermaid } from '@lezer-grammars/mermaid'

const parsers = new Map([
  ['mermaid', mermaid],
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
