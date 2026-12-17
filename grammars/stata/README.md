# @lezer-grammars/stata

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/stata)](https://www.npmjs.com/package/@lezer-grammars/stata)

A [Stata](https://www.stata.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/stata
```

## Usage

```ts
import { parser } from '@lezer-grammars/stata'

const tree = parser.parse('summarize price')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/stata'

const stata = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as stata } from '@lezer-grammars/stata'

const parsers = new Map([
  ['stata', stata],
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
