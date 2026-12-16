# @lezer-grammars/apl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/apl)](https://www.npmjs.com/package/@lezer-grammars/apl)

An [APL](https://www.dyalog.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/apl
```

## Usage

```ts
import { parser } from '@lezer-grammars/apl'

const tree = parser.parse('total←+/⍳10')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/apl'

const apl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as apl } from '@lezer-grammars/apl'

const parsers = new Map([
  ['apl', apl],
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
