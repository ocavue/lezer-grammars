# @lezer-grammars/nsis

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/nsis)](https://www.npmjs.com/package/@lezer-grammars/nsis)

A [NSIS](https://nsis.sourceforge.io/Docs/Chapter4.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/nsis
```

## Usage

```ts
import { parser } from '@lezer-grammars/nsis'

const tree = parser.parse('IntOp $0 2 + 3')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/nsis'

const nsis = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as nsis } from '@lezer-grammars/nsis'

const parsers = new Map([
  ['nsis', nsis],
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
