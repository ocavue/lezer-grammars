# @lezer-grammars/rel

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/rel)](https://www.npmjs.com/package/@lezer-grammars/rel)

A [Rel](https://rel.relational.ai/rel) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/rel
```

## Usage

```ts
import { parser } from '@lezer-grammars/rel'

const tree = parser.parse('def output = 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/rel'

const rel = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as rel } from '@lezer-grammars/rel'

const parsers = new Map([
  ['rel', rel],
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
