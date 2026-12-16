# @lezer-grammars/json5

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/json5)](https://www.npmjs.com/package/@lezer-grammars/json5)

A [JSON5](https://json5.org/) grammar for [Lezer](https://lezer.codemirror.net/). It also parses JSON with comments (JSONC) and JSON Lines.

## Install

```sh
npm install @lezer-grammars/json5
```

## Usage

```ts
import { parser } from '@lezer-grammars/json5'

const tree = parser.parse('{ port: 3306, }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/json5'

const json5 = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as json5 } from '@lezer-grammars/json5'

const parsers = new Map([
  ['json5', json5],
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
